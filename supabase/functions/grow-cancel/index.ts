// grow-cancel: the user's own cancellation, as refunds.html describes it.
//   quote          what cancelling would mean right now (refund window, estimated refund)
//   stop_renewal   no further charges; the plan stays active until the end of the paid period
//   refund_request within 14 days (4 months for eligible groups): stop renewal and ask for a refund;
//                  the refund itself is sent by the admin from the payments screen (grow-admin)
import { isIsoDate, PLANS, refundQuote } from "../_shared/grow-core.ts";
import { admin, caller, CORS, json, stopDirectDebit, today } from "../_shared/grow-io.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let db;
  try { db = admin(); } catch { return json({ error: "config" }, 500); }
  const me = await caller(req, db);
  if (!me) return json({ error: "auth" }, 401);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* empty body = quote */ }
  const action = String(body.action || "quote");
  const extended = body.extended === true;
  const d0 = today();

  const { data: prof } = await db.from("profiles")
    .select("name, plan, plan_until, plan_source, plan_renews, cancel_at_period_end, billing_payment_id").eq("id", me.id).maybeSingle();
  if (!prof) return json({ error: "profile" }, 404);
  // The latest paid charge that could still be refunded
  const { data: pays } = await db.from("payments").select("*").eq("user_id", me.id).eq("status", "paid")
    .is("refunded_at", null).order("paid_at", { ascending: false }).limit(5);
  const last = (pays || []).find((p: any) => PLANS[p.plan]?.period === "year") || null;
  const quote = last ? refundQuote(last, d0, extended) : null;
  const state = {
    until: prof.plan_until, renews: !!prof.plan_renews && !prof.cancel_at_period_end, cancelled: !!prof.cancel_at_period_end,
    quote, payment: last ? { id: last.id, plan: last.plan, amount: last.amount, paid_at: last.paid_at, refund_requested_at: last.refund_requested_at } : null,
  };
  if (action === "quote") return json(state);

  const stopRenewal = async (): Promise<"stopped" | "manual" | "none"> => {
    await db.from("profiles").update({ cancel_at_period_end: true, plan_renews: false }).eq("id", me.id);
    if (!prof.billing_payment_id) return "none";
    const { data: origin } = await db.from("payments").select("*").eq("id", prof.billing_payment_id).maybeSingle();
    if (!origin || !origin.recurring) return "none";
    try {
      const r = await stopDirectDebit(origin);
      if (r.ok) { await db.from("payments").update({ cancelled_at: new Date().toISOString() }).eq("id", origin.id); return "stopped"; }
    } catch { /* falls through to manual */ }
    await db.from("payments").update({ error: "stop_debit_failed" }).eq("id", origin.id);
    await db.from("profiles").update({ billing_status: "cancel_pending" }).eq("id", me.id);
    return "manual";
  };
  const ticket = (subject: string, text: string) => db.from("tickets").insert({
    user_id: me.id, email: me.email, name: prof.name || "", category: "billing", subject, body: text,
  });

  if (action === "stop_renewal") {
    const grow = await stopRenewal();
    await ticket("ביטול חידוש מנוי",
      `המשתמש ביטל את החידוש מתוך מסך ניהול המנוי. המנוי נשאר פעיל עד ${prof.plan_until || "-"}.\n` +
      (grow === "manual" ? "שימו לב: עצירת הוראת הקבע בגרואו נכשלה, צריך לעצור אותה ידנית במסך התשלומים.\n" : "") + `מייל: ${me.email}`);
    return json({ ok: true, grow, until: prof.plan_until });
  }

  if (action === "refund_request") {
    if (!last || !quote || !quote.inWindow) return json({ error: "window", state }, 409);
    if (last.refund_requested_at) return json({ ok: true, again: true, quote });
    await db.from("payments").update({
      refund_requested_at: new Date().toISOString(), refund_due: quote.refund, refund_extended: extended,
    }).eq("id", last.id);
    const grow = await stopRenewal();
    await ticket("ביטול עסקה והחזר כספי",
      `המשתמש ביקש ביטול עסקה בתוך תקופת הביטול${extended ? " המורחבת (הצהיר: אדם עם מוגבלות, אזרח ותיק או עולה חדש)" : ""}.\n` +
      `תשלום: ${last.amount} ש"ח מ-${String(last.paid_at).slice(0, 10)}. החזר מחושב: ${quote.refund} ש"ח ` +
      `(דמי ביטול ${quote.fee}, ניצול ${quote.usedDays} ימים בשווי ${quote.usedValue}).\n` +
      `את ההחזר מבצעים במסך הניהול, לשונית תשלומים, עד ${addDaysTxt(14)}.\n` +
      (grow === "manual" ? "שימו לב: עצירת הוראת הקבע בגרואו נכשלה, צריך לעצור ידנית.\n" : "") + `מייל: ${me.email}`);
    return json({ ok: true, grow, quote });
  }
  return json({ error: "action" }, 400);
});

function addDaysTxt(days: number) {
  const d = new Date(Date.now() + days * 864e5);
  return isIsoDate(d.toISOString().slice(0, 10)) ? d.toISOString().slice(0, 10) : "";
}
