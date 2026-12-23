# Builds /guide/ and /en/guide/ from content_he.py / content_en.py
import os, re, json, sys, html as _html
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.dirname(__file__))
import content_he, content_en
base = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
CSS = base[base.index('<style>'):base.index('</style>') + len('</style>')]
FAVICON = re.search(r'<link rel="icon"[^>]*>', base).group(0)
BRAND_SVG = base[base.index('<svg width="34"'):base.index('</svg>', base.index('<svg width="34"')) + 6]
SITE = 'https://optimal.a-webm.com'
TODAY = '2026-12-23'
FIRST_PUBLISHED = '2026-12-20'
# guides Dr. Keret reviewed (corrections applied) - only these get the "reviewed by" line
REVIEWED = {'normal-vs-optimal-range','fatty-liver-masld-markers','hs-crp','hba1c','vitamin-d',
            'fruit-vegetable-servings','fermented-foods','eating-window','home-blood-pressure'}
DAN_BIO = {
 'he': 'ד״ר דן קרת הוא רופא עם יותר מ-30 שנות ניסיון קליני: בוגר לימודי רפואה של הטכניון (1987), דוקטור לרפואה בהצטיינות, ובעל תואר דוקטור לרפואה נטורופתית מאוניברסיטת באסטיר שבארה״ב (1991). לאורך השנים עבד במרפאה לרפואה משלימה בבית חולים, הכשיר מטפלים, הרצה בפני רופאים והוביל קבוצות מטופלים בתחומי מחלות לב, סוכרת ויתר לחץ דם. באופטימל הוא השותף הקליני המייסד: הטווחים המיטביים, ההסברים וההמלצות במערכת נקבעים ומאושרים על ידו.',
 'en': 'Dr. Dan Keret is a physician with more than 30 years of clinical experience: a graduate of the Technion medical school (1987), MD with honors, and holder of a doctorate in naturopathic medicine from Bastyr University in the US (1991). Over the years he worked in a hospital clinic for integrative medicine, trained practitioners, lectured to physicians and led patient groups in heart disease, diabetes and hypertension. At Optimal he is the founding clinical partner: the optimal ranges, explanations and recommendations in the system are set and approved by him.'}

