// Grow payments core: no network. Run with:  node --test tests/
// (Node 22.18+ strips the TypeScript types by itself; Deno runs it too: deno test tests/)
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addMonths, addYears, applyPlan, billingFor, buildApproveForm, buildCreateProcessForm, canBuy, confirmWithGrowInfo,
  decideNotify, familyAllowance, isPaid, normalizeFullName, normalizeIlMobile, normalizeNotify, parseGrowBody, PLANS,
  priceOf, refundQuote, revokeAfterRefund, sanitizeGrowText, stripCardData, growBase, GROW_BASES,
} from "../supabase/functions/_shared/grow-core.ts";

const envOf = (o: Record<string, string>) => ({ get: (k: string) => o[k] });
const PID = "0b9b6e1c-3c1e-4a51-9a8e-1f2d3c4b5a69";
const UID = "7a1e2b3c-4d5e-4f60-8a9b-0c1d2e3f4a5b";

// ─── price table ───
test("prices: personal include VAT, clinic tiers get 18% added", () => {
  assert.equal(priceOf("single_year"), 249);
  assert.equal(priceOf("family_year"), 449);
  assert.equal(priceOf("addon_year"), 99);
  assert.equal(priceOf("clinic_month"), 342.2);
  assert.equal(priceOf("clinic_year"), 3422);
  assert.equal(priceOf("pro_month"), 696.2);
  assert.equal(priceOf("pro_year"), 6962);
  assert.equal(priceOf("private_month"), 1758.2);
  assert.equal(priceOf("private_year"), 17582);
  assert.throws(() => priceOf("free_lunch"));
  assert.equal(Object.keys(PLANS).length, 9);
});
test("yearly clinic billing is ten monthly charges (two months free)", () => {
  for (const t of ["clinic", "pro", "private"]) assert.equal(PLANS[t + "_year"].base, PLANS[t + "_month"].base * 10);
});

// ─── environment and page codes ───
test("sandbox is the default; production only when asked", () => {
  assert.equal(growBase(envOf({})), GROW_BASES.sandbox);
  assert.equal(growBase(envOf({ GROW_ENV: "something" })), GROW_BASES.sandbox);
  assert.equal(growBase(envOf({ GROW_ENV: "production" })), GROW_BASES.production);
});
test("page codes: monthly needs the recurring page; yearly is one-time unless a yearly recurring page is set", () => {
  const e = envOf({ GROW_PAGE_CODE: "REG" });
  assert.deepEqual(billingFor("single_year", e), { pageCode: "REG", recurring: false });
  assert.equal(billingFor("clinic_month", e).missing, "GROW_PAGE_CODE_RECURRING");
  const e2 = envOf({ GROW_PAGE_CODE: "REG", GROW_PAGE_CODE_RECURRING: "REC", GROW_PAGE_CODE_YEARLY: "YR" });
  assert.deepEqual(billingFor("clinic_month", e2), { pageCode: "REC", recurring: true });
  assert.deepEqual(billingFor("family_year", e2), { pageCode: "YR", recurring: true });
});

// ─── payer fields ───
test("phone, name and text rules", () => {
  assert.equal(normalizeIlMobile("050-123-4567"), "0501234567");
  assert.equal(normalizeIlMobile("+972 52 765 4321"), "0527654321");
  assert.equal(normalizeIlMobile("03-1234567"), null);
  assert.equal(normalizeFullName("עדי"), null);
  assert.equal(normalizeFullName("  עדי   אלון "), "עדי אלון");
  assert.equal(normalizeFullName("Dana O'Neil-Cohen"), "Dana O Neil-Cohen");
  assert.equal(sanitizeGrowText('מנוי "שנתי" <b>'), "מנוי שנתי b");
});
test("createPaymentProcess form carries the row id and user id, and the server amount", () => {
  const f = Object.fromEntries(buildCreateProcessForm({ pageCode: "P", userId: "U", planId: "pro_month", amount: priceOf("pro_month"),
    paymentId: PID, uid: UID, fullName: "עדי אלון", phone: "0501234567", email: "a@b.co",
    siteUrl: "https://optimal.a-webm.com/", notifyUrl: "https://x.supabase.co/functions/v1/grow-notify" }));
  assert.equal(f.sum, "696.20");
  assert.equal(f.cField1, PID);
  assert.equal(f.cField2, UID);
  assert.equal(f.successUrl, `https://optimal.a-webm.com/app/?pay=success&pid=${PID}`);
  assert.equal(f.cancelUrl, `https://optimal.a-webm.com/app/?pay=cancel&pid=${PID}`);
  assert.equal(f["pageField[email]"], "a@b.co");
  assert.equal(f.apiKey, undefined);
});

