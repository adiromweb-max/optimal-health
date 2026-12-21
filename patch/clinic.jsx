// ─── קליניקות: חשבון במצב קליניקה מנהל מטופלים (תתי פרופילים), מעלה בדיקות בשמם,
// חותם להם תוכנית פעולה, ויכול לתת לכל מטופל קוד אישי לצפייה באפליקציה שלו ───
let RAW_RESULTS = [];       // כל שורות התוצאות שהמשתמש רשאי לראות (לחישובי הדשבורד)
let MK_ROWS = [];           // שורות המדדים מהשרת
let ACTION_PLANS = [];      // תוכניות פעולה של הפרופיל הפעיל
let MY_CLINICS = {};        // מטופל מקושר: sub_id -> מיתוג הקליניקה
const tt = (he, en) => (isEN() ? en : he);
const IS_CLINIC = () => (/[?&]demo=clinic/.test(location.search)) || (!!PROFILE && !!PROFILE.data && PROFILE.data.account_type === "clinic");
const CLINIC = () => (PROFILE && PROFILE.data && PROFILE.data.clinic) || {};
const isLinkedSub = (s) => !!s && !!PROFILE && !!s.owner && s.owner !== PROFILE.id;
const CLINIC_KINDS = [
  ["prev", "רפואה מונעת ואריכות ימים", "Preventive and longevity medicine"],
  ["family", "רפואת משפחה פרטית", "Private family practice"],
  ["diet", "דיאטנים ונטורופתים", "Dietitians and naturopaths"],
  ["lab", "מכון בדיקות או ביוהאקינג", "Testing or biohacking center"],
];
const mkFromRow = (r) => ({
  code: r.code, he: r.name_he, cat: r.category, unit: r.unit || "",
  optMin: r.opt_min == null ? undefined : +r.opt_min, optMax: r.opt_max == null ? undefined : +r.opt_max,
  stdMin: r.std_min == null ? undefined : +r.std_min, stdMax: r.std_max == null ? undefined : +r.std_max,
  higherBetter: r.higher_better, once: r.once, hist: [],
});
const monthsSince = (iso) => {
  if (!iso) return Infinity;
  const a = new Date(iso), b = new Date();
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) - (b.getDate() < a.getDate() ? 1 : 0);
};
function patientSummary(s) {
  const rows = RAW_RESULTS.filter((r) => r.sub_id === s.id);
  const byCode = {};
  rows.forEach((r) => { (byCode[r.marker_code] = byCode[r.marker_code] || []).push(r); });
  const n = { optimal: 0, watch: 0, alert: 0 };
  const flagged = [], markers = [];
  let worse = 0;
  MK_ROWS.forEach((mr) => {
    if (mr.sex_scope && s.sex && mr.sex_scope !== s.sex) return;
    const h = (byCode[mr.code] || []).slice().sort((a, b) => (a.test_date < b.test_date ? -1 : 1));
    if (!h.length) return;
    const m = mkFromRow(mr);
    if (!m.higherBetter && (m.optMax == null || m.stdMax == null)) return;
    m.hist = h.map((x) => ({ v: +x.value, d: x.test_date }));
    const st = statusOf(m);
    n[st]++; markers.push(m);
    if (st !== "optimal" && !m.once) flagged.push({ m, st, worse: m.hist.length > 1 && trendOf(m) === "down" });
    if (m.hist.length > 1 && trendOf(m) === "down" && !m.once) worse++;
  });
  flagged.sort((a, b) => (a.st === "alert" ? -1 : 1) - (b.st === "alert" ? -1 : 1) || (b.worse - a.worse));
  const dates = [...new Set(rows.map((r) => r.test_date))].sort();
  const last = dates.length ? dates[dates.length - 1] : null;
  const recall = s.recall_months || 12;
  const months = monthsSince(last);
  return { n, flagged, worse, last, tests: dates.length, due: !!last && months >= recall, months,
    none: !last, score: markers.length ? scoreAt(markers) : null, attention: n.alert > 0 || worse > 0 };
}
const fmtDay = (iso) => iso ? new Date(iso).toLocaleDateString(isEN() ? "en-GB" : "he-IL", { day: "numeric", month: "short", year: "2-digit" }) : "";
const ageOf = (s) => s.birth_year ? new Date().getFullYear() - s.birth_year : null;
async function loadClinicExtras() {
  ACTION_PLANS = [];
  MY_CLINICS = {};
  try {
    if (ACTIVE_SUB) {
      const { data } = await sb.from("action_plans").select("*").eq("sub_id", ACTIVE_SUB.id)
        .order("created_at", { ascending: false });
      ACTION_PLANS = data || [];
    }
    if (!IS_CLINIC() && SUBS.some(isLinkedSub)) {
      const { data } = await sb.rpc("my_clinics");
      (data || []).forEach((r) => { MY_CLINICS[r.sub_id] = r.clinic || {}; });
    }
  } catch (e) { console.warn("clinic extras failed", e); }
}
// קוד מטופל מהקישור (?clinic=CODE) נשמר עד שהמטופל מחובר
try {
  const cm = location.search.match(/[?&]clinic=([A-Za-z0-9]{6,12})/);
  if (cm) localStorage.setItem("opt_clinic_code", cm[1].toUpperCase());
} catch (e) {}
async function joinClinicCode(code) {
  const { data, error } = await sb.rpc("clinic_join", { p_code: code });
  if (error) return { ok: false, err: "net" };
  if (data && data.ok) {
    try { localStorage.setItem("opt_sub", data.sub); } catch (e) {}
    track("clinic_join");
  }
  return data || { ok: false };
}
const joinErr = (e) => ({
  code: tt("הקוד לא נמצא. כדאי לבדוק שהוקלד בדיוק כמו שקיבלת.", "That code wasn't found. Check it was typed exactly as you got it."),
  taken: tt("הקוד הזה כבר מקושר לחשבון אחר. אפשר לבקש מהקליניקה קוד חדש.", "This code is already linked to another account. Ask the clinic for a new one."),
  self: tt("זה קוד של מטופל בקליניקה שלך. הוא מיועד למטופל עצמו.", "This is a code for one of your own patients. It's meant for the patient."),
}[e] || tt("משהו השתבש. כדאי לנסות שוב.", "Something went wrong. Please try again."));

// לוגו הקליניקה: מוקטן בדפדפן לתמונה קטנה ונשמר ישירות בפרופיל
function shrinkImage(file, max = 192) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      res(cv.toDataURL("image/png"));
    };
    img.onerror = rej; img.src = url;
  });
}
const ClinicLogo = ({ c, size = 40 }) => (
  c && c.logo
    ? <img src={c.logo} alt="" style={{ width: size, height: size, borderRadius: size * 0.28, objectFit: "contain",
        background: "#fff", padding: size * 0.08, boxSizing: "border-box", flexShrink: 0 }} />
    : <div style={{ width: size, height: size, borderRadius: size * 0.28, flexShrink: 0, display: "flex",
        alignItems: "center", justifyContent: "center", background: "rgba(62,201,184,0.12)",
        border: `1px solid ${C.hi}44`, color: C.hi }}><Ph name="first-aid-kit" size={size * 0.5} /></div>
);
const fieldStyle = { boxSizing: "border-box", width: "100%", background: C.paper, border: `1.5px solid ${C.line}`,
  borderRadius: 12, padding: "10px 12px", fontSize: 14, color: C.ink, fontFamily: "inherit", outline: "none" };
