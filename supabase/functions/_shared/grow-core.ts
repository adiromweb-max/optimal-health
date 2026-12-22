// Grow (formerly Meshulam) payments: pure logic shared by the edge functions.
// No network, no Deno or Node globals, so the same file runs under Deno (edge functions)
// and under Node (tests/grow-core.test.ts, with type stripping).
//
// Everything about money lives here: the price table, which Grow page code each plan uses,
// parsing and checking Grow's server-to-server notification, applying a paid plan to an
// account, and the refund quote from refunds.html.

export const VAT_RATE = 0.18; // Israeli VAT. Personal prices already include it; clinic prices are quoted before it.
export const FOUNDERS_BONUS_MONTHS = 3; // "מחזור המייסדים: 3 חודשים ראשונים בחינם" (clinics landing page)
export const MAX_EXTRA_PROFILES = 4; // 5 profiles in one account = owner + 4
export const REFUND_WINDOW_DAYS = 14; // refunds.html section 1
export const REFUND_WINDOW_EXTENDED_MONTHS = 4; // refunds.html section 1: disability, senior citizen, new immigrant
export const PAID_STATUS_CODE = "2"; // Grow: data[statusCode] "2" = "שולם" (paid)

export type PlanKind = "single" | "family" | "addon" | "clinic";
export type Period = "year" | "month";
export type PlanDef = {
  id: string;
  kind: PlanKind;
  period: Period;
  base: number; // list price in ILS
  vatIncluded: boolean; // true: base already includes VAT
  tier?: "clinic" | "pro" | "private";
  seats?: number;
  he: string; // description sent to Grow (shows on the receipt), no special characters
  en: string;
};

// The ONLY source of truth for what a plan costs. The client never sends an amount.
export const PLANS: Record<string, PlanDef> = {
  single_year: { id: "single_year", kind: "single", period: "year", base: 249, vatIncluded: true,
    he: "אופטימל מנוי שנתי", en: "Optimal yearly plan" },
  family_year: { id: "family_year", kind: "family", period: "year", base: 449, vatIncluded: true,
    he: "אופטימל מנוי משפחה שנתי עד 5 פרופילים", en: "Optimal family yearly plan up to 5 profiles" },
  addon_year: { id: "addon_year", kind: "addon", period: "year", base: 99, vatIncluded: true,
    he: "אופטימל פרופיל נוסף לשנה", en: "Optimal extra profile for one year" },
  clinic_month: { id: "clinic_month", kind: "clinic", tier: "clinic", seats: 50, period: "month", base: 290, vatIncluded: false,
    he: "אופטימל מסלול קליניקה חודשי", en: "Optimal Clinic plan monthly" },
  clinic_year: { id: "clinic_year", kind: "clinic", tier: "clinic", seats: 50, period: "year", base: 2900, vatIncluded: false,
    he: "אופטימל מסלול קליניקה שנתי", en: "Optimal Clinic plan yearly" },
  pro_month: { id: "pro_month", kind: "clinic", tier: "pro", seats: 200, period: "month", base: 590, vatIncluded: false,
    he: "אופטימל מסלול מקצועי חודשי", en: "Optimal Professional plan monthly" },
  pro_year: { id: "pro_year", kind: "clinic", tier: "pro", seats: 200, period: "year", base: 5900, vatIncluded: false,
    he: "אופטימל מסלול מקצועי שנתי", en: "Optimal Professional plan yearly" },
  private_month: { id: "private_month", kind: "clinic", tier: "private", seats: 1000, period: "month", base: 1490, vatIncluded: false,
    he: "אופטימל מסלול מותג פרטי חודשי", en: "Optimal Private label plan monthly" },
  private_year: { id: "private_year", kind: "clinic", tier: "private", seats: 1000, period: "year", base: 14900, vatIncluded: false,
    he: "אופטימל מסלול מותג פרטי שנתי", en: "Optimal Private label plan yearly" },
};

export const isPlanId = (id: unknown): id is string => typeof id === "string" && Object.prototype.hasOwnProperty.call(PLANS, id);
export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Amount actually charged, VAT included. */
export function priceOf(planId: string, vatRate: number = VAT_RATE): number {
  const p = PLANS[planId];
  if (!p) throw new Error("unknown plan");
  return p.vatIncluded ? p.base : round2(p.base * (1 + vatRate));
}

