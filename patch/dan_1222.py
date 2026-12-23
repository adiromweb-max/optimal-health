p='app/index.html'; s=open(p).read()
R=[
('{ code: "hba1c", he: "המוגלובין מסוכרר", cat: "מטבולי", unit: "%", optMax: 5.5, stdMax: 6.5,','{ code: "hba1c", he: "המוגלובין מסוכרר", cat: "מטבולי", unit: "%", optMax: 5.5, stdMax: 5.7,'),
('doctor: "חוצה 5.7 במגמת עלייה? בקש גם אינסולין בצום - מזהה תנגודת מוקדם עוד יותר." } },','doctor: "בקופות התקין הוא עד 5.7, ומ-5.8 עד 6.4 זו טרום סוכרת. מטפס לכיוון 5.7? בקש גם אינסולין בצום - מזהה תנגודת מוקדם עוד יותר." } },'),
('doctor: "Crossing 5.7 on an upward trend? Ask for fasting insulin too. It catches insulin resistance even earlier." } },','doctor: "Israeli health funds count up to 5.7 as normal; 5.8 to 6.4 is prediabetes. Climbing toward 5.7? Ask for fasting insulin too. It catches insulin resistance even earlier." } },'),
('{ code: "hscrp", he: "דלקת hs-CRP", cat: "מטבולי", unit: "mg/L", optMax: 1, stdMax: 3,','{ code: "hscrp", he: "דלקת CRP", cat: "מטבולי", unit: "mg/L", optMax: 1, stdMax: 5,'),
('doctor: "ערך שקופץ פתאום מעל 3 בלי הסבר (מחלה, פציעה) - שווה בדיקה חוזרת ובירור." } },','doctor: "שים לב ליחידות: בחלק מהקופות התוצאה מופיעה ב-mg/dL, ואז מיטבי עד 0.1 ותקין עד 0.5. ערך שקופץ מעל התקין בלי הסבר (מחלה, פציעה) - שווה בדיקה חוזרת ובירור." } },'),
('hscrp: { name: "hs-CRP (inflammation)",','hscrp: { name: "CRP (inflammation)",'),
('doctor: "A value that suddenly jumps above 3 with no explanation (illness, injury)? Worth a repeat test and a closer look." } },','doctor: "Check the units: some health funds report it in mg/dL, where optimal is up to 0.1 and normal up to 0.5. A value that jumps above normal with no explanation (illness, injury)? Worth a repeat test and a closer look." } },'),
('{ code: "insulin", he: "אינסולין בצום", cat: "מטבולי", unit: "uIU/mL", optMax: 8, stdMax: 25,\n    hist: [{ y: "2022", v: 11 }, { y: "2023", v: 9.5 }, { y: "2024", v: 8.4 }, { y: "2025", v: 7.6 }],\n    insight: "ירד מתחת ל-8 - הטווח המיטבי.',
 '{ code: "insulin", he: "אינסולין בצום", cat: "מטבולי", unit: "uIU/mL", optMax: 5, stdMax: 25,\n    hist: [{ y: "2022", v: 11 }, { y: "2023", v: 8.2 }, { y: "2024", v: 6.3 }, { y: "2025", v: 4.8 }],\n    insight: "ירד מתחת ל-5 - הטווח המיטבי.'),
('insight: "Dropped below 8 - the optimal range.','insight: "Dropped below 5 - the optimal range.'),
('{ code: "homa", he: "תנגודת אינסולין HOMA-IR", cat: "מטבולי", unit: "", optMax: 2, stdMax: 2.9, computed: true,','{ code: "homa", he: "תנגודת אינסולין HOMA-IR", cat: "מטבולי", unit: "", optMax: 1, stdMax: 2.5, computed: true,'),
('hist: [{ y: "2022", v: 2.55 }, { y: "2023", v: 2.16 }, { y: "2024", v: 1.87 }, { y: "2025", v: 1.65 }],','hist: [{ y: "2022", v: 2.55 }, { y: "2023", v: 1.86 }, { y: "2024", v: 1.4 }, { y: "2025", v: 1.04 }],'),
('ירדת מ-2.6 ל-1.65: תנגודת האינסולין שלך נמוכה ובמגמת שיפור.','ירדת מ-2.6 ל-1.04: כמעט ביעד המיטבי, שהוא 1 ומטה.'),
('מתחת ל-2 - רגישות טובה לאינסולין.','עד 1 - מיטבי, עד 2.5 - תקין. מעל 2.5 - תנגודת לאינסולין.'),
('doctor: "מעל 2.9 - שווה שיחה','doctor: "מעל 2.5 - שווה שיחה'),
("You've gone from 2.6 to 1.65: your insulin resistance is low and improving.","You've gone from 2.6 to 1.04: almost at the optimal target of 1 or below."),
('Below 2 means good insulin sensitivity.','Up to 1 is optimal, up to 2.5 is normal. Above 2.5 means insulin resistance.'),
('doctor: "Above 2.9? Worth','doctor: "Above 2.5? Worth'),
('bp_sub: "2 מדידות בבוקר ו-2 בערב, דקה ביניהן, 7 ימים ברצף. הממוצע של כולן הוא המספר שקובע."','bp_sub: "3 מדידות בבוקר ו/או בערב, 2 דקות ביניהן, 7 ימים ברצף. הממוצע של כולן הוא המספר שקובע."'),
('bp_sub: "2 readings in the morning and 2 in the evening, a minute apart, for 7 days in a row. The average of all of them is the number that counts."','bp_sub: "3 readings in the morning and/or evening, 2 minutes apart, for 7 days in a row. The average of all of them is the number that counts."'),
]
for a,b in R:
    assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
open(p,'w').write(s); print('ok')
