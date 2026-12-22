// grow-checkout: starts a Grow payment for one plan and returns the payment page URL.
// Called by the signed-in app user (JWT). The amount always comes from the server price table.
import {
  billingFor, buildCreateProcessForm, canBuy, isPlanId, normalizeFullName, normalizeIlMobile, PLANS, priceOf, validEmail,
} from "../_shared/grow-core.ts";
import { activeAddons, admin, caller, CORS, env, growPost, json, notifyUrl, siteUrl, today } from "../_shared/grow-io.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let db;
  try { db = admin(); } catch { return json({ error: "config" }, 500); }
  const me = await caller(req, db);
  if (!me) return json({ error: "auth" }, 401);

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  const planId = body.plan;
  if (!isPlanId(planId)) return json({ error: "plan" }, 400);
  const fullName = normalizeFullName(body.fullName);
  if (!fullName) return json({ error: "full_name" }, 400);
  const phone = normalizeIlMobile(body.phone);
  if (!phone) return json({ error: "phone" }, 400);
  const lang = body.lang === "en" ? "en" : "he";

  const growUser = (Deno.env.get("GROW_USER_ID") || "").trim();
  const bill = billingFor(planId, env);
  if (!growUser || !bill.pageCode) return json({ error: "not_configured", missing: growUser ? bill.missing : "GROW_USER_ID" }, 503);

  const { data: prof } = await db.from("profiles")
    .select("account_type, plan, plan_until, plan_source").eq("id", me.id).maybeSingle();
  const allowed = canBuy(planId, { ...(prof || {}), activeAddons: await activeAddons(db, me.id), today: today() });
  if (!allowed.ok) return json({ error: allowed.err }, 409);

  // Don't pile up open checkouts: an unfinished one for the same plan in the last 2 hours is closed first.
  await db.from("payments").update({ status: "cancelled", error: "superseded" })
    .eq("user_id", me.id).eq("plan", planId).eq("status", "pending")
    .gte("created_at", new Date(Date.now() - 2 * 3600e3).toISOString());

  const p = PLANS[planId];
  const amount = priceOf(planId);
  const { data: row, error: insErr } = await db.from("payments").insert({
    user_id: me.id, plan: planId, kind: p.kind, tier: p.tier || null, period: p.period,
    amount, currency: "ILS", status: "pending", recurring: bill.recurring,
    grow_env: (Deno.env.get("GROW_ENV") || "sandbox").toLowerCase() === "production" ? "production" : "sandbox",
  }).select("id").single();
  if (insErr || !row) return json({ error: "db" }, 500);

  const pnRaw = Number(Deno.env.get("GROW_RECURRING_PAYMENT_NUM") || "");
  const form = buildCreateProcessForm({
    pageCode: bill.pageCode, userId: growUser, apiKey: (Deno.env.get("GROW_API_KEY") || "").trim() || undefined,
    planId, amount, paymentId: row.id, uid: me.id, fullName, phone,
    email: validEmail(body.email) ? String(body.email) : me.email, siteUrl: siteUrl(), notifyUrl: notifyUrl(), lang,
    paymentNum: bill.recurring && pnRaw ? pnRaw : undefined,
  });

  let r;
  try { r = await growPost("createPaymentProcess", form); }
  catch (e) {
    await db.from("payments").update({ status: "failed", error: "grow_unreachable" }).eq("id", row.id);
    return json({ error: "grow_unreachable" }, 502);
  }
  const url = r.body?.data?.url;
  if (!r.ok || typeof url !== "string" || !/^https:\/\//.test(url)) {
    const msg = typeof r.body?.err === "object" ? `${r.body.err.id || ""} ${r.body.err.message || ""}`.trim() : String(r.body?.err || r.httpStatus);
    await db.from("payments").update({ status: "failed", error: ("grow: " + msg).slice(0, 300) }).eq("id", row.id);
    return json({ error: "grow", msg }, 502);
  }
  await db.from("payments").update({
    grow_process_id: String(r.body.data.processId || ""), grow_process_token: String(r.body.data.processToken || ""),
  }).eq("id", row.id);
  return json({ url, pid: row.id, amount });
});
