defineLesson({
  id: 'distributions',
  label: 'Shapes',
  title: 'Name the distribution',
  icon: '<path d="M4 28c9 0 9-21 16-21s7 21 16 21M4 29h32"/>',
  goal: 'Match 6 situations with the right distribution. At most 1 mistake earns full stars.',
  idea: 'A <b>distribution</b> is a model of how data arise. Yes/no trials give Bernoulli and binomial, counts of rare events give Poisson, waiting times give exponential, sums of many small effects give normal. Choosing the right one decides which loss and which test are valid.',
  medical:
    'Counts of seizures per week are not normal. A Poisson or negative binomial model fits them better than linear regression.',
  formula: 'N(μ, σ²): 68% within σ, 95% within 1.96σ, 99.7% within 3σ',
  code: `from scipy import stats
stats.norm(120, 10).sf(140)      # P(X > 140) = 0.023
stats.binom(5, 0.6).pmf(3)       # 0.346
stats.poisson(4).pmf(0)          # 0.018`,
  reading: READ_OPENINTRO,
  exercise:
    'Take one real variable, for example your daily step counts. Plot a histogram. Which distribution is close, and where does it fail?',
  quiz: {
    question: 'Why does cross-entropy fit a yes/no label better than squared error?',
    options: [
      'It is the log-likelihood of a Bernoulli variable',
      'It is always smaller',
      'Labels follow a normal distribution',
    ],
    why: 'The loss should match the distribution of the target.',
  },
  sections: [
    [
      'What is a distribution?',
      `A <b>distribution</b> says how probable each value is. For discrete variables, bars show P(X = x). For continuous variables, a <b>density</b> curve p(x) is used, and probability is the <b>area</b> under it. The probability of one exact value is 0.
The <b>CDF</b> F(x) = P(X ≤ x) adds up everything on the left of x.`,
    ],
    [
      'Bernoulli and binomial',
      `<b>Bernoulli</b>(p): one yes/no trial, 1 with probability p. Mean p, variance p·(1 − p). Every label "ill / healthy" is Bernoulli.
<b>Binomial</b>(n, p): the number of successes in n independent trials.
= P(X = k) = C(n, k)·pᵏ·(1 − p)ⁿ⁻ᵏ     mean n·p, variance n·p·(1 − p)
> 5 patients, each responds with p = 0.6. P(exactly 3) = 10·0.6³·0.4² ≈ 0.346`,
    ],
    [
      'Poisson and exponential',
      `<b>Poisson</b>(λ): the number of rare events in a fixed time, like admissions per hour. Mean and variance are both λ.
= P(X = k) = λᵏ·e^(−λ) / k!
<b>Exponential</b>(λ): the waiting time until the next event. Mean 1/λ.`,
    ],
    [
      'The normal distribution',
      `= p(x) = 1/(σ√(2π)) · e^( −(x − μ)² / (2σ²) )
The bell curve. μ is the centre, σ the width. Learn these shares by heart:
- about 68% lies within 1σ of the mean
- about 95% lies within 2σ (exactly 1.96σ)
- about 99.7% lies within 3σ`,
    ],
    [
      'z-scores',
      `= z = (x − μ) / σ
A z-score counts how many standard deviations x lies from the mean. It turns any normal variable into the <b>standard normal</b> N(0, 1).
> Blood pressure with μ = 120, σ = 10. x = 140 gives z = 2
> About 95% lie between 100 and 140, so about 2.5% lie above 140
Machine learning uses the same formula to standardise features before training.`,
    ],
    [
      'Categorical and multivariate',
      `A <b>categorical</b> distribution gives one probability to each of K classes, like the softmax output of a classifier. A <b>multivariate normal</b> describes several variables at once with a mean vector and a covariance matrix. Many variables are not normal: income, survival time and hospital stay are <b>skewed</b> to the right. Always plot your data first.`,
    ],
  ],
  problems: [
    () => {
      const m = pick([100, 120, 50]),
        s = pick([5, 10, 15]),
        z = randNonZero(-3, 3);
      return numberProblem(
        `μ = ${m}, σ = ${s}. What is the z-score of x = ${m + z * s}?`,
        z,
        `(${m + z * s} − ${m}) / ${s} = ${fmt(z)}.`,
        [-z, z * s],
      );
    },
    () => {
      const n = randInt(3, 5),
        k = randInt(1, 2),
        p = pick([0.2, 0.5, 0.6]),
        v = choose(n, k) * p ** k * (1 - p) ** (n - k);
      return numberProblem(
        `X ~ Binomial(n = ${n}, p = ${p}). What is P(X = ${k})?`,
        v,
        `C(${n}, ${k})·${p}<sup>${k}</sup>·${fmt(1 - p)}<sup>${n - k}</sup> = ${choose(n, k)}·${fmt(p ** k, 3)}·${fmt((1 - p) ** (n - k), 4)} = ${fmt(v, 3)}.`,
        [p ** k * (1 - p) ** (n - k), p ** k, k / n],
        3,
      );
    },
    () => {
      const m = pick([120, 70, 100]),
        s = pick([5, 8, 10]),
        k = randInt(1, 3);
      return textProblem(
        `X ~ N(${m}, ${s}²). Between which values lie about ${[68, 95, 99.7][k - 1]}% of all values?`,
        `${m - k * s} and ${m + k * s}`,
        [1, 2, 3, 4].filter((j) => j !== k).map((j) => `${m - j * s} and ${m + j * s}`),
        `That is μ ± ${k}σ = ${m} ± ${k * s}.`,
      );
    },
    () => {
      const n = pick([50, 100, 200]),
        p = pick([0.1, 0.2, 0.5]);
      return numberProblem(
        `X ~ Binomial(n = ${n}, p = ${p}). What is the variance?`,
        n * p * (1 - p),
        `Mean n·p = ${fmt(n * p)}. Variance n·p·(1 − p) = ${fmt(n * p * (1 - p))}.`,
        [n * p, Math.sqrt(n * p * (1 - p)), p * (1 - p)],
      );
    },
  ],
  run(c) {
    const T = {
        B: ['Binomial', (k) => choose(12, k) * 0.4 ** k * 0.6 ** (12 - k), 13],
        P: ['Poisson', (k) => (3 ** k * Math.exp(-3)) / factorial(k), 13],
        E: ['Exponential', (x) => 0.5 * Math.exp(-0.5 * x)],
        N: ['Normal', (x) => Math.exp(-((x - 6) ** 2) / 4.5) / 3.76],
        C: ['Categorical', (k) => [0.15, 0.4, 0.25, 0.2][k] || 0, 4],
        U: ['Uniform', (x) => (x > 1 && x < 11 ? 0.1 : 0)],
      },
      Q = shuffle([
        ['Number of patients out of 20 who respond to a drug', 'B', 'A fixed number of yes/no trials'],
        [
          'Number of emergency calls in one hour',
          'P',
          'A count of events in a fixed time, without an upper limit',
        ],
        [
          'Minutes until the next emergency call',
          'E',
          'A waiting time: short waits are common, long waits rare',
        ],
        ['Height of adult women in one country', 'N', 'The sum of many small influences'],
        ['Which of 4 tumour types a biopsy shows', 'C', 'One of several classes without order'],
        [
          'Measurement error of a good blood pressure device',
          'N',
          'Many small independent errors around zero',
        ],
        ['Number of heads in 10 coin flips', 'B', 'A fixed number of independent trials'],
        [
          'A random number generator that picks any value from 0 to 1 equally',
          'U',
          'All values are equally likely',
        ],
        ['Next word predicted by a language model', 'C', 'One of many classes, each with a probability'],
      ]).slice(0, 6);
    let k = 0,
      miss = 0,
      lk = 0;
    const q = c.stage.appendChild(createEl('p', 'big')),
      m = c.stage.appendChild(createEl('div', 'mini')),
      s1 = c.stat('Matched'),
      s2 = c.stat('Mistakes');
    const pic = (t) => {
      const [n, f, N] = T[t];
      let h = '';
      if (N) {
        const v = Array.from(
            {
              length: N,
            },
            (_, i) => f(i),
          ),
          M = Math.max(...v),
          w = 180 / N;
        h = v
          .map(
            (y, i) =>
              `<rect x="${10 + i * w + 1}" y="${84 - (y / M) * 70}" width="${w - 2}" height="${(y / M) * 70}" fill="var(--aqua)"/>`,
          )
          .join('');
      } else {
        const v = Array.from(
            {
              length: 121,
            },
            (_, i) => f(i / 10),
          ),
          M = Math.max(...v);
        h = `<path d="M10 84${v.map((y, i) => `L${10 + i * 1.5} ${84 - (y / M) * 70}`).join('')}L190 84Z" fill="var(--aqua)"/>`;
      }
      return `<svg viewBox="0 0 200 88">${h}<path d="M8 84H192" stroke="var(--ink)" stroke-width="2"/></svg><b>${n}</b>`;
    };
    const nw = () => {
      lk = 0;
      q.textContent = Q[k][0];
      m.innerHTML = '';
      Object.keys(T).forEach((t) => {
        const b = createEl('button', '', pic(t));
        b.onclick = () => {
          if (lk) return;
          if (t !== Q[k][1]) {
            miss++;
            s2(miss);
            b.style.background = 'var(--pink-soft)';
            return c.no(
              'Ask: is it a count, a class, a waiting time or a measurement? Is there a fixed number of trials?',
              'think',
            );
          }
          lk = 1;
          b.style.background = 'var(--blue-pale)';
          c.say(Q[k][2] + '.');
          k++;
          s1(k + '/6');
          if (k === 6) return c.win(miss <= 1 ? 2 : 1, 'Six situations matched to their distributions.');
          playSound('good');
          c.after(1500, nw);
        };
        m.append(b);
      });
      s1(k + '/6');
      s2(miss);
    };
    c.say('What kind of randomness creates this variable?');
    nw();
  },
});
