# Generates /clinics/index.html (he) and /en/clinics/index.html (en) from one template.
import re, json, os
base = open('index.html', encoding='utf-8').read()
CSS = base[base.index('<style>'):base.index('</style>') + len('</style>')]
FAVICON = re.search(r'<link rel="icon"[^>]*>', base).group(0)
BRAND_SVG = base[base.index('<svg width="34"'):base.index('</svg>', base.index('<svg width="34"')) + 6]
APP = open('app/index.html', encoding='utf-8').read()
SB_KEY = re.search(r'SB_KEY = "([^"]+)"', APP).group(1)

LM_CSS = """<style>
/* lead modal */
.lm { position: fixed; inset: 0; z-index: 100; background: rgba(5,9,17,.72); backdrop-filter: blur(6px); display: none;
  align-items: center; justify-content: center; padding: 18px; }
.lm.open { display: flex; }
.lm .box { position: relative; width: 100%; max-width: 500px; max-height: 92vh; overflow-y: auto; background: var(--card);
  border: 1px solid var(--line); border-radius: 26px; padding: 28px 26px 24px; box-shadow: 0 40px 90px rgba(0,0,0,.6);
  animation: lmIn .35s var(--ease); }
@keyframes lmIn { from { opacity: 0; transform: translateY(14px) scale(.98) } to { opacity: 1; transform: none } }
.lm .x { position: absolute; top: 14px; inset-inline-end: 14px; background: none; border: none; color: var(--muted); cursor: pointer; font-size: 22px; }
.lm h3 { font-family: var(--serif); font-size: 24px; line-height: 1.3; }
.lm .sub { font-size: 13.5px; color: var(--soft); margin-top: 6px; line-height: 1.7; }
.lm label { display: block; font-size: 12.5px; font-weight: 700; color: var(--soft); margin: 13px 0 6px; }
.lm input, .lm select, .lm textarea { width: 100%; background: var(--paper); border: 1.5px solid var(--line); border-radius: 13px;
  padding: 11px 13px; font: inherit; font-size: 14.5px; color: var(--ink); outline: none; transition: border-color .2s; }
.lm input:focus, .lm select:focus, .lm textarea:focus { border-color: var(--hi); }
.lm .row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.lm .kinds { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.lm .kinds button { padding: 10px 8px; border-radius: 12px; border: 1.5px solid var(--line); background: none; color: var(--soft);
  font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; line-height: 1.35; }
.lm .kinds button.on { border-color: var(--hi); color: var(--hi); background: rgba(62,201,184,.1); }
.lm .err { color: #E08A78; font-size: 12.5px; margin-top: 10px; min-height: 1em; }
.lm .done { text-align: center; padding: 18px 4px 6px; }
.lm .done i { font-size: 54px; color: var(--hi); }
.lm .fine { font-size: 11.5px; color: var(--muted); margin-top: 10px; line-height: 1.6; }
@media (max-width: 560px) { .lm .row { grid-template-columns: 1fr; } }
</style>"""
EXTRA_CSS = """
<style>
.mob-only { display: none; }
@media (min-width: 1021px) { .hero .wrap { grid-template-columns: .95fr 1.05fr; } }
.pgrid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
@media (max-width: 1020px) {
  .desk-only { display: none !important; }
  .mob-only { display: block; }
  .pgrid3 { grid-template-columns: 1fr; }
  .hero h1 { font-size: 34px; }
  .hero .ctas .btn { width: 100%; }
  .phone.mob-only { width: min(300px, 78vw); }
}
.browser { position: relative; border-radius: 18px; border: 1.5px solid #2A3A57; background: #060B14; overflow: hidden;
  box-shadow: 0 34px 80px rgba(0,0,0,.55), 0 0 0 1px rgba(91,214,224,.06); }
.browser .bar { display: flex; align-items: center; gap: 6px; padding: 10px 14px; background: #0B1322; border-bottom: 1px solid var(--hair); }
.browser .bar span { width: 9px; height: 9px; border-radius: 50%; background: #23314A; }
.browser .bar em { font-style: normal; font-size: 11px; color: var(--faint); margin-inline-start: 10px; direction: ltr; }
.browser img { display: block; width: 100%; }
.hero-mob { position: absolute; width: 150px; bottom: -34px; inset-inline-start: -26px; border-radius: 24px; border: 1.5px solid #2A3A57;
  background: #060B14; padding: 6px; box-shadow: 0 24px 50px rgba(0,0,0,.55); transform: rotate(-3deg); }
.hero-mob img { display: block; width: 100%; border-radius: 18px; }
.aud { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 36px; }
.aud .card h3 { font-family: var(--serif); font-size: 18px; }
.aud .card p { margin-top: 6px; }
.steps4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 38px; counter-reset: s; }
.steps4 .card { position: relative; }
.steps4 .num { font-family: var(--serif); font-size: 30px; font-weight: 700; color: var(--hi); line-height: 1; margin-bottom: 10px; }
.shot-split { display: grid; grid-template-columns: 1.15fr .85fr; gap: 44px; align-items: center; }
.tiers { display: grid; align-items: start; grid-template-columns: repeat(3, minmax(0, 340px)); gap: 16px; justify-content: center; margin-top: 38px; }
.tier { position: relative; background: var(--paper); border: 1.5px solid var(--hair); border-radius: 24px; padding: 28px 24px; }
.tier h3 { font-family: var(--serif); font-size: 22px; }
.tier .desc { font-size: 13px; color: var(--muted); margin-top: 4px; min-height: 40px; line-height: 1.6; }
.tier .pp { display: flex; align-items: baseline; gap: 7px; margin-top: 14px; }
.tier .pp b { font-family: var(--serif); font-size: 44px; color: var(--hi); line-height: 1; }
.tier .pp span, .tier .pp small { font-size: 13px; color: var(--muted); }
.tier .ynote { font-size: 12px; color: var(--muted); min-height: 18px; margin-top: 4px; }
.tier .cap { display: inline-flex; align-items: center; gap: 7px; margin-top: 10px; font-size: 13px; font-weight: 700; color: var(--ink);
  background: rgba(62,201,184,.08); border-radius: 10px; padding: 6px 11px; }
.tier .cap i { color: var(--hi); font-size: 16px; }
.tier .ptag { position: absolute; top: -12px; inset-inline-start: 22px; background: var(--hi); color: #0A2620; font-size: 11px;
  font-weight: 700; border-radius: 20px; padding: 3px 12px; }
.tier li span { line-height: 1.55; }
.tier em.soon { font-style: normal; font-size: 10.5px; font-weight: 700; color: var(--hi); background: rgba(62,201,184,.1);
  border-radius: 8px; padding: 1px 7px; margin-inline-start: 4px; white-space: nowrap; }
.billsw { display: flex; width: max-content; margin: 26px auto 0; background: var(--paper); border: 1px solid var(--line); border-radius: 14px; padding: 4px; }
.billsw button { border: none; background: none; color: var(--soft); font: inherit; font-size: 13.5px; font-weight: 700; padding: 9px 18px;
  border-radius: 10px; cursor: pointer; }
.billsw button.on { background: var(--hi); color: #0A2620; }
.tier.featured { border-color: rgba(62,201,184,.55); background: linear-gradient(180deg, rgba(62,201,184,.07), rgba(13,21,36,.4)); }
.tier .range { font-size: 13px; color: var(--muted); font-weight: 600; }
.tier .p { font-family: var(--serif); font-size: 42px; font-weight: 700; color: var(--hi); line-height: 1.1; margin-top: 8px; }
.tier .u { font-size: 12.5px; color: var(--muted); }
.tier ul { list-style: none; margin-top: 18px; display: flex; flex-direction: column; gap: 8px; text-align: start; }
.tier li { display: flex; gap: 8px; font-size: 13.5px; color: var(--soft); }
.tier li i { color: var(--hi); font-size: 17px; flex-shrink: 0; margin-top: 2px; }
.founders { display: flex; align-items: center; gap: 14px; max-width: 760px; margin: 26px auto 0; background: rgba(62,201,184,.07);
  border: 1px solid rgba(62,201,184,.3); border-radius: 18px; padding: 16px 20px; font-size: 14px; color: var(--soft); line-height: 1.7; }
.founders i { color: var(--hi); font-size: 26px; flex-shrink: 0; }
@media (max-width: 1020px) {
  .aud, .steps4 { grid-template-columns: 1fr 1fr; }
  .shot-split { grid-template-columns: 1fr; }
  .tiers { grid-template-columns: 1fr; }
  .hero-mob { width: 110px; inset-inline-start: -6px; bottom: -24px; }
}
@media (max-width: 560px) { .aud, .steps4 { grid-template-columns: 1fr; } .lm .row { grid-template-columns: 1fr; } }
</style>"""

