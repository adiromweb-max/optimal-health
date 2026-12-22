from content_he import ARTICLES as HE
REFS = {a['slug']: a['refs'] for a in HE}
HUB = dict(
  title='Preventive Health and Blood Test Guides | Optimal',
  h1='Guides: blood tests, trends and preventive medicine',
  desc='In-depth guides on the blood tests that predict risk years ahead: ApoB, Lp(a), HbA1c, hs-CRP, vitamin D, fatty liver and insulin resistance, normal vs optimal ranges, the daily habits that move them, and multi-year tracking in a clinic. With research sources.',
  lead='In-depth, sourced articles for practitioners and for anyone who wants to understand their own tests. Every guide ends with what to actually do.',
  sec_b2b='For practitioners and clinics', sec_b2c='Understanding your tests',
)
ARTICLES = [
dict(
 slug='blood-test-tracking-clinic', group='b2b', icon='first-aid-kit',
 title='Multi-Year Blood Test Tracking in Your Clinic: A Practical Guide | Optimal',
 h1='Multi-year blood test tracking in your clinic: a practical guide',
 desc='How to run blood-test tracking over years in a practice: which markers to follow, how often to re-test, how to prioritize patients, and how to get patients back for their next test.',
 kicker='For doctors, dietitians, naturopaths and testing centers',
 summary='Good tracking isn\'t measured by one test but by the line between tests. In this guide: the marker panel that works in preventive care, target values from the literature, re-test intervals, and a workflow that keeps patients from slipping through the cracks.',
 read=10,
 toc=[('why','Why "normal" isn\'t enough'),('panel','The panel that works'),('targets','Targets from the literature'),('cadence','How often to test'),('triage','Who to see first'),('engage','Getting patients back'),('workflow','A recommended workflow'),('tools','Spreadsheet or dedicated system')],
 body='''
<h2 id="why">Why "normal" isn't enough</h2>
<p>A lab reference range is built from how values are distributed in the population. It answers one question: is this value unusual compared to most people? It doesn't answer the question preventive care cares about: does this value raise this patient's risk over the next decade?</p>
<p>The classic example is ApoB versus LDL cholesterol. The European dyslipidaemia guidelines set targets by the patient's risk level, not by the lab range, and list ApoB as a secondary goal: below 65, 80 or 100 mg/dL for very high, high or moderate risk <sup><a href="#r1">1</a></sup>. A patient with a "normal" lab value can be far from the target that fits them.</p>
<p>The second problem is that a single test says nothing about direction. Fasting insulin that rose from 6 to 11 over three years can still be "in range", yet that trend is exactly the stage when change is still easy.</p>
<div class="callout"><i class="ph-duotone ph-lightbulb"></i><div><b>Bottom line:</b> the most important value on a lab page isn't today's number, it's the difference from last time. Without continuous tracking, nobody sees that difference.</div></div>
<h2 id="panel">The marker panel that works in preventive care</h2>
<div class="tbl"><table>
<tr><th>Area</th><th>Markers</th><th>What they add</th></tr>
<tr><td>Cardiovascular</td><td>ApoB, LDL, HDL, triglycerides, Lp(a) once</td><td>The number of harmful particles, and inherited risk that doesn't change</td></tr>
<tr><td>Metabolic</td><td>Fasting glucose, <a href="/en/guide/hba1c.html">HbA1c</a>, fasting insulin</td><td>Insulin resistance years before glucose rises</td></tr>
<tr><td>Liver</td><td><a href="/en/guide/fatty-liver-masld-markers.html">ALT, AST, GGT and FIB-4</a></td><td>An early sign of fatty liver and metabolic load</td></tr>
<tr><td>Inflammation</td><td><a href="/en/guide/hs-crp.html">hs-CRP</a></td><td>Silent inflammation that raises cardiac risk</td></tr>
<tr><td>Kidneys</td><td>Creatinine and eGFR</td><td>Conservative follow-up and dose adjustment</td></tr>
<tr><td>Deficiencies</td><td><a href="/en/guide/vitamin-d.html">Vitamin D</a>, ferritin, B12</td><td>Common and easy to correct</td></tr>
</table></div>
<p>Two calculated markers add a lot at no extra cost: HOMA-IR from fasting glucose and insulin, and the <a href="/en/calc/trig-hdl.html">triglyceride to HDL ratio</a>. Both are covered in <a href="/en/guide/insulin-resistance-markers.html">how to spot insulin resistance in blood tests</a>.</p>
<h2 id="targets">Targets from the literature</h2>
<div class="tbl"><table>
<tr><th>Marker</th><th>Common reference point</th><th>Source</th></tr>
<tr><td>ApoB</td><td>Below 100, 80 or 65 mg/dL by risk level</td><td>ESC/EAS 2019 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Lp(a)</td><td>Above 50 mg/dL (about 125 nmol/L) indicates higher risk</td><td>EAS 2022 <sup><a href="#r2">2</a></sup></td></tr>
<tr><td>HbA1c</td><td>5.7% to 6.4% is prediabetes per the ADA. Israeli health funds mark normal up to 5.7%, with prediabetes from 5.8% to 6.4%</td><td>ADA <sup><a href="#r5">5</a></sup></td></tr>
<tr><td>HOMA-IR</td><td>Optimal up to 1, normal up to 2.5, above 2.5 means insulin resistance (the NHANES cutoff)</td><td>MDCalc <sup><a href="#r3">3</a></sup></td></tr>
<tr><td>TG to HDL</td><td>3.0 and above (mg/dL units) identifies insulin resistance</td><td>McLaughlin 2003 <sup><a href="#r4">4</a></sup></td></tr>
<tr><td>CRP</td><td>Below 1 mg/L low risk, 1 to 3 average, above 3 high. Israeli health funds mark normal up to 5 (or 0.5 mg/dL)</td><td>AHA/CDC 2003 <sup><a href="#r6">6</a></sup></td></tr>
</table></div>
<p class="muted">Why the lab range isn't enough, and how an optimal range is built: <a href="/en/guide/normal-vs-optimal-range.html">normal vs optimal range</a>. The table is a starting point, not a substitute for clinical judgment. In Optimal, optimal ranges and explanations are set with the clinical guidance of Dr. Dan Keret.</p>
<h2 id="cadence">How often to test</h2>
<ul class="list">
<li><b>Stable patient, nothing flagged:</b> once a year.</li>
<li><b>A marker to watch, or a lifestyle change underway:</b> every 3 to 6 months, to see whether the intervention works.</li>
<li><b>Lp(a):</b> once in a lifetime, since the level is mostly genetic <sup><a href="#r2">2</a></sup>.</li>
</ul>
<p>The key is to set the next test date <b>per patient</b>, and see at a glance who has passed it.</p>
<figure><img src="/img-clinic/m-dash-en.jpg" alt="Patient dashboard filtered by need attention and due for testing" loading="lazy" style="max-width:340px"><figcaption>The Optimal patient dashboard: who needs attention and who is due for a re-test.</figcaption></figure>
<h2 id="triage">How to decide who to see first</h2>
<ol class="list">
<li><b>A marker past a threshold that warrants a work-up</b> (for example HbA1c in the prediabetes range).</li>
<li><b>Two consecutive tests trending the wrong way</b>, even if still "normal".</li>
<li><b>A patient past their re-test date.</b></li>
<li><b>A patient you haven't tested yet.</b></li>
</ol>
<div class="cta-card"><div><b>Optimal for clinics does this sorting automatically</b><span>Every patient on one screen, sorted by urgency. Snap the lab page and the values are captured for you.</span></div><a class="btn btn-hi" href="/en/clinics/">See how it works</a></div>
<h2 id="engage">How to get patients back for their next test</h2>
<ul class="list">
<li><b>Show the graph, not the number.</b> A patient who sees their ApoB down 18% understands the effort worked.</li>
<li><b>A short written plan.</b> Three clear steps and a next test date, signed in your name.</li>
<li><b>Patient access to their own data.</b> When graphs and plan are on their phone, they come back to them between visits.</li>
</ul>
<h2 id="workflow">A recommended clinic workflow</h2>
<ol class="list">
<li>Open a profile for the patient and set how often to re-test.</li>
<li>Upload the latest lab page, and earlier years if available. History is what gives you the trend.</li>
<li>Review flagged markers and trends.</li>
<li>Sign a short action plan with the next test date.</li>
<li>Give the patient read-only access to their profile.</li>
<li>Once a month, go over the "due for testing" list and invite.</li>
</ol>
<h2 id="tools">Spreadsheet or dedicated system</h2>
<p>Many practices start with a spreadsheet. It works up to about twenty patients. Then the problems start: typing dozens of values per test, different units between labs, no alert when a patient is overdue, and no way to share with the patient without sending a file.</p>
<p>A dedicated system solves exactly those points: capture from a photo, preset ranges, an urgency dashboard, and personal patient access. <a href="/en/clinics/">See how Optimal for clinics works</a>, or <a href="/app/?demo=clinic">try the live demo without signing up</a>.</p>
''',
 faq=[('How many markers should I track per patient?','Usually a panel of 12 to 18 is enough: lipids including ApoB, glucose and insulin, liver, inflammation, kidneys and common deficiencies. Lp(a) once.'),
      ('What about tests from different labs?','Record units and compare trends in the same units. A dedicated system maps values to the same marker automatically.'),
      ('Does this replace clinical judgment?','No. Ranges and sorting help organize the work. Treatment decisions stay with the practitioner.')],
 related=['normal-vs-optimal-range','hs-crp','insulin-resistance-markers'],
),
dict(
 slug='normal-vs-optimal-range', group='b2c', icon='target', published='2026-12-21',
 title='Normal vs Optimal Range in Blood Tests: What\'s the Difference? | Optimal',
 h1='Normal vs optimal range in blood tests: what\'s the difference?',
 desc='Why a "normal" blood test result isn\'t necessarily optimal: how lab reference ranges are built, what a risk-based optimal range is, a comparison table for key markers, and when "optimal" turns into marketing.',
 kicker='Foundation guide: how to read blood tests',
 summary='A <b>normal range</b> is the range that covers 95% of the healthy people a lab tested, so it only answers "am I unusual?". An <b>optimal range</b> is set from outcome studies: the values at which long-term disease risk is lowest. The gap can be large: an ALT of 38 may be "normal" on a lab report yet above what the American College of Gastroenterology defines as truly healthy for men.',
 read=11,
 toc=[('glance','At a glance: normal vs optimal'),('what','What a normal range is and how it\'s set'),('optimal','What an optimal range is'),('table','Comparison table: 10 markers'),('why','Three reasons "normal" misleads'),('caution','When "optimal" becomes marketing'),('trend','The trend matters more than the range'),('how','Reading your results: 5 questions')],
 body='''
<h2 id="glance">At a glance: normal vs optimal</h2>
<div class="tbl"><table>
<tr><th></th><th>Normal range (reference interval)</th><th>Optimal range (risk-based)</th></tr>
<tr><td>How it's set</td><td>The central 95% of a healthy reference group, usually at least 120 people <sup><a href="#r1">1</a></sup></td><td>Outcome studies: the values with the lowest disease risk</td></tr>
<tr><td>Question it answers</td><td>Is this value unusual compared with most people?</td><td>Does this value raise your risk over the years?</td></tr>
<tr><td>Same across labs?</td><td>No. It depends on the method and the population <sup><a href="#r1">1</a></sup></td><td>More consistent, since it comes from clinical guidelines</td></tr>
<tr><td>Example</td><td>ALT at the top of the lab's range</td><td>ALT of 29 to 33 IU/L in men and 19 to 25 in women <sup><a href="#r3">3</a></sup></td></tr>
<tr><td>Its risk</td><td>Misses early stages</td><td>If not evidence-based, drives unnecessary tests and treatment</td></tr>
</table></div>

<h2 id="what">What is a normal range, and how is it set?</h2>
<p><b>A normal range, technically a reference interval, is the range that contains 95% of the values from a group of healthy people.</b> The lab tests at least 120 healthy people of a given age, sex and method, drops the lowest 2.5% and the highest 2.5%, and what remains is "normal" <sup><a href="#r1">1</a></sup>.</p>
<p>Two consequences follow that most people don't know:</p>
<ul class="list">
<li><b>5% of healthy people will get an "abnormal" result on any single test.</b> That isn't a bug, it's the definition.</li>
<li><b>On a 20-test panel, about 64% of healthy people will have at least one out-of-range result</b> <sup><a href="#r1">1</a></sup>. A single flag on your report is not necessarily a reason to worry.</li>
</ul>
<p>Reference ranges also aren't uniform. They differ between labs and methods, and they sometimes change as evidence evolves <sup><a href="#r2">2</a></sup>. Comparing two results from two labs means paying attention to units and method.</p>

<h2 id="optimal">What is an optimal range?</h2>
<p><b>An optimal range is a range of values set by the link between a marker and actual disease, not by the population average.</b> Instead of asking "what is common?", it asks "at which values do people get sick less over the years?".</p>
<p>Mainstream medicine has used this idea for a long time under other names: <b>clinical decision limits</b> and <b>treatment targets</b>. A few examples:</p>
<ul class="list">
<li><b>HbA1c:</b> the American Diabetes Association defines 5.7% to 6.4% as prediabetes based on the risk of progressing to diabetes, not on a population distribution <sup><a href="#r5">5</a></sup>.</li>
<li><b>ApoB:</b> the European guidelines set a different target for each risk level: below 100, 80 or 65 mg/dL <sup><a href="#r4">4</a></sup>.</li>
<li><b>hs-CRP:</b> a value of 2 mg/L or more is listed in the US guidelines as a risk-enhancing factor, even when the lab doesn't flag it <sup><a href="#r6">6</a></sup>.</li>
</ul>
<p>In other words, a serious "optimal range" isn't an alternative-medicine invention. It applies what guidelines already say to markers that lab reports still show against a population range.</p>

<h2 id="table">Comparison table: 10 markers, normal vs risk-based</h2>
<div class="tbl"><table>
<tr><th>Marker</th><th>What's usually tested</th><th>Evidence-based decision point</th><th>Guide</th></tr>
<tr><td>ApoB</td><td>Not always in the routine panel</td><td>Target below 100, 80 or 65 mg/dL by risk <sup><a href="#r4">4</a></sup></td><td><a href="/en/guide/apob.html">ApoB guide</a></td></tr>
<tr><td>Lp(a)</td><td>Rarely tested</td><td>50 mg/dL (125 nmol/L) or more enhances risk <sup><a href="#r6">6</a></sup></td><td><a href="/en/guide/lpa.html">Lp(a) guide</a></td></tr>
<tr><td>HbA1c</td><td>In the routine panel</td><td>Israeli health funds: normal up to 5.7%, prediabetes 5.8% to 6.4%. The ADA starts prediabetes at 5.7% <sup><a href="#r5">5</a></sup></td><td><a href="/en/guide/hba1c.html">HbA1c guide</a></td></tr>
<tr><td>Fasting glucose</td><td>In the routine panel</td><td>100 to 125 mg/dL is prediabetes <sup><a href="#r5">5</a></sup></td><td><a href="/en/guide/hba1c.html">HbA1c vs glucose</a></td></tr>
<tr><td>HOMA-IR</td><td>Not calculated on most reports</td><td>Optimal up to 1, normal up to 2.5, above 2.5 insulin resistance</td><td><a href="/en/guide/insulin-resistance-markers.html">Insulin resistance</a></td></tr>
<tr><td>Triglyceride to HDL</td><td>Not calculated</td><td>Optimal up to 2. 3.0 or more points to insulin resistance</td><td><a href="/en/calc/trig-hdl.html">Calculator</a></td></tr>
<tr><td>ALT</td><td>Lab upper limit</td><td>Truly healthy: 29 to 33 IU/L in men, 19 to 25 in women <sup><a href="#r3">3</a></sup></td><td><a href="/en/guide/fatty-liver-masld-markers.html">Fatty liver markers</a></td></tr>
<tr><td>Triglycerides</td><td>In the lipid panel</td><td>Normal up to 150 mg/dL, optimal up to 100. US guidelines treat persistently 175 or more as risk-enhancing <sup><a href="#r6">6</a></sup></td><td><a href="/en/guide/fatty-liver-masld-markers.html">Fatty liver markers</a></td></tr>
<tr><td>CRP</td><td>Israeli health funds run standard CRP, normal up to 5 mg/L (0.5 mg/dL)</td><td>Optimal up to 1 mg/L (0.1 mg/dL). Below 1 low, 1 to 3 average, above 3 high <sup><a href="#r8">8</a></sup></td><td><a href="/en/guide/hs-crp.html">CRP guide</a></td></tr>
<tr><td>Fasting insulin</td><td>Not in most panels, but covered</td><td>Optimal up to 5 uIU/mL</td><td><a href="/en/guide/insulin-resistance-markers.html">Insulin resistance</a></td></tr>
<tr><td>Vitamin D</td><td>25(OH)D</td><td>No consensus: 20 ng/mL per the IOM, 30 per the Endocrine Society in 2011 <sup><a href="#r7">7</a></sup>. Optimal's target: 40 to 70</td><td><a href="/en/guide/vitamin-d.html">Vitamin D guide</a></td></tr>
</table></div>
<p class="muted">The table summarizes decision points from guidelines and studies and does not replace medical judgment. The right target for each person depends on their overall risk, which the doctor determines.</p>

<h2 id="why">Three reasons "normal" misleads</h2>
<p><b>1. The reference population isn't always healthy.</b> When a condition is very common, it gets absorbed into the range. Fatty liver, for example, affects about 30% of adults worldwide <sup><a href="#r9">9</a></sup>. That's why the American College of Gastroenterology set an ALT upper limit based on truly healthy people, lower than the limit many labs report <sup><a href="#r3">3</a></sup>.</p>
<p><b>2. The range doesn't know your risk level.</b> The same ApoB of 95 mg/dL is within target for someone at moderate risk and above target for someone with diabetes and heart disease <sup><a href="#r4">4</a></sup>. The lab report shows both of them the same range.</p>
<p><b>3. The range can't see direction.</b> An HbA1c that rose from 5.2% to 5.6% over four years stays "normal" the whole way. But that line tells a story no single test does.</p>
<div class="callout"><i class="ph-duotone ph-lightbulb"></i><div><b>Bottom line:</b> "normal" means you look like most people. In a world where most adults carry some metabolic risk, that isn't always a compliment.</div></div>

<h2 id="caution">When does "optimal" become marketing?</h2>
<p>The internet is full of "optimal range" charts with no source. Some are grounded; others simply narrow the range so almost everyone comes out "imbalanced" and buys a supplement. Three signs to tell them apart:</p>
<ul class="list">
<li><b>No source.</b> A serious optimal range rests on a clinical guideline or on a study that measured disease, not on opinion.</li>
<li><b>One range for everyone.</b> Risk-based targets change with age, conditions and risk factors.</li>
<li><b>The answer is always a supplement.</b> For vitamin D, for instance, the Endocrine Society concluded in 2024 that there isn't enough evidence to set an "optimal" blood level, and advised against routinely testing healthy people <sup><a href="#r7">7</a></sup>.</li>
</ul>
<p>The right approach sits in the middle: don't settle for "normal", but don't chase numbers with no evidence behind them either. In Optimal, optimal ranges and explanations are set with the clinical guidance of Dr. Dan Keret.</p>

<h2 id="trend">The trend matters more than the range</h2>
<p>Even the most accurate range is a snapshot. The more important question is where the value is heading. A consistent change across two or three consecutive tests at the same lab is usually more reliable information than any single value, even when all of them are in range.</p>
<div class="cta-card"><div><b>Every marker against its optimal range, and your past results</b><span>Snap your lab report, and Optimal plots every value over the years, with the normal and optimal ranges side by side.</span></div><a class="btn btn-hi" href="/app/?demo=1">Peek at the demo</a></div>

<h2 id="how">How to read your results: 5 questions</h2>
<ol class="list">
<li><b>Is the value unusual?</b> That's all the lab flag tells you.</li>
<li><b>Does it have a risk-based target?</b> Check the table above or the marker's guide.</li>
<li><b>What was it last time?</b> A change of more than a few percent at the same lab deserves attention.</li>
<li><b>Are related markers moving together?</b> Triglycerides, ALT and HbA1c rising together tell one metabolic story.</li>
<li><b>What does your doctor say?</b> All of these tools exist to make that conversation better, not to replace it.</li>
</ol>
<p>Practitioners and clinics: <a href="/en/clinics/">Optimal for clinics</a> shows every patient's values against an optimal range and flags adverse trends, and the <a href="/en/guide/blood-test-tracking-clinic.html">guide to multi-year tracking in a clinic</a> covers the marker panel and re-test intervals.</p>
''',
 faq=[('Is a result outside the normal range always a problem?','No. By definition, 5% of healthy people fall outside the range on any test, and on a 20-test panel about 64% of healthy people get at least one abnormal result. What it means is decided with your doctor, in context.'),
      ('What is the difference between a normal range and an optimal range?','A normal range is the central 95% of a healthy reference group and tells you whether a value is unusual. An optimal range comes from outcome studies and tells you whether a value raises your long-term disease risk.'),
      ('Why does every lab have a different normal range?','Because the range depends on the method, the analyzer and the population it was built on. Compare trends at the same lab and in the same units.'),
      ('Is the optimal range the same for everyone?','No. Risk-based targets, such as ApoB targets, change with a person\'s risk level. A chart giving one optimal range for everyone is a reason to check its source.'),
      ('My value is normal but rising. What should I do?','Two consecutive tests trending the wrong way are a good reason to talk to your doctor, even within range. It is often the stage when lifestyle change works best.'),
      ('Who sets the optimal ranges in Optimal?','They are derived from clinical guidelines and studies and set with the clinical guidance of Dr. Dan Keret. They are for guidance and are not a diagnosis.')],
 related=['apob','hba1c','blood-test-tracking-clinic'],
),
dict(
 slug='apob', group='b2c', icon='heartbeat',
 title='ApoB: The Test That Predicts Heart Risk Better Than LDL | Optimal',
 h1='ApoB: the test that predicts heart risk better than LDL',
 desc='What ApoB is, why it predicts cardiovascular risk better than LDL cholesterol, the targets in the European guidelines, and how to track it over time.',
 kicker='Cardiovascular',
 summary='ApoB counts the particles that can penetrate the artery wall. When LDL looks fine but there is diabetes, high triglycerides or obesity, ApoB reveals risk that LDL hides.',
 read=6,
 toc=[('what','What ApoB measures'),('why','Why it beats LDL'),('targets','The targets'),('when','When it matters most'),('improve','What lowers ApoB'),('track','Tracking over time')],
 body='''
<h2 id="what">What ApoB measures</h2>
<p>Every fat particle that can penetrate the artery wall (LDL, VLDL and similar) carries exactly one apolipoprotein B molecule. So ApoB is effectively a <b>count of the harmful particles</b>, not a measure of how much cholesterol they carry.</p>
<h2 id="why">Why it beats LDL</h2>
<p>LDL measures how much cholesterol the particles carry. But damage to the artery depends mostly on how many particles hit the wall. When particles are small and numerous, common in insulin resistance, LDL can look reasonable while the particle count is high.</p>
<p>The European lipid guidelines note that ApoB is especially useful when LDL underestimates risk: high triglycerides, diabetes, obesity, or very low LDL <sup><a href="#r1">1</a></sup>.</p>
<h2 id="targets">The targets</h2>
<div class="tbl"><table>
<tr><th>Risk level</th><th>ApoB target</th></tr>
<tr><td>Very high risk</td><td>Below 65 mg/dL</td></tr>
<tr><td>High risk</td><td>Below 80 mg/dL</td></tr>
<tr><td>Moderate risk</td><td>Below 100 mg/dL</td></tr>
</table></div>
<p class="muted">Source: 2019 European dyslipidaemia guidelines <sup><a href="#r1">1</a></sup>. Preventive approaches sometimes aim lower. Your risk level is set by your doctor.</p>
<h2 id="when">When it matters most</h2>
<ul class="list">
<li>High triglycerides or a high <a href="/en/calc/trig-hdl.html">triglyceride to HDL ratio</a>.</li>
<li>Prediabetes, diabetes, or signs of <a href="/en/guide/insulin-resistance-markers.html">insulin resistance</a>.</li>
<li>A family history of early heart disease.</li>
<li>Following treatment: did the intervention actually lower the particle count?</li>
</ul>
<h2 id="improve">What lowers ApoB</h2>
<ul class="list">
<li>Less saturated fat and more soluble fibre (oats, legumes).</li>
<li>Weight loss and regular exercise, which also improve triglycerides.</li>
<li>When lifestyle isn't enough: medication, as decided by your doctor.</li>
</ul>
<h2 id="track">Tracking over time</h2>
<p>A single ApoB value tells you where you are. Two or three over time tell you whether what you're doing works. That is exactly what Optimal shows: every value on a graph, against the optimal range.</p>
<div class="cta-card"><div><b>All your tests on one graph</b><span>Snap your results page and Optimal lines up every marker against the optimal range and your earlier tests.</span></div><a class="btn btn-hi" href="/app/?demo=1">Peek at the demo</a></div>
<p>ApoB tells you the particle count. <a href="/en/guide/hs-crp.html">hs-CRP</a> adds the inflammation component, and together with <a href="/en/guide/lpa.html">Lp(a)</a> they give a fuller picture of risk.</p>
<p>The risk factor that doesn't show up in a blood test is blood pressure. See <a href="/en/guide/home-blood-pressure.html">how to measure blood pressure at home correctly</a>.</p>
<p>Practitioners: <a href="/en/clinics/">Optimal for clinics</a> shows every patient's ApoB on one screen and flags who is trending up.</p>
''',
 faq=[('Is ApoB covered by the kupa?','It isn\'t always part of the routine panel. Ask your doctor; in many cases it is available privately at a low price.'),
      ('If my LDL is normal, do I need ApoB?','Especially if you have high triglycerides, prediabetes or obesity, because LDL can underestimate risk in those cases.'),
      ('How often should I test?','Usually once a year, and every 3 to 6 months during a lifestyle change or treatment, as your doctor advises.')],
 related=['home-blood-pressure', 'lpa', 'hs-crp'],
),
dict(
 slug='insulin-resistance-markers', group='b2c', icon='lightning',
 title='How to Spot Insulin Resistance in Blood Tests: HOMA-IR, Fasting Insulin, TG/HDL | Optimal',
 h1='How to spot insulin resistance in blood tests',
 desc='Insulin resistance appears years before glucose rises. How to spot it with ordinary blood tests: fasting insulin, HOMA-IR, triglyceride to HDL ratio and HbA1c, with reference points and sources.',
 kicker='Metabolic',
 summary='Blood glucose is usually the last thing to rise. Before it, insulin rises as the body works harder to keep glucose normal. Four simple markers reveal that stage.',
 read=7,
 toc=[('why','Why glucose misleads'),('insulin','Fasting insulin'),('homa','HOMA-IR'),('tghdl','Triglyceride to HDL ratio'),('a1c','HbA1c'),('together','Reading them together'),('act','What to do')],
 body='''
<h2 id="why">Why glucose misleads</h2>
<p>When cells respond less to insulin, the pancreas compensates by producing more. As long as that works, fasting glucose stays normal. Glucose only starts to climb when compensation is no longer enough. Checking glucose alone misses the stage when changing direction is easiest.</p>
<h2 id="insulin">Fasting insulin</h2>
<p>The most direct measure of compensation. There is no single cutoff across labs, so it matters most to look at <b>your own trend</b> over time, from the same lab. Insulin that rises gradually between tests deserves attention even when it is within range.</p>
<h2 id="homa">HOMA-IR</h2>
<p>A calculated index combining fasting glucose and insulin: glucose (mg/dL) times insulin, divided by 405.</p>
<p>Optimal's target: <b>optimal up to 1, normal up to 2.5, and above 2.5 means insulin resistance</b>. That is also the cutoff the US NHANES study used <sup><a href="#r1">1</a></sup>. Cutoffs are lower in Asian populations.</p>
<h2 id="tghdl">Triglyceride to HDL ratio</h2>
<p>Calculated from any routine lipid panel. In a study in the Annals of Internal Medicine, a ratio of 3.0 or more (mg/dL units) identified overweight people with insulin resistance <sup><a href="#r2">2</a></sup>. <a href="/en/calc/trig-hdl.html">Ratio calculator</a>.</p>
<h2 id="a1c">HbA1c</h2>
<p>Average glucose over the last three months. The American Diabetes Association defines 5.7% to 6.4% as prediabetes <sup><a href="#r3">3</a></sup>. It matters, but it arrives relatively late, so read it together with the markers above. More in the <a href="/en/guide/hba1c.html">HbA1c guide</a>.</p>
<h2 id="together">Reading them together</h2>
<div class="tbl"><table>
<tr><th>Picture</th><th>What it usually means</th></tr>
<tr><td>Normal glucose and HbA1c, rising insulin and HOMA-IR</td><td>The compensation stage: the best time to change</td></tr>
<tr><td>TG/HDL above 3 with high HOMA-IR</td><td>A consistent picture of insulin resistance</td></tr>
<tr><td>HbA1c in the prediabetes range</td><td>Compensation is wearing out; see a doctor</td></tr>
</table></div>
<p class="muted">General information, not medical advice. Decisions about work-up or treatment are your doctor's.</p>
<h2 id="act">What to do</h2>
<ul class="list">
<li>Losing 5% to 10% of body weight substantially improves insulin sensitivity <sup><a href="#r1">1</a></sup>.</li>
<li>Strength and interval training, and a Mediterranean or plant-based diet.</li>
<li>A short walk after meals.</li>
<li>A 10 to 12 hour eating window, with no late-night snacking. See the <a href="/en/guide/eating-window.html">eating window guide</a>.</li>
<li>Re-test after 3 to 6 months to see the direction change.</li>
</ul>
<div class="cta-card"><div><b>See the trend, not just the number</b><span>Optimal calculates HOMA-IR and TG/HDL from every test and shows them on a graph over the years.</span></div><a class="btn btn-hi" href="/app/?demo=1">Peek at the demo</a></div>
<p>Insulin resistance often travels with <a href="/en/guide/fatty-liver-masld-markers.html">fatty liver</a>, so it's worth checking liver markers too.</p>
<p>Practitioners: <a href="/en/clinics/">Optimal for clinics</a> automatically flags patients whose insulin is trending up, before glucose moves.</p>
''',
 faq=[('What is the difference between HOMA-IR and HbA1c?','HOMA-IR reflects how hard the body is compensating at the time of the test, so it rises early. HbA1c reflects three months of average glucose and rises when compensation is no longer enough.'),
      ('Do I need to fast?','Yes. Insulin and glucose are measured fasting, usually at least 8 hours.'),
      ('Can I calculate TG/HDL from a routine test?','Yes. Divide triglycerides by HDL, both in mg/dL.')],
 related=['eating-window', 'hba1c', 'fatty-liver-masld-markers'],
),
dict(
 slug='lpa', group='b2c', icon='dna',
 title='Lp(a): The Blood Test Worth Doing Once in Your Life | Optimal',
 h1='Lp(a): the blood test worth doing once in your life',
 desc='Lipoprotein(a) is an inherited heart-risk factor that lifestyle barely changes. Why guidelines recommend testing it once, and what to do with a high result.',
 kicker='Cardiovascular',
 summary='Lp(a) is set mostly by your genes and stays stable for life. Most people have never been tested, even though European guidance recommends testing every adult once.',
 read=4,
 toc=[('what','What Lp(a) is'),('once','Why once'),('levels','Reading the result'),('high','If your result is high')],
 body='''
<h2 id="what">What Lp(a) is</h2>
<p>Lp(a) is an LDL-like particle with an extra molecule attached, apolipoprotein(a). Its level is mostly genetic: more than 90% of the variation between people is explained by genes <sup><a href="#r1">1</a></sup>.</p>
<h2 id="once">Why once</h2>
<p>Because the level barely changes over life, the European Atherosclerosis Society consensus recommends measuring Lp(a) at least once in every adult, with family testing when there are high levels or early heart disease in the family <sup><a href="#r1">1</a></sup>.</p>
<h2 id="levels">Reading the result</h2>
<div class="tbl"><table>
<tr><th>Level</th><th>Common interpretation</th></tr>
<tr><td>Below 30 mg/dL (about 75 nmol/L)</td><td>Lower risk</td></tr>
<tr><td>30 to 50 mg/dL</td><td>Grey zone</td></tr>
<tr><td>Above 50 mg/dL (about 125 nmol/L)</td><td>Higher risk</td></tr>
</table></div>
<p class="muted">Labs report in mg/dL or nmol/L and converting between them is imprecise, so check the unit on your page <sup><a href="#r1">1</a></sup>. A level of about 100 mg/dL roughly doubles the risk of atherosclerotic heart disease <sup><a href="#r2">2</a></sup>.</p>
<h2 id="high">If your result is high</h2>
<p>Lifestyle barely lowers Lp(a). What you can do is push the other risk factors down harder. People with high Lp(a) benefit especially from low <a href="/en/guide/apob.html">ApoB</a> and LDL, balanced blood pressure, preventing diabetes and keeping an eye on <a href="/en/guide/hs-crp.html">hs-CRP</a>. Targets and treatment are your doctor's call.</p>
<div class="cta-card"><div><b>A once-in-a-lifetime test, kept for good</b><span>In Optimal, your Lp(a) result stays in your profile and informs how your other markers are read.</span></div><a class="btn btn-hi" href="/app/?demo=1">Peek at the demo</a></div>
''',
 faq=[('Is Lp(a) covered by the kupa?','It is usually not part of routine tests and must be requested. In many cases it is available privately.'),
      ('Do I need to repeat it?','Usually not, unless your doctor suspects a secondary cause affecting the level.')],
 related=['apob','hs-crp','normal-vs-optimal-range'],
),
dict(
 slug='hba1c', group='b2c', icon='chart-line-up', published='2026-12-21',
 title='HbA1c Test: Normal Range, Prediabetes, and What It Doesn\'t Show | Optimal',
 h1='HbA1c: what it tells you, and what it doesn\'t show',
 desc='What HbA1c is, what the values mean (below 5.7%, prediabetes 5.7% to 6.4%, diabetes 6.5%), how it converts to average glucose, and how it compares with fasting glucose, insulin and continuous glucose monitors.',
 kicker='Metabolic',
 summary='<b>HbA1c (glycated hemoglobin) reflects your average blood glucose over the past three months.</b> Per the American Diabetes Association, below 5.7% is normal, 5.7% to 6.4% is prediabetes, and 6.5% or more is consistent with diabetes. It is reliable and convenient, but it arrives late: insulin and HOMA-IR rise years before it does.',
 read=9,
 toc=[('glance','At a glance: the values'),('what','What HbA1c measures'),('eag','Converting HbA1c to average glucose'),('fasting','HbA1c vs fasting glucose'),('insulin','HbA1c vs insulin'),('cgm','HbA1c vs continuous glucose monitors'),('misleads','When HbA1c misleads'),('cadence','How often to test'),('track','Tracking over time')],
 body='''
<h2 id="glance">At a glance: the values</h2>
<div class="tbl"><table>
<tr><th>Status</th><th>HbA1c</th><th>Fasting glucose</th><th>2-hour glucose (OGTT)</th></tr>
<tr><td>Normal</td><td>Below 5.7% (39 mmol/mol)</td><td>Below 100 mg/dL</td><td>Below 140 mg/dL</td></tr>
<tr><td>Prediabetes</td><td>5.7% to 6.4% (39 to 47)</td><td>100 to 125</td><td>140 to 199</td></tr>
<tr><td>Diabetes</td><td>6.5% or more (48 or more)</td><td>126 or more</td><td>200 or more</td></tr>
</table></div>
<p class="muted">Source: American Diabetes Association Standards of Care 2026 <sup><a href="#r1">1</a></sup>. Diagnosing diabetes without clear symptoms requires two abnormal results, from the same test twice or two different tests.</p>

<h2 id="what">What does HbA1c measure?</h2>
<p><b>HbA1c is the percentage of hemoglobin in red blood cells that has glucose attached to it.</b> The higher blood glucose runs over time, the more hemoglobin becomes "glycated". Since a red blood cell lives about three months, HbA1c reflects an average over that period, weighted toward the most recent weeks.</p>
<p>Its big advantage: <b>no fasting needed</b>, and it's less affected by one meal or one stressful day. Its drawback: it's an average. Two people with an HbA1c of 5.5% can have very different glucose profiles through the day.</p>

<h2 id="eag">How do you convert HbA1c to average glucose?</h2>
<p>The ADAG study of 507 participants found a linear link between HbA1c and average glucose: <b>average glucose (mg/dL) = 28.7 × HbA1c − 46.7</b> <sup><a href="#r2">2</a></sup>.</p>
<div class="tbl"><table>
<tr><th>HbA1c</th><th>Estimated average glucose (mg/dL)</th></tr>
<tr><td>5.0%</td><td>97</td></tr>
<tr><td>5.7%</td><td>117</td></tr>
<tr><td>6.0%</td><td>126</td></tr>
<tr><td>6.5%</td><td>140</td></tr>
<tr><td>7.0%</td><td>154</td></tr>
</table></div>
<p class="muted">This is an average estimate. In the study itself, each HbA1c value had a wide range of average glucose: at 6%, for example, between 100 and 152 mg/dL <sup><a href="#r2">2</a></sup>.</p>

<h2 id="fasting">HbA1c vs fasting glucose: what's the difference?</h2>
<div class="tbl"><table>
<tr><th></th><th>Fasting glucose</th><th>HbA1c</th></tr>
<tr><td>Measures</td><td>Glucose at one moment, in the morning</td><td>An average of about three months</td></tr>
<tr><td>Fasting</td><td>Required, at least 8 hours</td><td>Not required</td></tr>
<tr><td>Affected by</td><td>Sleep, stress, a late dinner</td><td>Conditions that change red blood cell lifespan</td></tr>
<tr><td>Best at catching</td><td>Overnight and fasting glucose control</td><td>Total glucose load, including after meals</td></tr>
</table></div>
<p>Sometimes the two disagree: a fasting glucose of 104 with an HbA1c of 5.3%, or the reverse. The ADA recommends that when there is consistent, substantial discordance, you check for a problem or interference with one of the tests <sup><a href="#r1">1</a></sup>. That gap is exactly where tracking over time helps you see what's real.</p>

<h2 id="insulin">HbA1c vs insulin: why HbA1c arrives late</h2>
<p>When insulin resistance starts, the pancreas compensates by releasing more insulin, and glucose stays normal. HbA1c only starts to rise when that compensation is no longer enough. So an HbA1c of 5.4% doesn't mean your metabolism is fine if fasting insulin is climbing year after year.</p>
<p>The way to see the early stage: fasting insulin, HOMA-IR and the <a href="/en/calc/trig-hdl.html">triglyceride to HDL ratio</a>. All covered in <a href="/en/guide/insulin-resistance-markers.html">how to spot insulin resistance in blood tests</a>.</p>
<p>A daily habit tested in trials on insulin and HbA1c: <a href="/en/guide/eating-window.html">an 8 to 12 hour eating window</a>.</p>

<h2 id="cgm">HbA1c vs continuous glucose monitors (CGM)</h2>
<p>CGMs have become popular among people without diabetes. Here is what the research says:</p>
<ul class="list">
<li><b>In healthy people:</b> in a study of 153 participants without diabetes, mean glucose was 98 to 99 mg/dL in most age groups, and they spent 96% of the time between 70 and 140. Values above 140 appeared for about half an hour a day on average <sup><a href="#r3">3</a></sup>. Short post-meal spikes are part of normal physiology.</li>
<li><b>In people with diabetes:</b> the international consensus target is more than 70% of time between 70 and 180, with less than 4% below 70. About 70% time in range corresponds roughly to an HbA1c of 7% <sup><a href="#r4">4</a></sup><sup><a href="#r5">5</a></sup>.</li>
<li><b>For diagnosis:</b> per the ADA, there is currently insufficient evidence to use CGM to screen for or diagnose prediabetes or diabetes <sup><a href="#r1">1</a></sup>.</li>
</ul>
<p>A CGM can teach you a lot about your personal response to meals. But it doesn't replace HbA1c, and diabetes targets don't apply to healthy people.</p>

<h2 id="misleads">When does HbA1c mislead?</h2>
<p>Anything that changes the lifespan of red blood cells also changes HbA1c. Per the ADA, glucose-based tests are preferable in these situations <sup><a href="#r1">1</a></sup>:</p>
<ul class="list">
<li>Anemia, including iron deficiency, and recent blood loss or transfusion.</li>
<li>Hemolysis and G6PD deficiency.</li>
<li>Pregnancy.</li>
<li>Kidney failure and dialysis, and liver cirrhosis.</li>
<li>Hemoglobin variants, with some assay methods.</li>
</ul>

<h2 id="cadence">How often should you test?</h2>
<ul class="list">
<li><b>From age 35, everyone</b>, and if results are normal, at least every 3 years <sup><a href="#r1">1</a></sup>.</li>
<li><b>At any age</b> with overweight plus one more risk factor, such as family history or high blood pressure <sup><a href="#r1">1</a></sup>.</li>
<li><b>With prediabetes:</b> every year <sup><a href="#r1">1</a></sup>.</li>
<li><b>During a lifestyle change:</b> every 3 to 6 months, to confirm the direction has changed. Less than three months doesn't give HbA1c time to respond.</li>
</ul>
<p>You can estimate diabetes risk without a test using the <a href="/en/calc/diabetes-risk.html">diabetes risk calculator</a>.</p>

<h2 id="track">Tracking over time</h2>
<p>An HbA1c rising from 5.2% to 5.6% over four years stays "normal" the whole way. But that's exactly the trend that matters, especially alongside rising triglycerides or <a href="/en/guide/fatty-liver-masld-markers.html">ALT</a>. A difference of a tenth of a percent between two tests can come from measurement variation, so look at the line across several tests rather than one gap. On the difference between "normal" and "optimal", see <a href="/en/guide/normal-vs-optimal-range.html">normal vs optimal range</a>.</p>
<div class="cta-card"><div><b>HbA1c, glucose and insulin on one chart</b><span>Optimal plots all three over the years, calculates HOMA-IR from each test, and shows what moved first.</span></div><a class="btn btn-hi" href="/app/?demo=1">Peek at the demo</a></div>
<p>Practitioners: <a href="/en/clinics/">Optimal for clinics</a> automatically flags patients whose HbA1c enters the prediabetes range or rises on two consecutive tests.</p>
''',
 faq=[('Is an HbA1c of 5.6% normal?','Yes. Most Israeli health funds count up to 5.7% as normal, with prediabetes from 5.8% to 6.4% (Maccabi recently moved its cutoff to 5.6%). Still, look at the trend: if it has crept up in recent years, or fasting insulin is high, it is worth discussing with your doctor.'),
      ('Do I need to fast for an HbA1c test?','No. HbA1c reflects a three-month average and is not affected by your last meal. If glucose or insulin are drawn at the same time, those do require at least 8 hours of fasting.'),
      ('How can HbA1c be normal while fasting glucose is high?','The two measure different things: one moment in the morning versus a three-month average. A consistent gap is a reason for a work-up with your doctor, since conditions such as anemia can affect HbA1c.'),
      ('What is eAG?','Estimated average glucose, calculated from HbA1c as 28.7 times HbA1c minus 46.7. For example, an HbA1c of 5.7% corresponds to an average glucose of about 117 mg/dL.'),
      ('Should I use a CGM if I do not have diabetes?','A CGM can show your personal response to meals, but the ADA says there is currently not enough evidence to use it for diagnosis. In healthy people, brief rises above 140 mg/dL are a normal part of the day.'),
      ('How often should HbA1c be tested?','From age 35, at least every 3 years if normal, and every year with prediabetes. With overweight and another risk factor, testing starts at any age.')],
 related=['eating-window', 'insulin-resistance-markers', 'fatty-liver-masld-markers'],
),
dict(
 slug='fatty-liver-masld-markers', group='b2c', icon='drop', published='2026-12-21',
 title='Fatty Liver Blood Tests: ALT, AST, GGT and the FIB-4 Score (MASLD) | Optimal',
 h1='Fatty liver (MASLD) blood tests: what ALT, AST, GGT and FIB-4 tell you',
 desc='How to spot signs of fatty liver in routine blood tests: ALT, AST, GGT, triglycerides, and the FIB-4 score that estimates fibrosis risk. Thresholds from AASLD and EASL guidance, worked examples, and what to do.',
 kicker='Liver and metabolism',
 summary='<b>A blood test alone can\'t diagnose fatty liver</b>, but it gives two important clues: liver enzymes (ALT, AST, GGT) that signal stress on the liver, and the <b>FIB-4 score</b>, calculated from age, AST, ALT and platelets, which estimates the risk of advanced scarring. A FIB-4 below 1.3 suggests low risk; above 2.67 suggests high risk that needs a work-up. And note: a normal ALT does not rule out fatty liver.',
 read=10,
 toc=[('glance','At a glance: the key numbers'),('what','What MASLD is'),('blood','Can a blood test detect fatty liver?'),('enzymes','ALT, AST and GGT: what each one says'),('metabolic','The five metabolic criteria'),('fib4','FIB-4: the score most people never hear about'),('next','What comes after FIB-4'),('act','What improves the liver'),('track','Tracking over time')],
 body='''
<h2 id="glance">At a glance: the key numbers</h2>
<div class="tbl"><table>
<tr><th>Marker</th><th>Number</th><th>Source</th></tr>
<tr><td>Truly healthy ALT</td><td>29 to 33 IU/L in men, 19 to 25 in women</td><td>ACG 2017 <sup><a href="#r4">4</a></sup></td></tr>
<tr><td>FIB-4 low risk</td><td>Below 1.3 (age 65+: below 2.0)</td><td>AASLD 2023, EASL 2024 <sup><a href="#r2">2</a></sup><sup><a href="#r3">3</a></sup></td></tr>
<tr><td>FIB-4 high risk</td><td>Above 2.67</td><td>AASLD 2023 <sup><a href="#r8">8</a></sup></td></tr>
<tr><td>FibroScan (liver stiffness)</td><td>Below 8 kPa low, 8 to 12 intermediate, above 12 high</td><td>AASLD 2023 <sup><a href="#r8">8</a></sup></td></tr>
<tr><td>Triglycerides as a criterion</td><td>150 mg/dL or more</td><td>MASLD definition 2023 <sup><a href="#r9">9</a></sup></td></tr>
<tr><td>Global prevalence</td><td>About 30% of adults; 36.5% in the Middle East and North Africa</td><td>Younossi 2023 <sup><a href="#r5">5</a></sup></td></tr>
</table></div>

<h2 id="what">What is MASLD?</h2>
<p><b>MASLD is the new name for fatty liver not caused by alcohol: fat build-up in the liver plus at least one cardiometabolic risk factor.</b> In 2023 the international liver societies replaced the old name NAFLD with MASLD, to stress that this is a metabolic disease and not just "the absence of alcohol" <sup><a href="#r1">1</a></sup>.</p>
<p>The same consensus created a category called MetALD: MASLD with moderate alcohol intake, 140 to 350 g a week for women and 210 to 420 g a week for men <sup><a href="#r1">1</a></sup>.</p>
<p>Fatty liver affects about 30% of adults worldwide, and prevalence rose by roughly 50% between the 1990s and the late 2010s <sup><a href="#r5">5</a></sup>. In most cases it is completely silent, so it's found by chance on a blood test or an ultrasound.</p>

<h2 id="blood">Can a blood test detect fatty liver?</h2>
<p>Not directly. Liver fat is seen on imaging, such as ultrasound. Blood tests give two kinds of clues: <b>liver enzymes</b>, which show the liver is under stress, and <b>calculated scores</b> such as FIB-4, which estimate whether scarring (fibrosis) has started.</p>
<p>The point most online articles miss: <b>a normal ALT does not rule out fatty liver</b>. The 2024 joint European guidelines note that people with normal enzymes can still have significant liver inflammation and even advanced fibrosis. They also state that scores like FIB-4 are more accurate than ALT and AST for detecting fibrosis <sup><a href="#r3">3</a></sup>.</p>

<h2 id="enzymes">ALT, AST and GGT: what each one says</h2>
<div class="tbl"><table>
<tr><th>Marker</th><th>What it measures</th><th>What to know</th></tr>
<tr><td>ALT</td><td>An enzyme found mainly in the liver; rises when liver cells are injured</td><td>The most liver-specific of the three. Many labs' upper limit is above the truly healthy value <sup><a href="#r4">4</a></sup></td></tr>
<tr><td>AST</td><td>An enzyme in the liver, but also in muscle and heart</td><td>In fatty liver, AST is usually lower than ALT. The reverse raises a question about alcohol <sup><a href="#r9">9</a></sup></td></tr>
<tr><td>GGT</td><td>A bile duct and liver enzyme</td><td>Sometimes raised in fatty liver, but also with alcohol and some medications. Not specific</td></tr>
</table></div>
<p>On ALT, the American College of Gastroenterology stated in 2017 that a truly healthy normal ALT is <b>29 to 33 IU/L in men and 19 to 25 IU/L in women</b>, and that levels above this should be assessed <sup><a href="#r4">4</a></sup>. So an ALT of 40 in a man or 32 in a woman may appear on a lab report without a flag and still be above what the guideline considers normal.</p>
<p class="muted">ALT can also rise temporarily after strenuous exercise, some medications or a passing illness. A single high value calls for a repeat test and context, not a conclusion.</p>

<h2 id="metabolic">The five metabolic criteria of MASLD</h2>
<p>For fatty liver to be classed as MASLD, at least one of these five is needed <sup><a href="#r9">9</a></sup>:</p>
<div class="tbl"><table>
<tr><th>Criterion</th><th>Threshold</th></tr>
<tr><td>Weight or waist</td><td>BMI above 25 (above 23 in Asian populations), or waist above 94 cm in men and 80 cm in women. The metabolic syndrome definition uses higher cutoffs: above 102 cm in men and 88 in women, or a waist-to-hip ratio above 0.9 in men and 0.85 in women</td></tr>
<tr><td>Glucose</td><td>Fasting glucose 100 mg/dL or more, or <a href="/en/guide/hba1c.html">HbA1c</a> 5.7% or more, or type 2 diabetes</td></tr>
<tr><td>Blood pressure</td><td>130/85 or more, or on treatment</td></tr>
<tr><td>Triglycerides</td><td>150 mg/dL or more, or on lipid-lowering treatment</td></tr>
<tr><td>Low HDL</td><td>Below 40 mg/dL in men and 50 in women</td></tr>
</table></div>
<p>Notice that most come from a routine blood test. When high triglycerides, low HDL and borderline glucose show up together with a rising ALT, that's one metabolic picture, usually tied to <a href="/en/guide/insulin-resistance-markers.html">insulin resistance</a>. The <a href="/en/calc/trig-hdl.html">triglyceride to HDL ratio</a> is a quick way to see it.</p>

<h2 id="fib4">FIB-4: the score most people never hear about</h2>
<p><b>FIB-4 is a calculated score that estimates the risk of advanced liver fibrosis from four values already on a routine blood test: age, AST, ALT and platelet count.</b> The formula <sup><a href="#r7">7</a></sup>:</p>
<div class="callout"><i class="ph-duotone ph-calculator"></i><div><b>FIB-4 = (age × AST) ÷ (platelets × √ALT)</b><br>Age in years, AST and ALT in IU/L, platelets in 10<sup>9</sup>/L (for example 220).</div></div>
<p>US and European guidance recommend it as the first step for anyone with fatty liver or metabolic risk factors <sup><a href="#r2">2</a></sup><sup><a href="#r3">3</a></sup>:</p>
<div class="tbl"><table>
<tr><th>FIB-4 result</th><th>Meaning</th><th>What guidelines suggest</th></tr>
<tr><td>Below 1.3</td><td>Low risk of advanced fibrosis</td><td>Follow up in primary care, recalculate every 1 to 3 years</td></tr>
<tr><td>1.3 to 2.67</td><td>Indeterminate</td><td>Second test: FibroScan or the ELF blood test</td></tr>
<tr><td>Above 2.67</td><td>High risk</td><td>Referral to a liver specialist</td></tr>
</table></div>
<p class="muted">From age 65 a cutoff of 2.0 is used instead of 1.3, and under 35 the score is less reliable <sup><a href="#r8">8</a></sup>.</p>
<p><b>Two examples:</b></p>
<ul class="list">
<li>Age 52, AST 32, ALT 40, platelets 220: (52 × 32) ÷ (220 × 6.32) = <b>1.20</b>. Low risk.</li>
<li>Age 60, AST 48, ALT 45, platelets 160: (60 × 48) ÷ (160 × 6.71) = <b>2.68</b>. Above 2.67, so it warrants a work-up.</li>
</ul>
<p>Look at the second example: the ALT of 45 might be flagged as mildly high, but what really matters is the combination of age, AST above ALT and relatively low platelets. You only see that combination when you calculate it.</p>

<h2 id="next">What comes after FIB-4?</h2>
<ol class="list">
<li><b>Low FIB-4:</b> keep following up. Per AASLD, recalculate every 1 to 2 years with diabetes, prediabetes or two or more metabolic risk factors, and every 2 to 3 years otherwise <sup><a href="#r8">8</a></sup>.</li>
<li><b>FIB-4 of 1.3 or more:</b> a second test, usually FibroScan (liver stiffness) or the ELF blood test. A FibroScan below 8 kPa suggests low risk <sup><a href="#r8">8</a></sup>. In Israel, health funds don't calculate FIB-4 routinely, and FibroScan referrals usually come from a liver specialist. So it's worth calculating FIB-4 yourself and bringing the result to your doctor.</li>
<li><b>Intermediate or high results:</b> assessment by a liver specialist, who decides on further work-up.</li>
</ol>
<p>Per the European guidelines, who should be actively checked: people with type 2 diabetes, people with abdominal obesity plus at least one more metabolic risk factor, and people with abnormal liver tests <sup><a href="#r3">3</a></sup>.</p>

<h2 id="act">What improves the liver</h2>
<p>The liver is one of the organs that responds best to change. A study in Gastroenterology followed 293 patients with biopsy-proven fatty liver inflammation (NASH) through a year of lifestyle change <sup><a href="#r6">6</a></sup>:</p>
<div class="tbl"><table>
<tr><th>Weight loss</th><th>What happened in the liver</th></tr>
<tr><td>5% or more</td><td>NASH resolved in 58%</td></tr>
<tr><td>10% or more</td><td>NASH resolved in 90%, and fibrosis regressed in 45%</td></tr>
</table></div>
<ul class="list">
<li>Cut back on alcohol, especially once fatty liver is present.</li>
<li>Regular physical activity, even without large weight loss.</li>
<li>A set eating window can help you eat less, but in a fatty liver trial it added nothing beyond calorie restriction. See <a href="/en/guide/eating-window.html">what trials show on eating windows</a>.</li>
<li>Address the related factors: glucose, blood pressure and blood lipids. Decisions on medication are the doctor's.</li>
</ul>

<h2 id="track">Tracking over time</h2>
<p>The liver is a great example of why <a href="/en/guide/normal-vs-optimal-range.html">"normal" isn't enough</a>: an ALT creeping from 22 to 36 over three years may still be in range, and FIB-4 doesn't appear on the lab report at all. Good tracking calculates FIB-4 from every test and plots ALT next to triglycerides and HbA1c.</p>
<div class="cta-card"><div><b>FIB-4 and ALT on one chart, from every test</b><span>Optimal reads your lab report from a photo, calculates scores like FIB-4 and TG/HDL, and shows the trend against the optimal range.</span></div><a class="btn btn-hi" href="/app/?demo=1">Peek at the demo</a></div>
<p>Practitioners: <a href="/en/clinics/">Optimal for clinics</a> flags patients whose FIB-4 crossed a threshold or whose ALT is trending up, so you know who to refer for a work-up.</p>
''',
 faq=[('Does a normal ALT rule out fatty liver?','No. The 2024 European guidelines note that significant inflammation and even advanced fibrosis can exist with normal liver enzymes. People with metabolic risk factors need assessment even when ALT is normal.'),
      ('What is the difference between NAFLD and MASLD?','It is a name change agreed in 2023. MASLD means fatty liver plus at least one cardiometabolic risk factor, stressing that it is a metabolic disease. Most people previously labelled NAFLD are now MASLD.'),
      ('How is FIB-4 calculated?','Multiply age by AST, then divide by the platelet count times the square root of ALT. Below 1.3 suggests low risk; above 2.67 suggests high risk.'),
      ('AST is higher than ALT. What does that mean?','In fatty liver ALT is usually higher than AST. The reverse can occur with alcohol, with advanced fibrosis, or from a non-liver source such as muscle. It is a reason to talk to your doctor.'),
      ('Is fatty liver reversible?','Often, yes. In a study of 293 patients, 10% weight loss led to NASH resolution in 90% and fibrosis regression in 45%.'),
      ('How often should I be tested?','At low risk, guidelines suggest recalculating FIB-4 every 1 to 3 years depending on risk factors. During a lifestyle change, liver enzymes are often rechecked every 3 to 6 months as your doctor advises.')],
 related=['eating-window', 'insulin-resistance-markers', 'hba1c'],
),
dict(
 slug='hs-crp', group='b2c', icon='fire', published='2026-12-21',
 title='hs-CRP Test: The Silent Inflammation Marker That Predicts Heart Risk | Optimal',
 h1='hs-CRP: the silent inflammation test that predicts heart risk',
 desc='What hs-CRP is, how it differs from standard CRP, what the values mean (below 1, 1 to 3, above 3 mg/L), how to test correctly, and what the 2025 ACC statement recommending it for everyone says.',
 kicker='Heart and blood vessels',
 summary='<b>hs-CRP is a high-sensitivity blood test for C-reactive protein that measures low-grade chronic inflammation and is used to assess cardiovascular risk.</b> A value below 1 mg/L suggests low risk, 1 to 3 average risk, and above 3 high risk. In 2025 the American College of Cardiology recommended measuring hs-CRP in everyone assessed for cardiovascular risk, alongside cholesterol testing.',
 read=8,
 toc=[('glance','At a glance: the values'),('what','What hs-CRP measures'),('vs','hs-CRP vs standard CRP'),('units','The units trap: mg/L vs mg/dL'),('why','Why inflammation matters for the heart'),('who','Who should be tested'),('how','How to test correctly'),('lower','What lowers hs-CRP'),('track','Tracking over time')],
 body='''
<h2 id="glance">At a glance: the values</h2>
<div class="tbl"><table>
<tr><th>hs-CRP (mg/L)</th><th>Meaning</th><th>Source</th></tr>
<tr><td>Below 1</td><td>Low cardiovascular risk</td><td>AHA/CDC 2003 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>1 to 3</td><td>Average risk</td><td>AHA/CDC 2003 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Above 3</td><td>High risk</td><td>AHA/CDC 2003 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>2 or more</td><td>A "risk-enhancing factor" in US guidelines</td><td>AHA/ACC 2018 <sup><a href="#r2">2</a></sup></td></tr>
<tr><td>Above 10</td><td>Usually acute inflammation or infection; repeat the test</td><td>AHA/CDC 2003 <sup><a href="#r1">1</a></sup></td></tr>
</table></div>

<h2 id="what">What does hs-CRP measure?</h2>
<p><b>CRP (C-reactive protein) is a protein the liver makes in response to inflammation. hs-CRP is the same protein measured with an assay sensitive enough to detect very low levels.</b> That sensitivity matters because the inflammation tied to atherosclerosis is quiet and chronic, at levels of 1 to 3 mg/L, not the inflammation of an infection that pushes CRP into the tens or hundreds.</p>

<h2 id="vs">hs-CRP vs standard CRP: what's the difference?</h2>
<div class="tbl"><table>
<tr><th></th><th>Standard CRP</th><th>hs-CRP</th></tr>
<tr><td>Used for</td><td>Detecting infection or acute inflammation</td><td>Assessing cardiovascular risk</td></tr>
<tr><td>Relevant range</td><td>Tens to hundreds of mg/L</td><td>Below 1 to about 10 mg/L</td></tr>
<tr><td>When it's ordered</td><td>Fever, pain, suspected infection</td><td>Routine check-up, when the person is well</td></tr>
</table></div>
<p>A lab report doesn't always make this clear. Some labs report plain "CRP" with a lower limit that can't distinguish 0.5 from 2.5. If the goal is cardiovascular risk, ask specifically for hs-CRP.</p>

<h2 id="units">The units trap: mg/L vs mg/dL</h2>
<p>Guideline cutoffs (1, 2 and 3) are in <b>mg/L</b>. Some labs report CRP in <b>mg/dL</b>, a unit 10 times larger. A value of 0.3 mg/dL equals 3 mg/L, already at the high-risk threshold, even though it looks like a small number.</p>
<div class="callout"><i class="ph-duotone ph-map-pin"></i><div><b>In Israel, in practice:</b> health funds run standard CRP, not hs-CRP, and reports mark normal up to 5 mg/L (0.5 mg/dL). At Optimal, following Dr. Dan Keret, the optimal target is up to 1 mg/L (0.1 mg/dL), and above 5 (0.5) signals inflammation.</div></div>
<div class="callout"><i class="ph-duotone ph-warning-circle"></i><div><b>Rule of thumb:</b> if your result is in mg/dL, multiply by 10 before comparing with the table. A good tracking system does this conversion automatically, so a multi-year chart never mixes units.</div></div>

<h2 id="why">Why inflammation matters for the heart: what the studies show</h2>
<p>Atherosclerosis isn't only cholesterol build-up; it's also an inflammatory process in the artery wall. Three large studies turned hs-CRP from an interesting marker into one with practical consequences:</p>
<div class="tbl"><table>
<tr><th>Study</th><th>What it tested</th><th>What it found</th></tr>
<tr><td>Women's Health Study, 2024</td><td>27,939 women followed for 30 years</td><td>Those with the highest hs-CRP had 70% higher risk than the lowest. For comparison: LDL 36% and Lp(a) 33% <sup><a href="#r6">6</a></sup></td></tr>
<tr><td>JUPITER, 2008</td><td>People with LDL below 130 mg/dL but hs-CRP of 2 or more</td><td>A statin cut cardiovascular events by 44% (hazard ratio 0.56) in people whose LDL was considered normal <sup><a href="#r4">4</a></sup></td></tr>
<tr><td>CANTOS, 2017</td><td>10,061 people after a heart attack, anti-inflammatory treatment with no effect on cholesterol</td><td>Fewer cardiovascular events. In the follow-up analysis, those whose hs-CRP fell below 2 benefited most <sup><a href="#r5">5</a></sup><sup><a href="#r8">8</a></sup></td></tr>
</table></div>
<p>The 2025 ACC scientific statement notes that in people with known heart disease, hs-CRP predicts future events at least as well as LDL, even in those on statins <sup><a href="#r3">3</a></sup>.</p>
<p>The practical takeaway: hs-CRP doesn't replace <a href="/en/guide/apob.html">ApoB</a>, LDL and <a href="/en/guide/lpa.html">Lp(a)</a>, it complements them. In the women's study, combining all three identified more than three times the risk of coronary heart disease <sup><a href="#r6">6</a></sup>.</p>

<h2 id="who">Who should be tested?</h2>
<p>This is where recommendations have shifted. In 2003 the AHA/CDC statement did not recommend screening the whole population, mainly people at intermediate risk <sup><a href="#r1">1</a></sup>. The 2025 ACC statement goes further: it recommends measuring hs-CRP in <b>everyone</b> undergoing cardiovascular risk assessment, in primary and secondary prevention, together with cholesterol testing <sup><a href="#r3">3</a></sup><sup><a href="#r7">7</a></sup>.</p>
<p>Per the same statement, in primary prevention a value above 3 mg/L in someone who isn't acutely ill signals increased inflammatory risk and supports lifestyle intervention. If it stays high, the statement suggests considering statin therapy regardless of LDL. That decision, of course, is the doctor's <sup><a href="#r7">7</a></sup>.</p>

<h2 id="how">How to test correctly</h2>
<ul class="list">
<li><b>When you're well.</b> Not during a cold, infection or injury, or in the two weeks after. Very strenuous exercise the day before can also raise the value.</li>
<li><b>Two tests.</b> The original guidance recommends averaging two measurements about two weeks apart <sup><a href="#r1">1</a></sup>.</li>
<li><b>Above 10 mg/L:</b> don't interpret it as cardiovascular risk. Repeat the test and look for a source of inflammation <sup><a href="#r1">1</a></sup>.</li>
<li><b>Same lab, same units</b> when comparing over time.</li>
</ul>

<h2 id="lower">What lowers hs-CRP?</h2>
<p>hs-CRP responds well to lifestyle change, since much of it comes from abdominal fat and insulin resistance. The 2025 ACC statement recommends <sup><a href="#r3">3</a></sup>:</p>
<ul class="list">
<li>At least 150 minutes of physical activity a week.</li>
<li>A Mediterranean or DASH diet.</li>
<li>Omega-3 from food: two to three meals of fatty fish a week.</li>
</ul>
<p>Weight loss and quitting smoking lower it too. On medication, statins lowered hs-CRP by about 37% in JUPITER <sup><a href="#r4">4</a></sup>. Treatment decisions are the doctor's.</p>
<p>Two daily habits with evidence on inflammatory markers: <a href="/en/guide/fruit-vegetable-servings.html">fruit and vegetable servings and plant diversity</a>, and <a href="/en/guide/fermented-foods.html">fermented foods</a>.</p>

<h2 id="track">Tracking over time</h2>
<p>hs-CRP is a "noisy" marker: it jumps with every cold. A single value says little; three or four measurements over time say a lot. A chart showing hs-CRP stable around 0.8 with a one-off spike to 6 in winter tells a very different story from one climbing steadily from 1.5 to 4.</p>
<div class="cta-card"><div><b>hs-CRP on a chart, in consistent units</b><span>Optimal converts units automatically, shows each value against the optimal range, and lets you see whether a spike was a one-off or a trend.</span></div><a class="btn btn-hi" href="/app/?demo=1">Peek at the demo</a></div>
<p>Practitioners: <a href="/en/clinics/">Optimal for clinics</a> shows every patient's hs-CRP alongside ApoB and Lp(a), and flags who is trending up. And why not to settle for the normal range: see <a href="/en/guide/normal-vs-optimal-range.html">normal vs optimal range</a>.</p>
''',
 faq=[('What is the difference between CRP and hs-CRP?','It is the same protein. hs-CRP uses a more sensitive assay that detects low levels, from below 1 to about 10 mg/L, and is used for cardiovascular risk. Standard CRP is mainly used to detect infection or acute inflammation.'),
      ('What is a normal hs-CRP level?','Below 1 mg/L is considered low cardiovascular risk, 1 to 3 average, and above 3 high. US guidelines treat 2 mg/L or more as a risk-enhancing factor.'),
      ('My hs-CRP is above 10. Does that mean heart disease?','Not necessarily. A value above 10 mg/L usually reflects acute inflammation or infection. The guidance is to repeat the test and look for a source, not to read it as cardiovascular risk.'),
      ('Do I need to fast for an hs-CRP test?','Special fasting is usually not required for hs-CRP itself, but it is often drawn with lipid or glucose tests that do need fasting. It matters more to test when you are well, with no infection or injury in the past two weeks.'),
      ('Should everyone be tested?','The 2025 American College of Cardiology statement recommends measuring hs-CRP in everyone undergoing cardiovascular risk assessment, together with cholesterol. The older 2003 guidance was narrower. Ask your doctor.'),
      ('How can I lower hs-CRP?','At least 150 minutes of exercise a week, a Mediterranean diet, weight loss, quitting smoking, and fatty fish two to three times a week. When medication is needed, the decision is your doctor\'s.')],
 related=['fermented-foods', 'fruit-vegetable-servings', 'apob'],
),
dict(
 slug='vitamin-d', group='b2c', icon='sun', published='2026-12-21',
 title='Vitamin D Blood Test: What Level Is Normal, and Why Guidelines Disagree | Optimal',
 h1='Vitamin D blood test: what level is normal, and why guidelines disagree',
 desc='What the 25(OH)D test measures, what counts as normal (20 or 30 ng/mL), how to convert to nmol/L, how often to test, when levels are too high, and what changed in the 2024 Endocrine Society guideline.',
 kicker='Deficiencies and nutrition',
 summary='<b>Vitamin D status is measured with a blood test called 25(OH)D.</b> Per the US Institute of Medicine (IOM), 20 ng/mL (50 nmol/L) or more is adequate for most people, below 12 indicates deficiency, and above 50 brings no added benefit and possible harm. The Endocrine Society set a target of 30 in 2011, but in 2024 concluded there is not enough evidence for any target level and advised against routinely testing healthy people.',
 read=8,
 toc=[('glance','At a glance: the values'),('test','Which test measures vitamin D'),('normal','What counts as normal, and why the dispute'),('units','ng/mL vs nmol/L'),('who','Who should be tested'),('cadence','How often to test'),('high','When the level is too high'),('evidence','What the large trials found'),('track','Tracking over time')],
 body='''
<h2 id="glance">At a glance: the values</h2>
<div class="tbl"><table>
<tr><th>25(OH)D (ng/mL)</th><th>nmol/L</th><th>Meaning per NIH/IOM</th></tr>
<tr><td>Below 12</td><td>Below 30</td><td>Deficiency, with risk of rickets in children and osteomalacia in adults</td></tr>
<tr><td>12 to 20</td><td>30 to 50</td><td>Inadequate for bone health in most people</td></tr>
<tr><td>20 or more</td><td>50 or more</td><td>Adequate for most people</td></tr>
<tr><td>Above 50</td><td>Above 125</td><td>No proven benefit; possible adverse effects, especially above 60</td></tr>
</table></div>
<p class="muted">Source: NIH Office of Dietary Supplements, based on the IOM <sup><a href="#r1">1</a></sup>. The Endocrine Society defined deficiency as below 20 and a target of 30 or more in 2011 <sup><a href="#r4">4</a></sup>, and stepped back from setting thresholds in 2024 <sup><a href="#r2">2</a></sup>.</p>

<h2 id="test">Which test measures vitamin D?</h2>
<p><b>The right test is 25-hydroxyvitamin D, or 25(OH)D: the circulating form of vitamin D that reflects the body's stores.</b> Its half-life in blood is about 15 days <sup><a href="#r1">1</a></sup>.</p>
<p>There's another test, of the active form 1,25(OH)2D, but per the NIH it is generally not a good indicator of vitamin D status <sup><a href="#r1">1</a></sup>. It's used only in specific medical situations.</p>

<h2 id="normal">What counts as normal, and why is there a dispute?</h2>
<p>Vitamin D may be the clearest example that "normal" depends on who you ask:</p>
<div class="tbl"><table>
<tr><th>Body</th><th>Year</th><th>Position</th></tr>
<tr><td>IOM (US Institute of Medicine)</td><td>2011</td><td>20 ng/mL is adequate for 97.5% of the population. Above 50 not advised <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Endocrine Society</td><td>2011</td><td>Deficiency below 20, insufficiency 21 to 29, target 30 or more <sup><a href="#r4">4</a></sup></td></tr>
<tr><td>Endocrine Society</td><td>2024</td><td>Not enough evidence to set a target level. Don't test routinely <sup><a href="#r2">2</a></sup><sup><a href="#r3">3</a></sup></td></tr>
</table></div>
<p>Why the difference? The IOM looked at the whole population and asked what is enough for bone health. The 2011 guideline was aimed at treating individual at-risk patients, so it aimed higher. In 2024, after large trials showed no benefit of supplements for healthy people, the Society itself dropped the target.</p>
<p>Labs have shifted too. Labcorp, for example, notes that many labs once treated 30 or more as sufficient, while current guidance treats 20 or more as sufficient for most people <sup><a href="#r6">6</a></sup>. Your report may show a different range from your last test.</p>

<h2 id="units">ng/mL vs nmol/L</h2>
<p>Labs report vitamin D in two units. The conversion is simple: <b>ng/mL × 2.5 = nmol/L</b> <sup><a href="#r1">1</a></sup>. 20 ng/mL is 50 nmol/L, and 30 is 75. A value of 45 looks excellent in one unit and low in the other, so always check what's written next to the number.</p>
<div class="callout"><i class="ph-duotone ph-warning-circle"></i><div><b>Another trap:</b> different 25(OH)D assays give different results, sometimes falsely high or low <sup><a href="#r1">1</a></sup>. When comparing over time, stick to the same lab.</div></div>

<h2 id="who">Who should be tested?</h2>
<p>Per the 2024 guideline, routine testing isn't needed for healthy people, including people with darker skin or obesity <sup><a href="#r3">3</a></sup>. Instead, it suggests supplementation without testing for groups where benefit was found: children and adolescents up to 18, adults 75 and older, pregnant people, and people with prediabetes <sup><a href="#r3">3</a></sup>.</p>
<p>Testing does make sense when there's a medical reason: osteoporosis, intestinal malabsorption, kidney or liver disease, or medications that affect vitamin D metabolism. That's the doctor's call.</p>

<h2 id="cadence">How often should you test?</h2>
<ul class="list">
<li><b>No medical reason, no change:</b> frequent testing isn't needed. In Israel's Maccabi health fund, for example, the test is covered once every two years, and an earlier repeat needs approval <sup><a href="#r5">5</a></sup>.</li>
<li><b>After starting or changing a supplement:</b> usually after about six months, and not before three. With a half-life of about 15 days, it takes a few months for the level to settle, and testing too early shows a level that hasn't reached its plateau.</li>
<li><b>In the same season:</b> vitamin D depends on sun exposure. Comparing a September test with a February test mixes season with real change.</li>
</ul>

<h2 id="high">When is the level too high?</h2>
<p>Vitamin D toxicity is rare and almost always comes from high-dose supplements, not from sun or food. Per the NIH, in toxicity the level is usually above 150 ng/mL (375 nmol/L), and it shows up mainly as high blood calcium <sup><a href="#r1">1</a></sup>. The US Food and Nutrition Board advises avoiding levels above about 50 to 60 ng/mL <sup><a href="#r1">1</a></sup>.</p>
<p>The adult upper intake limit is 4,000 IU (100 mcg) a day, and the recommended intake is 600 IU up to age 70 and 800 IU above 70 <sup><a href="#r1">1</a></sup>. The right dose for each person is the doctor's decision.*</p>
<p class="muted">* Dr. Dan Keret, Optimal's clinical advisor, recommends a target of 40 to 70 ng/mL. Reaching it usually takes 4,000 to 6,000 IU a day, more than the general upper limit, so only under a doctor's supervision with repeat blood tests.</p>

<h2 id="evidence">What did the large trials find?</h2>
<p>The US VITAL trial tested 2,000 IU of vitamin D3 a day against placebo. The supplement did not reduce heart attacks, strokes or cardiovascular deaths, did not reduce the main cancer types, and in the ancillary study of 25,871 participants over 5.3 years it did not reduce fractures either <sup><a href="#r1">1</a></sup>. These trials are part of why the 2024 guideline dropped the target for healthy people.</p>
<p>The takeaway: a real deficiency should be treated. But chasing an "optimal" level of 50 or 60 in a healthy person isn't currently backed by evidence. It's a good example of the point in <a href="/en/guide/normal-vs-optimal-range.html">normal vs optimal range</a>: optimal must be evidence-based, not simply "more".</p>

<h2 id="track">Tracking over time</h2>
<p>When tracking vitamin D, two things matter: consistent units, and knowing when a supplement was started relative to the test. A chart rising from 14 to 32 ng/mL three months after starting a supplement says the treatment worked. A chart bouncing between 18 in winter and 35 in summer is about seasons.</p>
<div class="cta-card"><div><b>Vitamin D in consistent units, on one chart</b><span>Optimal converts between ng/mL and nmol/L automatically and shows each value against the optimal range and your past tests.</span></div><a class="btn btn-hi" href="/app/?demo=1">Peek at the demo</a></div>
<p>Practitioners: <a href="/en/clinics/">Optimal for clinics</a> flags patients with deficiency and reminds you when a re-test is due after treatment starts. The full marker panel is in the <a href="/en/guide/blood-test-tracking-clinic.html">guide to multi-year tracking in a clinic</a>.</p>
''',
 faq=[('What is a normal vitamin D level?','Per the NIH and IOM, 20 ng/mL (50 nmol/L) or more is adequate for most people, and below 12 indicates deficiency. The Endocrine Society set a target of 30 in 2011, but in 2024 concluded there is not enough evidence for a target level.'),
      ('How do I convert ng/mL to nmol/L?','Multiply by 2.5. 20 ng/mL is 50 nmol/L, and 30 is 75.'),
      ('How often should vitamin D be tested?','Without a medical reason frequent testing is not needed, and the 2024 guideline advises against routinely testing healthy people. After starting a supplement, test usually after about six months (not before three), ideally in the same season.'),
      ('Can vitamin D be too high?','Yes, but it is rare and almost always due to high-dose supplements. Per the NIH, toxicity usually occurs above 150 ng/mL, and levels above about 50 to 60 are best avoided.'),
      ('I take a supplement. Do I need testing?','Not always. If there is a medical reason or your doctor wants to confirm the dose, test about six months after starting. The right dose is your doctor\'s decision.'),
      ('What time of year is best to test?','There is no single right season, but to compare tests it is best to test in the same season each time, since levels depend on sun exposure.')],
 related=['normal-vs-optimal-range','hs-crp','blood-test-tracking-clinic'],
),
dict(
 slug='fruit-vegetable-servings', group='b2c', icon='leaf', published='2026-12-21',
 title='How Many Servings of Fruit and Vegetables a Day? The Evidence, Plant Diversity and What Counts | Optimal',
 h1='How many servings of fruit and vegetables do you really need a day?',
 desc='What the largest studies show on daily fruit and vegetable servings (5 vs 10), what counts as a serving (80 g), why plant diversity matters for the gut, and how it links to hs-CRP and blood lipids. Plus how to track the habit.',
 kicker='Daily habits',
 summary='<b>About 5 servings of fruit and vegetables a day, 2 of fruit and 3 of vegetables, are linked to the lowest mortality</b> in a study of more than two million people. A serving is about 80 g. Another meta-analysis found added benefit up to about 800 g a day, or 10 servings. Variety matters too: people eating more than 30 plant types a week had a more diverse gut microbiome.',
 read=8,
 toc=[('glance','At a glance: the numbers'),('how-many','How many servings: 5 or 10?'),('serving','What counts as a serving'),('which','Which produce counts, and which doesn\'t'),('diversity','Plant diversity: 30 types a week'),('markers','How it links to your blood tests'),('practical','Getting to 5 a day in practice'),('track','Tracking the habit')],
 body='''
<h2 id="glance">At a glance: the numbers</h2>
<div class="tbl"><table>
<tr><th>Topic</th><th>Number</th><th>Source</th></tr>
<tr><td>Intake linked to lowest mortality</td><td>About 5 servings a day: 2 fruit and 3 vegetables</td><td>Wang 2021 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Lower mortality at 5 vs 2 servings</td><td>13% all-cause, 12% cardiovascular</td><td>Wang 2021 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Intake with the largest benefit in a meta-analysis</td><td>800 g a day (about 10 servings)</td><td>Aune 2017 <sup><a href="#r2">2</a></sup></td></tr>
<tr><td>Serving size</td><td>80 g. Dried fruit: 30 g</td><td>NHS <sup><a href="#r5">5</a></sup></td></tr>
<tr><td>Plant diversity</td><td>More than 30 types a week: more diverse microbiome</td><td>American Gut <sup><a href="#r4">4</a></sup></td></tr>
</table></div>

<h2 id="how-many">How many servings a day: 5 or 10?</h2>
<p><b>According to the largest study to date, about 5 servings a day, 2 of fruit and 3 of vegetables, are linked to the longest life.</b> The study, published in Circulation in 2021, combined two US cohorts followed for up to 30 years with a pooled analysis of 26 studies covering about 1.9 million participants. Compared with 2 servings a day, 5 servings were linked to 13% lower all-cause mortality, 12% lower cardiovascular mortality, 10% lower cancer mortality and 35% lower respiratory mortality. Beyond 5 servings there was no added benefit <sup><a href="#r1">1</a></sup>.</p>
<p>A 2017 meta-analysis of 95 studies came to a slightly different picture: benefit kept rising up to about 800 g a day, around 10 servings. Compared with very low intake, 800 g was linked to 24% lower risk of heart disease, 33% lower risk of stroke and 31% lower risk of premature death <sup><a href="#r2">2</a></sup><sup><a href="#r7">7</a></sup>.</p>
<div class="callout"><i class="ph-duotone ph-lightbulb"></i><div><b>Reconciling the two:</b> both agree the big jump is from 0 to 2 servings up to 5. If you're at 2 today, your first target is 5. If you're already there, you can keep going. Both are observational, so they show association, not necessarily cause and effect.</div></div>

<h2 id="serving">What counts as a serving?</h2>
<p><b>A serving of fruit or vegetables is about 80 g</b>, fresh, frozen or canned <sup><a href="#r5">5</a></sup>. For fruit, that's roughly an apple, a pear, a small banana or a large mandarin <sup><a href="#r7">7</a></sup>.</p>
<div class="tbl"><table>
<tr><th>What you ate</th><th>How many servings</th></tr>
<tr><td>80 g fresh, frozen or canned fruit or vegetables</td><td>One serving</td></tr>
<tr><td>30 g dried fruit</td><td>One serving, best with a meal</td></tr>
<tr><td>Juice or smoothie</td><td>One serving a day at most, however much you drink</td></tr>
<tr><td>Pulses: lentils, chickpeas, beans</td><td>One serving a day at most</td></tr>
<tr><td>Potatoes</td><td>Don't count; they're a starchy carbohydrate</td></tr>
</table></div>
<p class="muted">Rules per the UK National Health Service <sup><a href="#r5">5</a></sup>. Sweet potatoes, on the other hand, do count.</p>

<h2 id="which">Which produce counts, and which doesn't</h2>
<p>Not all plants are equal. In the 2021 study, leafy greens (lettuce, spinach) and foods rich in beta carotene and vitamin C (citrus, berries, carrots) were linked to benefit. Starchy vegetables such as corn and peas, fruit juices and potatoes were not linked to lower mortality <sup><a href="#r1">1</a></sup>. In the 2017 meta-analysis, apples and pears, citrus, leafy greens and cruciferous vegetables such as broccoli, cabbage and cauliflower stood out <sup><a href="#r7">7</a></sup>.</p>

<h2 id="diversity">Plant diversity: 30 types a week</h2>
<p>Beyond quantity, there's variety. In the American Gut Project, one of the world's largest microbiome studies, people who ate more than 30 plant types a week had a more diverse microbiome than those eating 10 or fewer, and fewer antibiotic resistance genes <sup><a href="#r4">4</a></sup>.</p>
<p>"Plant type" includes vegetables, fruit, legumes, whole grains, nuts, seeds and herbs and spices. 30 sounds like a lot, but a six-vegetable salad, a handful of mixed nuts and a spiced bean stew get you there fast. This is also an observational finding, not a trial proving a health effect.</p>

<h2 id="markers">How it links to your blood tests</h2>
<div class="tbl"><table>
<tr><th>Marker</th><th>What the research shows</th></tr>
<tr><td><a href="/en/guide/hs-crp.html">hs-CRP</a></td><td>A meta-analysis of 83 studies found fruit and vegetable intake lowers CRP and TNF-α, two inflammatory markers <sup><a href="#r3">3</a></sup></td></tr>
<tr><td>LDL and <a href="/en/guide/apob.html">ApoB</a></td><td>A daily serving of pulses (about 130 g) lowered LDL by about 5% across 26 trials. Only one trial measured ApoB, with no significant effect <sup><a href="#r6">6</a></sup></td></tr>
<tr><td>Heart attack and stroke</td><td>Risk falls as intake rises, at least up to 5 servings a day <sup><a href="#r1">1</a></sup><sup><a href="#r2">2</a></sup></td></tr>
</table></div>
<p>To be straight about it: the strongest link is with disease outcomes and inflammatory markers. The direct effect on ApoB is less clear. That's why Optimal shows this habit next to hs-CRP and ApoB, so your next test shows what moves for you.</p>

<h2 id="practical">Getting to 5 a day in practice</h2>
<ul class="list">
<li><b>A vegetable at every meal.</b> Chopped salad at breakfast, vegetables at lunch, a side at dinner: that's 3.</li>
<li><b>Fruit as a snack.</b> An apple or mandarin instead of a snack bar: 2 more.</li>
<li><b>Frozen is fine.</b> Frozen fruit and vegetables count exactly like fresh <sup><a href="#r5">5</a></sup>.</li>
<li><b>Pulses once a day.</b> They count as one serving only, but they also help blood lipids.</li>
<li><b>Eat the colors.</b> Green, orange, red and purple across the week brings you closer to 30 types.</li>
</ul>

<h2 id="track">Tracking the habit</h2>
<p>A habit you don't measure is hard to improve. In the app's Habits tab you log how many servings you ate each day, in a second. Optimal calculates your daily average between one blood test and the next and shows it next to the change in hs-CRP and blood lipids. That way you can see whether averaging 3 servings over the last six months tells a different story from 5.</p>
<div class="cta-card"><div><b>A one-second log, averaged between tests</b><span>In Optimal's Habits tab you log fruit and vegetable servings and see the average next to your markers at the next test.</span></div><a class="btn btn-hi" href="/app/">Open the Habits tab</a></div>
<p>More on the inflammation marker in the <a href="/en/guide/hs-crp.html">hs-CRP guide</a>, and on the companion habit in <a href="/en/guide/fermented-foods.html">fermented foods and the gut</a>.</p>
''',
 faq=[('How many servings of fruit and vegetables do I need a day?','In the large 2021 study, about 5 servings a day, 2 fruit and 3 vegetables, were linked to the lowest mortality. A 2017 meta-analysis found added benefit up to about 10 servings. For most people the first target is 5.'),
      ('How much is a serving?','About 80 g of fruit or vegetables, fresh, frozen or canned. For fruit that is roughly an apple, a pear or a large mandarin. 30 g of dried fruit counts as a serving.'),
      ('Does fruit juice count?','At most one serving a day, however much you drink. In the 2021 study fruit juice was not linked to lower mortality.'),
      ('Do potatoes count as a vegetable?','No. Potatoes are a starchy carbohydrate and do not count. Sweet potatoes do.'),
      ('What does 30 plants a week mean?','A finding from the American Gut Project: people eating more than 30 plant types a week, including vegetables, fruit, legumes, whole grains, nuts and spices, had a more diverse microbiome. It is an observational finding.'),
      ('Do fruit and vegetables lower hs-CRP?','A meta-analysis of 83 studies found fruit and vegetable intake lowers CRP and TNF-α. Individual effects vary, so it is worth tracking the trend in your tests.')],
 related=['hs-crp','fermented-foods','apob'],
),
dict(
 slug='fermented-foods', group='b2c', icon='bowl-food', published='2026-12-21',
 title='Fermented Foods and Your Gut: What the Stanford Trial Found on Inflammation | Optimal',
 h1='Fermented foods and your gut: what the research really shows',
 desc='What the 2021 Stanford trial found on fermented foods, microbiome diversity and 19 inflammatory proteins, what counts as a fermented food (and why sourdough doesn\'t carry live microbes), yogurt and diabetes, who should be careful, and how to track the habit.',
 kicker='Daily habits',
 summary='<b>In a Stanford controlled trial, 10 weeks of a diet rich in fermented foods increased gut microbiome diversity and lowered 19 inflammatory proteins in the blood, including IL-6.</b> Participants reached about 6 servings a day on average of yogurt, kefir, kimchi, fermented vegetables and kombucha. A group on a high-fiber diet did not show the same change.',
 read=7,
 toc=[('glance','At a glance: what we know'),('stanford','The Stanford trial: what it found'),('what','What counts as a fermented food'),('yogurt','Yogurt and diabetes'),('caution','Who should be careful'),('practical','How to start'),('track','Tracking the habit')],
 body='''
<h2 id="glance">At a glance: what we know</h2>
<div class="tbl"><table>
<tr><th>Question</th><th>Answer</th><th>Source</th></tr>
<tr><td>Do fermented foods change the gut?</td><td>Yes. 10 weeks increased microbial diversity</td><td>Wastyk 2021 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Do they lower inflammation?</td><td>19 of 93 inflammatory proteins fell, including IL-6</td><td>Wastyk 2021 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>How much did people eat?</td><td>From 0.4 servings a day at the start to 6.3 at the end</td><td>Wastyk 2021 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Yogurt and diabetes</td><td>A daily serving linked to 18% lower risk (observational)</td><td>Chen 2014 <sup><a href="#r4">4</a></sup></td></tr>
<tr><td>Does every fermented food contain live microbes?</td><td>No. Bread, wine and pasteurized foods don't</td><td>ISAPP 2021 <sup><a href="#r3">3</a></sup></td></tr>
</table></div>

<h2 id="stanford">The Stanford trial: what it found</h2>
<p>In 2021 Stanford researchers published a trial in Cell in which 36 healthy adults were randomly assigned to a diet rich in fermented foods or a diet rich in fiber (legumes, seeds, whole grains, nuts, vegetables and fruit). The intervention lasted 10 weeks <sup><a href="#r1">1</a></sup><sup><a href="#r2">2</a></sup>.</p>
<div class="tbl"><table>
<tr><th></th><th>Fermented-food group</th><th>Fiber group</th></tr>
<tr><td>Gut microbial diversity</td><td>Increased, and stayed higher after the trial ended</td><td>No average change</td></tr>
<tr><td>Inflammatory proteins in blood</td><td>19 fell, including IL-6</td><td>None fell</td></tr>
<tr><td>Immune cells</td><td>Four types showed less activation</td><td>No similar change</td></tr>
</table></div>
<p>Two things matter in reading this. First, <b>the dose was high</b>: an average of 6.3 servings a day by the end, and larger servings were linked to stronger effects <sup><a href="#r1">1</a></sup><sup><a href="#r2">2</a></sup>. Second, <b>the study measured a panel of inflammatory proteins, not hs-CRP</b> as a separate test. A link to <a href="/en/guide/hs-crp.html">hs-CRP</a> is plausible, since both reflect chronic inflammation, but it wasn't tested directly.</p>
<p class="muted">This is a small trial, in healthy people, over a short time. It points in a promising direction; it doesn't prove lower disease rates.</p>

<h2 id="what">What counts as a fermented food?</h2>
<p><b>A fermented food is one made through desired microbial growth and enzymatic conversions of food components.</b> That is the definition from the International Scientific Association for Probiotics and Prebiotics (ISAPP) <sup><a href="#r3">3</a></sup>. But not every fermented food reaches your plate with live microbes:</p>
<div class="tbl"><table>
<tr><th>Usually with live microbes</th><th>Without live microbes</th></tr>
<tr><td>Yogurt and kefir with live cultures</td><td>Bread, including sourdough (baked)</td></tr>
<tr><td>Unpasteurized sauerkraut and kimchi</td><td>Pasteurized or vinegar pickles</td></tr>
<tr><td>Some cheeses, uncooked miso</td><td>Wine, most beers, soy sauce</td></tr>
<tr><td>Some kombuchas</td><td>Heat-treated kombucha</td></tr>
</table></div>
<p>One more distinction: a fermented food is not a probiotic. A probiotic requires live microbes with a demonstrated health benefit; a fermented food does not <sup><a href="#r3">3</a></sup>. In the Stanford trial, people ate mostly foods with live cultures.</p>

<h2 id="yogurt">Yogurt and diabetes</h2>
<p>An analysis of three US cohorts with more than 100,000 participants found that a daily serving of yogurt was linked to 18% lower risk of type 2 diabetes. Other dairy foods showed no similar link <sup><a href="#r4">4</a></sup>. In 2024 the US FDA allowed a qualified health claim: eating yogurt regularly, at least 2 cups (3 servings) a week, may reduce the risk of type 2 diabetes, "according to limited scientific evidence" <sup><a href="#r5">5</a></sup>. Watch the added sugar in flavored yogurts.</p>

<h2 id="caution">Who should be careful?</h2>
<ul class="list">
<li><b>Salt:</b> pickles and kimchi are high in sodium. Anyone who needs to limit salt, for example because of <a href="/en/guide/home-blood-pressure.html">high blood pressure</a>, should watch the amount.</li>
<li><b>Weakened immune system:</b> unpasteurized products call for a conversation with your doctor.</li>
<li><b>Sensitive gut:</b> in some people a fast start causes bloating. Start small and build up gradually.</li>
</ul>

<h2 id="practical">How to start</h2>
<ol class="list">
<li>One serving a day: a cup of live-culture yogurt or kefir, or two tablespoons of sauerkraut.</li>
<li>After two weeks, add another: pickled vegetables with a meal, or miso stirred into soup that isn't boiling.</li>
<li>Variety, not just quantity: at least two different types a week.</li>
<li>Read labels: "live cultures" or "unpasteurized", and little added sugar.</li>
</ol>

<h2 id="track">Tracking the habit</h2>
<p>In the app's Habits tab you mark each day whether you ate fermented food. Optimal calculates how many days a week that happened, on average, between one blood test and the next, and shows it next to the change in hs-CRP and liver enzymes. It's not a controlled trial, but it's the best way to see what happens for you.</p>
<div class="cta-card"><div><b>A daily check, averaged between tests</b><span>In Optimal's Habits tab you log fermented food and see the average next to your inflammation markers at the next test.</span></div><a class="btn btn-hi" href="/app/">Open the Habits tab</a></div>
<p>The companion habit: <a href="/en/guide/fruit-vegetable-servings.html">fruit and vegetable servings and plant diversity</a>. And on the inflammation marker itself, the <a href="/en/guide/hs-crp.html">hs-CRP guide</a>.</p>
''',
 faq=[('What did the Stanford trial find on fermented foods?','In 36 healthy adults, 10 weeks of a fermented-food-rich diet increased gut microbial diversity and lowered 19 inflammatory proteins in the blood, including IL-6. A high-fiber group did not show the same change.'),
      ('How much fermented food should I eat?','In the Stanford trial participants reached about 6 servings a day, and larger servings were linked to stronger effects. There is no official recommendation. Start with one serving a day and build up gradually.'),
      ('Is sourdough bread a fermented food?','It is fermented during preparation, but baking kills the microbes, so it has no live microbes when you eat it.'),
      ('What is the difference between fermented foods and probiotics?','A probiotic requires live microbes with a proven health benefit. A fermented food does not need to contain live microbes or have a proven benefit, so the terms are not the same.'),
      ('Do fermented foods lower hs-CRP?','The Stanford trial measured a panel of inflammatory proteins, not hs-CRP separately. A link is plausible but not directly proven. The way to check for yourself is to track hs-CRP over time.'),
      ('Who should avoid fermented foods?','People who need to limit salt should be careful with pickled foods. People with a weakened immune system should ask their doctor about unpasteurized products.')],
 related=['hs-crp','fruit-vegetable-servings','fatty-liver-masld-markers'],
),
dict(
 slug='eating-window', group='b2c', icon='clock', published='2026-12-21',
 title='Eating Window (Time-Restricted Eating): What Trials Show on Glucose, HbA1c and the Liver | Optimal',
 h1='An 8 to 12 hour eating window: what the trials really show',
 desc='Time-restricted eating (16:8, 10 or 12 hour windows): what controlled trials found on weight, insulin, HbA1c, blood pressure and liver enzymes, why results are mixed, and who it isn\'t suitable for.',
 kicker='Daily habits',
 summary='<b>Time-restricted eating means eating all your meals within a fixed window, usually 8 to 12 hours a day.</b> In controlled trials it improved insulin sensitivity and blood pressure even without weight loss, and lowered HbA1c in people with diabetes. But compared with ordinary calorie restriction, it usually added no extra benefit for weight or liver fat. It isn\'t suitable in pregnancy, with eating disorders, or for people on insulin without medical supervision.',
 read=9,
 toc=[('glance','At a glance: what trials found'),('what','What an eating window is'),('glucose','Glucose, insulin and HbA1c'),('liver','Liver and weight'),('bp','Blood pressure and lipids'),('caveat','The 91% headline, and why to be careful with it'),('who','Who it isn\'t for'),('how','How to start well'),('track','Tracking the habit')],
 body='''
<h2 id="glance">At a glance: what the trials found</h2>
<div class="tbl"><table>
<tr><th>Trial</th><th>Who and what</th><th>Main result</th></tr>
<tr><td>Sutton 2018</td><td>Men with prediabetes, 6-hour window ending at 3 pm, 5 weeks, same food</td><td>Insulin sensitivity improved, blood pressure fell 11/10 mmHg, no weight loss <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Wilkinson 2020</td><td>19 people with metabolic syndrome, 10-hour window, 12 weeks</td><td>3% weight loss, 11% lower LDL, blood pressure down 5/6 mmHg. No control group <sup><a href="#r2">2</a></sup></td></tr>
<tr><td>Liu 2022</td><td>139 people with obesity, calorie restriction with or without an 8-hour window, 1 year</td><td>8.0 vs 6.3 kg. Difference not significant <sup><a href="#r3">3</a></sup></td></tr>
<tr><td>Pavlou 2023</td><td>75 people with diabetes and obesity, noon to 8 pm, 6 months</td><td>HbA1c fell 0.91% vs control, similar to calorie restriction <sup><a href="#r4">4</a></sup></td></tr>
<tr><td>Wei 2023</td><td>88 people with fatty liver, calorie restriction with or without an 8-hour window, 1 year</td><td>Liver fat and liver enzymes fell in both groups, with no difference between them <sup><a href="#r5">5</a></sup></td></tr>
</table></div>

<h2 id="what">What is an eating window?</h2>
<p><b>An eating window is the span of the day between your first and last bite.</b> Time-restricted eating shortens that window, for example to 8 hours (known as 16:8), 10 or 12 hours, without necessarily changing what you eat. Many people's natural window is very long: in the Wilkinson study, participants' baseline window was 14 hours or more <sup><a href="#r2">2</a></sup>.</p>

<h2 id="glucose">Glucose, insulin and HbA1c</h2>
<p>The most interesting finding came from a small but tightly controlled trial. Men with prediabetes ate exactly the same food, once in a 12-hour window and once in a 6-hour window ending at 3 pm. In the early window, fasting insulin fell and insulin sensitivity improved, <b>with no weight loss at all</b>. Glucose itself didn't change <sup><a href="#r1">1</a></sup>. That's exactly the stage described in the <a href="/en/guide/insulin-resistance-markers.html">insulin resistance guide</a>: insulin moves before glucose.</p>
<p>In people with type 2 diabetes, an 8-hour window (noon to 8 pm) for six months lowered <a href="/en/guide/hba1c.html">HbA1c</a> by 0.91% versus control. A calorie-restriction group reached a similar drop of 0.94%. The window group lost more weight, and no excess of low-glucose episodes was reported <sup><a href="#r4">4</a></sup>.</p>

<h2 id="liver">Liver and weight</h2>
<p>Here the picture is less exciting. In two one-year trials comparing calorie restriction plus an 8-hour window with calorie restriction alone, the differences were small and not significant: 1.8 kg in weight <sup><a href="#r3">3</a></sup>, and in fatty liver, liver fat and ALT, AST and GGT fell equally in both groups <sup><a href="#r5">5</a></sup>.</p>
<div class="callout"><i class="ph-duotone ph-lightbulb"></i><div><b>What this means:</b> an eating window works mainly because it's a simple way to eat less and stop late-night snacking. If counting hours is easier for you than counting calories, it's a good tool. It isn't magic that works independently of how much you eat.</div></div>
<p>On the liver, see also the <a href="/en/guide/fatty-liver-masld-markers.html">fatty liver and FIB-4 guide</a>.</p>

<h2 id="bp">Blood pressure and lipids</h2>
<p>In the early-window trial, morning blood pressure fell by 11 mmHg systolic and 10 diastolic with no weight loss <sup><a href="#r1">1</a></sup>. In the 10-hour trial in metabolic syndrome, blood pressure fell 5/6 mmHg and LDL fell 11%, but there was no control group and most participants were already on medication <sup><a href="#r2">2</a></sup>.</p>

<h2 id="caveat">The 91% headline, and why to be careful with it</h2>
<p>In 2024 an abstract presented at an American Heart Association meeting linked an eating window under 8 hours to a 91% higher risk of cardiovascular death. The data came from about 20,000 Americans, but the window was calculated from just two days of self-reported intake, and the abstract had not been peer reviewed at the time <sup><a href="#r6">6</a></sup>. The people themselves were different too: those with the short window were on average younger, more often men, with a higher BMI and more food insecurity, a group with other risk factors <sup><a href="#r8">8</a></sup>. It's an observational finding that can't prove cause, but it's a good reason not to shorten your window drastically without supervision, and to prefer 10 to 12 hours as a starting point.</p>

<h2 id="who">Who isn't it for?</h2>
<ul class="list">
<li>Children and teens under 18 <sup><a href="#r7">7</a></sup>.</li>
<li>Pregnant or breastfeeding women <sup><a href="#r7">7</a></sup>.</li>
<li>People with type 1 diabetes on insulin, because of the risk of low blood sugar <sup><a href="#r7">7</a></sup>. Anyone on other glucose-lowering medication should talk to their doctor first.</li>
<li>Anyone with a history of eating disorders <sup><a href="#r7">7</a></sup>.</li>
</ul>
<p>Everyone else: check with your doctor before starting, and contact them if headaches, dizziness or unusual symptoms appear.</p>

<h2 id="how">How to start well</h2>
<ol class="list">
<li><b>Measure first.</b> For one week, just log when you start and finish eating. Most people find a 13 to 15 hour window.</li>
<li><b>Start at 12 hours.</b> For example 8 am to 8 pm. Most of the gain comes from stopping late eating.</li>
<li><b>Shorten gradually to 10.</b> With a metabolic problem and medical supervision, 8 can be considered.</li>
<li><b>Earlier is better.</b> The trial with the best results on insulin and blood pressure finished eating early <sup><a href="#r1">1</a></sup>.</li>
<li><b>Quality still counts.</b> A short window doesn't make up for processed food.</li>
</ol>

<h2 id="track">Tracking the habit</h2>
<p>In the app's Habits tab you log when you started and finished eating each day. Optimal calculates your average window between one blood test and the next and shows it next to the change in HbA1c, insulin and liver enzymes. That way you can see whether an average 11-hour window over six months moved anything in your tests.</p>
<div class="cta-card"><div><b>Your eating window, against your next test</b><span>In Optimal's Habits tab you log start and finish times and see your average window next to HbA1c and liver enzymes.</span></div><a class="btn btn-hi" href="/app/">Open the Habits tab</a></div>
''',
 faq=[('What is time-restricted eating?','Eating all your meals within a fixed daily window, usually 8 to 12 hours, without necessarily changing what you eat. The well-known 16:8 approach is an 8-hour window.'),
      ('Does an eating window help weight loss more than a regular diet?','In one-year trials comparing an eating window plus calorie restriction with calorie restriction alone, the weight difference was small and not significant. The window works mainly as a simple way to eat less.'),
      ('Does an eating window lower HbA1c?','In people with type 2 diabetes, an 8-hour window for six months lowered HbA1c by 0.91% versus control, similar to calorie restriction. Anyone on glucose-lowering medication needs medical supervision.'),
      ('Does an eating window improve fatty liver?','In a one-year trial, liver fat and liver enzymes fell both with an eating window and with calorie restriction alone, with no difference between them. Weight loss is what moves the liver.'),
      ('Is an 8-hour window dangerous for the heart?','A 2024 abstract linked windows under 8 hours to higher cardiovascular mortality, but it relied on two days of self-report and was not peer reviewed at the time. It does not prove cause, but it supports starting with a 10 to 12 hour window.'),
      ('Who should not try an eating window?','Children and teens, pregnant or breastfeeding women, people with type 1 diabetes on insulin, and anyone with a history of eating disorders. Everyone else should check with their doctor.')],
 related=['hba1c','fatty-liver-masld-markers','insulin-resistance-markers'],
),
dict(
 slug='home-blood-pressure', group='b2c', icon='heartbeat', published='2026-12-21',
 title='Home Blood Pressure Monitoring Done Right: the 7-Day Protocol, Thresholds and Common Errors | Optimal',
 h1='Home blood pressure monitoring: how to do it right',
 desc='How to measure blood pressure at home: 7 days, 3 readings morning and/or evening 2 minutes apart, average, thresholds (135/85 in Europe, 130/80 in the US), cuff and posture, and which mistakes raise a reading by up to 20 mmHg.',
 kicker='Daily habits',
 summary='<b>Proper home blood pressure monitoring means 7 days of readings, 3 readings in the morning and/or evening, 2 minutes apart, averaged together.</b> Per the European Society of Hypertension, a home average of 135/85 or more indicates hypertension. Home readings are more reliable than a single office reading, but only when done right: the right cuff size, seated with your back supported and arm at heart level, and no talking.',
 read=8,
 toc=[('glance','At a glance: protocol and thresholds'),('why','Why measure at home'),('protocol','The 7-day protocol'),('posture','Posture and preparation'),('cuff','The cuff and the device'),('thresholds','Reading your average'),('errors','Common errors and how much they mislead'),('track','Tracking the habit')],
 body='''
<h2 id="glance">At a glance: protocol and thresholds</h2>
<div class="tbl"><table>
<tr><th>Topic</th><th>Recommendation</th><th>Source</th></tr>
<tr><td>Duration</td><td>7 days, never fewer than 3</td><td>ESH 2021 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Readings per day</td><td>At Optimal: 3 readings in the morning and/or evening, 2 minutes apart. The European guideline: 2 morning and 2 evening, one minute apart</td><td>Dr. Dan Keret, ESH 2021 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Before measuring</td><td>5 minutes seated. No caffeine, smoking, food or exercise in the previous 30 minutes</td><td>ESH, CDC <sup><a href="#r1">1</a></sup><sup><a href="#r4">4</a></sup></td></tr>
<tr><td>Hypertension on home average</td><td>135/85 or more (Europe). 130/80 per US guidelines</td><td>ESH 2021 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Device</td><td>Validated upper-arm device, not a wrist device</td><td>ESH 2021 <sup><a href="#r1">1</a></sup></td></tr>
</table></div>

<h2 id="why">Why measure at home?</h2>
<p>A single office reading is affected by the stress of the visit, the trip there, and not resting before the measurement. The 2024 European guidelines recommend out-of-office measurement for diagnosis and follow-up, and prefer it over office readings where feasible <sup><a href="#r2">2</a></sup>. The 2025 US guidelines also encourage every patient with high blood pressure to learn to measure at home with a validated device <sup><a href="#r3">3</a></sup>.</p>
<p>Home monitoring reveals two situations the clinic misses: blood pressure that is high only at the clinic, and blood pressure that is normal at the clinic but high in daily life. And, as with blood tests, <a href="/en/guide/normal-vs-optimal-range.html">the trend matters more than a single number</a>.</p>

<h2 id="protocol">The 7-day protocol</h2>
<p>Per the European Society of Hypertension (ESH) position paper <sup><a href="#r1">1</a></sup>:</p>
<ol class="list">
<li><b>7 consecutive days</b>, and never fewer than 3. Regular workdays are preferred.</li>
<li><b>Morning and/or evening:</b> 3 readings in a row, 2 minutes apart. In the morning, measure before breakfast and before blood pressure medication if you take it.</li>
<li><b>The European guideline</b> settles for 2 readings in the morning and 2 in the evening, one minute apart. At Optimal, following Dr. Dan Keret, we recommend 3.</li>
<li><b>Average all readings.</b> That's the number you take to your doctor, not the highest or lowest reading.</li>
</ol>
<p class="muted">Some protocols discard the first day. Per ESH, discarding it makes little difference when you measure for 7 days <sup><a href="#r1">1</a></sup>. Some protocols add a third reading each time. What matters most is consistency.</p>

<h2 id="posture">Posture and preparation</h2>
<ul class="list">
<li>30 minutes before: no food, caffeine, alcohol, smoking or exercise <sup><a href="#r4">4</a></sup>.</li>
<li>Empty your bladder first <sup><a href="#r4">4</a></sup>.</li>
<li>Sit for 5 minutes in a chair with your back supported <sup><a href="#r1">1</a></sup><sup><a href="#r4">4</a></sup>.</li>
<li>Feet flat on the floor, legs uncrossed <sup><a href="#r4">4</a></sup>.</li>
<li>Arm resting on a table with the cuff at heart level <sup><a href="#r4">4</a></sup>.</li>
<li>Cuff on bare skin, snug but not tight <sup><a href="#r4">4</a></sup>.</li>
<li>Don't talk during the reading <sup><a href="#r4">4</a></sup>.</li>
</ul>

<h2 id="cuff">The cuff and the device</h2>
<p><b>A clinically validated upper-arm device</b> is the right choice. ESH does not recommend wrist or finger devices, and notes that monitors older than about 4 years are more likely to be inaccurate <sup><a href="#r1">1</a></sup>. The US guidelines advise against relying on cuffless devices such as smartwatches until there's more evidence <sup><a href="#r3">3</a></sup>. A list of validated devices is available on the Validated Device Listing <sup><a href="#r7">7</a></sup>.</p>
<p><b>Cuff size matters a lot.</b> In a Johns Hopkins trial of 195 adults, a regular cuff in people who needed a large cuff raised systolic readings by 4.8 mmHg, and in those who needed an extra-large cuff by 19.5. In people who needed a small cuff, it lowered the reading by 3.6 <sup><a href="#r6">6</a></sup>. Measure your upper arm and choose a cuff by the range printed on it.</p>

<h2 id="thresholds">Reading your average</h2>
<div class="tbl"><table>
<tr><th>Home average</th><th>Meaning per ESH</th></tr>
<tr><td>Below 135/85</td><td>Below the home hypertension threshold</td></tr>
<tr><td>135/85 or more</td><td>Hypertension. Equivalent to 140/90 in the clinic</td></tr>
</table></div>
<p>US guidelines use a lower threshold, 130/80, and ESH notes that this threshold is still debated <sup><a href="#r1">1</a></sup>. For treatment targets, the 2024 European guidelines aim for 120 to 129 systolic in most adults if treatment is well tolerated <sup><a href="#r2">2</a></sup>, and the US guidelines for below 130/80 <sup><a href="#r3">3</a></sup>.</p>
<p class="muted">A very high single reading, or blood pressure above 180/120, calls for contacting your doctor rather than waiting for the week to end <sup><a href="#r3">3</a></sup>. This information is general and not a diagnosis.</p>
<p>Blood pressure is an independent cardiovascular risk factor that adds to <a href="/en/guide/apob.html">ApoB</a>, <a href="/en/guide/lpa.html">Lp(a)</a> and <a href="/en/guide/hs-crp.html">hs-CRP</a>. When one of them is high, it pays to keep the others in check.</p>

<h2 id="errors">Common errors and how much they mislead</h2>
<div class="tbl"><table>
<tr><th>Error</th><th>How much it can raise the reading</th></tr>
<tr><td>Full bladder</td><td>Up to 33 mmHg</td></tr>
<tr><td>Arm hanging instead of supported at heart level</td><td>Up to 20 mmHg</td></tr>
<tr><td>Talking during the reading</td><td>Up to 19 mmHg</td></tr>
<tr><td>Crossed legs</td><td>Up to 15 mmHg</td></tr>
<tr><td>No back or foot support</td><td>Up to 5 mmHg</td></tr>
</table></div>
<p class="muted">Figures per the American Heart Association <sup><a href="#r5">5</a></sup>. These are maximums, not always the case, but they explain why a quick reading "on the go" can mislead.</p>

<h2 id="track">Tracking the habit</h2>
<p>In the blood pressure log in the app's Habits tab, you record each reading with date and time. Optimal calculates a daily average and an average of your last 7 measurement days, which is the number to bring to your doctor. Between one blood test and the next you see these averages alongside ApoB and blood lipids, so the cardiovascular picture is complete.</p>
<div class="cta-card"><div><b>A blood pressure log with a weekly average</b><span>In Optimal's Habits tab you record readings and get a daily and weekly average ready for your doctor, next to your blood markers.</span></div><a class="btn btn-hi" href="/app/">Open the Habits tab</a></div>
''',
 faq=[('How do I measure blood pressure at home correctly?','For 7 days, take 3 readings in the morning and/or evening 2 minutes apart, after 5 minutes seated with your back supported, feet flat and arm at heart level. Average all the readings.'),
      ('What counts as high blood pressure at home?','Per the European Society of Hypertension, a home average of 135/85 or more. US guidelines use a lower threshold of 130/80.'),
      ('Is a wrist monitor good enough?','The European Society of Hypertension does not recommend it. A clinically validated upper-arm device with the right cuff size is better. Smartwatches are also not currently recommended for diagnosis.'),
      ('Why is my home reading different from the clinic?','At the clinic, blood pressure is affected by the visit itself, the trip and lack of rest. Some people are high only at the clinic, others normal at the clinic and high in daily life. A one-week home average shows the real picture.'),
      ('How much does cuff size matter?','A lot. In a trial of 195 adults, a regular cuff in people needing an extra-large cuff raised systolic readings by about 19.5 mmHg.'),
      ('How often should I repeat the measurement week?','It depends on your situation and your doctor. For people starting lifestyle changes, the US guidelines mention checking office and home blood pressure again after 3 to 6 months.')],
 related=['apob','hs-crp','normal-vs-optimal-range'],
),
]
for a in ARTICLES: a['refs'] = REFS[a['slug']]