// ─── Environment: sandbox by default, page code per billing kind ───
export type Env = { get(k: string): string | undefined };
export const GROW_BASES = {
  sandbox: "https://sandbox.meshulam.co.il/api/light/server/1.0",
  production: "https://secure.meshulam.co.il/api/light/server/1.0",
};
export function growBase(env: Env): string {
  return (env.get("GROW_ENV") || "").trim().toLowerCase() === "production" ? GROW_BASES.production : GROW_BASES.sandbox;
}
export const isProduction = (env: Env) => growBase(env) === GROW_BASES.production;

/**
 * Which Grow payment page a plan goes through.
 * - Monthly clinic plans: the recurring (direct debit) page, GROW_PAGE_CODE_RECURRING. Required.
 * - Yearly plans: GROW_PAGE_CODE_YEARLY if Grow set up a yearly direct debit page (then it renews by itself),
 *   otherwise the regular page GROW_PAGE_CODE as a one-time yearly charge.
 */
export function billingFor(planId: string, env: Env): { pageCode: string | null; recurring: boolean; missing?: string } {
  const p = PLANS[planId];
  if (!p) return { pageCode: null, recurring: false, missing: "plan" };
  if (p.period === "month") {
    const pc = (env.get("GROW_PAGE_CODE_RECURRING") || "").trim();
    return pc ? { pageCode: pc, recurring: true } : { pageCode: null, recurring: true, missing: "GROW_PAGE_CODE_RECURRING" };
  }
  const yearly = (env.get("GROW_PAGE_CODE_YEARLY") || "").trim();
  if (yearly) return { pageCode: yearly, recurring: true };
  const pc = (env.get("GROW_PAGE_CODE") || "").trim();
  return pc ? { pageCode: pc, recurring: false } : { pageCode: null, recurring: false, missing: "GROW_PAGE_CODE" };
}

