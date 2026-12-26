defineLesson({
  id: 'inequalities',
  label: 'Bounds',
  title: 'Guarantees without a distribution',
  icon: '<path d="M12 8 28 18 12 28"/><path d="M12 33h16"/>',
  idea: '<b>Markov</b>, <b>Chebyshev</b> and <b>Hoeffding</b> bound the chance of extreme values with almost no assumptions. They explain why averages of many samples can be trusted.',
  medical:
    'You know only the mean and SD of a lab value. Chebyshev still guarantees that at most 1 in 9 patients lie more than 3 SDs away.',
  formula: 'P(|X − μ| ≥ kσ) ≤ 1/k²',
  code: `import numpy as np
x = np.random.exponential(1, 100_000)       # mean 1, SD 1
print((abs(x - 1) >= 2).mean(), 1 / 4)      # true share, bound`,
  reading: READ_STAT110,
  exercise:
    'Use Hoeffding to find how many test patients guarantee an accuracy within ±5% with 95% certainty.',
  quiz: {
    question: 'Why does deep learning theory use such bounds?',
    options: [
      'To limit the gap between training and test error',
      'To compute gradients',
      'To choose colours',
    ],
    why: 'The training error is an average, and bounds say how far it can be from the truth.',
  },
  sections: [
    [
      'Markov',
      `X is never negative and has mean μ. Then
= P(X ≥ a) ≤ μ/a
> Mean waiting time 20 minutes: at most 20/60 = ⅓ wait an hour or longer
If more people waited that long, the mean would have to be larger.`,
      checkQuestion(
        'Mean cost 1,000. At most which share can cost 5,000 or more?',
        '20%',
        ['5%', '50%'],
        '1,000/5,000.',
      ),
    ],
    [
      'Chebyshev',
      `Apply Markov to the squared distance from the mean:
= P(|X − μ| ≥ k·σ) ≤ 1/k²
> k = 2: at most 25%. k = 3: at most 11%
For a normal distribution the true shares are 5% and 0.3%. The bound is weak, but it holds for every distribution with a variance.`,
      checkQuestion('At most which share lies 5 or more SDs from the mean?', '4%', ['20%', '0.1%'], '1/25.'),
    ],
    [
      'The law of large numbers, proved',
      `The mean of n values has the SD σ/√n. Put this into Chebyshev:
= P(|x̄ − μ| ≥ ε) ≤ σ²/(n·ε²)
For n → ∞ the right side goes to 0. So the average gets as close to μ as you like.`,
      checkQuestion(
        'What happens to this bound when n is 10 times larger?',
        'It is 10 times smaller',
        ['It is 100 times smaller', 'Nothing'],
        'n stands below the line, without a square.',
      ),
    ],
    [
      'Hoeffding: much sharper',
      `For independent values between 0 and 1:
= P(|x̄ − μ| ≥ ε) ≤ 2·e^(−2nε²)
> n = 1,000, ε = 0.05: 2·e⁻⁵ ≈ 0.013
The chance of a large error falls exponentially with n, not only like 1/n.`,
      checkQuestion(
        'Which quantity fits Hoeffding directly?',
        'The share of correct predictions',
        ['Income', 'A normal variable'],
        'Right or wrong is a value between 0 and 1.',
      ),
    ],
    [
      'Many models at once',
      `Test M models. The chance that at least one estimate is far off is at most the sum of the single chances (union bound):
= P(any error) ≤ M·2·e^(−2nε²)
So M enters only through ln M: a million models need just a bit more data than ten. But choosing the best of many still makes its score look too good.`,
      checkQuestion(
        'What does the union bound do with single probabilities?',
        'It adds them up',
        ['It multiplies them', 'It takes the smallest'],
        'Overlap is ignored, so the sum is an upper limit.',
      ),
    ],
    [
      'Jensen’s inequality',
      `For a convex function f (a cup):
= f(E[X]) ≤ E[f(X)]
> X = 0 or 4 with ½ each, f(x) = x²
> f(2) = 4, but E[X²] = 8
For the logarithm, a cap, it turns around: E[ln X] ≤ ln E[X]. This one line gives the ELBO of the VAE and shows that KL is never negative.`,
      checkQuestion(
        'Which is larger for a random X: E[X²] or (E[X])²?',
        'E[X²]',
        ['(E[X])²', 'They are always equal'],
        'The difference is the variance.',
      ),
    ],
  ],
  problems: [
    () => {
      const m = randInt(2, 9),
        k = randInt(2, 8);
      return numberProblem(
        `X ≥ 0 has mean ${m}. What is the Markov bound for P(X ≥ ${m * k})?`,
        1 / k,
        `${m}/${m * k}.`,
        [1 / k / k, m / 10, 1 - 1 / k],
      );
    },
    () => {
      const k = pick([2, 3, 4, 5, 10]);
      return numberProblem(
        `What does Chebyshev give for "at least ${k} SDs from the mean"?`,
        1 / k ** 2,
        `1/${k}².`,
        [1 / k, 0.05, 1 / k / 2],
        3,
      );
    },
    () => {
      const n = pick([100, 200, 400]),
        s = pick([1, 2]),
        e = pick([0.5, 1]);
      const v = (s * s) / n / e / e;
      return numberProblem(
        `σ = ${s}, n = ${n}, ε = ${e}. What is the Chebyshev bound for the mean?`,
        v,
        `${s * s}/(${n}·${e * e}).`,
        [s / n / e === v ? v * 3 : s / n / e, v * 10, s / Math.sqrt(n)],
        4,
      );
    },
    () => {
      const a = randInt(1, 4),
        d = randInt(1, 3);
      return numberProblem(
        `X is ${a} or ${a + 2 * d} with ½ each. By how much is E[X<sup>2</sup>] larger than (E[X])<sup>2</sup>?`,
        d * d,
        `It is the variance: ${d}² = ${d * d}.`,
        [d, 2 * d * d + (d === 1 ? 1 : 0), 0],
      );
    },
  ],
});