const FieldLbl = ({ children }) => (
  <div style={{ fontSize: 12, fontWeight: 700, color: C.soft, margin: "12px 0 6px" }}>{children}</div>
);
const Sheet = ({ title, onClose, children }) => (
  <div className="helpWrap" onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(6,11,20,.62)",
    display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
    <div className="helpCard fadeIn" onClick={(e) => e.stopPropagation()} dir={DIR()}
      style={{ width: "100%", maxWidth: 520, maxHeight: "88vh", overflowY: "auto", background: C.card,
        borderRadius: "24px 24px 0 0", padding: "18px 18px 26px", boxSizing: "border-box" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
        <div style={{ fontFamily: SERIF, fontSize: 19, fontWeight: 700 }}>{title}</div>
        <button onClick={onClose} aria-label={tt("סגירה", "Close")} style={{ background: "none", border: "none",
          color: C.muted, cursor: "pointer", padding: 4 }}><Ph name="x" size={20} /></button>
      </div>
      {children}
    </div>
  </div>
);

// ─── טופס מטופל: הוספה ועריכה ───
function PatientForm({ sub, onClose, onSaved }) {
  const [f, setF] = useState(() => ({
    name: sub?.name || "", sex: sub?.sex || null, year: sub?.birth_year ? String(sub.birth_year) : "",
    phone: sub?.phone || "", email: sub?.email || "", ref: sub?.ext_ref || "",
    recall: sub?.recall_months ? String(sub.recall_months) : "12", note: sub?.note || "" }));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ok = f.name.trim().length >= 2 && f.sex;
  const save = async () => {
    if (!ok || busy) return;
    setBusy(true); setErr(null);
    const y = parseInt(f.year, 10);
    if (DEMO_CLINIC) {
      const upd = { ...(sub || { id: "demo-n" + Date.now(), owner: "demo-clinic", archived: false }), name: f.name.trim(), sex: f.sex,
        birth_year: y || null, phone: f.phone, email: f.email, ext_ref: f.ref, recall_months: +f.recall || 12, note: f.note };
      SUBS = sub ? SUBS.map((x) => (x.id === upd.id ? upd : x)) : [...SUBS, upd];
      if (ACTIVE_SUB && ACTIVE_SUB.id === upd.id) ACTIVE_SUB = upd;
      setBusy(false); onSaved && onSaved(upd); return;
    }
    let s = sub;
    if (!s) {
      const { data, error } = await sb.rpc("add_sub_profile", { p_name: f.name.trim(), p_gender: f.sex,
        p_birth_year: y >= 1920 && y <= 2026 ? y : 0 });
      if (error) { setErr(T("ob_err")); setBusy(false); return; }
      s = data;
      track("clinic_patient_add");
    }
    const patch = { name: f.name.trim(), sex: f.sex, birth_year: y >= 1920 && y <= 2026 ? y : null,
      phone: f.phone.trim() || null, email: f.email.trim().toLowerCase() || null, ext_ref: f.ref.trim() || null,
      recall_months: Math.min(36, Math.max(1, parseInt(f.recall, 10) || 12)), note: f.note.trim() || null };
    const { data: upd, error: e2 } = await sb.from("sub_profiles").update(patch).eq("id", s.id).select().single();
    if (e2) { setErr(T("ob_err")); setBusy(false); return; }
    SUBS = sub ? SUBS.map((x) => (x.id === upd.id ? upd : x)) : [...SUBS, upd];
    if (ACTIVE_SUB && ACTIVE_SUB.id === upd.id) ACTIVE_SUB = upd;
    setBusy(false);
    onSaved && onSaved(upd);
  };
  return (
    <Sheet title={sub ? tt("פרטי מטופל", "Patient details") : tt("מטופל חדש", "New patient")} onClose={onClose}>
      <FieldLbl>{tt("שם מלא", "Full name")}</FieldLbl>
      <input style={fieldStyle} value={f.name} onChange={set("name")} autoFocus={!sub} />
      <FieldLbl>{tt("מין ושנת לידה", "Sex and birth year")}</FieldLbl>
      <div style={{ display: "flex", gap: 7 }}>
        {[["m", T("ob_m")], ["f", T("ob_f")]].map(([v, t]) => (
          <button key={v} onClick={() => setF({ ...f, sex: v })} style={{ flex: 1, padding: "10px 0", borderRadius: 12,
            fontFamily: "inherit", fontSize: 13.5, fontWeight: 600, cursor: "pointer",
            border: f.sex === v ? `1.5px solid ${C.hi}` : `1.5px solid ${C.line}`,
            background: f.sex === v ? "rgba(62,201,184,0.12)" : "none", color: f.sex === v ? C.hi : C.soft }}>{t}</button>
        ))}
        <input style={{ ...fieldStyle, width: 96, direction: "ltr", textAlign: "center" }} inputMode="numeric" maxLength={4}
          placeholder={tt("שנה", "Year")} value={f.year} onChange={(e) => setF({ ...f, year: e.target.value.replace(/\D/g, "") })} />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <div style={{ flex: 1 }}>
          <FieldLbl>{tt("טלפון", "Phone")}</FieldLbl>
          <input style={{ ...fieldStyle, direction: "ltr" }} inputMode="tel" value={f.phone} onChange={set("phone")} />
        </div>
        <div style={{ flex: 1 }}>
          <FieldLbl>{tt("מספר תיק", "File no.")}</FieldLbl>
          <input style={{ ...fieldStyle, direction: "ltr" }} value={f.ref} onChange={set("ref")} />
        </div>
      </div>
      <FieldLbl>{tt("מייל", "Email")}</FieldLbl>
      <input style={{ ...fieldStyle, direction: "ltr" }} inputMode="email" value={f.email} onChange={set("email")} />
      <FieldLbl>{tt("בדיקה חוזרת כל", "Re-test every")}</FieldLbl>
      <div style={{ display: "flex", gap: 7 }}>
        {["3", "6", "12"].map((v) => (
          <button key={v} onClick={() => setF({ ...f, recall: v })} style={{ flex: 1, padding: "9px 0", borderRadius: 12,
            fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer",
            border: f.recall === v ? `1.5px solid ${C.hi}` : `1.5px solid ${C.line}`,
            background: f.recall === v ? "rgba(62,201,184,0.12)" : "none", color: f.recall === v ? C.hi : C.soft }}>
            {tt(`${v} חודשים`, `${v} months`)}</button>
        ))}
      </div>
      <FieldLbl>{tt("הערה פנימית (רק הקליניקה רואה)", "Internal note (clinic only)")}</FieldLbl>
      <textarea style={{ ...fieldStyle, minHeight: 64, resize: "vertical" }} value={f.note} onChange={set("note")} />
      <button onClick={save} disabled={!ok || busy} style={{ ...btn(), width: "100%", marginTop: 16, padding: "12px 0",
        opacity: !ok || busy ? 0.55 : 1 }}>{busy ? T("ob_saving") : sub ? tt("שמירה", "Save") : tt("הוספת מטופל", "Add patient")}</button>
      {err && <div style={{ color: C.alert, fontSize: 12.5, marginTop: 8, textAlign: "center" }}>{err}</div>}
    </Sheet>
  );
}

// ─── קוד גישה אישי למטופל ───
function AccessSheet({ sub, onClose, onChanged }) {
  const [code, setCode] = useState(sub.access_code || null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(null);
  const [arm, setArm] = useState(false);
  const link = code ? `${location.origin}/app/?clinic=${code}` : "";
  const issue = async () => {
    if (DEMO_CLINIC) { const d = "DM" + Math.random().toString(36).slice(2, 8).toUpperCase(); setCode(d);
      SUBS = SUBS.map((x) => (x.id === sub.id ? { ...x, access_code: d } : x)); return; }
    setBusy(true);
    const { data } = await sb.rpc("clinic_issue_code", { p_sub: sub.id });
    if (data) { setCode(data); SUBS = SUBS.map((x) => (x.id === sub.id ? { ...x, access_code: data } : x)); track("clinic_code_issue"); }
    setBusy(false);
  };
  const reset = async () => {
    if (!arm) { setArm(true); setTimeout(() => setArm(false), 4000); return; }
    setBusy(true); setArm(false);
    await sb.rpc("clinic_reset_code", { p_sub: sub.id });
    SUBS = SUBS.map((x) => (x.id === sub.id ? { ...x, access_code: null, patient_user: null } : x));
    setCode(null); setBusy(false); onChanged && onChanged();
  };
  const copy = (what, txt) => { try { navigator.clipboard.writeText(txt); } catch (e) {} setCopied(what); setTimeout(() => setCopied(null), 1800); };
  const c = CLINIC();
  const msg = tt(
    `שלום ${sub.name}, כאן ${c.doctor || c.name || "הקליניקה"}. את תוצאות הבדיקות שלך והתוכנית שבנינו יחד אפשר לראות באפליקציית אופטימל. נכנסים בקישור ונרשמים עם המייל שלך:\n${link}\nאם תתבקש, הקוד שלך: ${code}`,
    `Hi ${sub.name}, this is ${c.doctor || c.name || "the clinic"}. You can see your test results and the plan we built together in the Optimal app. Open the link and sign up with your email:\n${link}\nIf asked, your code is: ${code}`);
  return (
    <Sheet title={tt("גישה למטופל", "Patient access")} onClose={onClose}>
      <div style={{ fontSize: 13.5, color: C.soft, lineHeight: 1.65 }}>
        {tt(`הקוד נותן ל${sub.name} לראות באפליקציה רק את הפרופיל שלו, לקריאה בלבד: הגרפים, המדדים ותוכנית הפעולה החתומה. הוא לא רואה הערות פנימיות ולא מטופלים אחרים.`,
          `The code lets ${sub.name} see only their own profile in the app, read-only: graphs, markers and the signed action plan. They never see internal notes or other patients.`)}
      </div>
      {!code ? (
        <button onClick={issue} disabled={busy} style={{ ...btn(), width: "100%", marginTop: 16, padding: "12px 0" }}>
          <Ph name="key" size={17} color="#101828" /> {busy ? T("ob_saving") : tt("יצירת קוד אישי", "Create a personal code")}</button>
      ) : (
        <>
          <div style={{ marginTop: 16, textAlign: "center", fontFamily: "monospace", fontSize: 30, fontWeight: 700,
            letterSpacing: "0.18em", color: C.hi, background: C.paper, border: `1px solid ${C.line}`, borderRadius: 16,
            padding: "14px 0", direction: "ltr" }}>{code}</div>
          <div style={{ fontSize: 12.5, color: C.muted, marginTop: 8, textAlign: "center" }}>
            {sub.patient_user ? tt("המטופל כבר מחובר לפרופיל", "The patient is already connected") : tt("עדיין לא נוצל", "Not used yet")}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <button onClick={() => copy("msg", msg)} style={{ ...btn(), flex: 1, padding: "11px 0" }}>
              <Ph name={copied === "msg" ? "check" : "chat-text"} size={16} color="#101828" />
              {copied === "msg" ? tt("הועתק", "Copied") : tt("העתקת הודעה למטופל", "Copy message")}</button>
            <button onClick={() => copy("link", link)} style={{ ...btn(true), padding: "11px 14px" }}>
              <Ph name={copied === "link" ? "check" : "link"} size={16} /> {tt("קישור", "Link")}</button>
          </div>
          {sub.phone && (
            <a href={`https://wa.me/${sub.phone.replace(/\D/g, "").replace(/^0/, "972")}?text=${encodeURIComponent(msg)}`}
              target="_blank" rel="noopener" style={{ ...btn(true), width: "100%", marginTop: 8, padding: "11px 0",
                boxSizing: "border-box", textDecoration: "none" }}>
              <Ph name="whatsapp-logo" size={17} /> {tt("שליחה בוואטסאפ", "Send on WhatsApp")}</a>
          )}
          <button onClick={reset} disabled={busy} style={{ ...btn(true), width: "100%", marginTop: 14, padding: "10px 0",
            fontSize: 12.5, color: arm ? C.alert : C.muted, borderColor: arm ? C.alert : C.line }}>
            {arm ? tt("לחיצה נוספת מבטלת את הקוד ומנתקת את המטופל", "Tap again to revoke the code and disconnect")
              : tt("ביטול הקוד וניתוק הגישה", "Revoke code and access")}</button>
        </>
      )}
    </Sheet>
  );
}

// ─── תוכנית פעולה חתומה ───
const PLAN_TEMPLATES = [
  { he: "שיפור פרופיל השומנים", en: "Improve the lipid profile",
    items: [["להוסיף 30 גרם סיבים מסיסים ביום (שיבולת שועל, קטניות)", "Add 30 g of soluble fibre a day (oats, legumes)"],
      ["אירובי בעצימות בינונית 150 דקות בשבוע", "150 minutes of moderate cardio a week"],
      ["בדיקת ApoB ופרופיל שומנים חוזרת בעוד 3 חודשים", "Repeat ApoB and lipid panel in 3 months"]] },
  { he: "איזון סוכר ותנגודת לאינסולין", en: "Glucose and insulin resistance",
    items: [["הליכה של 10 דקות אחרי כל ארוחה עיקרית", "A 10-minute walk after each main meal"],
      ["חלבון וירק בתחילת הארוחה, פחמימה בסוף", "Protein and vegetables first, carbs last"],
      ["בדיקת HbA1c ואינסולין בצום חוזרת בעוד 3 חודשים", "Repeat HbA1c and fasting insulin in 3 months"]] },
  { he: "השלמת חסרים", en: "Correcting deficiencies",
    items: [["ויטמין D לפי המינון שנקבע בפגישה", "Vitamin D at the dose set in the visit"],
      ["בדיקת ויטמין D ופריטין חוזרת בעוד 3 חודשים", "Repeat vitamin D and ferritin in 3 months"]] },
];
function PlanEditor({ sub, plan, onClose, onSaved }) {
  const c = CLINIC();
  const [title, setTitle] = useState(plan?.title || "");
  const [items, setItems] = useState(() => (plan?.items || []).map((x) => x.t));
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState(plan?.note || "");
  const [next, setNext] = useState(plan?.next_test || "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const addItem = () => { const t = draft.trim(); if (t) { setItems([...items, t]); setDraft(""); } };
  const useTpl = (tp) => { setTitle(isEN() ? tp.en : tp.he); setItems(tp.items.map((p) => (isEN() ? p[1] : p[0]))); };
  const save = async (sign) => {
    if (busy || title.trim().length < 2 || !items.length) return;
    if (DEMO_CLINIC) {
      const row = { id: plan ? plan.id : "dp" + Date.now(), sub_id: sub.id, title: title.trim(), items: items.map((t) => ({ t })),
        note: note.trim() || null, next_test: next || null,
        signed_by: sign ? (c.doctor || c.name) : plan?.signed_by || null, signed_at: sign ? new Date().toISOString() : plan?.signed_at || null };
      DEMO_PLANS[sub.id] = [row]; ACTION_PLANS = [row]; onSaved && onSaved(); return;
    }
    setBusy(true); setErr(null);
    const { data: { user } } = await sb.auth.getUser();
    const row = { owner: user.id, sub_id: sub.id, title: title.trim(), items: items.map((t) => ({ t })),
      note: note.trim() || null, next_test: next || null, updated_at: new Date().toISOString(),
      ...(sign ? { signed_by: c.doctor || c.name || PROFILE.name, signed_at: new Date().toISOString() } : {}) };
    const q = plan ? sb.from("action_plans").update(row).eq("id", plan.id) : sb.from("action_plans").insert(row);
    const { error } = await q;
    if (error) { setErr(T("ob_err")); setBusy(false); return; }
    track(sign ? "clinic_plan_sign" : "clinic_plan_draft");
    setBusy(false); onSaved && onSaved();
  };
  const del = async () => {
    if (!plan || busy) return;
    if (DEMO_CLINIC) { DEMO_PLANS[sub.id] = []; ACTION_PLANS = []; onSaved && onSaved(); return; }
    setBusy(true);
    await sb.from("action_plans").delete().eq("id", plan.id);
    setBusy(false); onSaved && onSaved();
  };
  return (
    <Sheet title={tt(`תוכנית פעולה ל${sub.name}`, `Action plan for ${sub.name}`)} onClose={onClose}>
      {!plan && !items.length && (
        <>
          <div style={{ fontSize: 12.5, color: C.muted, marginTop: 4 }}>{tt("אפשר להתחיל מתבנית ולערוך:", "Start from a template and edit:")}</div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 8 }}>
            {PLAN_TEMPLATES.map((tp) => (
              <button key={tp.he} onClick={() => useTpl(tp)} style={{ ...btn(true, true), fontSize: 12.5 }}>{isEN() ? tp.en : tp.he}</button>
            ))}
          </div>
        </>
      )}
      <FieldLbl>{tt("כותרת", "Title")}</FieldLbl>
      <input style={fieldStyle} value={title} onChange={(e) => setTitle(e.target.value)} />
      <FieldLbl>{tt("מה עושים", "What to do")}</FieldLbl>
      {items.map((t, i) => (
        <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "8px 10px", marginBottom: 6,
          background: C.paper, borderRadius: 12, fontSize: 13.5, lineHeight: 1.5 }}>
          <Ph name="check-circle" size={17} color={C.hi} style={{ marginTop: 2 }} />
          <span style={{ flex: 1 }}>{t}</span>
          <button onClick={() => setItems(items.filter((_, j) => j !== i))} aria-label={tt("הסרה", "Remove")}
            style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", padding: 2 }}><Ph name="x" size={15} /></button>
        </div>
      ))}
      <div style={{ display: "flex", gap: 7 }}>
        <input style={fieldStyle} value={draft} placeholder={tt("צעד חדש", "New step")} onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addItem(); } }} />
        <button onClick={addItem} style={{ ...btn(true), padding: "0 14px" }} aria-label={tt("הוספה", "Add")}><Plus size={17} /></button>
      </div>
      <FieldLbl>{tt("הסבר קצר למטופל", "A short note for the patient")}</FieldLbl>
      <textarea style={{ ...fieldStyle, minHeight: 60, resize: "vertical" }} value={note} onChange={(e) => setNote(e.target.value)} />
      <FieldLbl>{tt("בדיקה חוזרת עד", "Re-test by")}</FieldLbl>
      <input type="date" style={{ ...fieldStyle, direction: "ltr" }} value={next} onChange={(e) => setNext(e.target.value)} />
      <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
        <button onClick={() => save(true)} disabled={busy || title.trim().length < 2 || !items.length}
          style={{ ...btn(), flex: 1, padding: "12px 0", opacity: busy || title.trim().length < 2 || !items.length ? 0.55 : 1 }}>
          <Ph name="signature" size={17} color="#101828" /> {tt("חתימה ושליחה למטופל", "Sign and share")}</button>
        <button onClick={() => save(false)} disabled={busy} style={{ ...btn(true), padding: "12px 14px" }}>{tt("טיוטה", "Draft")}</button>
      </div>
      <div style={{ fontSize: 11.5, color: C.muted, marginTop: 8, lineHeight: 1.5 }}>
        {tt(`ייחתם בשם ${c.doctor || c.name || PROFILE.name}. המטופל רואה רק תוכנית חתומה, ורק אם הוא מחובר עם הקוד האישי שלו.`,
          `Signed as ${c.doctor || c.name || PROFILE.name}. The patient only sees signed plans, and only if connected with their personal code.`)}</div>
      {plan && <button onClick={del} style={{ ...btn(true), width: "100%", marginTop: 12, padding: "9px 0", fontSize: 12.5, color: C.muted }}>
        {tt("מחיקת התוכנית", "Delete plan")}</button>}
      {err && <div style={{ color: C.alert, fontSize: 12.5, marginTop: 8, textAlign: "center" }}>{err}</div>}
    </Sheet>
  );
}
// תצוגת התוכנית: אצל המטופל (קריאה) ואצל הקליניקה (עם עריכה)
function ClinicCareCard({ onEdit }) {
  if ((!LIVE && !DEMO_CLINIC) || !ACTIVE_SUB) return null;
  const linked = isLinkedSub(ACTIVE_SUB);
  if (!linked && !IS_CLINIC()) return null;
  const c = linked ? (MY_CLINICS[ACTIVE_SUB.id] || {}) : CLINIC();
  const plan = ACTION_PLANS.find((p) => p.signed_at) || (IS_CLINIC() ? ACTION_PLANS[0] : null);
  return (
    <Card style={{ padding: "16px 18px", borderColor: `${C.hi}44` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
        <ClinicLogo c={c} size={42} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", color: C.muted }}>
            {linked ? tt("המעקב שלך בליווי", "Your tracking, guided by") : tt("תוכנית הפעולה של המטופל", "Patient action plan")}</div>
          <div style={{ fontSize: 15.5, fontWeight: 700, marginTop: 2 }}>{c.name || tt("הקליניקה", "The clinic")}</div>
          {c.doctor && <div style={{ fontSize: 12.5, color: C.soft }}>{c.doctor}</div>}
        </div>
        {onEdit && <button onClick={onEdit} style={{ ...btn(true, true), fontSize: 12.5 }}>
          <Ph name={plan ? "pencil-simple" : "plus"} size={15} /> {plan ? tt("עריכה", "Edit") : tt("תוכנית חדשה", "New plan")}</button>}
      </div>
      {plan ? (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ fontFamily: SERIF, fontSize: 17, fontWeight: 700, flex: 1 }}>{plan.title}</div>
            {!plan.signed_at && <span style={{ fontSize: 11, fontWeight: 700, color: C.watch, background: C.watchBg,
              borderRadius: 20, padding: "3px 10px" }}>{tt("טיוטה", "Draft")}</span>}
          </div>
          {plan.note && <div style={{ fontSize: 13, color: C.soft, lineHeight: 1.6, marginTop: 6 }}>{plan.note}</div>}
          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 7 }}>
            {(plan.items || []).map((it, i) => (
              <div key={i} style={{ display: "flex", gap: 9, alignItems: "flex-start", fontSize: 13.5, lineHeight: 1.55 }}>
                <span style={{ width: 22, height: 22, borderRadius: 11, flexShrink: 0, display: "flex", alignItems: "center",
                  justifyContent: "center", background: "rgba(62,201,184,0.12)", color: C.hi, fontSize: 11.5, fontWeight: 700 }}>{i + 1}</span>
                <span>{it.t}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12, fontSize: 11.5, color: C.muted }}>
            {plan.signed_at && <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <Ph name="seal-check" size={14} color={C.hi} /> {tt("נחתם ע\"י", "Signed by")} {plan.signed_by} · {fmtDay(plan.signed_at)}</span>}
            {plan.next_test && <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <Ph name="calendar-check" size={14} /> {tt("בדיקה חוזרת עד", "Re-test by")} {fmtDay(plan.next_test)}</span>}
          </div>
        </div>
      ) : (
        <div style={{ fontSize: 13, color: C.muted, marginTop: 12, lineHeight: 1.6 }}>
          {linked ? tt("כשהקליניקה תחתום על תוכנית פעולה, היא תופיע כאן.", "When the clinic signs an action plan, it will show up here.")
            : tt("עוד אין תוכנית. תוכנית חתומה מופיעה למטופל באפליקציה שלו.", "No plan yet. A signed plan appears in the patient's own app.")}</div>
      )}
    </Card>
  );
}

