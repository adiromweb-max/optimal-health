# Clinical review queue (Dr. Dan Keret)

Guide articles waiting for clinical review. Each article exists in Hebrew and English with the same facts and sources.
Content source: patch/guide/content_he.py and content_en.py. Rebuild with: python3 patch/guide/gen_guide.py

Status legend: PENDING = not yet reviewed.

## Added 2026-12-21

### 1. Normal range vs optimal range (pillar). PENDING
- https://optimal.a-webm.com/guide/normal-vs-optimal-range.html
- https://optimal.a-webm.com/en/guide/normal-vs-optimal-range.html
- Claims to check:
  - The comparison table of 10 markers presents guideline decision points next to "what's usually tested". Please confirm the framing of each row fits Optimal's own optimal ranges in the app.
  - The ALT example in the opening answer ("ALT of 38 can be normal in the lab but above the ACG healthy value for men") depends on the lab's upper limit. Please confirm it is fair for Israeli labs.
  - "A change of more than a few percent at the same lab deserves attention" is a general heuristic, not from a guideline. OK to keep, or should it be per-marker?
  - The page says Optimal's optimal ranges are set with your clinical guidance (same wording as the existing clinic pillar).

### 2. Fatty liver (MASLD) markers: ALT, AST, GGT, FIB-4. PENDING
- https://optimal.a-webm.com/guide/fatty-liver-masld-markers.html
- https://optimal.a-webm.com/en/guide/fatty-liver-masld-markers.html
- Claims to check:
  - MASLD criteria thresholds taken from MSD Manual (BMI above 25 / 23 Asian, waist 94/80 cm, glucose 100, HbA1c 5.7, BP 130/85, TG 150, HDL 40/50). The Delphi paper uses "greater or equal" for some; wording here mixes "above" and "or more".
  - GGT row: "sometimes raised in fatty liver, also with alcohol and some medications, not specific". Written from general knowledge, no specific source cited.
  - AST higher than ALT (FAQ): mentions alcohol, advanced fibrosis or a muscle source. The alcohol contrast is sourced (MSD); the fibrosis and muscle parts are general knowledge.
  - "ALT can rise temporarily after strenuous exercise, some medications or a passing illness" is general knowledge, not cited.
  - FIB-4 recheck interval combines EASL (1 to 3 years) and AASLD (1 to 2 / 2 to 3 years). Please confirm the wording.
  - Weight loss outcomes are from one study (Vilar-Gomez 2015, NASH patients on biopsy), not from a guideline.
  - FAQ: "during lifestyle change, liver enzymes every 3 to 6 months" is a practical suggestion, not from a guideline.

### 3. hs-CRP. PENDING
- https://optimal.a-webm.com/guide/hs-crp.html
- https://optimal.a-webm.com/en/guide/hs-crp.html
- Claims to check:
  - Fasting: the article says special fasting is usually not required for hs-CRP. Please confirm for Israeli lab practice.
  - "Very strenuous exercise the day before can raise the value" is general knowledge, not cited.
  - ACC 2025 statement thresholds (above 3 mg/L in primary prevention, consider statin if persistently high regardless of LDL; above 2 mg/L in secondary prevention) are taken from the ACP Internist summary, not from the JACC full text.
  - Women's Health Study figures (70% / 36% / 33% higher risk, "more than 3 times" for the combination) are from the NIH press release, not the NEJM paper itself.
  - JUPITER: "statins lowered hs-CRP by about 37%" and HR 0.56 come from the NEJM abstract.
  - Units section: says some labs report CRP in mg/dL. Please confirm which Israeli labs (Clalit / Maccabi / Meuhedet / Leumit) do this, if any; we could name them.

### 4. HbA1c. PENDING
- https://optimal.a-webm.com/guide/hba1c.html
- https://optimal.a-webm.com/en/guide/hba1c.html
- Claims to check:
  - "A difference of a tenth of a percent between two tests can come from measurement variation" is general knowledge, not cited.
  - "Less than three months does not give HbA1c time to respond" (re-test interval during lifestyle change) is a practical suggestion based on red cell lifespan.
  - Screening interval and age 35 are from ADA 2026. Israeli health-fund practice may differ.
  - The list of conditions where HbA1c misleads is condensed from ADA 2026 (Rec 2.4 and Table 2.3).

