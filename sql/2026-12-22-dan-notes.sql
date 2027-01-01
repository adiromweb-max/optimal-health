-- Dr. Dan Keret notes, 22.12.2026 (reply on the update email)
-- Safe to run more than once.

-- 1. Fasting tip: coordinate with the doctor for diabetes OR blood pressure medication
update public.tips set
  deep = replace(deep::text, 'מי שמקבל טיפול תרופתי לסוכרת, יתאם', 'מי שמקבל טיפול תרופתי לסוכרת או ללחץ דם, יתאם')::jsonb,
  deep_en = replace(deep_en::text, 'If you take medication for diabetes, coordinate', 'If you take medication for diabetes or blood pressure, coordinate')::jsonb
where id = '1fc87c37-4451-4604-ace4-5af585656d62';

-- 2. Blood pressure tip: 3 readings, 2 minutes apart, morning and/or evening, 7 days (same as the app log text)
update public.tips set
  deep = replace(deep::text, 'בבוקר. בכל פעם מודדים שלוש מדידות ברצף, עם הפסקה של 2 עד 3 דקות ביניהן.', 'בבוקר ו/או בערב. בכל פעם מודדים שלוש מדידות ברצף, עם הפסקה של 2 דקות ביניהן.')::jsonb,
  deep_en = replace(deep_en::text, 'in the morning. Each time, take three readings in a row with 2 to 3 minutes between them.', 'in the morning and/or evening. Each time, take three readings in a row with 2 minutes between them.')::jsonb
where id = 'e568b083-9b85-4737-b6c3-7c04a1fea117';
