/* אופטימל - הסכמה לעוגיות + טעינת תגי מדידה ופרסום.
   חייב להיטען לפני קוד ה-gtag של הדף.
   data-scope="app" באפליקציה: רק סטטיסטיקה, ולעולם לא פיקסלים של פרסום (יש שם מידע רפואי). */
(function () {
  if (window.OptConsent) return;
  var CFG = {
    ga4: "G-X2NYQF1KZH",
    metaPixel: "",   // מזהה הפיקסל של מטא - ימולא כשיתקבל
    googleAds: ""    // AW-XXXXXXXXX - ימולא כשיתקבל
  };
  var S = document.currentScript;
  var SCOPE = (S && S.getAttribute("data-scope")) || "site";
  var EN = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;
  var KEY = "opt_consent";
  var T = EN ? {
    title: "Cookies on this site",
    body: SCOPE === "app"
      ? "We use necessary cookies to keep you signed in, and with your permission anonymous statistics to improve the service. Your health data is never shared with advertising platforms."
      : "We use necessary cookies, and with your permission statistics and advertising cookies (Google, Meta) to measure and improve our campaigns. Your health data is never shared with advertising platforms.",
    all: "Accept all", necessary: "Necessary only", custom: "Choose", save: "Save choice",
    a: "Statistics (Google Analytics)", m: "Advertising (Google Ads, Meta)", policy: "Privacy policy", policyUrl: "/en/privacy.html#cookies"
  } : {
    title: "עוגיות באתר",
    body: SCOPE === "app"
      ? "אנחנו משתמשים בעוגיות הכרחיות לשמירת ההתחברות, ובאישורך גם בנתונים סטטיסטיים אנונימיים לשיפור השירות. נתוני הבריאות שלך לעולם לא מועברים לפלטפורמות פרסום."
      : "אנחנו משתמשים בעוגיות הכרחיות, ובאישורך גם בעוגיות סטטיסטיקה ופרסום (גוגל, מטא) כדי למדוד ולשפר את הפרסום שלנו. נתוני הבריאות שלך לעולם לא מועברים לפלטפורמות פרסום.",
    all: "מאשר הכל", necessary: "רק הכרחיות", custom: "בחירה", save: "שמירת הבחירה",
    a: "סטטיסטיקה (Google Analytics)", m: "פרסום (Google Ads, מטא)", policy: "מדיניות פרטיות", policyUrl: "/privacy.html#cookies"
  };

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  var c = null;
  try { c = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { c = null; }
  if (SCOPE === "app" && c) c.m = false;

  function modes(x) {
    return {
      analytics_storage: x && x.a ? "granted" : "denied",
      ad_storage: x && x.m ? "granted" : "denied",
      ad_user_data: x && x.m ? "granted" : "denied",
      ad_personalization: x && x.m ? "granted" : "denied"
    };
  }
  var d = modes(c); d.wait_for_update = 500;
  window.gtag("consent", "default", d);
  window.gtag("set", "ads_data_redaction", true);

  var adsLoaded = false;
  function loadAds() {
    if (adsLoaded || SCOPE === "app" || !c || !c.m) return;
    adsLoaded = true;
    if (CFG.googleAds) window.gtag("config", CFG.googleAds);
    if (CFG.metaPixel) {
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", CFG.metaPixel);
      window.fbq("track", "PageView");
    }
  }
  // לחיצה על כפתור התחלה - אירוע כללי בלבד, בלי שום מידע אישי או רפואי
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="/app"]');
    if (!a || SCOPE === "app" || !c || !c.m) return;
    try { if (window.fbq) window.fbq("trackCustom", "ClickStart"); } catch (x) {}
  }, true);

  function store(a, m) {
    c = { v: 1, a: !!a, m: SCOPE === "app" ? false : !!m, t: new Date().toISOString().slice(0, 10) };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    window.gtag("consent", "update", modes(c));
    loadAds();
    hide();
  }

  var css = [
    "#opt-cc{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483100;max-width:560px;margin:0 auto;background:#fff;color:#111;border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.45);padding:18px;direction:" + (EN ? "ltr" : "rtl") + ";font-family:Heebo,Arial,sans-serif}",
    "#opt-cc h2{margin:0 0 6px;font-size:17px;font-weight:700;color:#111}",
    "#opt-cc p{margin:0 0 12px;font-size:14px;line-height:1.6;color:#2b3442}",
    "#opt-cc p a{color:#0b3f94;text-decoration:underline}",
    "#opt-cc .cc-b{display:flex;flex-wrap:wrap;gap:8px}",
    "#opt-cc button{flex:1 1 30%;min-height:44px;padding:8px 12px;border-radius:12px;font-size:14.5px;font-weight:700;cursor:pointer;font-family:inherit}",
    "#opt-cc .cc-p{background:#0f7d72;color:#fff;border:2px solid #0f7d72}",
    "#opt-cc .cc-s{background:#fff;color:#111;border:2px solid #b9c2cf}",
    "#opt-cc button:focus-visible,#opt-cc a:focus-visible,#opt-cc input:focus-visible{outline:3px solid #ffd400;outline-offset:2px}",
    "#opt-cc .cc-o{display:none;margin:0 0 12px;padding:10px 12px;background:#f5f7fa;border-radius:12px}",
    "#opt-cc.cc-open .cc-o{display:block}",
    "#opt-cc label{display:flex;align-items:center;gap:10px;font-size:14px;padding:6px 0;color:#111}",
    "#opt-cc input{width:20px;height:20px;accent-color:#0f7d72}"
  ].join("\n");

  var el = null;
  function hide() { if (el) el.remove(); el = null; }
  function show() {
    if (el) return;
    if (!document.getElementById("opt-cc-css")) {
      var s = document.createElement("style"); s.id = "opt-cc-css"; s.textContent = css; document.head.appendChild(s);
    }
    el = document.createElement("div"); el.id = "opt-cc";
    el.setAttribute("role", "dialog"); el.setAttribute("aria-labelledby", "opt-cc-t"); el.setAttribute("aria-describedby", "opt-cc-d");
    var ads = SCOPE === "app" ? "" : '<label><input type="checkbox" id="opt-cc-m"' + (c && c.m ? " checked" : "") + ">" + T.m + "</label>";
    el.innerHTML = '<h2 id="opt-cc-t">' + T.title + '</h2><p id="opt-cc-d">' + T.body + ' <a href="' + T.policyUrl + '">' + T.policy + "</a></p>" +
      '<div class="cc-o"><label><input type="checkbox" id="opt-cc-a"' + (c && c.a ? " checked" : "") + ">" + T.a + "</label>" + ads + "</div>" +
      '<div class="cc-b"><button type="button" class="cc-p" data-x="all">' + T.all + '</button><button type="button" class="cc-s" data-x="nec">' + T.necessary + '</button><button type="button" class="cc-s" data-x="cus">' + T.custom + "</button></div>";
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var x = b.getAttribute("data-x");
      if (x === "all") store(true, true);
      else if (x === "nec") store(false, false);
      else if (x === "cus") { el.classList.add("cc-open"); b.textContent = T.save; b.setAttribute("data-x", "save"); var f = el.querySelector("#opt-cc-a"); f && f.focus(); }
      else if (x === "save") { var m = el.querySelector("#opt-cc-m"); store(el.querySelector("#opt-cc-a").checked, m ? m.checked : false); }
    });
  }

  window.OptConsent = { open: function () { hide(); show(); }, get: function () { return c; } };
  loadAds();
  function init() { if (!c) show(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