### 5. Vitamin D. PENDING
- https://optimal.a-webm.com/guide/vitamin-d.html
- https://optimal.a-webm.com/en/guide/vitamin-d.html
- Claims to check:
  - "20 ng/mL is adequate for 97.5% of the population" (IOM framing). The NIH ODS table says "generally considered adequate"; the 97.5% figure is the IOM's RDA framing and was not found word for word in the fetched text.
  - Endocrine Society 2011 cutoffs (deficiency below 20, insufficiency 21 to 29, target 30 or more): the abstract fetched did not show the numbers; they come from a secondary table and are widely cited.
  - Re-test "no sooner than about three months after starting a supplement" is derived from the 15-day half-life, not from a guideline statement.
  - Maccabi eligibility (covered once every two years, earlier repeat needs approval) is from Maccabi's site. Clalit, Meuhedet and Leumit rules were not checked.
  - The article avoids recommending doses. It only quotes RDA (600 / 800 IU) and the upper limit (4,000 IU) from NIH. Please confirm that is acceptable.

## Also changed on 2026-12-21 (links only, no new medical claims)
- Existing guides (clinic pillar, ApoB, insulin resistance, Lp(a)) in HE and EN got internal links to the new guides and updated "related guides" cards. One new sentence each in ApoB and insulin resistance, and one extra phrase in Lp(a), pointing to hs-CRP / fatty liver.

## Added 2026-12-21 (second batch): daily habit guides

### 6. Fruit and vegetable servings and plant diversity. PENDING
- https://optimal.a-webm.com/guide/fruit-vegetable-servings.html
- https://optimal.a-webm.com/en/guide/fruit-vegetable-servings.html
- Claims to check:
  - Serving rules (80 g, dried fruit 30 g, juice and pulses max once a day, potatoes don't count) are from the UK NHS. Does Optimal want Israeli Ministry of Health portion definitions instead?
  - Wang 2021 numbers come from the AHA press release; Aune 2017 percentages from the Imperial College summary.
  - "30 plants a week" (American Gut) is observational; the article says so.
  - ApoB link is stated as weak on purpose (pulses lower LDL about 5%; only one trial on ApoB, no effect). Please confirm this framing fits the app showing the habit next to ApoB.

### 7. Fermented foods and the gut. PENDING
- https://optimal.a-webm.com/guide/fermented-foods.html
- https://optimal.a-webm.com/en/guide/fermented-foods.html
- Claims to check:
  - The Stanford trial measured an inflammatory protein panel, not hs-CRP. The article says the hs-CRP link is plausible but not tested. Please confirm wording.
  - Caution list (salt in pickles, unpasteurized products with weakened immunity, bloating when starting fast) is general knowledge, not cited.
  - "How to start" amounts (one serving a day, two tablespoons of sauerkraut) are practical suggestions, not from a guideline.

### 8. Eating window (time-restricted eating). PENDING
- https://optimal.a-webm.com/guide/eating-window.html
- https://optimal.a-webm.com/en/guide/eating-window.html
- Claims to check:
  - Who should not do it is from Johns Hopkins (under 18, pregnancy/breastfeeding, type 1 on insulin, eating disorders). The line "anyone on other glucose-lowering medication should talk to their doctor first" is added by us.
  - "Start at 12 hours, shorten to 10, consider 8 with supervision" and "earlier is better" are practical recommendations derived from the trials, not a guideline.
  - The 2024 AHA abstract (91%) is described as preliminary and not peer reviewed at the time; please check whether it has since been published.
  - The app's own target text says 8 to 12 hours and "the bigger the metabolic problem, the shorter the window". The article is a bit more cautious (start at 12, 8 only with supervision).

### 9. Home blood pressure monitoring. PENDING
- https://optimal.a-webm.com/guide/home-blood-pressure.html
- https://optimal.a-webm.com/en/guide/home-blood-pressure.html
- Claims to check:
  - Protocol follows the ESH 2021 position paper: 7 days, 2 readings morning and 2 evening, one minute apart. NOTE: the app's BP log text currently says "3 readings in a row, 2-3 minutes apart, in the morning, at least 7 days". Please decide which protocol the app should show so the guide and the app match.
  - Home thresholds: 135/85 (ESH) and 130/80 (US). The 2024 ESC home "elevated" band was not verified, so it is not in the article.
  - Error magnitudes (bladder up to 33, arm hanging up to 20, talking up to 19, crossed legs up to 15 mmHg) are from AHA News citing ACC; they are maximums.
  - "Above 180/120 contact your doctor" is based on the AMA summary of the 2025 AHA/ACC guideline (severe category).
