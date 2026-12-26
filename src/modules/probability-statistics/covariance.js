defineLesson({
  id: 'covariance',
  label: 'Covariance',
  title: 'Things that move together',
  icon: '<ellipse cx="20" cy="18" rx="15" ry="6" transform="rotate(-32 20 18)"/><circle cx="13" cy="23" r="1.500"/><circle cx="20" cy="18" r="1.500"/><circle cx="27" cy="13" r="1.500"/>',
  idea: '<b>Covariance</b> measures how two variables move together. It decides how much a sum varies, and collected in a matrix it describes the shape of a whole cloud of data.',
  medical:
    'Averaging two blood pressure readings helps less than expected, because errors of the same cuff are correlated.',
  formula: 'Var(X + Y) = Var(X) + Var(Y) + 2·Cov(X, Y)',
  code: `import numpy as np
x = np.array([1., 2., 3., 4.]); y = np.array([2., 1., 4., 5.])
print(np.cov(x, y)); print(np.corrcoef(x, y)[0, 1])`,
  reading: READ_STAT110,
  exercise: 'Show that Cov(X, Y) = E[XY] − E[X]·E[Y].',
  quiz: {
    question: 'ρ = 0.9 between the errors of two models. Does averaging them help much?',
    options: ['No, they make the same mistakes', 'Yes, the variance halves', 'It doubles the error'],
    why: 'Averages only cancel errors that differ.',
  },
  sections: [
    [
      'Covariance step by step',
      `= Cov(X, Y) = E[XY] − E[X]·E[Y]
> (X, Y) is (0, 0) or (2, 4), each with ½
> E[X] = 1, E[Y] = 2, E[XY] = 4
> Cov = 4 − 2 = 2
Positive: above average together. Negative: when one is high, the other tends to be low.`,
      checkQuestion('E[X] = 2, E[Y] = 3, E[XY] = 5. What is the covariance?', '−1', ['5', '1'], '5 − 2·3.'),
    ],
    [
      'Units and correlation',
      `Covariance has mixed units, like kg·cm, and changes when you measure in metres. Divide by both SDs to get the correlation, a pure number:
= ρ = Cov(X, Y)/(σₓ·σᵧ)
> Cov = 6, σₓ = 3, σᵧ = 4: ρ = 0.5`,
      checkQuestion(
        'You change height from m to cm. What stays the same?',
        'The correlation',
        ['The covariance', 'The variance'],
        'Scaling cancels when you divide by the SDs.',
      ),
    ],
    [
      'The variance of a sum',
      `= Var(X + Y) = Var(X) + Var(Y) + 2·Cov(X, Y)
= Var(X − Y) = Var(X) + Var(Y) − 2·Cov(X, Y)
> Var(X) = 4, Var(Y) = 9, Cov = 2: Var(X + Y) = 17
> The difference before minus after treatment varies little if both are strongly correlated. That is the strength of paired studies`,
      checkQuestion(
        'X and Y are independent with variances 4 and 5. What is Var(X − Y)?',
        '9',
        ['−1', '1'],
        'Variances add, also for a difference.',
      ),
    ],
    [
      'The covariance matrix',
      `For several variables collect everything in a symmetric matrix Σ: variances on the diagonal, covariances beside it.
= Var(w · X) = wᵀ·Σ·w
> Σ = ( 4 1 ; 1 9 ), w = (1, 1): 4 + 1 + 1 + 9 = 15`,
      checkQuestion(
        'Where do you find Var(X₂) in Σ?',
        'On the diagonal, second place',
        ['In the first row, second place', 'It is the sum of row 2'],
        'Beside the diagonal stand covariances.',
      ),
    ],
    [
      'Averages of correlated values',
      `The mean of n values, each with variance σ² and pairwise correlation ρ, has the variance
= σ²·( ρ + (1 − ρ)/n )
Even for n → ∞ the part ρ·σ² stays. So random forests try to make their trees as different as possible, and 100 scans of one patient do not replace 100 patients.`,
      checkQuestion(
        'n grows to infinity and ρ = 0.3. What remains of the variance?',
        '30% of σ²',
        ['Nothing', 'All of it'],
        'Averaging removes only the independent part.',
      ),
    ],
    [
      'Zero is not independence',
      `Independent variables always have covariance 0. The reverse is wrong:
> X = −1, 0, 1 with ⅓ each, and Y = X²
> E[XY] = E[X³] = 0, so Cov = 0
> But Y is completely determined by X
Covariance sees only straight-line relations. For jointly normal variables, zero does mean independent.`,
      checkQuestion(
        'Cov(X, Y) = 0. Are X and Y independent?',
        'Not necessarily',
        ['Yes, always', 'No, never'],
        'A curved relation can have covariance 0.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 5),
        b = randInt(1, 5),
        c = randInt(-3, 3);
      return numberProblem(
        `E[X] = ${a}, E[Y] = ${b}, E[XY] = ${a * b + c}. What is Cov(X, Y)?`,
        c,
        `${a * b + c} − ${a}·${b} = ${fmt(c)}.`,
        [a * b + c, c + a],
      );
    },
    () => {
      const x = randInt(4, 9),
        y = randInt(4, 9),
        c = randInt(-2, 3);
      return numberProblem(
        `Var(X) = ${x}, Var(Y) = ${y}, Cov = ${fmt(c)}. What is Var(X + Y)?`,
        x + y + 2 * c,
        `${x} + ${y} + 2·(${fmt(c)}).`,
        [x + y + (c ? 0 : 2), x + y + c, x + y - 2 * c],
      );
    },
    () => {
      const s = randInt(2, 5),
        t = randInt(2, 5),
        r = pick([-0.5, 0.5, 0.2, 0.8]);
      return numberProblem(
        `Cov = ${fmt(r * s * t)}, σₓ = ${s}, σᵧ = ${t}. What is ρ?`,
        r,
        `${fmt(r * s * t)}/(${s}·${t}).`,
        [r * s * t, -r, r * s],
      );
    },
    () => {
      const a = randInt(1, 6),
        b = randInt(1, 6),
        c = randInt(0, 2);
      return numberProblem(
        `Σ has the rows (${a + 2}, ${c}) and (${c}, ${b + 2}). What is Var(X₁ − X₂)?`,
        a + b + 4 - 2 * c,
        `${a + 2} + ${b + 2} − 2·${c}.`,
        [a + b + 4 + 2 * c + (c ? 0 : 1), a - b, a + b + 4 - c],
      );
    },
  ],
});
