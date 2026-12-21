-- Dr. Keret review (17-18.12.2026): BP log, liver ultrasound, tips rework, English tip columns

-- 1. Home blood pressure readings (3 per session, 7+ days, morning)
create table if not exists public.bp_readings (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  sub_id     uuid references public.sub_profiles(id) on delete cascade,
  taken_at   timestamptz not null default now(),
  sys        int not null check (sys between 60 and 260),
  dia        int not null check (dia between 30 and 160),
  pulse      int check (pulse between 30 and 220),
  created_at timestamptz not null default now()
);
alter table public.bp_readings enable row level security;
drop policy if exists bp_readings_own on public.bp_readings;
create policy bp_readings_own on public.bp_readings for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create index if not exists bp_readings_user_time on public.bp_readings (user_id, taken_at);

-- 2. Liver ultrasound result (0 normal, 1 mild, 2 moderate, 3 severe fatty liver)
create table if not exists public.liver_us (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  sub_id     uuid references public.sub_profiles(id) on delete cascade,
  test_date  date not null,
  grade      smallint not null check (grade between 0 and 3),
  note       text,
  created_at timestamptz not null default now()
);
alter table public.liver_us enable row level security;
drop policy if exists liver_us_own on public.liver_us;
create policy liver_us_own on public.liver_us for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 3. English columns for tips
alter table public.tips add column if not exists title_en text;
alter table public.tips add column if not exists body_en text;
alter table public.tips add column if not exists deep_en jsonb;
alter table public.tips add column if not exists action_en text;
alter table public.tips add column if not exists reason_en text;

-- 4. VO2 max tip off (not something people can test)
update public.tips set active = false where id = '4bd2be43-d1b0-4565-a015-a02e0030b27a';

-- 5. Fasting tip: clear wording + shorter window for bigger metabolic problems
update public.tips set
  body = 'לא צריך צום קיצוני. כשמרכזים את האכילה בחלון קבוע של 8 עד 12 שעות ביום, האינסולין יורד והכבד מקבל הפסקה יומית מהעומס.',
  deep = '["בשעות ללא אוכל הגוף עובר ממצב אחסון למצב תחזוקה: האינסולין יורד והתאים מפנים משאבים לתיקון ומיחזור.", "הצעד הראשון פשוט: להקדים את ארוחת הערב, ומהסיום שלה ועד הארוחה הראשונה למחרת לשתות רק מים, תה או קפה בלי סוכר ובלי חלב. חלון של 12 שעות זה כבר הישג מטבולי.", "ככל שהבעיה המטבולית משמעותית יותר, למשל סוכר בצום גבוה, תנגודת לאינסולין או כבד שומני, כדאי לצמצם בהדרגה את החלון אל מתחת ל-12 שעות, עד 8 שעות. מי שמקבל טיפול תרופתי לסוכרת, יתאם את זה קודם עם הרופא."]'::jsonb,
  action = 'הגדר את שעות חלון האכילה שלך במסך ההרגלים.',
  title_en = 'Metabolic rest: the power of the pause',
  body_en = 'No extreme fasting needed. Keeping your eating inside a steady 8 to 12 hour window each day lowers insulin and gives your liver a daily break.',
  deep_en = '["In the hours without food the body switches from storage mode to maintenance mode: insulin drops and cells redirect resources to repair and recycling.", "The first step is simple: eat dinner earlier, and from the end of dinner until your first meal the next day drink only water, tea or coffee with no sugar and no milk. A 12-hour window is already a metabolic win.", "The bigger the metabolic problem, such as high fasting glucose, insulin resistance or fatty liver, the more it is worth gradually narrowing the window below 12 hours, down to 8. If you take medication for diabetes, coordinate this with your doctor first."]'::jsonb,
  action_en = 'Set your eating window hours on the habits screen.'
where id = '1fc87c37-4451-4604-ace4-5af585656d62';