T = {
 'he': dict(
  lang='he', dir='rtl', root='/', app='/app/', other='/en/clinics/', other_lbl='EN', img='/img-clinic/', sfx='',
  title='אופטימל לקליניקות | מעקב בדיקות דם של כל המטופלים במסך אחד',
  desc='מערכת מעקב בדיקות דם לרופאים, דיאטנים ומכוני בדיקות: כל המטופלים מול טווחים מיטביים, מגמות לאורך שנים, תוכניות פעולה חתומות וגישה אישית למטופל. הצטרפות למחזור המייסדים.',
  nav=[('#who','למי זה מתאים'),('#how','איך זה עובד'),('#inside','מה בפנים'),('#pricing','תמחור'),('#faq','שאלות')],
  join='הצטרפות למחזור המייסדים', join_sm='הצטרפות',
  kicker='לרופאים, לקליניקות ולמכוני בדיקות',
  h1='כל המטופלים שלך,<br><span class="hi">כל המגמות, במסך אחד.</span>',
  sub='מעלים צילום של דף הבדיקות, והמערכת מסדרת כל מדד מול הטווח המיטבי ומול הבדיקות הקודמות של המטופל. רואים מיד מי דורש תשומת לב, מי צריך להיבדק שוב, וחותמים לו על תוכנית פעולה שמחכה לו באפליקציה.',
  demo='לראות הדגמה חיה של הקליניקה', demo_note='בלי הרשמה. נתונים לדוגמה בלבד.',
  url_bar='optimal.a-webm.com/app',
  who_lbl='למי זה מתאים', who_h='נבנה למי שעוקב אחרי מטופלים לאורך זמן',
  who=[('heartbeat','רפואה מונעת ואריכות ימים','מעקב רב שנתי מול טווחים מיטביים, בדיוק השפה שאתם כבר מדברים עם המטופלים.'),
       ('stethoscope','רופאי משפחה פרטיים','רואים את כל המטופלים במבט אחד ויודעים את מי להזמין לבדיקה חוזרת.'),
       ('leaf','דיאטנים ונטורופתים','מראים למטופל, על גרף, איך התזונה שבניתם משנה את המדדים שלו.'),
       ('flask','מכוני בדיקות וביוהאקינג','הלקוח לא מקבל רק דף תוצאות. הוא מקבל מעקב, מגמות וסיבה לחזור לבדיקה הבאה.')],
  how_lbl='איך זה עובד', how_h='ארבעה צעדים, בלי הקלדה ידנית',
  how=[('user-plus','מוסיפים מטופל','שם, שנת לידה ומספר תיק. חצי דקה.'),
       ('camera','מצלמים את דף הבדיקות','מכל קופה או מעבדה, צילום או PDF. המערכת מזהה את הערכים לבד, ואתם מאשרים.'),
       ('chart-line-up','רואים מה השתנה','כל מדד מול הטווח המיטבי ומול הבדיקות הקודמות. מי השתפר, מי הידרדר, ומי לא נבדק מזמן.'),
       ('signature','חותמים על תוכנית','תוכנית פעולה קצרה בשמכם, ומתן קוד אישי למטופל לצפייה בה באפליקציה.')],
  in_lbl='מה בפנים', in_h='דשבורד שעונה על שאלה אחת: מי צריך אותי עכשיו',
  feats=[('warning-circle','סדר עדיפויות אוטומטי','המטופלים ממוינים לפי דחיפות: מדדים חורגים, מגמה לרעה, והגיע זמן בדיקה.'),
         ('clock-countdown','תזכורת בדיקה חוזרת','לכל מטופל קובעים כל כמה זמן להיבדק, והדשבורד מסמן מי עבר את המועד.'),
         ('clipboard-text','תוכנית פעולה חתומה','צעדים ברורים, הסבר קצר ומועד לבדיקה הבאה. נחתמת בשם המטפל, עם תבניות מוכנות.'),
         ('device-mobile-camera','גישה אישית למטופל','קוד אישי לכל מטופל: הוא רואה רק את הגרפים שלו ואת התוכנית, לקריאה בלבד.'),
         ('paint-brush','המיתוג שלכם','הלוגו ושם הקליניקה מופיעים אצל המטופל באפליקציה, ליד התוכנית שלכם.'),
         ('first-aid-kit','טווחים בליווי קליני','הטווחים המיטביים וההסברים נקבעים ומאושרים בליווי ד״ר דן קרת.')],
  priv_h='הנתונים של המטופלים נשארים שלכם',
  priv=[('lock-key','רק הקליניקה רואה','אף אחד בצוות אופטימל לא צופה בתוצאות. המטופל רואה רק את הפרופיל שלו.'),
        ('eye-slash','הערות פנימיות נשארות פנימיות','מה שכתבתם לעצמכם לא מגיע למטופל. הוא רואה רק תוכנית חתומה.'),
        ('link-break','ניתוק בלחיצה','אפשר לבטל קוד גישה בכל רגע, והמטופל יכול להתנתק בעצמו.')],
  pr_lbl='מסלולים', pr_h='מסלול לכל גודל של קליניקה',
  pr_sub='חיוב חודשי, בלי התחייבות. בחיוב שנתי מקבלים חודשיים מתנה.',
  bill_m='חודשי', bill_y='שנתי · חודשיים מתנה',
  per_m='ש״ח לחודש', per_y_note='בחיוב שנתי של {y} ש״ח',
  soon='בקרוב',
  plans=[dict(n='קליניקה', d='לקליניקה פרטית שמתחילה לעבוד במעקב רב שנתי', m=290, y=2900, cap='עד 50 מטופלים פעילים',
              li=[('דשבורד מטופלים וסדר עדיפויות',0),('קליטת בדיקות מצילום או PDF',0),('תוכניות פעולה חתומות ותבניות',0),('קוד גישה אישי לכל מטופל',0),('הלוגו והשם שלכם אצל המטופל',0),('סימון מטופלים שהגיע זמנם להיבדק',0)]),
         dict(n='מקצועי', d='לקליניקה עם צוות ומטופלים רבים', m=590, y=5900, cap='עד 200 מטופלים פעילים', feat=True, tag='הכי משתלם',
              li=[('כל מה שבמסלול קליניקה',0),('עד 3 אנשי צוות בחשבון',1),('תזכורת אוטומטית למטופל לפני בדיקה חוזרת',1),('דוח התקדמות ממותג למטופל, פעם ברבעון',1),('תמונת מצב של כל הקליניקה: מגמות ומדדים נפוצים',1),('ספריית תוכניות פעולה מוכנות בליווי ד״ר דן קרת',1),('ייצוא נתונים ותמיכה בעדיפות',1)]),
         dict(n='מותג פרטי', d='למרכזים ומכונים שרוצים מערכת בשם שלהם', m=1490, y=14900, cap='עד 1,000 מטופלים פעילים', from_=True,
              li=[('כל מה שבמסלול מקצועי',0),('המערכת בשם, בלוגו ובצבעים שלכם',1),('כתובת אתר משלכם ומיילים בשם שלכם',1),('אייקון אפליקציה משלכם בטלפון של המטופל',1),('התאמת טווחים ותוכן לשיטה שלכם',1),('הקמה, הדרכת צוות ומנהל לקוח צמוד',0),('קליטת נתונים מרוכזת מהמעבדה',1)])],
  extra_note='מעבר למכסת המטופלים: 4 ש״ח למטופל בחודש. מחירים לפני מע״מ.',
  cta_plan='להתחיל בחינם',
  founders='<b>מחזור המייסדים:</b> 3 חודשים ראשונים בחינם, הקמה מלאה בליווי אישי והדרכה לצוות.',
  faq_h='שאלות נפוצות',
  faq=[('המטופלים צריכים להתקין משהו?','לא חייבים. הקליניקה מנהלת את הכל ומעלה את הבדיקות. מטופל שרוצה לראות את הגרפים והתוכנית שלו מקבל קוד אישי, נכנס מהדפדפן בטלפון, ויכול להוסיף את האפליקציה למסך הבית.'),
       ('זה מחליף את התיק הרפואי שלנו?','לא. אופטימל היא שכבת מעקב לבדיקות דם לאורך זמן, מול טווחים מיטביים. התיק הרפואי שלכם נשאר כמו שהוא.'),
       ('אילו בדיקות נקלטות?','בדיקות הדם הנפוצות ברפואה מונעת: שומנים ו-ApoB, סוכר ואינסולין, כבד, כליות, דלקת, ויטמינים ועוד. הצילום מכל קופה או מעבדה בישראל.'),
       ('מי קובע את הטווחים המיטביים?','הטווחים וההסברים נקבעים ומאושרים בליווי קליני של ד״ר דן קרת. ההחלטות הטיפוליות נשארות תמיד שלכם.'),
       ('מה עם פרטיות?','רק הקליניקה רואה את נתוני המטופלים שלה. אף אחד בצוות אופטימל לא צופה בתוצאות, והמטופל רואה רק את הפרופיל שלו.'),
       ('איך מתחילים?','משאירים פרטים בטופס הקצר, ואנחנו חוזרים אליכם לשיחת היכרות, פותחים את החשבון ומלווים את ההקמה.')],
  final_h='הקליניקות הראשונות בונות את זה איתנו',
  final_p='מספר מקומות מצומצם במחזור המייסדים. משאירים פרטים, ואנחנו חוזרים אליכם.',
  m_h='הצטרפות למחזור המייסדים', m_sub='כמה פרטים קצרים, ואנחנו חוזרים אליכם לשיחת היכרות.',
  f_name='שם מלא', f_clinic='שם הקליניקה', f_kind='תחום', f_phone='טלפון', f_email='מייל', f_pat='כמה מטופלים בשנה בערך?',
  pat_opts=['עד 50','50 עד 200','200 עד 500','מעל 500'], f_note='משהו שחשוב לנו לדעת? (לא חובה)',
  kinds=['רפואה מונעת ואריכות ימים','רופא/ת משפחה פרטי/ת','דיאטנים ונטורופתים','מכון בדיקות או ביוהאקינג'],
  send='שליחה', sending='שולח...', e_name='צריך שם מלא', e_contact='צריך טלפון או מייל תקינים', e_net='משהו השתבש. כדאי לנסות שוב בעוד רגע.',
  done_h='תודה, קיבלנו!', done_p='נחזור אליכם בקרוב לשיחת היכרות קצרה. בינתיים אפשר להציץ בהדגמה החיה.',
  m_fine='הפרטים משמשים רק כדי לחזור אליכם. מדיניות הפרטיות באתר.',
  more_read='לקריאה נוספת: <a href="/guide/blood-test-tracking-clinic.html" style="color:var(--hi)">המדריך המעשי למעקב בדיקות דם במרפאה</a> · <a href="/guide/apob.html" style="color:var(--hi)">ApoB בפרקטיקה</a> · <a href="/guide/insulin-resistance-markers.html" style="color:var(--hi)">זיהוי תנגודת לאינסולין</a>',
  close='סגירה', foot_disc='המידע באופטימל נועד למעקב והכוונה בתחום הרפואה המונעת ואינו מהווה ייעוץ רפואי, אבחנה או טיפול.',
  terms='תקנון', privacy='מדיניות פרטיות', a11y='הצהרת נגישות', home='לדף הבית', copy='© אופטימל מבית A-WEB 2026 · כל הזכויות שמורות',
  sticky_b='אופטימל לקליניקות', sticky_s='מחזור המייסדים פתוח',
  watch_lbl='סרטון קצר', watch_h='דקה אחת על המערכת לקליניקות',
 ),
 'en': dict(
  lang='en', dir='ltr', root='/en/', app='/app/', other='/clinics/', other_lbl='עב', img='/img-clinic/', sfx='-en',
  title='Optimal for Clinics | Every patient\'s blood tests on one screen',
  desc='Blood-test tracking for doctors, dietitians and testing centers in Israel: every patient against optimal ranges, multi-year trends, signed action plans and personal patient access. Join the founding cohort.',
  nav=[('#who','Who it\'s for'),('#how','How it works'),('#inside','Inside'),('#pricing','Pricing'),('#faq','FAQ')],
  join='Join the founding cohort', join_sm='Join',
  kicker='For doctors, clinics and testing centers',
  h1='All your patients,<br><span class="hi">all their trends, on one screen.</span>',
  sub='Upload a photo of the lab page and every marker is lined up against the optimal range and the patient\'s previous tests. See at a glance who needs attention, who is due for a re-test, and sign them an action plan that waits in their app.',
  demo='See the live clinic demo', demo_note='No sign-up. Sample data only.',
  url_bar='optimal.a-webm.com/app',
  who_lbl='Who it\'s for', who_h='Built for practitioners who follow patients over time',
  who=[('heartbeat','Preventive and longevity medicine','Multi-year tracking against optimal ranges, the language you already speak with patients.'),
       ('stethoscope','Private family practice','See every patient at once and know who to call back for a re-test.'),
       ('leaf','Dietitians and naturopaths','Show patients, on a graph, how the nutrition you built is moving their markers.'),
       ('flask','Testing and biohacking centers','Your client gets more than a results page: tracking, trends and a reason to come back.')],
  how_lbl='How it works', how_h='Four steps, no manual typing',
  how=[('user-plus','Add a patient','Name, birth year and file number. Thirty seconds.'),
       ('camera','Snap the lab page','From any kupa or lab, photo or PDF. Values are read automatically and you confirm.'),
       ('chart-line-up','See what changed','Every marker against the optimal range and earlier tests: who improved, who slipped, who is overdue.'),
       ('signature','Sign a plan','A short action plan in your name, plus a personal code so the patient can view it in the app.')],
  in_lbl='Inside', in_h='A dashboard that answers one question: who needs me now',
  feats=[('warning-circle','Automatic priorities','Patients sorted by urgency: flagged markers, worsening trends, and overdue tests.'),
         ('clock-countdown','Re-test reminders','Set how often each patient should test, and the dashboard flags who is past due.'),
         ('clipboard-text','Signed action plans','Clear steps, a short note and the next test date, signed in your name, with ready templates.'),
         ('device-mobile-camera','Personal patient access','A personal code per patient: they see only their own graphs and plan, read-only.'),
         ('paint-brush','Your branding','Your logo and clinic name appear in the patient\'s app, next to your plan.'),
         ('first-aid-kit','Clinically guided ranges','Optimal ranges and explanations are set and approved with Dr. Dan Keret.')],
  priv_h='Your patients\' data stays yours',
  priv=[('lock-key','Only the clinic sees it','No one on the Optimal team views results. Each patient sees only their own profile.'),
        ('eye-slash','Internal notes stay internal','Notes you write for yourself never reach the patient. They see only a signed plan.'),
        ('link-break','Disconnect in one tap','Revoke an access code any time, and patients can disconnect themselves.')],
  pr_lbl='Plans', pr_h='A plan for every size of practice',
  pr_sub='Billed monthly, no commitment. Pay yearly and get two months free.',
  bill_m='Monthly', bill_y='Yearly · 2 months free',
  per_m='₪ a month', per_y_note='billed ₪{y} yearly',
  soon='Coming soon',
  plans=[dict(n='Clinic', d='For a private practice starting multi-year tracking', m=290, y=2900, cap='Up to 50 active patients',
              li=[('Patient dashboard and priorities',0),('Test capture from a photo or PDF',0),('Signed action plans and templates',0),('A personal access code per patient',0),('Your logo and name in the patient view',0),('Flags for patients due for a re-test',0)]),
         dict(n='Professional', d='For practices with a team and many patients', m=590, y=5900, cap='Up to 200 active patients', feat=True, tag='Best value',
              li=[('Everything in Clinic',0),('Up to 3 team members',1),('Automatic re-test reminders to patients',1),('Quarterly branded progress report per patient',1),('Clinic-wide view: trends and common flags',1),('Ready action-plan library guided by Dr. Dan Keret',1),('Data export and priority support',1)]),
         dict(n='Private label', d='For centers that want the system under their own name', m=1490, y=14900, cap='Up to 1,000 active patients', from_=True,
              li=[('Everything in Professional',0),('The system under your name, logo and colors',1),('Your own web address and emails in your name',1),('Your own app icon on the patient\'s phone',1),('Ranges and content adapted to your method',1),('Setup, team training and a dedicated account manager',0),('Bulk data intake from your lab',1)])],
  extra_note='Above the patient allowance: ₪4 per patient a month. Prices exclude VAT.',
  cta_plan='Start free',
  founders='<b>Founding cohort:</b> first 3 months free, full hands-on setup and team training.',
  faq_h='Common questions',
  faq=[('Do patients need to install anything?','No. The clinic manages everything and uploads the tests. A patient who wants to see their graphs and plan gets a personal code, opens it in their phone browser, and can add the app to their home screen.'),
       ('Does it replace our medical records?','No. Optimal is a tracking layer for blood tests over time, against optimal ranges. Your records stay as they are.'),
       ('Which tests are captured?','The common preventive-medicine blood tests: lipids and ApoB, glucose and insulin, liver, kidneys, inflammation, vitamins and more, from any Israeli kupa or lab.'),
       ('Who sets the optimal ranges?','Ranges and explanations are set and approved with the clinical guidance of Dr. Dan Keret. Treatment decisions always stay yours.'),
       ('What about privacy?','Only the clinic sees its patients\' data. No one on the Optimal team views results, and each patient sees only their own profile.'),
       ('How do we start?','Leave your details in the short form, and we\'ll get back to you for an intro call, open the account and guide the setup.')],
  final_h='The first clinics are building this with us',
  final_p='Limited places in the founding cohort. Leave your details and we\'ll get back to you.',
  m_h='Join the founding cohort', m_sub='A few quick details and we\'ll get back to you for an intro call.',
  f_name='Full name', f_clinic='Clinic name', f_kind='Field', f_phone='Phone', f_email='Email', f_pat='About how many patients a year?',
  pat_opts=['Up to 50','50 to 200','200 to 500','Over 500'], f_note='Anything we should know? (optional)',
  kinds=['Preventive and longevity medicine','Private family practice','Dietitians and naturopaths','Testing or biohacking center'],
  send='Send', sending='Sending...', e_name='Please enter your full name', e_contact='Please enter a valid phone or email', e_net='Something went wrong. Please try again in a moment.',
  done_h='Thanks, got it!', done_p='We\'ll get back to you soon for a short intro call. Meanwhile, take a look at the live demo.',
  m_fine='Your details are used only to get back to you. See our privacy policy.',
  more_read='Further reading: <a href="/en/guide/blood-test-tracking-clinic.html" style="color:var(--hi)">The practical guide to blood-test tracking in a clinic</a> · <a href="/en/guide/apob.html" style="color:var(--hi)">ApoB in practice</a> · <a href="/en/guide/insulin-resistance-markers.html" style="color:var(--hi)">Spotting insulin resistance</a>',
  close='Close', foot_disc='Information in Optimal is for preventive-health tracking and guidance and is not medical advice, diagnosis or treatment.',
  terms='Terms', privacy='Privacy policy', a11y='Accessibility', home='Home', copy='© Optimal by A-WEB 2026 · All rights reserved',
  sticky_b='Optimal for clinics', sticky_s='Founding cohort is open',
  watch_lbl='Short video', watch_h='One minute on Optimal for clinics',
 ),
}

