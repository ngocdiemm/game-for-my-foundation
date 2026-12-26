defineLesson({
  id: 'confidence',
  label: 'Intervals',
  title: 'Catch the true value',
  icon: '<path d="M6 9h16M6 6v6M22 6v6M14 17h18M14 14v6M32 14v6M9 25h14M9 22v6M23 22v6"/>',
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
      checkQuestion(
        'Why report an interval and not only a mean?',
        'It shows which values are still plausible',
        ['It makes the result significant', 'It proves the effect'],
        'One number hides how uncertain it is.',
      ),
    ],
    [
      'The formula',
      `For a mean with a reasonably large sample:
= 95% CI = x̄ ± 1.96·SE     SE = s/√n
1.96 is the point that cuts off 2.5% on each side of the standard normal curve. For 90% use 1.645, for 99% use 2.576. For small samples replace 1.96 by a slightly larger value from the t distribution.
> x̄ = 128, s = 15, n = 100: SE = 1.5
> CI = 128 ± 2.94 = (125.1, 130.9)`,
      checkQuestion(
        'x̄ = 50, SE = 2. What is the 95% CI, roughly?',
        '46 to 54',
        ['48 to 52', '30 to 70'],
        '50 ± 1.96·2.',
      ),
    ],
    [
      'What does 95% mean?',
      `Imagine repeating the whole study many times. Each repetition gives another interval. About 95% of those intervals contain the true value. The 95% describes the <b>method</b>.
It does not say "the true value is in this interval with 95% probability". For that statement you need a Bayesian <b>credible interval</b>.`,
      checkQuestion(
        'What does the 95% describe?',
        'How often the method catches the true value',
        ['The share of patients inside the interval', 'The probability that H₀ is true'],
        'Imagine repeating the whole study many times.',
      ),
    ],
    [
      'What makes it wide or narrow?',
      `- More patients: narrower, like 1/√n.
- More variable patients: wider.
- Higher confidence: wider. A 100% interval would contain every number.`,
      checkQuestion(
        'What makes a CI narrower?',
        'More patients',
        ['Higher confidence', 'More variable patients'],
        'The width shrinks like 1/√n.',
      ),
    ],
    [
      'Intervals for accuracy',
      `Accuracy is a rate p, so
= SE = √( p·(1 − p) / n )
> 90% accuracy on 100 test patients: SE = √(0.09/100) = 0.03
> CI = 0.90 ± 0.06 = (0.84, 0.96)
Another model with 92% on the same small test set is not clearly better. Look at this whenever you read a leaderboard.`,
      checkQuestion(
        'Accuracy 80% on 25 patients. What is the SE?',
        '0.08',
        ['0.8', '0.016'],
        '√(0.8·0.2/25) = √0.0064 = 0.08.',
      ),
    ],
    [
      'The bootstrap',
      `No formula for your metric, like AUC or Dice? <b>Bootstrap</b> it:
- Draw n patients from your test set <b>with replacement</b>.
- Compute the metric. Repeat 1,000 times.
- Take the 2.5% and 97.5% points of the results.
Resample <b>patients</b>, not images, if a patient has several images.`,
      checkQuestion(
        'What does the bootstrap draw?',
        'Patients from your own data, with replacement',
        ['New patients from the clinic', 'Numbers from N(0, 1)'],
        'Your sample plays the role of the population.',
      ),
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
    () =>
      textProblem(
        'You raise the sample size from 100 to 400. What happens to the width of the confidence interval?',
        'It becomes half as wide',
        ['It becomes a quarter as wide', 'It stays the same', 'It becomes twice as wide'],
        'The width follows 1/√n, and √4 = 2.',
      ),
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
        'A 95% confidence interval for a difference between two drugs is (−1.2, 4.8). What can you say?',
        'The data are compatible with no difference',
        ['The first drug is better', 'There is no difference', 'The probability of no difference is 5%'],
        '0 lies inside the interval. That is not proof of "no difference", because 4.8 is compatible too.',
      ),
  ],
});