EXTRA = """<style>
.dan { display: flex; gap: 14px; align-items: flex-start; background: rgba(62,201,184,.07); border-radius: 18px; padding: 14px 16px; margin: 0 0 22px; }
.dan img { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; flex: none; }
.dan .dn { font-weight: 700; color: var(--ink); font-size: 15px; }
.dan .dt { font-size: 13px; color: var(--soft); margin-top: 2px; line-height: 1.6; }
.dan .dt b { color: var(--hi); font-weight: 700; }
.dan details { margin-top: 6px; }
.dan summary { cursor: pointer; font-size: 13px; color: var(--hi); font-weight: 600; list-style: none; display: inline-flex; align-items: center; gap: 5px; }
.dan summary::-webkit-details-marker { display: none; }
.dan details p { font-size: 13.5px; line-height: 1.8; color: var(--soft); margin: 8px 0 0; }
.tdan { display: flex; gap: 10px; align-items: center; margin-top: 18px; font-size: 12.5px; color: var(--soft); line-height: 1.5; }
.tdan img { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; flex: none; }
.art { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 48px; align-items: start; padding-top: 40px; padding-bottom: 70px; }
.art main { min-width: 0; }
.crumbs { font-size: 12.5px; color: var(--muted); margin-bottom: 18px; }
.crumbs a { color: var(--soft); } .crumbs a:hover { color: var(--hi); }
.art h1 { font-size: clamp(30px, 4.2vw, 44px); margin-bottom: 14px; }
.meta { display: flex; flex-wrap: wrap; gap: 14px; font-size: 12.5px; color: var(--muted); margin-bottom: 22px; }
.meta span { display: inline-flex; align-items: center; gap: 6px; }
.meta i { color: var(--hi); font-size: 15px; }
.summary { background: linear-gradient(140deg, rgba(91,214,224,.10), rgba(46,196,154,.04)); border: 1px solid rgba(62,201,184,.3);
  border-radius: 20px; padding: 20px 22px; font-size: 16px; line-height: 1.85; color: var(--ink); margin-bottom: 30px; }
.body h2 { font-size: clamp(22px, 2.6vw, 28px); margin: 40px 0 12px; scroll-margin-top: 84px; }
.body p { color: var(--soft); font-size: 16.5px; line-height: 1.95; margin-bottom: 16px; }
.body p b, .body li b { color: var(--ink); }
.body a { color: var(--hi); text-decoration: underline; text-underline-offset: 3px; }
.body sup a { text-decoration: none; font-size: 11px; font-weight: 700; padding: 0 2px; }
.body .muted { font-size: 13.5px; color: var(--muted); }
.body .list { margin: 0 0 18px; padding-inline-start: 22px; color: var(--soft); font-size: 16px; line-height: 1.9; }
.body .list li { margin-bottom: 6px; }
.tbl { overflow-x: auto; margin: 8px 0 18px; border: 1px solid var(--line); border-radius: 16px; }
.tbl table { width: 100%; border-collapse: collapse; font-size: 14.5px; min-width: 480px; }
.tbl th { text-align: start; background: rgba(62,201,184,.08); color: var(--ink); font-weight: 700; padding: 12px 14px; }
.tbl td { padding: 11px 14px; border-top: 1px solid var(--hair); color: var(--soft); vertical-align: top; }
.callout { display: flex; gap: 12px; background: var(--paper); border-radius: 18px; padding: 16px 18px; margin: 8px 0 18px;
  color: var(--soft); font-size: 15px; line-height: 1.8; }
.callout i { color: var(--hi); font-size: 24px; flex-shrink: 0; }
.callout b { color: var(--ink); }
.cta-card { display: flex; align-items: center; justify-content: space-between; gap: 18px; flex-wrap: wrap; margin: 26px 0;
  background: linear-gradient(168deg, #16294A 0%, #0E1B33 70%); border: 1px solid rgba(62,201,184,.35); border-radius: 22px; padding: 22px 24px; }
.cta-card b { display: block; font-family: var(--serif); font-size: 19px; color: var(--ink); }
.cta-card span { display: block; font-size: 14px; color: var(--soft); margin-top: 4px; max-width: 520px; line-height: 1.7; }
.body .cta-card a.btn { text-decoration: none; color: #0A2620; }
figure { margin: 24px 0; text-align: center; }
figure img { width: 100%; border-radius: 22px; border: 1.5px solid #2A3A57; box-shadow: 0 24px 60px rgba(0,0,0,.45); }
figcaption { font-size: 13px; color: var(--muted); margin-top: 10px; }
.toc { position: sticky; top: 84px; background: var(--paper); border: 1px solid var(--hair); border-radius: 20px; padding: 18px 18px 14px; }
.toc b { display: block; font-size: 12px; letter-spacing: .1em; color: var(--hi); margin-bottom: 10px; }
.toc a { display: block; font-size: 13.5px; color: var(--soft); padding: 6px 0; line-height: 1.45; }
.toc a:hover { color: var(--hi); }
.toc .tcta { margin-top: 14px; width: 100%; }
.refs { margin-top: 40px; padding-top: 22px; border-top: 1px solid var(--hair); }
.refs h2 { margin-top: 0; }
.refs ol { padding-inline-start: 22px; color: var(--muted); font-size: 13.5px; line-height: 1.8; }
.refs a { color: var(--soft); text-decoration: underline; text-underline-offset: 2px; direction: ltr; unicode-bidi: plaintext; }
.related { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 22px; }
.rcard { display: block; background: var(--paper); border: 1px solid var(--hair); border-radius: 18px; padding: 18px; transition: all .2s var(--ease); }
.rcard:hover { border-color: rgba(62,201,184,.45); transform: translateY(-3px); }
.rcard i { color: var(--hi); font-size: 24px; }
.rcard .ch { display: block; height: 64px; width: auto; max-width: 84px; object-fit: contain; filter: drop-shadow(0 6px 14px rgba(0,0,0,.35)); transition: transform .25s var(--ease); }
.rcard:hover .ch { transform: translateY(-3px) rotate(-3deg); }
.hubgrid .rcard .ch { height: 84px; max-width: 110px; }
.ahero { display: flex; align-items: flex-end; gap: 18px; }
.ahero .ach { height: 120px; width: auto; flex: none; filter: drop-shadow(0 10px 22px rgba(0,0,0,.4)); }
@media (max-width: 720px) { .ahero .ach { height: 84px; } }
.rcard b { display: block; font-size: 15px; margin-top: 8px; line-height: 1.5; }
.rcard span { display: block; font-size: 12.5px; color: var(--muted); margin-top: 6px; }
.hubgrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 20px; }
.hubgrid .rcard { padding: 24px 22px; }
.hubgrid .rcard p { font-size: 13.5px; color: var(--muted); margin-top: 8px; line-height: 1.7; }
.lsw { font-size: 12px; font-weight: 700; color: var(--muted); border: 1px solid var(--line); border-radius: 10px; padding: 5px 10px; margin-inline-end: 10px; }
.lsw:hover { color: var(--hi); border-color: var(--hi); }
.mnav .lsw { display: inline-block; margin: 6px 0 0; }
.next { margin-top: 34px; }
.next h2 { font-size: 22px; margin-bottom: 6px; }
.next .nl { color: var(--soft); font-size: 15px; line-height: 1.8; margin-bottom: 14px; }
.next .nl a { color: var(--hi); text-decoration: underline; text-underline-offset: 3px; }
.chips { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px; }
.chip { display: flex; align-items: center; gap: 10px; background: rgba(62,201,184,.07); border-radius: 14px; padding: 12px 14px; color: var(--ink); font-size: 14.5px; font-weight: 600; line-height: 1.45; transition: background .2s var(--ease); }
.chip:hover { background: rgba(62,201,184,.14); }
.chip i { color: var(--hi); font-size: 21px; flex: none; }
.chip img { width: 36px; height: 36px; object-fit: contain; flex: none; }
.chip small { display: block; font-size: 12px; color: var(--muted); font-weight: 500; }
@media (max-width: 1020px) {
  .chips { grid-template-columns: 1fr; }
  .art { grid-template-columns: 1fr; gap: 0; padding-top: 26px; }
  .body .tbl table { font-size: 13.5px; }
  .toc { display: none; }
  .related, .hubgrid { grid-template-columns: 1fr; }
  .cta-card { flex-direction: column; align-items: flex-start; }
}
</style>"""