def page(L, video_id=None):
    t = T[L]
    url = 'https://optimal.a-webm.com' + ('/clinics/' if L == 'he' else '/en/clinics/')
    nav = ''.join(f'<a href="{h}">{x}</a>' for h, x in t['nav'])
    mnav = ''.join(f'<a href="{h}">{x}</a>' for h, x in t['nav'])
    who = ''.join(f'<div class="card rv d{i%3}"><div class="ico"><i class="ph-duotone ph-{ic}"></i></div><h3>{h}</h3><p>{p}</p></div>' for i, (ic, h, p) in enumerate(t['who']))
    how = ''.join(f'<div class="card rv d{i%3}"><div class="num">{i+1}</div><div class="ico"><i class="ph-duotone ph-{ic}"></i></div><h3>{h}</h3><p>{p}</p></div>' for i, (ic, h, p) in enumerate(t['how']))
    feats = ''.join(f'<div class="feat"><div class="fi"><i class="ph-duotone ph-{ic}"></i></div><div><b>{h}</b><span>{p}</span></div></div>' for ic, h, p in t['feats'])
    priv = ''.join(f'<div class="promise-card rv"><i class="ph-duotone ph-{ic}"></i><b>{h}</b><span>{p}</span></div>' for ic, h, p in t['priv'])
    def plan_html(pl):
        lis=''.join(f'<li><i class="ph-duotone ph-check-circle"></i><span>{x}{(" <em class=\'soon\'>"+t['soon']+"</em>") if c else ""}</span></li>' for x,c in pl['li'])
        frm = ('<small class="from">' + ('החל מ' if L=='he' else 'from') + '</small>') if pl.get('from_') else ''
        tag = f'<div class="ptag">{pl["tag"]}</div>' if pl.get('tag') else ''
        return (f'<div class="tier rv{" featured" if pl.get("feat") else ""}">{tag}<h3>{pl["n"]}</h3><div class="desc">{pl["d"]}</div>'
          f'<div class="pp">{frm}<b class="pm" data-m="{pl["m"]:,}" data-y="{round(pl["y"]/12):,}">{pl["m"]:,}</b><span>{t["per_m"]}</span></div>'
          f'<div class="ynote" data-y="{t["per_y_note"].replace("{y}", format(pl["y"], ","))}">&nbsp;</div>'
          f'<div class="cap"><i class="ph-duotone ph-users-three"></i>{pl["cap"]}</div>'
          f'<button class="btn {"btn-hi" if pl.get("feat") else "btn-ghost"}" data-lead style="width:100%;margin-top:14px">{t["cta_plan"]}</button>'
          f'<ul>{lis}</ul></div>')
    tiers = ''.join(plan_html(pl) for pl in t['plans'])
    faq = ''.join(f'<details><summary>{q}<i class="ph-duotone ph-caret-down"></i></summary><div class="a">{a}</div></details>' for q, a in t['faq'])
    kinds = ''.join(f'<button type="button" data-k="{k}">{k}</button>' for k in t['kinds'])
    pats = ''.join(f'<option>{o}</option>' for o in t['pat_opts'])
    faq_ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in t['faq']]}, ensure_ascii=False)
    watch = ''
    vf = f"img-clinic/video-{L}.mp4"
    if os.path.exists(vf):
        watch = f'''<section id="watch" class="watch" style="padding-top:30px">
  <div class="wrap">
    <div class="rv" style="text-align:center"><div class="sec-label">{t['watch_lbl']}</div><h2>{t['watch_h']}</h2></div>
    <div class="vid rv" style="cursor:default">
      <video controls playsinline preload="none" poster="/img-clinic/video-{L}.jpg" style="width:100%;height:100%;display:block;background:#000"
        onplay="try{{gtag('event','clinic_video_play')}}catch(e){{}}"><source src="/img-clinic/video-{L}.mp4" type="video/mp4"></video>
    </div>
  </div>
</section>'''

    return f'''<!doctype html>
<html lang="{t['lang']}" dir="{t['dir']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0A111E">
<title>{t['title']}</title>
<meta name="description" content="{t['desc']}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="he" href="https://optimal.a-webm.com/clinics/">
<link rel="alternate" hreflang="en" href="https://optimal.a-webm.com/en/clinics/">
<link rel="alternate" hreflang="x-default" href="https://optimal.a-webm.com/clinics/">
<meta property="og:type" content="website">
<meta property="og:title" content="{t['title']}">
<meta property="og:description" content="{t['desc']}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://optimal.a-webm.com{t['img']}dash{t['sfx']}.jpg">
{FAVICON}
<script src="/consent.js"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-X2NYQF1KZH"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-X2NYQF1KZH');</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@500;700;900&family=Heebo:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.1.1/src/duotone/style.css">
<script type="application/ld+json">{faq_ld}</script>
{CSS}
{EXTRA_CSS}
<script src="/a11y.js" defer data-bottom="86"></script>
</head>
<body>
<header>
  <div class="wrap nav">
    <a class="brand" href="{t['root']}" aria-label="Optimal">{BRAND_SVG}<span><b>{'אופטימל' if L=='he' else 'Optimal'}</b><small>{'לקליניקות' if L=='he' else 'FOR CLINICS'}</small></span></a>
    <nav class="links">{nav}<a href="{t['other']}" style="font-size:12px;font-weight:700;border:1px solid var(--line);border-radius:10px;padding:5px 10px;color:var(--muted)">{t['other_lbl']}</a></nav>
    <div class="cta"><button class="btn btn-hi btn-sm" data-lead>{t['join_sm']}</button></div>
    <button class="burger" id="burger" aria-label="menu"><i class="ph-duotone ph-list" style="font-size:21px"></i></button>
  </div>
</header>
<nav class="mnav" id="mnav">{mnav}<a href="{t['other']}">{t['other_lbl']}</a></nav>

<section class="hero">
  <div class="aura" style="width:480px;height:480px;top:-160px;inset-inline-start:-120px;opacity:.5"></div>
  <div class="wrap">
    <div class="rv in">
      <div class="kicker"><i class="ph-duotone ph-first-aid-kit"></i>{t['kicker']}</div>
      <h1>{t['h1']}</h1>
      <p class="sub">{t['sub']}</p>
      <div class="ctas">
        <button class="btn btn-hi" data-lead>{t['join']}</button>
        <a class="btn btn-ghost" href="/app/?demo=clinic" data-demo>{t['demo']}</a>
      </div>
      <div style="font-size:12.5px;color:var(--muted);margin-top:12px">{t['demo_note']}</div>
    </div>
    <div class="rv in d1" style="position:relative">
      <div class="aura" style="width:360px;height:360px;top:40px;inset-inline-end:-60px;opacity:.4"></div>
      <div class="browser desk-only"><div class="bar"><span></span><span></span><span></span><em>{t['url_bar']}</em></div>
        <img src="{t['img']}dash{t['sfx']}.jpg" alt="{t['h1'].split('<br>')[0]}" loading="eager" width="1600" height="1012"></div>
      <div class="hero-mob desk-only"><img src="{t['img']}m-access{t['sfx']}.jpg" alt="" loading="lazy"></div>
      <div class="phone mob-only" style="margin:0 auto"><img src="{t['img']}m-dash{t['sfx']}.jpg" alt="" loading="eager"></div>
    </div>
  </div>
</section>

{watch}

<section id="who" class="pain">
  <div class="wrap">
    <div class="rv" style="text-align:center"><div class="sec-label">{t['who_lbl']}</div><h2>{t['who_h']}</h2></div>
    <div class="aud">{who}</div>
  </div>
</section>

<section id="how">
  <div class="wrap">
    <div class="rv" style="text-align:center"><div class="sec-label">{t['how_lbl']}</div><h2>{t['how_h']}</h2></div>
    <div class="steps4">{how}</div>
  </div>
</section>

<section id="inside" style="background:var(--paper);border-block:1px solid var(--hair)">
  <div class="wrap shot-split">
    <div class="browser rv desk-only"><div class="bar"><span></span><span></span><span></span><em>{t['url_bar']}</em></div>
      <img src="{t['img']}patient{t['sfx']}.jpg" alt="" loading="lazy" width="1600" height="1012"></div>
    <div class="phone mob-only rv" style="margin:0 auto"><img src="{t['img']}m-plan{t['sfx']}.jpg" alt="" loading="lazy"></div>
    <div class="rv d1">
      <div class="sec-label">{t['in_lbl']}</div>
      <h2>{t['in_h']}</h2>
      <div class="feat-list">{feats}</div>
    </div>
  </div>
</section>

<section class="promise">
  <div class="wrap">
    <div class="promise-head rv"><div class="lock"><i class="ph-duotone ph-shield-check"></i></div><h2>{t['priv_h']}</h2></div>
    <div class="pgrid3">{priv}</div>
  </div>
</section>

<section id="pricing" style="padding-top:30px">
  <div class="wrap">
    <div class="rv" style="text-align:center"><div class="sec-label">{t['pr_lbl']}</div><h2>{t['pr_h']}</h2><p class="lead" style="margin:0 auto">{t['pr_sub']}</p></div>
    <div class="billsw rv" role="group"><button class="on" data-bill="m">{t['bill_m']}</button><button data-bill="y">{t['bill_y']}</button></div>
    <div class="tiers">{tiers}</div>
    <div style="text-align:center;font-size:12.5px;color:var(--muted);margin-top:14px">{t['extra_note']}</div>
    <div class="founders rv"><i class="ph-duotone ph-crown-simple"></i><div>{t['founders']}</div></div>
  </div>
</section>

<section id="faq" style="padding-top:20px">
  <div class="wrap">
    <div style="text-align:center" class="rv"><h2>{t['faq_h']}</h2></div>
    <div class="faq rv">{faq}</div>
    <div class="rv" style="max-width:760px;margin:22px auto 0;font-size:14px;color:var(--soft)">{t['more_read']}</div>
  </div>
</section>

<section class="final" style="padding-top:10px">
  <div class="wrap"><div class="inner rv">
    <div class="aura" style="width:380px;height:380px;top:-120px;inset-inline-start:30%;opacity:.4"></div>
    <div style="position:relative"><h2>{t['final_h']}</h2><p class="lead" style="margin:14px auto 30px">{t['final_p']}</p>
      <div class="ctas" style="justify-content:center;display:flex;gap:12px;flex-wrap:wrap">
        <button class="btn btn-hi" data-lead style="padding:15px 36px;font-size:16px">{t['join']}</button>
        <a class="btn btn-ghost" href="/app/?demo=clinic" data-demo>{t['demo']}</a></div></div>
  </div></div>
</section>

<footer>
  <div class="wrap foot">
    <div class="brand"><span><b style="font-family:var(--serif);font-size:16px">{'אופטימל' if L=='he' else 'Optimal'}</b></span></div>
    <div class="fine">{t['foot_disc']}<br>
      <a href="{t['root']}" style="color:var(--muted)">{t['home']}</a> ·
      <a href="{'/guide/' if L=='he' else '/en/guide/'}" style="color:var(--muted)">{'מדריכים' if L=='he' else 'Guides'}</a> ·
      <a href="/terms.html" style="color:var(--muted)">{t['terms']}</a> ·
      <a href="/privacy.html" style="color:var(--muted)">{t['privacy']}</a> ·
      <a href="/accessibility.html" style="color:var(--muted)">{t['a11y']}</a><br>{t['copy']}</div>
  </div>
</footer>

<div class="stickycta" id="stickyCta"><div class="t"><b>{t['sticky_b']}</b><span>{t['sticky_s']}</span></div><button class="btn btn-hi btn-sm" data-lead>{t['join_sm']}</button></div>

<!--LM-START-->
{LM_CSS}
<div class="lm" id="lm" role="dialog" aria-modal="true" aria-labelledby="lmh">
  <div class="box" dir="{t['dir']}">
    <button class="x" id="lmx" aria-label="{t['close']}"><i class="ph-duotone ph-x"></i></button>
    <form id="lf" novalidate>
      <h3 id="lmh">{t['m_h']}</h3>
      <div class="sub">{t['m_sub']}</div>
      <label for="f_name">{t['f_name']}</label><input id="f_name" autocomplete="name" required>
      <label for="f_clinic">{t['f_clinic']}</label><input id="f_clinic" autocomplete="organization">
      <label>{t['f_kind']}</label><div class="kinds">{kinds}</div>
      <div class="row">
        <div><label for="f_phone">{t['f_phone']}</label><input id="f_phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr"></div>
        <div><label for="f_email">{t['f_email']}</label><input id="f_email" type="email" inputmode="email" autocomplete="email" dir="ltr"></div>
      </div>
      <label for="f_pat">{t['f_pat']}</label><select id="f_pat"><option value=""></option>{pats}</select>
      <label for="f_note">{t['f_note']}</label><textarea id="f_note" rows="2"></textarea>
      <div class="err" id="lerr" aria-live="polite"></div>
      <button class="btn btn-hi" id="lsend" type="submit" style="width:100%;margin-top:6px">{t['send']}</button>
      <div class="fine">{t['m_fine']}</div>
    </form>
    <div class="done" id="ldone" hidden>
      <i class="ph-duotone ph-check-circle"></i>
      <h3 style="margin-top:10px">{t['done_h']}</h3>
      <div class="sub">{t['done_p']}</div>
      <a class="btn btn-ghost" href="/app/?demo=clinic" style="margin-top:18px">{t['demo']}</a>
    </div>
  </div>
</div>

<script>
(function () {{
  var burger = document.getElementById('burger'), mnav = document.getElementById('mnav');
  burger.addEventListener('click', function () {{ mnav.classList.toggle('open'); }});
  mnav.querySelectorAll('a').forEach(function (a) {{ a.addEventListener('click', function () {{ mnav.classList.remove('open'); }}); }});
  var sticky = document.getElementById('stickyCta');
  var onScroll = function () {{ var nearEnd = window.scrollY + window.innerHeight > document.body.scrollHeight - 420;
    sticky.classList.toggle('show', window.scrollY > 650 && !nearEnd); }};
  window.addEventListener('scroll', onScroll, {{ passive: true }}); onScroll();
  var els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) {{ els.forEach(function (e) {{ e.classList.add('in'); }}); }}
  else {{ var io = new IntersectionObserver(function (en) {{ en.forEach(function (x) {{ if (x.isIntersecting) {{ x.target.classList.add('in'); io.unobserve(x.target); }} }}); }},
    {{ threshold: 0.12, rootMargin: '0px 0px -40px 0px' }}); els.forEach(function (e) {{ io.observe(e); }}); }}
  document.querySelectorAll('[data-bill]').forEach(function (b) {{ b.addEventListener('click', function () {{
    var y = b.dataset.bill === 'y';
    document.querySelectorAll('[data-bill]').forEach(function (x) {{ x.classList.toggle('on', x === b); }});
    document.querySelectorAll('.tier .pm').forEach(function (p) {{ p.textContent = y ? p.dataset.y : p.dataset.m; }});
    document.querySelectorAll('.tier .ynote').forEach(function (n) {{ n.innerHTML = y ? n.dataset.y : '&nbsp;'; }});
  }}); }});
  function track(n) {{ try {{ gtag('event', n); }} catch (e) {{}} }}
  document.querySelectorAll('[data-demo]').forEach(function (a) {{ a.addEventListener('click', function () {{ track('clinic_demo_click'); }}); }});
  document.querySelectorAll('.watch .vid[data-yt]').forEach(function (el) {{
    function go() {{ if (el.dataset.on) return; el.dataset.on = 1; var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + el.dataset.yt + '?autoplay=1&rel=0&modestbranding=1';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = el.getAttribute('aria-label');
      el.innerHTML = ''; el.appendChild(f); track('clinic_video_play'); }}
    el.addEventListener('click', go); el.addEventListener('keydown', function (e) {{ if (e.key === 'Enter' || e.key === ' ') {{ e.preventDefault(); go(); }} }});
  }});
}})();
</script>
<script>
(function () {{
  function track(n) {{ try {{ gtag('event', n); }} catch (e) {{}} }}
  var lm = document.getElementById('lm'), lf = document.getElementById('lf'), done = document.getElementById('ldone');
  var err = document.getElementById('lerr'), send = document.getElementById('lsend'), kind = '';
  function open() {{ lm.classList.add('open'); document.body.style.overflow = 'hidden'; track('clinic_lead_open');
    setTimeout(function () {{ document.getElementById('f_name').focus(); }}, 60); }}
  function close() {{ lm.classList.remove('open'); document.body.style.overflow = ''; }}
  document.querySelectorAll('[data-lead]').forEach(function (b) {{ b.addEventListener('click', open); }});
  document.getElementById('lmx').addEventListener('click', close);
  lm.addEventListener('click', function (e) {{ if (e.target === lm) close(); }});
  document.addEventListener('keydown', function (e) {{ if (e.key === 'Escape' && lm.classList.contains('open')) close(); }});
  lm.querySelectorAll('.kinds button').forEach(function (b) {{ b.addEventListener('click', function () {{
    lm.querySelectorAll('.kinds button').forEach(function (x) {{ x.classList.remove('on'); }}); b.classList.add('on'); kind = b.dataset.k; }}); }});
  if (/[?&]join=1/.test(location.search)) open();
  var M = {json.dumps({'name': t['e_name'], 'contact': t['e_contact'], 'net': t['e_net'], 'send': t['send'], 'sending': t['sending']}, ensure_ascii=False)};
  lf.addEventListener('submit', function (e) {{
    e.preventDefault(); err.textContent = '';
    var v = function (id) {{ return document.getElementById(id).value.trim(); }};
    var name = v('f_name'), phone = v('f_phone'), email = v('f_email');
    if (name.length < 2) {{ err.textContent = M.name; return; }}
    if (!/^[0-9+\\- ]{{9,15}}$/.test(phone) && !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email)) {{ err.textContent = M.contact; return; }}
    send.disabled = true; send.textContent = M.sending;
    var K = '{SB_KEY}';
    fetch('https://uxgdffvovqtntwjywlsk.supabase.co/rest/v1/rpc/clinic_lead', {{ method: 'POST',
      headers: {{ 'Content-Type': 'application/json', apikey: K, Authorization: 'Bearer ' + K }},
      body: JSON.stringify({{ p_name: name, p_clinic: v('f_clinic'), p_kind: kind, p_phone: phone, p_email: email,
        p_patients: v('f_pat'), p_note: v('f_note'), p_lang: '{L}', p_src: (document.referrer || '').slice(0, 100) + ' ' + location.search }}) }})
      .then(function (r) {{ return r.json(); }})
      .then(function (d) {{
        if (d && d.ok) {{ lf.hidden = true; done.hidden = false; track('clinic_lead_submit'); return; }}
        err.textContent = d && d.err === 'contact' ? M.contact : d && d.err === 'name' ? M.name : M.net;
        send.disabled = false; send.textContent = M.send; }})
      .catch(function () {{ err.textContent = M.net; send.disabled = false; send.textContent = M.send; }});
  }});
}})();
</script>
<!--LM-END-->
</body>
</html>
'''

