defineLesson({
  id: 'improper',
  label: 'To infinity',
  title: 'Infinite ranges, finite areas',
  icon: '<path d="M8 18c0-7 9-7 12 0s12 7 12 0-9-7-12 0-12 7-12 0Z"/>',
  idea: 'An <b>improper integral</b> runs to infinity or to a point where the function explodes. It is a limit, and it may be finite: a long tail can have a small area.',
  medical:
    'The total exposure to a drug after one dose is the area under the level from 0 to infinity: AUC = C₀/k.',
  formula: '∫ₐ^∞ f dx = lim(b→∞) ∫ₐᵇ f dx',
  code: `from sympy import symbols, integrate, exp, oo
x = symbols('x', positive=True)
print(integrate(exp(-2*x), (x, 0, oo)))   # 1/2
print(integrate(1/x, (x, 1, oo)))         # oo`,
  reading: READ_MIT_CALCULUS,
  exercise: 'For which powers p is the integral of 1/xᵖ from 0 to 1 finite?',
  quiz: {
    question: 'f(x) goes to 0 for large x. Is the area to infinity always finite?',
    options: ['No, 1/x is a counterexample', 'Yes, always', 'Only for negative f'],
    why: 'It must go to 0 fast enough.',
  },
  sections: [
    [
      'A limit in disguise',
      `Compute up to b, then let b grow.
> ∫ e^(−x) dx from 0 to b = 1 − e^(−b)
> For b → ∞ this goes to 1
The curve never touches zero, but the whole area is exactly 1.`,
      checkQuestion('What is the area under e^(−x) from 0 to ∞?', '1', ['∞', '0'], '1 − e^(−b) goes to 1.'),
      graphFigure({
        label: 'Area under e to the minus x',
        x: [0, 6],
        y: [0, 1.1],
        curves: [[(x) => Math.exp(-x)]],
        area: [(x) => Math.exp(-x), 0, 6],
      }),
    ],
    [
      'Exponential tails',
      `= ∫ e^(−k·x) dx from 0 to ∞ = 1/k
> Drug level C₀ = 20 mg/L, k = 0.1 per hour
> AUC = 20/0.1 = 200 mg·h/L
A slower elimination (small k) means a larger exposure.`,
      checkQuestion(
        'Impaired kidneys halve k. What happens to the AUC?',
        'It doubles',
        ['It halves', 'It stays the same'],
        'AUC = C₀/k.',
      ),
    ],
    [
      'Power tails',
      `= ∫ 1/xᵖ dx from 1 to ∞ = 1/(p − 1) if p > 1, otherwise ∞
> 1/x²: area 1
> 1/x: infinite, it falls too slowly
Distributions with such heavy tails may have no variance or no mean at all. Hospital costs and city sizes come close to this.`,
      checkQuestion(
        'Which tail has a finite area from 1 to ∞?',
        '1/x³',
        ['1/x', '1/√x'],
        'The power must be larger than 1.',
      ),
    ],
    [
      'The Gaussian integral',
      `= ∫ e^(−x²) dx from −∞ to ∞ = √π
There is no antiderivative, but the whole area is known. The trick is to square it and use circles in the plane. That is where the factor 1/(σ√(2π)) of the normal curve comes from: it makes the area 1.`,
      checkQuestion(
        'Why does the normal density have the factor 1/(σ√(2π))?',
        'So that the total area is 1',
        ['So that the peak is 1', 'So that the mean is 0'],
        'A density must integrate to 1.',
      ),
    ],
    [
      'The gamma function',
      `= Γ(n) = ∫ xⁿ⁻¹·e^(−x) dx from 0 to ∞
For whole numbers Γ(n) = (n − 1)!, so it extends the factorial to all positive numbers. It appears in the t, chi-square and beta distributions.
> Γ(4) = 3! = 6`,
      checkQuestion('What is Γ(5)?', '24', ['120', '5'], '(5 − 1)! = 24.'),
    ],
  ],
  problems: [
    () => {
      const k = pick([2, 4, 5, 10]);
      return numberProblem(
        `What is the integral of e<sup>−${k}x</sup> from 0 to ∞?`,
        1 / k,
        `1/k = 1/${k}.`,
        [k, 1, -1 / k],
      );
    },
    () => {
      const c = randInt(2, 8) * 5,
        k = pick([0.1, 0.2, 0.5]);
      return numberProblem(
        `C(t) = ${c}·e<sup>−${k}t</sup>. What is the AUC from 0 to ∞?`,
        c / k,
        `${c}/${k} = ${fmt(c / k)}.`,
        [c * k, c],
      );
    },
    () => {
      const p = randInt(2, 6);
      return numberProblem(
        `What is the integral of 1/x<sup>${p}</sup> from 1 to ∞?`,
        1 / (p - 1),
        `1/(${p} − 1).`,
        [1 / p, p - 1 === 1 ? 2 : 1, p],
      );
    },
    () => {
      const n = randInt(3, 7);
      return numberProblem(`What is Γ(${n})?`, factorial(n - 1), `(${n} − 1)! = ${factorial(n - 1)}.`, [
        factorial(n),
        n,
      ]);
    },
  ],
});