// ─── Text rules from Grow: "no special characters in any parameter" ───
export function sanitizeGrowText(s: unknown, max = 120): string {
  return String(s ?? "")
    .normalize("NFC")
    .replace(/[^\p{L}\p{N} .,@_+-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}
/** Grow needs a valid Israeli mobile number in the form 05XXXXXXXX. */
export function normalizeIlMobile(s: unknown): string | null {
  let d = String(s ?? "").replace(/[^\d+]/g, "");
  if (d.startsWith("+972")) d = "0" + d.slice(4);
  else if (d.startsWith("972")) d = "0" + d.slice(3);
  return /^05\d{8}$/.test(d) ? d : null;
}
/** Grow: "at least two names". */
export function normalizeFullName(s: unknown): string | null {
  const n = sanitizeGrowText(s, 60).replace(/[.,@_+]/g, " ").replace(/\s+/g, " ").trim();
  const parts = n.split(" ").filter((w) => w.replace(/-/g, "").length >= 2);
  return parts.length >= 2 ? n : null;
}
export const validEmail = (s: unknown) => typeof s === "string" && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s) && s.length <= 120;

/** Form fields for createPaymentProcess (sent as application/x-www-form-urlencoded). */
export function buildCreateProcessForm(o: {
  pageCode: string; userId: string; apiKey?: string; planId: string; amount: number; paymentId: string; uid: string;
  fullName: string; phone: string; email?: string; siteUrl: string; notifyUrl: string; lang?: "he" | "en"; paymentNum?: number;
}): [string, string][] {
  const p = PLANS[o.planId];
  const site = o.siteUrl.replace(/\/+$/, "");
  const f: [string, string][] = [
    ["pageCode", o.pageCode],
    ["userId", o.userId],
    ["sum", o.amount.toFixed(2)],
    ["successUrl", `${site}/app/?pay=success&pid=${o.paymentId}`],
    ["cancelUrl", `${site}/app/?pay=cancel&pid=${o.paymentId}`],
    ["description", sanitizeGrowText(o.lang === "en" ? p.en : p.he)],
    ["pageField[fullName]", o.fullName],
    ["pageField[phone]", o.phone],
    ["cField1", o.paymentId],
    ["cField2", o.uid],
    ["notifyUrl", o.notifyUrl],
  ];
  if (o.apiKey) f.push(["apiKey", o.apiKey]);
  if (o.email && validEmail(o.email)) f.push(["pageField[email]", o.email]);
  if (o.paymentNum && o.paymentNum >= 2 && o.paymentNum <= 48) f.push(["paymentNum", String(o.paymentNum)]);
  return f;
}

// ─── Notification parsing ───
// Grow's docs say the callback is posted "the same way as CreatePaymentProcess, NOT as JSON",
// while their sample is printed as JSON. Accept both: form keys like data[customFields][cField1],
// or a JSON body with nested objects.
type Flat = Record<string, string>;
function flattenJson(o: unknown, prefix: string, out: Flat) {
  if (o === null || o === undefined) return;
  if (typeof o === "object") {
    for (const [k, v] of Object.entries(o as Record<string, unknown>)) flattenJson(v, prefix ? `${prefix}[${k}]` : k, out);
  } else out[prefix] = String(o);
}
export function parseGrowBody(raw: string, contentType = ""): Flat {
  const out: Flat = {};
  const t = (raw || "").trim();
  if (contentType.includes("json") || t.startsWith("{")) {
    try { flattenJson(JSON.parse(t), "", out); return out; } catch { /* fall through to form parsing */ }
  }
  for (const [k, v] of new URLSearchParams(t)) out[k] = v;
  return out;
}

export type Notify = {
  topStatus: string; statusCode: string; statusText: string;
  processId: string; processToken: string; transactionId: string; transactionToken: string;
  asmachta: string; cardSuffix: string; cardBrand: string; sum: number; currencyOk: boolean;
  cField1: string; cField2: string; directDebitId: string; recurringDebitId: string;
  paymentsNum: string; allPaymentsNum: string; paymentDate: string;
  fields: Flat; // the full flat payload (kept in memory for approveTransaction, never stored as is)
};
const pick = (f: Flat, ...keys: string[]) => {
  for (const k of keys) if (f[k] != null && f[k] !== "") return String(f[k]).trim();
  return "";
};
export function normalizeNotify(f: Flat): Notify {
  const d = (k: string) => pick(f, `data[${k}]`, k);
  const sumTxt = d("sum").replace(/,/g, "");
  return {
    topStatus: pick(f, "status"),
    statusCode: d("statusCode"),
    statusText: d("status"),
    processId: d("processId"), processToken: d("processToken"),
    transactionId: d("transactionId"), transactionToken: d("transactionToken"),
    asmachta: d("asmachta"), cardSuffix: d("cardSuffix").slice(-4), cardBrand: d("cardBrand"),
    sum: sumTxt === "" ? NaN : Number(sumTxt), currencyOk: true,
    cField1: pick(f, "data[customFields][cField1]", "data[cField1]", "customFields[cField1]", "cField1"),
    cField2: pick(f, "data[customFields][cField2]", "data[cField2]", "customFields[cField2]", "cField2"),
    directDebitId: d("directDebitId"), recurringDebitId: d("recurringDebitId"),
    paymentsNum: d("paymentsNum"), allPaymentsNum: d("allPaymentsNum"), paymentDate: d("paymentDate"),
    fields: f,
  };
}
export const isPaid = (n: Pick<Notify, "statusCode" | "topStatus">) =>
  n.statusCode === PAID_STATUS_CODE && (n.topStatus === "" || n.topStatus === "1");

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: unknown) => typeof s === "string" && UUID_RE.test(s);

export type PaymentRow = {
  id: string; user_id: string; plan: string; amount: number; status: string; recurring?: boolean;
  grow_process_id?: string | null; grow_process_token?: string | null; grow_transaction_id?: string | null;
  grow_direct_debit_id?: string | null; grow_recurring_debit_id?: string | null;
  period_start?: string | null; period_end?: string | null; paid_at?: string | null; parent_id?: string | null;
};

export type Decision =
  | { action: "paid" }                // first charge of a pending row: mark paid, apply plan, approve
  | { action: "duplicate" }           // same transaction already recorded: change nothing
  | { action: "failed"; reason: string } // not paid: mark the pending row failed
  | { action: "renewal" }             // a later charge of a recurring payment: new row, extend period
  | { action: "renewal_failed"; reason: string } // a later recurring charge that failed
  | { action: "review"; reason: string }  // money may have moved but something doesn't match: hold for admin
  | { action: "reject"; reason: string }; // can't be tied to anything we created: ignore

