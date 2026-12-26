defineLesson({
  id: 'least-squares',
  label: 'Least squares',
  title: 'The best answer when none fits',
  icon: '<path d="M6 30 34 8"/><circle cx="12" cy="18" r="2"/><circle cx="20" cy="24" r="2"/><circle cx="28" cy="8" r="2"/>',
  idea: 'Too many equations have no exact solution. <b>Least squares</b> takes the x with the smallest error and finds it with the <b>normal equations</b>.',
  medical:
    'A dose-response line through noisy measurements of 40 patients is a least squares solution with 40 equations and 2 unknowns.',
  formula: 'Aᵀ·A·x = Aᵀ·b',
  code: `import numpy as np
t = np.array([0., 1., 2.]); y = np.array([1., 2., 4.])
A = np.column_stack([np.ones(3), t])
print(np.linalg.lstsq(A, y, rcond=None)[0])   # intercept, slope`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise: 'Fit a line to (0, 1), (1, 2), (2, 4) by hand with the normal equations.',
  quiz: {
    question: 'Why square the errors and not simply add them?',
    options: [
      'Positive and negative errors would cancel',
      'Squares are always smaller',
      'It removes outliers',
    ],
    why: 'An error of +5 and one of −5 add up to 0, although both predictions are bad. Squares are never negative, so misses cannot cancel. Squaring does not remove outliers. It even gives them more weight: an error of 10 counts as 100.',
  },
  sections: [
    [
      'Write the problem as a matrix',
      `You want a line y = b + m·t through points. Each point is one equation.
> (0, 1): b + 0·m = 1
> (1, 2): b + 1·m = 2
> (2, 4): b + 2·m = 4
The matrix has a column of ones for the intercept and a column with the times.`,
      checkQuestion(
        'You fit y = b + m·t to 50 points. What is the shape of A?',
        '50 × 2',
        ['2 × 50', '50 × 50'],
        'Each point gives one equation, so there are 50 rows. Each unknown gets one column: a column of ones for b and a column with the times for m. That makes 50 × 2. The shape 2 × 50 belongs to Aᵀ.',
      ),
      graphFigure({
        label: 'A line through three points that do not lie on one line',
        x: [-0.5, 2.5],
        y: [0, 5],
        curves: [[(x) => 0.8333 + 1.5 * x]],
        points: [
          [0, 1],
          [1, 2],
          [2, 4],
        ],
      }),
    ],
    [
      'The normal equations',
      `Multiply both sides by Aᵀ. The system becomes square and can be solved.
= Aᵀ·A·x = Aᵀ·b
> Aᵀ·A = ( 3 3 ; 3 5 ), Aᵀ·b = (7, 10)
> 3b + 3m = 7 and 3b + 5m = 10
> Subtract: 2m = 3, so m = 1.5 and b = 5/6`,
      checkQuestion(
        'Which size has Aᵀ·A for 50 points and 2 unknowns?',
        '2 × 2',
        ['50 × 50', '2 × 50'],
        'A is 50 × 2, so Aᵀ is 2 × 50. In (2 × 50) · (50 × 2) the inner 50 disappears and 2 × 2 remains. So you only solve 2 equations for 2 unknowns, however many points there are.',
      ),
    ],
    [
      'Straight in unknowns, not in t',
      `"Linear" means linear in the unknowns. You may use any columns you like:
= y = c₀ + c₁·t + c₂·t²
This fits a parabola and is still least squares, with the columns 1, t and t². Waves, logarithms or indicator columns work too.`,
      checkQuestion(
        'Which model is not linear in its unknowns a and b?',
        'y = a·e^(b·t)',
        ['y = a + b·t²', 'y = a·sin t + b'],
        'In a linear model, each unknown is only multiplied by a known number, and the parts are added. Here b sits in the exponent, so this rule is broken. The terms t² and sin t look curved, but they are just known numbers in a column.',
      ),
    ],
    [
      'Weighted least squares',
      `Some measurements are more reliable. Give each squared error a weight wᵢ:
= Aᵀ·W·A·x = Aᵀ·W·b
The natural weight is 1/variance. A device with half the SD gets 4 times the weight.`,
      checkQuestion(
        'Device A has an SD of 1, device B of 3. How do the weights compare?',
        'A gets 9 times the weight of B',
        ['A gets 3 times the weight', 'Both are equal'],
        'The weight is 1/variance, and the variance is the SD squared. A has 1/1² = 1 and B has 1/3² = 1/9, so A counts 9 times as much. Comparing only the SDs gives 3, which forgets the square.',
      ),
    ],
    [
      'Outliers',
      `Squares punish large errors strongly, so one wrong point can pull the whole line. Look at the residuals first. Robust alternatives use absolute errors or the Huber loss, which is a square near 0 and a straight line far out.
> An error of 10 costs 100 with squares, but 10 with absolute values`,
      checkQuestion(
        'One value was typed with the wrong decimal point. What is most affected?',
        'A least squares fit',
        ['The median', 'A fit with absolute errors'],
        'A wrong decimal point makes a very large error, and least squares squares it: an error of 100 counts as 10,000. So this one point pulls the line strongly. Absolute errors grow less, and the median hardly moves when one value is extreme.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 6),
        b = a + randInt(1, 4),
        c = b + randInt(1, 5);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `Fit the constant model y = c to the values ${a}, ${b}, ${c}. What is the best c?`,
        (a + b + c) / 3,
        `With only a constant, least squares gives the mean. The normal equation is 3c = ${a} + ${b} + ${c} = ${a + b + c}, so c = ${a + b + c}/3 ${eq((a + b + c) / 3)}. The median is a different rule: it takes the middle value and makes the absolute errors small.`,
        [b, (a + c) / 2],
      );
    },
    () => {
      const m = randInt(1, 4),
        d = pick([-1, 1]);
      const y = [m, 2 * m + d];
      const v = (y[0] + 2 * y[1]) / 5;
      return numberProblem(
        `Model y = m·t. Data (1, ${y[0]}) and (2, ${y[1]}). What is the best m?`,
        v,
        `The best slope is (t · y)/(t · t). On top: 1·${y[0]} + 2·${y[1]} = ${y[0] + 2 * y[1]}. Below: 1² + 2² = 5. So m = ${y[0] + 2 * y[1]}/5 = ${fmt(v)}. The second point counts more, because it lies further from 0.`,
        [(y[0] + y[1]) / 2, y[1] / 2, y[0]],
      );
    },
    () => {
      const n = randInt(20, 90),
        k = randInt(3, 6);
      return textProblem(
        `${n} patients, ${k} features and an intercept. What is the shape of AᵀA?`,
        `${k + 1} × ${k + 1}`,
        [`${n} × ${n}`, `${k} × ${k}`, `${n} × ${k + 1}`],
        `Each patient is a row. The columns are the ${k} features plus one column of ones for the intercept, so A is ${n} × ${k + 1}. In Aᵀ·A the number ${n} is on the inside and disappears, and ${k + 1} × ${k + 1} remains.`,
      );
    },
    () => {
      const e = [randInt(1, 3), randInt(1, 4), randInt(2, 5)];
      return numberProblem(
        `The errors are ${e[0]}, −${e[1]}, ${e[2]}. What is the sum of squares?`,
        e[0] ** 2 + e[1] ** 2 + e[2] ** 2,
        `Square each error first, then add: ${e.map((x) => x * x).join(' + ')} = ${e[0] ** 2 + e[1] ** 2 + e[2] ** 2}. The minus sign disappears, because (−${e[1]})·(−${e[1]}) = ${e[1] ** 2}. The order matters: do not add the errors before squaring.`,
        [e[0] - e[1] + e[2], (e[0] + e[1] + e[2]) ** 2],
      );
    },
  ],
});
