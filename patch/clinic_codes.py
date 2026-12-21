import os, sys
P = os.environ.get('APP', 'app/index.html')
s = open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n: sys.exit(f'expected {n} got {c}: {a[:80]!r}')
    s = s.replace(a, b)
# auto-redeem from ?code= link: clinic code first, then regular coupon
rep('''        const { data: d } = await sb.rpc("redeem_coupon", { p_code: pendingCode });
        try { localStorage.removeItem("opt_pending_code"); } catch {}
        if (d && d.ok) { track("coupon_redeem"); location.reload(); return; }''',
'''        const { data: cc } = await sb.rpc("redeem_clinic_code", { p_code: pendingCode });
        if (cc && cc.ok) { try { localStorage.removeItem("opt_pending_code"); } catch {} track("clinic_code_redeem"); location.reload(); return; }
        const { data: d } = await sb.rpc("redeem_coupon", { p_code: pendingCode });
        try { localStorage.removeItem("opt_pending_code"); } catch {}
        if (d && d.ok) { track("coupon_redeem"); location.reload(); return; }''')
rep('''      const { data: d, error } = await sb.rpc("redeem_coupon", { p_code: c });
      if (error || !d || !d.ok) setMsg((d && d.msg) || T("plans_code_fail"));''',
'''      const { data: cc } = await sb.rpc("redeem_clinic_code", { p_code: c });
      if (cc && cc.ok) { track("clinic_code_redeem"); location.reload(); return; }
      if (cc && cc.err === "used") { setMsg(cc.msg || T("plans_code_fail")); setBusy(false); return; }
      const { data: d, error } = await sb.rpc("redeem_coupon", { p_code: c });
      if (error || !d || !d.ok) setMsg((d && d.msg) || T("plans_code_fail"));''')
# clinic: clear message when the patient cap is reached (DB trigger raises clinic_seats_full)
rep('''        p_birth_year: y >= 1920 && y <= 2026 ? y : 0 });
      if (error) { setErr(T("ob_err")); setBusy(false); return; }''',
'''        p_birth_year: y >= 1920 && y <= 2026 ? y : 0 });
      if (error) { setErr(/clinic_seats_full/.test(error.message || "") ? seatsFullMsg() : T("ob_err")); setBusy(false); return; }''')
rep('''    if (!DEMO_CLINIC) await sb.from("sub_profiles").update({ archived: v }).eq("id", s.id);''',
'''    if (!DEMO_CLINIC) { const { error } = await sb.from("sub_profiles").update({ archived: v }).eq("id", s.id);
      if (error) { alert(/clinic_seats_full/.test(error.message || "") ? seatsFullMsg() : T("ob_err")); return; } }''')
rep('const isLinkedSub = (s) =>',
'''const seatsFullMsg = () => { const n = PROFILE?.data?.clinic_seats || ""; return isEN()
  ? `You've reached your plan's patient limit (${n}). Archive a patient or contact us to add seats.`
  : `הגעת למכסת המטופלים בתוכנית (${n}). אפשר להעביר מטופל לארכיון, או לפנות אלינו להרחבת המכסה.`; };
const isLinkedSub = (s) =>''')
open(P, 'w', encoding='utf-8').write(s); print('ok')
