// Grow payments: the parts that touch the network (Supabase and Grow). Deno only.
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { applyPlan, type Env, growBase, israelToday, isIsoDate, PLANS } from "./grow-core.ts";

export const env: Env = { get: (k: string) => Deno.env.get(k) };
export const ADMIN_EMAILS = ["adialon27@gmail.com", "adiromweb@gmail.com"];
export const FREE_EMAILS = [...ADMIN_EMAILS, "ddkeret@zahav.net.il"];

export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

/** Service-role client: these functions are the only writers of payments and billing columns. */
export function admin(): SupabaseClient {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("supabase env missing");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** The signed-in caller, from the JWT the app sends with functions.invoke. */
export async function caller(req: Request, db: SupabaseClient): Promise<{ id: string; email: string } | null> {
  const h = req.headers.get("Authorization") || "";
  const token = h.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data?.user) return null;
  return { id: data.user.id, email: (data.user.email || "").toLowerCase() };
}

/** POST a form to Grow and read the JSON answer. Grow takes form data, not JSON. */
export async function growPost(method: string, fields: [string, string][]): Promise<{ ok: boolean; body: any; httpStatus: number }> {
  const res = await fetch(`${growBase(env)}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields).toString(),
    signal: AbortSignal.timeout(20000),
  });
  const text = await res.text();
  let body: any = null;
  try { body = JSON.parse(text); } catch { body = { raw: text.slice(0, 500) }; }
  return { ok: res.ok && String(body?.status) === "1", body, httpStatus: res.status };
}

export const today = () => israelToday();

/** Paid extra-profile slots still valid today. */
export async function activeAddons(db: SupabaseClient, uid: string): Promise<number> {
  const { count } = await db.from("payments").select("id", { count: "exact", head: true })
    .eq("user_id", uid).eq("plan", "addon_year").eq("status", "paid").gte("period_end", today());
  return count || 0;
}

export function siteUrl(): string {
  return (Deno.env.get("SITE_URL") || "https://optimal.a-webm.com").replace(/\/+$/, "");
}
export function notifyUrl(): string {
  return `${(Deno.env.get("SUPABASE_URL") || "").replace(/\/+$/, "")}/functions/v1/grow-notify`;
}
export const foundersOpen = () => (Deno.env.get("FOUNDERS_OPEN") ?? "1").trim() !== "0";

/** Stop a recurring Grow charge (updateDirectDebit, changeStatus=2). */
export async function stopDirectDebit(pay: { grow_transaction_id?: string | null; grow_transaction_token?: string | null; grow_asmachta?: string | null }) {
  const userId = Deno.env.get("GROW_USER_ID") || "";
  if (!pay.grow_transaction_id || !pay.grow_transaction_token || !pay.grow_asmachta || !userId) {
    return { ok: false, body: { err: "missing identifiers" }, httpStatus: 0 };
  }
  return await growPost("updateDirectDebit", [
    ["userId", userId],
    ["transactionId", String(pay.grow_transaction_id)],
    ["transactionToken", String(pay.grow_transaction_token)],
    ["asmachta", String(pay.grow_asmachta)],
    ["changeStatus", "2"],
  ]);
}

export const planLabel = (id: string) => PLANS[id]?.he || id;
export { isIsoDate };

/** Apply the plan of a paid row to its account exactly once (claim with applied_at). */
export async function applyOnce(db: any, row: any, renewal: boolean): Promise<"applied" | "already" | "error"> {
  const { data: claimed } = await db.from("payments").update({ applied_at: new Date().toISOString() })
    .eq("id", row.id).eq("status", "paid").is("applied_at", null).select("id").maybeSingle();
  if (!claimed) return "already";
  try {
    const { data: prof, error: pe } = await db.from("profiles")
      .select("account_type, plan, plan_until, plan_source, clinic_seats, founders_used").eq("id", row.user_id).maybeSingle();
    if (pe || !prof) throw new Error("profile");
    const r = applyPlan(prof, row.plan, { today: today(), recurring: !!row.recurring, foundersOpen: foundersOpen(), renewal });
    const patch: Record<string, unknown> = { ...r.patch };
    if (row.recurring && Object.keys(patch).length) patch.billing_payment_id = row.parent_id || row.id;
    if (Object.keys(patch).length) {
      const { error } = await db.from("profiles").update(patch).eq("id", row.user_id);
      if (error) throw error;
    }
    await db.from("payments").update({ period_start: r.periodStart, period_end: r.periodEnd, founders_bonus: r.foundersBonus }).eq("id", row.id);
    return "applied";
  } catch (e) {
    await db.from("payments").update({ applied_at: null, error: "apply_failed" }).eq("id", row.id);
    return "error";
  }
}

