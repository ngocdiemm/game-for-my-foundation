defineLesson({
  id: 'estimators',
  label: 'Estimators',
  title: 'What makes a good estimate?',
  icon: '<circle cx="20" cy="18" r="13"/><circle cx="20" cy="18" r="7"/><circle cx="20" cy="18" r="1.500"/><circle cx="25" cy="13" r="1.500"/>',
  idea: 'An <b>estimator</b> is a recipe that turns data into a guess. Judge it by <b>bias</b> (wrong on average) and <b>variance</b> (shaky). The mean squared error is bias² + variance.',
  medical:
    'A scale that always shows 2 kg too much is biased. One that jumps by 2 kg each time has a high variance. You repair them in different ways.',
  formula: 'MSE = bias² + variance',
  code: `import numpy as np
x = np.random.normal(0, 2, (100_000, 5))
print(x.var(axis=1).mean(), x.var(axis=1, ddof=1).mean())  # 3.2, 4.0`,
  reading: READ_OPENINTRO,
  exercise: 'Show that dividing by n in the variance gives a bias of −σ²/n.',
  quiz: {
    question: 'Ridge regression is biased. Why use it anyway?',
    options: [
      'Its variance falls more than the bias² grows',
      'Biased estimators are always better',
      'It needs no data',
    ],
    why: 'The total error is what counts for new patients.',
  },
  sections: [
    [
      'Estimate and estimator',
      `A parameter θ is a fixed unknown number, like the true mean. An estimator θ̂ is a formula applied to a sample. Another sample gives another value, so θ̂ is random and has its own distribution.`,
      checkQuestion(
        'Which of these is random?',
        'The sample mean',
        ['The population mean', 'The sample size you planned'],
        'It changes from sample to sample.',
      ),
    ],
    [
      'Bias',
      `= bias = E[θ̂] − θ
Zero bias means: right on average over many samples.
> The sample mean is unbiased: E[x̄] = μ
> The largest value in a sample is biased as an estimate of the maximum: it is always too low`,
      checkQuestion('E[θ̂] = 12 and the true value is 10. What is the bias?', '2', ['−2', '1.2'], '12 − 10.'),
    ],
    [
      'Variance and MSE',
      `Think of a dartboard. Bias: all darts land left of the centre. Variance: they are spread out. The mean squared error joins both:
= E[(θ̂ − θ)²] = bias² + variance
> Bias 1, SD 2: MSE = 1 + 4 = 5`,
      checkQuestion(
        'A: bias 0, variance 9. B: bias 1, variance 4. Which has the lower MSE?',
        'B',
        ['A', 'They are equal'],
        'B: 1 + 4 = 5. A: 9.',
      ),
    ],
    [
      'Why n − 1?',
      `The sample mean is the point closest to the sample. So distances to x̄ are a little too small:
= E[ Σ(xᵢ − x̄)²/n ] = σ²·(n − 1)/n
Dividing by n − 1 repairs this exactly. For n = 5 the naive version is 20% too low, for n = 1,000 the difference is negligible.`,
      checkQuestion(
        'For which sample size does n or n − 1 matter most?',
        'n = 4',
        ['n = 400', 'n = 4,000'],
        'The factor is (n − 1)/n = 0.75.',
      ),
    ],
    [
      'Consistency',
      `An estimator is consistent if it gets arbitrarily close to the truth as n grows. Bias that fades with n is harmless in the long run. Bias from a bad sample does not fade: a million answers from gym members are still from gym members.`,
      checkQuestion(
        'Which problem does more data not solve?',
        'Selection bias',
        ['High variance', 'The bias from dividing by n'],
        'The sample is wrong in the same way each time.',
      ),
    ],
    [
      'How good can it be?',
      `The Cramér-Rao bound gives the smallest variance an unbiased estimator can have. It is 1/(n·I(θ)), where I is the Fisher information: how sharply the likelihood reacts to θ. The maximum likelihood estimate reaches this bound for large n. That is a good reason why it is used everywhere.`,
      checkQuestion(
        'What does a sharp peak of the likelihood mean?',
        'The data say a lot about θ',
        ['The data are biased', 'n is small'],
        'Large information, small variance.',
      ),
    ],
  ],
  problems: [
    () => {
      const b = randInt(-3, 3),
        v = randInt(1, 9);
      return numberProblem(`Bias ${fmt(b)}, variance ${v}. What is the MSE?`, b * b + v, `${b * b} + ${v}.`, [
        b + v,
        b * b + v * v,
        v + (b ? 0 : 1),
      ]);
    },
    () => {
      const t = randInt(10, 50),
        b = randNonZero(-4, 4);
      return numberProblem(
        `The true value is ${t}, and the estimator gives ${t + b} on average. What is its bias?`,
        b,
        `${t + b} − ${t}.`,
        [-b, b * b + 1, 0],
      );
    },
    () => {
      const n = pick([2, 4, 5, 10]),
        s = pick([10, 20, 40]);
      return numberProblem(
        `True variance ${s}, n = ${n}. What does dividing by n give on average?`,
        (s * (n - 1)) / n,
        `${s}·${n - 1}/${n}.`,
        [s, s / n, (s * n) / (n - 1)],
      );
    },
    () => {
      const s = randInt(2, 6) * 2,
        n = pick([4, 16, 25, 100]);
      return numberProblem(
        `σ = ${s}, n = ${n}. What is the variance of the sample mean?`,
        (s * s) / n,
        `σ²/n = ${s * s}/${n}.`,
        [s / Math.sqrt(n), s * s, s / n],
      );
    },
  ],
});
