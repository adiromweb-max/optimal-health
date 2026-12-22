def rep(p, R):
    s=open(p).read()
    for a,b,n in R:
        c=s.count(a); assert c==n,(p,a[:70],c); s=s.replace(a,b)
    open(p,'w').write(s)
HE=[
("desc='איך מודדים לחץ דם בבית לפי ההנחיות: 7 ימים, 2 מדידות בבוקר ו-2 בערב, ממוצע,","desc='איך מודדים לחץ דם בבית: 7 ימים, 3 מדידות בבוקר ו/או בערב בהפרש של 2 דקות, ממוצע,",1),
("summary='<b>מדידה ביתית נכונה של לחץ דם היא 7 ימים של מדידות, 2 בבוקר ו-2 בערב בהפרש של דקה, וממוצע של כולן.</b>","summary='<b>מדידה ביתית נכונה של לחץ דם היא 7 ימים של מדידות, 3 מדידות בבוקר ו/או בערב בהפרש של 2 דקות, וממוצע של כולן.</b>",1),
('<tr><td>מדידות ביום</td><td>2 בבוקר ו-2 בערב, דקה ביניהן</td><td>ESH 2021 <sup><a href="#r1">1</a></sup></td></tr>','<tr><td>מדידות ביום</td><td>באופטימל: 3 מדידות בבוקר ו/או בערב, 2 דקות ביניהן. ההנחיה האירופית: 2 בבוקר ו-2 בערב, דקה ביניהן</td><td>ד"ר דן קרת, ESH 2021 <sup><a href="#r1">1</a></sup></td></tr>',1),
('<li><b>בבוקר:</b> 2 מדידות בהפרש של דקה, לפני ארוחת הבוקר ולפני תרופות ללחץ דם, אם נוטלים.</li>\n<li><b>בערב:</b> עוד 2 מדידות בהפרש של דקה.</li>','<li><b>בבוקר ו/או בערב:</b> 3 מדידות ברצף, בהפרש של 2 דקות. בבוקר מודדים לפני ארוחת הבוקר ולפני תרופות ללחץ דם, אם נוטלים.</li>\n<li><b>ההנחיה האירופית</b> מסתפקת ב-2 מדידות בבוקר ו-2 בערב בהפרש של דקה. באופטימל ההמלצה, לפי ד"ר דן קרת, היא 3 מדידות.</li>',1),
("('איך מודדים לחץ דם בבית נכון?','במשך 7 ימים, 2 מדידות בבוקר ו-2 בערב בהפרש של דקה,","('איך מודדים לחץ דם בבית נכון?','במשך 7 ימים, 3 מדידות בבוקר ו/או בערב בהפרש של 2 דקות,",1),
]
EN=[
("desc='How to measure blood pressure at home per the guidelines: 7 days, 2 readings morning and evening,","desc='How to measure blood pressure at home: 7 days, 3 readings morning and/or evening 2 minutes apart,",1),
("2 in the morning and 2 in the evening one minute apart, averaged together.</b>","3 readings in the morning and/or evening, 2 minutes apart, averaged together.</b>",1),
('<tr><td>Readings per day</td><td>2 in the morning and 2 in the evening, one minute apart</td><td>ESH 2021 <sup><a href="#r1">1</a></sup></td></tr>','<tr><td>Readings per day</td><td>At Optimal: 3 readings in the morning and/or evening, 2 minutes apart. The European guideline: 2 morning and 2 evening, one minute apart</td><td>Dr. Dan Keret, ESH 2021 <sup><a href="#r1">1</a></sup></td></tr>',1),
('<li><b>Morning:</b> 2 readings one minute apart, before breakfast and before blood pressure medication if you take it.</li>\n<li><b>Evening:</b> another 2 readings one minute apart.</li>','<li><b>Morning and/or evening:</b> 3 readings in a row, 2 minutes apart. In the morning, measure before breakfast and before blood pressure medication if you take it.</li>\n<li><b>The European guideline</b> settles for 2 readings in the morning and 2 in the evening, one minute apart. At Optimal, following Dr. Dan Keret, we recommend 3.</li>',1),
("For 7 days, take 2 readings in the morning and 2 in the evening one minute apart,","For 7 days, take 3 readings in the morning and/or evening 2 minutes apart,",1),
]
rep('content_en.py',EN); print('ok')