-- 6. Blood pressure tip: correct home measurement protocol
update public.tips set
  deep = '["לפי סדר השפעה: פחות מזון מעובד (שם רוב הנתרן), יותר אשלגן מירקות עלים וקטניות, ואירובי סדיר. 150 דקות בשבוע מורידות 4 עד 8 נקודות.", "איך מודדים נכון בבית: מד לחץ דם ביתי לזרוע, בבוקר. בכל פעם מודדים שלוש מדידות ברצף, עם הפסקה של 2 עד 3 דקות ביניהן. עושים כך 7 ימים לפחות, והממוצע השבועי הוא מה שמביאים לרופא."]'::jsonb,
  action = 'פתח את יומן לחץ הדם במסך ההרגלים ותעד שבוע מדידות. הממוצעים מחושבים לבד.',
  title_en = 'Borderline blood pressure: the best window to act',
  body_en = '138 systolic does not call for medication yet, but this is exactly the range where small changes bring it back to normal.',
  deep_en = '["In order of impact: less processed food (where most of the sodium hides), more potassium from leafy greens and legumes, and regular aerobic exercise. 150 minutes a week lowers it by 4 to 8 points.", "How to measure correctly at home: an arm-cuff home monitor, in the morning. Each time, take three readings in a row with 2 to 3 minutes between them. Do this for at least 7 days, and the weekly average is what you bring to your doctor."]'::jsonb,
  action_en = 'Open the blood pressure log on the habits screen and record a week of readings. The averages are calculated for you.',
  reason_en = 'Based on your blood pressure readings'
where id = 'e568b083-9b85-4737-b6c3-7c04a1fea117';

-- 7. Gut/inflammation tip: servings instead of 30 plants
update public.tips set
  deep = '["חיידקי המעי ניזונים מסיבים שאנחנו לא מעכלים, ומייצרים מהם חומרים שמרגיעים את מערכת החיסון מבפנים. יותר ירקות, פירות, קטניות ודגנים מלאים מאכילים אותם טוב יותר.", "הדרך הפשוטה לעקוב: לספור כל יום כמה מנות אכלת מכל סוג. ירקות, פירות, דגנים מלאים, קטניות, ואגוזים, אבוקדו ושמן זית."]'::jsonb,
  action = 'סמן במסך ההרגלים את המנות שאכלת היום.',
  title_en = 'Your gut is lowering your inflammation - feed it',
  body_en = 'Your hs-CRP has been falling nicely for four years. The way to cross under the 1 mark: feed the gut bacteria that produce inflammation-calming fatty acids.',
  deep_en = '["Gut bacteria live on the fiber we cannot digest, and turn it into compounds that calm the immune system from within. More vegetables, fruit, legumes and whole grains feed them better.", "The simple way to track it: count each day how many servings you had of each kind. Vegetables, fruit, whole grains, legumes, and nuts, avocado and olive oil."]'::jsonb,
  action_en = 'Log the servings you ate today on the habits screen.',
  reason_en = 'Based on your inflammation marker'
where id = 'e0b5ecbb-0c08-4382-b2ac-f11db9e2b914';

-- 8. Liver tip: English + ultrasound mention
update public.tips set
  action = 'התחל לסמן חלון אכילה במסך ההרגלים. בבדיקה הבאה בקש גם GGT, ואם עשית אולטרסאונד כבד, הוסף את התוצאה בדף המדד.',
  title_en = 'Your ALT is trending up',
  body_en = 'Still within the lab range, but it has risen three years in a row - and this is exactly the time to act, because early fatty liver is fully reversible.',
  deep_en = '["A gradual rise in liver enzymes is usually the first sign of fat building up in the liver, with no symptoms at all.", "The fuel is sugar and alcohol, not the fat on your plate. The two habits that help most: an eating window of 8 to 12 hours that gives your liver a daily rest, and a daily portion of fermented food that supports the gut, the liver''s quiet partner."]'::jsonb,
  action_en = 'Start logging an eating window on the habits screen. Ask for GGT at your next test, and if you had a liver ultrasound, add the result on the marker page.',
  reason_en = 'Based on your tests'
where id = '8b75ebc8-05f4-46f5-9b4b-acbf6db7a2e0';

-- 9. Sleep: replace the single thin tip with Dr. Keret's sleep-hygiene material
update public.tips set active = false where id = '8400cd00-b2b6-4001-bf68-5bd1a4998ae4';

insert into public.tips (tag, title, body, deep, action, active, signed_by, published_at,
  title_en, body_en, deep_en, action_en) values
