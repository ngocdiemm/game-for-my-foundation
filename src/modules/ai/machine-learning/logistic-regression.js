defineLesson({
  id: 'logistic-regression',
  label: 'Logistic',
  title: 'From a line to a probability',
  icon: '<path d="M4 29h32M4 7h32" stroke-dasharray="3 3"/><path d="M5 28c14 0 15 0 15-10S21 8 35 8"/>',
  idea: 'For a yes/no question we want a probability. A line can leave the range from 0 to 1, so <b>logistic regression</b> puts the line on the <b>log-odds</b> and bends it with the <b>sigmoid</b>. Its loss is the <b>log loss</b>, its gradient is simply (p − y)·x, and every weight can be read as an odds ratio.',
  medical:
    'Many risk scores and most papers about risk factors use logistic regression, because doctors can read its weights as odds ratios.',
  formula: 'ln( p/(1 − p) ) = w · x + b     p = σ(w · x + b)     ∂L/∂w = (p − y)·x',
  code: `import numpy as np
from sklearn.linear_model import LogisticRegression
model = LogisticRegression().fit(X, y)    # has a small L2 penalty by default
p = model.predict_proba(X_new)[:, 1]      # probability of class 1
odds_ratios = np.exp(model.coef_[0])`,
  reading: ['An Introduction to Statistical Learning (free book), chapter 4', 'https://www.statlearning.com'],
  exercise: 'Show that the derivative of σ(z) is σ(z)·(1 − σ(z)). Then derive ∂L/∂w = (p − y)·x.',
  quiz: {
    question:
      'A risk factor has an odds ratio of 2. A patient has a risk of 50% without it. What is the risk with it?',
    options: ['About 67%', '100%', '52%'],
    why: 'An odds ratio multiplies odds, not risks. A risk of 50% means odds of 1. Doubled they are 2, and 2/(1 + 2) is about 67%. Doubling the risk itself would give 100%, which is the common mistake.',
  },
  sections: [
    [
      'Why not a straight line?',
      `The label is 0 (healthy) or 1 (ill). We want the probability p of being ill. Try a line:
> ŷ = 0.02·age − 0.4
> Age 50: 0.6, this looks fine
> Age 80: 1.2, more than 100%
> Age 10: −0.2, less than 0%
A line has no limits, but a probability must stay between 0 and 1. We need a curve that flattens out at both ends.`,
      checkQuestion(
        'A straight line predicts 1.2 as the probability of a disease. What is wrong?',
        'A probability cannot be larger than 1',
        ['Nothing, the patient is certainly ill', 'The line needs a negative weight'],
        'Probabilities lie between 0 and 1, so 1.2 has no meaning, not even "very certain". A negative weight does not help. It only turns the line around, and then it leaves the range at the other end.',
      ),
    ],
    [
      'Odds and log-odds',
      `The <b>odds</b> compare "yes" with "no":
= odds = p/(1 − p)
> p = 0.8: odds 0.8/0.2 = 4, or "4 to 1"
> p = 0.5: odds 1
> p = 0.2: odds 0.25
Odds have no upper limit, but they cannot be negative. Take the logarithm to get the <b>log-odds</b>: 1.39, 0 and −1.39 here. They can be any number, so a line may predict them.`,
      checkQuestion(
        'p = 0.75. What are the odds?',
        '3',
        ['0.75', '4'],
        'Divide the probability of "yes" by the probability of "no": 0.75/0.25 = 3. So three patients are ill for each one who is not. The value 4 is 1/0.25, which compares with all patients instead.',
      ),
    ],
    [
      'The sigmoid',
      `Let the line give the log-odds z, then turn z back into a probability:
= z = ln( p/(1 − p) ) = w · x + b
= p = σ(z) = 1/(1 + e^(−z))
This S-shaped function σ is the <b>sigmoid</b>.
> z = 0: p = 0.5
> z = 2: p = 0.88
> z = −2: p = 0.12
It is symmetric: σ(−z) = 1 − σ(z).`,
      checkQuestion(
        'σ(1) = 0.73. What is σ(−1)?',
        '0.27',
        ['−0.73', '0.5'],
        'Changing the sign of z swaps "yes" and "no", so σ(−1) = 1 − 0.73 = 0.27. The sigmoid never gives a negative number, because its result is a probability. The value 0.5 belongs to z = 0.',
      ),
      graphFigure({
        label: 'The sigmoid turns log-odds into a probability',
        x: [-6, 6],
        y: [0, 1.2],
        curves: [[sigmoid]],
        points: [
          [0, 0.5, '0.5'],
          [2, 0.881, '0.88', 'var(--blue)'],
          [-2, 0.119, '0.12', 'var(--blue)'],
        ],
      }),
    ],
    [
      'Log loss',
      `Maximum likelihood gives the loss for one patient, the <b>log loss</b> or binary cross-entropy:
= L = −[ y·ln p + (1 − y)·ln(1 − p) ]
Since y is 0 or 1, only one term survives: −ln p for ill patients, −ln(1 − p) for healthy ones.
> Healthy, p = 0.1: −ln 0.9 = 0.11
> Healthy, p = 0.9: −ln 0.1 = 2.30
There is no formula for the best w. But the loss is convex: it has no false valleys.`,
      checkQuestion(
        'A patient is healthy (y = 0). What is the log loss?',
        '−ln(1 − p)',
        ['−ln p', '0, because y = 0'],
        'With y = 0 the first term vanishes and 1 − y = 1 keeps the second one. It looks at 1 − p, the probability the model gave to the truth, "healthy". The loss is 0 only if the model says p = 0.',
      ),
    ],
    [
      'The gradient',
      `The chain rule gives a very simple result:
= ∂L/∂w = (p − y)·x     ∂L/∂b = p − y
Read it as "error times input". A feature with x = 0 had no part in the mistake, so its weight stays.
> x = 2, y = 1, p = 0.6: gradient (0.6 − 1)·2 = −0.8
> Step with η = 0.5: w grows by 0.4
> The next p for this patient is higher, as it should be`,
      checkQuestion(
        'p = 0.7, y = 0, x = 2. What is the gradient for w?',
        '1.4',
        ['−0.6', '0.7'],
        'Prediction minus truth, times the input: (0.7 − 0)·2 = 1.4. It is positive, so descent makes w smaller and the risk falls, which is right for a healthy patient. The value 0.7 forgets the input x.',
      ),
    ],
    [
      'Weights are odds ratios',
      `If x grows by 1, the log-odds grow by w. So the odds are multiplied by e^w, the <b>odds ratio</b>. The other features stay fixed.
> w = 0.05 per year of age: e^0.05 = 1.05, so 5% higher odds per year
> For 10 years: e^0.5 = 1.65, not 1.5
- w > 0: ratio above 1, higher risk
- w = 0: ratio 1, no effect
- w < 0: ratio below 1, lower risk
An odds ratio is not a ratio of risks. The two are close only for rare diseases.`,
      checkQuestion(
        'A feature has weight w = 0. What is its odds ratio?',
        '1',
        ['0', '0.5'],
        'The odds ratio is e^w, and e^0 = 1. Multiplying the odds by 1 changes nothing, which fits a feature without effect. An odds ratio of 0 would mean that the disease becomes impossible.',
      ),
    ],
  ],
  problems: [
    () => {
      const p = pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 0.9]);
      return numberProblem(
        `The probability of a disease is ${p}. What are the odds?`,
        p / (1 - p),
        `Odds compare "yes" with "no". The probability of "no" is 1 − ${p} = ${fmt(1 - p)}, so the odds are ${p}/${fmt(1 - p)} = ${fmt(p / (1 - p))}. ${p === 0.5 ? 'Both are equally likely here, which gives odds of 1.' : `They are ${p > 0.5 ? 'above' : 'below'} 1 because "yes" is ${p > 0.5 ? 'more' : 'less'} likely than "no".`}`,
        [(1 - p) / p, 1 / (1 - p), p],
      );
    },
    () => {
      const w = pick([0.5, 1, -0.5, -1]),
        x = randInt(1, 4),
        b = randInt(-2, 2),
        z = w * x + b;
      return numberProblem(
        `w = ${fmt(w)}, b = ${fmt(b)}, x = ${x}. What probability does logistic regression give?`,
        sigmoid(z),
        `First the log-odds: z = ${fmt(w)}·${x} + ${fmt(b)} = ${fmt(z)}. Then the sigmoid turns z into a probability: 1/(1 + e^${fmt(-z)}) = ${fmt(sigmoid(z))}. ${z ? `It is ${z > 0 ? 'above' : 'below'} 0.5 because z is ${z > 0 ? 'positive' : 'negative'}.` : 'z = 0 always gives exactly one half.'}`,
        [1 - sigmoid(z), sigmoid(w * x), z],
      );
    },
    () => {
      const p = pick([0.1, 0.3, 0.6, 0.8]),
        y = randInt(0, 1),
        x = randInt(2, 5);
      return numberProblem(
        `The model says p = ${p}, the truth is y = ${y}, the input is x = ${x}. What is the gradient ∂L/∂w?`,
        (p - y) * x,
        `Take prediction minus truth, times the input: (${p} − ${y})·${x} = ${fmt((p - y) * x)}. The gradient is ${y ? 'negative' : 'positive'}, so a descent step makes w ${y ? 'larger' : 'smaller'} and p moves towards ${y}.`,
        [(y - p) * x, p - y, (p - (1 - y)) * x],
      );
    },
    () => {
      const before = pick([0.25, 0.5, 1]),
        ratio = randInt(2, 4),
        odds = before * ratio;
      return numberProblem(
        `Without a risk factor the odds of a disease are ${before}. The odds ratio of the factor is ${ratio}. What is the probability with the factor?`,
        odds / (1 + odds),
        `The odds ratio multiplies the odds: ${before}·${ratio} = ${fmt(odds)}. Turn odds into a probability by dividing them by 1 + odds: ${fmt(odds)}/${fmt(1 + odds)} = ${fmt(odds / (1 + odds))}. Odds and probability are different numbers, so this last step is needed.`,
        [odds, (ratio * before) / (1 + before), before / (1 + before)],
      );
    },
  ],
});