// ─── notification parsing ───
const formNotify = (o: Record<string, string>) => new URLSearchParams({
  status: "1", err: "",
  "data[statusCode]": "2", "data[status]": "שולם", "data[sum]": "249",
  "data[processId]": "734754", "data[processToken]": "tok-abc",
  "data[transactionId]": "33123456", "data[transactionToken]": "ttok",
  "data[asmachta]": "30012345", "data[cardSuffix]": "1234", "data[cardExp]": "1128", "data[cardBrand]": "Visa",
  "data[payerPhone]": "0501234567", "data[customFields][cField1]": PID, ...o,
}).toString();
const pending = { id: PID, user_id: UID, plan: "single_year", amount: 249, status: "pending", recurring: false,
  grow_process_id: "734754", grow_process_token: "tok-abc" };

test("parses form-encoded and JSON callbacks the same way", () => {
  const a = normalizeNotify(parseGrowBody(formNotify({}), "application/x-www-form-urlencoded"));
  const b = normalizeNotify(parseGrowBody(JSON.stringify({ status: 1, err: "", data: { statusCode: 2, sum: "249", processId: 734754,
    processToken: "tok-abc", transactionId: 33123456, cardSuffix: "1234", customFields: { cField1: PID } } }), "application/json"));
  for (const n of [a, b]) {
    assert.equal(n.cField1, PID); assert.equal(n.processId, "734754"); assert.equal(n.sum, 249);
    assert.equal(n.transactionId, "33123456"); assert.ok(isPaid(n));
  }
});
test("good callback on a pending row: paid", () => {
  assert.deepEqual(decideNotify(normalizeNotify(parseGrowBody(formNotify({}))), pending), { action: "paid" });
});
test("wrong sum: held for review, not applied", () => {
  const d = decideNotify(normalizeNotify(parseGrowBody(formNotify({ "data[sum]": "1" }))), pending);
  assert.deepEqual(d, { action: "review", reason: "sum_mismatch" });
});
test("unknown process: no row, or a token that doesn't match, is rejected", () => {
  const n = normalizeNotify(parseGrowBody(formNotify({})));
  assert.equal(decideNotify(n, null).action, "reject");
  assert.equal(decideNotify(normalizeNotify(parseGrowBody(formNotify({ "data[processToken]": "forged" }))), pending).action, "reject");
  assert.equal(decideNotify(normalizeNotify(parseGrowBody(formNotify({ "data[processId]": "1" }))), pending).action, "reject");
});
test("repeated callback for a row already paid: duplicate, nothing changes", () => {
  const paid = { ...pending, status: "paid", grow_transaction_id: "33123456" };
  assert.equal(decideNotify(normalizeNotify(parseGrowBody(formNotify({}))), paid).action, "duplicate");
  // a different transaction on a one-time row is not a renewal either
  assert.equal(decideNotify(normalizeNotify(parseGrowBody(formNotify({ "data[transactionId]": "999" }))), paid).action, "duplicate");
});
test("failed status: the pending row is marked failed", () => {
  const d = decideNotify(normalizeNotify(parseGrowBody(formNotify({ "data[statusCode]": "3", "data[status]": "נכשל" }))), pending);
  assert.deepEqual(d, { action: "failed", reason: "status_3" });
  assert.equal(decideNotify(normalizeNotify(parseGrowBody(formNotify({ status: "0" }))), pending).action, "failed");
});
test("recurring: a later charge is a renewal; a failed later charge is flagged", () => {
  const origin = { ...pending, plan: "clinic_month", amount: 342.2, status: "paid", recurring: true,
    grow_transaction_id: "33123456", grow_direct_debit_id: "DD1" };
  const later = normalizeNotify(parseGrowBody(formNotify({ "data[transactionId]": "44000001", "data[sum]": "342.20",
    "data[directDebitId]": "DD1", "data[processToken]": "" })));
  assert.equal(decideNotify(later, origin).action, "renewal");
  const bad = normalizeNotify(parseGrowBody(formNotify({ "data[transactionId]": "44000002", "data[statusCode]": "5",
    "data[directDebitId]": "DD1", "data[processToken]": "" })));
  assert.equal(decideNotify(bad, origin).action, "renewal_failed");
  const stranger = normalizeNotify(parseGrowBody(formNotify({ "data[transactionId]": "44000003", "data[directDebitId]": "OTHER", "data[processToken]": "" })));
  assert.equal(decideNotify(stranger, origin).action, "reject");
});
test("Grow info cross-check", () => {
  const n = normalizeNotify(parseGrowBody(formNotify({})));
  const info = (o: Record<string, string>) => ({ status: 1, err: "", data: { processId: "734754", transactions: [
    { transactionId: "33123456", statusCode: "2", sum: "249", ...o }] } });
  assert.equal(confirmWithGrowInfo(info({}), n, 249), "ok");
  assert.equal(confirmWithGrowInfo(info({ sum: "100" }), n, 249), "mismatch");
  assert.equal(confirmWithGrowInfo(info({ statusCode: "3" }), n, 249), "mismatch");
  assert.equal(confirmWithGrowInfo({ status: 0, err: { id: 716 } }, n, 249), "unknown");
});
test("stored notification keeps no card expiry or tokens; approve echoes the fields", () => {
  const f = parseGrowBody(formNotify({ "data[cardToken]": "secret" }));
  const s = stripCardData(f);
  assert.equal(s["data[cardExp]"], undefined);
  assert.equal(s["data[cardToken]"], undefined);
  assert.equal(s["data[processToken]"], "***");
  assert.equal(s["data[cardSuffix]"], "1234");
  assert.equal(s["data[payerPhone]"], "*******567");
  const a = Object.fromEntries(buildApproveForm(normalizeNotify(f), "PG"));
  assert.equal(a.pageCode, "PG"); assert.equal(a.transactionId, "33123456"); assert.equal(a.processToken, "tok-abc");
  assert.equal(a.asmachta, "30012345");
});

