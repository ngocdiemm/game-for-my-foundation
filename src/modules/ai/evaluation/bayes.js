defineLesson({
  id: 'bayes',
  label: 'Bayes',
  title: 'The positive test',
  icon: '<path d="M14 4h12M16 4v9L7 28h26L24 13V4M11 22h18"/>',
  goal: 'Estimate the chance of disease after a positive test, within 5 points, for 3 tests. At most 1 miss earns full stars.',
  idea: "A test with 90% sensitivity and 91% specificity sounds strong. If only 1% of people are ill, about 9 out of 10 positive results are still false. The reason is the <b>base rate</b>: the healthy group is so large that its few errors outnumber the true cases. <b>Bayes' theorem</b> combines the prior (prevalence) with the evidence (the test). The result is the <b>positive predictive value</b> (PPV).",
  medical:
    'A model built in a specialist clinic often looks worse in general practice, where the disease is rarer. Sensitivity may stay the same while the PPV collapses, so always report the prevalence.',
  formula: 'PPV = sens · prev / ( sens · prev + (1 − spec) · (1 − prev) )',
  code: `def ppv(prev, sens, spec):
    tp = sens * prev
    fp = (1 - spec) * (1 - prev)
    return tp / (tp + fp)

ppv(0.01, 0.90, 0.91)   # 0.092`,
  reading: [
    'Hanley and McNeil (1982), The meaning and use of the area under a ROC curve, Radiology',
    'https://doi.org/10.1148/radiology.143.1.7063747',
  ],
  exercise:
    'Plot PPV against prevalence from 0.1% to 50% for a test you know. Find the prevalence where PPV passes 50%.',
  quiz: {
    question:
      'A hospital moves its AI from the cancer clinic (20% prevalence) to general screening (0.5%). Sensitivity and specificity stay the same. What happens?',
    options: ['PPV falls, so more alarms are false', 'PPV stays the same', 'Sensitivity falls to 0.5%'],
    why: 'PPV depends on prevalence. With few true cases, false positives dominate.',
  },
  sections: [
    [
      'Four kinds of result',
      `A test says positive or negative, and the patient is ill or healthy.
- <b>TP</b> true positive: ill and positive
- <b>FN</b> false negative: ill but missed
- <b>FP</b> false positive: healthy but alarmed
- <b>TN</b> true negative: healthy and negative
Together they form the <b>confusion matrix</b>.`,
    ],
    [
      'What the test can do',
      `= Sensitivity (recall) = TP / (TP + FN)
= Specificity = TN / (TN + FP)
Sensitivity looks only at ill people, specificity only at healthy people.`,
    ],
    [
      'What the patient wants to know',
      `= PPV (precision) = TP / (TP + FP)
= NPV = TN / (TN + FN)
"I tested positive. Am I ill?" is a question about the PPV. It depends on how common the disease is, the <b>prevalence</b>.`,
    ],
    [
      'Think in 1,000 people',
      `> Prevalence 1%, sensitivity 90%, specificity 91%
> 1,000 people: 10 are ill and 990 are healthy
> TP = 9 of the 10. FP = 9% of 990 ≈ 89
> PPV = 9 / (9 + 89) ≈ 9%
Most positives are healthy, simply because there are so many healthy people. Ignoring this is the <b>base rate fallacy</b>.`,
    ],
    [
      'The formula behind it',
      `= P(ill | +) = sens·prev / ( sens·prev + (1 − spec)·(1 − prev) )
This is Bayes' theorem. A shorter version uses odds:
= posterior odds = prior odds × sens / (1 − spec)
> Prior odds 10 : 990. Likelihood ratio 0.90/0.09 = 10. Posterior odds 100 : 990, so about 9%`,
    ],
    [
      'Why it matters for AI',
      `A model trained on a dataset with 50% ill patients will raise many false alarms in a clinic where 1% are ill. Always report PPV at a realistic prevalence, and recalibrate the model for its new setting. A second independent test multiplies the odds again, so repeated evidence adds up.`,
    ],
  ],
  problems: [
    () => {
      const p = pick([1, 2, 5, 10, 20]),
        s = pick([80, 90, 95]),
        q = pick([80, 90, 95]),
        tp = (p * s) / 1e4,
        fp = ((100 - p) * (100 - q)) / 1e4;
      return numberProblem(
        `Prevalence ${p}%, sensitivity ${s}%, specificity ${q}%. What is the PPV?`,
        Math.round((tp / (tp + fp)) * 100),
        `Of 1,000 people: TP = ${fmt(tp * 1000, 1)}, FP = ${fmt(fp * 1000, 1)}. PPV = ${fmt(tp * 1000, 1)}/${fmt((tp + fp) * 1000, 1)} ≈ ${Math.round((tp / (tp + fp)) * 100)}%.`,
        [s, q === s ? 100 - q : q, p],
        0,
        '%',
      );
    },
    () => {
      const a = randInt(20, 90),
        b = randInt(5, 30),
        c = randInt(5, 60),
        d = randInt(100, 300),
        q = pick([
          ['sensitivity', a / (a + b), 'TP/(TP + FN)'],
          ['specificity', d / (d + c), 'TN/(TN + FP)'],
          ['precision (PPV)', a / (a + c), 'TP/(TP + FP)'],
        ]);
      return numberProblem(
        `TP = ${a}, FN = ${b}, FP = ${c}, TN = ${d}. What is the ${q[0]}?`,
        q[1],
        `${q[2]} = ${fmt(q[1])}.`,
        [a / (a + b), d / (d + c), a / (a + c), (a + d) / (a + b + c + d)].filter(
          (v) => fmt(v) !== fmt(q[1]),
        ),
      );
    },
    () =>
      textProblem(
        'The same test moves from a specialist clinic to general screening. What changes most?',
        'The PPV falls, because the disease is rarer',
        ['The sensitivity falls to 0', 'The PPV rises', 'Nothing changes'],
        'In general screening most people are healthy, so false positives dominate.',
      ),
  ],
  run(c) {
    const Q = [
      [0.01, 0.9, 0.91],
      ...shuffle([
        [0.1, 0.9, 0.9],
        [0.3, 0.8, 0.9],
        [0.02, 0.95, 0.95],
        [0.5, 0.9, 0.9],
        [0.05, 0.8, 0.95],
        [0.2, 0.7, 0.85],
        [0.001, 0.99, 0.99],
      ]),
    ];
    let k = 0,
      ok = 0,
      miss = 0,
      g = 50,
      sh = 0;
    const box = c.stage.appendChild(createEl('div')),
      s1 = c.stat('Solved'),
      s2 = c.stat('Misses'),
      pv = (q) => (q[1] * q[0]) / (q[1] * q[0] + (1 - q[2]) * (1 - q[0]));
    const dr = () => {
      const q = Q[k % Q.length],
        D = Math.round(1000 * q[0]),
        tp = Math.round(D * q[1]),
        H = 1000 - D,
        fp = Math.round(H * (1 - q[2]));
      box.innerHTML = `<div class="stats" style="margin-bottom:10px"><div><b>${formatNumber(q[0] * 100, q[0] < 0.01 ? 1 : 0)}%</b>are ill</div><div><b>${Math.round(q[1] * 100)}%</b>of ill people test positive</div><div><b>${Math.round((1 - q[2]) * 100)}%</b>of healthy people test positive</div></div><svg viewBox="0 0 400 252">${Array.from(
        {
          length: 1000,
        },
        (_, i) => {
          const x = 8 + (i % 40) * 9.85,
            y = 8 + ((i / 40) | 0) * 9.85,
            ill = i < D,
            pos = ill ? i < tp : i - D < fp;
          return `<circle cx="${x}" cy="${y}" r="3.9" fill="${!sh ? 'var(--pink-pale)' : ill ? (pos ? 'var(--pink)' : 'var(--ink)') : pos ? 'var(--peach)' : 'var(--blue-pale)'}"/>`;
        },
      ).join(
        '',
      )}</svg><p class="cap">${sh ? `Of 1,000 people, ${tp} are ill and positive (pink), ${D - tp} are ill but missed (dark), ${fp} are healthy but positive (orange). So ${tp} of ${tp + fp} positives are truly ill. Exact answer: <b>${formatNumber(pv(q) * 100, 0)}%</b>.` : 'Each dot is one person out of 1,000. How many are ill and positive? How many are healthy and positive?'}</p>`;
      s1(ok + '/3');
      s2(miss);
    };
    c.slider(
      'A person tests positive. Chance that they are ill',
      0,
      100,
      1,
      g,
      (v) => (g = v),
      (v) => v + '%',
    );
    const b = c.btn(
      'Check my estimate',
      () => {
        if (sh) {
          k++;
          sh = 0;
          b.textContent = 'Check my estimate';
          c.say('New disease, new test. Count people, not percentages.', 'think');
          return dr();
        }
        const p = pv(Q[k % Q.length]) * 100;
        sh = 1;
        if (Math.abs(g - p) <= 5) {
          ok++;
          playSound('good');
          c.say('Good estimate. The exact value is ' + formatNumber(p, 0) + '%.');
        } else {
          miss++;
          c.no(
            'The exact value is ' +
              formatNumber(p, 0) +
              '%. Look at how many orange dots compete with the red ones.',
          );
        }
        dr();
        b.textContent = 'Next test';
        if (ok === 3)
          c.win(
            miss <= 1 ? 2 : 1,
            'Three estimates right. You now think in prevalence, not only in accuracy.',
            1800,
          );
      },
      1,
    );
    c.say('A patient holds a positive result and asks: "Am I ill?" What do you answer?', 'think');
    dr();
  },
});