// ─── פס המטופל הפעיל בצד הקליניקה ───
function ClinicPatientBar({ goTo, onChanged }) {
  const [sheet, setSheet] = useState(null);
  if (!IS_CLINIC() || !ACTIVE_SUB) return null;
  const s = ACTIVE_SUB;
  const sm = patientSummary(s);
  const age = ageOf(s);
  const refresh = async () => { setSheet(null); if (DEMO_CLINIC) demoSetSub(ACTIVE_SUB); else await loadLive(); onChanged && onChanged(); };
  const toList = async () => { await setActiveSub(null); goTo("clinic"); onChanged && onChanged(); };
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", background: C.card,
        border: `1px solid ${C.hi}44`, borderRadius: 18, padding: "11px 14px", marginBottom: 14 }}>
        <button onClick={toList} style={{ ...btn(true, true), fontSize: 12.5 }}>
          <ArrowRight size={14} style={{ transform: isEN() ? "scaleX(-1)" : "none" }} /> {tt("כל המטופלים", "All patients")}</button>
        <div style={{ flex: 1, minWidth: 140 }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>{s.name}</div>
          <div style={{ fontSize: 11.5, color: C.muted }}>
            {[age ? tt(`בן/בת ${age}`, `Age ${age}`) : null, s.ext_ref ? tt(`תיק ${s.ext_ref}`, `File ${s.ext_ref}`) : null,
              sm.last ? tt(`בדיקה אחרונה ${fmtDay(sm.last)}`, `Last test ${fmtDay(sm.last)}`) : tt("עוד אין בדיקות", "No tests yet")]
              .filter(Boolean).join(" · ")}</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button onClick={() => goTo("upload")} style={{ ...btn(false, true), fontSize: 12.5 }}>
            <Ph name="camera" size={15} color="#101828" /> {tt("העלאת בדיקה", "Upload test")}</button>
          <button onClick={() => setSheet("plan")} style={{ ...btn(true, true), fontSize: 12.5 }}>
            <Ph name="clipboard-text" size={15} /> {tt("תוכנית", "Plan")}</button>
          <button onClick={() => setSheet("access")} style={{ ...btn(true, true), fontSize: 12.5,
            color: s.patient_user ? C.hi : C.ink }}>
            <Ph name={s.patient_user ? "device-mobile-camera" : "key"} size={15} /> {tt("גישה למטופל", "Access")}</button>
          <button onClick={() => setSheet("edit")} aria-label={tt("פרטי מטופל", "Patient details")}
            style={{ ...btn(true, true), padding: "8px 10px" }}><Ph name="gear-six" size={15} /></button>
        </div>
      </div>
      {sheet === "edit" && <PatientForm sub={s} onClose={() => setSheet(null)} onSaved={refresh} />}
      {sheet === "access" && <AccessSheet sub={s} onClose={refresh} onChanged={() => {}} />}
      {sheet === "plan" && <PlanEditor sub={s} plan={ACTION_PLANS[0]} onClose={() => setSheet(null)} onSaved={refresh} />}
    </>
  );
}

