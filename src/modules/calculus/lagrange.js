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
    why: 'λ is the price of the condition. If the limit is moved by a small amount, the best value of f changes by about λ times this amount. With λ = 0 the limit costs nothing. It counts neither steps nor errors.',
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
        'A constraint says which solutions are allowed, for example within a budget or below a safe dose. You look for the best value of f among the allowed points only. The function that you want to make large is something else, the goal.',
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
        'A contour line joins points with equal f. If you cross one, f is larger on one side and smaller on the other. So a small step along the condition still improves f. At the optimum the path only touches a contour line.',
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
      checkQuestion(
        'Maximise x·y with x + y = 6. What is the best value?',
        '9',
        ['8', '6'],
        'The gradients give y = λ and x = λ, so x = y. With x + y = 6 both are 3, and 3·3 = 9. Unequal numbers do worse, for example 2·4 = 8. The 6 is only the sum.',
      ),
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
        'λ appears only in −λ·(g(x) − c). Its derivative is −(g(x) − c), and this is 0 only if g(x) = c. So the condition comes back by itself. λ need not be zero for this.',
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
        'Entropy measures how uncertain the result is. With equal probabilities you can predict least, so the entropy is largest. If one outcome has probability 1, nothing is uncertain and the entropy is 0. A bell shape prefers some outcomes.',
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
        'λ is the price of a limit. This limit is far away, so raising it a little would not change the best plan, and its price is 0. A large λ would mean that the limit strongly holds the plan back.',
      ),
    ],
  ],
  problems: [
    () => {
      const s = randInt(2, 10) * 2;
      return numberProblem(
        `Maximise x·y with x + y = ${s}. What is the largest value?`,
        (s * s) / 4,
        `The gradients (y, x) and (1, 1) must be parallel, so x = y = ${s}/2 = ${s / 2}. The product is ${s / 2}·${s / 2} = ${(s * s) / 4}. If one number grows and the other shrinks by the same amount, the product gets smaller.`,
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
        `The shortest way from the origin meets the line at a right angle, so it points along (${a}, ${b}). The point is t·(${a}, ${b}). Put it into the equation: t·(${a}² + ${b}²) = ${a * a + b * b}t = ${c}, so t = ${k}. That gives (${k * a}, ${k * b}).`,
      );
    },
    () => {
      const s = randInt(2, 8) * 2;
      return numberProblem(
        `Minimise x<sup>2</sup> + y<sup>2</sup> with x + y = ${s}. What is the smallest value?`,
        (s * s) / 2,
        `The gradients (2x, 2y) and (1, 1) must be parallel, so x = y = ${s}/2 = ${s / 2}. The value is ${(s * s) / 4} + ${(s * s) / 4} = ${(s * s) / 2}. Putting everything into one number would give ${s}² = ${s * s}, which is twice as large.`,
        [s * s, (s * s) / 4, s],
      );
    },
    () => {
      const l = pick([0.5, 2, 3]),
        d = pick([0.1, 0.2, 0.5]);
      return numberProblem(
        `At the optimum λ = ${l}. The limit is relaxed by ${d}. About how much does f improve?`,
        l * d,
        `λ says how much the best value changes when the limit moves by 1. Here it moves by ${d}, so f improves by about ${l}·${d} = ${fmt(l * d)}. This is only an estimate for small changes, because λ can change too.`,
        [l, l / d, l + d],
      );
    },
  ],
});
