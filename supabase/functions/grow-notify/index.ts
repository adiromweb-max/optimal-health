// grow-notify: Grow's server-to-server callback (public, deploy with --no-verify-jwt).
// Trust comes from matching the stored processId + processToken (never shown to the payer),
// a cross-check with Grow's own info API, and the sum. Repeated callbacks change nothing.
import {
  billingFor, buildApproveForm, confirmWithGrowInfo, decideNotify, isUuid, normalizeNotify, parseGrowBody,
  type PaymentRow, stripCardData, type Notify,
} from "../_shared/grow-core.ts";
import { admin, applyOnce, env, growPost } from "../_shared/grow-io.ts";

const ok = () => new Response("ok", { status: 200 });
const retry = () => new Response("retry", { status: 500 });

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("method", { status: 405 });
  const raw = await req.text();
  const fields = parseGrowBody(raw, req.headers.get("content-type") || "");
  const n = normalizeNotify(fields);
  const kept = stripCardData(fields);
  let db;
  try { db = admin(); } catch { return retry(); }

  // 1. Find the payment this belongs to
  let origin: (PaymentRow & Record<string, any>) | null = null;
  if (isUuid(n.cField1)) {
    const { data } = await db.from("payments").select("*").eq("id", n.cField1).maybeSingle();
    origin = data;
    if (origin?.parent_id) {
      const { data: par } = await db.from("payments").select("*").eq("id", origin.parent_id).maybeSingle();
      origin = par;
    }
  }
  if (!origin && (n.directDebitId || n.recurringDebitId)) {
    const q = db.from("payments").select("*").is("parent_id", null).eq("recurring", true);
    const { data } = n.directDebitId
      ? await q.eq("grow_direct_debit_id", n.directDebitId).maybeSingle()
      : await q.eq("grow_recurring_debit_id", n.recurringDebitId).maybeSingle();
    origin = data;
  }
  let decision = decideNotify(n, origin);
  const logEvent = (result: string) => db.from("grow_events").insert({
    payment_id: origin?.id || null, transaction_id: n.transactionId || null, result, raw: kept,
  });

  // 2. Cross-check with Grow (on by default; GROW_VERIFY=0 turns it off)
  let verified: string = "skipped";
  if ((decision.action === "paid" || decision.action === "renewal") && (Deno.env.get("GROW_VERIFY") ?? "1") !== "0") {
    const pageCode = billingFor(origin!.plan, env).pageCode;
    try {
      const r = pageCode ? (decision.action === "paid"
        ? await growPost("getPaymentProcessInfo", [["pageCode", pageCode], ["processId", n.processId], ["processToken", n.processToken]])
        : await growPost("getTransactionInfo", [["pageCode", pageCode], ["transactionId", n.transactionId], ["transactionToken", n.transactionToken]]))
        : null;
      verified = r ? confirmWithGrowInfo(r.body, n, Number(origin!.amount)) : "unknown";
    } catch { verified = "unknown"; }
    if (verified === "mismatch") decision = { action: "review", reason: "grow_info_mismatch" };
    // A renewal has no secret of ours to match, so it needs Grow's word for it
    if (decision.action === "renewal" && verified !== "ok") decision = { action: "review", reason: "renewal_unverified" };
  }
  await logEvent(decision.action + ("reason" in decision ? ":" + decision.reason : "") + ` verify:${verified}`);

  const txFields = {
    grow_transaction_id: n.transactionId || null, grow_transaction_token: n.transactionToken || null,
    grow_asmachta: n.asmachta || null, card_suffix: n.cardSuffix || null, card_brand: n.cardBrand || null,
    grow_direct_debit_id: n.directDebitId || null, grow_recurring_debit_id: n.recurringDebitId || null,
    notify_raw: { ...kept, _verify: verified },
  };

  switch (decision.action) {
    case "reject":
    case "duplicate":
      return ok();

    case "failed": {
      await db.from("payments").update({ status: "failed", error: decision.reason, notify_raw: kept })
        .eq("id", origin!.id).eq("status", "pending");
      return ok();
    }

    case "review": {
      if (origin!.status === "pending") {
        await db.from("payments").update({ status: "review", error: decision.reason, ...txFields }).eq("id", origin!.id).eq("status", "pending");
      } else {
        await db.from("payments").insert({
          user_id: origin!.user_id, plan: origin!.plan, kind: origin!.kind, tier: origin!.tier, period: origin!.period,
          amount: isFinite(n.sum) ? n.sum : origin!.amount, currency: "ILS", status: "review", recurring: true,
          parent_id: origin!.id, error: decision.reason, grow_env: origin!.grow_env, ...txFields,
        });
      }
      return ok();
    }

    case "renewal_failed": {
      const { error } = await db.from("payments").insert({
        user_id: origin!.user_id, plan: origin!.plan, kind: origin!.kind, tier: origin!.tier, period: origin!.period,
        amount: origin!.amount, currency: "ILS", status: "failed", recurring: true, parent_id: origin!.id,
        error: decision.reason, grow_env: origin!.grow_env, ...txFields,
      });
      if (!error || String(error.code) !== "23505") {
        await db.from("profiles").update({ billing_status: "past_due" }).eq("id", origin!.user_id);
      }
      return ok();
    }

    case "paid": {
      const { data: won } = await db.from("payments").update({
        status: "paid", paid_at: new Date().toISOString(), ...txFields,
      }).eq("id", origin!.id).eq("status", "pending").select("*").maybeSingle();
      const row = won || origin!;
      const res = await applyOnce(db, row, false);
      if (res === "error") return retry();
      await approve(db, row.id, n, origin!.plan);
      return ok();
    }

    case "renewal": {
      const { data: row, error } = await db.from("payments").insert({
        user_id: origin!.user_id, plan: origin!.plan, kind: origin!.kind, tier: origin!.tier, period: origin!.period,
        amount: origin!.amount, currency: "ILS", status: "paid", recurring: true, parent_id: origin!.id,
        paid_at: new Date().toISOString(), grow_env: origin!.grow_env, ...txFields,
        grow_direct_debit_id: origin!.grow_direct_debit_id, grow_recurring_debit_id: origin!.grow_recurring_debit_id,
      }).select("*").single();
      if (error) return String(error.code) === "23505" ? ok() : retry(); // 23505: this transaction is already recorded
      const res = await applyOnce(db, row, true);
      if (res === "error") return retry();
      await approve(db, row.id, n, origin!.plan);
      return ok();
    }
  }
  return ok();
});

/** Grow asks for approveTransaction after each successful payment. */
async function approve(db: any, paymentId: string, n: Notify, plan: string) {
  const { data: row } = await db.from("payments").select("approved_at").eq("id", paymentId).maybeSingle();
  if (row?.approved_at) return;
  const pageCode = billingFor(plan, env).pageCode;
  if (!pageCode) return;
  try {
    const r = await growPost("approveTransaction", buildApproveForm(n, pageCode));
    await db.from("payments").update(r.ok ? { approved_at: new Date().toISOString() } : { error: "approve_failed" }).eq("id", paymentId);
  } catch {
    await db.from("payments").update({ error: "approve_unreachable" }).eq("id", paymentId);
  }
}