/**
 * Decide what a notification means for the payment row it points to (found by cField1, or for a
 * recurring charge by its direct debit id). `origin` is that row, or null when nothing matched.
 */
export function decideNotify(n: Notify, origin: PaymentRow | null): Decision {
  if (!origin) return { action: "reject", reason: "unknown_payment" };
  const sameProcess = !!origin.grow_process_id && n.processId === String(origin.grow_process_id) &&
    !!origin.grow_process_token && n.processToken === String(origin.grow_process_token);
  const sameDebit = (!!origin.grow_direct_debit_id && n.directDebitId === String(origin.grow_direct_debit_id)) ||
    (!!origin.grow_recurring_debit_id && n.recurringDebitId === String(origin.grow_recurring_debit_id));
  if (origin.status === "pending") {
    if (!sameProcess) return { action: "reject", reason: "process_mismatch" };
    if (!isPaid(n)) return { action: "failed", reason: `status_${n.statusCode || n.topStatus || "unknown"}` };
    if (!(Math.abs(n.sum - Number(origin.amount)) < 0.01)) return { action: "review", reason: "sum_mismatch" };
    return { action: "paid" };
  }
  if (n.transactionId && origin.grow_transaction_id && n.transactionId === String(origin.grow_transaction_id)) {
    return { action: "duplicate" };
  }
  // A different transaction on a row that's already settled: only a recurring payment can have more charges.
  if (origin.status === "paid" && origin.recurring && (sameProcess || sameDebit)) {
    if (!isPaid(n)) return { action: "renewal_failed", reason: `status_${n.statusCode || n.topStatus || "unknown"}` };
    if (!(Math.abs(n.sum - Number(origin.amount)) < 0.01)) return { action: "review", reason: "renewal_sum_mismatch" };
    return { action: "renewal" };
  }
  if (!sameProcess && !sameDebit) return { action: "reject", reason: "process_mismatch" };
  return { action: "duplicate" };
}

/** Cross-check against Grow's own record (getPaymentProcessInfo / getTransactionInfo response). */
export function confirmWithGrowInfo(info: unknown, n: Notify, amount: number): "ok" | "mismatch" | "unknown" {
  const flat: Flat = {};
  flattenJson(info, "", flat);
  if (flat["status"] !== "1") return "unknown";
  // getPaymentProcessInfo: data[transactions][i][...]; getTransactionInfo: data[...] (shape unconfirmed)
  const rows: Flat[] = [];
  const byIdx: Record<string, Flat> = {};
  for (const [k, v] of Object.entries(flat)) {
    const m = k.match(/^data\[transactions\]\[(\d+)\]\[(\w+)\]$/);
    if (m) (byIdx[m[1]] = byIdx[m[1]] || {})[m[2]] = v;
  }
  rows.push(...Object.values(byIdx));
  if (!rows.length) {
    const single: Flat = {};
    for (const [k, v] of Object.entries(flat)) { const m = k.match(/^data\[(\w+)\]$/); if (m) single[m[1]] = v; }
    if (single.transactionId || single.statusCode) rows.push(single);
  }
  if (!rows.length) return "unknown";
  const t = rows.find((r) => r.transactionId === n.transactionId) || (rows.length === 1 && !n.transactionId ? rows[0] : null);
  if (!t) return "mismatch";
  if (t.statusCode !== PAID_STATUS_CODE) return "mismatch";
  if (t.sum != null && !(Math.abs(Number(String(t.sum).replace(/,/g, "")) - amount) < 0.01)) return "mismatch";
  return "ok";
}

/** Fields for approveTransaction, taken from the notification itself (Grow asks to echo them back). */
export function buildApproveForm(n: Notify, pageCode: string): [string, string][] {
  const keys = ["transactionId", "transactionToken", "transactionTypeId", "paymentType", "sum", "firstPaymentSum",
    "periodicalPaymentSum", "paymentsNum", "allPaymentsNum", "paymentDate", "asmachta", "description", "fullName",
    "payerPhone", "payerEmail", "cardSuffix", "cardType", "cardTypeCode", "cardBrand", "cardBrandCode", "cardExp",
    "processId", "processToken"];
  const out: [string, string][] = [["pageCode", pageCode]];
  for (const k of keys) {
    const v = pick(n.fields, `data[${k}]`, k);
    if (v !== "") out.push([k, v]);
  }
  return out;
}