def head(lang, title, desc, url, schema, alt_he, alt_en):
    title = _html.escape(title, quote=False).replace('"', '&quot;'); desc = _html.escape(desc, quote=False).replace('"', '&quot;')
    return f'''<!doctype html>
<html lang="{lang}" dir="{'rtl' if lang=='he' else 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0A111E">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="he" href="{alt_he}">
<link rel="alternate" hreflang="en" href="{alt_en}">
<link rel="alternate" hreflang="x-default" href="{alt_he}">
<meta property="og:type" content="article">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/img-clinic/dash{'' if lang=='he' else '-en'}.jpg">
<meta property="og:locale" content="{'he_IL' if lang=='he' else 'en_US'}">
{FAVICON}
<script src="/consent.js"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-X2NYQF1KZH"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-X2NYQF1KZH');</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@500;700;900&family=Heebo:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.1.1/src/duotone/style.css">
{''.join(f'<script type="application/ld+json">{json.dumps(s, ensure_ascii=False)}</script>' for s in schema)}
{CSS}
{EXTRA}
<script src="/a11y.js" defer data-bottom="30"></script>
</head>
<body>'''

def header(lang, alt=''):
    he = lang == 'he'
    g = '/guide/' if he else '/en/guide/'
    links = [(g, 'מדריכים' if he else 'Guides'), ('/clinics/' if he else '/en/clinics/', 'לקליניקות' if he else 'For clinics'),
             ('/calc/' if he else '/en/calc/', 'מחשבונים' if he else 'Calculators'), ('/' if he else '/en/', 'אופטימל' if he else 'Optimal')]
    sw = (f'<a class="lsw" href="{alt}" lang="en" hreflang="en">EN</a>' if he else f'<a class="lsw" href="{alt}" lang="he" hreflang="he">עברית</a>') if alt else ''
    nav = ''.join(f'<a href="{h}">{t}</a>' for h, t in links)
    return f'''<header><div class="wrap nav">
  <a class="brand" href="{'/' if he else '/en/'}" aria-label="Optimal">{BRAND_SVG}<span><b>{'אופטימל' if he else 'Optimal'}</b><small>{'מדריכים' if he else 'GUIDES'}</small></span></a>
  <nav class="links">{nav}</nav>
  <div class="cta">{sw}<a class="btn btn-hi btn-sm" href="/app/">{'כניסה לאפליקציה' if he else 'Open the app'}</a></div>
  <button class="burger" id="burger" aria-label="menu"><i class="ph-duotone ph-list" style="font-size:21px"></i></button>
</div></header>
<nav class="mnav" id="mnav">{nav}{sw}</nav>'''

