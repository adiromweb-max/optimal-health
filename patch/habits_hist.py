# Habit history: period averages (only logged days), real streak, between-tests link on markers.
import os, sys
P = os.environ.get('APP', 'app/index.html')
s = open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n: sys.exit(f'expected {n} got {c}: {a[:70]!r}')
    s = s.replace(a, b)

rep('const { LineChart, Line, XAxis, YAxis, ReferenceArea, ResponsiveContainer, Tooltip } = Recharts;',
    'const { LineChart, Line, XAxis, YAxis, ReferenceArea, ResponsiveContainer, Tooltip, BarChart, Bar, Cell } = Recharts;')

# i18n HE
rep('''    hb_box_b: "כל סימון מזין את הצפי שלך.",
    hb_box_rest: " ככל שתסמן יותר, המערכת תדע להעריך טוב יותר לאן המדדים שלך הולכים - ותראה את זה בבדיקה הבאה, במספרים.",''',
'''    hb_box_b: "כל סימון נכנס לממוצע שלך.",
    hb_box_rest: " הממוצעים לשבוע, לחודש ולתקופה מאז הבדיקה האחרונה מחושבים רק מימים שתיעדת. בבדיקה הבאה תראה אותם ליד השינוי במדדים.",
    ht_title: "התמונה לאורך זמן", ht_week: "שבוע", ht_month: "חודש", ht_since: "מאז הבדיקה", ht_90: "90 יום",
    ht_logged: "ימים מתועדים", ht_of: "מתוך", ht_avg_sv: "מנות ביום, בממוצע", ht_ferm: "ימים עם מזון מותסס",
    ht_win: "שעות חלון אכילה, בממוצע", ht_win_ok: "ימים ביעד 8 עד 12", ht_streak: "ימים ברצף",
    ht_note: "יום שלא סימנת בו לא נספר כאפס. הוא פשוט לא נכנס לממוצע.",
    ht_empty: "עוד אין מספיק ימים מתועדים לתקופה הזאת. סמן היום, והגרף יתחיל להתמלא.",
    ht_chart: "מנות ביום", ht_nolog: "לא תועד",
    hb_between_t: "ההרגלים שלך בין שתי הבדיקות האחרונות",
    hb_between_none: "עוד אין סימוני הרגלים בתקופה שבין הבדיקות. מה שתסמן מעכשיו יופיע כאן ליד הבדיקה הבאה.",''')
rep('''    hb_why_rest: " יותר ירקות, פירות, קטניות ומזון מותסס מורידים את הדלקת. חלון אכילה של 8 עד 12 שעות עובד ישירות על הסוכר ועל אנזימי הכבד. בבדיקה הבאה נראה את זה במספרים.",''',
'''    hb_why_rest: " יותר ירקות, פירות, קטניות ומזון מותסס מורידים את הדלקת. חלון אכילה של 8 עד 12 שעות עובד ישירות על הסוכר ועל אנזימי הכבד. בדף של כל מדד תראה את ממוצע ההרגלים שלך בתקופה שבין הבדיקות, ליד השינוי בתוצאה.",''')
rep('''    hm_task_start: "סמן את המנות הראשונות של היום - והרצף שלך מתחיל",''',
    '''    hm_task_start: "סמן את המנות הראשונות של היום, והרצף שלך מתחיל",''')
# i18n EN
rep('''    hb_box_b: "Every log feeds your forecast.",
    hb_box_rest: " The more you log, the better the system can estimate where your markers are heading - and you'll see it in your next test, in numbers.",''',
'''    hb_box_b: "Every log goes into your averages.",
    hb_box_rest: " Weekly, monthly and since-your-last-test averages count only the days you logged. At your next test you'll see them next to the change in your markers.",
    ht_title: "The picture over time", ht_week: "Week", ht_month: "Month", ht_since: "Since test", ht_90: "90 days",
    ht_logged: "days logged", ht_of: "of", ht_avg_sv: "servings a day, on average", ht_ferm: "days with fermented food",
    ht_win: "eating-window hours, on average", ht_win_ok: "days within 8 to 12", ht_streak: "days in a row",
    ht_note: "A day you didn't log doesn't count as zero. It simply stays out of the average.",
    ht_empty: "Not enough logged days for this period yet. Log today and the chart starts filling in.",
    ht_chart: "Servings per day", ht_nolog: "Not logged",
    hb_between_t: "Your habits between your last two tests",
    hb_between_none: "No habit logs yet in the period between your tests. What you log from now on shows up here next to your next test.",''')
