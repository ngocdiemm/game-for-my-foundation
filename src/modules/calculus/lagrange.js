defineLesson({
  id: 'lagrange',
  label: 'Lagrange',
  title: 'The best point under a rule',
  icon: '<ellipse cx="17" cy="19" rx="12" ry="9"/><path d="M20 3 37 27"/>',
  idea: 'To optimise f under the condition g = c, find the point where the contour of f just touches the condition. There the gradients are parallel: <b>∇f = λ∇g</b>.',
  medical:
    'Radiotherapy asks: as much dose as possible in the tumour while the dose in the spinal cord stays below a limit.',
  formula: '∇f = λ·∇g,   g = c',
  code: `from scipy.optimize import minimize
res = minimize(lambda v: -v[0]*v[1], [1, 1],
    constraints={'type': 'eq', 'fun': lambda v: v[0]+v[1]-10})
print(res.x)      # [5, 5]`,
  reading: READ_MIT_MULTIVARIABLE,
  exercise: 'Find the point on the line x + 2y = 5 that is closest to the origin.',
  quiz: {
    question: 'What does the Lagrange multiplier λ tell you?',
    options: [
      'How much the optimum improves if the limit is relaxed a little',
      'The number of steps',
      'The size of the error',
    ],
    why: 'It is the price of the condition.',
  },
  sections: [
    [
      'Optimise under a condition',
      `Maximise f(x, y) = x·y with x + y = 10. Without the condition there is no maximum. With it you may only walk along a line.
You could replace y by 10 − x here. But for harder conditions we need a general method.`,
      checkQuestion(
        'What is a constraint?',
        'A condition that the solution must satisfy',
        ['The function to maximise', 'A starting point'],
        'For example a budget or a dose limit.',
      ),
    ],
    [
      'The contours touch',
      `Walk along the condition and watch the contours of f. As long as you cross them, f still changes. At the best point you only touch one. There both curves have the same direction, so their gradients are parallel:
= ∇f = λ·∇g`,
      checkQuestion(
        'You walk along the condition and cross a contour line of f. Are you at the optimum?',
        'No, f still changes',
        ['Yes', 'Only if λ = 0'],
        'Going on or back would improve f.',
      ),
      graphFigure({
        label: 'A line touching a contour of x times y',
        x: [0, 11],
        y: [0, 11],
        curves: [[(x) => 10 - x, 'var(--blue)'], [(x) => 25 / x], [(x) => 12 / x, 'var(--pink-mid)', '6 6']],
        points: [[5, 5, '(5, 5)']],
      }),
    ],
    [
      'A worked example',
      `> f = x·y, g = x + y = 10
> ∇f = (y, x), ∇g = (1, 1)
> y = λ and x = λ, so x = y
> With x + y = 10: x = y = 5 and f = 25`,
      checkQuestion('Maximise x·y with x + y = 6. What is the best value?', '9', ['8', '6'], 'x = y = 3.'),
    ],
    [
      'The Lagrangian',
      `Put everything into one function:
= L(x, λ) = f(x) − λ·( g(x) − c )
Set all its partial derivatives to zero. The derivative for λ gives back the condition. So a problem with a condition becomes one without.`,
      checkQuestion(
        'What does ∂L/∂λ = 0 say?',
        'The condition holds',
        ['f is maximal', 'λ is zero'],
        'It gives g(x) = c.',
      ),
    ],
    [
      'Famous results',
      `- PCA: maximise vᵀ·C·v with ‖v‖ = 1. The result is C·v = λ·v, the eigenvector equation.
- Entropy: with only Σpᵢ = 1 the maximum is the uniform distribution.
- Ridge regression: a limit on ‖w‖² gives the penalty λ·‖w‖².`,
      checkQuestion(
        'Which distribution over 6 outcomes has the largest entropy?',
        'Uniform',
        ['One outcome with probability 1', 'A bell shape'],
        'Without any other information, all are equally likely.',
      ),
    ],
    [
      'Limits with ≤',
      `With g(x) ≤ c there are two cases:
- The limit is not reached: it plays no role, and λ = 0.
- The limit is reached: it works like an equation, and λ > 0.
So λ·(g(x) − c) = 0 always holds. These are the KKT conditions. In a support vector machine only the points at the border have λ > 0.`,
      checkQuestion(
        'The best dose plan stays far below the limit for the kidney. What is λ for this limit?',
        '0',
        ['Very large', 'Negative'],
        'The limit is not active, so relaxing it brings nothing.',
      ),
    ],
  ],
  problems: [
    () => {
      const s = randInt(2, 10) * 2;
      return numberProblem(
        `Maximise x·y with x + y = ${s}. What is the largest value?`,
        (s * s) / 4,
        `x = y = ${s / 2}.`,
        [(s * s) / 2, s, (s * s) / 4 - 1],
      );
    },
    () => {
      const a = randInt(1, 3),
        b = randInt(1, 3),
        k = randInt(1, 4),
        c = k * (a * a + b * b);
      return textProblem(
        `Which point on ${a > 1 ? a : ''}x + ${b > 1 ? b : ''}y = ${c} is closest to the origin?`,
        `(${k * a}, ${k * b})`,
        [`(${fmt(c / a)}, 0)`, `(0, ${fmt(c / b)})`, `(${k * a + b}, ${k * b - a})`],
        `It must be a multiple of (${a}, ${b}): t·${a * a + b * b} = ${c}, so t = ${k}.`,
      );
    },
    () => {
      const s = randInt(2, 8) * 2;
      return numberProblem(
        `Minimise x<sup>2</sup> + y<sup>2</sup> with x + y = ${s}. What is the smallest value?`,
        (s * s) / 2,
        `x = y = ${s / 2}, so 2·${(s * s) / 4}.`,
        [s * s, (s * s) / 4, s],
      );
    },
    () => {
      const l = pick([0.5, 2, 3]),
        d = pick([0.1, 0.2, 0.5]);
      return numberProblem(
        `At the optimum λ = ${l}. The limit is relaxed by ${d}. About how much does f improve?`,
        l * d,
        `λ times the change: ${l}·${d}.`,
        [l, l / d, l + d],
      );
    },
  ],
});