// ─── plan application dates ───
test("date math clamps month ends and leap days", () => {
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2027-11-30", 3), "2028-02-29");
  assert.equal(addYears("2028-02-29", 1), "2029-02-28");
  assert.equal(addMonths("2026-12-22", 1), "2027-01-22");
});
test("personal plan: one year from today, or from the current end date if later", () => {
  const T = "2026-12-22";
  let r = applyPlan({ plan_until: null }, "single_year", { today: T, recurring: false, foundersOpen: true });
  assert.equal(r.patch.plan_until, "2027-12-22"); assert.equal(r.patch.plan, "single"); assert.equal(r.patch.plan_source, "grow");
  assert.equal(r.patch.plan_renews, false);
  r = applyPlan({ plan_until: "2027-03-01" }, "family_year", { today: T, recurring: true, foundersOpen: true });
  assert.equal(r.periodStart, "2027-03-01"); assert.equal(r.patch.plan_until, "2028-03-01"); assert.equal(r.patch.plan, "family");
  r = applyPlan({ plan_until: "2025-01-01" }, "single_year", { today: T, recurring: false, foundersOpen: true });
  assert.equal(r.patch.plan_until, "2027-12-22");
});
test("extra profile: one year slot, account untouched", () => {
  const r = applyPlan({ plan_until: "2027-05-01" }, "addon_year", { today: "2026-12-22", recurring: false, foundersOpen: true });
  assert.deepEqual(r.patch, {}); assert.equal(r.periodEnd, "2027-12-22");
});
test("clinic: seats per tier, founders' 3 months once, not after a free clinic period, not on renewals", () => {
  const T = "2026-12-22";
  let r = applyPlan({ account_type: "personal" }, "clinic_month", { today: T, recurring: true, foundersOpen: true });
  assert.equal(r.patch.account_type, "clinic"); assert.equal(r.patch.clinic_seats, 50); assert.equal(r.patch.plan_tier, "clinic");
  assert.equal(r.patch.plan_until, "2027-04-22"); assert.ok(r.foundersBonus); assert.equal(r.patch.founders_used, true);
  r = applyPlan({ account_type: "clinic", plan_until: "2027-04-22", founders_used: true, plan_source: "grow" }, "clinic_month",
    { today: "2027-01-22", recurring: true, foundersOpen: true, renewal: true });
  assert.equal(r.patch.plan_until, "2027-05-22"); assert.ok(!r.foundersBonus);
  r = applyPlan({ account_type: "clinic", plan_until: "2027-03-22", plan_source: "clinic_code" }, "pro_year",
    { today: T, recurring: false, foundersOpen: true });
  assert.equal(r.patch.plan_until, "2028-03-22"); assert.equal(r.patch.clinic_seats, 200); assert.ok(!r.foundersBonus);
  r = applyPlan({}, "private_year", { today: T, recurring: false, foundersOpen: false });
  assert.equal(r.patch.plan_until, "2027-12-22"); assert.equal(r.patch.clinic_seats, 1000);
});
test("who may buy what, and how many extra profiles", () => {
  const T = "2026-12-22";
  assert.deepEqual(canBuy("addon_year", { plan: "single", plan_until: "2027-01-01", activeAddons: 0, today: T }), { ok: true });
  assert.equal((canBuy("addon_year", { plan: "single", plan_until: "2026-01-01", activeAddons: 0, today: T }) as any).err, "no_active_plan");
  assert.equal((canBuy("addon_year", { plan: "family", plan_until: "2027-01-01", activeAddons: 0, today: T }) as any).err, "family_includes");
  assert.equal((canBuy("addon_year", { plan: "single", plan_until: "2027-01-01", activeAddons: 4, today: T }) as any).err, "max_profiles");
  assert.equal((canBuy("single_year", { account_type: "clinic", activeAddons: 0, today: T }) as any).err, "clinic_account");
  assert.equal(familyAllowance({ free: false, plan: "single", plan_source: "grow", plan_until: "2027-01-01", activeAddons: 2, today: T }), 2);
  assert.equal(familyAllowance({ free: false, plan: "family", plan_source: "grow", plan_until: "2027-01-01", activeAddons: 0, today: T }), 4);
  assert.equal(familyAllowance({ free: false, plan: "gift", plan_source: "coupon", plan_until: "2027-01-01", activeAddons: 0, today: T }), 4);
  assert.equal(familyAllowance({ free: false, plan: null, activeAddons: 0, today: T }), 0);
});