rep('''    hb_why_rest: " More vegetables, fruit, legumes and fermented food bring inflammation down. An 8 to 12 hour eating window works directly on blood sugar and liver enzymes. We'll see it in the numbers at your next test.",''',
'''    hb_why_rest: " More vegetables, fruit, legumes and fermented food bring inflammation down. An 8 to 12 hour eating window works directly on blood sugar and liver enzymes. Each marker's page shows your habit averages for the period between tests, next to the change in the result.",''')
rep('''    hm_task_start: "Log today's first servings - and your streak begins",''',
    '''    hm_task_start: "Log today's first servings and your streak begins",''')

# state + local day key
rep('let HABITS_TODAY = {};      // today\'s habit_logs, keyed by habit',
'''let HABITS_TODAY = {};      // today's habit_logs, keyed by habit
let HABIT_HIST = [];        // habit_logs of the last ~400 days: {day, habit, value}
const hDay = (d = new Date()) => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };''')
rep('''    sb.from("habit_logs").select("*").eq("day", today()),''',
    '''    sb.from("habit_logs").select("day,habit,value").gte("day", hDay(new Date(Date.now() - 400 * 864e5))).order("day"),''')
rep('''  HABITS_TODAY = {};
  (hl.data || []).forEach((h) => { HABITS_TODAY[h.habit] = +h.value; });''',
'''  HABIT_HIST = (hl.data || []).map((h) => ({ day: h.day, habit: h.habit, value: +h.value }));
  HABITS_TODAY = {};
  HABIT_HIST.filter((h) => h.day === hDay()).forEach((h) => { HABITS_TODAY[h.habit] = h.value; });''')
rep('''  HABITS_TODAY[habit] = value;
  try {
    const { data: { user } } = await sb.auth.getUser();
    await sb.from("habit_logs").upsert({ user_id: user.id, day: today(), habit, value });''',
'''  HABITS_TODAY[habit] = value;
  const d0 = hDay();
  HABIT_HIST = HABIT_HIST.filter((h) => !(h.day === d0 && h.habit === habit)).concat([{ day: d0, habit, value }]);
  try {
    const { data: { user } } = await sb.auth.getUser();
    await sb.from("habit_logs").upsert({ user_id: user.id, day: d0, habit, value });''')
rep('''  delete HABITS_TODAY[habit];
  try {
    const { data: { user } } = await sb.auth.getUser();
    await sb.from("habit_logs").delete().match({ user_id: user.id, day: today(), habit });''',
'''  delete HABITS_TODAY[habit];
  const d0 = hDay();
  HABIT_HIST = HABIT_HIST.filter((h) => !(h.day === d0 && h.habit === habit));
  try {
    const { data: { user } } = await sb.auth.getUser();
    await sb.from("habit_logs").delete().match({ user_id: user.id, day: d0, habit });''')

