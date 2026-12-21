from content_he import ARTICLES as HE
REFS = {a['slug']: a['refs'] for a in HE}
HUB = dict(
  title='Preventive Health and Blood Test Guides | Optimal',
  h1='Guides: blood tests, trends and preventive medicine',
  desc='In-depth guides on the blood tests that predict risk years ahead: ApoB, Lp(a), insulin resistance, and how to run multi-year tracking in a clinic. With research sources.',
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
<tr><td>Metabolic</td><td>Fasting glucose, HbA1c, fasting insulin</td><td>Insulin resistance years before glucose rises</td></tr>
<tr><td>Liver</td><td>ALT, AST, GGT</td><td>An early sign of fatty liver and metabolic load</td></tr>
<tr><td>Inflammation</td><td>hs-CRP</td><td>Silent inflammation that raises cardiac risk</td></tr>
<tr><td>Kidneys</td><td>Creatinine and eGFR</td><td>Conservative follow-up and dose adjustment</td></tr>
<tr><td>Deficiencies</td><td>Vitamin D, ferritin, B12</td><td>Common and easy to correct</td></tr>
</table></div>
<p>Two calculated markers add a lot at no extra cost: HOMA-IR from fasting glucose and insulin, and the <a href="/en/calc/trig-hdl.html">triglyceride to HDL ratio</a>. Both are covered in <a href="/en/guide/insulin-resistance-markers.html">how to spot insulin resistance in blood tests</a>.</p>
<h2 id="targets">Targets from the literature</h2>
<div class="tbl"><table>
<tr><th>Marker</th><th>Common reference point</th><th>Source</th></tr>
<tr><td>ApoB</td><td>Below 100, 80 or 65 mg/dL by risk level</td><td>ESC/EAS 2019 <sup><a href="#r1">1</a></sup></td></tr>
<tr><td>Lp(a)</td><td>Above 50 mg/dL (about 125 nmol/L) indicates higher risk</td><td>EAS 2022 <sup><a href="#r2">2</a></sup></td></tr>
<tr><td>HbA1c</td><td>5.7% to 6.4% is prediabetes</td><td>ADA <sup><a href="#r5">5</a></sup></td></tr>
<tr><td>HOMA-IR</td><td>No single cutoff; 2 to 3 used in practice, 2.5 and above in NHANES</td><td>MDCalc <sup><a href="#r3">3</a></sup></td></tr>
<tr><td>TG to HDL</td><td>3.0 and above (mg/dL units) identifies insulin resistance</td><td>McLaughlin 2003 <sup><a href="#r4">4</a></sup></td></tr>
<tr><td>hs-CRP</td><td>Below 1 low risk, 1 to 3 average, above 3 high</td><td>AHA/CDC 2003 <sup><a href="#r6">6</a></sup></td></tr>
</table></div>
<p class="muted">The table is a starting point, not a substitute for clinical judgment. In Optimal, optimal ranges and explanations are set with the clinical guidance of Dr. Dan Keret.</p>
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
 related=['apob','insulin-resistance-markers','lpa'],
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
<p>Practitioners: <a href="/en/clinics/">Optimal for clinics</a> shows every patient's ApoB on one screen and flags who is trending up.</p>
''',
 faq=[('Is ApoB covered by the kupa?','It isn\'t always part of the routine panel. Ask your doctor; in many cases it is available privately at a low price.'),
      ('If my LDL is normal, do I need ApoB?','Especially if you have high triglycerides, prediabetes or obesity, because LDL can underestimate risk in those cases.'),
      ('How often should I test?','Usually once a year, and every 3 to 6 months during a lifestyle change or treatment, as your doctor advises.')],
 related=['insulin-resistance-markers','lpa','blood-test-tracking-clinic'],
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
<p>There is no single accepted cutoff. Values of 2 to 3 are used in practice, and the US NHANES study used 2.5 and above <sup><a href="#r1">1</a></sup>. Cutoffs are lower in Asian populations.</p>
<h2 id="tghdl">Triglyceride to HDL ratio</h2>
<p>Calculated from any routine lipid panel. In a study in the Annals of Internal Medicine, a ratio of 3.0 or more (mg/dL units) identified overweight people with insulin resistance <sup><a href="#r2">2</a></sup>. <a href="/en/calc/trig-hdl.html">Ratio calculator</a>.</p>
<h2 id="a1c">HbA1c</h2>
<p>Average glucose over the last three months. The American Diabetes Association defines 5.7% to 6.4% as prediabetes <sup><a href="#r3">3</a></sup>. It matters, but it arrives relatively late, so read it together with the markers above.</p>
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
<li>Re-test after 3 to 6 months to see the direction change.</li>
</ul>
<div class="cta-card"><div><b>See the trend, not just the number</b><span>Optimal calculates HOMA-IR and TG/HDL from every test and shows them on a graph over the years.</span></div><a class="btn btn-hi" href="/app/?demo=1">Peek at the demo</a></div>
<p>Practitioners: <a href="/en/clinics/">Optimal for clinics</a> automatically flags patients whose insulin is trending up, before glucose moves.</p>
''',
 faq=[('What is the difference between HOMA-IR and HbA1c?','HOMA-IR reflects how hard the body is compensating at the time of the test, so it rises early. HbA1c reflects three months of average glucose and rises when compensation is no longer enough.'),
      ('Do I need to fast?','Yes. Insulin and glucose are measured fasting, usually at least 8 hours.'),
      ('Can I calculate TG/HDL from a routine test?','Yes. Divide triglycerides by HDL, both in mg/dL.')],
 related=['apob','blood-test-tracking-clinic','lpa'],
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
<p>Lifestyle barely lowers Lp(a). What you can do is push the other risk factors down harder. People with high Lp(a) benefit especially from low <a href="/en/guide/apob.html">ApoB</a> and LDL, balanced blood pressure and preventing diabetes. Targets and treatment are your doctor's call.</p>
<div class="cta-card"><div><b>A once-in-a-lifetime test, kept for good</b><span>In Optimal, your Lp(a) result stays in your profile and informs how your other markers are read.</span></div><a class="btn btn-hi" href="/app/?demo=1">Peek at the demo</a></div>
''',
 faq=[('Is Lp(a) covered by the kupa?','It is usually not part of routine tests and must be requested. In many cases it is available privately.'),
      ('Do I need to repeat it?','Usually not, unless your doctor suspects a secondary cause affecting the level.')],
 related=['apob','insulin-resistance-markers','blood-test-tracking-clinic'],
),
]
for a in ARTICLES: a['refs'] = REFS[a['slug']]
