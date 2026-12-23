/* אופטימל - רכיב נגישות עצמאי. בלי תלות חיצונית, נשמר במכשיר (localStorage). */
(function () {
  if (window.__optA11y) return; window.__optA11y = true;
  var ICONS = {"person-arms-spread": "<path d=\"M104,40a24,24,0,1,1,24,24A24,24,0,0,1,104,40ZM212,80H44c-12.87,0-16.71,17.5-5,22.9L96,128,73.13,214.93a12,12,0,0,0,21.75,10.14L128,168l33.12,57.07a12,12,0,0,0,21.75-10.14L160,128l57-25.1C228.69,97.5,224.85,80,212,80Z\" opacity=\"0.2\"/><path d=\"M160,40a32,32,0,1,0-32,32A32,32,0,0,0,160,40ZM128,56a16,16,0,1,1,16-16A16,16,0,0,1,128,56ZM231.5,87.71A19.62,19.62,0,0,0,212,72H44a20,20,0,0,0-8.38,38.16l.13.06,50.75,22.35-21,79.72A20,20,0,0,0,102,228.82l26-44.88,26,44.88a20,20,0,0,0,36.4-16.53l-21-79.72,50.75-22.35.13-.06A19.63,19.63,0,0,0,231.5,87.71Zm-17.8,7.9-56.93,25.07a8,8,0,0,0-4.51,9.36L175.13,217a7,7,0,0,0,.49,1.35,4,4,0,1,1-7.25,3.38c-.11-.22-.22-.43-.34-.63L134.92,164a8,8,0,0,0-13.84,0L88,221.06c-.12.2-.23.41-.34.63a4,4,0,1,1-7.25-3.38,7,7,0,0,0,.49-1.35L103.74,130a8,8,0,0,0-4.51-9.36L42.3,95.61A4,4,0,0,1,44,88H212a4,4,0,0,1,1.73,7.61Z\"/>", "text-aa": "<path d=\"M232,164c0,15.46-14.33,28-32,28s-32-12.54-32-28,14.33-28,32-28S232,148.54,232,164ZM34.82,152h90.36L80,56Z\" opacity=\"0.2\"/><path d=\"M87.24,52.59a8,8,0,0,0-14.48,0l-64,136a8,8,0,1,0,14.48,6.81L39.9,160h80.2l16.66,35.4a8,8,0,1,0,14.48-6.81ZM47.43,144,80,74.79,112.57,144ZM200,96c-12.76,0-22.73,3.47-29.63,10.32a8,8,0,0,0,11.26,11.36c3.8-3.77,10-5.68,18.37-5.68,13.23,0,24,9,24,20v3.22A42.76,42.76,0,0,0,200,128c-22.06,0-40,16.15-40,36s17.94,36,40,36a42.73,42.73,0,0,0,24-7.25,8,8,0,0,0,16-.75V132C240,112.15,222.06,96,200,96Zm0,88c-13.23,0-24-9-24-20s10.77-20,24-20,24,9,24,20S213.23,184,200,184Z\"/>", "circle-half": "<path d=\"M224,128a96,96,0,0,1-96,96V32A96,96,0,0,1,224,128Z\" opacity=\"0.2\"/><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24ZM40,128a88.11,88.11,0,0,1,80-87.63V215.63A88.11,88.11,0,0,1,40,128Zm96,87.63V40.37a88,88,0,0,1,0,175.26Z\"/>", "drop-half": "<path d=\"M208,144a80,80,0,0,1-80,80V16S208,72,208,144Z\" opacity=\"0.2\"/><path d=\"M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75ZM56,144c0-50,42.26-92.71,64-111.4V215.54A72.08,72.08,0,0,1,56,144Zm80,71.54V32.6C157.74,51.29,200,94,200,144A72.08,72.08,0,0,1,136,215.54Z\"/>", "link-simple": "<path d=\"M209.94,113.94l-96,96a48,48,0,0,1-67.88-67.88l96-96a48,48,0,0,1,67.88,67.88Z\" opacity=\"0.2\"/><path d=\"M165.66,90.34a8,8,0,0,1,0,11.32l-64,64a8,8,0,0,1-11.32-11.32l64-64A8,8,0,0,1,165.66,90.34ZM215.6,40.4a56,56,0,0,0-79.2,0L106.34,70.45a8,8,0,0,0,11.32,11.32l30.06-30a40,40,0,0,1,56.57,56.56l-30.07,30.06a8,8,0,0,0,11.31,11.32L215.6,119.6a56,56,0,0,0,0-79.2ZM138.34,174.22l-30.06,30.06a40,40,0,1,1-56.56-56.57l30.05-30.05a8,8,0,0,0-11.32-11.32L40.4,136.4a56,56,0,0,0,79.2,79.2l30.06-30.07a8,8,0,0,0-11.32-11.31Z\"/>", "text-t": "<path d=\"M200,56V184a16,16,0,0,1-16,16H72a16,16,0,0,1-16-16V56Z\" opacity=\"0.2\"/><path d=\"M208,56V88a8,8,0,0,1-16,0V64H136V192h24a8,8,0,0,1,0,16H96a8,8,0,0,1,0-16h24V64H64V88a8,8,0,0,1-16,0V56a8,8,0,0,1,8-8H200A8,8,0,0,1,208,56Z\"/>", "pause-circle": "<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\"0.2\"/><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM112,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Z\"/>", "cursor": "<path d=\"M213.66,201,201,213.66a8,8,0,0,1-11.31,0l-51.31-51.31a8,8,0,0,0-13,2.46l-17.82,46.41a8,8,0,0,1-14.85-.71L40.41,50.44a8,8,0,0,1,10-10L210.51,92.68a8,8,0,0,1,.71,14.85l-46.41,17.82a8,8,0,0,0-2.46,13l51.31,51.31A8,8,0,0,1,213.66,201Z\" opacity=\"0.2\"/><path d=\"M168,132.69,214.08,115l.33-.13A16,16,0,0,0,213,85.07L52.92,32.8A15.95,15.95,0,0,0,32.8,52.92L85.07,213a15.82,15.82,0,0,0,14.41,11l.78,0a15.84,15.84,0,0,0,14.61-9.59l.13-.33L132.69,168,184,219.31a16,16,0,0,0,22.63,0l12.68-12.68a16,16,0,0,0,0-22.63ZM195.31,208,144,156.69a16,16,0,0,0-26,4.93c0,.11-.09.22-.13.32l-17.65,46L48,48l159.85,52.2-45.95,17.64-.32.13a16,16,0,0,0-4.93,26h0L208,195.31Z\"/>", "frame-corners": "<path d=\"M224,56V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z\" opacity=\"0.2\"/><path d=\"M200,80v32a8,8,0,0,1-16,0V88H160a8,8,0,0,1,0-16h32A8,8,0,0,1,200,80ZM96,168H72V144a8,8,0,0,0-16,0v32a8,8,0,0,0,8,8H96a8,8,0,0,0,0-16ZM232,56V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM216,200V56H40V200H216Z\"/>", "arrows-out-line-vertical": "<path d=\"M216,32V224a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V32A16,16,0,0,1,56,16H200A16,16,0,0,1,216,32Z\" opacity=\"0.2\"/><path d=\"M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM101.66,53.66,120,35.31V96a8,8,0,0,0,16,0V35.31l18.34,18.35a8,8,0,0,0,11.32-11.32l-32-32a8,8,0,0,0-11.32,0l-32,32a8,8,0,0,0,11.32,11.32Zm52.68,148.68L136,220.69V160a8,8,0,0,0-16,0v60.69l-18.34-18.35a8,8,0,0,0-11.32,11.32l32,32a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Z\"/>", "arrow-counter-clockwise": "<path d=\"M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z\" opacity=\"0.2\"/><path d=\"M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L44.59,96H72a8,8,0,0,1,0,16H24a8,8,0,0,1-8-8V56a8,8,0,0,1,16,0V85.8L60.25,60A96,96,0,0,1,224,128Z\"/>", "cookie": "<path d=\"M224,128a96,96,0,1,1-96-96,48,48,0,0,0,48,48A48,48,0,0,0,224,128Z\" opacity=\"0.2\"/><path d=\"M164.49,163.51a12,12,0,1,1-17,0A12,12,0,0,1,164.49,163.51Zm-81-8a12,12,0,1,0,17,0A12,12,0,0,0,83.51,155.51Zm9-39a12,12,0,1,0-17,0A12,12,0,0,0,92.49,116.49Zm48-1a12,12,0,1,0,0,17A12,12,0,0,0,140.49,115.51ZM232,128A104,104,0,1,1,128,24a8,8,0,0,1,8,8,40,40,0,0,0,40,40,8,8,0,0,1,8,8,40,40,0,0,0,40,40A8,8,0,0,1,232,128Zm-16.31,7.39A56.13,56.13,0,0,1,168.5,87.5a56.13,56.13,0,0,1-47.89-47.19,88,88,0,1,0,95.08,95.08Z\"/>", "file-text": "<path d=\"M208,88H152V32Z\" opacity=\"0.2\"/><path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z\"/>", "x": "<path d=\"M216,56V200a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40H200A16,16,0,0,1,216,56Z\" opacity=\"0.2\"/><path d=\"M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z\"/>"};
  var EN = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;
  var S = document.currentScript;
  var BOTTOM = (S && S.getAttribute("data-bottom")) || "18";
  var T = EN ? {
    open: "Accessibility menu", title: "Accessibility", close: "Close",
    size: "Text size", contrast: "High contrast", gray: "Grayscale", links: "Highlight links",
    font: "Readable font", spacing: "Line spacing", motion: "Stop animations", cursor: "Large cursor",
    focus: "Focus outline", reset: "Reset all", statement: "Accessibility statement", cookies: "Cookie settings",
    on: "On", off: "Off", statementUrl: "/en/accessibility.html"
  } : {
    open: "תפריט נגישות", title: "נגישות", close: "סגירה",
    size: "גודל טקסט", contrast: "ניגודיות גבוהה", gray: "גווני אפור", links: "הדגשת קישורים",
    font: "גופן קריא", spacing: "ריווח שורות", motion: "עצירת אנימציות", cursor: "סמן גדול",
    focus: "מסגרת מיקוד", reset: "איפוס הכל", statement: "הצהרת נגישות", cookies: "הגדרות עוגיות",
    on: "פעיל", off: "כבוי", statementUrl: "/accessibility.html"
  };
  var KEY = "opt_a11y";
  var st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { st = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function ic(n, sz) { return '<svg aria-hidden="true" focusable="false" width="' + (sz || 22) + '" height="' + (sz || 22) + '" viewBox="0 0 256 256" fill="currentColor">' + ICONS[n] + "</svg>"; }

  var CUR = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 256 256"><path d="M44 32 L216 108 L140 132 L116 208 Z" fill="#000" stroke="#fff" stroke-width="14" stroke-linejoin="round"/></svg>');
  var css = [
    "#opt-a11y,#opt-a11y *{box-sizing:border-box;font-family:Heebo,Arial,sans-serif!important;letter-spacing:normal!important;zoom:1}",
    "#opt-a11y-btn{position:fixed;left:16px;bottom:" + BOTTOM + "px;z-index:2147483000;width:52px;height:52px;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:#1557c0;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35);padding:0}",
    "#opt-a11y-btn:focus-visible{outline:3px solid #ffd400;outline-offset:3px}",
    "#opt-a11y-panel{position:fixed;left:16px;bottom:calc(" + BOTTOM + "px + 64px);z-index:2147483001;width:min(340px,calc(100vw - 32px));max-height:calc(100vh - " + BOTTOM + "px - 90px);overflow:auto;background:#fff;color:#111;border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.45);padding:16px;direction:" + (EN ? "ltr" : "rtl") + "}",
    "#opt-a11y-panel[hidden]{display:none}",
    "#opt-a11y-panel h2{margin:0;font-size:18px;font-weight:700;color:#111}",
    ".oa-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}",
    ".oa-x{background:#f1f3f6;border:0;border-radius:10px;width:38px;height:38px;display:flex;align-items:center;justify-content:center;color:#111;cursor:pointer}",
    ".oa-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
    ".oa-t{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:84px;padding:12px 6px;border-radius:14px;border:2px solid #e3e7ee;background:#f7f8fa;color:#111;font-size:14px;font-weight:600;cursor:pointer;text-align:center;line-height:1.25}",
    ".oa-t[aria-pressed=true]{border-color:#1557c0;background:#e8f0fd;color:#0b3f94}",
    ".oa-t:focus-visible,.oa-x:focus-visible,.oa-foot button:focus-visible,.oa-foot a:focus-visible,.oa-size button:focus-visible{outline:3px solid #ffd400;outline-offset:2px}",
    ".oa-size{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:14px;background:#f7f8fa;border:2px solid #e3e7ee;font-size:14px;font-weight:600}",
    ".oa-size .oa-l{display:flex;align-items:center;gap:8px}",
    ".oa-size .oa-b{display:flex;gap:6px}",
    ".oa-size button{width:40px;height:40px;border-radius:10px;border:2px solid #cfd6e1;background:#fff;color:#111;font-size:18px;font-weight:700;cursor:pointer}",
    ".oa-size output{min-width:46px;text-align:center;font-variant-numeric:tabular-nums}",
    ".oa-foot{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}",
    ".oa-foot button,.oa-foot a{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:8px 10px;border-radius:12px;border:0;background:#f1f3f6;color:#111;font-size:13.5px;font-weight:600;text-decoration:none;cursor:pointer}",
    // ההתאמות עצמן - חלות על כל הדף חוץ מהרכיב
    "html.oa-links a{text-decoration:underline!important;text-underline-offset:3px}",
    "html.oa-links a:not(#opt-a11y a){outline:2px solid #ffd400;outline-offset:2px}",
    "html.oa-font body *:not(#opt-a11y):not(#opt-a11y *):not([class*=ph-]):not(i):not(svg *){font-family:Arial,Helvetica,sans-serif!important;letter-spacing:.01em!important}",
    "html.oa-spacing body *:not(#opt-a11y *){line-height:1.9!important}",
    "html.oa-spacing body p,html.oa-spacing body li{word-spacing:.12em!important}",
    "html.oa-motion *,html.oa-motion *::before,html.oa-motion *::after{animation-duration:0s!important;animation-iteration-count:1!important;transition:none!important;scroll-behavior:auto!important}",
    "html.oa-cursor,html.oa-cursor *{cursor:url(\"" + CUR + "\") 6 4,auto!important}",
    "html.oa-focus *:focus{outline:3px solid #ffd400!important;outline-offset:2px!important}",
    "html.oa-contrast body>*:not(#opt-a11y){filter:contrast(1.35) brightness(1.08)}",
    "html.oa-gray body>*:not(#opt-a11y){filter:grayscale(1)}",
    "html.oa-gray.oa-contrast body>*:not(#opt-a11y){filter:grayscale(1) contrast(1.35) brightness(1.08)}"
  ].join("\n");
  var style = document.createElement("style"); style.id = "opt-a11y-css"; style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  var TOGGLES = [["contrast", "circle-half"], ["gray", "drop-half"], ["links", "link-simple"], ["font", "text-t"],
    ["spacing", "arrows-out-line-vertical"], ["motion", "pause-circle"], ["cursor", "cursor"], ["focus", "frame-corners"]];
  var SIZES = [100, 110, 120, 135, 150];

  function apply() {
    var h = document.documentElement;
    TOGGLES.forEach(function (t) { h.classList.toggle("oa-" + t[0], !!st[t[0]]); });
    var z = st.size || 100;
    var b = document.body; if (b) { b.style.zoom = z === 100 ? "" : String(z / 100); }
    if (st.motion) document.querySelectorAll("video").forEach(function (v) { try { v.pause(); } catch (e) {} });
  }

  function build() {
    if (document.getElementById("opt-a11y")) return;
    var root = document.createElement("div"); root.id = "opt-a11y";
    var tiles = TOGGLES.map(function (t) {
      return '<button type="button" class="oa-t" data-k="' + t[0] + '" aria-pressed="false">' + ic(t[1], 24) + "<span>" + T[t[0]] + "</span></button>";
    }).join("");
    root.innerHTML =
      '<button type="button" id="opt-a11y-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="opt-a11y-panel" aria-label="' + T.open + '" title="' + T.open + '">' + ic("person-arms-spread", 30) + "</button>" +
      '<div id="opt-a11y-panel" role="dialog" aria-modal="false" aria-labelledby="oa-title" hidden>' +
        '<div class="oa-head"><h2 id="oa-title">' + T.title + '</h2><button type="button" class="oa-x" aria-label="' + T.close + '">' + ic("x", 20) + "</button></div>" +
        '<div class="oa-grid">' +
          '<div class="oa-size" role="group" aria-label="' + T.size + '"><span class="oa-l">' + ic("text-aa", 22) + T.size + '</span><span class="oa-b"><button type="button" data-s="-1" aria-label="' + T.size + ' -">−</button><output aria-live="polite">100%</output><button type="button" data-s="1" aria-label="' + T.size + ' +">+</button></span></div>' +
          tiles +
        "</div>" +
        '<div class="oa-foot"><button type="button" class="oa-reset">' + ic("arrow-counter-clockwise", 18) + T.reset + "</button>" +
          '<button type="button" class="oa-cookies">' + ic("cookie", 18) + T.cookies + "</button>" +
          '<a href="' + T.statementUrl + '">' + ic("file-text", 18) + T.statement + "</a></div>" +
      "</div>";
    document.documentElement.appendChild(root); // מחוץ ל-body כדי שהגדלת הטקסט לא תזיז את התפריט
    var btn = root.querySelector("#opt-a11y-btn"), panel = root.querySelector("#opt-a11y-panel");
    function sync() {
      root.querySelectorAll(".oa-t").forEach(function (b) { b.setAttribute("aria-pressed", st[b.getAttribute("data-k")] ? "true" : "false"); });
      root.querySelector("output").textContent = (st.size || 100) + "%";
    }
    function open(v) {
      panel.hidden = !v; btn.setAttribute("aria-expanded", v ? "true" : "false");
      if (v) { var f = panel.querySelector(".oa-x"); f && f.focus(); } else btn.focus();
    }
    btn.addEventListener("click", function () { open(panel.hidden); });
    root.querySelector(".oa-x").addEventListener("click", function () { open(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) open(false); });
    document.addEventListener("click", function (e) { if (!panel.hidden && !root.contains(e.target)) { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
    root.querySelectorAll(".oa-t").forEach(function (b) {
      b.addEventListener("click", function () { var k = b.getAttribute("data-k"); st[k] = !st[k]; save(); apply(); sync(); });
    });
    root.querySelectorAll(".oa-size button").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = SIZES.indexOf(st.size || 100); if (i < 0) i = 0;
        i = Math.max(0, Math.min(SIZES.length - 1, i + Number(b.getAttribute("data-s"))));
        st.size = SIZES[i]; save(); apply(); sync();
      });
    });
    root.querySelector(".oa-reset").addEventListener("click", function () { st = {}; save(); apply(); sync(); });
    root.querySelector(".oa-cookies").addEventListener("click", function () {
      open(false); if (window.OptConsent) window.OptConsent.open(); else location.href = (EN ? "/en" : "") + "/privacy.html#cookies";
    });
    sync();
  }
  function init() { apply(); build(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