# stats engine + demo history + UI card, inserted before ServingsCard
rep('function ServingsCard({ goTo }) {', r'''// ─── Habit history: averages over logged days only ───
const DEMO_HABIT_HIST = (() => {
  const out = [], skip = new Set([3, 9, 10, 17, 24, 25, 33, 41, 52, 53, 66, 78]);
  for (let i = 89; i >= 1; i--) {
    if (skip.has(i)) continue;
    const day = hDay(new Date(Date.now() - i * 864e5)), t = (89 - i) / 89;
    const veg = Math.round(2 + t * 2 + ((i * 7) % 3) * 0.5), fr = 1 + (i % 3 === 0 ? 1 : 0) + (t > 0.5 ? 1 : 0);
    [["sv_veg", veg], ["sv_fruit", fr], ["sv_grain", 1 + (i % 2)], ["sv_legume", i % 4 === 0 ? 0 : 1], ["sv_fat", 1 + (i % 3 === 1 ? 1 : 0)]]
      .forEach(([k, v]) => v > 0 && out.push({ day, habit: k, value: v }));
    if ((i * 5) % 7 < 3 + t * 3) out.push({ day, habit: "ferment", value: 1 });
    if (i % 3 !== 2) out.push({ day, habit: "window", value: Math.round((12.6 - t * 2.4 + ((i * 3) % 5) * 0.2) * 10) / 10 });
  }
  return out;
})();
const habitRows = () => (LIVE ? HABIT_HIST : DEMO_HABIT_HIST.concat(Object.entries(DEMO_SERVINGS).map(([k, v]) => ({ day: hDay(), habit: k, value: v }))));
const SV_KEYS = ["sv_veg", "sv_fruit", "sv_grain", "sv_legume", "sv_fat"];
function habitStats(fromDay, toDay) {
  const rows = habitRows().filter((r) => r.day >= fromDay && r.day <= toDay);
  const byDay = {};
  rows.forEach((r) => { (byDay[r.day] = byDay[r.day] || {})[r.habit] = r.value; });
  const days = Object.keys(byDay).sort();
  const svDays = days.filter((d) => SV_KEYS.some((k) => byDay[d][k] != null));
  const svTot = (d) => SV_KEYS.reduce((a, k) => a + (byDay[d][k] || 0), 0);
  const winDays = days.filter((d) => byDay[d].window != null);
  const avg = (arr) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length * 10) / 10 : null;
  const span = Math.max(1, Math.round((new Date(toDay + "T12:00:00") - new Date(fromDay + "T12:00:00")) / 864e5) + 1);
  return {
    byDay, span, logged: days.length,
    svAvg: avg(svDays.map(svTot)), svDays: svDays.length,
    fermDays: days.filter((d) => (byDay[d].ferment || 0) > 0).length,
    winAvg: avg(winDays.map((d) => byDay[d].window)), winDays: winDays.length,
    winOk: winDays.filter((d) => byDay[d].window >= 8 && byDay[d].window <= 12).length,
    svTot,
  };
}
function habitStreak() {
  const set = new Set(habitRows().map((r) => r.day));
  let d = new Date(), n = 0;
  if (!set.has(hDay(d))) d = new Date(d.getTime() - 864e5);
  while (set.has(hDay(d))) { n++; d = new Date(d.getTime() - 864e5); }
  return n;
}

function HabitTrends() {
  const since = LIVE ? LAST_TEST : hDay(new Date(Date.now() - 75 * 864e5));
  const opts = [["week", 7], ["month", 30], since ? ["since", null] : ["90", 90]];
  const [rg, setRg] = useState("month");
  const to = hDay();
  const from = rg === "since" ? since : hDay(new Date(Date.now() - ((opts.find((o) => o[0] === rg) || [0, 30])[1] - 1) * 864e5));
  const st = habitStats(from, to);
  const streak = habitStreak();
  const series = [];
  for (let i = st.span - 1; i >= 0; i--) {
    const d = hDay(new Date(Date.now() - i * 864e5)), rec = st.byDay[d];
    const has = rec && SV_KEYS.some((k) => rec[k] != null);
    series.push({ d, v: has ? st.svTot(d) : null, lbl: new Date(d + "T12:00:00").toLocaleDateString(isEN() ? "en-GB" : "he-IL", { day: "numeric", month: "numeric" }) });
  }
  const tile = (big, small, sub) => (
    <div style={{ background: C.bg, border: `1px solid ${C.hair}`, borderRadius: 14, padding: "11px 12px", minWidth: 0 }}>
      <div style={{ fontFamily: SERIF, fontSize: 24, fontWeight: 700, lineHeight: 1.1 }}>{big}</div>
      <div style={{ fontSize: 11.5, color: C.soft, marginTop: 4, lineHeight: 1.4 }}>{small}</div>
      {sub && <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{sub}</div>}
    </div>);
  const ofDays = (n, of) => `${n} ${T("ht_of")} ${of}`;
  return (
    <Card style={{ marginBottom: 14, position: "relative", overflow: "hidden" }}>
      <Aura style={{ top: -110, right: -80 }} o={0.25} size={200} />
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ fontFamily: SERIF, fontSize: 19, fontWeight: 700 }}>{T("ht_title")}</div>
          <div style={{ display: "flex", gap: 6 }} role="group">
            {opts.map(([k]) => (
              <button key={k} onClick={() => setRg(k)} aria-pressed={rg === k}
                style={{ border: "none", borderRadius: 20, padding: "6px 13px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                  background: rg === k ? C.hi : `${C.hi}14`, color: rg === k ? "#06211e" : C.soft }}>{T("ht_" + k)}</button>))}
          </div>
        </div>
        {st.logged === 0 ? (
          <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.6, marginTop: 14 }}>{T("ht_empty")}</div>
        ) : (<>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(128px, 1fr))", gap: 8, marginTop: 14 }}>
            {tile(st.svAvg ?? "–", T("ht_avg_sv"), ofDays(st.svDays, st.span) + " " + T("ht_logged"))}
            {tile(ofDays(st.fermDays, st.logged), T("ht_ferm"))}
            {tile(st.winAvg ?? "–", T("ht_win"), st.winDays ? `${st.winOk} ${T("ht_of")} ${st.winDays} ${T("ht_win_ok")}` : null)}
            {tile(streak, T("ht_streak"), ofDays(st.logged, st.span) + " " + T("ht_logged"))}
          </div>
          <div style={{ fontSize: 11.5, color: C.muted, margin: "14px 0 4px" }}>{T("ht_chart")}</div>
          <div style={{ direction: "ltr", height: 130 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
                <ReferenceArea y1={5} y2={15} fill={C.good} fillOpacity={0.06} />
                <XAxis dataKey="lbl" tick={{ fontSize: 10, fill: C.muted }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={18} />
                <YAxis tick={{ fontSize: 10, fill: C.muted }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: `${C.hi}10` }} contentStyle={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 12, color: C.ink }}
                  labelStyle={{ color: C.muted }} formatter={(v) => [v == null ? T("ht_nolog") : v, T("ht_chart")]} />
                <Bar dataKey="v" radius={[5, 5, 0, 0]} maxBarSize={22}>
                  {series.map((p, i) => <Cell key={i} fill={p.v >= 5 ? C.leaf : C.watch} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.6, marginTop: 8 }}>{T("ht_note")}</div>
        </>)}
      </div>
    </Card>
  );
}

// on a marker page: habit averages between the previous test and the latest one
function HabitsBetween({ m }) {
  if (!m.habits.length || m.hist.length < 2) return null;
  let to = histDate(m.hist[m.hist.length - 1]), from = histDate(m.hist[m.hist.length - 2]);
  if (!LIVE) { to = hDay(); from = hDay(new Date(Date.now() - 90 * 864e5)); }
  if (!to || !from) return null;
  const st = habitStats(String(from).slice(0, 10), String(to).slice(0, 10));
  const parts = [];
  if (st.svAvg != null) parts.push(`${st.svAvg} ${T("ht_avg_sv")}`);
  if (st.logged) parts.push(`${st.fermDays} ${T("ht_of")} ${st.logged} ${T("ht_ferm")}`);
  if (st.winAvg != null) parts.push(`${st.winAvg} ${T("ht_win")}`);
  return (
    <div style={{ background: C.leafBg, border: `1px solid ${C.leaf}33`, borderRadius: 18, padding: "13px 16px", marginBottom: 16 }}>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: C.leaf, marginBottom: 6 }}>{T("hb_between_t")}</div>
      <div style={{ fontSize: 13, color: C.soft, lineHeight: 1.7 }}>
        {parts.length ? parts.join(" · ") + ` (${st.logged} ${T("ht_logged")} ${T("ht_of")} ${st.span})` : T("hb_between_none")}</div>
    </div>);
}

function ServingsCard({ goTo }) {''')

