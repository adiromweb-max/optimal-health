#!/usr/bin/env python3
"""Optimal Kids v3: Body Land page. Writes /kids/index.html (HE) and /en/kids/index.html (EN).
Shared assets: /kids/kids.css, /kids/kids.js, /kids/game.js, /kids/assets/*, /img-opti/hd/*."""
import json, html, sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/op-kids"
WA_LINK = "https://chat.whatsapp.com/LM3Ks2UarO40JZR4o8A4BL"   # parents' updates group (announcement-only)
DAN_ON = False        # TODO(Dan): True only after Dr. Dan approves appearing on the kids page. False = nothing about Dan renders.
RAFFLE_TERMS = False  # TODO(Adi): True once /kids/raffle-terms.html exists (the link would 404 until then)
e = html.escape
K, I = "/kids/", "/img-opti/hd/"

# x,y = where the friend stands on the map (percent of the map); stage = game stage index
PLACES = [
  dict(x=81, y=80, img="opti-wave", icon="play", stage=None),
  dict(x=14.5, y=37, img="friend-heart", stage=0, riddle=True),
  dict(x=23, y=75, img="friend-sugar", stage=None),
  dict(x=40.5, y=26, img="friend-liver", stage=1),
  dict(x=66, y=38, img="friend-kidneys", stage=2),
  dict(x=29, y=53, img="friend-sun", stage=3),
  dict(x=54.5, y=51, img="friend-flame", stage=None),
  dict(x=47.5, y=81, img="opti-meditate", stage=None),
]
# cinema video ids per language (keep in sync with kids/game.js, which runs the player and the game gate)
HE_SHORTS = ["Xiv6ebeGrrw", "yPoo4l8aBL4", "HG2XufhfLsA", "jsji1eLrfEU", "7XqAdTj5Ksg", "W5k9e_ky-bo"]  # Hebrew Opti shorts
EN_SHORTS = []  # TODO(Adi): English Opti shorts (id, title) once uploaded to @optimal_health_il
EN_LONG = [("6iQ7ItV2Vd8", "Your Cholesterol Is Hiding Something: ApoB Explained"),
           ("BjJgIv3ooI4", "The Most Dangerous Word in Your Medical File")]  # long videos on @optimal_health_il (checked 2026-12-28)
VIDEOS = {"he": [(v, None) for v in HE_SHORTS], "en": EN_SHORTS + EN_LONG}
LONG_IDS = {v for v, _ in EN_LONG}  # watched to the end = 3 stars (shorts = 1)
# "Opti's podcast" shelf is built in the browser from /podcast/episodes.json (kids/podcast.js), played by our own <audio> player.
# Only listening on this page counts for stars (Spotify can't be tracked).
STICKERS = ["opti-wave", "friend-heart", "friend-sugar", "friend-liver", "friend-kidneys", "friend-sun", "friend-flame", "opti-meditate"]