import sys, os
vid = json.loads(open('patch/clinic_video.json').read()) if os.path.exists('patch/clinic_video.json') else {}
os.makedirs('clinics', exist_ok=True); os.makedirs('en/clinics', exist_ok=True)
open('clinics/index.html', 'w', encoding='utf-8').write(page('he', vid.get('he')))
open('en/clinics/index.html', 'w', encoding='utf-8').write(page('en', vid.get('en')))

import re as _re
for L, main, idx in [('he','clinics/index.html','index.html'),('en','en/clinics/index.html','en/index.html')]:
    g=open(main,encoding='utf-8').read()
    blk=g[g.index('<!--LM-START-->'):g.index('<!--LM-END-->')+len('<!--LM-END-->')]
    m=open(idx,encoding='utf-8').read()
    if '<!--LM-START-->' in m:
        m=m[:m.index('<!--LM-START-->')]+m[m.index('<!--LM-END-->')+len('<!--LM-END-->'):]
    m=m.replace('</body>', blk+'\n</body>',1)
    if L=='he':
        m=_re.sub(r'<a class="btn btn-hi" href="mailto:marketing@a-web.co.il\?subject=%D7%90%D7%95%D7%A4%D7%98%D7%99%D7%9E%D7%9C%20%D7%9C%D7%A7%D7%9C%D7%99%D7%A0%D7%99%D7%A7%D7%95%D7%AA">[^<]*</a>',
          '<button class="btn btn-hi" data-lead>הצטרפות למחזור המייסדים</button>\n        <a class="btn btn-ghost" href="/clinics/">כל הפרטים לקליניקות</a>', m)
        m=m.replace('המטופלים מעלים בדיקות מהבית, ואתה רואה מי בטווח','מעלים את בדיקות המטופלים בצילום, ורואים מי בטווח')
    else:
        m=m.replace('<a class="btn btn-hi" href="mailto:marketing@a-web.co.il?subject=Optimal%20for%20clinics">Email us about your clinic</a>',
          '<button class="btn btn-hi" data-lead>Join the founding cohort</button>\n        <a class="btn btn-ghost" href="/en/clinics/">Clinic details</a>')
        m=m.replace('patients upload tests from home, and you see','upload your patients\' tests from a photo, and see')
    open(idx,'w',encoding='utf-8').write(m)
print('ok')
