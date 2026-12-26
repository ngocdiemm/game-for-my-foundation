defineLesson({
  id: 'central-limit',
  label: 'CLT',
  title: 'The power of averages',
  icon: '<path d="M6 28h28M8 28v-4h5v4M13 28V16h5v12M18 28V6h5v22M23 28V15h5v13M28 28v-5h4v5"/>',
  goal: 'Find the smallest sample size that is precise enough, 3 times. At most 1 mistake earns full stars.',
  idea: 'Averages of independent values become <b>normal</b>, and their spread is the <b>standard error</b> σ/√n. This is the <b>central limit theorem</b>. To halve the uncertainty you need four times the data.',
  medical:
    'Rare disease studies have few patients, so their estimates swing widely. Hospitals pool data or train together with federated learning to increase n.',
  formula: 'x̄ ≈ N(μ, σ²/n)     SE = σ/√n',
  code: `import numpy as np
rng = np.random.default_rng(0)
x = rng.exponential(12, size=(10_000, 36))   # very skewed
means = x.mean(axis=1)
means.std()                   # close to 12 / 6 = 2`,
  reading: READ_OPENINTRO,
  exercise:
    'Repeat the simulation with a Cauchy distribution. The averages never calm down. Which assumption is violated?',
  quiz: {
    question:
      'A dataset has 5,000 scans from 50 patients. What is the effective sample size for a claim about patients?',
    options: ['Close to 50', '5,000', '2,500'],
    why: 'Scans of one patient are strongly dependent. They add little information about other patients.',
  },
  sections: [
    [
      'Population and sample',
      `You want to know the mean blood pressure of all adults: the <b>population</b> mean μ. You can only measure some people: the <b>sample</b>. Its mean x̄ is an <b>estimate</b>. Another sample would give another x̄. So x̄ is itself a random variable.`,
    ],
    [
      'The sampling distribution',
      `Imagine that 1,000 teams each measure 25 people and report their mean. The histogram of those 1,000 means is the <b>sampling distribution</b>. It is narrower than the histogram of single people, because high and low values cancel within each sample.`,
    ],
    [
      'The standard error',
      `= SE = σ / √n
This is the standard deviation of the sample mean.
> σ = 12, n = 36: SE = 12/6 = 2
> To halve the error you need 4 times as many patients: n = 144 gives SE = 1
Do not confuse SD and SE. SD describes how much <b>patients</b> differ. SE describes how uncertain the <b>mean</b> is.`,
    ],
    [
      'The central limit theorem',
      `Take the mean of many independent values with finite variance. Its distribution approaches a <b>normal</b> curve, whatever the original distribution looks like.
= x̄ ≈ N( μ, σ²/n )
Even waiting times with a long tail give bell-shaped means when n is large. This is why the normal curve is everywhere in statistics.`,
    ],
    [
      'The law of large numbers',
      `As n grows, x̄ gets closer and closer to μ. This justifies training on samples: the average loss over a large dataset is near the expected loss. A <b>mini-batch</b> gradient is a sample mean too, and its noise shrinks like 1/√(batch size).`,
    ],
    [
      'When it fails',
      `- Measurements from the same patient are not independent. 100 scans of 5 people are closer to n = 5 than to n = 100.
- A larger sample does not repair a <b>biased</b> sample. Asking a million gym members does not tell you the fitness of the country.`,
    ],
  ],
  problems: [
    () => {
      const r = pick([4, 5, 6, 8, 10]),
        s = r * randInt(1, 4);
      return numberProblem(
        `σ = ${s}, n = ${r * r}. What is the standard error of the mean?`,
        s / r,
        `σ/√n = ${s}/${r} = ${fmt(s / r)}.`,
        [s / (r * r), s * r, s],
      );
    },
    () => {
      const k = pick([2, 3, 5]);
      return numberProblem(
        `You want the standard error to be ${k} times smaller. How many times more patients do you need?`,
        k * k,
        `SE falls with √n, so n must grow by ${k}² = ${k * k}.`,
        [k, 2 * k, k ** 3],
      );
    },
    () => {
      const s = pick([10, 15, 20]),
        t = pick([1, 2, 5]);
      return numberProblem(
        `σ = ${s}. How many patients do you need for a standard error of ${t}?`,
        (s / t) ** 2,
        `√n = σ/SE = ${fmt(s / t)}, so n = ${fmt((s / t) ** 2)}.`,
        [s / t, s * t, s * s],
        2,
      );
    },
  ],
  run(c) {
    const Q = shuffle([
      [12, 2],
      [12, 3],
      [20, 4],
      [15, 3],
      [12, 1.5],
      [10, 2],
    ]).slice(0, 3);
    let k = 0,
      n = 1,
      miss = 0,
      lk = 0;
    const p = c.stage.appendChild(createEl('div')),
      s1 = c.stat('Round'),
      s2 = c.stat('Spread you see'),
      qq = createEl('p', 'qt');
    c.stage.prepend(qq);
    const set = c.slider('Patients per study, n', 1, 100, 1, n, (v) => {
      n = v;
      dr();
    });
    const dr = () => {
      const [s] = Q[k],
        M = Array.from(
          {
            length: 700,
          },
          () => {
            let t = 0;
            for (let i = 0; i < n; i++) t -= Math.log(1 - random()) * s;
            return t / n;
          },
        ),
        W = (s * 4) / 50,
        b = Array(50).fill(0);
      M.forEach((v) => {
        const i = (v / W) | 0;
        if (i < 50) b[i]++;
      });
      const mx = Math.max(...b);
      p.innerHTML = `<svg viewBox="0 0 400 270">${b.map((v, i) => `<rect x="${20 + i * 7.2}" y="${232 - (v / mx) * 200}" width="6.400" height="${(v / mx) * 200}" fill="var(--aqua)"/>`).join('')}<path d="M16 233H384" stroke="var(--ink)" stroke-width="2"/><path d="M${20 + (s / W) * 7.2} 24V233" stroke="var(--pink)" stroke-width="3" stroke-dasharray="6 5"/><text x="${20 + (s / W) * 7.2}" y="18" text-anchor="middle">true mean ${s}</text><text x="200" y="256" text-anchor="middle">Mean waiting time reported by each of 700 studies (minutes)</text></svg>`;
      s1(k + 1 + '/3');
      s2(fmt(stdDev(M)));
      qq.textContent = `Waiting times have σ = ${s}. Choose the smallest n with a standard error of at most ${Q[k][1]}.`;
    };
    c.btn(
      'Use this n',
      () => {
        if (lk) return;
        const [s, t] = Q[k],
          N = Math.ceil((s / t) ** 2 - 1e-9);
        if (n !== N) {
          miss++;
          return c.no(
            n < N
              ? `SE = ${s}/√${n} = ${fmt(s / Math.sqrt(n))}. That is still too large.`
              : `SE = ${fmt(s / Math.sqrt(n))} is fine, but fewer patients would also do. Solve ${s}/√n = ${t}.`,
            'think',
          );
        }
        if (k === 2)
          return c.win(
            miss <= 1 ? 2 : 1,
            'You planned three studies. Notice how the skewed shape turned into a bell.',
          );
        lk = 1;
        playSound('good');
        c.say(`Right: √n = ${s}/${t}, so n = ${N}.`);
        c.after(1500, () => {
          k++;
          lk = 0;
          set(1);
        });
      },
      1,
    );
    c.say(
      'Each study measures n patients and reports one mean. Look at 700 such studies. With n = 1 you see single patients.',
    );
    dr();
  },
});