T = {
"he": dict(lang="he", dir="rtl", title="ארץ הגוף של אופטי | משחק, חידות ופרקים לילדים",
  desc="מפה צבעונית של ארץ הגוף: הלב ברכבת הרים, הכבד במפעל בועות והכליות בפארק מים. משחק חיתוך, חידות, אלבום מדבקות ופרקים קצרים. חינם, מגיל 6 ומעלה.",
  canon="https://optimal.a-webm.com/kids/", alt="/en/kids/", alt_label="English", home="/",
  nav=[("#map","המפה"),("#cinema","קולנוע"),("#game","משחק"),("#album","מדבקות"),("#parents","להורים")],
  h1a="ברוכים הבאים ל", h1b="ארץ הגוף!", sub="פה הלב רוכב ברכבת הרים, הכבד מנקה עם בועות והכליות מחזיקות פארק מים. לחצו על מקום במפה ותצאו לדרך.",
  chip_stars="הכוכבים שלי", chip_watch="לקולנוע", chip_game="למשחק", maphint="גוררים את המפה לצדדים",
  greet=dict(morning="בוקר טוב! שתיתם כבר מים? הכליות אומרות תודה.", noon="צהריים טובים! הלב שלי מוכן לסיבוב.", evening="ערב טוב! עוד סיבוב אחד במשחק?", night="ששש... המוח הולך לישון. עוד חידה קטנה ולמיטה?"),
  places=[
    ("תחנת הכדור הפורח","פרק 0: יוצאים לדרך","כאן הכל מתחיל. אופטי מנפח את הבלון וממריא פנימה, לתוך הגוף.","מוכנים? ממריאים!"),
    ("לונה פארק הלב","פרק 1: הלב","הלב הכי אוהב לקפוץ, לרוץ ולצעוק יששש בירידה.","לבבי שומר לנו מקום ברכבת!"),
    ("בית השעון של הלבלב","פרק 2: הלבלב והסוכר","פה אוכלים בזמן, ולכן אף אחד לא נהיה רעב כמו דוב.","מריחים? ארוחת צהריים!"),
    ("מפעל הבועות של הכבד","פרק 3: הכבד","הכבד מנקה הכל עם בועות. מים עוזרים לו לעבוד מהר.","בועות! הרבה בועות!"),
    ("פארק המים של הכליות","פרק 4: הכליות","שתי כליות, שתי בריכות ומגלשה אחת ענקית.","מי קופץ ראשון למגלשה?"),
    ("גבעת השמש","פרק 5: השמש וויטמין D","קצת אור בחוץ, והעצמות אומרות תודה.","איזה יום שמשי!"),
    ("תחנת מכבי האש","פרק 6: מכבי האש של הגוף","קיבלת מכה קטנה? הצוות פה כבר רץ לתקן.","ווי-וו! הצוות בדרך!"),
    ("מגדל החלומות","פרק 7: המוח והשינה","המוח נטען בלילה כמו טלפון. בלי שינה, אין סוללה.","פיהוק... לילה טוב, מוח."),
  ],
  t=dict(toRiddle="לחידה של הלב", toGame="למשחק", soon="הפרק עולה בקרוב", ridOk="נכון! הלב פועם מהר יותר כדי לשלוח לגוף עוד כוח. כוכב בשבילך!",
    ridNo="כמעט! רמז: שימו יד על החזה אחרי ריצה.", newSticker="מדבקה חדשה!", allStickers="כל המדבקות! סוכן גוף אמיתי!"),
  stickers=["אופטי","לבבי","הלבלב","כבדי","כליותי","שמשי","להבי הכבאי","אופטי החולם"],
  rid_label="חידה של הלב", rid_h="תחנה 3: חידה עם כוכב", rid_q="כשרצים מהר, מה הלב עושה?",
  rid_opts=[("פועם לאט יותר",False),("פועם מהר יותר",True),("הולך לישון",False)],
  game_h="אופטי תופס", game_lead="מחליקים את האצבע וחותכים אוכל טוב. ממתקים? לא נוגעים! יש 3 לבבות. כמה תצליחו?",
  board_h="השבוע", board_sub="הדמויות של אופטי משחקות גם. תעקפו אותן! מתאפס כל יום ראשון.", how_h="איך משחקים?",
  how=[("apple","חותכים פירות וירקות"),("soda","ממתקים ושתייה מתוקה: לא חותכים"),("goldcarrot","גזר זהב = פי 2 נקודות"),("stetho","סטטוסקופ = הזמן מאט")],
  album_h="האלבום שלי", album_lead="כל כוכב פותח מדבקה. 8 מדבקות = תעודת סוכן גוף!", locked="נעול", reveal_btn="איזה יופי!",
  sheet_h="דף צביעה לכל פרק", sheet_lead="לצבוע, לפתור מבוך ולבצע משימה אחת קטנה. מדפיסים, צובעים, תולים על המקרר.",
  sheet_rows=[("friend-heart","צביעה","לצבוע את לבבי"),("opti-magnify","מבוך","לעזור לאופטי להגיע ללב"),("friend-sun","משימת היום","20 קפיצות ויד על החזה")], sheet_btn="הדף הראשון יעלה עם פרק 0",
  par_kicker="להורים", par_h="שקט, ברור, ובלי הפתעות", par_lead="הסדרה חינמית ומתאימה מגיל 6 ומעלה, לכל המשפחה. כאן כל מה שחשוב לדעת: איך מקבלים פרקים, מה נשמר ומי עומד מאחורי התוכן.",
  wa_h="קבוצת ווטסאפ להורים", wa_items=["קבוצת עדכונים בלבד: רק אנחנו כותבים","הפרק החדש והאתגר השבועי","לא יותר משתי הודעות בשבוע"], wa_btn="הצטרפו לקבוצת העדכונים להורים", wa_note="קבוצת הודעות בלבד, עם הפרק החדש והאתגר השבועי.",
  su_h="עדכונים במייל", su_lead="פעם בשבוע: פרק חדש ודף פעילות. אפשר להפסיק בלחיצה.", su_email="המייל של ההורה", su_name="שם פרטי של ההורה (לא חובה)",
  su_nick="כינוי לילד בטבלה (לא חובה)", su_nick_hint="רק כינוי בדוי, לא שם אמיתי. רעיונות:", su_sugg=["כוכב הכליות","סופר לב","גל המים","אלוף הכבד","קפטן שמש"],
  su_consent="אני ההורה, בן או בת 18 ומעלה, ומסכים/ה לקבל מאופטימל מיילים על הסדרה. אפשר להסיר את עצמי בכל עת.",
  su_child="על הילד לא נשמר כאן דבר מלבד הכינוי, אם בחרתם: לא גיל, לא תמונה, לא עיר ולא שם משפחה.", su_priv="למדיניות הפרטיות", su_btn="נרשמים לעדכונים",
  su=dict(sending="שולחים...", ok="נרשמתם! תודה.", okNick="נרשמתם! הכינוי {n} יופיע בטבלה אחרי הסיבוב הבא במכשיר הזה.", email="נראה שכתובת המייל לא תקינה.",
    consent="כדי להירשם צריך לסמן את תיבת ההסכמה.", nick="הכינוי לא מתאים. בחרו כינוי בדוי, 2 עד 16 אותיות או מספרים.", taken="הכינוי הזה כבר תפוס. נסו אחר.",
    many="אפשר עד 5 כינויים לכל מייל.", busy="יש עומס כרגע. נסו שוב בעוד כמה דקות.", net="משהו לא עבד. נסו שוב בעוד רגע."),
  dan_h="התוכן נבנה בליווי קליני של ד\"ר דן קרת", dan_p="כל פרק, חידה ודף פעילות עוברים את ד\"ר דן קרת לפני שהם עולים. אופטי הוא הדמות של אופטימל, אפליקציה שעוזרת למבוגרים לעקוב אחרי בדיקות הדם לאורך שנים.",
  dan_cap="ד\"ר דן קרת · ליווי קליני של אופטימל", dan_link="להכיר את אופטימל",
  opti_h="מי זה אופטי?", opti_p="אופטי הוא הדמות של אופטימל, אפליקציה שעוזרת למבוגרים לעקוב אחרי בדיקות הדם לאורך שנים.",
  faq_med_nodan="הפרקים מלמדים מה הגוף עושה ומה עוזר לו, בשפה של ילדים. אין בהם מחלות, תרופות או אבחנות.",
  code_chip="הקוד שלי", have_code="יש לי קוד", pod_h="הפודקאסט של אופטי", pod_soon="הפרק הראשון בקרוב",
  pod=dict(soon="הפרק הראשון בקרוב", soonSub="בינתיים אפשר לצפות בפרקים בקולנוע", spotify="האזינו בספוטיפיי", youtube="צפו ביוטיוב", play="נגן", pause="השהה",
    back="15 שניות אחורה", fwd="15 שניות קדימה", speed="מהירות", seek="מיקום בפרק", artist="אופטי", min="דק'", done="הקשבת עד הסוף", list="כל הפרקים", resume="ממשיכים מאיפה שעצרתם"),
  raf_h="הגרלה בסוף העונה", raf_p="ילד שאסף את כל 8 המדבקות? ההורה שולח צילום של התעודה ונכנס להגרלה. ההרשמה של ההורה בלבד.", raf_tbd="הפרסים ייקבעו ויפורסמו כאן בקרוב", raf_link="לתקנון ההגרלה", terms="/kids/raffle-terms.html",
  faq=[("לאיזה גיל זה מתאים?","מגיל 6 ומעלה, וזה נבנה כדי שכל המשפחה תצפה ותשחק יחד."),("כמה זה עולה?","כלום. הפרקים, החידות, המשחק ודפי הפעילות חינמיים."),
       ("האם יש בזה מידע רפואי?","הפרקים מלמדים מה הגוף עושה ומה עוזר לו, בשפה של ילדים. אין בהם מחלות, תרופות או אבחנות, וכל תוכן בנושא בריאות עובר את ד\"ר דן קרת."),
       ("איך עובדת הטבלה במשחק?","אחרי סיבוב הילד כותב שם פרטי ולכל היותר אות של שם המשפחה (למשל \"נבו א.\"), או בוחר כינוי מצחיק. מוצגים רק השם והניקוד, והטבלה מתאפסת כל שבוע. לצד השחקנים מופיעות דמויות של אופטי, מסומנות כ\"דמות\"."),
       ("כמה זמן מסך?","עד 8 סיבובים ביום, ואז אופטי אומר \"נתראה מחר\". בלי פרסומות ובלי קניות."),
       ("איזה מידע אתם שומרים?","שם פרטי או כינוי, וניקוד שבועי. הורה שנרשם מוסר מייל, ואפשר לבקש מחיקה בכל עת. אין שם משפחה מלא, גיל, תמונה או עיר, ואין צ'אט בין ילדים.")],
  privacy_h="פרטיות", privacy="החידות והמשחק עובדים בלי הרשמה, והכוכבים נשמרים בדפדפן. בטבלה מוצגים שם פרטי (עם אות של שם המשפחה לכל היותר) או כינוי, וניקוד. הטבלה מתאפסת כל שבוע.", privacy_link="למדיניות הפרטיות המלאה", privacy_href="/privacy.html#kids",
  foot="© אופטימל מבית A-WEB 2026 · המידע כללי ולימודי ואינו ייעוץ רפואי.", foot_links=[("/terms.html","תקנון"),("/privacy.html","פרטיות"),("/accessibility.html","נגישות")],
  cin_k="תחנה 1", cin_h="הקולנוע של אופטי", cin_p="סרטונים קצרים מתוך הגוף. בוחרים כרטיס, לוחצים צפו, ונהנים.", cin_perk="כל סרטון שרואים עד הסוף = לב בונוס במשחק",
  cin_full="פרקים מלאים: בקרוב, ממש פה על המסך", cin_watch="סרטון", cin_seen="נצפה",
  arc_k="תחנה 2", shop_k="תחנה 4", say_cinema="ברוכים הבאים לקולנוע! מה רואים היום?", say_game="דוכן המשחקים! מי עוקף את לבבי?", say_riddle="חידה של הלב. אני יודע את התשובה, ששש...",
  say_album="חנות המדבקות! כל כוכב פותח מדבקה.", say_parents="פינה שקטה להורים. אני מחכה בצד.",
  sound="צליל", skip="דלג לתוכן"),
"en": dict(lang="en", dir="ltr", title="Opti's Body Land | Game, riddles and episodes for kids",
  desc="A colorful map of Body Land: the heart rides a roller coaster, the liver runs a bubble factory and the kidneys have a water park. Slicing game, riddles, sticker album and short episodes. Free, ages 6 and up.",
  canon="https://optimal.a-webm.com/en/kids/", alt="/kids/", alt_label="עברית", home="/en/",
  nav=[("#map","Map"),("#cinema","Cinema"),("#game","Game"),("#album","Stickers"),("#parents","Parents")],
  h1a="Welcome to ", h1b="Body Land!", sub="Here the heart rides a roller coaster, the liver cleans with bubbles and the kidneys run a water park. Tap a place on the map and off you go.",
  chip_stars="My stars", chip_watch="Cinema", chip_game="Play", maphint="Drag the map sideways",
  greet=dict(morning="Good morning! Had some water yet? Your kidneys say thanks.", noon="Hi there! My heart is ready for a ride.", evening="Good evening! One more round of the game?", night="Shhh... the brain is going to sleep. One tiny riddle, then bed?"),
  places=[
    ("Balloon Station","Episode 0: Let's go","This is where it all starts. Opti fills the balloon and floats inside the body.","Ready? Up we go!"),
    ("Heart Fun Park","Episode 1: The Heart","The heart loves jumping, running and yelling wheee on the way down.","Hearty saved us a seat!"),
    ("Pancreas Clock House","Episode 2: Pancreas and Sugar","Here we eat on time, so nobody gets hungry like a bear.","Smell that? Lunchtime!"),
    ("Liver Bubble Factory","Episode 3: The Liver","The liver cleans everything with bubbles. Water helps it work fast.","Bubbles! So many bubbles!"),
    ("Kidney Water Park","Episode 4: The Kidneys","Two kidneys, two pools and one giant slide.","Who's first on the slide?"),
    ("Sunny Hill","Episode 5: Sun and Vitamin D","A little light outside, and your bones say thanks.","What a sunny day!"),
    ("Fire Station","Episode 6: The Body's Firefighters","Got a small bump? The crew here is already on the way to fix it.","Nee-naw! Crew on the way!"),
    ("Dream Tower","Episode 7: Brain and Sleep","The brain recharges at night like a phone. No sleep, no battery.","Yawn... good night, brain."),
  ],
  t=dict(toRiddle="Heart riddle", toGame="Play", soon="Episode coming soon", ridOk="Right! Your heart beats faster to send more power to your body. A star for you!",
    ridNo="Almost! Hint: put your hand on your chest after a run.", newSticker="New sticker!", allStickers="Every sticker! A real Body Agent!"),
  stickers=["Opti","Hearty","Pancreas Pal","Livey","Kidney Twins","Sunny","Blaze the firefighter","Dreamy Opti"],
  rid_label="Heart riddle", rid_h="Stop 3: a riddle with a star", rid_q="When you run fast, what does your heart do?",
  rid_opts=[("Beats slower",False),("Beats faster",True),("Goes to sleep",False)],
  game_h="Opti Catch", game_lead="Swipe to slice good food. Sweets? Don't touch! You have 3 hearts. How far can you go?",
  board_h="This week", board_sub="Opti's characters play too. Pass them! Resets every Sunday.", how_h="How to play",
  how=[("apple","Slice fruit and veggies"),("soda","Sweets and sugary drinks: don't slice"),("goldcarrot","Golden carrot = double points"),("stetho","Stethoscope = slow motion")],
  album_h="My sticker album", album_lead="Every star unlocks a sticker. 8 stickers = a Body Agent certificate!", locked="Locked", reveal_btn="Awesome!",
  sheet_h="A coloring page for every episode", sheet_lead="Color, solve a maze and do one small mission. Print, color, hang it on the fridge.",
  sheet_rows=[("friend-heart","Coloring","Color Hearty"),("opti-magnify","Maze","Help Opti reach the heart"),("friend-sun","Today's mission","20 jumps, then feel your heartbeat")], sheet_btn="The first page arrives with Episode 0",
  par_kicker="For parents", par_h="Calm, clear, no surprises", par_lead="The series is free and made for ages 6 and up, for the whole family. Here is what matters: how episodes arrive, what we keep and who is behind the content.",
  wa_h="WhatsApp group for parents", wa_items=["Announcement-only: only we post","The new episode and the weekly challenge","No more than two messages a week"], wa_btn="Join the parents' updates group", wa_note="Announcement-only, with the new episode and the weekly challenge.",
  su_h="Email updates", su_lead="Once a week: the new episode and activity sheet. Unsubscribe anytime.", su_email="Parent's email", su_name="Parent's first name (optional)",
  su_nick="Your child's nickname for the board (optional)", su_nick_hint="A made-up nickname only, not a real name. Ideas:", su_sugg=["KidneyStar","SuperHeart","WaterWave","LiverChamp","CaptainSun"],
  su_consent="I am the parent, 18 or older, and I agree to receive emails from Optimal about the series. I can unsubscribe anytime.",
  su_child="Nothing about your child is kept here except the nickname, if you chose one: no age, no photo, no city and no last name.", su_priv="Privacy policy", su_btn="Sign up for updates",
  su=dict(sending="Sending...", ok="You're signed up! Thank you.", okNick="You're signed up! The nickname {n} will show on the board after the next round on this device.", email="That email address doesn't look right.",
    consent="Please tick the consent box to sign up.", nick="That nickname doesn't work. Pick a made-up one, 2 to 16 letters or numbers.", taken="That nickname is taken. Try another.",
    many="Up to 5 nicknames per email.", busy="It's busy right now. Please try again in a few minutes.", net="Something went wrong. Please try again in a moment."),
  dan_h="Made with clinical guidance from Dr. Dan Keret", dan_p="Every episode, riddle and activity sheet is reviewed by Dr. Dan Keret before it goes out. Opti is the character behind Optimal, an app that helps adults track their blood tests over the years.",
  dan_cap="Dr. Dan Keret · Optimal's clinical guidance", dan_link="Meet Optimal",
  opti_h="Who is Opti?", opti_p="Opti is the character behind Optimal, an app that helps adults track their blood tests over the years.",
  faq_med_nodan="The episodes teach what the body does and what helps it, in kids' language. No diseases, medicines or diagnoses.",
  code_chip="My code", have_code="I have a code", pod_h="Opti's Podcast", pod_soon="The first episode is coming soon",
  pod=dict(soon="The first episode is coming soon", soonSub="Meanwhile, the cinema has episodes to watch", spotify="Listen on Spotify", youtube="Watch on YouTube", play="Play", pause="Pause",
    back="Back 15 seconds", fwd="Forward 15 seconds", speed="Speed", seek="Position in the episode", artist="Opti", min="min", done="Listened to the end", list="All episodes", resume="Picking up where you left off"),
  raf_h="End-of-season raffle", raf_p="Collected all 8 stickers? A parent sends a photo of the certificate and enters the raffle. Only the parent signs up.", raf_tbd="Prizes will be announced here soon", raf_link="Raffle terms", terms="/en/kids/raffle-terms.html",
  faq=[("What age is it for?","Ages 6 and up, and it's made for the whole family to watch and play together."),("How much does it cost?","Nothing. Episodes, riddles, the game and activity sheets are free."),
       ("Is there medical information in it?","The episodes teach what the body does and what helps it, in kids' language. No diseases, medicines or diagnoses, and all health content is reviewed by Dr. Dan Keret."),
       ("How does the game board work?","After a round, kids type a first name and at most a last-name initial (like \"Noa B.\"), or pick a funny nickname. Only the name and score show, and the board resets every week. Opti's characters appear too, marked as \"character\"."),
       ("How much screen time?","Up to 8 rounds a day, then Opti says \"see you tomorrow\". No ads and no purchases."),
       ("What do you keep?","A first name or nickname and a weekly score. A parent who signs up gives an email and can ask for deletion anytime. No full last name, age, photo or city, and no chat between kids.")],
  privacy_h="Privacy", privacy="Riddles and the game work without signing up, and stars are saved in your browser. The board shows a first name (with at most a last-name initial) or a nickname, and a score. It resets every week.", privacy_link="Full privacy policy", privacy_href="/en/privacy.html#kids",
  foot="© Optimal by A-WEB 2026 · General and educational, not medical advice.", foot_links=[("/en/terms.html","Terms"),("/en/privacy.html","Privacy"),("/en/accessibility.html","Accessibility")],
  cin_k="Stop 1", cin_h="Opti's Cinema", cin_p="Full episodes from Optimal. Pick a ticket, tap watch, enjoy.", cin_perk="Watch an episode to the end = a bonus heart in the game and a star",
  cin_full="Short clips: coming soon, right here", cin_watch="Episode", cin_seen="Watched",
  arc_k="Stop 2", shop_k="Stop 4", say_cinema="Welcome to the cinema! What are we watching?", say_game="The game booth! Who can pass Hearty?", say_riddle="A heart riddle. I know the answer, shhh...",
  say_album="The sticker shop! Every star unlocks a sticker.", say_parents="A quiet corner for parents. I'll wait over here.",
  sound="Sound", skip="Skip to content"),
}

