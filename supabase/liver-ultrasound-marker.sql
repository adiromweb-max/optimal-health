-- Liver ultrasound (upper abdomen) as a categorical marker.
-- NOT run against production. Review, then run once in the Supabase SQL editor.
--
-- No schema change: the result is stored in the existing results table as a grade number,
-- value = 0 normal liver, 1 fatty liver mild, 2 moderate, 3 severe.
-- The app shows the label instead of the number and colors it by status
-- (0 optimal, 1 attention, 2-3 out of range).
--
-- The app already works without this row (it adds the marker definition on the client side).
-- The row is still recommended so the server side knows the marker too:
-- the assistant and the upload parser read the markers table, and if results.marker_code
-- has a foreign key to markers.code, saving a result needs this row.
-- English texts live in the app (MARKERS_EN), like every other marker.

insert into markers (code, name_he, category, unit, opt_max, std_max, higher_better, avail,
  explanation, why_important, how_improve, when_doctor, active, sort)
select 'liver_us', 'אולטרסאונד בטן עליונה (כבד)', 'כבד', '', 0, 1, false, 'basket',
  'בדיקת אולטרסאונד של הבטן העליונה מראה את מרקם הכבד. כבד שומני נראה בהיר מהרגיל, והבודק מדרג אותו: קלה, בינונית או קשה.',
  'כבד שומני הוא מהממצאים הנפוצים בבדיקה הזו, ולרוב אין לו תסמינים. הוא קשור לתנגודת אינסולין ולסיכון לבבי, ובלי טיפול הוא עלול להתקדם לדלקת ולצלקות בכבד.',
  'בדרגה קלה המצב הפיך: ירידה של 5-10% במשקל, פחות סוכר, משקאות ממותקים ואלכוהול, ופעילות גופנית סדירה מפחיתים את השומן בכבד.',
  'דרגה בינונית או קשה, או כבד שומני לצד אנזימי כבד גבוהים? שווה לשאול את הרופא על הערכת צלקות בכבד: חישוב FIB-4 מבדיקות דם שגרתיות, ולפי הצורך אלסטוגרפיה (פיברוסקן).',
  true, (select coalesce(max(sort), 0) + 1 from markers)
where not exists (select 1 from markers where code = 'liver_us');

-- Optional, only if saving a manual result fails with "null value in column upload_id":
-- manual results (like this ultrasound) have no upload behind them.
-- alter table results alter column upload_id drop not null;
