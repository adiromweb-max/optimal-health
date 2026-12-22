import re
def rep(p, R):
    s=open(p).read()
    for a,b,n in R:
        c=s.count(a); assert c==n,(p,a[:70],c); s=s.replace(a,b)
    open(p,'w').write(s)
HE=[
('<tr><td>HbA1c</td><td>5.7% עד 6.4% טרום סוכרת</td>','<tr><td>HbA1c</td><td>לפי ADA 5.7% עד 6.4% טרום סוכרת. בקופות בארץ התקין מסומן עד 5.7%, וטרום סוכרת מ-5.8% עד 6.4%</td>',1),
('<tr><td>HOMA-IR</td><td>אין סף אחיד. ערכים של 2 עד 3 משמשים בפועל, ו-2.5 ומעלה במחקר NHANES</td>','<tr><td>HOMA-IR</td><td>מיטבי עד 1, תקין עד 2.5, ומעל 2.5 תנגודת לאינסולין (הסף של מחקר NHANES)</td>',1),
('<tr><td>טריגליצרידים ל-HDL</td><td>3.0 ומעלה (ביחידות מ"ג לד"ל) מזהה תנגודת לאינסולין</td>','<tr><td>טריגליצרידים ל-HDL</td><td>מיטבי עד 2. יחס של 3.0 ומעלה (ביחידות מ"ג לד"ל) מזהה תנגודת לאינסולין</td>',1),
('<tr><td>hs-CRP</td><td>מתחת ל-1 סיכון נמוך, 1 עד 3 בינוני, מעל 3 גבוה</td>','<tr><td>CRP</td><td>מתחת ל-1 מ"ג לליטר סיכון נמוך, 1 עד 3 בינוני, מעל 3 גבוה. בקופות בארץ התקין מסומן עד 5 (או 0.5 מ"ג לד"ל)</td>',1),
('<tr><td>HOMA-IR</td><td>לא מחושב ברוב הדוחות</td><td>אין סף אחיד. 2 עד 3 בשימוש קליני</td>','<tr><td>HOMA-IR</td><td>לא מחושב ברוב הדוחות</td><td>מיטבי עד 1, תקין עד 2.5, מעל 2.5 תנגודת לאינסולין</td>',1),
('<tr><td>טריגליצרידים ל-HDL</td><td>לא מחושב</td><td>3.0 ומעלה מצביע על תנגודת לאינסולין</td>','<tr><td>טריגליצרידים ל-HDL</td><td>לא מחושב</td><td>מיטבי עד 2. 3.0 ומעלה מצביע על תנגודת לאינסולין</td>',1),
('<tr><td>HbA1c</td><td>נבדק בפאנל השגרתי</td><td>מתחת ל-5.7% תקין, 5.7% עד 6.4% טרום סוכרת <sup><a href="#r5">5</a></sup></td>','<tr><td>HbA1c</td><td>נבדק בפאנל השגרתי</td><td>בקופות בארץ תקין עד 5.7%, וטרום סוכרת מ-5.8% עד 6.4%. איגוד הסוכרת האמריקאי מתחיל את טרום הסוכרת כבר ב-5.7% <sup><a href="#r5">5</a></sup></td>',1),
('<tr><td>טריגליצרידים</td><td>נבדק בפאנל השומנים</td><td>175 מ"ג לד"ל ומעלה באופן מתמשך מגביר סיכון <sup><a href="#r6">6</a></sup></td>','<tr><td>טריגליצרידים</td><td>נבדק בפאנל השומנים</td><td>תקין עד 150 מ"ג לד"ל, ומיטבי עד 100. בהנחיות האמריקאיות, 175 ומעלה באופן מתמשך מוגדר כמגביר סיכון <sup><a href="#r6">6</a></sup></td>',1),
('<tr><td>hs-CRP</td><td>לרוב נבדק CRP רגיל</td><td>מתחת ל-1 נמוך, 1 עד 3 בינוני, מעל 3 גבוה (מ"ג לליטר) <sup><a href="#r8">8</a></sup></td><td><a href="/guide/hs-crp.html">מדריך hs-CRP</a></td></tr>','<tr><td>CRP</td><td>בקופות בארץ נבדק CRP רגיל, תקין עד 5 מ"ג לליטר (0.5 מ"ג לד"ל)</td><td>מיטבי עד 1 מ"ג לליטר (0.1 מ"ג לד"ל). מתחת ל-1 נמוך, 1 עד 3 בינוני, מעל 3 גבוה <sup><a href="#r8">8</a></sup></td><td><a href="/guide/hs-crp.html">מדריך CRP</a></td></tr>\n<tr><td>אינסולין בצום</td><td>לא נבדק ברוב הפאנלים, אבל בסל</td><td>מיטבי עד 5 מיקרו-יחידות למ"ל</td><td><a href="/guide/insulin-resistance-markers.html">תנגודת לאינסולין</a></td></tr>',1),
('<td>אין הסכמה: 20 ננוגרם למ"ל לפי IOM, 30 לפי האנדוקרינולוגים ב-2011 <sup><a href="#r7">7</a></sup></td>','<td>אין הסכמה: 20 ננוגרם למ"ל לפי IOM, 30 לפי האנדוקרינולוגים ב-2011 <sup><a href="#r7">7</a></sup>. היעד באופטימל: 40 עד 70</td>',1),
('<p>אין סף אחד מקובל. בפועל משתמשים בערכים של 2 עד 3, ומחקר NHANES האמריקאי השתמש בסף של 2.5 ומעלה <sup><a href="#r1">1</a></sup>.','<p>היעד באופטימל: <b>מיטבי עד 1, תקין עד 2.5, ומעל 2.5 תנגודת לאינסולין</b>. זה גם הסף שבו השתמש מחקר NHANES האמריקאי <sup><a href="#r1">1</a></sup>.',1),
]
EN=[
('<tr><td>HbA1c</td><td>5.7% to 6.4% is prediabetes</td>','<tr><td>HbA1c</td><td>5.7% to 6.4% is prediabetes per the ADA. Israeli health funds mark normal up to 5.7%, with prediabetes from 5.8% to 6.4%</td>',1),
('<tr><td>HOMA-IR</td><td>No single cutoff; 2 to 3 used in practice, 2.5 and above in NHANES</td>','<tr><td>HOMA-IR</td><td>Optimal up to 1, normal up to 2.5, above 2.5 means insulin resistance (the NHANES cutoff)</td>',1),
('<tr><td>hs-CRP</td><td>Below 1 low risk, 1 to 3 average, above 3 high</td>','<tr><td>CRP</td><td>Below 1 mg/L low risk, 1 to 3 average, above 3 high. Israeli health funds mark normal up to 5 (or 0.5 mg/dL)</td>',1),
('<tr><td>HbA1c</td><td>In the routine panel</td><td>Below 5.7% normal, 5.7% to 6.4% prediabetes <sup><a href="#r5">5</a></sup></td>','<tr><td>HbA1c</td><td>In the routine panel</td><td>Israeli health funds: normal up to 5.7%, prediabetes 5.8% to 6.4%. The ADA starts prediabetes at 5.7% <sup><a href="#r5">5</a></sup></td>',1),
('<td>No single cutoff; 2 to 3 used in practice</td>','<td>Optimal up to 1, normal up to 2.5, above 2.5 insulin resistance</td>',1),
('<td>3.0 or more points to insulin resistance</td>','<td>Optimal up to 2. 3.0 or more points to insulin resistance</td>',1),
('<td>Persistently 175 mg/dL or more enhances risk <sup><a href="#r6">6</a></sup></td>','<td>Normal up to 150 mg/dL, optimal up to 100. US guidelines treat persistently 175 or more as risk-enhancing <sup><a href="#r6">6</a></sup></td>',1),
('<tr><td>hs-CRP</td><td>Often standard CRP instead</td><td>Below 1 low, 1 to 3 average, above 3 high (mg/L) <sup><a href="#r8">8</a></sup></td><td><a href="/en/guide/hs-crp.html">hs-CRP guide</a></td></tr>','<tr><td>CRP</td><td>Israeli health funds run standard CRP, normal up to 5 mg/L (0.5 mg/dL)</td><td>Optimal up to 1 mg/L (0.1 mg/dL). Below 1 low, 1 to 3 average, above 3 high <sup><a href="#r8">8</a></sup></td><td><a href="/en/guide/hs-crp.html">CRP guide</a></td></tr>\n<tr><td>Fasting insulin</td><td>Not in most panels, but covered</td><td>Optimal up to 5 uIU/mL</td><td><a href="/en/guide/insulin-resistance-markers.html">Insulin resistance</a></td></tr>',1),
('<td>No consensus: 20 ng/mL per the IOM, 30 per the Endocrine Society in 2011 <sup><a href="#r7">7</a></sup></td>','<td>No consensus: 20 ng/mL per the IOM, 30 per the Endocrine Society in 2011 <sup><a href="#r7">7</a></sup>. Optimal\'s target: 40 to 70</td>',1),
('<p>There is no single accepted cutoff. Values of 2 to 3 are used in practice, and the US NHANES study used 2.5 and above <sup><a href="#r1">1</a></sup>.','<p>Optimal\'s target: <b>optimal up to 1, normal up to 2.5, and above 2.5 means insulin resistance</b>. That is also the cutoff the US NHANES study used <sup><a href="#r1">1</a></sup>.',1),
]
rep('content_he.py',HE); rep('content_en.py',EN); print('ok')
