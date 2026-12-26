defineLesson({
  id: 'confidence',
  label: 'Intervals',
  title: 'Catch the true value',
  icon: '<path d="M6 9h16M6 6v6M22 6v6M14 17h18M14 14v6M32 14v6M9 25h14M9 22v6M23 22v6"/>',
  goal: 'Tune the interval so that it catches the truth about 95% of the time, then make it precise. At most 1 wrong check earns full stars.',
  idea: 'A <b>95% confidence interval</b> comes from a method that catches the true value in 95% of repeated studies. Its width shrinks with √n. For metrics without a formula, use the <b>bootstrap</b>.',
  medical:
    'Read the interval before the headline. "Risk reduced by 30%, CI 2% to 50%" allows an almost useless effect and also a very large one.',
  formula: 'x̄ ± 1.96·s/√n     accuracy: p ± 1.96·√(p(1 − p)/n)',
  code: `import numpy as np
rng = np.random.default_rng(0)
idx = rng.integers(0, n, size=(1000, n))      # bootstrap patients
acc = (y[idx] == pred[idx]).mean(axis=1)
np.percentile(acc, [2.5, 97.5])`,
  reading: READ_OPENINTRO,
  exercise:
    'Take a test set of 80 patients and an accuracy of 85%. Compute the interval. How many patients do you need for ± 3 points?',
  quiz: {
    question: 'Your 95% CI for the effect is (0.4, 3.1). Which statement is correct?',
    options: [
      'The method that produced it catches the truth in 95% of studies',
      'The true effect lies in it with probability 95%',
      '95% of patients have an effect in this range',
    ],
    why: 'The confidence belongs to the procedure. The last answer mixes up patients and the mean.',
  },
  sections: [
    [
      'A number without uncertainty is half an answer',
      `"The drug lowers blood pressure by 5 mmHg" means little if the true effect could be anything from −3 to 13. A <b>confidence interval</b> (CI) reports a range of plausible values.`,
    ],
    [
      'The formula',
      `For a mean with a reasonably large sample:
= 95% CI = x̄ ± 1.96·SE     SE = s/√n
1.96 is the point that cuts off 2.5% on each side of the standard normal curve. For 90% use 1.645, for 99% use 2.576. For small samples replace 1.96 by a slightly larger value from the t distribution.
> x̄ = 128, s = 15, n = 100: SE = 1.5
> CI = 128 ± 2.94 = (125.1, 130.9)`,
    ],
    [
      'What does 95% mean?',
      `Imagine repeating the whole study many times. Each repetition gives another interval. About 95% of those intervals contain the true value. The 95% describes the <b>method</b>.
It does not say "the true value is in this interval with 95% probability". For that statement you need a Bayesian <b>credible interval</b>.`,
    ],
    [
      'What makes it wide or narrow?',
      `- More patients: narrower, like 1/√n.
- More variable patients: wider.
- Higher confidence: wider. A 100% interval would contain every number.`,
    ],
    [
      'Intervals for accuracy',
      `Accuracy is a rate p, so
= SE = √( p·(1 − p) / n )
> 90% accuracy on 100 test patients: SE = √(0.09/100) = 0.03
> CI = 0.90 ± 0.06 = (0.84, 0.96)
Another model with 92% on the same small test set is not clearly better. Look at this whenever you read a leaderboard.`,
    ],
    [
      'The bootstrap',
      `No formula for your metric, like AUC or Dice? <b>Bootstrap</b> it:
- Draw n patients from your test set <b>with replacement</b>.
- Compute the metric. Repeat 1,000 times.
- Take the 2.5% and 97.5% points of the results.
Resample <b>patients</b>, not images, if a patient has several images.`,
    ],
  ],
  problems: [
    () => {
      const m = randInt(50, 140),
        se = pick([1, 2, 3, 5]);
      return textProblem(
        `x̄ = ${m}, SE = ${se}. What is the 95% confidence interval?`,
        `(${fmt(m - 1.96 * se, 1)}, ${fmt(m + 1.96 * se, 1)})`,
        [
          `(${m - se}, ${m + se})`,
          `(${fmt(m - 2.576 * se, 1)}, ${fmt(m + 2.576 * se, 1)})`,
          `(${fmt(m - 1.96, 1)}, ${fmt(m + 1.96 * 2 * se, 1)})`,
        ],
        `${m} ± 1.96·${se} = ${m} ± ${fmt(1.96 * se)}.`,
      );
    },
    () => {
      const p = pick([0.8, 0.9, 0.5]),
        n = pick([100, 400, 900]);
      return numberProblem(
        `Accuracy ${p} on ${n} test patients. What is the standard error?`,
        Math.sqrt((p * (1 - p)) / n),
        `√(${p}·${fmt(1 - p)}/${n}) = ${fmt(Math.sqrt((p * (1 - p)) / n), 3)}.`,
        [(p * (1 - p)) / n, Math.sqrt(p * (1 - p)), 1 / n],
        3,
      );
    },
    () =>
      textProblem(
        'You raise the sample size from 100 to 400. What happens to the width of the confidence interval?',
        'It becomes half as wide',
        ['It becomes a quarter as wide', 'It stays the same', 'It becomes twice as wide'],
        'The width follows 1/√n, and √4 = 2.',
      ),
    () =>
      textProblem(
        'A 95% confidence interval for a difference between two drugs is (−1.2, 4.8). What can you say?',
        'The data are compatible with no difference',
        ['The first drug is better', 'There is no difference', 'The probability of no difference is 5%'],
        '0 lies inside the interval. That is not proof of "no difference", because 4.8 is compatible too.',
      ),
  ],
  run(c) {
    let ph = 0,
      z = 0.5,
      n = 25,
      miss = 0,
      lk = 0,
      hit = null,
      B = [];
    const w = c.stage.appendChild(createEl('div')),
      s1 = c.stat('Task'),
      s2 = c.stat('Caught the truth'),
      s3 = c.stat('Width');
    const run = () => {
      B = Array.from(
        {
          length: 40,
        },
        () => gaussian(),
      );
      const big =
        Array.from(
          {
            length: 4000,
          },
          () => Math.abs(gaussian()) <= z,
        ).filter(Boolean).length / 4000;
      hit = big;
    };
    const dr = () => {
      const se = 15 / Math.sqrt(n),
        sc = 5.6,
        x = (v) => 200 + (v - 120) * sc;
      w.innerHTML = `<svg viewBox="0 0 400 340">${B.map((g, i) => {
        const m = 120 + g * se,
          h = z * se,
          ok = Math.abs(g) <= z,
          y = 14 + i * 7.4;
        return `<path d="M${x(m - h)} ${y}H${x(m + h)}" stroke="${ok ? 'var(--aqua)' : 'var(--pink)'}" stroke-width="${ok ? 3 : 4}"/><circle cx="${x(m)}" cy="${y}" r="2.500" fill="var(--ink)"/>`;
      }).join(
        '',
      )}<path d="M200 4V312" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 5"/><text x="200" y="332" text-anchor="middle">true mean 120 mmHg</text></svg><p class="cap">40 of the repeated studies. Pink intervals miss the truth. The percentage comes from 4,000 studies. σ = 15.</p>`;
      s1(ph + 1 + '/2');
      s2(hit == null ? '?' : fmt(hit * 100, 1) + '%');
      s3(fmt(2 * z * se, 1) + ' mmHg');
    };
    c.slider(
      'Multiplier (x̄ ± multiplier · SE)',
      0.1,
      4,
      0.01,
      z,
      (v) => {
        z = v;
        hit = null;
        B = [];
        dr();
      },
      (v) => fmt(v),
    );
    c.btn('Repeat the study 4,000 times', () => {
      if (lk) return;
      run();
      dr();
      playSound('tap');
      c.say(`${fmt(hit * 100, 1)}% of the intervals caught the true mean.`, 'think');
    });
    c.btn(
      'Accept',
      () => {
        if (lk) return;
        if (!ph) {
          if (Math.abs(z - 1.96) > 0.09) {
            miss++;
            return c.no(
              z < 1.96
                ? 'These intervals are too short and miss the truth too often. You need 95%.'
                : 'These intervals are wider than needed for 95%.',
              'think',
            );
          }
          lk = 1;
          run();
          dr();
          playSound('good');
          c.say('Yes, about 1.96 standard errors. Now the interval should be at most 4 mmHg wide.');
          return c.after(1700, () => {
            ph = 1;
            lk = 0;
            c.clear();
            z = 1.96;
            c.slider('Patients per study, n', 10, 400, 1, n, (v) => {
              n = v;
              hit = null;
              B = [];
              dr();
            });
            run();
            dr();
            c.goal('Choose the smallest n that gives a 95% interval with a width of at most 4.0 mmHg.');
          });
        }
        const W = (2 * 1.96 * 15) / Math.sqrt(n);
        if (W > 4.001 || n > 225) {
          miss++;
          return c.no(
            W > 4
              ? `The width is ${fmt(W)}. You need more patients.`
              : `${n} patients are enough, but fewer would do. Solve 2·1.96·15/√n = 4.`,
            'think',
          );
        }
        c.win(miss <= 1 ? 2 : 1, `n = ${n}. The confidence stayed at 95%, only the precision changed.`);
      },
      1,
    );
    c.say(
      'The same study is repeated again and again. How many standard errors to each side do you need to catch the truth 95% of the time?',
    );
    dr();
  },
});