// ─── cancellation and refunds (refunds.html) ───
test("refund within 14 days: fee is 5% or 100, whichever lower, minus the days used", () => {
  const pay = { amount: 249, paid_at: "2026-12-22T10:00:00Z", period_start: "2026-12-22", period_end: "2027-12-22", plan: "single_year" };
  let q = refundQuote(pay, "2026-12-22");
  assert.ok(q.inWindow); assert.equal(q.fee, 12.45); assert.equal(q.usedValue, 0); assert.equal(q.refund, 236.55);
  q = refundQuote(pay, "2027-01-01");
  assert.equal(q.usedDays, 10); assert.equal(q.usedValue, 6.82); assert.equal(q.refund, 229.73);
  assert.equal(q.deadline, "2027-01-05");
  q = refundQuote(pay, "2027-01-06");
  assert.ok(!q.inWindow); assert.equal(q.refund, 0);
  q = refundQuote(pay, "2027-04-01", true);
  assert.ok(q.inWindow); assert.equal(q.deadline, "2027-04-22");
  const big = refundQuote({ ...pay, amount: 6962, plan: "pro_year" }, "2026-12-22");
  assert.equal(big.fee, 100);
  assert.ok(!refundQuote({ ...pay, plan: "clinic_month", amount: 342.2 }, "2026-12-23").inWindow); // monthly: stop, no refund
  // a renewal bought ahead (period starts later): nothing used yet
  assert.equal(refundQuote({ ...pay, period_start: "2027-06-01", period_end: "2028-06-01" }, "2026-12-25").usedValue, 0);
});
test("refund takes the paid period off the account", () => {
  assert.equal(revokeAfterRefund("2027-12-22", { period_start: "2026-12-22", period_end: "2027-12-22" }, "2026-12-30"), "2026-12-30");
  assert.equal(revokeAfterRefund("2028-12-22", { period_start: "2026-12-22", period_end: "2027-12-22" }, "2026-12-30"), "2027-12-22");
  assert.equal(revokeAfterRefund("2028-06-01", { period_start: "2027-06-01", period_end: "2028-06-01" }, "2026-12-30"), "2027-06-01");
});