/** What we keep of a notification: no card expiry, token or bank details, and the phone/email masked. */
export function stripCardData(f: Flat): Flat {
  const out: Flat = {};
  for (const [k, v] of Object.entries(f)) {
    const key = k.toLowerCase();
    if (/cardexp|cardtoken|token\]?$|bankaccount|cardnumber|cvv|tz|idnumber/.test(key) && !/processtoken|transactiontoken/.test(key)) continue;
    if (/transactiontoken|processtoken/.test(key)) { out[k] = v ? "***" : ""; continue; }
    if (/cardsuffix/.test(key)) { out[k] = String(v).slice(-4); continue; }
    if (/payerphone/.test(key)) { out[k] = String(v).replace(/\d(?=\d{3})/g, "*"); continue; }
    out[k] = v;
  }
  return out;
}

// ─── Dates (ISO yyyy-mm-dd, calendar math, no time zones) ───
const pad = (n: number) => String(n).padStart(2, "0");
export const isIsoDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
export function addMonths(iso: string, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const total = y * 12 + (m - 1) + months;
  const ny = Math.floor(total / 12), nm = total % 12 + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return `${ny}-${pad(nm)}-${pad(Math.min(d, last))}`;
}
export const addYears = (iso: string, years: number) => addMonths(iso, years * 12);
export const maxDate = (a: string | null | undefined, b: string) => (isIsoDate(a) && a > b ? a : b);
export function daysBetween(a: string, b: string): number {
  const ms = Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10));
  return Math.round(ms / 864e5);
}
/** Today's date in Israel, from an instant. */
export function israelToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

// ─── Applying a paid plan to the account ───
export type ProfileBilling = {
  account_type?: string | null; plan?: string | null; plan_until?: string | null; plan_source?: string | null;
  clinic_seats?: number | null; founders_used?: boolean | null;
};
export type ApplyResult = { patch: Record<string, unknown>; periodStart: string; periodEnd: string; foundersBonus: boolean };

/**
 * Personal single/family: one year from max(today, current plan_until).
 * Extra profile: one year from today (each slot is its own payment row; the count comes from the rows).
 * Clinic tiers: clinic mode, seats of the tier, one month or one year from max(today, plan_until).
 *   Founders: on the first clinic payment of an account that never had a free clinic period
 *   (admin activation or clinic code), 3 free months are added on top, once.
 */
export function applyPlan(profile: ProfileBilling, planId: string, o: { today: string; recurring: boolean; foundersOpen: boolean; renewal?: boolean }): ApplyResult {
  const p = PLANS[planId];
  if (!p) throw new Error("unknown plan");
  const { today } = o;
  if (p.kind === "addon") {
    return { patch: {}, periodStart: today, periodEnd: addYears(today, 1), foundersBonus: false };
  }
  const start = maxDate(profile.plan_until, today);
  let end = p.period === "month" ? addMonths(start, 1) : addYears(start, 1);
  const patch: Record<string, unknown> = {
    plan_source: "grow", plan_period: p.period, plan_renews: o.recurring,
    cancel_at_period_end: false, billing_status: "ok",
  };
  let foundersBonus = false;
  if (p.kind === "clinic") {
    const hadFreeClinic = profile.plan_source === "clinic" || profile.plan_source === "clinic_code";
    if (o.foundersOpen && !o.renewal && !profile.founders_used && !hadFreeClinic) {
      end = addMonths(end, FOUNDERS_BONUS_MONTHS);
      foundersBonus = true;
    }
    Object.assign(patch, { account_type: "clinic", plan: "clinic", plan_tier: p.tier, clinic_seats: p.seats });
    if (foundersBonus || hadFreeClinic) patch.founders_used = true;
  } else {
    Object.assign(patch, { plan: p.kind, plan_tier: null });
  }
  patch.plan_until = end;
  return { patch, periodStart: start, periodEnd: end, foundersBonus };
}

