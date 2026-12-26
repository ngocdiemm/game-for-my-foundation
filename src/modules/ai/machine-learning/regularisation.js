defineLesson({
  id: 'regularisation',
  label: 'Regularise',
  title: 'Keep the model humble',
  icon: '<path d="M20 5 34 18 20 31 6 18Z"/><circle cx="20" cy="18" r="13"/>',
  idea: '<b>Regularisation</b> adds a price for large weights. <b>Ridge</b> shrinks all of them, <b>lasso</b> sets some to zero. A bit more bias buys a lot less variance.',
  medical:
    'With 20,000 genes and 100 patients an unpenalised model explains anything, even noise. The lasso picks a short list of genes.',
  formula: 'loss = error + λ·Σ w²   or   + λ·Σ |w|',
  code: `from sklearn.linear_model import RidgeCV, LassoCV
ridge = RidgeCV(alphas=[.1, 1, 10]).fit(X, y)
lasso = LassoCV(cv=5).fit(X, y)
print((lasso.coef_ != 0).sum(), 'features kept')`,
  reading: READ_ISL,
  exercise: 'Plot the lasso weights against λ for a small dataset.',
  quiz: {
    question: 'λ is extremely large. What does ridge regression predict?',
    options: ['Almost the mean for everyone', 'The training labels exactly', 'Random values'],
    why: 'With a huge λ, any weight costs far more than it can save, so all weights shrink almost to 0. The features then hardly matter. Only the intercept is left, because it is not penalised, and for squared error it equals the mean.',
  },
  sections: [
    [
      'The bias-variance trade-off',
      `Expected error on new data has three parts:
= error = bias² + variance + noise
A simple model has high bias, a flexible one high variance. The best model lies in between. Noise cannot be removed by any model.`,
      checkQuestion(
        'Train error 2%, validation error 20%. What is too high?',
        'Variance',
        ['Bias', 'Noise'],
        'The model does very well on the training data, so it is flexible enough, and bias is not the problem. But it fails on new patients, because it learned chance details of the training set. This large gap is a sign of high variance.',
      ),
    ],
    [
      'Ridge: L2',
      `= Σ (yᵢ − ŷᵢ)² + λ·Σ wⱼ²
The penalty pulls all weights towards 0, large ones most. Correlated features share the weight. For one centred feature:
= w = (x · y)/(x · x + λ)
> x · y = 20, x · x = 10: w = 2 without penalty, 1 with λ = 10`,
      checkQuestion(
        'x · y = 12, x · x = 4, λ = 2. What is the ridge weight?',
        '2',
        ['3', '6'],
        'For one centred feature, w = (x · y)/(x · x + λ) = 12/(4 + 2) = 2. Without the penalty it would be 12/4 = 3. The λ below the line makes the weight smaller, and it does so more when there are few data.',
      ),
    ],
    [
      'Lasso: L1',
      `= Σ (yᵢ − ŷᵢ)² + λ·Σ |wⱼ|
The penalty |w| has a corner at 0. A small weight is not worth its price and becomes exactly 0. The result is a short model that a doctor can read. Of two copied features the lasso takes one, more or less by chance. Elastic net mixes both penalties.`,
      checkQuestion(
        'You need a model with only 10 of 5,000 genes. Which penalty?',
        'L1 (lasso)',
        ['L2 (ridge)', 'None'],
        'The L1 penalty makes many weights exactly 0, so their genes drop out of the model. The L2 penalty makes all weights small but keeps nearly every gene in. Without a penalty, all 5,000 genes stay.',
      ),
    ],
    [
      'Scale first',
      `The penalty compares weights. A feature in mm has a 1,000 times smaller weight than the same one in m, so it would be punished less. Standardise all features before. The intercept is not penalised.`,
      checkQuestion(
        'Why standardise before ridge regression?',
        'So that the penalty treats features equally',
        ['To remove outliers', 'To make λ equal 1'],
        'The size of a weight depends on the unit: the same feature in mm has a weight 1,000 times smaller than in m. The penalty would then hit one harder than the other. After standardising, all features are measured in SDs.',
      ),
    ],
    [
      'Choosing λ',
      `Try a grid such as 0.001, 0.01, ..., 100 with cross-validation and draw the validation error. Left: overfitting. Right: underfitting. A common rule takes the largest λ whose error is within one SE of the best: simpler, and hardly worse.`,
      checkQuestion(
        'λ = 0 gives which model?',
        'Plain least squares',
        ['The mean', 'The lasso'],
        'With λ = 0 the penalty term is 0, so only the squared error is left, and that is plain least squares. Predicting only the mean happens at the other end, when λ is extremely large.',
      ),
      graphFigure({
        label: 'Training and validation error against the penalty',
        x: [0, 10],
        y: [0, 6],
        curves: [[(l) => 0.6 + 0.4 * l, 'var(--blue)'], [(l) => 4.6 * Math.exp(-0.8 * l) + 0.45 * l + 0.9]],
        points: [[2.6, 2.65, 'best']],
      }),
    ],
    [
      'Other ways to regularise',
      `- Early stopping: end the training when validation gets worse.
- More data, or augmented data.
- Dropout in neural networks.
- Limits on the depth of trees.
- Averaging several models.
All of them keep the model from following the noise.`,
      checkQuestion(
        'Which is not a form of regularisation?',
        'Training longer on the same data',
        ['Early stopping', 'Dropout'],
        'Regularisation holds the model back so that it does not follow the noise. Training longer on the same data does the reverse and gives it more time to learn chance details. Early stopping and dropout both limit this.',
      ),
    ],
  ],
  problems: [
    () => {
      const xx = randInt(2, 8),
        l = randInt(1, 8),
        w = randInt(1, 4);
      return numberProblem(
        `x · y = ${w * (xx + l)}, x · x = ${xx}, λ = ${l}. What is the ridge weight?`,
        w,
        `The formula is w = (x · y)/(x · x + λ), so ${w * (xx + l)}/(${xx} + ${l}) = ${w * (xx + l)}/${xx + l} = ${w}. Without the penalty it would be ${w * (xx + l)}/${xx} = ${fmt((w * (xx + l)) / xx)}. So λ pulls the weight towards 0.`,
        [(w * (xx + l)) / xx, (w * (xx + l)) / l],
      );
    },
    () => {
      const w = [randInt(1, 4), -randInt(1, 4), randInt(0, 3)],
        l = pick([0.1, 0.5, 2]);
      return numberProblem(
        `w = ${vectorText(w)}, λ = ${l}. How large is the L1 penalty?`,
        l * (Math.abs(w[0]) + Math.abs(w[1]) + w[2]),
        `L1 adds the sizes of the weights without their signs: ${Math.abs(w[0])} + ${Math.abs(w[1])} + ${w[2]} = ${Math.abs(w[0]) + Math.abs(w[1]) + w[2]}. Then multiply by λ: ${l}·${Math.abs(w[0]) + Math.abs(w[1]) + w[2]} = ${fmt(l * (Math.abs(w[0]) + Math.abs(w[1]) + w[2]))}. If you keep the minus sign, weights would wrongly cancel each other.`,
        [l * (w[0] ** 2 + w[1] ** 2 + w[2] ** 2), l * (w[0] + w[1] + w[2])],
      );
    },
    () => {
      const w = [randInt(1, 4), -randInt(1, 4)],
        l = pick([0.1, 0.5, 2]);
      return numberProblem(
        `w = ${vectorText(w)}, λ = ${l}. How large is the L2 penalty?`,
        l * (w[0] ** 2 + w[1] ** 2),
        `L2 squares each weight and adds: ${w[0] ** 2} + ${w[1] ** 2} = ${w[0] ** 2 + w[1] ** 2}. Then multiply by λ: ${l}·${w[0] ** 2 + w[1] ** 2} = ${fmt(l * (w[0] ** 2 + w[1] ** 2))}. The minus sign disappears when you square. Adding the plain sizes would be the L1 penalty.`,
        [l * (Math.abs(w[0]) + Math.abs(w[1])), l * (w[0] + w[1]) ** 2 + l],
      );
    },
    () => {
      const [t, v, a] = pick([
        [1, 25, 'Overfitting'],
        [3, 30, 'Overfitting'],
        [28, 30, 'Underfitting'],
        [35, 36, 'Underfitting'],
      ]);
      return textProblem(
        `Train error ${t}%, validation error ${v}%, experts reach 5%. What is it?`,
        a,
        ['Overfitting', 'Underfitting', 'A good fit'],
        a === 'Overfitting'
          ? `The model is good on the training data (${t}%) but much worse on new patients (${v}%). This large gap shows that it learned noise by heart. A model that underfits would already fail on the training data.`
          : `Experts reach 5%, but the model makes ${t}% errors even on the data it was trained on. The gap to ${v}% is small, so learning noise is not the main problem. The model is too simple or was not trained enough.`,
      );
    },
  ],
});
