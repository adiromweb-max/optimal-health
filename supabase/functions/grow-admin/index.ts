// grow-admin: payment actions for the admin screen (admin emails only).
//   refund        send a refund through Grow (refundTransaction), stop the direct debit, take the period off
//   mark          record a status by hand: refunded (refund made in Grow's dashboard) or cancelled
//   approve_review a payment held for review (sum or verification mismatch) is confirmed as paid
//   stop_renewal  stop a user's recurring charge
// The list itself is read with the SQL function admin_payments().
import { billingFor, isUuid, revokeAfterRefund, round2 } from "../_shared/grow-core.ts";
import { ADMIN_EMAILS, admin, applyOnce, caller, CORS, env, growPost, json, stopDirectDebit, today } from "../_shared/grow-io.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let db;
  try { db = admin(); } catch { return json({ error: "config" }, 500); }
  const me = await caller(req, db);
  if (!me || !ADMIN_EMAILS.includes(me.email)) return json({ error: "forbidden" }, 403);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  const action = String(body.action || "");

  if (action === "stop_renewal") {
    if (!isUuid(body.user_id)) return json({ error: "user" }, 400);
    const { data: prof } = await db.from("profiles").select("billing_payment_id").eq("id", body.user_id).maybeSingle();
    await db.from("profiles").update({ cancel_at_period_end: true, plan_renews: false }).eq("id", body.user_id);
    if (!prof?.billing_payment_id) return json({ ok: true, grow: "none" });
    const { data: origin } = await db.from("payments").select("*").eq("id", prof.billing_payment_id).maybeSingle();
    const r = origin ? await stopDirectDebit(origin).catch(() => ({ ok: false })) : { ok: false };
    if (r.ok) {
      await db.from("payments").update({ cancelled_at: new Date().toISOString() }).eq("id", origin.id);
      await db.from("profiles").update({ billing_status: "ok" }).eq("id", body.user_id);
    }
    return json({ ok: r.ok, grow: r.ok ? "stopped" : "manual" });
  }

  if (!isUuid(body.payment_id)) return json({ error: "payment" }, 400);
  const { data: pay } = await db.from("payments").select("*").eq("id", body.payment_id).maybeSingle();
  if (!pay) return json({ error: "payment" }, 404);

  const takeOff = async () => {
    if (pay.kind === "addon") return; // an extra profile slot ends because its row is no longer "paid"
    const { data: prof } = await db.from("profiles").select("plan_until").eq("id", pay.user_id).maybeSingle();
    await db.from("profiles").update({
      plan_until: revokeAfterRefund(prof?.plan_until, pay, today()), cancel_at_period_end: true, plan_renews: false,
    }).eq("id", pay.user_id);
  };

  if (action === "refund") {
    if (pay.status !== "paid") return json({ error: "not_paid" }, 409);
    const sum = round2(Number(body.sum));
    if (!(sum > 0 && sum <= Number(pay.amount))) return json({ error: "sum" }, 400);
    const userId = Deno.env.get("GROW_USER_ID") || "";
    const pageCode = billingFor(pay.plan, env).pageCode || "";
    const fields: [string, string][] = [
      ["userId", userId], ["transactionId", String(pay.grow_transaction_id || "")],
      ["transactionToken", String(pay.grow_transaction_token || "")], ["refundSum", sum.toFixed(2)],
    ];
    if (pageCode) fields.push(["pageCode", pageCode]);
    if (pay.recurring) fields.push(["stopDirectDebit", "1"]);
    let r;
    try { r = await growPost("refundTransaction", fields); } catch { return json({ error: "grow_unreachable" }, 502); }
    if (!r.ok) {
      const msg = typeof r.body?.err === "object" ? `${r.body.err.id || ""} ${r.body.err.message || ""}`.trim() : String(r.body?.err || r.httpStatus);
      return json({ error: "grow", msg }, 502);
    }
    await db.from("payments").update({
      status: "refunded", refunded_at: new Date().toISOString(), refund_amount: sum,
      cancelled_at: pay.recurring ? new Date().toISOString() : pay.cancelled_at, note: String(body.note || "").slice(0, 300) || pay.note,
    }).eq("id", pay.id);
    await takeOff();
    return json({ ok: true });
  }

  if (action === "mark") {
    const st = String(body.status || "");
    if (st === "refunded") {
      if (pay.status !== "paid") return json({ error: "not_paid" }, 409);
      const sum = round2(Number(body.sum || pay.amount));
      await db.from("payments").update({ status: "refunded", refunded_at: new Date().toISOString(), refund_amount: sum,
        note: ("סומן ידנית. " + String(body.note || "")).slice(0, 300) }).eq("id", pay.id);
      await takeOff();
      return json({ ok: true });
    }
    if (st === "cancelled") {
      if (!["pending", "review", "failed"].includes(pay.status)) return json({ error: "state" }, 409);
      await db.from("payments").update({ status: "cancelled", note: String(body.note || "").slice(0, 300) || pay.note }).eq("id", pay.id);
      return json({ ok: true });
    }
    return json({ error: "status" }, 400);
  }

  if (action === "approve_review") {
    if (pay.status !== "review") return json({ error: "state" }, 409);
    await db.from("payments").update({ status: "paid", paid_at: pay.paid_at || new Date().toISOString(),
      note: ("אושר ידנית אחרי בדיקה. " + (pay.error || "")).slice(0, 300) }).eq("id", pay.id);
    const res = await applyOnce(db, { ...pay, status: "paid" }, !!pay.parent_id);
    return json({ ok: res !== "error", res });
  }

  return json({ error: "action" }, 400);
});
