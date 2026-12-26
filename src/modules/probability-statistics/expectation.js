defineLesson({
  id: 'expectation',
  label: 'Mean, SD',
  title: 'Find the balance',
  icon: '<path d="M20 12v14M6 12h28M20 26l-6 4h12ZM10 12V6M26 12V8M31 12V9"/>',
  goal: 'Balance 3 distributions at their mean, then judge their spread. At most 1 mistake earns full stars.',
  idea: 'The <b>expected value</b> is the balance point of a distribution. The <b>variance</b> is the average squared distance from it, and the <b>standard deviation</b> brings it back to the original unit.',
  medical:
    'Length of hospital stay has a long right tail. A few very long stays pull the mean far above the median, so report both.',
  formula: 'E[X] = Σ x·P(x)     Var(X) = E[X²] − E[X]²',
  code: `import numpy as np
x = np.array([0, 1, 2, 3])
p = np.array([.1, .4, .3, .2])
mu = np.sum(x * p)                 # 1.6
var = np.sum((x - mu)**2 * p)      # 0.84`,
  reading: READ_MML_PROBABILITY,
  exercise: 'Prove Var(X) = E[X²] − E[X]² by expanding the square.',
  quiz: {
    question: 'A dataset has mean 50 and median 30. What does it look like?',
    options: ['It has a long tail of large values', 'It is symmetric', 'It has a long tail of small values'],
    why: 'Large values pull the mean up but hardly move the median.',
  },
  sections: [
    [
      'Random variables',
      `A <b>random variable</b> X is a number that depends on chance: the result of a die, the blood pressure of the next patient. <b>Discrete</b> variables take separate values. <b>Continuous</b> variables can take any value in a range.`,
    ],
    [
      'Expected value',
      `The <b>expected value</b> E[X] is the long-run average. Weight each value by its probability and add.
= E[X] = Σ x · P(X = x)
> A fair die: (1 + 2 + 3 + 4 + 5 + 6)/6 = 3.5
It need not be a possible value. Think of it as the balance point of the distribution. We often write μ (mu).`,
    ],
    [
      'Rules for E',
      `= E[a·X + b] = a·E[X] + b
= E[X + Y] = E[X] + E[Y]
The second rule holds always, even when X and Y depend on each other.`,
    ],
    [
      'Variance and standard deviation',
      `How far do values lie from the mean? Square the distances so that they do not cancel, then average:
= Var(X) = E[(X − μ)²] = E[X²] − μ²
= SD = σ = √Var(X)
> Values 2 and 6 with probability ½ each: μ = 4
> Var = ½·(−2)² + ½·2² = 4, so σ = 2
The standard deviation has the same unit as X, which makes it easier to read.
= Var(a·X + b) = a²·Var(X)
Adding b moves everything together and changes no distance.`,
    ],
    [
      'From a sample',
      `= x̄ = (1/n)·Σ xᵢ     s² = Σ (xᵢ − x̄)² / (n − 1)
We divide by n − 1 because x̄ was computed from the same data and lies a bit too close to them.
> Data 2, 4, 9: x̄ = 5, squared distances 9, 1, 16. s² = 26/2 = 13, s ≈ 3.6
The <b>median</b> is the middle value, here 4. Outliers hardly move it, but they pull the mean.`,
    ],
    [
      'Covariance and correlation',
      `Do two variables move together?
= Cov(X, Y) = E[ (X − μₓ)·(Y − μᵧ) ]
= ρ = Cov(X, Y) / ( σₓ·σᵧ ),  always between −1 and 1
- ρ near 1: high X goes with high Y.
- ρ near 0: no <b>linear</b> relation. A U shape can also give 0.
- Correlation does not prove that one causes the other.
If X and Y are independent, Var(X + Y) = Var(X) + Var(Y).`,
    ],
  ],
  problems: [
    () => {
      const v = [randInt(0, 3), randInt(4, 7), randInt(8, 12)],
        p = pick([
          [0.2, 0.5, 0.3],
          [0.5, 0.3, 0.2],
          [0.25, 0.5, 0.25],
        ]),
        m = v.reduce((s, x, i) => s + x * p[i], 0);
      return numberProblem(
        `X is ${v.join(', ')} with probabilities ${p.join(', ')}. What is E[X]?`,
        m,
        `${v.map((x, i) => `${x}·${p[i]}`).join(' + ')} = ${fmt(m)}.`,
        [mean(v), v[1]],
      );
    },
    () => {
      const a = randInt(1, 6),
        d = randInt(1, 4);
      return numberProblem(
        `X is ${a} or ${a + 2 * d}, each with probability ½. What is Var(X)?`,
        d * d,
        `The mean is ${a + d}. Both values are ${d} away, so the variance is ${d}² = ${d * d}.`,
        [d, 2 * d, 4 * d * d],
      );
    },
    () => {
      const m = randInt(2, 9),
        s = randInt(1, 4),
        a = randNonZero(-3, 3),
        b = randInt(1, 9),
        k = a === 1 ? 2 : a;
      return numberProblem(
        `E[X] = ${m} and Var(X) = ${s}. What is Var(${fmt(k)}X + ${b})?`,
        k * k * s,
        `Var(aX + b) = a²·Var(X) = ${k * k}·${s} = ${k * k * s}. The shift ${b} has no effect.`,
        [k * s + b, k * k * s + b, Math.abs(k) * s],
      );
    },
    () => {
      const x = [randInt(1, 5), randInt(4, 8), randInt(6, 12), randInt(1, 9)],
        m = mean(x);
      return numberProblem(
        `Data: ${x.join(', ')}. What is the sample mean?`,
        m,
        `The sum is ${x.reduce((a, b) => a + b)}. Divide by 4: ${fmt(m)}.`,
        [x.reduce((a, b) => a + b) / 3, [...x].sort((a, b) => a - b)[1]],
      );
    },
    () => {
      const q = pick([
        [0.9, 'Strong positive linear relation'],
        [-0.85, 'Strong negative linear relation'],
        [0.02, 'Almost no linear relation'],
      ]);
      return textProblem(
        `Two lab values have correlation ${fmt(q[0])}. What does this mean?`,
        q[1],
        [
          'Strong positive linear relation',
          'Strong negative linear relation',
          'Almost no linear relation',
          'One value causes the other',
        ],
        'The sign gives the direction, the size gives the strength. Causation is a separate question.',
      );
    },
  ],
  run(c) {
    const mk = () => {
      for (;;) {
        const w = Array.from(
            {
              length: 9,
            },
            () => (random() < 0.45 ? 0 : randInt(1, 6)),
          ),
          s = w.reduce((a, b) => a + b);
        if (w.filter(Boolean).length < 3) continue;
        const p = w.map((v) => v / s),
          m = p.reduce((a, v, i) => a + v * i, 0),
          v = p.reduce((a, q, i) => a + q * (i - m) ** 2, 0);
        if (Math.abs(m - 4) > 0.4)
          return {
            p,
            m,
            s: Math.sqrt(v),
          };
      }
    };
    let k = 0,
      x = 4,
      miss = 0,
      lk = 0,
      D = [mk(), mk(), mk()],
      sh = 0;
    const w = c.stage.appendChild(createEl('div')),
      s1 = c.stat('Round');
    const set = c.slider(
      'Balance point',
      0,
      8,
      0.1,
      x,
      (v) => {
        x = v;
        sh = 0;
        dr();
      },
      (v) => fmt(v),
    );
    const dr = () => {
      const { p, m } = D[k],
        t = sh ? clamp((m - x) * 9, -14, 14) : 0,
        M = Math.max(...p),
        px = (i) => 40 + i * 40;
      w.innerHTML = `<svg viewBox="0 0 400 290"><g transform="rotate(${t} ${px(x)} 220)">${p.map((v, i) => `<rect x="${px(i) - 15}" y="${214 - (v / M) * 170}" width="30" height="${(v / M) * 170}" rx="4" fill="var(--aqua)" opacity=".85"/>${v ? `<text x="${px(i)}" y="${207 - (v / M) * 170}" text-anchor="middle">${fmt(v)}</text>` : ''}<text x="${px(i)}" y="238" text-anchor="middle">${i}</text>`).join('')}<path d="M14 217H386" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/></g><path d="M${px(x)} 244l-20 34h40Z" fill="var(--pink)"/></svg><p class="cap">Bars: the probability of each value. The pink triangle is your balance point.</p>`;
      s1(Math.min(k + 1, 4) + '/4');
    };
    c.btn(
      'Balance it',
      () => {
        if (lk) return;
        const { m } = D[k];
        sh = 1;
        dr();
        if (Math.abs(x - m) > 0.15) {
          miss++;
          return c.no(
            `It tips to the ${m > x ? 'right' : 'left'}. Weight each value by its probability and add.`,
            'think',
          );
        }
        playSound('good');
        lk = 1;
        c.say(`Balanced. E[X] = ${fmt(m)}.`);
        if (k < 2)
          return c.after(1200, () => {
            k++;
            lk = 0;
            sh = 0;
            set(4);
          });
        s1('4/4');
        const o = shuffle([0, 1, 2]),
          big = [0, 1, 2].sort((i, j) => D[j].s - D[i].s)[0];
        w.innerHTML = D.map(
          (q, i) =>
            `<div style="display:grid;grid-template-columns:7em minmax(0,1fr);align-items:end;margin-bottom:10px"><b>Distribution ${i + 1}</b><svg viewBox="0 0 280 74">${q.p.map((v, j) => `<rect x="${10 + j * 30}" y="${70 - (v / Math.max(...q.p)) * 64}" width="24" height="${(v / Math.max(...q.p)) * 64}" fill="var(--aqua)"/>`).join('')}</svg></div>`,
        ).join('');
        c.ask(
          'Which one has the largest standard deviation?',
          [0, 1, 2].map((i) => [i, `Distribution ${i + 1}`]),
          (i) => {
            if (D[big].s - D[i].s > 0.05) {
              miss++;
              return c.no('Look for the one with the most probability far from its balance point.', 'think');
            }
            c.win(miss <= 1 ? 2 : 1, `Standard deviations: ${D.map((q) => fmt(q.s)).join(', ')}.`);
          },
        );
      },
      1,
    );
    c.say('Put the triangle where the bars balance. That point is the expected value.');
    dr();
  },
});