('שינה', 'שינה טובה מתחילה בבוקר',
 'האור של הבוקר מכוון את השעון הפנימי, וזה מה שיקבע כמה קל יהיה להירדם בלילה.',
 '["שותים כוס מים, ותוך רבע שעה מהקימה יוצאים לאור יום טבעי ל-15 דקות לפחות. האור מוריד את המלטונין של הלילה ומתחיל את הספירה לאחור לשינה של הערב.", "פעילות גופנית עדיפה במחצית הראשונה של היום. אימון קרוב לשינה מחמם את הגוף, ודווקא ירידת החום היא אחד הדברים שמכניסים אותנו לשינה."]'::jsonb,
 'מחר בבוקר: כוס מים ו-15 דקות בחוץ.', true, 'ד"ר דן קרת', now(),
 'Good sleep starts in the morning',
 'Morning light sets your internal clock, and that decides how easily you fall asleep at night.',
 '["Drink a glass of water, and within a quarter of an hour of waking go out into natural daylight for at least 15 minutes. The light shuts down the night-time melatonin and starts the countdown to sleep that evening.", "Exercise is better in the first half of the day. A workout close to bedtime heats the body up, and it is the drop in body temperature that helps carry us into sleep."]'::jsonb,
 'Tomorrow morning: a glass of water and 15 minutes outside.'),
('שינה', 'שעות קבועות וטקס כניסה לשינה',
 'שינה היא לא מתג של כן ולא. הגוף צריך נחיתה הדרגתית, כמו מטוס.',
 '["הולכים לישון וקמים בערך באותן שעות, גם בסוף השבוע. כדי לבחור שעת שינה, סופרים שבע וחצי שעות אחורה משעת הקימה. זה חמישה מחזורי שינה של 90 דקות. אם קמים מוקדם או מאוחר מדי, מזיזים את שעת השינה בהתאם.", "טקס כניסה לשינה של 15 עד 60 דקות: מקלחת חמה, מתיחות, מדיטציה קצרה, עמעום אורות והרחקת מסכים. בדיוק כמו השגרה שבונים לילדים: ארוחה, מקלחת, ספר ושינה. גם מבוגרים צריכים אותה."]'::jsonb,
 'בחר שעת שינה קבועה לשבוע הקרוב.', true, 'ד"ר דן קרת', now() + interval '1 second',
 'Fixed hours and a bedtime routine',
 'Sleep is not an on-off switch. The body needs a gradual landing, like a plane.',
 '["Go to bed and wake up at about the same times, weekends included. To choose a bedtime, count seven and a half hours back from your wake-up time. That is five sleep cycles of 90 minutes. If you wake too early or too late, shift your bedtime accordingly.", "A 15 to 60 minute wind-down routine: a warm shower, stretching, a short meditation, dimmed lights and screens put away. Just like the routine we build for children: dinner, bath, a book and sleep. Adults need it too."]'::jsonb,
 'Pick a fixed bedtime for the coming week.'),
('שינה', 'חדר חשוך, שקט וקריר',
 'הגוף נרדם כשהוא מתקרר וכשאין אור. החדר צריך לעזור לו בזה.',
 '["חושך ושקט מלאים. כבר בערב מעמעמים את האורות בבית. משקפיים חוסמי אור כחול יכולים לעזור למי שעובד מול מסך עד מאוחר.", "טמפרטורה של 18 עד 22 מעלות, לא קר ולא חם מדי. גרביים דווקא עוזרות: כשמחממים את כפות הרגליים, החום של מרכז הגוף יורד מהר יותר.", "חדר השינה נשאר לשינה. לא אוכלים במיטה, ואין בחדר טלוויזיה, מחשב או טלפון."]'::jsonb,
 'הוצא הלילה את הטלפון מחדר השינה.', true, 'ד"ר דן קרת', now() + interval '2 seconds',
 'A dark, quiet, cool bedroom',
 'The body falls asleep as it cools down and the light goes away. The room should help with both.',
 '["Full darkness and quiet. Start dimming the lights at home in the evening. Blue-light glasses can help if you work at a screen until late.", "A temperature of 18 to 22 degrees, not too cold and not too warm. Socks actually help: warming the feet lets the core temperature drop faster.", "The bedroom stays for sleep. No eating in bed, and no TV, computer or phone in the room."]'::jsonb,
 'Tonight, take the phone out of the bedroom.'),