// ─── הגדרות הקליניקה ───
function ClinicSettings({ onClose }) {
  const c0 = CLINIC();
  const [c, setC] = useState({ name: c0.name || "", doctor: c0.doctor || "", kind: c0.kind || "prev", logo: c0.logo || null });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const pickLogo = async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try { setC({ ...c, logo: await shrinkImage(f) }); } catch (x) { setErr(tt("לא הצלחנו לקרוא את התמונה", "Couldn't read that image")); }
  };
  const save = async () => {
    setBusy(true); setErr(null);
    const clinic = { ...c0, ...c, name: c.name.trim(), doctor: c.doctor.trim() };
    if (DEMO_CLINIC) { PROFILE.data.clinic = clinic; onClose(); return; }
    const { error } = await sb.from("profiles").update({ clinic }).eq("id", PROFILE.id);
    if (error) { setErr(T("ob_err")); setBusy(false); return; }
    PROFILE.data.clinic = clinic;
    setBusy(false); onClose();
  };
  const seats = PROFILE.data.clinic_seats;
  return (
    <Sheet title={tt("הגדרות הקליניקה", "Clinic settings")} onClose={onClose}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6 }}>
        <ClinicLogo c={c} size={58} />
        <label style={{ ...btn(true, true), fontSize: 12.5, cursor: "pointer" }}>
          <Ph name="image" size={15} /> {c.logo ? tt("החלפת לוגו", "Replace logo") : tt("העלאת לוגו", "Upload logo")}
          <input type="file" accept="image/*" onChange={pickLogo} style={{ display: "none" }} /></label>
        {c.logo && <button onClick={() => setC({ ...c, logo: null })} style={{ ...btn(true, true), fontSize: 12.5, color: C.muted }}>
          {tt("הסרה", "Remove")}</button>}
      </div>
      <FieldLbl>{tt("שם הקליניקה", "Clinic name")}</FieldLbl>
      <input style={fieldStyle} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} />
      <FieldLbl>{tt("שם המטפל כפי שיופיע בחתימה", "Practitioner name for the signature")}</FieldLbl>
      <input style={fieldStyle} value={c.doctor} placeholder={tt("למשל: ד\"ר נועה לוי", "e.g. Dr. Noa Levi")}
        onChange={(e) => setC({ ...c, doctor: e.target.value })} />
      <FieldLbl>{tt("תחום", "Field")}</FieldLbl>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {CLINIC_KINDS.map(([k, he, en]) => (
          <button key={k} onClick={() => setC({ ...c, kind: k })} style={{ textAlign: "start", padding: "10px 12px",
            borderRadius: 12, fontFamily: "inherit", fontSize: 13.5, cursor: "pointer",
            border: c.kind === k ? `1.5px solid ${C.hi}` : `1.5px solid ${C.line}`,
            background: c.kind === k ? "rgba(62,201,184,0.10)" : "none", color: c.kind === k ? C.hi : C.soft }}>{isEN() ? en : he}</button>
        ))}
      </div>
      <div style={{ marginTop: 16, background: C.paper, borderRadius: 14, padding: "12px 14px", fontSize: 12.5, color: C.soft, lineHeight: 1.65 }}>
        <div style={{ fontWeight: 700, color: C.ink, marginBottom: 4 }}>{tt("המסלול שלך", "Your plan")}</div>
        {seats ? tt(`עד ${seats} מטופלים פעילים במעקב.`, `Up to ${seats} active patients.`) : null}{" "}
        {tt("מסלולים חודשיים לפי גודל הקליניקה, עם חודשיים מתנה בחיוב שנתי. לשינוי מסלול או הגדלת מכסה אפשר לפנות דרך עזרה ותמיכה.",
          "Monthly plans by clinic size, with two months free on yearly billing. To change plan or raise your allowance, reach us through Help and support.")}
      </div>
      <button onClick={save} disabled={busy || c.name.trim().length < 2} style={{ ...btn(), width: "100%", marginTop: 16, padding: "12px 0",
        opacity: busy || c.name.trim().length < 2 ? 0.55 : 1 }}>{busy ? T("ob_saving") : tt("שמירה", "Save")}</button>
      {err && <div style={{ color: C.alert, fontSize: 12.5, marginTop: 8, textAlign: "center" }}>{err}</div>}
    </Sheet>
  );
}