def footer(lang):
    he = lang == 'he'
    return f'''<footer><div class="wrap foot">
  <div class="brand"><span><b style="font-family:var(--serif);font-size:16px">{'אופטימל' if he else 'Optimal'}</b></span></div>
  <div class="fine">{'המידע באתר כללי, נועד להכוונה בתחום הרפואה המונעת ואינו מהווה ייעוץ רפואי, אבחנה או טיפול. בכל שאלה רפואית יש להתייעץ עם רופא.' if he else 'Information on this site is general, intended for preventive-health guidance, and is not medical advice, diagnosis or treatment. Consult a doctor with any medical question.'}<br>
  <a href="{'/guide/' if he else '/en/guide/'}" style="color:var(--muted)">{'מדריכים' if he else 'Guides'}</a> ·
  <a href="{'/calc/' if he else '/en/calc/'}" style="color:var(--muted)">{'מחשבונים' if he else 'Calculators'}</a> ·
  <a href="{'/clinics/' if he else '/en/clinics/'}" style="color:var(--muted)">{'לקליניקות' if he else 'For clinics'}</a> ·
  <a href="{'' if he else '/en'}/terms.html" style="color:var(--muted)">{'תקנון' if he else 'Terms'}</a> ·
  <a href="{'' if he else '/en'}/privacy.html" style="color:var(--muted)">{'פרטיות' if he else 'Privacy'}</a> ·
  <a href="{'' if he else '/en'}/accessibility.html" style="color:var(--muted)">{'נגישות' if he else 'Accessibility'}</a><br>
  {'© אופטימל מבית A-WEB 2026 · כל הזכויות שמורות' if he else '© Optimal by A-WEB 2026 · All rights reserved'}</div>
</div></footer>
<script>(function(){{var b=document.getElementById('burger'),m=document.getElementById('mnav');b.addEventListener('click',function(){{m.classList.toggle('open')}});
document.querySelectorAll('.rv').forEach(function(e){{e.classList.add('in')}});}})();</script>
</body></html>'''

PILLARS = ['how-to-read-blood-tests', 'normal-vs-optimal-range', 'blood-test-tracking-clinic']
CALCS = {'he': {'diabetes-risk': ('מחשבון סיכון לסוכרת סוג 2', 'drop'), 'homa-ir': ('מחשבון HOMA-IR לתנגודת אינסולין', 'gauge'), 'trig-hdl': ('מחשבון יחס טריגליצרידים ל-HDL', 'chart-line-up'),
                'ldl': ('מחשבון LDL ו-Non-HDL', 'heartbeat'), 'waist-height': ('מחשבון יחס מותניים לגובה', 'ruler')},
         'en': {'diabetes-risk': ('Type 2 diabetes risk calculator', 'drop'), 'homa-ir': ('HOMA-IR insulin resistance calculator', 'gauge'), 'trig-hdl': ('Triglyceride-to-HDL ratio calculator', 'chart-line-up'),
                'ldl': ('LDL and non-HDL calculator', 'heartbeat'), 'waist-height': ('Waist-to-height ratio calculator', 'ruler')}}
