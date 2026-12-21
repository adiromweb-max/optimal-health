import os
p=os.environ.get('APP','app/index.html')
s=open(p,encoding='utf-8').read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt, (old[:60], s.count(old))
    s=s.replace(old,new)
mod=open('patch/clinic.jsx',encoding='utf-8').read()
rep("function App({ demoBanner, admin }) {", mod+"\nconst CLINIC_ON = () => IS_CLINIC() && (LIVE || DEMO_CLINIC);\nfunction App({ demoBanner, admin }) {")
rep("  SUBS = sp.data || [];\n", "  SUBS = sp.data || [];\n  RAW_RESULTS = rs.data || [];\n  MK_ROWS = mk.data || [];\n")
rep("  HABITS_TODAY = {};\n  (hl.data", "  await loadClinicExtras();\n  HABITS_TODAY = {};\n  (hl.data")
rep("""async function setActiveSub(s) {
""","""async function setActiveSub(s) {
  if (DEMO_CLINIC) { demoSetSub(s); return; }
""")
rep("  if (!LIVE || (!SUBS.length && !canFamily())) return null;", "  if (!LIVE || IS_CLINIC()) return null;")
rep("""        {SUBS.length > 0 && (
          <button onClick={() => { setOpen(!open); setErr(null); }} aria-label={T("fs_manage")}""",
"""        {(
          <button onClick={() => { setOpen(!open); setErr(null); }} aria-label={T("fs_manage")}""")
rep("""          <button key={s.id} style={chip(ACTIVE_SUB && ACTIVE_SUB.id === s.id)} onClick={() => switchTo(s)}>{s.name}</button>""",
"""          <button key={s.id} style={chip(ACTIVE_SUB && ACTIVE_SUB.id === s.id)} onClick={() => switchTo(s)}>
            {isLinkedSub(s) && <Ph name="first-aid-kit" size={12} style={{ marginInlineEnd: 4 }} />}{s.name}</button>""")
rep("""                  <span style={{ fontSize: 12.5, color: "#C8D2DE", flex: 1 }}>{s.name}</span>
                  <button onClick={() => del(s)}""",
"""                  <span style={{ fontSize: 12.5, color: "#C8D2DE", flex: 1 }}>{s.name}
                    {isLinkedSub(s) && <span style={{ color: "#8FA0B3" }}> · {(MY_CLINICS[s.id] && MY_CLINICS[s.id].name) || tt("קליניקה", "clinic")}</span>}</span>
                  {isLinkedSub(s) ? (
                  <button onClick={async () => { if (delArm !== s.id) { setDelArm(s.id); setTimeout(() => setDelArm(null), 3500); return; }
                    setBusy(true); await sb.rpc("clinic_unlink", { p_sub: s.id }); try { localStorage.removeItem("opt_sub"); } catch (e) {} location.reload(); }}
                    style={{ background: "none", cursor: "pointer", border: delArm === s.id ? `1px solid ${C.alert}` : "1px solid #33445A",
                      borderRadius: 10, color: delArm === s.id ? C.alert : "#8FA0B3", fontSize: 10.5, fontWeight: 700, padding: "3px 9px", fontFamily: "inherit" }}>
                    {delArm === s.id ? tt("לנתק?", "Disconnect?") : tt("ניתוק", "Disconnect")}</button>
                  ) : (
                  <button onClick={() => del(s)}""")
rep("""                    {delArm === s.id ? T("fs_del_confirm") : T("fs_del")}</button>
                </div>""","""                    {delArm === s.id ? T("fs_del_confirm") : T("fs_del")}</button>
                  )}
                </div>""")
rep("""          {err && <div style={{ color: C.alert, fontSize: 12, marginTop: 7 }}>{err}</div>}
        </div>
      )}
    </div>
  );
}

// ─── השלמת פרופיל הדרגתית""","""          {err && <div style={{ color: C.alert, fontSize: 12, marginTop: 7 }}>{err}</div>}
          <JoinClinicBox />
        </div>
      )}
    </div>
  );
}

// ─── השלמת פרופיל הדרגתית""")
rep("canFamily() && SUBS.length < 4", "canFamily() && SUBS.filter((x) => !isLinkedSub(x)).length < 4", 2)
rep("""      <div className="homeCards">
        {headline.length >= 2 && (""","""      <div className="homeCards">
        {(LIVE || DEMO_CLINIC) && ACTIVE_SUB && (IS_CLINIC() || isLinkedSub(ACTIVE_SUB)) && <ClinicCareCard />}
        {headline.length >= 2 && (""")
