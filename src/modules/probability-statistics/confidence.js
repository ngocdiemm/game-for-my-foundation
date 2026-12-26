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
    why: 'Imagine repeating the study many times: the interval would land somewhere else each time, and about 95% of these intervals would contain the true effect. The 95% belongs to the method. It says nothing about single patients, because the interval is about the mean effect.',
  },
  sections: [
    [
      'A number without uncertainty is half an answer',
      `"The drug lowers blood pressure by 5 mmHg" means little if the true effect could be anything from −3 to 13. A <b>confidence interval</b> (CI) reports a range of plausible values.`,
      checkQuestion(
        'Why report an interval and not only a mean?',
        'It shows which values are still plausible',
        ['It makes the result significant', 'It proves the effect'],
        'A mean alone looks exact, even if it comes from ten patients. The interval shows how far the true value could still be from it. It describes the uncertainty only, so it cannot create significance or prove an effect.',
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
        'Go 1.96 standard errors to each side of the mean: 1.96·2 ≈ 4, so the interval runs from about 50 − 4 = 46 to 50 + 4 = 54. The range 48 to 52 uses only one SE and catches the truth in about 68% of studies.',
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
        'If you repeated the study many times, about 95 of 100 intervals would contain the true value. So the number rates the method. It is not a share of patients: single patients vary far more than the mean does.',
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
        'The width depends on s/√n. With more patients, √n grows and the interval shrinks. Higher confidence needs a wider net, and patients who differ more make s larger, so both of these widen it.',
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
        'For a rate, SE = √(p·(1 − p)/n). Put in the numbers: 0.8·0.2 = 0.16, then 0.16/25 = 0.0064, and the root is 0.08. Without the root you would get about 0.006.',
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
        'You cannot visit new patients again and again, so your sample stands in for the population. Drawing with replacement lets some patients appear twice and others not at all. This copies the variation you would see between real studies.',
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
        `The interval is mean ± 1.96·SE. The margin is 1.96·${se} = ${fmt(1.96 * se)}, so it runs from ${m} − ${fmt(1.96 * se)} to ${m} + ${fmt(1.96 * se)}, rounded to one digit. Using ± ${se} alone would cover only about 68%.`,
      );
    },
    () =>
      textProblem(
        'You raise the sample size from 100 to 400. What happens to the width of the confidence interval?',
        'It becomes half as wide',
        ['It becomes a quarter as wide', 'It stays the same', 'It becomes twice as wide'],
        'The width is proportional to 1/√n. Four times more patients make √n only twice as large, because √4 = 2. So the interval becomes half as wide. A quarter of the width would need 16 times more patients.',
      ),
    () => {
      const p = pick([0.8, 0.9, 0.5]),
        n = pick([100, 400, 900]);
      return numberProblem(
        `Accuracy ${p} on ${n} test patients. What is the standard error?`,
        Math.sqrt((p * (1 - p)) / n),
        `For a rate, SE = √(p·(1 − p)/n). Here ${p}·${fmt(1 - p)} = ${fmt(p * (1 - p))}. Divide by ${n} and take the root: √${fmt((p * (1 - p)) / n, 6)} ≈ ${fmt(Math.sqrt((p * (1 - p)) / n), 3)}. Forgetting the root gives a number that is far too small.`,
        [(p * (1 - p)) / n, Math.sqrt(p * (1 - p)), 1 / n],
        3,
      );
    },
    () =>
      textProblem(
        'A 95% confidence interval for a difference between two drugs is (−1.2, 4.8). What can you say?',
        'The data are compatible with no difference',
        ['The first drug is better', 'There is no difference', 'The probability of no difference is 5%'],
        'The value 0 means "no difference", and it lies inside the interval, so the data fit with it. But they also fit with 4.8, so equality is not proved. The study is simply not exact enough to decide.',
      ),
  ],
});
