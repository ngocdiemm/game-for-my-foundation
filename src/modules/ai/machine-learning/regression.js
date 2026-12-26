defineLesson({
  id: 'regression',
  label: 'Fit',
  title: 'Fit the line',
  icon: '<path d="M5 28 34 7"/><circle cx="12" cy="17" r="2"/><circle cx="20" cy="24" r="2"/><circle cx="28" cy="16" r="2"/>',
  idea: '<b>Linear regression</b> predicts ŷ = w·x + b. Each square has the vertical error as its side. The mean area is the <b>MSE</b>, a <b>loss function</b>. Training means finding the w and b that make it smallest. For this model the answer has a closed form. Squaring the errors matches the assumption of Gaussian noise, and it also makes outliers very influential.',
  medical:
    'Regression is still the standard baseline in clinical research. The slope is readable: the average change in risk score per unit of BMI. It describes an association in these patients, and it does not prove a cause.',
  formula: 'MSE = (1/n) Σ (yᵢ − w·xᵢ − b)²\nBest weights: w* = (XᵀX)⁻¹ Xᵀy',
  code: `import numpy as np
X = np.c_[bmi, np.ones(len(bmi))]
w, b = np.linalg.lstsq(X, score, rcond=None)[0]
mse = np.mean((X @ [w, b] - score) ** 2)`,
  reading: ['An Introduction to Statistical Learning (free book), chapter 3', 'https://www.statlearning.com'],
  exercise:
    'Derive w* by setting the gradient of the MSE to zero. Then add an L2 penalty and derive ridge regression.',
  quiz: {
    question:
      'One patient has an error of 4 and another has an error of 2. How do their penalties compare under MSE?',
    options: ['4 times larger', '2 times larger', 'The same'],
    why: 'MSE squares each error: 4² = 16 and 2² = 4, so the first penalty is 16/4 = 4 times larger, although the error is only twice as large. This is why a single wrong lab value can pull the whole line towards itself.',
  },
  sections: [
    [
      'Learning from examples',
      `In <b>supervised learning</b> you have examples with known answers. x is the input (the <b>features</b>), y is the answer (the <b>label</b> or target). The model learns a function ŷ = f(x). The hat means "predicted".
- y is a number: <b>regression</b>
- y is a class: <b>classification</b>`,
      checkQuestion(
        'You predict the length of stay in days. What kind of task is it?',
        'Regression',
        ['Classification', 'Clustering'],
        'A length of stay is a number, such as 4.5 days, and predicting numbers is called regression. Classification would choose between classes, like short or long stay. Clustering has no known answers to learn from.',
      ),
    ],
    [
      'The linear model',
      `= ŷ = w₁x₁ + w₂x₂ + ... + b = w · x + b
> Blood pressure = 0.5·age + 95. For age 60: 30 + 95 = 125
w tells how much ŷ changes when that feature grows by 1 and all others stay fixed.`,
      checkQuestion(
        'ŷ = 2·x + 10. What is the prediction for x = 5?',
        '20',
        ['17', '10'],
        'Put 5 in place of x and multiply first: 2·5 = 10. Then add the 10 at the end: 10 + 10 = 20. Stopping after the first step gives 10 and forgets the starting value b.',
      ),
    ],
    [
      'Measure the error',
      `The <b>residual</b> is y − ŷ, one for each patient. Square and average:
= MSE = (1/n)·Σ (yᵢ − ŷᵢ)²
> Residuals 2, −1, 3: MSE = (4 + 1 + 9)/3 ≈ 4.67
Squaring removes signs and punishes large errors strongly. RMSE = √MSE has the unit of y. MAE averages |y − ŷ| and is less sensitive to outliers.`,
      checkQuestion(
        'The residuals are 1, −1, 2. What is the MSE?',
        '2',
        ['0.67', '6'],
        'Square each residual: 1² = 1, (−1)² = 1 and 2² = 4. Their sum is 6, and dividing by 3 patients gives 2. The value 0.67 averages without squaring, so plus and minus cancel. 6 forgets to divide.',
      ),
    ],
    [
      'How good is it?',
      `= R² = 1 − Σ(yᵢ − ŷᵢ)² / Σ(yᵢ − ȳ)²
R² compares your model with always predicting the mean. 1 is perfect, 0 is no better than the mean, and it can be negative on new data.`,
      checkQuestion(
        'R² = 0. How good is the model?',
        'No better than always predicting the mean',
        ['It is wrong for everyone', 'Perfect'],
        'R² compares the errors of the model with those of always predicting the mean. A value of 0 means that both errors are equally large, so the features did not help. A perfect model would have 1.',
      ),
    ],
    [
      'Fit it',
      `The best line has the lowest MSE. You can solve it exactly with the normal equations (see "Projection"), or walk down with gradient descent (see "Descent").
> For one feature: w = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)², b = ȳ − w·x̄`,
      checkQuestion(
        'Which two ways fit the best line?',
        'Normal equations or gradient descent',
        ['Clustering or voting', 'Sorting or searching'],
        'The normal equations give the best weights directly with a formula. Gradient descent starts anywhere and walks downhill step by step, which helps when there are very many features. Both search for the lowest MSE.',
      ),
    ],
    [
      'Overfitting and regularisation',
      `A flexible model can pass through every training point and still fail on new patients. That is <b>overfitting</b>. A model that is too simple <b>underfits</b>. Penalise large weights to keep the model calm:
= Ridge (L2): MSE + λ·Σ wⱼ²     Lasso (L1): MSE + λ·Σ |wⱼ|
Lasso sets some weights exactly to 0 and so selects features. Choose λ on validation data, never on the test set.`,
      checkQuestion(
        'Training error is tiny, error on new patients is large. What is it?',
        'Overfitting',
        ['Underfitting', 'Convergence'],
        'The model fits the training patients almost perfectly, including their random noise. This noise is different in new patients, so the error jumps there. An underfitting model would already have a large error on the training data.',
      ),
    ],
  ],
  problems: [
    () => {
      const w = pick([0.5, 0.8, 1.2, 2]),
        b = pick([60, 80, 95]),
        x = randInt(2, 7) * 10;
      return numberProblem(
        `ŷ = ${w}·x + ${b}. What is the prediction for x = ${x}?`,
        w * x + b,
        `Multiply first, then add: ${w}·${x} = ${fmt(w * x)}, and ${fmt(w * x)} + ${b} = ${fmt(w * x + b)}. The weight ${w} belongs only to x, not to the ${b}. Adding ${b} to x before multiplying would give a wrong result.`,
        [w * (x + b), w * x],
      );
    },
    () =>
      textProblem(
        'Training error is tiny, but validation error is large. What is this?',
        'Overfitting',
        ['Underfitting', 'A good model', 'Too much regularisation'],
        'A large gap between the two errors is the typical sign: the model knows the training patients by heart, with their noise. More data, a simpler model or stronger regularisation can help. An underfitting model would do badly on the training data too.',
      ),
    () => {
      const r = [randNonZero(-4, 4), randNonZero(-4, 4), randNonZero(-4, 4)],
        s = r.reduce((a, b) => a + b * b, 0);
      return numberProblem(
        `The residuals are ${r.map((v) => fmt(v)).join(', ')}. What is the MSE?`,
        s / 3,
        `Square each residual, add, and divide by 3: (${r.map((v) => v * v).join(' + ')})/3 = ${s}/3 = ${fmt(s / 3)}. Squares are never negative, so errors in different directions cannot cancel. Taking the root as well would give the RMSE.`,
        [s, Math.abs(r.reduce((a, b) => a + b)) / 3, Math.sqrt(s / 3)],
      );
    },
    () => {
      const t = pick([100, 200, 50]),
        e = t * pick([0.1, 0.25, 0.4]);
      return numberProblem(
        `Σ(y − ŷ)² = ${e} and Σ(y − ȳ)² = ${t}. What is R²?`,
        1 - e / t,
        `${e}/${t} = ${fmt(e / t)} is the share of the variation that the model does not explain. R² is the explained rest: 1 − ${fmt(e / t)} = ${fmt(1 - e / t)}. Giving ${fmt(e / t)} as the answer mixes up the two parts.`,
        [e / t, t / e],
      );
    },
  ],
});