rep("{(LIVE && ACTIVE_SUB) ? ACTIVE_SUB.name :", "{((LIVE || DEMO_CLINIC) && ACTIVE_SUB) ? ACTIVE_SUB.name :")
rep("function Upload() {\n  const [stage, setStage]", """function Upload() {
  if (LIVE && isLinkedSub(ACTIVE_SUB)) return (
    <Card style={{ textAlign: "center", padding: "28px 20px" }}>
      <Ph name="first-aid-kit" size={36} color={C.hi} />
      <div style={{ fontFamily: SERIF, fontSize: 18, fontWeight: 700, marginTop: 8 }}>{tt("הקליניקה מעלה את הבדיקות לפרופיל הזה", "Your clinic uploads the tests for this profile")}</div>
      <div style={{ fontSize: 13, color: C.soft, lineHeight: 1.65, marginTop: 6 }}>
        {tt("יש לך תוצאות חדשות? אפשר לשלוח אותן לקליניקה, והן יופיעו כאן אחרי שיעלו אותן. למעקב אישי משלך אפשר לעבור לפרופיל שלך למעלה.",
          "Have new results? Send them to your clinic and they'll appear here once uploaded. For your own personal tracking, switch to your own profile at the top.")}</div>
    </Card>
  );
  return <UploadInner />;
}
function UploadInner() {
  const [stage, setStage]""")
rep('  const [tab, setTab] = useState("home");', '  const [tab, setTab] = useState(CLINIC_ON() ? "clinic" : "home");')
rep("""  const tabs = [
    { id: "home", label: T("nav_home"), ph: "house" },""","""  const tabs = [
    ...(CLINIC_ON() ? [{ id: "clinic", label: tt("מטופלים", "Patients"), ph: "users-three" }] : []),
    { id: "home", label: CLINIC_ON() && !ACTIVE_SUB ? tt("המעקב שלי", "My tracking") : T("nav_home"), ph: "house" },""")
rep("""  const screen = (
    <>
      {tab === "home" &&""","""  const screen = (
    <>
      {CLINIC_ON() && ACTIVE_SUB && tab !== "clinic" && tab !== "admin" && <ClinicPatientBar goTo={goTo} onChanged={() => bump((n) => n + 1)} />}
      {tab === "clinic" && CLINIC_ON() && <ClinicDash goTo={goTo} />}
      {tab === "home" &&""")
rep("""        {[["users", "משתמשים"], ["questions", "שאלות לעוזר"], ["refs", "שותפים"], ["coupons", "קופונים"], ["tickets", "פניות"]].map(""",
"""        {[["users", "משתמשים"], ["questions", "שאלות לעוזר"], ["refs", "שותפים"], ["coupons", "קופונים"], ["tickets", "פניות"], ["clinics", "קליניקות"]].map(""")
rep("""      {view === "users" && (
        <Card>""","""      {view === "clinics" && <AdminClinics />}
      {view === "users" && (
        <Card>""")
rep("  FREEVIEW = !!(PROFILE && !PROFILE.approved && !planActive && !isAdmin && !isFree);",
"""  FREEVIEW = !!(PROFILE && !PROFILE.approved && !planActive && !isAdmin && !isFree && !SUBS.some(isLinkedSub));
  // קוד מטופל מקליניקה (?clinic=): חיבור אוטומטי אחרי ההתחברות
  let clinicCode = null;
  try { clinicCode = localStorage.getItem("opt_clinic_code"); } catch {}
  if (clinicCode && !codeBusy) {
    setCodeBusy(true);
    (async () => {
      try { localStorage.removeItem("opt_clinic_code"); } catch {}
      const r = await joinClinicCode(clinicCode);
      if (r.ok) { location.reload(); return; }
      try { sessionStorage.setItem("opt_clinic_err", joinErr(r.err)); } catch (e) {}
      setCodeBusy(false);
    })();
  }""")
rep('useState(sb ? (/[?&]demo=1/.test(location.search) ? "demo" : null) : "demo")', 'useState(sb ? (/[?&]demo=(1|clinic)/.test(location.search) ? "demo" : null) : "demo")')
rep('  if (mode === "demo") return <App demoBanner={!!sb} />;', '  if (mode === "demo") { initDemoClinic(); return <App demoBanner={!!sb} />; }')
rep("          {tabs.map(({ id, label, ph }) => id === \"upload\" ? (", "          {(CLINIC_ON() ? [\"clinic\", \"home\", \"upload\", \"markers\", \"tips\"].map((k) => tabs.find((t) => t.id === k)) : tabs).map(({ id, label, ph }) => id === \"upload\" ? (")
rep("{T(\"hello\")} {((LIVE || DEMO_CLINIC) && ACTIVE_SUB) ? ACTIVE_SUB.name :", "{CLINIC_ON() && ACTIVE_SUB ? \"\" : T(\"hello\")} {((LIVE || DEMO_CLINIC) && ACTIVE_SUB) ? ACTIVE_SUB.name :")
open(p,'w',encoding='utf-8').write(s)
print("ok")