# place trends card on Habits page, between info box and grid
rep('''      <div className="habitGrid">
      <ServingsCard goTo={goTo} />''', '''      <HabitTrends />
      <div className="habitGrid">
      <ServingsCard goTo={goTo} />''')
# marker page: between-tests block above the habits link
rep('''      {m.habits.length > 0 && (
        <div onClick={() => goTo("habits")} style={{ display: "flex", gap: 10, alignItems: "center",''',
'''      {!fv && <HabitsBetween m={m} />}
      {m.habits.length > 0 && (
        <div onClick={() => goTo("habits")} style={{ display: "flex", gap: 10, alignItems: "center",''')
# home streak: computed from history
rep('''                {LIVE ? (PROFILE?.streak
                    ? (isEN() ? `Log today's servings and keep the streak - day ${PROFILE.streak + 1} is waiting` : `סמן את המנות של היום ושמור על הרצף - יום ${PROFILE.streak + 1} מחכה`)
                    : T("hm_task_start"))
                  : (isEN() ? "Log today's servings and keep the streak - day 13 is waiting" : "סמן את המנות של היום ושמור על הרצף - יום 13 מחכה")}</div>''',
'''                {(() => { const n = habitStreak(), done = habitRows().some((r) => r.day === hDay());
                  if (!n) return T("hm_task_start");
                  if (done) return isEN() ? `${n} days in a row. Today is logged, nice.` : `${n} ימים ברצף. היום כבר מתועד, יפה.`;
                  return isEN() ? `Log today's servings and keep the streak: day ${n + 1} is waiting` : `סמן את המנות של היום ושמור על הרצף: יום ${n + 1} מחכה`; })()}</div>''')
open(P, 'w', encoding='utf-8').write(s)
print('ok')