CALC_FOR = {'insulin-resistance-markers': ['homa-ir', 'trig-hdl', 'diabetes-risk'], 'hba1c': ['diabetes-risk', 'homa-ir'], 'ldl-cholesterol': ['ldl', 'trig-hdl'],
            'apob': ['ldl'], 'lpa': ['ldl'], 'triglycerides': ['trig-hdl', 'ldl'], 'fatty-liver-masld-markers': ['waist-height', 'trig-hdl'], 'hs-crp': ['waist-height', 'ldl'],
            'eating-window': ['homa-ir', 'waist-height'], 'home-blood-pressure': ['waist-height'], 'fruit-vegetable-servings': ['waist-height'], 'fermented-foods': ['waist-height'],
            'vitamin-d': ['diabetes-risk'], 'ferritin': ['trig-hdl'], 'tsh': ['ldl'], 'creatinine-egfr': ['diabetes-risk']}

def next_block(lang, a, arts):
    he = lang == 'he'; gbase = '/guide/' if he else '/en/guide/'; cbase = '/calc/' if he else '/en/calc/'
    slug = a['slug']
    calcs = list(CALCS[lang]) if slug in PILLARS else CALC_FOR.get(slug, [])
    gchip = lambda r: f'<a class="chip" href="{gbase}{r}.html"><img src="/img-opti/g/{r}.webp" alt="" width="36" height="36" loading="lazy"><span>{arts[r]["h1"]}</span></a>'
    cchip = lambda c: f'<a class="chip" href="{cbase}{c}.html"><i class="ph-duotone ph-{CALCS[lang][c][1]}"></i><span>{CALCS[lang][c][0]}<small>{"חינם, בלי הרשמה" if he else "Free, no signup"}</small></span></a>'
    if slug in PILLARS:
        guides = [x['slug'] for x in arts.values() if x['slug'] != slug and x['group'] == 'b2c' and x['slug'] not in a['related']]
        gl = f'<h2>{"כל המדריכים בסדרה" if he else "Every guide in the series"}</h2><div class="chips">' + ''.join(gchip(r) for r in guides) + '</div>'
    else:
        ps = [p for p in PILLARS[:2] if p != slug]
        gl = f'<h2>{"להתחיל מהבסיס" if he else "Start with the basics"}</h2><div class="chips">' + ''.join(gchip(p) for p in ps) + '</div>'
    cl = (f'<h2>{"מחשבונים חינמיים" if he else "Free calculators"}</h2><div class="chips">' + ''.join(cchip(c) for c in calcs) + '</div>') if calcs else ''
    if a['group'] == 'b2b':
        land = (f'<p class="nl">רוצים לראות את זה עובד אצלכם? <a href="/clinics/">אופטימל לקליניקות: מעקב בדיקות הדם של כל המטופלים במסך אחד</a>.</p>' if he else
                f'<p class="nl">Want to see it working in your practice? <a href="/en/clinics/">Optimal for clinics: every patient\'s blood tests on one screen</a>.</p>')
    else:
        land = (f'<p class="nl">אופטימל קוראת את דף התוצאות מהקופה מצילום, ועוקבת אחרי כל המדדים האלה לאורך שנים מול טווחים מיטביים. <a href="/">איך אופטימל עוקבת אחרי בדיקות הדם שלך</a>.</p>' if he else
                f'<p class="nl">Optimal reads your kupa results page from a photo and tracks all these markers across years against optimal ranges. <a href="/en/">See how Optimal tracks your blood tests</a>.</p>')
    return f'<section class="next">{gl}{cl}{land}<p class="nl"><a href="{cbase}">{"לכל המחשבונים" if he else "All health calculators"}</a> · <a href="{gbase}">{"לכל המדריכים" if he else "All guides"}</a></p></section>'