def page(L):
    t = dict(T[L]); he = L == "he"
    if not DAN_ON: t["faq"] = [(q, t["faq_med_nodan"]) if i == 2 else (q, a) for i, (q, a) in enumerate(t["faq"])]
    data = dict(greet=t["greet"], t=t["t"], su=t["su"], pod=t["pod"],
                places=[dict(x=p["x"], y=p["y"], img=p["img"], stage=p.get("stage"), riddle=p.get("riddle", False), name=n, ep=ep, line=line, hi=hi)
                        for p, (n, ep, line, hi) in zip(PLACES, t["places"])],
                stickers=[dict(img=i, name=n) for i, n in zip(STICKERS, t["stickers"])])
    nav = "".join(f'<a href="{h}">{e(x)}</a>' for h, x in t["nav"])
    places = ""
    for i, (p, (n, ep, line, hi)) in enumerate(zip(PLACES, t["places"])):
        src = f'{K}assets/icons/{p["icon"]}.webp' if p.get("icon") else f'{I}{p["img"]}.webp'
        places += (f'<button type="button" class="place" data-i="{i}" style="left:{p["x"]}%;top:{p["y"]}%" aria-label="{e(n)}: {e(ep)}">'
                   f'<span class="ring" aria-hidden="true"></span><img class="fr" src="{src}" alt="" draggable="false"><span class="tag">{e(n)}</span></button>')
    opts = "".join(f'<button type="button" class="opt" data-ok="{1 if ok else 0}">{e(o)}</button>' for o, ok in t["rid_opts"])
    how = "".join(f'<li><img src="{K}assets/food/{im}.webp" alt="">{e(x)}</li>' for im, x in t["how"])
    tickets = "".join(f'<button type="button" class="ticket" role="listitem" data-v="{v}"' + (' data-long="1"' if v in LONG_IDS else '') + f' aria-label="{e(t["cin_watch"])} {i+1}' + (f': {e(vt)}" title="{e(vt)}' if vt else '') + f'"><img src="https://i.ytimg.com/vi/{v}/hqdefault.jpg" alt="" loading="lazy"><span class="tk-n">{i+1}</span><span class="tk-seen">{e(t["cin_seen"])}</span></button>' for i, (v, vt) in enumerate(VIDEOS[L]))
    pod_html = (f'<div class="pod-shelf" id="podShelf" data-pod-shelf><h3>{e(t["pod_h"])}</h3>'
                f'<div class="pod-soon-card"><img src="{I}opti-meditate.webp" alt="" loading="lazy"><div><b>{e(t["pod"]["soon"])}</b><span>{e(t["pod"]["soonSub"])}</span></div></div></div>')
    if DAN_ON:
        dan_html = f'<div class="dan"><img src="{I}dr-dan.jpg" alt="{e(t["dan_cap"])}" width="92" height="92" loading="lazy"><div><b>{e(t["dan_h"])}</b><p>{e(t["dan_p"])}</p><small>{e(t["dan_cap"])}</small></div><a href="{t["home"]}">{e(t["dan_link"])}</a></div>'
    else:
        dan_html = f'<div class="dan opti-about"><img src="{I}opti-cheer.webp" alt="" width="92" height="92" loading="lazy"><div><b>{e(t["opti_h"])}</b><p>{e(t["opti_p"])}</p></div><a href="{t["home"]}">{e(t["dan_link"])}</a></div>'
    raf_link = f'<p><a href="{t["terms"]}">{e(t["raf_link"])}</a></p>' if RAFFLE_TERMS else ''
    slot = lambda im, n: f'<div class="slot"><div class="st"><img class="s" src="{I}{im}.webp" alt="" loading="lazy"><img class="lk" src="{K}assets/icons/lock.webp" alt=""></div><b>{e(n)}</b></div>'
    pairs = list(zip(STICKERS, t["stickers"])); slots_a = "".join(slot(a, b) for a, b in pairs[:4]); slots_b = "".join(slot(a, b) for a, b in pairs[4:])
    slots = "".join(f'<div class="slot"><div class="st"><img class="s" src="{I}{im}.webp" alt="" loading="lazy"><img class="lk" src="{K}assets/icons/lock.webp" alt=""></div><b>{e(n)}</b></div>' for im, n in zip(STICKERS, t["stickers"]))
    rows = "".join(f'<div class="row"><img src="{I}{im}.webp" alt="" loading="lazy"><div><b>{e(b)}</b><span>{e(s)}</span></div></div>' for im, b, s in t["sheet_rows"])
    wa_items = "".join(f'<li>{e(x)}</li>' for x in t["wa_items"])
    sugg = "".join(f'<button type="button" class="sugg">{e(x)}</button>' for x in t["su_sugg"])
    faq = "".join(f'<details><summary>{e(q)}</summary><div class="a">{e(a)}</div></details>' for q, a in t["faq"])
    faq_ld = json.dumps({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in t["faq"]]}, ensure_ascii=False)
    foot = " · ".join(f'<a href="{h}">{e(x)}</a>' for h, x in t["foot_links"])
    snd = f'<button type="button" class="iconbtn" data-snd aria-pressed="false" aria-label="{e(t["sound"])}"><img src="{K}assets/icons/snd-off.webp" alt=""></button>'
    return f"""<!doctype html>
<html lang="{t['lang']}" dir="{t['dir']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>{e(t['title'])}</title>
<meta name="description" content="{e(t['desc'])}">
<link rel="canonical" href="{t['canon']}">
<link rel="alternate" hreflang="he" href="https://optimal.a-webm.com/kids/">
<link rel="alternate" hreflang="en" href="https://optimal.a-webm.com/en/kids/">
<meta property="og:type" content="website"><meta property="og:title" content="{e(t['title'])}"><meta property="og:description" content="{e(t['desc'])}">
<meta property="og:url" content="{t['canon']}"><meta property="og:image" content="https://optimal.a-webm.com/kids/assets/map/map-1200.webp">
<meta name="theme-color" content="#BDEBFF">
<link rel="icon" href="/icons/apple-touch-icon.png">
<script src="/consent.js"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-X2NYQF1KZH"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-X2NYQF1KZH');</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Rubik:wght@400;500;700&display=swap">
<link rel="preload" as="image" href="{K}assets/map/map-2400.webp" imagesrcset="{K}assets/map/map-1200.webp 1200w, {K}assets/map/map-2400.webp 2400w, {K}assets/map/map-3840.webp 3840w" imagesizes="(max-width:640px) 160vh, 100vw">
<link rel="stylesheet" href="{K}kids.css">
<link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.1.1/src/fill/style.css">
<script type="application/ld+json">{faq_ld}</script>
</head>
<body>
<a class="skip" href="#main">{e(t['skip'])}</a>
<header class="bar"><div class="wrap">
  <a class="logo" href="#map"><img src="{I}opti-cheer.webp" alt="">{'אופטימל' if he else 'Optimal'}</a>
  <nav aria-label="{'ניווט' if he else 'Navigation'}">{nav}</nav>
  <div class="end"><button type="button" class="codechip" data-code hidden aria-label="{e(t['code_chip'])}"><img src="{K}assets/icons/star.webp" alt=""><span>{e(t['code_chip'])}</span></button><a class="parents-link" href="#parents">{e(t['nav'][4][1])}</a>{snd}<a class="langbtn" href="{t['alt']}" hreflang="{'en' if he else 'he'}">{t['alt_label']}</a></div>
</div></header>
<main id="main">
<section class="world" id="map">
  <div class="welcome">
    <h1>{e(t['h1a'])}<span class="pop">{e(t['h1b'])}</span></h1>
    <p>{e(t['sub'])}</p>
    <div class="chips"><a class="chip" href="#album"><img src="{K}assets/icons/star.webp" alt="">{e(t['chip_stars'])}: <b data-stars>0 / 8</b></a>
      <a class="chip" href="#cinema"><img src="{K}assets/icons/play.webp" alt="">{e(t['chip_watch'])}</a><a class="chip" href="#game"><img src="{K}assets/food/apple.webp" alt="">{e(t['chip_game'])}</a></div>
  </div>
  <div class="mapwrap">
    <div class="map">
      <div class="layer" data-depth="8"><img class="base" src="{K}assets/map/map-2400.webp" srcset="{K}assets/map/map-1200.webp 1200w, {K}assets/map/map-2400.webp 2400w, {K}assets/map/map-3840.webp 3840w" sizes="(max-width:640px) 160vh, 100vw" alt="" draggable="false" fetchpriority="high"></div>
      <div class="layer" data-depth="18">{places}
        <div class="opti" id="optiOnMap" style="left:74%;top:73%"><div class="bubble" id="optiBubble" role="status"></div><img src="{I}opti-wave.webp" alt=""></div></div>
    </div>
    <div class="maphint">{e(t['maphint'])}</div>
  </div>
</section>
<div class="card-ov" id="placeOv" hidden><div class="pcard" id="placeCard" role="dialog" aria-modal="true" aria-labelledby="pcH">
  <button type="button" class="x" aria-label="{'סגירה' if he else 'Close'}">×</button><img class="big" src="" alt=""><div class="ep"></div><h3 id="pcH"></h3><p></p><div class="acts"></div></div></div>

<!-- ===== stop 1: Opti's cinema ===== -->
<section class="stop cinema" id="cinema" data-say="{e(t['say_cinema'])}">
  <picture class="scene"><source media="(max-width:700px)" srcset="{K}assets/scenes/cinema-1200.webp"><img src="{K}assets/scenes/cinema-2400.webp" alt="" loading="lazy"></picture>
  <img class="cast c-opti" src="{I}opti-cheer.webp" alt="">
  <div class="stop-in">
    <div class="sign"><span class="sign-k">{e(t['cin_k'])}</span><h2>{e(t['cin_h'])}</h2><p>{e(t['cin_p'])}</p></div>
    <div class="screen-wrap"><div class="screen" id="cinemaPlayer"></div>
      <div class="perk-note"><img src="{I}friend-heart.webp" alt="">{e(t['cin_perk'])}</div></div>
    <div class="tickets" role="list">{tickets}</div>
    <p class="soonline"><img src="{K}assets/icons/play.webp" alt="">{e(t['cin_full'])}</p>
    {pod_html}
  </div>
</section>

<!-- ===== stop 2: the game arcade ===== -->
<section class="stop arcade" id="game" data-say="{e(t['say_game'])}">
  <picture class="scene"><source media="(max-width:700px)" srcset="{K}assets/scenes/arcade-1200.webp"><img src="{K}assets/scenes/arcade-2400.webp" alt="" loading="lazy"></picture>
  <div class="stop-in">
    <div class="sign center"><span class="sign-k">{e(t['arc_k'])}</span><h2>{e(t['game_h'])}</h2><p>{e(t['game_lead'])}</p></div>
    <div class="arcade-row">
      <div class="cabinet"><div class="marquee">{e(t['game_h'])}</div>
        <div class="gbox" id="gameBox"><canvas aria-label="{e(t['game_h'])}" role="img"></canvas><div class="gov" id="gameOv"></div></div>
        <div class="cab-base"><span></span><span></span><span></span></div></div>
      <div class="prizeboard"><div class="pb-head"><img src="{K}assets/icons/trophy.webp" alt=""><div><h3>{e(t['board_h'])}</h3><p>{e(t['board_sub'])}</p></div></div>
        <ol class="lb" data-lb></ol><p class="lbme" data-lbme role="status" aria-live="polite"></p><button type="button" class="kbtn ghost sm havecode" data-havecode hidden>{e(t['have_code'])}</button>
        <ul class="howto">{how}</ul></div>
    </div>
  </div>
  <img class="cast c-heart" src="{I}friend-heart.webp" alt="" loading="lazy">
</section>

<!-- ===== stop 3: heart fun park riddle ===== -->
<section class="stop heartpark" id="riddle" data-say="{e(t['say_riddle'])}">
  <picture class="scene soft"><source media="(max-width:700px)" srcset="{K}assets/scenes/heartpark-800.webp"><img src="{K}assets/scenes/heartpark-1600.webp" alt="" loading="lazy"></picture>
  <div class="stop-in riddle-stage">
    <img class="big-heart" src="{I}friend-heart.webp" alt="" loading="lazy">
    <div class="speech"><span class="sign-k">{e(t['rid_h'])}</span><p class="rq" id="ridq">{e(t['rid_q'])}</p>
      <div class="opts" role="group" aria-labelledby="ridq">{opts}</div><p class="fb" id="fb" role="status" aria-live="polite"></p></div>
  </div>
</section>

<!-- ===== stop 4: the sticker shop ===== -->
<section class="stop shop" id="album" data-say="{e(t['say_album'])}">
  <picture class="scene"><source media="(max-width:700px)" srcset="{K}assets/scenes/shop-1200.webp"><img src="{K}assets/scenes/shop-2400.webp" alt="" loading="lazy"></picture>
  <div class="stop-in">
    <div class="sign"><span class="sign-k">{e(t['shop_k'])}</span><h2>{e(t['album_h'])}</h2><p>{e(t['album_lead'])}</p></div>
    <div class="openbook"><div class="page l">{slots_a}</div><div class="page r">{slots_b}</div></div>
    <div class="progress"><img src="{K}assets/icons/star.webp" alt=""><span data-stars>0 / 8</span><span class="barx"><i></i></span><img src="{K}assets/icons/gift.webp" alt=""></div>
    <div class="printable"><img class="pin" src="{K}assets/icons/star.webp" alt=""><b>{e(t['sheet_h'])}</b><span>{e(t['sheet_lead'])}</span><em>{e(t['sheet_btn'])}</em><img class="pv" src="{I}opti-magnify.webp" alt="" loading="lazy"></div>
  </div>
  <img class="cast c-sugar" src="{I}friend-sugar.webp" alt="" loading="lazy">
</section>

<section class="parents" id="parents" data-say="{e(t['say_parents'])}">
  <picture class="scene calm"><source media="(max-width:700px)" srcset="{K}assets/scenes/parents-1200.webp"><img src="{K}assets/scenes/parents-2400.webp" alt="" loading="lazy"></picture>
  <div class="wrap">
    <div class="kicker">{e(t['par_kicker'])}</div><h2>{e(t['par_h'])}</h2><p class="lead">{e(t['par_lead'])}</p>
    <div class="pgrid">
      <div class="pbox"><h3>{e(t['wa_h'])}</h3><ul>{wa_items}</ul><a class="kbtn wa" href="{WA_LINK}" target="_blank" rel="noopener" data-wa>{e(t['wa_btn'])}</a><p class="wa-note">{e(t['wa_note'])}</p></div>
      <div class="pbox"><h3><img src="{K}assets/icons/mail.webp" alt="">{e(t['su_h'])}</h3><p>{e(t['su_lead'])}</p>
        <form class="suf" id="suForm" novalidate>
          <label>{e(t['su_email'])}<input type="email" name="email" required autocomplete="email" inputmode="email" maxlength="120" dir="ltr"></label>
          <label>{e(t['su_name'])}<input type="text" name="first" autocomplete="given-name" maxlength="40"></label>
          <label>{e(t['su_nick'])}<input type="text" name="nick" maxlength="16" autocomplete="off" spellcheck="false"></label>
          <div class="hintline">{e(t['su_nick_hint'])} {sugg}</div>
          <label class="chk"><input type="checkbox" name="consent" required><span>{e(t['su_consent'])}</span></label>
          <p class="childnote"><img src="{K}assets/icons/shield.webp" alt=""><span>{e(t['su_child'])} <a href="{t['privacy_href']}">{e(t['su_priv'])}</a></span></p>
          <button class="kbtn teal" type="submit" id="suBtn">{e(t['su_btn'])}</button><p class="sumsg" id="suMsg" role="status" aria-live="polite"></p>
        </form></div>
    </div>
    {dan_html}
    <div class="raffle"><img src="{K}assets/icons/gift.webp" alt=""><div><h3>{e(t['raf_h'])}</h3><p>{e(t['raf_p'])}</p><span class="tbd">{e(t['raf_tbd'])}</span>{raf_link}</div></div>
    <div class="faq">{faq}</div>
    <div class="priv"><img src="{K}assets/icons/shield.webp" alt=""><div><b>{e(t['privacy_h'])}</b>{e(t['privacy'])} <a href="{t['privacy_href']}">{e(t['privacy_link'])}</a></div></div>
  </div>
</section>
</main>
<footer><div class="wrap row"><span>{e(t['foot'])}</span><span>{foot}</span></div></footer>
<div class="buddy" id="buddy" aria-hidden="true"><div class="buddy-b"></div><img src="{I}opti-wave.webp" alt=""></div>
<div class="card-ov" id="codeOv" hidden><div class="pcard codecard" role="dialog" aria-modal="true" aria-label="{e(t['code_chip'])}"></div></div>
<div class="reveal" id="reveal" hidden><div class="in" role="dialog" aria-modal="true" aria-labelledby="rvH"><div class="stk"><img src="" alt=""></div><div class="lbl"></div><h3 id="rvH"></h3><button type="button" class="kbtn hi">{e(t['reveal_btn'])}</button></div></div>
<canvas id="confetti" aria-hidden="true"></canvas>
<script type="application/json" id="kidsData">{json.dumps(data, ensure_ascii=False)}</script>
<script src="{K}game.js" defer></script>
<script src="{K}kids.js" defer></script>
<script src="{K}podcast.js" defer></script>
</body>
</html>
"""

for L, path in (("he", "kids/index.html"), ("en", "en/kids/index.html")):
    out = page(L)
    assert "\u2014" not in out and "\u2013" not in out, "dash found"
    p = os.path.join(ROOT, path); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(out); print("wrote", p, len(out))