('שינה', 'קפאין, ארוחת ערב וצום מסכים',
 'מה שעושים בשעות שלפני השינה קובע את האיכות שלה.',
 '["קפאין אחרון בצהריים, או לפחות 12 שעות לפני השינה. הקפאין חוסם את החומר שמצטבר במוח במשך היום ויוצר את תחושת העייפות.", "מסיימים את ארוחת הערב כשלוש שעות לפני השינה.", "צום מסכים לפני השינה. במקום זה ספר או שיחה רגועה, ולא מנהלים ויכוחים רגע לפני שהולכים לישון.", "גם בבוקר לא קופצים ישר לטלפון. מתחילים בדחייה של 5 דקות ומאריכים בהדרגה עד שעה. כשהמוח מתרגל להתחיל כל בוקר בשטף של הודעות, הוא מתחיל לצפות ללחץ הזה, וגם השינה שלפניו נעשית שטחית יותר."]'::jsonb,
 'היום: קפה אחרון עד הצהריים.', true, 'ד"ר דן קרת', now() + interval '3 seconds',
 'Caffeine, dinner and a screen fast',
 'What you do in the hours before bed decides how well you sleep.',
 '["Last caffeine by noon, or at least 12 hours before bedtime. Caffeine blocks the substance that builds up in the brain during the day and makes us feel sleepy.", "Finish dinner about three hours before bed.", "A screen fast before sleep. A book or a calm conversation instead, and no arguments right before bed.", "In the morning too, do not jump straight to the phone. Start by delaying it 5 minutes and stretch it gradually to an hour. When the brain gets used to starting every morning with a flood of messages, it starts to expect that stress, and the sleep before it gets shallower."]'::jsonb,
 'Today: last coffee by noon.'),
('שינה', 'מתעוררים באמצע הלילה?',
 'הדבר הכי חשוב: לא להסתכל על השעון. החישוב של כמה שעות נשארו מעורר את הגוף יותר מכל דבר אחר.',
 '["נשימה איטית ומסודרת עוזרת לגוף לחזור למצב רגוע. למשל נשימת קופסה: שאיפה, עצירה, נשיפה ועצירה, כל שלב באותו אורך. אפשר גם להרפות את השרירים בהדרגה, איבר אחרי איבר.", "מחשבות ומטלות שרצות בראש? כותבים אותן על דף שליד המיטה. המוח מתייחס למטלה פתוחה כמו לסכנה, וכשהיא על הנייר הוא יכול לשחרר.", "גם מנוחה בשקט עם עיניים עצומות מרעננת, גם אם לא נרדמים מיד. מי שקם בלילה לשירותים לעתים קרובות יכול להפחית שתייה בערב, ואם זה נמשך, לבדוק את זה עם הרופא."]'::jsonb,
 'שים הערב דף ועט ליד המיטה.', true, 'ד"ר דן קרת', now() + interval '4 seconds',
 'Waking up in the middle of the night?',
 'The most important thing: do not look at the clock. Calculating how many hours are left wakes the body up more than anything else.',
 '["Slow, steady breathing helps the body return to a calm state. For example, box breathing: in, hold, out and hold, each step the same length. You can also relax your muscles gradually, one part of the body after another.", "Thoughts and tasks racing in your head? Write them on a pad next to the bed. The brain treats an open task like a threat, and once it is on paper it can let go.", "Lying quietly with your eyes closed is refreshing too, even if you do not fall asleep right away. If you often get up at night to use the bathroom, drink less in the evening, and if it continues, check it with your doctor."]'::jsonb,
 'Tonight, put a pad and pen next to your bed.'),
('שינה', 'מתי לבדוק את השינה עם רופא',
 'חלק מבעיות השינה לא נפתרות בהרגלים, והן משפיעות על הלב, הסוכר והמשקל.',
 '["שווה לפנות לרופא אם יש נחירות חזקות, הפסקות נשימה בשינה שמישהו שם לב אליהן, נמנום במשך היום או בנהיגה, או התעוררות עייפה גם אחרי לילה מלא.", "במצבים כאלה צריך לשלול דום נשימה בשינה. בדיקת שינה יכולה לגלות אותו, והטיפול בו משפר גם את הלחץ, הסוכר ומצב הרוח."]'::jsonb,
 'יש לך אחד מהסימנים? ספר עליו לרופא בביקור הבא.', true, 'ד"ר דן קרת', now() + interval '5 seconds',
 'When to check your sleep with a doctor',
 'Some sleep problems are not solved by habits, and they affect the heart, blood sugar and weight.',
 '["It is worth seeing a doctor if there is loud snoring, pauses in breathing during sleep that someone noticed, dozing off during the day or while driving, or waking up tired even after a full night.", "In these cases sleep apnea needs to be ruled out. A sleep study can find it, and treating it also improves blood pressure, blood sugar and mood."]'::jsonb,
 'Have one of these signs? Mention it to your doctor at your next visit.');