/** Which plans an account may buy right now (server-side check; the app shows the same rules). */
export function canBuy(planId: string, s: {
  account_type?: string | null; plan?: string | null; plan_until?: string | null; plan_source?: string | null;
  activeAddons: number; today: string;
}): { ok: true } | { ok: false; err: string } {
  const p = PLANS[planId];
  if (!p) return { ok: false, err: "plan" };
  const isClinic = s.account_type === "clinic";
  const active = isIsoDate(s.plan_until) && s.plan_until >= s.today;
  if (p.kind === "clinic") return { ok: true };
  if (isClinic) return { ok: false, err: "clinic_account" };
  if (p.kind === "addon") {
    if (!active) return { ok: false, err: "no_active_plan" };
    if (s.plan === "family") return { ok: false, err: "family_includes" };
    if (s.activeAddons >= MAX_EXTRA_PROFILES) return { ok: false, err: "max_profiles" };
    return { ok: true };
  }
  return { ok: true };
}

/** How many extra profiles (besides the owner) an account may hold. Mirrors public.family_allowance() in SQL. */
export function familyAllowance(s: { free: boolean; account_type?: string | null; plan?: string | null; plan_until?: string | null; plan_source?: string | null; activeAddons: number; today: string }): number {
  if (s.free) return MAX_EXTRA_PROFILES;
  if (s.account_type === "clinic") return MAX_EXTRA_PROFILES;
  if (s.plan_source === "grow") {
    const active = isIsoDate(s.plan_until) && s.plan_until >= s.today;
    if (!active) return 0;
    if (s.plan === "family") return MAX_EXTRA_PROFILES;
    return Math.min(MAX_EXTRA_PROFILES, s.activeAddons);
  }
  // accounts from before Grow (gift code, manual approval): same rule as before, unchanged
  return s.plan ? MAX_EXTRA_PROFILES : 0;
}

// ─── Cancellation and refund (refunds.html) ───
export type RefundQuote = {
  inWindow: boolean; deadline: string; fee: number; usedDays: number; periodDays: number; usedValue: number; refund: number;
};
/**
 * Section 1: within 14 days of the deal (4 months for a person with a disability, a senior citizen
 * or a new immigrant): refund minus a fee of 5% or 100 ILS, whichever is lower, minus the part of
 * the service period already used. Monthly clinic charges are not refunded; they stop (no commitment).
 */
export function refundQuote(pay: { amount: number; paid_at: string; period_start?: string | null; period_end?: string | null; plan: string },
  today: string, extended = false): RefundQuote {
  const paidDay = pay.paid_at.slice(0, 10);
  const deadline = extended ? addMonths(paidDay, REFUND_WINDOW_EXTENDED_MONTHS) : addDays(paidDay, REFUND_WINDOW_DAYS);
  const p = PLANS[pay.plan];
  const inWindow = !!p && p.period === "year" && today <= deadline;
  const amount = Number(pay.amount);
  const fee = round2(Math.min(amount * 0.05, 100));
  const ps = isIsoDate(pay.period_start) ? pay.period_start : paidDay;
  const pe = isIsoDate(pay.period_end) ? pay.period_end : addYears(ps, 1);
  const periodDays = Math.max(1, daysBetween(ps, pe));
  const usedDays = Math.min(periodDays, Math.max(0, daysBetween(ps, today)));
  const usedValue = round2(amount * usedDays / periodDays);
  const refund = inWindow ? Math.max(0, round2(amount - fee - usedValue)) : 0;
  return { inWindow, deadline, fee, usedDays, periodDays, usedValue, refund };
}
export function addDays(iso: string, days: number): string {
  const t = Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) + days * 864e5;
  const d = new Date(t);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** After a refund: take the refunded period off the account. */
export function revokeAfterRefund(profileUntil: string | null | undefined, pay: { period_start?: string | null; period_end?: string | null }, today: string): string {
  // If this payment's period is the last one on the account, the plan ends today (or where it started, if later).
  if (isIsoDate(pay.period_end) && isIsoDate(profileUntil) && profileUntil <= pay.period_end) {
    const back = isIsoDate(pay.period_start) && pay.period_start > today ? pay.period_start : today;
    return back;
  }
  // A later period was bought after this one: shorten by this payment's length.
  if (isIsoDate(pay.period_start) && isIsoDate(pay.period_end) && isIsoDate(profileUntil)) {
    const months = (+pay.period_end.slice(0, 4) - +pay.period_start.slice(0, 4)) * 12 + (+pay.period_end.slice(5, 7) - +pay.period_start.slice(5, 7));
    return months > 0 ? addMonths(profileUntil, -months) : addDays(profileUntil, -daysBetween(pay.period_start, pay.period_end));
  }
  return today;
}
