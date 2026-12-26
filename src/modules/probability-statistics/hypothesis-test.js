defineLesson({
  id: 'hypothesis-test',
  label: 'p-values',
  title: 'Is it just luck?',
  icon: '<path d="M6 10h20l-5-5M34 24H14l5 5"/>',
  goal: 'Judge 3 studies with a permutation test. At most 1 mistake earns full stars.',
  idea: 'A <b>p-value</b> says how often pure chance would give a result at least as extreme as yours. The <b>permutation test</b> shows this directly by shuffling the labels. A small p is evidence against "no effect". It is neither the size of the effect nor the probability that you are wrong.',
  medical:
    'Drug trials fix one primary outcome and the analysis plan before they start. Otherwise somebody could test 20 outcomes and report the lucky one.',
  formula: 'p = P( |T| ≥ |t observed|  given H₀ )     power = 1 − β',
  code: `import numpy as np
rng = np.random.default_rng(0)
obs = drug.mean() - placebo.mean()
both = np.r_[drug, placebo]; n = len(drug)
null = []
for _ in range(5000):
    s = rng.permutation(both)
    null.append(s[:n].mean() - s[n:].mean())
p = np.mean(np.abs(null) >= abs(obs))`,
  reading: READ_OPENINTRO,
  exercise:
    'Simulate 1,000 studies without any effect and compute p for each. Plot the p-values. What shape do you get, and why?',
  quiz: {
    question: 'A study with 8 patients per group reports p = 0.20. What should you conclude?',
    options: [
      'The study cannot tell; it may be too small to see a real effect',
      'The drug does not work',
      'The drug works with 80% probability',
    ],
    why: 'Absence of evidence is not evidence of absence. Look at the confidence interval and the power.',
  },
  sections: [
    [
      'Could it be luck?',
      `Patients on a new drug recover 2 days faster on average. Is that the drug, or just chance in who landed in which group? A <b>hypothesis test</b> measures how surprising the data would be if only chance were at work.`,
    ],
    [
      'The steps',
      `- State the <b>null hypothesis</b> H₀: no difference.
- Choose a <b>test statistic</b>, like the difference in means.
- Find its distribution under H₀.
- The <b>p-value</b> is the probability, under H₀, of a result at least as extreme as yours.
- If p is below a level α set in advance, often 0.05, reject H₀.`,
    ],
    [
      'A test without formulas',
      `If the drug does nothing, the group labels are meaningless. So shuffle the labels, compute the difference again and repeat many times. The share of shuffles with a difference at least as large as yours is the p-value. This is the <b>permutation test</b>, and you will run it in this level.`,
    ],
    [
      'The t-test',
      `= t = ( x̄₁ − x̄₂ ) / SE(difference)
It counts how many standard errors apart the means are. For large samples, |t| > 1.96 corresponds to p < 0.05.
> Difference 3, SE 1.2: t = 2.5, so p ≈ 0.01`,
    ],
    [
      'What p is not',
      `- p is <b>not</b> the probability that H₀ is true.
- p > 0.05 does <b>not</b> prove "no effect". The study may be too small.
- A tiny p does not mean a large or important effect. With a million patients, a useless difference becomes significant.
Always report the effect size and its confidence interval too.`,
    ],
    [
      'Errors and power',
      `- <b>Type I error</b>: you claim an effect that does not exist. Its rate is α.
- <b>Type II error</b>: you miss a real effect. Its rate is β.
- <b>Power</b> = 1 − β. Studies are usually planned for 80% or more.
Power grows with sample size and with effect size. Compute it before collecting data.`,
    ],
    [
      'Many tests, many false alarms',
      `Test 20 useless genes at α = 0.05 and you expect one "discovery". The chance of at least one is 1 − 0.95²⁰ ≈ 64%.
- <b>Bonferroni</b>: use α divided by the number of tests.
- <b>Benjamini-Hochberg</b>: controls the share of false discoveries, common in genomics.
Trying 20 models on one test set is the same problem.`,
    ],
  ],
  problems: [
    () => {
      const d = randInt(1, 6),
        s = pick([0.5, 1, 2]);
      return textProblem(
        `Difference in means ${d}, standard error ${s}, large samples. Is it significant at α = 0.05?`,
        d / s > 1.96 ? 'Yes' : 'No',
        [d / s > 1.96 ? 'No' : 'Yes', 'You need the p-value of another study'],
        `t = ${d}/${s} = ${fmt(d / s)}. ${d / s > 1.96 ? 'Above' : 'Below'} 1.96.`,
      );
    },
    () => {
      const m = pick([5, 10, 20, 50]);
      return numberProblem(
        `You run ${m} tests and use Bonferroni with α = 0.05. Which level do you use for each test?`,
        0.05 / m,
        `0.05/${m} = ${fmt(0.05 / m, 4)}.`,
        [0.05, 0.05 * m > 1 ? 1 : 0.05 * m, 1 / m],
        4,
      );
    },
    () =>
      textProblem(
        'p = 0.03. Which statement is correct?',
        'If there were no effect, a result this extreme would occur about 3% of the time',
        [
          'The probability that there is no effect is 3%',
          'The effect is large',
          'The result will be repeated 97% of the time',
        ],
        'The p-value assumes H₀. It cannot be the probability of H₀.',
      ),
    () => {
      const m = pick([5, 10, 14]);
      return numberProblem(
        `${m} independent tests of useless drugs at α = 0.05. What is the chance of at least one false positive?`,
        1 - 0.95 ** m,
        `1 − 0.95<sup>${m}</sup> = ${fmt(1 - 0.95 ** m)}.`,
        [0.05, 0.05 * m, 0.95 ** m],
      );
    },
  ],
  run(c) {
    const N = 12,
      G = (e) => {
        for (;;) {
          const a = Array.from(
              {
                length: N,
              },
              () => 10 + gaussian() * 2,
            ),
            b = Array.from(
              {
                length: N,
              },
              () => 10 + e + gaussian() * 2,
            ),
            d = mean(b) - mean(a),
            t = Math.abs(d) / Math.sqrt((stdDev(a) ** 2 + stdDev(b) ** 2) / N);
          if (e ? t > 2.9 : t < 1.3 && t > 0.4)
            return {
              a,
              b,
              d,
            };
        }
      };
    const Q = shuffle([
      {
        ...G(3),
        k: 1,
      },
      {
        ...G(0),
        k: 0,
      },
    ]);
    let k = 0,
      D = [],
      miss = 0,
      lk = 0;
    const w = c.stage.appendChild(createEl('div')),
      s1 = c.stat('Study'),
      s2 = c.stat('Shuffles'),
      s3 = c.stat('p-value');
    const pv = () => D.filter((v) => Math.abs(v) >= Math.abs(Q[k].d) - 1e-9).length / D.length;
    const dr = () => {
      const q = Q[k],
        x = (v) => 200 + v * 36,
        b = Array(41).fill(0);
      D.forEach((v) => {
        const i = Math.round(v * 4) + 20;
        if (b[i] != null) b[i]++;
      });
      const M = Math.max(8, ...b),
        px = (v) => 20 + (v - 3) * 24;
      w.innerHTML = `<svg viewBox="0 0 400 330"><text x="8" y="22">Placebo</text><text x="8" y="62">Drug</text>${q.a.map((v) => dot(clamp(px(v), 70, 392), 34, 6, '#8fa3a8')).join('')}${q.b.map((v) => dot(clamp(px(v), 70, 392), 74, 6, 'var(--aqua)')).join('')}<text x="200" y="108" text-anchor="middle">Observed difference: ${fmt(q.d)} points</text>${b
        .map((v, i) => {
          const d = (i - 20) / 4;
          return `<rect x="${x(d) - 4}" y="${290 - (v / M) * 160}" width="8" height="${(v / M) * 160}" fill="${Math.abs(d) >= Math.abs(q.d) ? 'var(--pink)' : 'var(--blue-mid)'}"/>`;
        })
        .join(
          '',
        )}<path d="M16 291H384" stroke="var(--ink)" stroke-width="2"/>${[-1, 1].map((s) => `<path d="M${x(s * Math.abs(q.d))} 122V291" stroke="var(--pink)" stroke-width="2" stroke-dasharray="5 5"/>`).join('')}${[-4, -2, 0, 2, 4].map((v) => `<text x="${x(v)}" y="308" text-anchor="middle">${fmt(v)}</text>`).join('')}<text x="200" y="326" text-anchor="middle">Difference after shuffling the labels</text></svg>`;
      s1(k + 1 + '/3');
      s2(D.length);
      s3(D.length ? (pv() ? fmt(pv(), 3) : '< ' + fmt(1 / D.length, 3)) : '?');
    };
    const sh = (m) => {
      const q = Q[k],
        a = [...q.a, ...q.b];
      for (let i = 0; i < m; i++) {
        const s = shuffle(a);
        D.push(mean(s.slice(N)) - mean(s.slice(0, N)));
      }
      dr();
    };
    const b1 = c.btn('Shuffle once', () => {
        if (k < 2) {
          sh(1);
          playSound('tap');
        }
      }),
      b2 = c.btn(
        'Shuffle 1,000 times',
        () => {
          if (k < 2) {
            sh(1000);
            playSound('tap');
          }
        },
        1,
      );
    const q3 = () => {
      b1.remove();
      b2.remove();
      s1('3/3');
      s2('');
      s3('');
      w.innerHTML = `<p class="qt">A team compares 20 blood markers between patients and controls. They write: "Marker 14 is significantly linked to the disease (p = 0.04)."</p><div class="grid" style="grid-template-columns:repeat(5,1fr)">${Array.from(
        {
          length: 20,
        },
        (_, i) =>
          `<div class="cell" style="padding:10px 2px;${i === 13 ? 'background:var(--pink-soft)' : ''}">Marker ${i + 1}<br>p = ${i === 13 ? '0.04' : fmt(0.07 + ((i * 37) % 91) / 100)}</div>`,
      ).join('')}</div>`;
      c.ask(
        'What is your verdict?',
        shuffle([
          ['a', 'Expected by chance: with 20 tests, one p below 0.05 is normal'],
          ['b', 'A solid discovery, because p < 0.05'],
          ['c', 'Marker 14 causes the disease'],
        ]),
        (v) => {
          if (v !== 'a') {
            miss++;
            return c.no(
              'Count the tests. How many false alarms do you expect among 20 at a level of 5%?',
              'think',
            );
          }
          c.win(
            miss <= 1 ? 2 : 1,
            'Bonferroni would require p < 0.0025 here. You protected science from a false discovery.',
          );
        },
      );
    };
    const ask = () =>
      c.ask(
        'Could chance alone explain this difference?',
        [
          ['y', 'Yes, easily'],
          ['n', 'No, that is unlikely (p < 0.05)'],
        ],
        (v) => {
          if (lk) return;
          if (D.length < 500)
            return c.say('Shuffle at least 500 times first, so that you see what chance can do.', 'think');
          if ((v === 'n') !== pv() < 0.05) {
            miss++;
            return c.no(`p is about ${fmt(pv(), 3)}. Compare it with 0.05.`, 'think');
          }
          lk = 1;
          playSound('good');
          c.say(
            v === 'n'
              ? 'Right. Shuffled labels almost never give such a large difference.'
              : 'Right. Shuffling gives such differences all the time. That does not prove that the drug is useless.',
          );
          c.after(1900, () => {
            k++;
            D = [];
            lk = 0;
            if (k === 2) return q3();
            dr();
            ask();
          });
        },
      );
    c.say(
      'If the drug did nothing, the group labels would be meaningless. So shuffle them and see which differences chance produces.',
    );
    dr();
    ask();
  },
});
