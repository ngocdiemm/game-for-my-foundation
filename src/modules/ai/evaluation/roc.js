defineLesson({
  id: 'roc',
  label: 'Threshold',
  title: 'Choose the threshold',
  icon: '<path d="M6 5v24h28M6 29C8 12 14 8 32 7"/>',
  goal: 'Set the right threshold for 3 clinical situations. No wrong choices earns full stars.',
  idea: 'A classifier gives a score. The <b>threshold</b> turns it into a decision. Lower it and you catch more disease (<b>sensitivity</b>) but raise more false alarms (lower <b>specificity</b>). The <b>ROC curve</b> shows every possible trade-off, and the <b>AUC</b> is the chance that a random ill patient scores higher than a random healthy one. AUC does not choose the threshold. The cost of each error does. Also check <b>calibration</b>: among patients given 20% risk, about 20% should be ill.',
  medical:
    'Screening usually accepts false alarms so that few cancers are missed. Before risky surgery you need the opposite. Decision curve analysis makes this trade-off explicit.',
  formula: 'sens = TP / (TP + FN)     spec = TN / (TN + FP)\nexpected cost = c_FN · FN + c_FP · FP',
  code: `from sklearn.metrics import roc_curve, roc_auc_score
fpr, tpr, thr = roc_curve(y_val, score_val)
cost = 5 * n_ill * (1 - tpr) + 1 * n_healthy * fpr
t = thr[cost.argmin()]          # choose on validation data
print(roc_auc_score(y_test, score_test))`,
  reading: [
    'Hanley and McNeil (1982), The meaning and use of the area under a ROC curve, Radiology',
    'https://doi.org/10.1148/radiology.143.1.7063747',
  ],
  exercise:
    'Simulate two models with the same AUC but different curves. Show a clinical setting where one is clearly better.',
  quiz: {
    question: 'Model A has AUC 0.90, model B has 0.88. Which one should the clinic use?',
    options: ['It depends on performance at the operating point and on calibration', 'Always A', 'Always B'],
    why: 'AUC averages over thresholds nobody will use. The clinic works at one threshold with specific costs.',
  },
  sections: [
    [
      'From score to decision',
      `A classifier gives a score, like 0.73. You need a <b>threshold</b> to turn it into yes or no. Lower the threshold and you catch more ill patients, but you alarm more healthy ones. The model stays the same. Only the decision changes.`,
    ],
    [
      'The ROC curve',
      `Try every threshold and plot
- the <b>true positive rate</b> TPR = sensitivity on the vertical axis
- the <b>false positive rate</b> FPR = 1 − specificity on the horizontal axis
The top left corner is perfect. The diagonal is guessing.`,
    ],
    [
      'AUROC',
      `The area under the ROC curve has a simple meaning: take one random ill and one random healthy patient. The <b>AUROC</b> is the chance that the ill one has the higher score.
> Ill: 0.9, 0.4. Healthy: 0.5, 0.2
> Pairs: 0.9 beats both, 0.4 beats 0.2 but not 0.5. AUROC = 3/4 = 0.75
0.5 is chance level, 1.0 is perfect ranking.`,
    ],
    [
      'When disease is rare: precision and recall',
      `With 1% prevalence, an FPR of 5% looks small but creates 5 times more false alarms than there are patients. The <b>precision-recall curve</b> shows this honestly. Its area (AUPRC) has the prevalence as its baseline, not 0.5.
= F1 = 2·precision·recall / (precision + recall)`,
    ],
    [
      'Why accuracy misleads',
      `> 1% are ill. A model that always says "healthy" has 99% accuracy and finds nobody
Report sensitivity and specificity, or balanced accuracy = (TPR + TNR)/2.`,
    ],
    [
      'Calibration and cost',
      `A model is <b>calibrated</b> if, among patients with a predicted risk of 20%, about 20% become ill. A high AUROC does not guarantee this. Check a calibration plot and the Brier score, the mean of (p − y)².
The best threshold depends on cost. If missing a patient is 9 times worse than a false alarm, act from a risk of 10%:
= threshold = cost(FP) / ( cost(FP) + cost(FN) )`,
    ],
  ],
  problems: [
    () => {
      const a = [randInt(5, 9) / 10, randInt(3, 8) / 10],
        b = [randInt(1, 5) / 10 + 0.05, randInt(2, 6) / 10 + 0.05];
      let s = 0;
      a.forEach((x) => b.forEach((y) => (s += x > y)));
      return numberProblem(
        `Scores of ill patients: ${a.join(', ')}. Healthy: ${b.map((v) => fmt(v)).join(', ')}. What is the AUROC?`,
        s / 4,
        `Compare all 4 pairs. The ill patient scores higher in ${s} of them: ${s}/4 = ${fmt(s / 4)}.`,
        [0.5, 1 - s / 4, 0.75, 0.25, 1],
      );
    },
    () => {
      const p = pick([0.5, 0.6, 0.8, 0.9]),
        r = pick([0.4, 0.5, 0.75, 0.9]);
      return numberProblem(
        `Precision ${p}, recall ${r}. What is F1?`,
        (2 * p * r) / (p + r),
        `2·${p}·${r}/(${p} + ${r}) = ${fmt((2 * p * r) / (p + r))}.`,
        [(p + r) / 2 + 0.001 > (2 * p * r) / (p + r) + 0.006 ? (p + r) / 2 : p * r, p * r, p + r],
      );
    },
    () => {
      const f = randInt(1, 9);
      return numberProblem(
        `Missing a patient costs ${f} times as much as a false alarm. From which predicted risk should you act?`,
        1 / (1 + f),
        `1/(1 + ${f}) = ${fmt(1 / (1 + f))}.`,
        [f / (1 + f), 0.5 + f / 100, (1 / f) * 0.9],
      );
    },
    () =>
      textProblem(
        'You lower the threshold. What happens?',
        'Sensitivity rises or stays, specificity falls or stays',
        ['Both rise', 'Sensitivity falls, specificity rises', 'The AUROC rises'],
        'More patients are called positive, among both the ill and the healthy.',
      ),
  ],
  run(c) {
    const cdf = (z) => {
        const t = 1 / (1 + 0.2316419 * Math.abs(z)),
          d = 0.3989423 * Math.exp((-z * z) / 2),
          p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
        return z > 0 ? 1 - p : p;
      },
      m0 = randFloat(0.33, 0.38),
      m1 = randFloat(0.62, 0.66),
      s = 0.125,
      se = (t) => 1 - cdf((t - m1) / s),
      sp = (t) => cdf((t - m0) / s),
      cost = (t) => 1000 * (5 * 0.2 * (1 - se(t)) + 0.8 * (1 - sp(t))),
      ts = Array.from(
        {
          length: 101,
        },
        (_, i) => i / 100,
      );
    const r2 = (v) => Math.round(v * 100) / 100; // compare what the player sees
    const T = [
      {
        t: 'Cancer screening. Catch at least 95% of ill patients, with as few false alarms as possible.',
        ok: (t) =>
          r2(se(t)) >= 0.95 && sp(t) >= Math.max(...ts.filter((u) => r2(se(u)) >= 0.95).map(sp)) - 0.03,
        h: (t) =>
          r2(se(t)) < 0.95
            ? 'You still miss too many ill patients. Lower the threshold.'
            : 'Sensitivity is fine, but you raise more false alarms than needed. Move the threshold up a little.',
      },
      {
        t: 'Before risky surgery. At least 95% of healthy patients must be spared, while finding as many ill patients as possible.',
        ok: (t) =>
          r2(sp(t)) >= 0.95 && se(t) >= Math.max(...ts.filter((u) => r2(sp(u)) >= 0.95).map(se)) - 0.03,
        h: (t) =>
          r2(sp(t)) < 0.95
            ? 'Too many healthy patients would have surgery. Raise the threshold.'
            : 'Specificity is fine, but you miss more ill patients than needed. Lower it a little.',
      },
      {
        t: 'Missing a patient costs 5 times as much as a false alarm, and 20% are ill. Minimise the total cost.',
        ok: (t) => cost(t) <= Math.min(...ts.map(cost)) * 1.05,
        h: () => 'A cheaper threshold exists. Move it and watch the cost.',
      },
    ];
    let k = 0,
      t = 0.8,
      miss = 0,
      lk = 0;
    const p = createPlot(c, 'Model score (0 to 1)', 'Share of patients'),
      q = c.stage.appendChild(createEl('p')),
      s1 = c.stat('Sensitivity'),
      s2 = c.stat('Specificity'),
      s3 = c.stat('Cost per 1,000');
    q.style.cssText = 'font-weight:700;padding:4px 6px';
    const rc = createEl('div');
    c.ctl.append(rc);
    const bell = (m, a, b) => {
      let d = '';
      for (let i = 0; i <= 60; i++) {
        const x = a + ((b - a) * i) / 60;
        d += `L${plotX(x)} ${plotY(0.86 * Math.exp(-((x - m) ** 2) / 2 / s / s))}`;
      }
      return `M${plotX(a)} ${plotY(0)}${d}L${plotX(b)} ${plotY(0)}Z`;
    };
    const dr = () => {
      p.draw(
        `<path d="${bell(m0, 0, 1)}" fill="var(--blue-mid)"/><path d="${bell(m1, 0, 1)}" fill="var(--pink-mid)" opacity=".85"/><path d="${bell(m0, t, 1)}" fill="var(--peach)" opacity=".75"/><path d="${bell(m1, 0, t)}" fill="var(--ink)" opacity=".6"/><path d="M${plotX(t)} 14V320" stroke="var(--pink)" stroke-width="4"/><text x="${plotX(0.16)}" y="34" text-anchor="middle">Healthy</text><text x="${plotX(0.86)}" y="34" text-anchor="middle">Ill</text>`,
      );
      s1(percent(se(t)));
      s2(percent(sp(t)));
      s3(Math.round(cost(t)));
      q.textContent = `Situation ${k + 1} of 3: ${T[k].t}`;
      rc.innerHTML = `<svg viewBox="0 0 340 170" style="display:block;width:100%"><path d="M60 10v130h150" fill="none" stroke="var(--ink-soft)" stroke-width="2"/><path d="M60 140 210 10" stroke="var(--ink-soft)" stroke-dasharray="4 5"/><polyline fill="none" stroke="var(--blue)" stroke-width="3.5" points="${ts.map((u) => [60 + 150 * (1 - sp(u)), 140 - 130 * se(u)]).join(' ')}"/>${dot(60 + 150 * (1 - sp(t)), 140 - 130 * se(t), 8, 'var(--pink)', '#fff', 3)}<text x="135" y="160" text-anchor="middle">1 − specificity</text><text transform="translate(48 75) rotate(-90)" text-anchor="middle">sensitivity</text><text x="226" y="70">ROC curve</text><text x="226" y="92">AUC ${formatNumber(cdf((m1 - m0) / s / Math.SQRT2), 2)}</text></svg>`;
    };
    c.stage.append(
      createEl('p', 'cap', 'Dark area: ill patients you miss. Orange area: healthy patients you alarm.'),
    );
    c.slider(
      'Threshold',
      0,
      1,
      0.01,
      t,
      (v) => {
        t = v;
        dr();
      },
      (v) => formatNumber(v, 2),
    );
    c.btn(
      'Use this threshold',
      () => {
        if (lk) return;
        if (!T[k].ok(t)) {
          miss++;
          return c.no(T[k].h(t), 'think');
        }
        if (k === 2)
          return c.win(
            miss ? 1 : 2,
            'Same model, three different thresholds. The clinical question decides.',
          );
        lk = 1;
        playSound('good');
        c.say('Right choice for this situation. Next one.');
        c.after(1300, () => {
          k++;
          lk = 0;
          dr();
          c.say('The model did not change. Should the threshold?', 'think');
        });
      },
      1,
    );
    c.say('The model is finished, but the hospital still has to decide when to act on its score.');
    dr();
  },
});