def build(lang, mod):
    he = lang == 'he'
    gbase = '/guide/' if he else '/en/guide/'
    arts = {a['slug']: a for a in mod.ARTICLES}
    out_dir = os.path.join(ROOT, gbase.strip('/'))
    os.makedirs(out_dir, exist_ok=True)
    DAN_PERSON = {l: {"@type": "Person", "name": "ד״ר דן קרת" if l == 'he' else "Dr. Dan Keret", "jobTitle": "רופא, השותף הקליני של אופטימל" if l == 'he' else "Physician, Optimal's clinical partner",
        "image": SITE + "/dr-dan.jpg", "description": DAN_BIO[l], "alumniOf": [{"@type": "CollegeOrUniversity", "name": "Technion - Israel Institute of Technology"}, {"@type": "CollegeOrUniversity", "name": "Bastyr University"}]} for l in ('he', 'en')}
    urls = []
    for a in mod.ARTICLES:
        url = f"{SITE}{gbase}{a['slug']}.html"; urls.append(url)
        alt_he = f"{SITE}/guide/{a['slug']}.html"; alt_en = f"{SITE}/en/guide/{a['slug']}.html"
        schema = [
          {"@context": "https://schema.org", "@type": "Article", "headline": a['h1'], "description": a['desc'], "inLanguage": lang,
           "datePublished": a.get('published', FIRST_PUBLISHED), "dateModified": TODAY, "mainEntityOfPage": url,
           "author": {"@type": "Organization", "name": "Optimal", "url": SITE + "/"}, "publisher": {"@type": "Organization", "name": "Optimal by A-WEB", "logo": {"@type": "ImageObject", "url": SITE + "/icons/icon-512.png"}},
           **({"reviewedBy": DAN_PERSON[lang], "lastReviewed": "2026-12-22"} if a['slug'] in REVIEWED else {}),
           "image": f"{SITE}/img-clinic/dash{'' if he else '-en'}.jpg"},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": 'אופטימל' if he else 'Optimal', "item": SITE + ('/' if he else '/en/')},
            {"@type": "ListItem", "position": 2, "name": 'מדריכים' if he else 'Guides', "item": SITE + gbase},
            {"@type": "ListItem", "position": 3, "name": a['h1'], "item": url}]},
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": x}} for q, x in a['faq']]}]
        vid = a.get('video'); vblock = ''
        if vid:
            v = vid
            schema.append({"@context": "https://schema.org", "@type": "VideoObject", "name": v['name'], "description": v['desc'],
              "thumbnailUrl": f"https://i.ytimg.com/vi/{v['id']}/hqdefault.jpg", "uploadDate": v['date'], "duration": v['dur'],
              "embedUrl": f"https://www.youtube-nocookie.com/embed/{v['id']}", "contentUrl": f"https://www.youtube.com/watch?v={v['id']}", "inLanguage": lang})
            vblock = (f'<figure class="vid" style="margin:22px 0 0"><div style="position:relative;padding-bottom:56.25%;height:0;border-radius:16px;overflow:hidden">'
                      f'<iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/{v["id"]}?rel=0" title="{v["name"]}" '
                      f'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen '
                      f'style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div>'
                      f'<figcaption style="font-size:14px;opacity:.75;margin-top:8px">{v["cap"]}</figcaption></figure>')
        toc = ''.join(f'<a href="#{i}">{t}</a>' for i, t in a['toc'])
        refs = ''.join(f'<li id="r{k+1}"><a href="{u}" target="_blank" rel="noopener">{t}</a></li>' for k, (t, u) in enumerate(a['refs']))
        faq = ''.join(f'<details><summary>{q}<i class="ph-duotone ph-caret-down"></i></summary><div class="a">{x}</div></details>' for q, x in a['faq'])
        rel = ''.join(f'<a class="rcard" href="{gbase}{r}.html"><img class="ch" src="/img-opti/g/{r}.webp" alt="" loading="lazy" width="84" height="84"><b>{arts[r]["h1"]}</b><span>{arts[r]["read"]} {"דקות קריאה" if he else "min read"}</span></a>' for r in a['related'])
        tcta = (f'<a class="btn btn-hi btn-sm tcta" href="{"/clinics/" if he else "/en/clinics/"}">{"אופטימל לקליניקות" if he else "Optimal for clinics"}</a>' if a['group'] == 'b2b'
                else f'<a class="btn btn-hi btn-sm tcta" href="/app/?demo=1">{"להציץ בהדגמה" if he else "Peek at the demo"}</a>')
        html = head(lang, a['title'], a['desc'], url, schema, alt_he, alt_en) + header(lang, alt_en if he else alt_he) + f'''
<div class="wrap art">
<main>
  <div class="crumbs"><a href="{'/' if he else '/en/'}">{'אופטימל' if he else 'Optimal'}</a> / <a href="{gbase}">{'מדריכים' if he else 'Guides'}</a></div>
  <div class="kicker"><i class="ph-duotone ph-{a['icon']}"></i>{a['kicker']}</div>
  <div class="ahero"><h1>{a['h1']}</h1><img class="ach" src="/img-opti/g/{a['slug']}.webp" alt="" width="120" height="120"></div>
  <div class="meta"><span><i class="ph-duotone ph-clock"></i>{a['read']} {'דקות קריאה' if he else 'min read'}</span>
    <span><i class="ph-duotone ph-books"></i>{len(a['refs'])} {'מקורות מחקריים' if he else 'research sources'}</span>
    <span><i class="ph-duotone ph-calendar-blank"></i>{'עודכן: דצמבר 2026' if he else 'Updated: December 2026'}</span></div>
  <div class="dan"><img src="/dr-dan.jpg" alt="{'ד״ר דן קרת' if he else 'Dr. Dan Keret'}" width="56" height="56" loading="lazy"><div>
    <div class="dn">{'ד״ר דן קרת' if he else 'Dr. Dan Keret'}</div>
    <div class="dt">{('<b>נבדק קלינית על ידי ד״ר דן קרת</b>, רופא עם יותר מ-30 שנות ניסיון קליני והשותף הקליני של אופטימל.' if he else '<b>Clinically reviewed by Dr. Dan Keret</b>, a physician with more than 30 years of clinical experience and Optimal\'s clinical partner.') if a['slug'] in REVIEWED else ('אופטימל פועלת בליווי קליני של <b>ד״ר דן קרת</b>, רופא עם יותר מ-30 שנות ניסיון קליני. הטווחים המיטביים במערכת נקבעים ומאושרים על ידו.' if he else 'Optimal works under the clinical guidance of <b>Dr. Dan Keret</b>, a physician with more than 30 years of clinical experience. The optimal ranges in the system are set and approved by him.')}</div>
    <details><summary><i class="ph-duotone ph-info"></i>{'מי זה ד״ר דן קרת?' if he else 'Who is Dr. Dan Keret?'}</summary><p>{DAN_BIO[lang]}</p></details>
  </div></div>
  <div class="summary">{a['summary']}</div>{vblock}
  <article class="body">{a['body']}</article>
  <section class="faq" style="max-width:none;margin-top:30px;padding:0"><h2 style="font-size:24px;margin-bottom:6px">{'שאלות נפוצות' if he else 'FAQ'}</h2>{faq}</section>
  <section class="refs body"><h2 style="font-size:22px">{'מקורות' if he else 'Sources'}</h2><ol>{refs}</ol></section>
  <section style="padding:30px 0 0"><h2 style="font-size:22px">{'עוד מדריכים' if he else 'More guides'}</h2><div class="related">{rel}</div></section>
  {next_block(lang, a, arts)}
</main>
<aside class="toc"><b>{'בכתבה' if he else 'IN THIS GUIDE'}</b>{toc}{tcta}<div class="tdan"><img src="/dr-dan.jpg" alt="" width="38" height="38" loading="lazy"><span>{'בליווי קליני של ד״ר דן קרת' if he else 'Clinical guidance: Dr. Dan Keret'}</span></div></aside>
</div>''' + footer(lang)
        open(os.path.join(out_dir, a['slug'] + '.html'), 'w', encoding='utf-8').write(html)
    # hub
    H = mod.HUB
    hurl = SITE + gbase
    card = lambda a: f'<a class="rcard" href="{gbase}{a["slug"]}.html"><img class="ch" src="/img-opti/g/{a["slug"]}.webp" alt="" loading="lazy" width="110" height="84"><b>{a["h1"]}</b><p>{a["desc"]}</p><span>{a["read"]} {"דקות קריאה" if he else "min read"}</span></a>'
    b2b = ''.join(card(a) for a in mod.ARTICLES if a['group'] == 'b2b')
    b2c = ''.join(card(a) for a in mod.ARTICLES if a['group'] == 'b2c')
    schema = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": H['h1'], "description": H['desc'], "url": hurl, "inLanguage": lang,
               "hasPart": [{"@type": "Article", "headline": a['h1'], "url": f"{SITE}{gbase}{a['slug']}.html"} for a in mod.ARTICLES]}]
    cb = '/calc/' if he else '/en/calc/'
    calc_cards = ''.join(f'<a class="chip" href="{cb}{c}.html"><i class="ph-duotone ph-{v[1]}"></i><span>{v[0]}<small>{"חינם, בלי הרשמה" if he else "Free, no signup"}</small></span></a>' for c, v in CALCS[lang].items())
    html = head(lang, H['title'], H['desc'], hurl, schema, SITE + '/guide/', SITE + '/en/guide/') + header(lang, '/en/guide/' if he else '/guide/') + f'''
<section class="hero" style="padding:56px 0 20px"><div class="aura" style="width:420px;height:420px;top:-160px;inset-inline-start:-120px;opacity:.45"></div>
<div class="wrap" style="display:block"><div class="kicker"><i class="ph-duotone ph-books"></i>{'מרכז הידע' if he else 'Knowledge center'}</div>
<h1>{H['h1']}</h1><p class="sub" style="max-width:640px">{H['lead']}</p></div></section>
<section style="padding:20px 0 30px"><div class="wrap"><div class="sec-label">{H['sec_b2b']}</div><div class="hubgrid">{b2b}
<a class="rcard" href="{'/clinics/' if he else '/en/clinics/'}" style="border-color:rgba(62,201,184,.4)"><img class="ch" src="/img-opti/g/clinics.webp" alt="" loading="lazy" width="110" height="84"><b>{'אופטימל לקליניקות' if he else 'Optimal for clinics'}</b><p>{'כל המטופלים, כל המגמות, במסך אחד. הדגמה חיה בלי הרשמה.' if he else 'Every patient, every trend, on one screen. Live demo, no sign-up.'}</p></a></div></div></section>
<section style="padding:20px 0 30px"><div class="wrap"><div class="sec-label">{H['sec_b2c']}</div><div class="hubgrid">{b2c}</div></div></section>
<section style="padding:10px 0 70px"><div class="wrap"><div class="sec-label">{'מחשבונים חינמיים' if he else 'Free calculators'}</div>
<p style="color:var(--soft);max-width:640px;margin:6px 0 16px;line-height:1.8">{'בדקו מדד אחד בדקה, מתוך בדיקת הדם שכבר יש לכם.' if he else 'Check one marker in a minute, from the blood test you already have.'} <a href="{cb}" style="color:var(--hi);text-decoration:underline">{'למרכז המחשבונים' if he else 'Go to the calculator center'}</a></p>
<div class="chips">{calc_cards}</div></div></section>''' + footer(lang)
    open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(html)
    return [hurl] + urls

u = build('he', content_he) + build('en', content_en)
# sitemap
sm = open(os.path.join(ROOT, 'sitemap.xml'), encoding='utf-8').read()
# refresh lastmod of guide URLs that were rebuilt
for x in u:
    sm = re.sub(r'(<loc>' + re.escape(x) + r'</loc><lastmod>)[0-9-]+(</lastmod>)', r'\g<1>' + TODAY + r'\g<2>', sm)
add = ''.join(f'  <url><loc>{x}</loc><lastmod>{TODAY}</lastmod><changefreq>monthly</changefreq><priority>{"0.8" if x.endswith("/") else "0.7"}</priority></url>\n' for x in u if x not in sm)
sm = sm.replace('</urlset>', add + '</urlset>')
open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(sm)
print('\n'.join(u))
