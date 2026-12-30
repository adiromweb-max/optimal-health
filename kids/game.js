/* "Opti Catch" v3: a slicing game for /kids/ and /en/kids/.
   Swipe to slice healthy food, leave the junk. 3 lives, endless run with stages, specials, waves,
   missions, fact bonus, rivals board. No ads. Local data only, plus the kids_* RPCs for the weekly table. */
(function () {
  'use strict';
  var HE = (document.documentElement.lang || 'he').indexOf('he') === 0, L = HE ? 'he' : 'en';
  var SB = 'https://uxgdffvovqtntwjywlsk.supabase.co/rest/v1/rpc/';
  var SK = 'sb_publishable_kzXi2Qrr3WZY2_f1b-KkQg_F8z-3WPE';
  var BASE = window.KIDS_BASE || '/kids/', SPRB = window.KIDS_IMG || '/img-opti/hd/';
  var DAILY = 8, MAXSCORE = 2500, MAXLIVES = 5, STEP = 1 / 60, STAGE_LEN = 35, MISSION_STARS_DAY = 2;
  var EP_LINK = window.KIDS_EP_LINK || '#map'; // TODO(Adi): real episode links per stage when episodes go live
  var DAN_RIVAL = false; // TODO(Dan): turn on only after Dan approves appearing as a rival

  /* ---------- words (must match sql/2026-12-28-kids-quick-join.sql) ---------- */
  var WORDS = {
    he: { adj: ['מהיר','אמיץ','קופצני','חכם','מצחיק','ענק','זריז','נוצץ','שמח','סקרן','מעופף','מגניב','רוקד','צוחק','טיל','סופר'],
          noun: ['גזר','ברוקולי','תפוח','אבטיח','מלפפון','אננס','דולפין','פינגווין','נמר','ינשוף','קוף','צב','דוב','תמנון','ארנב','קיווי'] },
    en: { adj: ['Speedy','Brave','Bouncy','Clever','Funny','Giant','Zippy','Sparkly','Happy','Curious','Flying','Cool','Dancing','Giggly','Rocket','Super'],
          noun: ['Carrot','Broccoli','Apple','Melon','Cucumber','Pineapple','Dolphin','Penguin','Tiger','Owl','Monkey','Turtle','Bear','Octopus','Bunny','Kiwi'] }
  };
  function nickOf(a, n) { var w = WORDS[L]; return HE ? w.noun[n] + ' ' + w.adj[a] : w.adj[a] + ' ' + w.noun[n]; }

  /* ---------- rivals: Opti characters, clearly marked as characters ---------- */
  var RIVALS = [
    { he: 'אופטי', en: 'Opti', img: 'opti-cheer', s: 1800 },
    { he: 'לבבי', en: 'Hearty', img: 'friend-heart', s: 1200 },
    { he: 'כבדי', en: 'Livey', img: 'friend-liver', s: 900 },
    { he: 'הלבלב', en: 'Pancreas Pal', img: 'friend-sugar', s: 600 },
    { he: 'כליותי', en: 'Kidney Twins', img: 'friend-kidneys', s: 350 },
    { he: 'שמשי', en: 'Sunny', img: 'friend-sun', s: 200 }
  ];
  if (DAN_RIVAL) RIVALS.splice(1, 0, { he: 'ד"ר דן', en: 'Dr. Dan', img: 'dr-dan', s: 1500, jpg: 1 });

  var TX = HE ? {
    title: 'אופטי תופס', play: 'יאללה, משחקים!', weekly: 'אתגר השבוע', friend: 'אתגר מ', again: 'עוד סיבוב', share: 'לאתגר חבר',
    score: 'נקודות', best: 'השיא שלי', cap: 'כל הכבוד! שיחקת היום 8 סיבובים. נתראה מחר!',
    left: function (n) { return n === 1 ? 'נשאר עוד סיבוב אחד היום' : 'נשארו עוד ' + n + ' סיבובים היום'; },
    over: 'אוי, נגמרו הלבבות!', newbest: 'שיא חדש!',
    how1: 'מחליקים את האצבע וחותכים!', how2: 'אוכל טוב: לחתוך', how3: 'ממתקים: לא לחתוך!', how4: 'פספסתם אוכל טוב? הולך לב.',
    miss: 'פספסת!', dodge: 'התחמקת!', ouch: 'אוי!', boom: 'בום סוכר!', combo: 'קומבו', gold: 'פי 2!', slow: 'הזמן מאט!', life: 'לב נוסף!',
    rain: 'גשם של פירות!', trap: 'זהירות, מלכודת!', boss: 'אבטיח ענק! חתכו כמה פעמים', stage: 'שלב', locked: 'נפתח ב־',
    stars: 'כוכבים', fact: 'שאלת בונוס!', factOk: 'נכון! קיבלת', factNo: 'לא נורא, ממשיכים!', lifeGift: 'לב', goldGift: 'פי 2',
    mission: 'משימה', missionDone: 'משימה הושלמה! כוכב!', missionCap: 'משימה הושלמה!',
    rank: function (r) { return 'המקום שלך בטבלה: ' + r; }, next: function (n, d) { return 'עוד ' + d + ' נקודות ואת/ה עוקפ/ת את ' + n + '!'; },
    passed: function (n) { return 'עקפת את ' + n + '!'; }, top: 'את/ה במקום הראשון!',
    nickAsk: 'הכניסו את הכינוי שלכם לטבלה', reroll: 'הגרלה חדשה', join: 'זה אני!', joined: function (n) { return 'יש! ' + n + ' בטבלה'; },
    joinOff: 'הטבלה הציבורית נפתחת ממש בקרוב. הניקוד נשמר כאן.', nickNote: 'רק כינוי מצחיק, בלי שם אמיתי.',
    watch: function (n) { return 'צפו בפרק של ' + n + ' וקבלו לב בונוס'; }, bonusReady: 'לב בונוס מחכה לסיבוב הבא!',
    teaser: 'השבוע: שלב חדש בפארק המים', close: 'סגירה', you: 'אני', vs: 'נגד', win: 'ניצחת באתגר!', tie: 'תיקו!', lose: 'כמעט! נסו שוב',
    copied: 'הקישור הועתק', shareTxt: 'אתגר אותך באופטי תופס! הניקוד שלי: ', char: 'דמות',
    lbEmpty: 'עוד אין שחקנים השבוע. היו הראשונים!', wow: 'וואו!', yes: 'יש!', nameAsk: 'איך קוראים לך? ככה תופיעו בטבלה', namePh: 'שם פרטי', initPh: 'א.', initLabel: 'האות הראשונה של שם המשפחה (לא חובה)',
    nameNote: 'רק שם פרטי ואות אחת לכל היותר, בלי שם משפחה. הטבלה מתאפסת כל שבוע.', nameBad: 'כותבים רק שם פרטי באותיות, 2 עד 12, ואפשר אות אחת לשם המשפחה.', orNick: 'או בוחרים כינוי מצחיק',
    gateHi: 'רגע לפני שמשחקים! סרטון קצר שלי, ובסופו מקבלים לב נוסף.', perk: 'לב בונוס לסיבוב הזה', playNow: 'שחקו', watchNow: 'צפו', fullEp: 'צפו בפרק מלא וקבלו כוכב', fullEpSoon: 'פרק מלא: בקרוב',
    myCode: 'הקוד שלי', codeIs: 'הקוד שלך:', codeNote: 'שמרו את הקוד כדי להמשיך מכל מכשיר', copy: 'העתקה', copiedCode: 'הועתק!', haveCode: 'יש לי קוד',
    restoreH: 'ממשיכים מאיפה שעצרנו', restoreP: 'כתבו את הקוד שלכם, למשל גזר-7421', codePh: 'גזר-7421', restoreBtn: 'ממשיכים',
    codeBad: 'הקוד לא נמצא. בדקו אותו ונסו שוב.', codeLocked: 'יותר מדי ניסיונות. נסו שוב בעוד שעה.', codeNet: 'משהו לא עבד. נסו שוב בעוד רגע.',
    restored: function (n) { return 'ברוכים השבים, ' + n + '!'; }, parentEmail: 'שחזור דרך מייל ההורה: בקרוב', epDone: function (n) { return 'סיימת את הפרק! +' + n; },
    gateFail: 'הסרטון לא נטען הפעם. אפשר לשחק!', go: 'יוצאים!', skipNow: 'לדלג (בלי הלב)', skipGot: '', skipLeft: function (n) { return 'עוד ' + n + ' שניות ומקבלים לב בונוס! מי שמדלג, מפספס אותו 💔'; }, goldC: 'פי 2', slowC: 'הילוך איטי', howT: 'איך משחקים?', sndOn: 'צליל פועל', sndOff: 'צליל כבוי', start: 'נוגעים כדי להתחיל',
    chipJoin: 'בוא נתחיל! איך קוראים לך?', chipJoinShort: 'איך קוראים לך?', heroJoinSub: 'ככה נכנסים לטבלה ושומרים כוכבים', hi: function (n) { return 'היי ' + n + '!'; },
    heroMeSub: 'הכוכבים, המדבקות והקוד שלי', myProfile: 'הפרופיל שלי', joinH: 'איך קוראים לך?', joinP: 'שם פרטי, ואפשר אות אחת של שם המשפחה. ככה תופיעו בטבלה של השבוע.',
    preJoin: 'כדי להיכנס לטבלה, כתבו את השם שלכם', skip: 'דלג, משחקים בלי שם', haveCodeQ: 'כבר שיחקתם במכשיר אחר?',
    myStars: 'כוכבים', myStickers: 'מדבקות', saveCode: 'שמרו את הקוד! איתו ממשיכים מכל מכשיר', codeWait: 'הקוד בדרך...', otherDevice: 'נכנסתי ממכשיר אחר? הקלד קוד',
    welcomeIn: function (n) { return 'ברוכים הבאים, ' + n + '!'; }, letsPlay: 'יאללה, משחקים!', pickGame: 'בוחרים משחק', goal: function (n) { return 'מגיעים ל־' + n + ' נקודות = כוכב'; },
    saveCodeH: 'שמרו את הקוד שלכם, כדי להמשיך מכל מכשיר אחר', way1: 'צלמו מסך או העתיקו את הקוד', way2: 'בקשו מאמא או אבא להכניס מייל, ונשלח לכם את הקוד', parentHere: 'אמא או אבא לידי', forParent: 'להורה: כתבו את המייל שלכם ונשלח אליו את הקוד. ככה ההתקדמות נשמרת וממשיכים מכל מכשיר.', parentEmailPh: 'המייל של ההורה', parentConsent: 'אני ההורה, ומסכים/ה לקבל מאופטימל מייל עם הקוד ועדכונים על הסדרה. אפשר להסיר את עצמי בכל עת.', sendCode: 'שלחו לי את הקוד', mailSoon: 'נשלח אליכם מייל עם הקוד בקרוב', mailBad: 'המייל לא נראה תקין. בדקו ונסו שוב.', consentNeed: 'ההורה צריך לסמן את התיבה כדי שנשלח מייל.', forgotCode: 'שכחתם את הקוד? הורה מקבל אותו במייל', mailIfKnown: 'אם המייל רשום אצלנו, הקוד בדרך אליו', toParentMail: 'לשלוח את הקוד למייל של אמא או אבא', savedIt: 'שמרתי, אפשר להמשיך', codeLater: 'הקוד תמיד מחכה בפרופיל שלכם, בכפתור עם השם למעלה', goalGot: 'הגעת ליעד! כוכב!', introGo: 'נוגעים כדי להתחיל', stickersAll: 'כל המדבקות! התעודה מחכה לך', cert: 'לתעודה שלי'
  } : {
    title: 'Opti Catch', play: "Let's play!", weekly: "This week's challenge", friend: 'Challenge from ', again: 'Play again', share: 'Challenge a friend',
    score: 'points', best: 'My best', cap: 'Great job! You played 8 rounds today. See you tomorrow!',
    left: function (n) { return n === 1 ? '1 round left today' : n + ' rounds left today'; },
    over: 'Oh no, out of hearts!', newbest: 'New best!',
    how1: 'Swipe your finger to slice!', how2: 'Good food: slice it', how3: 'Sweets: do NOT slice!', how4: 'Miss good food? You lose a heart.',
    miss: 'Missed!', dodge: 'Dodged!', ouch: 'Ouch!', boom: 'Sugar boom!', combo: 'Combo', gold: 'Double!', slow: 'Slow motion!', life: 'Extra heart!',
    rain: 'Fruit rain!', trap: 'Careful, a trap!', boss: 'Giant melon! Slice it many times', stage: 'Stage', locked: 'Opens at ',
    stars: 'stars', fact: 'Bonus question!', factOk: 'Right! You got', factNo: "No worries, let's go on!", lifeGift: 'a heart', goldGift: 'double points',
    mission: 'Mission', missionDone: 'Mission done! A star!', missionCap: 'Mission done!',
    rank: function (r) { return 'Your place on the board: ' + r; }, next: function (n, d) { return d + ' more points to pass ' + n + '!'; },
    passed: function (n) { return 'You passed ' + n + '!'; }, top: "You're number one!",
    nickAsk: 'Put your nickname on the board', reroll: 'Roll again', join: "That's me!", joined: function (n) { return 'Yes! ' + n + ' is on the board'; },
    joinOff: 'The public board opens very soon. Your score is saved here.', nickNote: 'Just a funny nickname, no real names.',
    watch: function (n) { return "Watch " + n + "'s episode for a bonus heart"; }, bonusReady: 'A bonus heart waits for your next round!',
    teaser: 'New this week: the water park stage', close: 'Close', you: 'Me', vs: 'vs', win: 'You won the challenge!', tie: 'A tie!', lose: 'So close! Try again',
    copied: 'Link copied', shareTxt: 'I challenge you to Opti Catch! My score: ', char: 'character',
    lbEmpty: 'No players yet this week. Be the first!', wow: 'Wow!', yes: 'Yes!', nameAsk: "What's your name? That's how you'll show on the board", namePh: 'First name', initPh: 'A.', initLabel: 'Last name initial (optional)',
    nameNote: 'First name and one letter at most, no last name. The board resets every week.', nameBad: 'Just a first name in letters, 2 to 12, plus one optional initial.', orNick: 'Or pick a funny nickname',
    gateHi: "Before we play! Watch a video of mine, and at the end you get an extra heart.", perk: '+1 heart for this round', playNow: 'Play', watchNow: 'Watch', fullEp: 'Watch a full episode, get a star', fullEpSoon: 'Full episode: soon',
    myCode: 'My code', codeIs: 'Your code:', codeNote: 'Save the code to keep playing on any device', copy: 'Copy', copiedCode: 'Copied!', haveCode: 'I have a code',
    restoreH: 'Pick up where you left off', restoreP: 'Type your code, like carrot-7421', codePh: 'carrot-7421', restoreBtn: 'Continue',
    codeBad: "We couldn't find that code. Check it and try again.", codeLocked: 'Too many tries. Try again in an hour.', codeNet: 'Something went wrong. Try again in a moment.',
    restored: function (n) { return 'Welcome back, ' + n + '!'; }, parentEmail: "Restore with a parent's email: soon", epDone: function (n) { return 'You finished the episode! +' + n; },
    gateFail: "The clip didn't load this time. You can play!", go: 'Go!', skipNow: 'Skip (no heart)', skipGot: '', skipLeft: function (n) { return n + ' more seconds to win a bonus heart! Skip now and you miss it 💔'; }, goldC: 'Double', slowC: 'Slow-mo', howT: 'How to play', sndOn: 'Sound on', sndOff: 'Sound off', start: 'Tap to start',
    chipJoin: "Let's start! What's your name?", chipJoinShort: "What's your name?", heroJoinSub: 'Get on the board and keep your stars', hi: function (n) { return 'Hi ' + n + '!'; },
    heroMeSub: 'My stars, stickers and code', myProfile: 'My profile', joinH: "What's your name?", joinP: "First name, plus one letter of your last name if you like. That's how you show on this week's board.",
    preJoin: 'To get on the board, type your name', skip: 'Skip, play without a name', haveCodeQ: 'Played on another device?',
    myStars: 'stars', myStickers: 'stickers', saveCode: 'Save your code! It lets you keep playing on any device', codeWait: 'Your code is on its way...', otherDevice: 'On another device? Type your code',
    welcomeIn: function (n) { return 'Welcome, ' + n + '!'; }, letsPlay: "Let's play!", pickGame: 'Pick a game', goal: function (n) { return 'Reach ' + n + ' points = a star'; },
    saveCodeH: 'Save your code to keep playing on any other device', way1: 'Take a screenshot or copy the code', way2: 'Ask Mom or Dad to type an email, and we will send you the code', parentHere: 'Mom or Dad is here', forParent: 'For the parent: type your email and we will send the code to it. Progress is kept and works on any device.', parentEmailPh: "Parent's email", parentConsent: 'I am the parent and I agree to receive an email from Optimal with the code and updates about the series. I can unsubscribe anytime.', sendCode: 'Send me the code', mailSoon: 'We will send you an email with the code soon', mailBad: "That email doesn't look right. Check it and try again.", consentNeed: 'A parent needs to tick the box so we can send the email.', forgotCode: 'Forgot the code? A parent gets it by email', mailIfKnown: 'If that email is registered with us, the code is on its way', toParentMail: "Send the code to Mom or Dad's email", savedIt: 'Saved it, continue', codeLater: 'Your code is always in your profile, on the name button at the top', goalGot: 'Goal reached! A star!', introGo: 'Tap to start', stickersAll: 'Every sticker! Your certificate is ready', cert: 'My certificate'
  };

  /* ---------- stages ---------- */
  var STAGES = [
    { id: 'heart', he: 'לונה פארק הלב', en: 'Heart Fun Park', friend: 'friend-heart', need: 0, sky: ['#FFD3DA', '#FFF1E0'], good: ['apple', 'strawberry', 'carrot', 'banana', 'water', 'grapes'], bad: ['sugar', 'donut'],
      q: HE ? ['כשרצים מהר, הלב פועם...', 'מהר יותר', 'לאט יותר'] : ['When you run fast, your heart beats...', 'Faster', 'Slower'] },
    { id: 'liver', he: 'מפעל הבועות של הכבד', en: "Liver's Bubble Factory", friend: 'friend-liver', need: 1, sky: ['#FFDDB8', '#FFF6E6'], good: ['broccoli', 'cucumber', 'apple', 'water', 'orange'], bad: ['donut', 'soda', 'soda'],
      q: HE ? ['מה עוזר לכבד לנקות?', 'מים', 'משקה מתוק'] : ['What helps the liver clean up?', 'Water', 'A sweet drink'] },
    { id: 'kidneys', he: 'פארק המים של הכליות', en: "Kidneys' Water Park", friend: 'friend-kidneys', need: 2, sky: ['#BDEFFF', '#E9FBFF'], good: ['water', 'water', 'cucumber', 'melon', 'grapes', 'orange'], bad: ['soda', 'sugar'],
      q: HE ? ['כמה כליות יש לנו?', '2', '5'] : ['How many kidneys do we have?', '2', '5'] },
    { id: 'sun', he: 'גבעת השמש', en: 'Sunny Hill', friend: 'friend-sun', need: 4, sky: ['#FFF0A8', '#FFFBE6'], good: ['orange', 'banana', 'carrot', 'strawberry', 'broccoli'], bad: ['sugar', 'donut', 'soda'],
      q: HE ? ['מה השמש עוזרת לגוף להכין?', 'ויטמין D', 'שוקולד'] : ['What does sunlight help the body make?', 'Vitamin D', 'Chocolate'] }
  ];
  var JUICE = { apple: '#FF5A4E', strawberry: '#FF3D5A', carrot: '#FF9A2E', banana: '#FFE066', water: '#7FD8FF', grapes: '#8E5BD9', broccoli: '#5BBF4A',
    cucumber: '#7CD36B', orange: '#FFA62B', melon: '#FF5470', goldcarrot: '#FFD34D', stetho: '#3EC9B8', heart: '#FF5A6E', sugar: '#FFFFFF', soda: '#B5352E', donut: '#FF8FC0', bomb: '#FF5FA2' };
  var GREENS = { broccoli: 1, cucumber: 1 };
  var MISSIONS = [
    { id: 'greens', n: 10, he: 'חתכו 10 ירוקים ברצף בלי פספוס', en: 'Slice 10 greens in a row, no misses' },
    { id: 'combo', n: 4, he: 'קומבו של 4 בהחלקה אחת', en: 'A combo of 4 in one swipe' },
    { id: 'water', n: 6, he: 'חתכו 6 טיפות מים', en: 'Slice 6 water drops' },
    { id: 'dodge', n: 6, he: 'תנו ל־6 ממתקים ליפול בלי לחתוך', en: 'Let 6 sweets fall without slicing' },
    { id: 'score', n: 500, he: 'הגיעו ל־500 נקודות', en: 'Reach 500 points' }
  ];

  /* ---------- games in the arcade: the slicer is built in, the others come from minigames.js ---------- */
  var CATCH = { id: 'catch', friend: 'opti-cheer', builtin: true, tint: '#FFD3DA',
    name: { he: 'אופטי תופס', en: 'Opti Catch' }, short: { he: 'אופטי תופס', en: 'Opti Catch' }, rule: { he: 'מחליקים וחותכים אוכל טוב. ממתקים? לא נוגעים!', en: 'Swipe to slice good food. Leave the sweets!' } };
  var GAMES = [CATCH].concat(window.KIDS_GAMES || []);
  // each world has its own music and backdrop
  var WORLD_MUSIC = { heart: 'music-carnival', liver: 'music-factory', kidneys: 'music-water', sun: 'music-sunny', bus: 'music-drive', sorter: 'music-factory', filter: 'music-water' };
  function trackFor() { if (!S) return 'music-menu'; var k = S.game ? S.game.id : (S.stages ? S.stages[S.si % S.stages.length].id : 'heart'); return WORLD_MUSIC[k] || 'music-carnival'; }
  function gameById(id) { if (id === 'runner') id = 'bus'; for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return GAMES[i]; return CATCH; }
  function curGame() { return gameById(window.__kidsGame || lsGet('optimal_kids_lastgame', 'catch')); }

  /* ---------- storage ---------- */
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function weekKey() {
    var now = new Date(), il; try { il = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Jerusalem' })); } catch (e) { il = now; }
    il.setDate(il.getDate() - il.getDay()); return il.getFullYear() + '-' + ('0' + (il.getMonth() + 1)).slice(-2) + '-' + ('0' + il.getDate()).slice(-2);
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var G = lsGet('optimal_kids_game', {});
  if (G.day !== today()) { G.day = today(); G.rounds = 0; G.mstars = 0; }
  G.best = G.best || 0; G.mstars = G.mstars || 0;
  function saveG() { lsSet('optimal_kids_game', G); }
  function player() { return lsGet('optimal_kids_player', null); }
  function starCount() { return Object.keys(lsGet('optimal_kids_stars', {})).length; }
  function addStar(key) { var s = lsGet('optimal_kids_stars', {}); if (s[key]) return false; s[key] = 1; lsSet('optimal_kids_stars', s); if (window.kidsPaintStars) window.kidsPaintStars(); return true; }

  /* ---------- audio (off until the player turns it on; remembered) ---------- */
  var AU = { on: !!lsGet('optimal_kids_sound', false), ctx: null, buf: {}, music: null, musicName: '', gain: null };
  var SFX = ['slice', 'splat', 'combo', 'power', 'hurt', 'over', 'best', 'star', 'pop'];
  function auInit() {
    if (AU.ctx) return; try { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    AU.gain = AU.ctx.createGain(); AU.gain.gain.value = .45; AU.gain.connect(AU.ctx.destination);
    SFX.concat(['music-menu']).forEach(loadTrack);
    if (AU.want) loadTrack(AU.want);
  }
  // tracks load on demand: only the music of the world the kid is playing is fetched
  var AULOAD = {};
  function loadTrack(n) {
    if (!AU.ctx || !n || AU.buf[n] || AULOAD[n]) return; AULOAD[n] = 1;
    fetch(BASE + 'assets/audio/' + n + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (res, rej) { AU.ctx.decodeAudioData(b, res, rej); }); })
      .then(function (buf) { AU.buf[n] = buf; if (n === AU.want) music(n); }).catch(function () { AULOAD[n] = 0; });
  }
  function sfx(n, vol) {
    if (!AU.on || !AU.ctx || !AU.buf[n]) return;
    var s = AU.ctx.createBufferSource(), g = AU.ctx.createGain(); s.buffer = AU.buf[n]; g.gain.value = vol || .8; s.connect(g); g.connect(AU.ctx.destination); s.start();
  }
  function music(n) {
    AU.want = n; if (AU.musicName === n && AU.music) return;
    if (AU.music) { try { AU.music.stop(); } catch (e) {} AU.music = null; AU.musicName = ''; }
    if (!AU.on || !AU.ctx || !n) return;
    if (!AU.buf[n]) { loadTrack(n); return; }
    var s = AU.ctx.createBufferSource(); s.buffer = AU.buf[n]; s.loop = true; s.loopStart = .03; s.loopEnd = s.buffer.duration - .03;
    s.connect(AU.gain); s.start(0, .03); AU.music = s; AU.musicName = n;
  }
  function setSound(on) {
    AU.on = on; lsSet('optimal_kids_sound', on);
    if (on) { auInit(); if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume(); music(AU.want || 'music-menu'); }
    else { var w = AU.want; music(null); AU.want = w; }
    paintSnd();
  }
  function paintSnd() {
    var on = AU.on;
    document.querySelectorAll('[data-snd]').forEach(function (b) {
      b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? TX.sndOn : TX.sndOff);
      var im = b.querySelector('img'); if (im) im.src = BASE + 'assets/icons/' + (on ? 'snd-on' : 'snd-off') + '.webp';
    });
  }
  window.kidsSound = { set: setSound, get: function () { return AU.on; }, sfx: function (n) { if (AU.on) { auInit(); sfx(n); } } };
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-snd]'); if (b) setSound(!AU.on); });

  /* ---------- DOM ---------- */
  var box = document.getElementById('gameBox'); if (!box) return;
  var cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), ov = document.getElementById('gameOv');

  /* ---------- images ---------- */
  var IMG = {};
  function load(name, src) { var im = new Image(); im.decoding = 'async'; im.src = src; IMG[name] = im; }
  ['apple', 'banana', 'bomb', 'broccoli', 'carrot', 'cucumber', 'donut', 'goldcarrot', 'grapes', 'melon', 'orange', 'soda', 'stetho', 'strawberry', 'sugar', 'water']
    .forEach(function (n) { load(n, BASE + 'assets/food/' + n + '.webp'); });
  ['opti-cheer', 'opti-wave', 'friend-heart', 'friend-liver', 'friend-kidneys', 'friend-sun', 'friend-sugar'].forEach(function (n) { load(n, SPRB + n + '.webp'); });
  load('heart', SPRB + 'friend-heart.webp');
  function ok(im) { return im && im.complete && im.naturalWidth; }
  // illustrated world backdrops (loaded the first time a world is drawn)
  var BGS = { heart: 'heartpark-1600', liver: 'game-liver', kidneys: 'game-kidneys', sun: 'game-sun', road: 'game-road' };
  var AMB = { heart: ['#FFFFFF', 'up', .5], liver: ['#FFE7A8', 'up', .7], kidneys: ['#FFFFFF', 'up', .8], sun: ['#FFF6C2', 'drift', .6], road: ['#FF8A9A', 'down', .55] };
  function drawBg(k, o) {
    o = o || {}; var key = 'bg-' + k, im = IMG[key], t = performance.now() / 1000;
    if (!im && BGS[k]) { load(key, BASE + 'assets/scenes/' + BGS[k] + '.webp'); im = IMG[key]; }
    if (ok(im)) {
      var iw = im.naturalWidth, ih = im.naturalHeight;
      if (o.scroll != null) {   // top-down road: width-fit, mirrored tiles scrolling down
        var sw = W * 1.04, sh = ih * sw / iw, y0 = (o.scroll * .55) % (sh * 2), x0 = (W - sw) / 2;
        for (var y = y0 - sh * 2; y < H; y += sh * 2) {
          ctx.drawImage(im, x0, y, sw, sh);
          ctx.save(); ctx.translate(0, y + sh * 2); ctx.scale(1, -1); ctx.drawImage(im, x0, 0, sw, sh); ctx.restore();
        }
      } else {   // cover-fit with a slow drift
        var sc = Math.max(W / iw, H / ih) * 1.07, dw = iw * sc, dh = ih * sc;
        var dx = (W - dw) / 2 + Math.sin(t * .13) * (dw - W) * .4, dy = (H - dh) / 2 + Math.cos(t * .11) * (dh - H) * .3;
        ctx.drawImage(im, dx, dy, dw, dh);
      }
    } else { var g0 = ctx.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#FFE9EE'); g0.addColorStop(1, '#FFF6EC'); ctx.fillStyle = g0; ctx.fillRect(-20, -20, W + 40, H + 40); }
    if (o.tint) { ctx.globalAlpha = o.tintA || .3; var gt = ctx.createLinearGradient(0, 0, 0, H); gt.addColorStop(0, o.tint[0]); gt.addColorStop(1, o.tint[1]); ctx.fillStyle = gt; ctx.fillRect(-20, -20, W + 40, H + 40); ctx.globalAlpha = 1; }
    var v = o.veil == null ? .32 : o.veil;   // a soft veil keeps the game objects readable
    if (v) { var gv = ctx.createLinearGradient(0, 0, 0, H); gv.addColorStop(0, 'rgba(255,255,255,' + (v * .7) + ')'); gv.addColorStop(.5, 'rgba(255,255,255,' + v + ')'); gv.addColorStop(1, 'rgba(255,255,255,' + (v * .85) + ')'); ctx.fillStyle = gv; ctx.fillRect(-20, -20, W + 40, H + 40); }
    // ambient life: bubbles, sparkles, petals (cheap, time based, no state)
    var a = AMB[k]; if (!a || o.amb === false) return;
    ctx.fillStyle = a[0];
    for (var i = 0; i < 16; i++) {
      var sd = (i * 0.6180339) % 1, sp = 18 + sd * 26, r = 2.5 + ((i * 7) % 5) * 1.4, ph = (t * sp / H + sd) % 1;
      var px = (sd * 1.37 % 1) * W + Math.sin(t * .8 + i) * 18, py = a[1] === 'up' ? H + 20 - ph * (H + 40) : a[1] === 'down' ? -20 + ph * (H + 40) : (sd * 2.1 % 1) * H + Math.sin(t * .5 + i * 2) * 14;
      if (a[1] === 'drift') px = ((sd + t * .02 * (1 + sd)) % 1) * (W + 40) - 20;
      ctx.globalAlpha = a[2] * (.35 + .65 * Math.abs(Math.sin(t * 1.3 + i)));
      ctx.beginPath(); ctx.arc(px, py, r, 0, 6.283); ctx.fill();
      if (a[1] === 'up' && r > 5) { ctx.globalAlpha *= .9; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - r * .35, py - r * .35, r * .3, 0, 6.283); ctx.fill(); ctx.fillStyle = a[0]; }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- layout ---------- */
  var W = 900, H = 560, scale = 1, portrait = false, R = 40;
  function layout() {
    var cw = box.clientWidth, ch = box.clientHeight;
    portrait = cw < 640;
    if (box.classList.contains('fs')) { W = portrait ? 420 : 900; H = Math.round(W * ch / cw); }
    else { W = portrait ? 420 : 900; H = portrait ? 700 : 640; }
    H = Math.max(H, portrait ? 560 : 480);
    scale = cw / W;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.style.width = cw + 'px'; cv.style.height = Math.round(H * scale) + 'px';
    cv.width = Math.round(cw * dpr); cv.height = Math.round(H * scale * dpr);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0); ctx.imageSmoothingQuality = 'high';
    R = portrait ? 44 : 42;
    if (!S || !S.running) draw();
  }

  /* ---------- pools ---------- */
  function pool(n, f) { var a = []; for (var i = 0; i < n; i++) { var o = f(); o.on = false; a.push(o); } return a; }
  function take(p) { for (var i = 0; i < p.length; i++) if (!p[i].on) { p[i].on = true; return p[i]; } return null; }
  var ITEMS = pool(48, function () { return { kind: '', x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, r: 0, hp: 1, hit: -1, bad: false, sp: '' }; });
  var HALVES = pool(80, function () { return { img: '', x: 0, y: 0, vx: 0, vy: 0, a: 0, rot0: 0, spin: 0, vs: 0, side: 1, r: 0 }; });
  var PARTS = pool(360, function () { return { x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, col: '', r: 0 }; });
  var POPS = pool(24, function () { return { x: 0, y: 0, txt: '', col: '', life: 0, big: 0 }; });
  var SPLATS = pool(18, function () { var b = []; for (var i = 0; i < 7; i++) b.push([0, 0, 0]); return { x: 0, y: 0, r: 0, col: '', life: 0, b: b }; });
  function clearPools() { [ITEMS, HALVES, PARTS, POPS, SPLATS].forEach(function (p) { p.forEach(function (o) { o.on = false; }); }); }

  /* ---------- state ---------- */
  var S = null, trail = [], swiping = false, swipeId = 0, swipeHits = 0, swipeGood = 0, lastPt = null;
  function unlockedStages() { var st = starCount(); return STAGES.filter(function (s) { return st >= s.need; }); }
  function newState(seed, mode, startStage) {
    var R2 = rng(seed), list = unlockedStages(), si = Math.max(0, list.indexOf(startStage || list[0]));
    var ms = MISSIONS.slice(), pick = []; for (var k = 0; k < 2; k++) pick.push(ms.splice(Math.floor(R2() * ms.length), 1)[0]);
    var bonus = lsGet('optimal_kids_bonus', 0);
    if (bonus) lsSet('optimal_kids_bonus', 0);
    var skipG = lsGet('optimal_kids_skipgold', 0); if (skipG) lsSet('optimal_kids_skipgold', 0);
    return { seed: seed, mode: mode, R: R2, t: 0, tick: 0, nextWave: .8, score: 0, lives: 3 + (bonus ? 1 : 0), maxSeen: 0,
      stages: list, si: si, stageT: 0, special: '', specialT: 22, gold: skipG ? 8 : 0, slow: 0, ts: 1, slowmo: 0, flash: 0, shake: 0,
      missions: pick.map(function (m) { return { m: m, p: 0, done: false }; }), greensRun: 0, waterN: 0, dodgeN: 0, bestCombo: 0,
      opti: { say: '', t: 0, mood: 0, bounce: 0 }, running: true, paused: false, banner: skipG ? TX.skipGot : '', bannerT: skipG ? 2.6 : 0, sliced: 0, prevBest: G.best, bonus: !!bonus };
  }
  function stage() { return S.stages[S.si % S.stages.length]; }
  function diff() { return Math.min(1, S.t / 150); }
  function say(txt, mood) { S.opti.say = txt; S.opti.t = 1.3; S.opti.mood = mood; S.opti.bounce = 1; }
  function banner(txt) { S.banner = txt; S.bannerT = 1.8; }
  function pop(x, y, txt, col, big) { var p = take(POPS); if (p) { p.x = x; p.y = y; p.txt = txt; p.col = col; p.life = 1; p.big = big || 0; } }
  function burst(x, y, col, n, sp) {
    for (var i = 0; i < n; i++) { var p = take(PARTS); if (!p) return; var a = Math.random() * 6.283, v = (sp || 1) * (80 + Math.random() * 260);
      p.x = x; p.y = y; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v - 80; p.max = p.life = .45 + Math.random() * .5; p.col = col; p.r = 2.5 + Math.random() * 4.5; }
  }

  /* ---------- spawning ---------- */
  function launch(kind, x, opts) {
    var it = take(ITEMS); if (!it) return null; opts = opts || {};
    var d = diff(), g = (1.15 + .45 * d) * H, apex = (opts.apex || ((portrait ? .5 : .42) + S.R() * (portrait ? .36 : .38))) * H;
    it.kind = kind; it.bad = kind === 'sugar' || kind === 'soda' || kind === 'donut' || kind === 'bomb';
    it.sp = kind === 'goldcarrot' || kind === 'stetho' || kind === 'heart' ? kind : '';
    it.r = kind === 'melon' && opts.boss ? R * 1.9 : R * (kind === 'water' ? .85 : kind === 'grapes' || kind === 'banana' ? 1.05 : 1);
    it.hp = opts.boss ? 6 : 1; it.boss = !!opts.boss; it.hit = -1;
    it.x = x * W; it.y = H + it.r; it.vy = -Math.sqrt(2 * g * apex); it.g = g;
    var toC = (W / 2 - it.x) / W; it.vx = (toC * .9 + (S.R() - .5) * .35) * W * .55;
    it.rot = S.R() * 6.28; it.vr = (S.R() - .5) * 5; return it;
  }
  function pickGood() { var st = stage(); return st.good[Math.floor(S.R() * st.good.length)]; }
  function pickBad() { var st = stage(); return st.bad[Math.floor(S.R() * st.bad.length)]; }
  function wave() {
    var d = diff(), n = 1 + Math.floor(S.R() * (1.9 + 3 * d)), badP = .12 + .24 * d;
    for (var i = 0; i < n; i++) {
      var roll = S.R(), k;
      if (roll < .035 && S.t > 8) k = ['goldcarrot', 'stetho', 'heart'][Math.floor(S.R() * 3)];
      else if (roll < .055 && S.t > 25) k = 'bomb';
      else if (roll < .055 + badP) k = pickBad();
      else k = pickGood();
      if (k === 'heart' && S.lives >= MAXLIVES) k = pickGood();
      launch(k, .12 + S.R() * .76);
    }
    S.nextWave = S.t + (1.45 - .75 * d) * (.8 + S.R() * .45);
  }
  function specialWave() {
    var w = ['rain', 'trap', 'boss'][Math.floor(S.R() * 3)];
    if (w === 'rain') { banner(TX.rain); for (var i = 0; i < 8; i++) (function (i) { S.queue.push({ t: S.t + i * .18, k: pickGood(), x: .1 + (i / 7) * .8 }); })(i); }
    else if (w === 'trap') { banner(TX.trap); for (var j = 0; j < 5; j++) S.queue.push({ t: S.t + j * .3, k: j === 2 ? pickGood() : pickBad(), x: .15 + S.R() * .7 }); }
    else { banner(TX.boss); S.queue.push({ t: S.t + .4, k: 'melon', x: .5, boss: 1 }); }
    S.nextWave = S.t + 3.2; S.specialT = S.t + 20 + S.R() * 10;
  }

  /* ---------- slicing ---------- */
  function segHit(x1, y1, x2, y2, cx, cy, r) {
    var dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy; if (l2 < 4) return false;
    var t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / l2)), px = x1 + t * dx - cx, py = y1 + t * dy - cy;
    return px * px + py * py < r * r;
  }
  function slice(x1, y1, x2, y2) {
    if (!S || !S.running || S.paused) return;
    var ang = Math.atan2(y2 - y1, x2 - x1);
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i]; if (!it.on || it.hit === swipeId) continue;
      if (!segHit(x1, y1, x2, y2, it.x, it.y, it.r * .92)) continue;
      it.hit = swipeId; onCut(it, ang);
    }
  }
  function split(it, ang, img) {
    for (var s = -1; s <= 1; s += 2) {
      var h = take(HALVES); if (!h) return; var nx = Math.cos(ang + Math.PI / 2) * s;
      var ny = Math.sin(ang + Math.PI / 2) * s;
      h.img = img; h.x = it.x; h.y = it.y; h.vx = it.vx * .5 + nx * 140; h.vy = Math.min(it.vy, 0) * .3 + ny * 140 - 60;
      h.a = ang; h.rot0 = it.rot; h.spin = 0; h.vs = s * (2 + Math.random() * 2); h.side = s; h.r = it.r; h.g = it.g || H * 1.2;
    }
  }
  function addScore(p) { var m = S.gold > 0 ? 2 : 1; S.score = Math.min(MAXSCORE, S.score + p * m); return p * m; }
  function hurt(n, txt, x, y) {
    if (S.endT != null) return;
    S.why = S.why || {}; S.why[txt] = (S.why[txt] || 0) + n;
    S.lives -= n; S.flash = .35; S.shake = 14; say(TX.ouch, -1); sfx('hurt'); pop(x, y, txt, '#E5484D', 1);
    if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
    mission('greens', 'reset');
    if (S.lives <= 0) { S.lives = 0; S.endT = .9; }
  }
  function onCut(it, ang) {
    var col = JUICE[it.kind] || '#fff';
    if (it.boss) {
      it.hp--; burst(it.x, it.y, col, 14, 1.2); sfx('splat', .6); S.slowmo = .12; it.vy = Math.min(it.vy, -H * .55); it.hit = swipeId;
      pop(it.x, it.y - it.r, '+' + addScore(5), col);
      if (it.hp > 0) { it.hit = -1; it.hitCd = .12; return; }
      split(it, ang, 'melon'); it.on = false; addScore(40); pop(it.x, it.y, '+40', '#FF5470', 1); banner(TX.boss.split(/[!.]/)[0] + '!'); say(TX.wow, 1); sfx('combo'); return;
    }
    it.on = false;
    if (it.kind === 'bomb') { burst(it.x, it.y, '#FF5FA2', 40, 1.6); hurt(2, TX.boom, it.x, it.y); return; }
    if (it.bad) { burst(it.x, it.y, col, 16); split(it, ang, it.kind); hurt(1, TX.ouch, it.x, it.y); return; }
    split(it, ang, it.kind === 'heart' ? 'heart' : it.kind); burst(it.x, it.y, col, it.sp ? 26 : 14);
    var sp = SPLATS.find(function (q) { return !q.on; }); if (sp) { sp.on = true; sp.x = it.x; sp.y = it.y; sp.r = it.r * (.8 + Math.random() * .4); sp.col = col; sp.life = 1; sp.b.forEach(function (q, k) { var a = Math.random() * 6.283, d = k ? sp.r * (.6 + Math.random() * .9) : 0; q[0] = Math.cos(a) * d; q[1] = Math.sin(a) * d; q[2] = k ? sp.r * (.18 + Math.random() * .3) : sp.r * .7; }); }
    sfx('splat', .55); sfx('slice', .35);
    S.sliced++; swipeHits++;
    if (it.sp === 'goldcarrot') { S.gold = 5; banner(TX.gold); sfx('power'); say(TX.gold, 1); }
    else if (it.sp === 'stetho') { S.slow = 4; banner(TX.slow); sfx('power'); }
    else if (it.sp === 'heart') { S.lives = Math.min(MAXLIVES, S.lives + 1); banner(TX.life); sfx('power'); say(TX.life, 1); }
    pop(it.x, it.y - 10, '+' + addScore(5), col);
    if (GREENS[it.kind]) mission('greens', 1); if (it.kind === 'water') mission('water', 1);
    mission('score', S.score);
  }
  function endSwipe() {
    if (S && S.running && swipeHits >= 3) {
      var n = swipeHits, bonus = addScore(5 * n); S.bestCombo = Math.max(S.bestCombo, n);
      banner(TX.combo + ' x' + n + '!'); pop(lastPt ? lastPt.x : W / 2, lastPt ? lastPt.y : H / 2, '+' + bonus, '#FFB800', 1);
      S.slowmo = .45; sfx('combo'); say(n >= 5 ? TX.wow : TX.yes, 1); mission('combo', n);
    }
    swipeHits = 0;
  }
  function mission(id, v) {
    (S.missions || []).forEach(function (o) {
      if (o.done || o.m.id !== id) return;
      if (id === 'greens') { o.p = v === 'reset' ? 0 : o.p + 1; }
      else if (id === 'combo' || id === 'score') o.p = Math.max(o.p, v); else o.p += v;
      if (o.p >= o.m.n) {
        o.done = true; o.p = o.m.n; var star = G.mstars < MISSION_STARS_DAY && addStar('m' + today() + o.m.id);
        if (star) { G.mstars++; saveG(); } banner(star ? TX.missionDone : TX.missionCap); sfx('star');
      }
    });
  }

  /* ---------- update ---------- */
  function update(dt) {
    if (S.game) { miniUpdate(dt); return; }
    var sdt = dt * (S.slowmo > 0 ? .35 : S.slow > 0 ? .55 : 1);
    S.slowmo = Math.max(0, S.slowmo - dt); S.slow = Math.max(0, S.slow - dt); S.gold = Math.max(0, S.gold - dt);
    S.flash = Math.max(0, S.flash - dt); S.shake *= .86; S.bannerT = Math.max(0, S.bannerT - dt);
    S.opti.t = Math.max(0, S.opti.t - dt); S.opti.bounce *= .9; S.tick++;
    if (S.endT != null) { S.endT -= dt; physics(sdt); if (S.endT <= 0) end(); return; }
    S.t += sdt; S.stageT += sdt;
    // stage change with a fact bonus between stages
    if (S.stageT >= STAGE_LEN && !liveCount()) { S.stageT = 0; factBonus(); return; }
    if (S.stageT < STAGE_LEN - 1.2) {
      while (S.queue.length && S.queue[0].t <= S.t) { var q = S.queue.shift(); launch(q.k, q.x, { boss: q.boss, apex: q.boss ? .62 : null }); }
      if (!S.queue.length) { if (S.t >= S.specialT) specialWave(); else if (S.t >= S.nextWave) wave(); }
    }
    physics(sdt);
  }
  function liveCount() { var n = 0; for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].on) n++; return n; }
  function physics(dt) {
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i]; if (!it.on) continue;
      it.vy += it.g * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
      if (it.hitCd) { it.hitCd -= dt; if (it.hitCd <= 0) it.hitCd = 0; }
      if (it.x < it.r * .6 && it.vx < 0 || it.x > W - it.r * .6 && it.vx > 0) it.vx *= -.6;
      if (it.vy > 0 && it.y > H + it.r + 6) {
        it.on = false; if (S.endT != null) continue;
        if (it.bad) { if (it.kind !== 'bomb') { pop(it.x, H - 30, TX.dodge, '#19A974'); addScore(2); mission('dodge', 1); } }
        else if (!it.sp && !it.boss) { hurt(1, TX.miss, Math.max(50, Math.min(W - 50, it.x)), H - 40); }
      }
    }
    for (i = 0; i < HALVES.length; i++) { var h = HALVES[i]; if (!h.on) continue; h.vy += h.g * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.spin += h.vs * dt; if (h.y > H + 80) h.on = false; }
    fxStep(dt);
    for (i = 0; i < SPLATS.length; i++) { var s = SPLATS[i]; if (!s.on) continue; s.life -= dt * .35; if (s.life <= 0) s.on = false; }
  }

  function fxStep(dt) {   // particles and score pops (slicer and mini-games)
    for (var i = 0; i < PARTS.length; i++) { var p = PARTS[i]; if (!p.on) continue; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.life <= 0) p.on = false; }
    for (i = 0; i < POPS.length; i++) { var o = POPS[i]; if (!o.on) continue; o.y -= 46 * dt; o.life -= dt * .9; if (o.life <= 0) o.on = false; }
  }
  function drawParts() {
    for (var i = 0; i < PARTS.length; i++) { var p = PARTS[i]; if (!p.on) continue; ctx.globalAlpha = Math.min(1, p.life / p.max * 1.4); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function drawPops() {
    ctx.textAlign = 'center';
    for (var i = 0; i < POPS.length; i++) { var o = POPS[i]; if (!o.on) continue; ctx.globalAlpha = Math.max(0, Math.min(1, o.life * 1.6));
      ctx.direction = /^[+\-\d]/.test(o.txt) ? 'ltr' : 'inherit';   // numbers read left to right on the Hebrew page too
      ctx.font = '700 ' + (o.big ? 30 : 22) + 'px ' + FONT; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(o.txt, o.x, o.y); ctx.fillStyle = o.col; ctx.fillText(o.txt, o.x, o.y); }
    ctx.globalAlpha = 1; ctx.direction = 'inherit';
  }

  /* ---------- drawing ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function img(name, x, y, size, rot) { var im = IMG[name]; if (!ok(im)) return; var s = size / Math.max(im.naturalWidth, im.naturalHeight); var w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
  var FONT = "'Fredoka', 'Rubik', sans-serif";
  function draw() {
    if (S && S.game) { miniDraw(); return; }
    var st = S ? stage() : STAGES[0];
    ctx.save();
    if (S && S.shake > .4) ctx.translate((Math.random() - .5) * S.shake, (Math.random() - .5) * S.shake);
    drawBg(st.id, { tint: st.sky, tintA: .22, veil: .3 });
    // the stage friend cheers from the far side
    var fb = S ? Math.sin(S.t * 2.2) * 5 : 0, fs = Math.min(W, H) * (portrait ? .2 : .24);
    ctx.globalAlpha = .92; img(st.friend, HE ? W - fs * .62 : fs * .62, H - fs * .55 + fb, fs, Math.sin((S ? S.t : 0) * 1.6) * .05); ctx.globalAlpha = 1;
    // splats
    for (var i = 0; i < SPLATS.length; i++) { var sp = SPLATS[i]; if (!sp.on) continue; ctx.globalAlpha = sp.life * .45; ctx.fillStyle = sp.col; ctx.beginPath(); for (var bi = 0; bi < sp.b.length; bi++) { var q = sp.b[bi]; ctx.moveTo(sp.x + q[0] + q[2], sp.y + q[1] + q[2] * sp.life * 0); ctx.arc(sp.x + q[0], sp.y + q[1] + (1 - sp.life) * q[2] * 3, q[2], 0, 6.283); } ctx.fill(); }
    ctx.globalAlpha = 1;
    if (S && (S.gold > 0 || S.slow > 0)) { ctx.fillStyle = S.gold > 0 ? 'rgba(255,200,40,.12)' : 'rgba(62,201,184,.14)'; ctx.fillRect(0, 0, W, H); }
    if (S) {
      // items
      for (i = 0; i < ITEMS.length; i++) {
        var it = ITEMS[i]; if (!it.on) continue;
        if (it.sp) { ctx.save(); ctx.globalAlpha = .55 + .3 * Math.sin(S.t * 8); ctx.fillStyle = it.sp === 'goldcarrot' ? '#FFE27A' : it.sp === 'stetho' ? '#9FF0E6' : '#FFB3C0';
          ctx.beginPath(); ctx.arc(it.x, it.y, it.r * 1.25, 0, 6.283); ctx.fill(); ctx.restore(); }
        if (it.kind === 'bomb') { ctx.save(); ctx.globalAlpha = .35 + .25 * Math.sin(S.t * 14); ctx.fillStyle = '#FF2E7A'; ctx.beginPath(); ctx.arc(it.x, it.y, it.r * 1.2, 0, 6.283); ctx.fill(); ctx.restore(); }
        img(it.kind, it.x, it.y, it.r * 2.2, it.boss ? it.rot * .3 : it.rot);
        if (it.boss) { for (var k = 0; k < 6; k++) { ctx.fillStyle = k < it.hp ? '#FF5470' : 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(it.x - 30 + k * 12, it.y - it.r - 14, 4.5, 0, 6.283); ctx.fill(); } }
      }
      // halves
      for (i = 0; i < HALVES.length; i++) {
        var h = HALVES[i]; if (!h.on) continue; var im = IMG[h.img]; if (!ok(im)) continue;
        var s = (h.r * 2.2) / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * s, hh = im.naturalHeight * s;
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.spin + h.a); ctx.beginPath();
        if (h.side < 0) ctx.rect(-h.r * 1.5, -h.r * 1.5, h.r * 3, h.r * 1.5); else ctx.rect(-h.r * 1.5, 0, h.r * 3, h.r * 1.5);
        ctx.clip(); ctx.rotate(h.rot0 - h.a); ctx.drawImage(im, -w / 2, -hh / 2, w, hh); ctx.restore();
      }
      drawParts();
      // trail
      var now = performance.now();
      while (trail.length && now - trail[0].t > 140) trail.shift();
      for (i = 1; i < trail.length; i++) {
        var a = trail[i - 1], b = trail[i], f = i / trail.length;
        ctx.strokeStyle = 'rgba(255,255,255,' + (.35 + .65 * f) + ')'; ctx.lineWidth = 2 + 9 * f; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      if (trail.length > 1) { var tl = trail[trail.length - 1]; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(tl.x, tl.y, 6, 0, 6.283); ctx.fill(); }
      drawPops();
      hud();
      if (S.flash > 0) { ctx.fillStyle = 'rgba(229,72,77,' + (S.flash * 1.1) + ')'; ctx.fillRect(0, 0, W, H); }
    }
    ctx.restore();
  }
  function hud() {
    ctx.textAlign = HE ? 'right' : 'left'; var sx = HE ? W - 16 : 16;
    if (S.score !== S._ls) { S._pulse = Math.min(1, (S._pulse || 0) + (S.score - (S._ls || 0) >= 30 ? 1 : .6)); S._ls = S.score; }
    S._pulse = (S._pulse || 0) * .9; var ps = 1 + S._pulse * .28;
    ctx.save(); ctx.translate(sx, 40); ctx.scale(ps, ps); ctx.font = '700 38px ' + FONT; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(String(S.score), 0, 8); ctx.fillStyle = S._pulse > .3 ? '#FF6B5B' : '#23305A'; ctx.fillText(String(S.score), 0, 8); ctx.restore();
    ctx.font = '600 14px ' + FONT; ctx.fillStyle = '#4A5680'; ctx.fillText(TX.best + ' ' + Math.max(G.best, S.score), sx, 68);
    // lives
    var hx = HE ? 18 : W - 18, n = Math.max(S.lives, 3);
    for (var i = 0; i < n; i++) { var x = HE ? hx + i * 32 + 12 : hx - i * 32 - 12; ctx.globalAlpha = i < S.lives ? 1 : .22; img('heart', x, 34, 34); }
    ctx.globalAlpha = 1;
    // stage + powers
    ctx.textAlign = 'center'; ctx.font = '600 13px ' + FONT; ctx.fillStyle = '#4A5680';
    ctx.fillText(S.game ? (S.hudTitle || S.game.name[L]) : TX.stage + ' ' + (S.si + 1) + ' · ' + stage()[L], W / 2, 22);
    var chips = []; if (S.gold > 0) chips.push(TX.goldC + ' · ' + Math.ceil(S.gold)); if (S.slow > 0) chips.push(TX.slowC + ' · ' + Math.ceil(S.slow));
    if (chips.length) { ctx.font = '700 15px ' + FONT; ctx.fillStyle = '#B07A00'; ctx.fillText(chips.join('  '), W / 2, 42); }
    if (S.bannerT > 0) {
      var k = Math.min(1, S.bannerT * 3), sc = 1 + (1 - Math.min(1, (1.8 - S.bannerT) * 6)) * .4;
      ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, H * .3); ctx.scale(sc, sc); ctx.font = '700 ' + (portrait ? 30 : 38) + 'px ' + FONT;
      ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.strokeText(S.banner, 0, 0); ctx.fillStyle = '#FF6B5B'; ctx.fillText(S.banner, 0, 0); ctx.restore();
    }
    // missions (bottom)
    ctx.font = '600 12px ' + FONT; ctx.textAlign = HE ? 'right' : 'left';
    (S.missions || []).forEach(function (o, i) { var y = H - 14 - i * 18; ctx.fillStyle = o.done ? '#19A974' : 'rgba(35,48,90,.72)';
      ctx.fillText((o.done ? '✓ ' : '') + o.m[L] + (o.done ? '' : ' (' + Math.min(o.p, o.m.n) + '/' + o.m.n + ')'), HE ? W - 14 : 14, y); });
    if (S.game) return;   // mini-games have their own friend on stage
    // Opti reacting in the corner
    var ox = HE ? 56 : W - 56, oy = H - 52 - S.opti.bounce * 16, sq = 1 + Math.sin(S.opti.bounce * 9) * S.opti.bounce * .18;
    ctx.save(); ctx.translate(ox, oy + 42); ctx.scale(2 - sq, sq); ctx.translate(-ox, -oy - 42);
    img(S.opti.mood < 0 && S.opti.t > 0 ? 'opti-wave' : 'opti-cheer', ox, oy, 84); ctx.restore();
    if (S.opti.t > 0) {
      ctx.font = '700 16px ' + FONT; ctx.textAlign = 'center'; var tw = ctx.measureText(S.opti.say).width + 20, bx = Math.max(tw / 2 + 4, Math.min(W - tw / 2 - 4, ox)), by = oy - 58;
      ctx.globalAlpha = Math.min(1, S.opti.t * 3); ctx.fillStyle = '#fff'; rr(bx - tw / 2, by - 19, tw, 28, 14); ctx.fill(); ctx.fillStyle = S.opti.mood < 0 ? '#E5484D' : '#19A974'; ctx.fillText(S.opti.say, bx, by); ctx.globalAlpha = 1;
    }
  }

  var endStyled = false;
  function endStyle() {   // tiny style block for the end-card friend (kept here so the page stylesheet stays untouched)
    if (endStyled) return; endStyled = true; var st = document.createElement('style');
    st.textContent = '.g-endfr{display:block;width:104px;height:auto;margin:-14px auto 2px;filter:drop-shadow(0 8px 10px rgba(35,48,90,.22));animation:gEndHop 1.4s ease-in-out infinite}' +
      '.g-endfr.best{animation:gEndBest .9s ease-in-out infinite}@keyframes gEndHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px) rotate(-2deg)}}' +
      '@keyframes gEndBest{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-14px) scale(1.06,.96)}60%{transform:translateY(-14px) scale(.97,1.04)}}' +
      '@media (prefers-reduced-motion:reduce){.g-endfr{animation:none}}';
    document.head.appendChild(st);
  }
  /* ---------- 3-2-1 with the world's friend before every run ---------- */
  function cdN(k) { return k <= .45 ? 0 : Math.ceil((k - .45) / .62); }
  function countdown() {
    var k = S.cd, n = cdN(k), f = n ? ((k - .45) % .62) / .62 : k / .45, fr = S.game ? S.game.friend : (S.stages ? S.stages[S.si % S.stages.length].friend : 'opti-cheer');
    ctx.save(); ctx.fillStyle = 'rgba(35,48,90,' + Math.min(.35, k * .4) + ')'; ctx.fillRect(0, 0, W, H);
    var fs = Math.min(W, H) * .42, pop = 1 + Math.max(0, f - .7) * 1.2;
    ctx.translate(W / 2, H * .46); ctx.scale(pop, pop); img(fr, 0, -fs * .12, fs, Math.sin(k * 9) * .06);
    ctx.textAlign = 'center'; ctx.font = '700 ' + Math.round(fs * .42) + 'px ' + FONT; ctx.lineWidth = 12; ctx.strokeStyle = '#fff';
    var txt = n >= 1 ? String(n) : TX.go; ctx.direction = 'ltr';
    ctx.strokeText(txt, 0, fs * .62); ctx.fillStyle = n === 3 ? '#FF6B5B' : n === 2 ? '#FFB81C' : '#19B5A5'; ctx.fillText(txt, 0, fs * .62);
    ctx.restore(); ctx.direction = 'inherit';
  }

  /* ---------- loop ---------- */
  var acc = 0, last = 0, raf = 0;
  function frame(ts) {
    if (!S || !S.running) return;
    var d = Math.min(.1, (ts - (last || ts)) / 1000); last = ts;
    if (S.cd > 0) { var c0 = cdN(S.cd); S.cd -= d; if (cdN(S.cd) !== c0 && S.cd > 0) sfx(cdN(S.cd) ? 'pop' : 'power', .6); draw(); countdown(); raf = requestAnimationFrame(frame); return; }
    if (!S.paused) { acc += d; while (acc >= STEP && S.running && !S.paused) { update(STEP); acc -= STEP; } }
    draw(); if (S.running) raf = requestAnimationFrame(frame);
  }

  /* ---------- mini-game host: games from minigames.js share lives, score, sound, stars and the board ---------- */
  var A = {
    W: function () { return W; }, H: function () { return H; }, portrait: function () { return portrait; }, R: function () { return (initS || S).R(); },
    img: img, rr: rr, FONT: FONT, L: L, HE: HE, sfx: sfx, banner: banner, pop: pop, burst: burst, bg: drawBg,
    hurt: function (n, txt, x, y) { hurt(n, txt, x, y); }, add: function (p) { return addScore(p); },
    gold: function (s) { S.gold = s; banner(TX.gold); sfx('power'); }, slow: function (s) { S.slow = s; banner(TX.slow); sfx('power'); },
    count: function (k) { S.counts[k] = (S.counts[k] || 0) + 1; }
  };
  var initS = null;   // the state being set up (A.R() needs it before S is swapped)
  function newMini(seed, mode, def, preview) {
    var bonus = preview ? 0 : lsGet('optimal_kids_bonus', 0); if (bonus) lsSet('optimal_kids_bonus', 0);
    var skipG = preview ? 0 : lsGet('optimal_kids_skipgold', 0); if (skipG) lsSet('optimal_kids_skipgold', 0);
    var st = { game: def, seed: seed, mode: mode, R: rng(seed), t: 0, tick: 0, score: 0, lives: 3 + (bonus ? 1 : 0), gold: skipG ? 8 : 0, slow: 0, flash: 0, shake: 0,
      opti: { say: '', t: 0, mood: 0, bounce: 0 }, running: !preview, preview: !!preview, paused: false, banner: skipG ? TX.skipGot : '', bannerT: skipG ? 2.6 : 0, prevBest: G.best, bonus: !!bonus, missions: [], counts: {} };
    initS = st; try { def.init(st, A); } finally { initS = null; } return st;
  }
  function miniUpdate(dt) {
    var sdt = dt * (S.slow > 0 ? .55 : 1);
    S.slow = Math.max(0, S.slow - dt); S.gold = Math.max(0, S.gold - dt); S.flash = Math.max(0, S.flash - dt); S.shake *= .86; S.bannerT = Math.max(0, S.bannerT - dt); S.tick++;
    fxStep(dt);
    if (S.endT != null) { S.endT -= dt; if (S.endT <= 0) end(); return; }
    S.t += sdt; S.game.update(S, sdt, A);
  }
  function miniDraw() {
    ctx.save();
    if (S.shake > .4) ctx.translate((Math.random() - .5) * S.shake, (Math.random() - .5) * S.shake);
    S.game.draw(ctx, S, A);
    if (S.gold > 0 || S.slow > 0) { ctx.fillStyle = S.gold > 0 ? 'rgba(255,200,40,.12)' : 'rgba(62,201,184,.14)'; ctx.fillRect(0, 0, W, H); }
    drawParts(); drawPops();
    if (!S.preview) hud();
    if (S.flash > 0) { ctx.fillStyle = 'rgba(229,72,77,' + (S.flash * 1.1) + ')'; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  // the arcade hub on the page: best score per game and which one is picked
  function paintHub() {
    var stg = lsGet('optimal_kids_stages', {}), cur = curGame().id;
    GAMES.forEach(function (g) {
      var b = 0;
      if (g.builtin) STAGES.forEach(function (s) { b = Math.max(b, stg[s.id] || 0); }); else b = stg[g.id] || 0;
      document.querySelectorAll('[data-best="' + g.id + '"]').forEach(function (e) { e.textContent = String(b); });
    });
    document.querySelectorAll('.gcard[data-game]').forEach(function (c) { var on = c.dataset.game === cur; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  function selectGame(id) {
    var g = gameById(id); window.__kidsGame = g.id; lsSet('optimal_kids_lastgame', g.id); paintHub();
    if (S && S.running) return;
    S = g.builtin ? null : newMini(1, 'preview', g, true); clearPools(); draw();
    if (!ov.hidden) menu();
  }

  /* ---------- input ---------- */
  function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H, t: performance.now() }; }
  cv.addEventListener('pointerdown', function (e) {
    if (!S || !S.running) return; e.preventDefault();
    if (S.game) { try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (!S.paused && S.endT == null && S.game.down) S.game.down(S, pt(e), A); return; }
    swiping = true; swipeId++; swipeHits = 0; lastPt = pt(e); trail = [lastPt]; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', function (e) {
    if (S && S.running && S.game) { e.preventDefault(); if (S.endT == null && S.game.move) S.game.move(S, pt(e), A); return; }
    if (!swiping || !S || !S.running) return; e.preventDefault();
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (var i = 0; i < evs.length; i++) { var p = pt(evs[i]); if (lastPt) slice(lastPt.x, lastPt.y, p.x, p.y); lastPt = p; trail.push(p); if (trail.length > 24) trail.shift(); }
  });
  function up(e) {
    if (S && S.game) { if (S.running && S.endT == null && S.game.up && e && e.clientX != null) S.game.up(S, pt(e), A); return; }
    if (swiping) endSwipe(); swiping = false;
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') up(); });
  document.addEventListener('keydown', function (e) {
    if (!S || !S.running || !S.game || !S.game.key || S.endT != null || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
    if (/^Arrow/.test(e.key)) e.preventDefault(); S.game.key(S, e.key, A);
  });
  cv.addEventListener('touchmove', function (e) { if (S && S.running) e.preventDefault(); }, { passive: false });

  /* ---------- overlay screens ---------- */
  var q = new URLSearchParams(location.search), CH = null;
  if (q.get('ch')) CH = { seed: parseInt(q.get('ch'), 10) >>> 0, s: Math.max(0, Math.min(MAXSCORE, parseInt(q.get('s'), 10) || 0)), n: (q.get('n') || '').replace(/[^\u0590-\u05FFa-zA-Z0-9 _-]/g, '').slice(0, 20) || (HE ? 'חבר' : 'a friend'), g: (q.get('g') || '').replace(/[^a-z]/g, '').slice(0, 12) };
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }
  function icon(n, cls) { var i = el('img', cls || 'gi'); i.src = BASE + 'assets/icons/' + n + '.webp'; i.alt = ''; return i; }
  function btn(txt, cls, fn, ic) { var b = el('button', 'kbtn ' + cls); b.type = 'button'; if (ic) b.appendChild(icon(ic)); b.appendChild(document.createTextNode(txt)); b.addEventListener('click', function () { sfx('pop', .5); fn(); }); return b; }
  function fsOn() { if (!matchMedia('(max-width: 820px)').matches) return; box.classList.add('fs'); var hs = box.closest('.stop'); if (hs) hs.classList.add('fs-host'); document.documentElement.classList.add('noscroll'); layout(); }
  function fsOff() { box.classList.remove('fs'); var hs = box.closest('.stop'); if (hs) hs.classList.remove('fs-host'); document.documentElement.classList.remove('noscroll'); layout(); }
  function menu(extra) {
    ov.innerHTML = ''; ov.hidden = false; music('music-menu'); window.KIDS_PLAYING = false;
    var gm = curGame(), top = el('div', 'g-top');
    var sb = el('button', 'g-snd'); sb.type = 'button'; sb.setAttribute('data-snd', ''); sb.appendChild(icon(AU.on ? 'snd-on' : 'snd-off'));
    sb.setAttribute('aria-pressed', AU.on ? 'true' : 'false'); sb.setAttribute('aria-label', AU.on ? TX.sndOn : TX.sndOff); top.appendChild(sb);
    if (box.classList.contains('fs')) top.appendChild(btn(TX.close, 'g-x', function () { fsOff(); menu(); }));
    ov.appendChild(top);
    if (extra) { ov.appendChild(extra); }
    else {
      var hero = el('div', 'g-hero'), fr = el('img', 'g-hero-fr'); fr.src = SPRB + gm.friend + '.webp'; fr.alt = ''; hero.appendChild(fr);
      hero.appendChild(el('b', 'g-name', gm.name[L])); hero.appendChild(el('p', 'g-hint', gm.rule[L]));
      if (gm.goal) { var gl = el('span', 'g-goal'); gl.appendChild(icon('star', 'gi sm')); gl.appendChild(document.createTextNode(TX.goal(gm.goal))); hero.appendChild(gl); }
      ov.appendChild(hero);
    }
    if (G.rounds >= DAILY) { var cap = el('div', 'g-cap'); cap.appendChild(el('b', null, TX.cap)); ov.appendChild(cap); return; }
    // game picker: four different games, one board
    var gp = el('div', 'g-games'); gp.setAttribute('role', 'group'); gp.setAttribute('aria-label', TX.pickGame);
    GAMES.forEach(function (g) {
      var b = el('button', 'g-game' + (g === gm ? ' on' : '')); b.type = 'button'; b.style.setProperty('--tint', g.tint); b.setAttribute('aria-pressed', g === gm ? 'true' : 'false');
      var im = el('img'); im.src = SPRB + g.friend + '.webp'; im.alt = ''; b.appendChild(im); b.appendChild(el('span', null, (g.short || g.name)[L])); b.title = g.name[L];
      b.addEventListener('click', function () { sfx('pop', .5); selectGame(g.id); });
      gp.appendChild(b);
    });
    ov.appendChild(gp);
    // slicer stages (stars unlock friends' stages)
    if (gm.builtin && !extra) {
      var sts = el('div', 'g-stages'), stars = starCount();
      STAGES.forEach(function (s, i) {
        var open = stars >= s.need, b = el('button', 'g-stage' + (open ? '' : ' lock') + (i === (window.__kidsStage || 0) ? ' on' : '')); b.type = 'button';
        var im = el('img'); im.src = SPRB + s.friend + '.webp'; im.alt = ''; b.appendChild(im); b.appendChild(el('span', null, s[L]));
        if (!open) { b.disabled = true; var lk = el('small'); lk.appendChild(icon('lock', 'gi sm')); lk.appendChild(document.createTextNode(TX.locked + s.need)); lk.appendChild(icon('star', 'gi sm')); b.appendChild(lk); }
        else b.addEventListener('click', function () { window.__kidsStage = i; sts.querySelectorAll('.g-stage').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); sfx('pop', .5); });
        sts.appendChild(b);
      });
      ov.appendChild(sts);
    }
    var row = el('div', 'g-row');
    if (CH) row.appendChild(btn(TX.friend + CH.n, 'hi', function () { if (CH.g) { window.__kidsGame = gameById(CH.g).id; } start(CH.seed, 'friend'); }));
    row.appendChild(btn(extra ? TX.again : TX.play, CH ? 'soft' : 'hi', function () { start((Math.random() * 4294967295) >>> 0, 'free'); }, extra ? null : 'play'));
    row.appendChild(btn(TX.weekly, 'soft', function () { start(hash('week:' + weekKey() + ':' + curGame().id), 'weekly'); }));
    ov.appendChild(row);
    var meta = el('p', 'g-meta', TX.best + ': ' + G.best + ' · ' + TX.left(DAILY - G.rounds)); ov.appendChild(meta);
    if (lsGet('optimal_kids_bonus', 0)) ov.appendChild(el('p', 'g-bonus', TX.bonusReady));
  }
  // intro card: names the game and its one-line rule (once per game; the menu always shows the rule too)
  function intro(gm, cb) {
    var key = gm.builtin ? 'optimal_kids_howto' : 'optimal_kids_intro_' + gm.id;
    if (lsGet(key, 0)) { cb(); return; }
    lsSet(key, 1);
    ov.innerHTML = ''; ov.hidden = false; var c = el('div', 'g-how');
    var fr = el('img', 'g-how-fr'); fr.src = SPRB + gm.friend + '.webp'; fr.alt = ''; c.appendChild(fr);
    c.appendChild(el('b', 'g-name', gm.name[L])); c.appendChild(el('p', 'g-rule', gm.rule[L]));
    var leg = gm.legend || [['apple', TX.how2, 'ok'], ['soda', TX.how3, 'no'], ['broccoli', TX.how4, 'warn']];
    var lw = el('div', 'g-legend');
    leg.forEach(function (r) { var d = el('div', 'g-leg ' + r[2]); var im = el('img'); im.src = BASE + 'assets/food/' + r[0] + '.webp'; im.alt = ''; d.appendChild(im); d.appendChild(el('b', null, r[1][L] || r[1])); lw.appendChild(d); });
    c.appendChild(lw);
    c.appendChild(el('p', 'g-tap', TX.introGo)); ov.appendChild(c);
    var t = setTimeout(go, 7000); function go() { clearTimeout(t); ov.removeEventListener('pointerdown', go); cb(); }
    setTimeout(function () { ov.addEventListener('pointerdown', go); }, 350);
  }
  // before the very first run: invite the kid to type a name (can skip)
  function askName(cb) {
    if ((player() || {}).token || lsGet('optimal_kids_askname', 0)) { cb(); return; }
    lsSet('optimal_kids_askname', 1);
    ov.innerHTML = ''; ov.hidden = false;
    var c = el('div', 'g-ask'), op = el('img', 'g-ask-opti'); op.src = SPRB + 'opti-wave.webp'; op.alt = ''; c.appendChild(op);
    c.appendChild(el('b', 'g-ask-h', TX.preJoin));
    c.appendChild(joinForm({ where: 'pregame', joined: function () { setTimeout(cb, 300); } }));
    var skip = btn(TX.skip, 'ghost sm g-skip', cb); c.appendChild(skip);
    ov.appendChild(c);
  }
  function start(seed, mode) {
    if (G.rounds >= DAILY) { menu(); return; }
    if (AU.on) auInit();
    var gm = curGame();
    fsOn();
    var go = function () { intro(gm, run); };
    askName(function () { if (needsGate()) gate(go); else go(); });
    function run() {
      ov.hidden = true; clearPools(); trail = []; acc = 0; last = 0;
      if (gm.builtin) { S = newState(seed, mode, STAGES[window.__kidsStage || 0]); S.queue = []; }
      else S = newMini(seed, mode, gm);
      if (S.bonus) banner(TX.life);
      window.KIDS_PLAYING = true; S.cd = 2.31; music(trackFor()); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
      try { gtag('event', 'kids_game_start', { mode: mode, game: gm.id }); } catch (e) {}
    }
  }

  /* ---------- "watch and play": a short Opti clip before every 2nd run (first run of the day is free) ---------- */
  // video ids per language (keep in sync with tools/kidsgen3.py, which renders the cinema tickets)
  var HE_SHORTS = ['Xiv6ebeGrrw', 'yPoo4l8aBL4', 'HG2XufhfLsA', 'jsji1eLrfEU', '7XqAdTj5Ksg', 'W5k9e_ky-bo'];
  var EN_SHORTS = []; // TODO(Adi): English Opti shorts go here once uploaded to @optimal_health_il
  var EN_LONG = ['6iQ7ItV2Vd8', 'BjJgIv3ooI4']; // long videos on @optimal_health_il; finishing one = the full-episode star
  var LONG = HE ? [] : EN_LONG;
  var SHORTS = window.KIDS_SHORTS || (HE ? HE_SHORTS : EN_SHORTS.concat(EN_LONG));
  var EP_FULL = window.KIDS_EP_FULL || (HE ? null : EN_LONG[0]); // TODO(Adi): Hebrew full-episode ids; HE button shows "soon" until then
  function isLong(id) { return LONG.indexOf(id) >= 0 || !!document.querySelector('.ticket[data-long][data-v="' + String(id).replace(/[^A-Za-z0-9_-]/g, '') + '"]'); }
  function watchedToday() { return lsGet('optimal_kids_watch_day', '') === today(); }
  function needsGate() { return !window.KIDS_NO_GATE && G.rounds >= 1 && G.rounds % 2 === 1; }
  function pickShort() {
    var seen = lsGet('optimal_kids_watched', {}), lastId = lsGet('optimal_kids_lastvid', ''), pool = SHORTS.filter(function (v) { return v !== lastId; });
    var fresh = pool.filter(function (v) { return !seen[v]; }); var list = fresh.length ? fresh : pool;
    return list[Math.floor(Math.random() * list.length)];
  }
  var ytState = 0, ytWait = [];
  function loadYT(cb) {
    if (window.YT && window.YT.Player) { cb(true); return; }
    ytWait.push(cb); if (ytState) return; ytState = 1;
    var done = false, fin = function (ok) { if (done) return; done = true; ytState = ok ? 2 : 0; var w = ytWait; ytWait = []; w.forEach(function (f) { f(ok); }); };
    var prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = function () { if (prev) try { prev(); } catch (e) {} fin(true); };
    var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = function () { fin(false); }; document.head.appendChild(sc);
    setTimeout(function () { fin(!!(window.YT && window.YT.Player)); }, 7000);
  }
  // generic player: tap-to-start, no controls, onEnd fires only on ENDED
  function playClip(host, id, onEnd, onFail, onProg) {
    host.innerHTML = ''; var frame = el('div', 'v-frame'), slot = el('div'); frame.appendChild(slot);
    var cover = el('button', 'v-cover'); cover.type = 'button'; cover.setAttribute('aria-label', TX.watchNow);
    var th = el('img'); th.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; th.alt = ''; cover.appendChild(th);
    var pb = el('span', 'v-play'); pb.appendChild(icon('play')); pb.appendChild(document.createTextNode(TX.watchNow)); cover.appendChild(pb);
    frame.appendChild(cover); host.appendChild(frame);
    var pl = null, ended = false, watched = 0, lastT = null, tick = 0;
    function poll() {
      if (!pl || !pl.getCurrentTime) return; var t = pl.getCurrentTime(), d = pl.getDuration ? pl.getDuration() : 0;
      if (lastT != null) { var dt = t - lastT; if (dt > 0 && dt < 2.5) watched += dt; } lastT = t;
      if (onProg && !ended) try { onProg(watched, d); } catch (e) {}
      if (d > 0 && watched >= .9 * d) finish(d);
    }
    function finish(d, atEnd) {
      if (ended) return; ended = true; clearInterval(tick); if (atEnd) cover.classList.remove('gone');
      onEnd && onEnd({ watched: Math.round(atEnd ? Math.max(watched, d) : watched), duration: Math.round(d || 0) });
    }
    loadYT(function (ok) {
      if (!ok) { onFail && onFail(); return; }
      try {
        pl = new YT.Player(slot, { videoId: id, width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com',
          playerVars: HE ? { controls: 0, disablekb: 1, rel: 0, modestbranding: 1, playsinline: 1, fs: 0, iv_load_policy: 3, autoplay: 0 }
            : { controls: 0, disablekb: 1, rel: 0, modestbranding: 1, playsinline: 1, fs: 0, iv_load_policy: 3, autoplay: 0, hl: 'en', cc_lang_pref: 'en' },
          events: { onStateChange: function (e) {
            if (e.data === YT.PlayerState.PLAYING) { cover.classList.add('gone'); lastT = null; clearInterval(tick); tick = setInterval(poll, 1000); }
            if (e.data === YT.PlayerState.PAUSED) { cover.classList.remove('gone'); clearInterval(tick); }
            if (e.data === YT.PlayerState.ENDED) { clearInterval(tick); if (ended) cover.classList.remove('gone'); else finish(pl.getDuration ? pl.getDuration() : 0, true); }
          }, onError: function () { onFail && onFail(); } } });
      } catch (e) { onFail && onFail(); }
    });
    cover.addEventListener('click', function () { sfx('pop', .5); if (pl && pl.playVideo) { pl.playVideo(); cover.classList.add('gone'); } });
    return { stop: function () { clearInterval(tick); try { pl && pl.stopVideo && pl.stopVideo(); } catch (e) {} } };
  }
  window.kidsVideo = { play: playClip, pick: pickShort, shorts: SHORTS, markWatched: markWatched, isLong: isLong };
  function markWatched(id) { var w = lsGet('optimal_kids_watched', {}); w[id] = 1; lsSet('optimal_kids_watched', w); lsSet('optimal_kids_lastvid', id); lsSet('optimal_kids_watch_day', today()); }
  function gate(cb) {
    music(null); ov.innerHTML = ''; ov.hidden = false;
    var id = pickShort(), c = el('div', 'g-gate');
    var head = el('div', 'g-gate-head'), op = el('img', 'g-gate-opti'); op.src = SPRB + 'opti-wave.webp'; op.alt = ''; head.appendChild(op);
    head.appendChild(el('div', 'g-gate-bubble', TX.gateHi)); c.appendChild(head);
    var host = el('div', 'g-gate-video' + (isLong(id) ? ' wide' : '')); c.appendChild(host);
    var perk = el('div', 'g-perk'); var hi = el('img'); hi.src = SPRB + 'friend-heart.webp'; hi.alt = ''; perk.appendChild(hi); perk.appendChild(document.createTextNode(TX.perk)); c.appendChild(perk);
    var skipOn = false, gotHeart = false;
    var row = el('div', 'g-row'), playB = btn(TX.playNow, 'hi', function () { if (playB.disabled) return; if (skipOn && !gotHeart) { try { gtag('event', 'kids_video_skip', { id: id }); } catch (e) {} } ctl.stop(); cb(); }, 'play');
    playB.disabled = true; playB.setAttribute('aria-disabled', 'true'); row.appendChild(playB);
    var epId = EP_FULL; if (LONG.length > 1 && epId === id) epId = LONG.filter(function (v) { return v !== id; })[0];
    if (epId) { var full = el('a', 'kbtn soft sm'); full.href = 'https://www.youtube.com/watch?v=' + epId; full.target = '_blank'; full.rel = 'noopener'; full.textContent = TX.fullEp;
      full.addEventListener('click', function () { lsSet('optimal_kids_fullep_pending', epId); }); row.appendChild(full); }
    else row.appendChild(el('span', 'soon', TX.fullEpSoon));
    c.appendChild(row); ov.appendChild(c);
    function unlock(perkOk) { gotHeart = !!perkOk; setLabel(TX.playNow); playB.classList.remove('skip'); playB.disabled = false; playB.removeAttribute('aria-disabled'); playB.classList.add('ready'); if (perkOk) { lsSet('optimal_kids_bonus', 1); perk.classList.add('got'); sfx('power'); } else perk.textContent = TX.gateFail; }
    // already watched a clip to the end today: the clip is still offered (it gives the bonus heart), but Play is open right away
    if (watchedToday()) { playB.disabled = false; playB.removeAttribute('aria-disabled'); playB.classList.add('ready'); }
    function setLabel(t) { var tn = [].filter.call(playB.childNodes, function (n) { return n.nodeType === 3; })[0]; if (tn) tn.textContent = t; else playB.appendChild(document.createTextNode(t)); }
    // after 15 seconds of real watching: kids may skip (double points at the start) or keep watching for the heart
    var hint = el('p', 'g-skip'); hint.hidden = true; c.insertBefore(hint, row);
    function prog(w, d) {
      if (gotHeart || w < 15) return;
      var left = Math.max(1, Math.ceil(.9 * d - w));
      if (!skipOn) { skipOn = true; playB.disabled = false; playB.removeAttribute('aria-disabled'); playB.classList.add('ready', 'skip'); setLabel(TX.skipNow); hint.hidden = false; sfx('pop', .5); }
      hint.textContent = TX.skipLeft(left);
    }
    var ctl = playClip(host, id, function (info) { hint.hidden = true; markWatched(id); unlock(true); episodeDone(id, info); try { gtag('event', 'kids_video_watched', { id: id, where: 'gate' }); } catch (e) {} }, function () { hint.hidden = true; unlock(false); }, prog);
  }
  function factBonus() {
    S.paused = true; var st = stage(), qa = st.q, okFirst = S.R() < .5;
    ov.innerHTML = ''; ov.hidden = false; var c = el('div', 'g-fact');
    var im = el('img', 'g-fact-img'); im.src = SPRB + st.friend + '.webp'; im.alt = ''; c.appendChild(im);
    c.appendChild(el('div', 'g-over', TX.fact)); c.appendChild(el('b', 'g-q', qa[0]));
    var row = el('div', 'g-row'), answers = okFirst ? [[qa[1], 1], [qa[2], 0]] : [[qa[2], 0], [qa[1], 1]];
    answers.forEach(function (a) {
      row.appendChild(btn(a[0], 'soft big', function () {
        var msg;
        if (a[1]) { if (S.lives < MAXLIVES) { S.lives++; msg = TX.factOk + ' ' + TX.lifeGift + '!'; } else { S.gold = 5; msg = TX.factOk + ' ' + TX.goldGift + '!'; } sfx('power'); }
        else msg = TX.factNo;
        c.innerHTML = ''; c.appendChild(el('b', 'g-q', msg)); setTimeout(nextStage, 1100);
      }));
    });
    c.appendChild(row); ov.appendChild(c);
  }
  function nextStage() { S.si++; S.stageT = 0; S.paused = false; ov.hidden = true; music(trackFor()); banner(TX.stage + ' ' + (S.si + 1) + ': ' + stage()[L]); acc = 0; last = 0; }
  function end() {
    S.running = false; window.KIDS_PLAYING = false; G.rounds++; music(null); trail = [];
    var sc = S.score, isBest = sc > G.best; if (isBest) G.best = sc; saveG();
    sfx(isBest ? 'best' : 'over');
    var card = el('div', 'g-card');
    // end card dressed in the world it was played in, with that world's friend
    var wk = S.game ? ({ bus: 'road', sorter: 'liver', filter: 'kidneys' })[S.game.id] : stage().id, frE = S.game ? S.game.friend : stage().friend;
    if (BGS[wk]) { card.style.backgroundImage = 'linear-gradient(rgba(255,255,255,.84),rgba(255,255,255,.95) 45%), url(' + BASE + 'assets/scenes/' + BGS[wk] + '.webp)'; card.style.backgroundSize = 'cover'; card.style.backgroundPosition = 'center'; }
    endStyle(); var fe = el('img', 'g-endfr' + (isBest ? ' best' : '')); fe.src = SPRB + frE + '.webp'; fe.alt = ''; card.appendChild(fe);
    card.appendChild(el('div', 'g-over', TX.over));
    var big = el('div', 'g-big'); big.appendChild(el('b', null, String(sc))); big.appendChild(el('span', null, TX.score)); card.appendChild(big);
    if (isBest) card.appendChild(el('div', 'g-badge', TX.newbest)); else card.appendChild(el('p', 'g-meta', TX.best + ': ' + G.best));
    // board position, next rival, passed rivals
    var pos = rankInfo(sc), passed = RIVALS.filter(function (r) { return r.s <= sc && r.s > S.prevBest; });
    if (passed.length) card.appendChild(el('div', 'g-star', TX.passed(passed[0][L])));
    card.appendChild(el('p', 'g-rank', TX.rank(pos.rank)));
    card.appendChild(el('p', 'g-next', pos.next ? TX.next(pos.next.n, pos.next.s - sc + 1) : TX.top));
    if (S.mode === 'friend' && CH) {
      var vs = el('div', 'g-vs'), a = el('div'), b2 = el('div');
      a.appendChild(el('span', null, TX.you)); a.appendChild(el('b', null, String(sc))); b2.appendChild(el('span', null, CH.n)); b2.appendChild(el('b', null, String(CH.s)));
      vs.appendChild(a); vs.appendChild(el('i', null, TX.vs)); vs.appendChild(b2); card.appendChild(vs);
      card.appendChild(el('p', 'g-res', sc > CH.s ? TX.win : sc === CH.s ? TX.tie : TX.lose));
    }
    // nickname for the board
    var pl = player();
    var stg = lsGet('optimal_kids_stages', {}), sid = S.game ? S.game.id : stage().id; stg[sid] = Math.max(stg[sid] || 0, sc); lsSet('optimal_kids_stages', stg);
    if (S.game && S.game.goal && sc >= S.game.goal && addStar('g:' + S.game.id)) { card.appendChild(el('div', 'g-star', TX.goalGot)); sfx('star'); }
    if (pl && pl.token) { submit(sc, card); sync(); } else card.appendChild(joinForm({ where: 'end', now: function () { submit(sc, null); } }));
    var frImg = S.game ? S.game.friend : stage().friend, fr = RIVALS.filter(function (r) { return r.img === frImg; })[0];
    var watch = el('a', 'kbtn soft sm', null); watch.href = EP_LINK; watch.appendChild(icon('play')); watch.appendChild(document.createTextNode(TX.watch(fr ? fr[L] : (S.game ? S.game.name[L] : stage()[L]))));
    watch.addEventListener('click', function () { lsSet('optimal_kids_bonus', 1); if (box.classList.contains('fs')) fsOff(); });
    card.appendChild(watch);
    var seed = S.seed; card.appendChild(btn(TX.share, 'ghost sm', function () { shareLink(seed, sc); }));
    menu(card); loadLb(); paintHub();
    try { gtag('event', 'kids_game_end', { mode: S.mode, score: sc, game: S.game ? S.game.id : 'catch' }); } catch (e) {}
  }
  var NAME_RE = /^[A-Za-z\u05D0-\u05EA]{2,12}$/, INIT_RE = /^[A-Za-z\u05D0-\u05EA]$/;
  var BLOCK = ['fuck','shit','bitch','dick','cock','pussy','cunt','slut','whore','porn','sex','nazi','hitler','kill','rape','penis','poop','stupid','idiot','dumb','loser','ugly','hate',
    'זונה','שרמוט','מניאק','זין','כוס','תחת','חרא','טמבל','מפגר','אידיוט','דביל','מטומטם','סתום','מכוער','נאצי','היטלר','למות','סקס','הומו','אפס','לוזר'];
  function nameOk(n) { var l = n.toLowerCase(); return NAME_RE.test(n) && !BLOCK.some(function (b) { return l.indexOf(b) >= 0; }); }
  // one join form for every place a kid can join (after a game, before the first game, the header sheet)
  function joinForm(opts) {
    opts = opts || {};
    var w = el('div', 'g-nick'); if (!opts.noTitle) w.appendChild(el('b', null, TX.nameAsk));
    var f = el('form', 'g-name-form'); f.noValidate = true;
    var first = el('input', 'g-in'); first.type = 'text'; first.maxLength = 12; first.autocomplete = 'given-name'; first.placeholder = TX.namePh; first.setAttribute('aria-label', TX.namePh); first.enterKeyHint = 'go';
    var init = el('input', 'g-in g-init'); init.type = 'text'; init.maxLength = 1; init.autocomplete = 'off'; init.placeholder = TX.initPh; init.setAttribute('aria-label', TX.initLabel);
    f.appendChild(first); f.appendChild(init); var go = el('button', 'kbtn hi sm', TX.join); go.type = 'submit'; f.appendChild(go); w.appendChild(f);
    var msg = el('p', 'g-meta'); msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite'); w.appendChild(msg);
    w.appendChild(el('small', null, TX.nameNote));
    var alt = el('div', 'g-alt'); var a = Math.floor(Math.random() * 16), n = Math.floor(Math.random() * 16), nick = el('b', 'g-nickname', nickOf(a, n)); alt.hidden = true;
    var arow = el('div', 'g-row');
    arow.appendChild(btn(TX.reroll, 'ghost sm', function () { a = Math.floor(Math.random() * 16); n = Math.floor(Math.random() * 16); nick.textContent = nickOf(a, n); nick.classList.remove('bump'); void nick.offsetWidth; nick.classList.add('bump'); }));
    arow.appendChild(btn(TX.join, 'teal sm', function () { join(nick.textContent); }));
    alt.appendChild(nick); alt.appendChild(arow);
    var toggle = btn(TX.orNick, 'ghost sm', function () { alt.hidden = !alt.hidden; });
    w.appendChild(toggle); w.appendChild(alt);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var fn = first.value.trim().replace(/\s+/g, ''), ini = init.value.trim();
      if (!nameOk(fn) || (ini && !INIT_RE.test(ini))) { msg.textContent = TX.nameBad; msg.className = 'g-meta bad'; first.focus(); return; }
      join(fn + (ini ? ' ' + ini.toUpperCase() + '.' : ''));
    });
    function join(name) {
      msg.textContent = ''; go.disabled = true;
      rpc('kids_quick_join', { p_name: name, p_lang: L }).then(function (d) {
        go.disabled = false;
        if (d && d.ok && d.token) {
          lsSet('optimal_kids_player', { token: d.token, nick: d.nickname, quick: 1, code: d.code || '' }); w.innerHTML = ''; w.classList.add('done');
          w.appendChild(el('b', 'g-ok', TX.joined(d.nickname)));
          if (d.code) { var cl = el('p', 'g-code'); cl.appendChild(document.createTextNode(TX.codeIs + ' ')); var cb = el('b', null, d.code); cb.dir = 'auto'; cl.appendChild(cb); w.appendChild(cl); w.appendChild(el('small', null, TX.saveCode)); }
          sfx('star'); ensureCode(); paintCode(); paintPlayer(); sync(); loadLb();
          try { gtag('event', 'kids_join', { where: opts.where || 'game' }); } catch (e) {}
          if (opts.now) opts.now(d);
          showCodeSoon(opts.joined ? function () { opts.joined(d, w); } : null);
        }
        else { msg.textContent = d && d.err === 'name' ? TX.nameBad : TX.joinOff; msg.className = 'g-meta'; }
      }, function () { go.disabled = false; msg.textContent = TX.joinOff; msg.className = 'g-meta'; });
    }
    if (opts.focus) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, 60);
    return w;
  }
  function shareLink(seed, sc) {
    var pl = player(), u = new URL(location.href.split('#')[0]); u.search = ''; u.searchParams.set('ch', seed); u.searchParams.set('s', sc); u.searchParams.set('g', curGame().id); if (pl && pl.nick) u.searchParams.set('n', pl.nick); u.hash = 'game';
    var txt = TX.shareTxt + sc;
    if (navigator.share) { navigator.share({ title: TX.title, text: txt, url: u.toString() }).catch(function () {}); return; }
    try { navigator.clipboard.writeText(txt + ' ' + u.toString()).then(function () { var c = ov.querySelector('.g-card'); if (c) c.appendChild(el('p', 'g-meta', TX.copied)); }); } catch (e) {}
  }

  /* ---------- weekly board: real nicknames + clearly marked characters ---------- */
  var LB = { top: [], me: null, live: false };
  function rpc(name, body) {
    return fetch(SB + name, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SK, Authorization: 'Bearer ' + SK }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function merged() {
    var rows = LB.top.map(function (r) { return { n: r.n, s: r.s, real: 1 }; });
    RIVALS.forEach(function (r) { rows.push({ n: r[L], s: r.s, img: r.img, jpg: r.jpg }); });
    return rows.sort(function (a, b) { return b.s - a.s; });
  }
  function rankInfo(sc) {
    var rows = merged(), above = rows.filter(function (r) { return r.s >= sc && !(r.me); });
    var pl = player(); above = above.filter(function (r) { return !(pl && r.real && r.n === pl.nick); });
    var nextUp = above.length ? above[above.length - 1] : null;
    return { rank: above.length + 1, next: nextUp };
  }
  var lbs = document.querySelectorAll('[data-lb]');
  function paintLb() {
    var pl = player(), rows = merged().slice(0, 10);
    lbs.forEach(function (lb) {
      lb.innerHTML = '';
      rows.forEach(function (r, i) {
        var li = el('li', (r.real ? 'real' : 'char') + (pl && r.real && r.n === pl.nick ? ' me' : ''));
        li.appendChild(el('span', 'rk', String(i + 1)));
        if (r.img) { var av = el('img', 'av'); av.src = SPRB + r.img + (r.jpg ? '.jpg' : '.webp'); av.alt = ''; li.appendChild(av); } else li.appendChild(el('span', 'av kid', r.n.slice(0, 1)));
        var nm = el('span', 'nk', r.n); if (!r.real) nm.appendChild(el('em', 'tag', TX.char)); li.appendChild(nm);
        li.appendChild(el('b', null, String(r.s))); lb.appendChild(li);
      });
      if (!LB.top.length) { var e2 = el('li', 'empty', TX.lbEmpty); lb.appendChild(e2); }
    });
    document.querySelectorAll('[data-lbme]').forEach(function (m) {
      var best = Math.max(G.best, LB.me ? LB.me.s : 0);
      m.textContent = best ? TX.rank(rankInfo(best).rank) + ' · ' + (rankInfo(best).next ? TX.next(rankInfo(best).next.n, rankInfo(best).next.s - best + 1) : TX.top) : '';
    });
  }
  function loadLb() {
    var pl = player();
    rpc('kids_leaderboard', { p_token: pl ? pl.token : null }).then(function (d) { LB.top = (d && d.top) || []; LB.me = d && d.me; LB.live = true; paintLb(); }, function () { paintLb(); });
  }
  function submit(sc, card) {
    var pl = player(); if (!pl || !pl.token) return;
    rpc('kids_submit_score', { p_token: pl.token, p_score: Math.min(sc, MAXSCORE) }).then(function () { loadLb(); }, function () {});
  }
  window.kidsLoadLb = loadLb;

  /* ---------- progress on the server + login code (kids_sync / kids_restore / kids_my_code / kids_episode_done) ---------- */
  var KD = {}; try { KD = JSON.parse(document.getElementById('kidsData').textContent); } catch (e) {}
  var STICKER_IDS = (KD.stickers || []).map(function (x) { return x.img; });
  function starObj() { return lsGet('optimal_kids_stars', {}); }
  function localProgress() {
    var keys = Object.keys(starObj()), stg = lsGet('optimal_kids_stages', {}); stg.best = Math.max(stg.best || 0, G.best || 0);
    return { keys: keys, stars: keys.length, stickers: STICKER_IDS.slice(0, Math.min(keys.length, STICKER_IDS.length)), stages: stg };
  }
  // merge what the server knows into this device: union of star ids, max per stage, never lower
  function applyServer(d) {
    if (!d) return;
    var st = starObj(), k;
    if (d.keys && typeof d.keys === 'object') for (k in d.keys) st[k] = 1;
    for (var i = 1; Object.keys(st).length < (d.stars || 0) && i < 400; i++) st['srv:' + i] = 1;
    lsSet('optimal_kids_stars', st);
    var stg = lsGet('optimal_kids_stages', {});
    if (d.stages && typeof d.stages === 'object') for (k in d.stages) stg[k] = Math.max(stg[k] || 0, +d.stages[k] || 0);
    lsSet('optimal_kids_stages', stg);
    if (stg.best > G.best) { G.best = stg.best; saveG(); }
    var pl = player(); if (pl && d.code && pl.code !== d.code) { pl.code = d.code; lsSet('optimal_kids_player', pl); }
    if (window.kidsPaintStars) window.kidsPaintStars(); paintCode();
  }
  var SY = { last: 0, t: 0, busy: false };
  function sync() {   // server allows one call per 10 s; calls in between are folded into one
    var pl = player(); if (!pl || !pl.token) return;
    clearTimeout(SY.t); var wait = SY.last + 10500 - Date.now();
    if (SY.busy || wait > 0) { SY.t = setTimeout(sync, Math.max(wait, 1200)); return; }
    SY.busy = true; SY.last = Date.now(); var p = localProgress();
    rpc('kids_sync', { p_token: pl.token, p_stars: p.stars, p_stickers: p.stickers, p_stages: p.stages, p_keys: p.keys }).then(function (d) {
      SY.busy = false; if (d && d.ok) applyServer(d); else if (d && d.err === 'fast') SY.t = setTimeout(sync, 10500);
    }, function () { SY.busy = false; });
  }
  function ensureCode() {
    var pl = player(); if (!pl || !pl.token || pl.code) return;
    rpc('kids_my_code', { p_token: pl.token, p_lang: L }).then(function (d) { var p2 = player(); if (d && d.ok && d.code && p2) { p2.code = d.code; lsSet('optimal_kids_player', p2); paintCode(); refreshProfile(); if (codeWaiting) { var f = codeWaiting; codeWaiting = null; codeCard(f); } } }, function () {});
  }
  // episode/short/podcast watched to the end on this page: 1 star for a short, 3 for a full episode, once per video
  function episodeDone(id, info) {
    info = info || {}; var dur = info.duration || 0, n = /^pod:/.test(id) ? 3 : dur ? (dur < 120 ? 1 : 3) : (isLong(id) ? 3 : 1);   // podcast = full episode
    var keys = n === 1 ? ['ep:' + id] : ['ep:' + id + ':1', 'ep:' + id + ':2', 'ep:' + id + ':3'], st = starObj(), added = 0;
    keys.forEach(function (k) { if (!st[k]) { st[k] = 1; added++; } });
    if (added) { lsSet('optimal_kids_stars', st); celebrate(TX.epDone(n)); if (window.kidsPaintStars) window.kidsPaintStars(); }
    try { gtag('event', 'kids_episode_done', { id: id, stars: added }); } catch (e) {}
    var pl = player();
    if (pl && pl.token && dur) rpc('kids_episode_done', { p_token: pl.token, p_video_id: id, p_watched_seconds: info.watched || 0, p_duration: dur })
      .then(function (d) { if (d && d.ok) applyServer(d); }, function () {});
    return added;
  }
  function celebrate(txt) {
    if (window.kidsConfetti) window.kidsConfetti(); sfx('star');
    var t = el('div', 'ktoast'); t.setAttribute('role', 'status'); t.appendChild(document.createTextNode(txt + ' ')); t.appendChild(icon('star', 'gi'));
    document.body.appendChild(t); setTimeout(function () { t.classList.add('out'); }, 2600); setTimeout(function () { t.remove(); }, 3200);
  }
  // header chip "my code" + a small card with copy
  var codeOv = document.getElementById('codeOv');
  function paintCode() {
    var pl = player(), has = !!(pl && pl.token);
    document.querySelectorAll('[data-code]').forEach(function (b) { b.hidden = !(has && pl.code); });
    document.querySelectorAll('[data-havecode]').forEach(function (b) { b.hidden = has; });
  }
  function openCard(build) {
    if (!codeOv) return; var card = codeOv.querySelector('.pcard'); card.innerHTML = ''; card.className = 'pcard codecard';
    var x = el('button', 'x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', TX.close); x.addEventListener('click', closeCard); card.appendChild(x);
    build(card); codeOv.hidden = false; var f = card.querySelector('input,button.kbtn'); if (f) f.focus();
  }
  var cardAfter = null;   // runs once when the open card closes (x, backdrop, Escape or a button)
  function closeCard() { if (codeOv) codeOv.hidden = true; var f = cardAfter; cardAfter = null; if (f) f(); }
  if (codeOv) { codeOv.addEventListener('click', function (e) { if (e.target === codeOv) closeCard(); }); document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCard(); }); }
  // right after a kid joins: one big, clear "save your code" card (once per player; the code stays in the profile sheet)
  function codeSeenKey(pl) { return 'optimal_kids_codeseen_' + String(pl.code || '').toLowerCase(); }
  function codeCard(after, force) {
    var pl = player();
    if (!pl || !pl.code || (!force && lsGet(codeSeenKey(pl), 0))) { if (after) after(); return false; }
    openCard(function (c) {
      c.classList.add('savecode');
      var op = el('img', 'sc-opti'); op.src = SPRB + 'opti-magnify.webp'; op.alt = ''; c.appendChild(op);
      c.appendChild(el('h3', null, TX.saveCodeH));
      var code = el('div', 'cc-code sc-code', pl.code); code.dir = 'auto'; c.appendChild(code);
      var ways = el('div', 'sc-ways');
      // way 1: screenshot or copy
      var w1 = el('div', 'sc-way w1'), n1 = el('span', 'sc-n', '1'); w1.appendChild(n1);
      var b1 = el('div', 'sc-body'); var t1 = el('b', null); var ci = el('i', 'ph-fill ph-camera'); ci.setAttribute('aria-hidden', 'true'); t1.appendChild(ci); t1.appendChild(document.createTextNode(TX.way1)); b1.appendChild(t1);
      var cp = btn(TX.copy, 'teal sm', function () { var done = function () { cp.lastChild.textContent = TX.copiedCode; }; try { navigator.clipboard.writeText(pl.code).then(done, done); } catch (e) { done(); } });
      b1.appendChild(cp); w1.appendChild(b1); ways.appendChild(w1);
      // way 2: a parent types an email and we send the code (parent signup, source kids_code, linked to this player)
      var w2 = el('div', 'sc-way w2'), n2 = el('span', 'sc-n', '2'); w2.appendChild(n2);
      var b2 = el('div', 'sc-body'); var t2 = el('b', null); var pi = el('i', 'ph-fill ph-envelope-simple'); pi.setAttribute('aria-hidden', 'true'); t2.appendChild(pi); t2.appendChild(document.createTextNode(TX.way2)); b2.appendChild(t2);
      if (lsGet('optimal_kids_parentmail', 0)) b2.appendChild(el('p', 'sc-sent', TX.mailSoon));
      else {
        var open = btn(TX.parentHere, 'soft sm', function () { open.remove(); b2.appendChild(parentMailForm(pl, function () { var s2 = c.querySelector('.sc-done'); if (s2) s2.focus(); })); }, null);
        b2.appendChild(open);
      }
      w2.appendChild(b2); ways.appendChild(w2); c.appendChild(ways);
      var acts = el('div', 'acts'); var done = btn(TX.savedIt, 'hi sc-done', closeCard); acts.appendChild(done); c.appendChild(acts);
      c.appendChild(el('small', 'sc-later', TX.codeLater));
    });
    lsSet(codeSeenKey(pl), 1); cardAfter = after || null;
    try { gtag('event', 'kids_code_shown'); } catch (e) {}
    return true;
  }
  // the parent's part of way 2. Only the parent fills this: email + consent. Uses the same signup as the parents corner.
  function parentMailForm(pl, onDone) {
    var f = el('form', 'sc-pform'); f.noValidate = true;
    f.appendChild(el('p', 'sc-forparent', TX.forParent));
    var em = el('input', 'g-in sc-email'); em.type = 'email'; em.inputMode = 'email'; em.autocomplete = 'email'; em.maxLength = 120; em.dir = 'ltr'; em.placeholder = TX.parentEmailPh; em.setAttribute('aria-label', TX.parentEmailPh); f.appendChild(em);
    var lb = el('label', 'sc-consent'), ck = el('input'); ck.type = 'checkbox'; lb.appendChild(ck); lb.appendChild(el('span', null, TX.parentConsent)); f.appendChild(lb);
    var go = el('button', 'kbtn hi sm', TX.sendCode); go.type = 'submit'; f.appendChild(go);
    var msg = el('p', 'sc-msg'); msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite'); f.appendChild(msg);
    setTimeout(function () { try { em.focus({ preventScroll: true }); } catch (e) {} }, 60);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); msg.className = 'sc-msg';
      var v = em.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { msg.textContent = TX.mailBad; msg.classList.add('bad'); em.focus(); return; }
      if (!ck.checked) { msg.textContent = TX.consentNeed; msg.classList.add('bad'); return; }
      if (!window.kidsSignup) { msg.textContent = TX.codeNet; msg.classList.add('bad'); return; }
      go.disabled = true;
      window.kidsSignup({ p_email: v, p_first_name: '', p_nickname: '', p_consent: true, p_lang: L, p_src: 'kids_code', p_token: pl.token }).then(function (d) {
        go.disabled = false;
        if (d && d.ok) { lsSet('optimal_kids_parentmail', 1); var ok = el('p', 'sc-sent', TX.mailSoon); f.replaceWith(ok); sfx('star'); try { gtag('event', 'kids_parent_signup', { src: 'kids_code' }); } catch (e) {} if (onDone) onDone(); return; }
        msg.textContent = d && d.err === 'email' ? TX.mailBad : TX.codeNet; msg.classList.add('bad');
      }, function () { go.disabled = false; msg.textContent = TX.codeNet; msg.classList.add('bad'); });
    });
    return f;
  }
  // show the code card as soon as the code is known (quick_join usually returns it; otherwise kids_my_code fills it in)
  var codeWaiting = null;
  function showCodeSoon(after) {
    if ((player() || {}).code) { codeCard(after); return; }
    codeWaiting = after || function () {}; ensureCode();
    setTimeout(function () { if (codeWaiting) { var f = codeWaiting; codeWaiting = null; f(); } }, 4000);   // no code yet: never block the kid
  }
  function restoreDialog() {
    openCard(function (c) {
      c.appendChild(icon('star', 'cc-ic')); c.appendChild(el('h3', null, TX.restoreH)); c.appendChild(el('p', null, TX.restoreP));
      var f = el('form', 'cc-form'); f.noValidate = true;
      var inp = el('input', 'g-in cc-in'); inp.type = 'text'; inp.maxLength = 20; inp.autocomplete = 'off'; inp.spellcheck = false; inp.dir = 'auto'; inp.placeholder = TX.codePh; inp.setAttribute('aria-label', TX.myCode);
      var go = el('button', 'kbtn hi', TX.restoreBtn); go.type = 'submit'; f.appendChild(inp); f.appendChild(go); c.appendChild(f);
      var msg = el('p', 'cc-msg'); msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite'); c.appendChild(msg);
      // forgot the code: the parent gets every code by email (kids_restore_by_parent_email; says "soon" until sql/2026-12-28-kids-signup-source.sql runs)
      var fp = el('details', 'cc-forgot'); var sm = el('summary', null, TX.forgotCode); fp.appendChild(sm);
      var pf = el('form', 'cc-form'); pf.noValidate = true;
      var pe = el('input', 'g-in cc-in'); pe.type = 'email'; pe.inputMode = 'email'; pe.autocomplete = 'email'; pe.dir = 'ltr'; pe.maxLength = 120; pe.placeholder = TX.parentEmailPh; pe.setAttribute('aria-label', TX.parentEmailPh);
      var pg = el('button', 'kbtn soft sm', TX.sendCode); pg.type = 'submit'; pf.appendChild(pe); pf.appendChild(pg); fp.appendChild(pf);
      var pm = el('p', 'cc-msg'); pm.setAttribute('role', 'status'); pm.setAttribute('aria-live', 'polite'); fp.appendChild(pm); c.appendChild(fp);
      pf.addEventListener('submit', function (e) {
        e.preventDefault(); var v = pe.value.trim(); pm.className = 'cc-msg';
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { pm.textContent = TX.mailBad; pm.classList.add('bad'); pe.focus(); return; }
        pg.disabled = true;
        rpc('kids_restore_by_parent_email', { p_email: v }).then(function (d) { pg.disabled = false; pm.textContent = d && d.ok ? TX.mailIfKnown : TX.parentEmail; }, function () { pg.disabled = false; pm.textContent = TX.parentEmail; });
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var v = inp.value.trim(); if (!v) { inp.focus(); return; }
        go.disabled = true; msg.textContent = '';
        rpc('kids_restore', { p_code: v }).then(function (d) {
          go.disabled = false;
          if (d && d.ok && d.token) {
            lsSet('optimal_kids_player', { token: d.token, nick: d.nickname, code: d.code || '' }); if (d.code) lsSet('optimal_kids_codeseen_' + String(d.code).toLowerCase(), 1);
            applyServer(d); loadLb(); SY.last = 0; sync(); sfx('star'); paintPlayer();
            c.innerHTML = ''; c.appendChild(icon('star', 'cc-ic')); c.appendChild(el('h3', null, TX.restored(d.nickname)));
            var ok = btn(TX.close, 'hi', closeCard); var a = el('div', 'acts'); a.appendChild(ok); c.appendChild(a); ok.focus();
            if (!ov.hidden && !(S && S.running)) menu();
            try { gtag('event', 'kids_restore'); } catch (e2) {}
            return;
          }
          msg.textContent = d && d.err === 'locked' ? TX.codeLocked : TX.codeBad; msg.className = 'cc-msg bad';
        }, function () { go.disabled = false; msg.textContent = TX.codeNet; msg.className = 'cc-msg bad'; });
      });
    });
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-code]')) codeCard(null, true);
    else if (e.target.closest('[data-havecode]')) restoreDialog();
  });
  window.kidsProgress = { sync: sync, episodeDone: episodeDone, restore: restoreDialog, local: localProgress };
  paintCode(); ensureCode(); if ((player() || {}).token) sync();

  /* ---------- who am I: header chip + hero card, join sheet, profile sheet ---------- */
  function paintPlayer() {
    var pl = player(), has = !!(pl && pl.token), n = starCount();
    document.querySelectorAll('[data-player]').forEach(function (b) {
      var hero = b.hasAttribute('data-hero'); b.classList.toggle('joined', has);
      var nm = b.querySelector('[data-pl-name]'), sh = b.querySelector('[data-pl-short]'), sub = b.querySelector('[data-pl-sub]'), st = b.querySelector('[data-pl-stars]'), ini = b.querySelector('[data-pl-ini]');
      if (nm) nm.textContent = has ? (hero ? TX.hi(pl.nick) : pl.nick) : TX.chipJoin;
      if (sh) sh.textContent = has ? pl.nick : TX.chipJoinShort;
      if (sub) sub.textContent = has ? TX.heroMeSub : TX.heroJoinSub;
      if (st) st.textContent = String(n);
      if (ini) ini.textContent = has ? (pl.nick || '?').slice(0, 1) : '';
      b.setAttribute('aria-label', has ? TX.myProfile + ': ' + pl.nick + ', ' + n + ' ' + TX.myStars : TX.chipJoin);
    });
  }
  window.kidsPaintPlayer = paintPlayer;
  function joinSheet() {
    openCard(function (c) {
      c.classList.add('joincard');
      var op = el('img', 'jc-opti'); op.src = SPRB + 'opti-wave.webp'; op.alt = ''; c.appendChild(op);
      c.appendChild(el('h3', null, TX.joinH)); c.appendChild(el('p', 'jc-p', TX.joinP));
      c.appendChild(joinForm({ noTitle: true, focus: true, where: 'sheet', joined: function () {
        function toGame() { var g = document.getElementById('game'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        if (codeOv.hidden || !c.isConnected || !c.querySelector('.g-nick')) { toGame(); return; }   // the code card already took the sheet's place
        var a = el('div', 'acts'); a.appendChild(btn(TX.letsPlay, 'hi', function () { closeCard(); var g = document.getElementById('game'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 'play')); c.appendChild(a);
      } }));
      var hc = el('p', 'jc-have'); hc.appendChild(document.createTextNode(TX.haveCodeQ + ' '));
      var lk = el('button', 'linkbtn', TX.haveCode); lk.type = 'button'; lk.addEventListener('click', restoreDialog); hc.appendChild(lk); c.appendChild(hc);
    });
  }
  function profileSheet() {
    var pl = player(); if (!pl || !pl.token) { joinSheet(); return; }
    ensureCode();
    var n = starCount();
    openCard(function (c) {
      c.classList.add('profcard');
      var av = el('div', 'pf-av', (pl.nick || '?').slice(0, 1)); c.appendChild(av);
      c.appendChild(el('h3', null, pl.nick));
      var stats = el('div', 'pf-stats');
      [['star', String(n), TX.myStars], ['gift', Math.min(n, 8) + '/8', TX.myStickers], ['trophy', String(G.best || 0), TX.best]].forEach(function (r) {
        var d = el('div', 'pf-stat'); d.appendChild(icon(r[0], 'gi')); d.appendChild(el('b', null, r[1])); d.appendChild(el('span', null, r[2])); stats.appendChild(d);
      });
      c.appendChild(stats);
      var strip = el('div', 'pf-stk');
      STICKER_IDS.forEach(function (id, i) { var d = el('span', 'pf-s' + (i < n ? ' got' : '')), im = el('img'); im.src = SPRB + id + '.webp'; im.alt = ''; d.appendChild(im); if (i >= n) d.appendChild(icon('lock', 'lk')); strip.appendChild(d); });
      c.appendChild(strip);
      if (n >= 8 && window.kidsCert) { var ca = el('div', 'acts'); ca.appendChild(btn(TX.cert, 'hi sm', function () { closeCard(); window.kidsCert(); }, 'trophy')); c.appendChild(ca); }
      var box2 = el('div', 'pf-code'); box2.appendChild(el('span', 'pf-code-k', TX.myCode));
      var code = el('b', 'cc-code', pl.code || TX.codeWait); code.dir = 'auto'; if (!pl.code) code.classList.add('wait'); box2.appendChild(code);
      if (pl.code) { var cp = btn(TX.copy, 'teal sm', function () { var done = function () { cp.lastChild.textContent = TX.copiedCode; }; try { navigator.clipboard.writeText(pl.code).then(done, done); } catch (e) { done(); } }); box2.appendChild(cp); }
      box2.appendChild(el('p', 'pf-save', TX.saveCode)); c.appendChild(box2);
      if (pl.code && !lsGet('optimal_kids_parentmail', 0)) { var pm2 = el('button', 'linkbtn pf-mail', TX.toParentMail); pm2.type = 'button'; pm2.addEventListener('click', function () { codeCard(null, true); }); c.appendChild(pm2); }
      var other = el('button', 'linkbtn', TX.otherDevice); other.type = 'button'; other.addEventListener('click', restoreDialog); c.appendChild(other);
    });
  }
  function refreshProfile() { if (codeOv && !codeOv.hidden && codeOv.querySelector('.profcard')) profileSheet(); }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-player]'); if (!b) return; e.preventDefault(); sfx('pop', .5); if ((player() || {}).token) profileSheet(); else joinSheet(); });
  window.kidsArcade = { select: selectGame, games: GAMES.map(function (g) { return { id: g.id, name: g.name[L], rule: g.rule[L], friend: g.friend }; }), join: joinSheet, profile: profileSheet };
  paintPlayer();

  /* ---------- QA hooks ---------- */
  window.OptiGame = {
    start: function (seed, mode, game) { lsSet('optimal_kids_howto', 1); lsSet('optimal_kids_askname', 1); GAMES.forEach(function (g) { lsSet('optimal_kids_intro_' + g.id, 1); }); if (game) window.__kidsGame = game; start(seed >>> 0, mode || 'free'); },
    state: function () { return S; }, items: function () { return ITEMS.filter(function (i) { return i.on; }); },
    step: function (n, d) { for (var i = 0; i < n && S && S.running; i++) { if (S.paused) nextStage(); update(STEP); } if (d !== false) draw(); },
    swipe: function (pts) { swipeId++; swipeHits = 0; var now = performance.now(); trail = pts.map(function (q, i) { return { x: q[0], y: q[1], t: now - (pts.length - i) * 12 }; }); for (var i = 1; i < pts.length; i++) slice(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); lastPt = { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] }; endSwipe(); },
    size: function () { return [W, H]; }, reset: function () { G.rounds = 0; saveG(); }
  };

  window.addEventListener('resize', layout);
  layout(); if (!curGame().builtin) selectGame(curGame().id); menu(); draw(); loadLb(); paintSnd(); paintHub();
  // browsers allow audio only after a tap: start the remembered sound on the first one
  document.addEventListener('pointerdown', function first() { document.removeEventListener('pointerdown', first, true); if (AU.on) { auInit(); if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume(); music(AU.want || 'music-menu'); } }, true);
  if (CH) setTimeout(function () { box.scrollIntoView({ block: 'center' }); }, 300);
})();