// ─── דשבורד המטופלים ───
function ClinicDash({ goTo }) {
  useLang();
  const [q, setQ] = useState("");
  const [flt, setFlt] = useState("all");
  const [sort, setSort] = useState("attention");
  const [sheet, setSheet] = useState(null);
  const [, bump] = useState(0);
  const c = CLINIC();
  const all = SUBS.filter((s) => s.owner === PROFILE.id).map((s) => ({ s, sm: patientSummary(s) }));
  const active = all.filter((x) => !x.s.archived);
  const k = {
    total: active.length,
    attention: active.filter((x) => x.sm.attention).length,
    due: active.filter((x) => x.sm.due).length,
    none: active.filter((x) => x.sm.none).length,
    linked: active.filter((x) => x.s.patient_user).length,
  };
  const qq = q.trim().toLowerCase();
  let list = (flt === "archived" ? all.filter((x) => x.s.archived) : active)
    .filter((x) => flt === "all" || flt === "archived" || (flt === "attention" && x.sm.attention) || (flt === "due" && x.sm.due) || (flt === "none" && x.sm.none))
    .filter((x) => !qq || [x.s.name, x.s.ext_ref, x.s.phone, x.s.email].some((v) => (v || "").toLowerCase().includes(qq)));
  const rank = (x) => (x.sm.n.alert * 3 + x.sm.worse * 2 + x.sm.n.watch + (x.sm.due ? 2 : 0));
  list = list.sort(sort === "name" ? (a, b) => a.s.name.localeCompare(b.s.name, "he")
    : sort === "last" ? (a, b) => (b.sm.last || "").localeCompare(a.sm.last || "")
    : (a, b) => rank(b) - rank(a) || a.s.name.localeCompare(b.s.name, "he"));
  const open = async (s) => { await setActiveSub(s); track("clinic_patient_open"); goTo("home"); };
  const archive = async (s, v) => {
    if (!DEMO_CLINIC) await sb.from("sub_profiles").update({ archived: v }).eq("id", s.id);
    SUBS = SUBS.map((x) => (x.id === s.id ? { ...x, archived: v } : x)); bump((n) => n + 1);
  };
  const Kpi = ({ id, n, label, ph, col }) => (
    <button onClick={() => setFlt(flt === id ? "all" : id)} style={{ textAlign: "start", cursor: "pointer", fontFamily: "inherit",
      background: flt === id ? "rgba(62,201,184,0.10)" : C.card, border: `1px solid ${flt === id ? C.hi : C.line}`,
      borderRadius: 18, padding: "13px 14px", color: C.ink, boxShadow: SH }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: "0.04em" }}>
        <Ph name={ph} size={14} color={col || C.muted} /> {label}</div>
      <div style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 700, marginTop: 5, color: col || C.ink }}>{n}</div>
    </button>
  );
  const Dot = ({ n, col }) => n ? (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: col }}>
      <span style={{ width: 8, height: 8, borderRadius: 4, background: col }} />{n}</span>) : null;
  return (
    <div className="fadeIn">
      <div style={{ background: "linear-gradient(168deg, #192B4A 0%, #101B31 55%, #0C1424 100%)", margin: "-18px -16px 0",
        padding: "24px 22px 26px", borderRadius: "0 0 30px 30px", position: "relative", overflow: "hidden", color: "#fff" }}>
        <Aura style={{ top: -40, left: -30 }} o={0.45} size={240} />
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 13 }}>
          <ClinicLogo c={c} size={50} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 10.5, letterSpacing: "0.16em", color: "#8FA0B3", fontWeight: 700 }}>{tt("מרכז הקליניקה", "CLINIC CENTER")}</div>
            <div style={{ fontFamily: SERIF, fontSize: 23, fontWeight: 700, lineHeight: 1.25 }}>{c.name || tt("הקליניקה שלי", "My clinic")}</div>
            {c.doctor && <div style={{ fontSize: 12.5, color: "#B9C4D2" }}>{c.doctor}</div>}
          </div>
          <button onClick={() => setSheet("settings")} aria-label={tt("הגדרות הקליניקה", "Clinic settings")}
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid #33445A", borderRadius: 12, color: "#B9C4D2",
              cursor: "pointer", padding: 9 }}><Ph name="gear-six" size={18} /></button>
        </div>
        {!c.name && (
          <button onClick={() => setSheet("settings")} style={{ ...btn(), marginTop: 16, position: "relative" }}>
            <Ph name="paint-brush" size={16} color="#101828" /> {tt("הגדרת שם, לוגו וחתימה", "Set name, logo and signature")}</button>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(128px, 1fr))", gap: 10, marginTop: 16 }}>
        <Kpi id="all" n={k.total} label={tt("מטופלים פעילים", "Active patients")} ph="users-three" />
        <Kpi id="attention" n={k.attention} label={tt("דורשים תשומת לב", "Need attention")} ph="warning-circle" col={k.attention ? C.alert : null} />
        <Kpi id="due" n={k.due} label={tt("הגיע זמן בדיקה", "Due for testing")} ph="clock-countdown" col={k.due ? C.watch : null} />
        <Kpi id="none" n={k.none} label={tt("עוד בלי בדיקות", "No tests yet")} ph="flask" />
      </div>
      <div style={{ fontSize: 12, color: C.muted, marginTop: 9 }}>
        <Ph name="device-mobile-camera" size={13} /> {tt(`${k.linked} מטופלים מחוברים לאפליקציה עם הקוד האישי`, `${k.linked} patients connected to the app with their code`)}</div>

      <div style={{ display: "flex", gap: 8, marginTop: 16, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 180, position: "relative" }}>
          <Ph name="magnifying-glass" size={16} color={C.muted} style={{ position: "absolute", top: 12, insetInlineStart: 12 }} />
          <input style={{ ...fieldStyle, paddingInlineStart: 36 }} value={q} onChange={(e) => setQ(e.target.value)}
            placeholder={tt("חיפוש לפי שם, תיק, טלפון או מייל", "Search by name, file, phone or email")} />
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ ...fieldStyle, width: "auto" }}>
          <option value="attention">{tt("לפי דחיפות", "By urgency")}</option>
          <option value="last">{tt("לפי בדיקה אחרונה", "By last test")}</option>
          <option value="name">{tt("לפי שם", "By name")}</option>
        </select>
        <button onClick={() => setSheet("add")} style={{ ...btn(), padding: "10px 16px" }}>
          <Ph name="user-plus" size={17} color="#101828" /> {tt("מטופל חדש", "New patient")}</button>
      </div>
      <div style={{ display: "flex", gap: 7, marginTop: 10, flexWrap: "wrap" }}>
        {[["all", tt("כולם", "All")], ["attention", tt("תשומת לב", "Attention")], ["due", tt("לבדיקה", "Due")],
          ["none", tt("בלי בדיקות", "No tests")], ["archived", tt("בארכיון", "Archived")]].map(([id, t]) => (
          <button key={id} onClick={() => setFlt(id)} style={{ border: flt === id ? `1.5px solid ${C.hi}` : `1.5px solid ${C.line}`,
            background: flt === id ? "rgba(62,201,184,0.12)" : "none", color: flt === id ? C.hi : C.soft, fontSize: 12, fontWeight: 700,
            borderRadius: 20, padding: "5px 13px", cursor: "pointer", fontFamily: "inherit" }}>{t}</button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 9, marginTop: 14 }}>
        {!all.length && (
          <Card style={{ textAlign: "center", padding: "28px 20px" }}>
            <Ph name="users-three" size={38} color={C.hi} />
            <div style={{ fontFamily: SERIF, fontSize: 19, fontWeight: 700, marginTop: 8 }}>{tt("מוסיפים את המטופל הראשון", "Add your first patient")}</div>
            <div style={{ fontSize: 13, color: C.soft, lineHeight: 1.65, marginTop: 6, maxWidth: 380, marginInline: "auto" }}>
              {tt("מוסיפים מטופל, מעלים צילום של דף הבדיקות שלו, והמערכת מסדרת את כל המדדים מול הטווחים המיטביים. מכאן רואים מי דורש תשומת לב ומי צריך להיבדק שוב.",
                "Add a patient, upload a photo of their lab page, and the system lines up every marker against the optimal ranges. From here you see who needs attention and who is due for testing.")}</div>
            <button onClick={() => setSheet("add")} style={{ ...btn(), marginTop: 14 }}><Ph name="user-plus" size={17} color="#101828" /> {tt("מטופל חדש", "New patient")}</button>
          </Card>
        )}
        {!!all.length && !list.length && <div style={{ fontSize: 13, color: C.muted, textAlign: "center", padding: 20 }}>
          {tt("אין מטופלים שמתאימים לסינון הזה", "No patients match this filter")}</div>}
        {list.map(({ s, sm }) => (
          <Card key={s.id} onClick={() => open(s)} style={{ padding: "13px 15px", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 21, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: 15, color: sm.attention ? C.alert : C.hi,
              background: sm.attention ? C.alertBg : "rgba(62,201,184,0.10)" }}>{(s.name || "?").trim().slice(0, 1)}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <span style={{ fontSize: 15, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</span>
                {s.patient_user && <Ph name="device-mobile-camera" size={14} color={C.hi} title={tt("מחובר לאפליקציה", "Connected")} />}
              </div>
              <div style={{ fontSize: 11.5, color: C.muted, marginTop: 2 }}>
                {sm.none ? tt("עוד אין בדיקות", "No tests yet")
                  : tt(`בדיקה אחרונה ${fmtDay(sm.last)}`, `Last test ${fmtDay(sm.last)}`) + (sm.due ? tt(" · הגיע זמן בדיקה חוזרת", " · due for a re-test") : "")}
                {s.ext_ref ? ` · ${tt("תיק", "File")} ${s.ext_ref}` : ""}</div>
              {sm.flagged.length > 0 && (
                <div style={{ fontSize: 12, color: C.soft, marginTop: 5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {sm.flagged.slice(0, 3).map((x) => mName(x.m) + (x.worse ? " ▼" : "")).join(" · ")}</div>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 5 }}>
              {sm.score != null && <div style={{ fontFamily: SERIF, fontSize: 21, fontWeight: 700,
                color: sm.score >= 80 ? C.good : sm.score >= 55 ? C.watch : C.alert }}>{sm.score}</div>}
              <div style={{ display: "flex", gap: 8 }}>
                <Dot n={sm.n.alert} col={C.alert} /><Dot n={sm.n.watch} col={C.watch} />
                {sm.worse > 0 && <span style={{ fontSize: 11.5, fontWeight: 700, color: C.alert }}>▼{sm.worse}</span>}
              </div>
            </div>
            {flt === "archived" && <button onClick={(e) => { e.stopPropagation(); archive(s, false); }}
              style={{ ...btn(true, true), fontSize: 12 }}>{tt("החזרה", "Restore")}</button>}
          </Card>
        ))}
      </div>
      {!!all.length && <div style={{ fontSize: 11.5, color: C.faint, marginTop: 14, lineHeight: 1.6 }}>
        {tt("הציון והסטטוסים מחושבים מול הטווחים המיטביים של אופטימל. ▼ מסמן מדד שהשתנה לרעה מאז הבדיקה הקודמת.",
          "Scores and statuses are computed against Optimal's optimal ranges. ▼ marks a marker that got worse since the previous test.")}</div>}
      {sheet === "add" && <PatientForm onClose={() => setSheet(null)} onSaved={(s) => { setSheet(null); open(s); }} />}
      {sheet === "settings" && <ClinicSettings onClose={() => { setSheet(null); bump((n) => n + 1); }} />}
    </div>
  );
}

// ─── מטופל: הצטרפות עם קוד מהקליניקה (מתוך ניהול הפרופילים) ───
function JoinClinicBox({ onDone }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const go = async () => {
    const c = code.trim().toUpperCase();
    if (c.length < 6 || busy) return;
    setBusy(true); setErr(null);
    const r = await joinClinicCode(c);
    if (r.ok) { location.reload(); return; }
    setErr(joinErr(r.err)); setBusy(false);
  };
  return (
    <div style={{ marginTop: 10, borderTop: "1px solid #33445A", paddingTop: 10 }}>
      <div style={{ fontSize: 12, color: "#8FA0B3", marginBottom: 7 }}>{tt("קיבלת קוד מהקליניקה שלך?", "Got a code from your clinic?")}</div>
      <div style={{ display: "flex", gap: 7 }}>
        <input value={code} onChange={(e) => setCode(e.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase())} maxLength={12}
          placeholder="ABCD2345" style={{ boxSizing: "border-box", flex: 1, background: "rgba(255,255,255,0.06)", border: "1.5px solid #33445A",
            borderRadius: 12, padding: "9px 12px", fontSize: 14, color: "#fff", fontFamily: "monospace", letterSpacing: "0.12em",
            outline: "none", direction: "ltr", textAlign: "center" }} />
        <button onClick={go} disabled={busy || code.length < 6} style={{ ...btn(false, true), opacity: busy || code.length < 6 ? 0.55 : 1 }}>
          {busy ? T("ob_saving") : tt("חיבור", "Connect")}</button>
      </div>
      {err && <div style={{ color: C.alert, fontSize: 12, marginTop: 7 }}>{err}</div>}
    </div>
  );
}

// ─── ניהול: הפעלת קליניקה ולידים ───
function AdminClinics() {
  const [email, setEmail] = useState("");
  const [seats, setSeats] = useState("50");
  const [msg, setMsg] = useState(null);
  const [leads, setLeads] = useState(null);
  useEffect(() => { sb.rpc("admin_list_clinic_leads").then(({ data }) => setLeads(data || [])); }, []);
  const run = async (on) => {
    setMsg(null);
    const { data, error } = await sb.rpc("admin_set_clinic", { p_email: email.trim(), p_on: on, p_seats: parseInt(seats, 10) || 50 });
    setMsg(error ? error.message : data && data.ok ? (on ? "הקליניקה הופעלה" : "החשבון הוחזר לרגיל") : (data && data.err) || "שגיאה");
  };
  return (
    <Card style={{ marginTop: 14 }}>
      <Label>קליניקות</Label>
      <div style={{ fontSize: 12.5, color: C.soft, margin: "8px 0", lineHeight: 1.6 }}>
        הקליניקה נרשמת לאפליקציה רגיל, ואז מפעילים כאן את החשבון שלה למצב קליניקה. המכסה: 50 קליניקה, 200 מקצועי, 1000 מותג פרטי.</div>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
        <input style={{ ...fieldStyle, flex: 2, minWidth: 180, direction: "ltr" }} placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input style={{ ...fieldStyle, width: 80, textAlign: "center" }} value={seats} onChange={(e) => setSeats(e.target.value.replace(/\D/g, ""))} />
        <button onClick={() => run(true)} style={btn(false, true)}>הפעלה</button>
        <button onClick={() => run(false)} style={btn(true, true)}>ביטול</button>
      </div>
      {msg && <div style={{ fontSize: 12.5, color: C.hi, marginTop: 7 }}>{msg}</div>}
      <div style={{ fontSize: 13, fontWeight: 700, marginTop: 16 }}>לידים מדף הקליניקות {leads ? `(${leads.length})` : ""}</div>
      {(leads || []).map((l) => (
        <div key={l.id} style={{ borderTop: `1px solid ${C.line}`, padding: "9px 0", fontSize: 12.5, lineHeight: 1.6 }}>
          <b>{l.name}</b>{l.clinic ? ` · ${l.clinic}` : ""} · {fmtDay(l.created_at)}<br />
          <span style={{ direction: "ltr", display: "inline-block" }}>{[l.phone, l.email].filter(Boolean).join(" · ")}</span>
          {l.kind ? ` · ${l.kind}` : ""}{l.patients ? ` · ${l.patients} מטופלים` : ""}
          {l.note && <div style={{ color: C.soft }}>{l.note}</div>}
        </div>
      ))}
    </Card>
  );
}

// ─── הדגמת קליניקה (?demo=clinic): נתונים מדומים, הכל עובד מקומית בלי שרת ───
const DEMO_CLINIC = /[?&]demo=clinic/.test(location.search);
let DEMO_BASE = null, DEMO_PLANS = {};
function initDemoClinic() {
  if (!DEMO_CLINIC || DEMO_BASE) return;
  DEMO_BASE = MARKERS.map((m) => ({ ...m }));
  MK_ROWS = DEMO_BASE.filter((m) => !m.computed).map((m) => ({ code: m.code, name_he: m.he, category: m.cat, unit: m.unit,
    opt_min: m.optMin ?? null, opt_max: m.optMax ?? null, std_min: m.stdMin ?? null, std_max: m.stdMax ?? null,
    higher_better: !!m.higherBetter, once: !!m.once, sex_scope: null }));
  const en = isEN();
  PROFILE = { id: "demo-clinic", sex: "f", name: en ? "Dr. Noa Levi" : "ד\"ר נועה לוי", streak: 9, onboarded: true, approved: true,
    refCode: "", email: "", data: { account_type: "clinic", clinic_seats: 50,
      clinic: { name: en ? "Levi Longevity Clinic" : "מרפאת לוי לאריכות ימים", doctor: en ? "Dr. Noa Levi" : "ד\"ר נועה לוי", kind: "prev" } } };
  // [שם, שם באנגלית, מין, שנת לידה, חומרה (1 = כמו ההדגמה), מספר בדיקות, תיק, מחובר לאפליקציה, חודשים מהבדיקה האחרונה]
  const people = [
    ["יוסי כהן", "Yossi Cohen", "m", 1971, 1.18, 3, "4417", 1, 2],
    ["מיכל אברהם", "Michal Avraham", "f", 1979, 0.9, 2, "4420", 0, 4],
    ["דוד מזרחי", "David Mizrahi", "m", 1964, 1.3, 1, "4388", 1, 14],
    ["רונית שלום", "Ronit Shalom", "f", 1983, 0.82, 3, "4431", 1, 3],
    ["אבי פרץ", "Avi Peretz", "m", 1958, 1.1, 2, "4302", 0, 8],
    ["שירה ביטון", "Shira Biton", "f", 1990, 0.78, 2, "4450", 1, 1],
    ["משה דהן", "Moshe Dahan", "m", 1968, 1.22, 2, "4365", 0, 11],
    ["נועה גולן", "Noa Golan", "f", 1975, 1.0, 0, "4462", 0, 0],
  ];
  const isoAgo = (mo) => { const d = new Date(); d.setMonth(d.getMonth() - mo); d.setDate(Math.min(d.getDate(), 26)); return d.toISOString().slice(0, 10); };
  RAW_RESULTS = [];
  SUBS = people.map(([he, enName, sex, by, f, nTests, ref, link, ago], i) => {
    const id = "demo-p" + i;
    const dates = Array.from({ length: nTests }, (_, j) => isoAgo(ago + (nTests - 1 - j) * 6));
    dates.forEach((d, j) => {
      DEMO_BASE.forEach((m, k) => {
        if (m.computed || !m.hist || !m.hist.length) return;
        const base = m.hist[m.hist.length - 1].v;
        const r = ((i * 31 + k * 17) % 10) / 10;
        const sev = r < 0.4 ? f : 1 + (f - 1) * 0.2;           // only some markers carry the patient's issue
        const fac = m.higherBetter ? 1 / sev : sev;
        const back = nTests - 1 - j;                              // how many tests before the latest
        const dir = r < 0.25 && f > 1 ? -1 : 1;                   // a few markers got worse, most improved
        const drift = 1 + back * 0.045 * dir * (m.higherBetter ? -1 : 1);
        const noise = 1 + (((i * 7 + k * 3) % 5) - 2) / 100;
        const v = +(base * fac * drift * noise).toFixed(base < 10 ? 1 : 0);
        RAW_RESULTS.push({ id: id + m.code + j, sub_id: id, marker_code: m.code, value: v, test_date: d });
      });
    });
    return { id, owner: "demo-clinic", name: en ? enName : he, sex, birth_year: by, ext_ref: ref,
      recall_months: 6, access_code: link ? "DEMO" + ref : null, patient_user: link ? "x" : null, archived: false,
      phone: "050-0000000", email: null, note: null };
  });
  DEMO_PLANS["demo-p0"] = [{ id: "dp0", sub_id: "demo-p0", title: en ? "Improve the lipid profile" : "שיפור פרופיל השומנים",
    items: PLAN_TEMPLATES[0].items.map((p) => ({ t: en ? p[1] : p[0] })),
    note: en ? "ApoB is still high and climbing. We start with nutrition and exercise for three months, then re-check."
      : "ה-ApoB עדיין גבוה ועולה. מתחילים בתזונה ובפעילות לשלושה חודשים, ואז בודקים שוב.",
    signed_by: PROFILE.data.clinic.doctor, signed_at: isoAgo(2) + "T10:00:00Z", next_test: isoAgo(-4) }];
}
function demoSetSub(s) {
  ACTIVE_SUB = s;
  ACTION_PLANS = s ? (DEMO_PLANS[s.id] || []) : [];
  if (!s) { MARKERS = DEMO_BASE.map((m) => ({ ...m })); return; }
  const rows = RAW_RESULTS.filter((r) => r.sub_id === s.id);
  MARKERS = DEMO_BASE.filter((m) => !m.computed).map((m) => {
    const h = rows.filter((r) => r.marker_code === m.code).sort((a, b) => (a.test_date < b.test_date ? -1 : 1))
      .map((r) => ({ y: dLabel(r.test_date), v: +r.value, d: r.test_date }));
    return { ...m, hist: h };
  }).filter((m) => m.hist.length);
  MARKERS.forEach((m) => { m.insight = autoInsight(m); });
}
