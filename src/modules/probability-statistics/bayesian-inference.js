defineLesson({
  id: 'bayesian-inference',
  label: 'Bayesian',
  title: 'Beliefs that learn from data',
  icon: '<path d="M4 28c8 0 8-10 12-10s4 10 20 10"/><path d="M12 28c8 0 8-22 13-22s4 22 11 22"/>',
  idea: 'Start with a <b>prior</b>, multiply by the <b>likelihood</b>, rescale: the <b>posterior</b> is what you believe now. For rates, the beta distribution makes this simple counting.',
  medical:
    'A new hospital has 0 deaths in 5 operations. A Bayesian estimate mixes this with the national rate, instead of claiming a risk of 0%.',
  formula: 'posterior ∝ likelihood × prior',
  code: `from scipy import stats
post = stats.beta(2 + 7, 2 + 3)         # prior Beta(2, 2), 7 of 10
print(post.mean(), post.interval(0.95))`,
  reading: ['Think Bayes (free book)', 'https://allendowney.github.io/ThinkBayes2/'],
  exercise: 'Compare the posteriors for 7 of 10 with the priors Beta(1, 1) and Beta(20, 20).',
  quiz: {
    question: 'You collect more and more data. What happens to the influence of the prior?',
    options: ['It fades', 'It grows', 'It stays the same'],
    why: 'The posterior multiplies prior and likelihood. Each new patient makes the likelihood narrower and stronger, while the prior stays as it was. So with a lot of data, two people with different priors end up with almost the same answer.',
  },
  sections: [
    [
      'The parameter gets a distribution',
      `A frequentist says: the recovery rate p is a fixed number. A Bayesian describes the uncertainty about p with a distribution. Before the study this is the prior. After the data it is the posterior.
= p(θ | data) = p(data | θ)·p(θ)/p(data)`,
      checkQuestion(
        'What is the prior?',
        'The belief before seeing the data',
        ['The result of the study', 'The size of the sample'],
        '"Prior" means "before". It is what you believe about the parameter before you look at the new data, for example from earlier studies. What you believe after the study is the posterior.',
      ),
    ],
    [
      'Beta and binomial',
      `For a rate the Beta(a, b) distribution is a handy prior. Its mean is a/(a + b). Think of a successes and b failures seen before.
> Prior Beta(2, 2), data: 7 recover, 3 do not
> Posterior Beta(2 + 7, 2 + 3) = Beta(9, 5)
> Mean 9/14 ≈ 0.64
Just add the counts.`,
      checkQuestion(
        'Prior Beta(1, 1), data: 4 successes, 1 failure. What is the posterior?',
        'Beta(5, 2)',
        ['Beta(4, 1)', 'Beta(5, 1)'],
        'For a beta prior you only count: successes are added to the first number, failures to the second. So 1 + 4 = 5 and 1 + 1 = 2, which gives Beta(5, 2). Beta(4, 1) contains only the data and forgets the prior.',
      ),
      graphFigure({
        label: 'Prior Beta(2, 2) and posterior Beta(9, 5)',
        x: [0, 1],
        y: [0, 3.6],
        curves: [[(p) => 6 * p * (1 - p), 'var(--blue)'], [(p) => 6435 * p ** 8 * (1 - p) ** 4]],
      }),
    ],
    [
      'A compromise',
      `The posterior mean lies between the prior mean and the data.
> Prior mean 0.5, data 0.7, posterior 0.64
With much data it is close to the data, with little data close to the prior. This "shrinkage" protects against wild estimates from small groups.`,
      checkQuestion(
        '2 of 2 patients recover, prior Beta(2, 2). What is the posterior mean?',
        '0.67',
        ['1.00', '0.50'],
        'Two recoveries and no failure turn Beta(2, 2) into Beta(4, 2). The mean is the first number divided by the sum: 4/(4 + 2) ≈ 0.67. The raw rate 2/2 = 1.00 ignores the prior, and 0.50 ignores the data.',
      ),
    ],
    [
      'Credible intervals',
      `The central 95% of the posterior is a credible interval. Now you may say: "given the prior and the data, the rate lies in this range with 95% probability". A confidence interval does not allow this sentence.`,
      checkQuestion(
        'Which statement belongs to a credible interval?',
        'θ lies inside with probability 95%',
        ['95% of all studies would contain θ', 'p is below 0.05'],
        'A Bayesian treats θ as uncertain, so it may have a probability of lying in a range. The sentence about 95% of all studies describes a confidence interval: there the method is judged, not this one interval.',
      ),
    ],
    [
      'Normal data',
      `For normal data with a normal prior, precisions (1/variance) add up, and the mean is weighted by them.
> Prior mean 120 with precision 1, data mean 130 with precision 3
> Posterior mean (120 + 3·130)/4 = 127.5, precision 4
The Kalman filter, used in monitors and navigation, repeats this step every moment.`,
      checkQuestion(
        'Prior and data have the same precision, with means 10 and 20. What is the posterior mean?',
        '15',
        ['10', '20'],
        'Precision says how much weight a source gets. Here both weights are equal, so the posterior mean is the plain average: (10 + 20)/2 = 15. Choosing 10 or 20 would ignore one of the two sources.',
      ),
    ],
    [
      'When there is no formula',
      `Usually p(data) is an integral nobody can solve. Two ways out:
- MCMC: a random walk that visits each θ as often as the posterior says.
- Variational inference: fit a simple distribution by minimising the KL divergence. The VAE does this with a neural network.`,
      checkQuestion(
        'What does MCMC produce?',
        'Samples from the posterior',
        ['The exact formula', 'A larger dataset'],
        'MCMC walks randomly through the possible values of θ and visits likely ones more often. The visited values are samples from the posterior, and you can read means and intervals from them. It gives no formula and no new patients.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 4),
        b = randInt(1, 4),
        s = randInt(2, 9),
        f = randInt(1, 8);
      return textProblem(
        `Prior Beta(${a}, ${b}), data: ${s} successes, ${f} failures. Posterior?`,
        `Beta(${a + s}, ${b + f})`,
        [`Beta(${s}, ${f})`, `Beta(${a + f}, ${b + s})`, `Beta(${a + s}, ${b + s + f})`],
        `The first number of a beta counts successes, the second counts failures. So ${a} + ${s} = ${a + s} and ${b} + ${f} = ${b + f}, which gives Beta(${a + s}, ${b + f}). Both the prior counts and the new counts must be included.`,
      );
    },
    () => {
      const a = randInt(1, 6),
        b = randInt(1, 6);
      return numberProblem(
        `What is the mean of Beta(${a}, ${b})?`,
        a / (a + b),
        `Think of ${a} as successes and ${b} as failures seen before. The mean is the share of successes among all: ${a}/(${a} + ${b}) = ${fmt(a / (a + b))}. Dividing ${a} by ${b} would give the odds, not the mean.`,
        [b / (a + b), a / b, a / 10],
      );
    },
    () => {
      const m = randInt(8, 14) * 10,
        d = m + pick([10, 20, -10]),
        w = pick([1, 3, 4]);
      return numberProblem(
        `Prior mean ${m} with precision 1, data mean ${d} with precision ${w}. What is the posterior mean?`,
        (m + w * d) / (1 + w),
        `The two means are averaged, with the precisions 1 and ${w} as weights: (1·${m} + ${w}·${d})/(1 + ${w}) = ${m + w * d}/${1 + w} = ${fmt((m + w * d) / (1 + w), 1)}. ${w === 1 ? 'With equal weights this is the plain average.' : 'The data have more precision, so the result lies closer to the data mean.'}`,
        [(m + d) / 2, d, (w * m + d) / (1 + w)],
        1,
      );
    },
    () => {
      const n = randInt(2, 6);
      return numberProblem(
        `Prior Beta(1, 1), and ${n} of ${n} patients recover. What is the posterior mean?`,
        (n + 1) / (n + 2),
        `Add ${n} successes and 0 failures to the prior: Beta(1 + ${n}, 1) = Beta(${n + 1}, 1). Its mean is ${n + 1}/(${n + 1} + 1) = ${fmt((n + 1) / (n + 2))}. The prior keeps the estimate below 1, which is wise after only ${n} patients.`,
        [1, 0.5, n / (n + 2)],
      );
    },
  ],
});
