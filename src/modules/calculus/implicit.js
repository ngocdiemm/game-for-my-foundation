defineLesson({
  id: 'implicit',
  label: 'Implicit',
  title: 'When y is hidden in the equation',
  icon: '<circle cx="20" cy="18" r="11"/><path d="M24 2 38 20"/>',
  idea: '<b>Implicit differentiation</b> takes the derivative of a whole equation and treats y as a function of x. The same trick links the speeds of connected quantities: <b>related rates</b>.',
  medical:
    'If a tumour grows in radius by 1 mm per month, its volume grows faster the larger it already is: dV/dt = 4πr²·dr/dt.',
  formula: '(y²)′ = 2y·y′     dV/dt = dV/dr · dr/dt',
  code: `from sympy import symbols, idiff
x, y = symbols('x y')
print(idiff(x**2 + y**2 - 25, y, x))   # -x/y`,
  reading: READ_MIT_CALCULUS,
  exercise: 'Find y′ for x·y + y³ = 10 at the point (1, 2).',
  quiz: {
    question: 'Why does (y²)′ give 2y·y′ and not only 2y?',
    options: ['y depends on x, so the chain rule adds y′', 'It is a printing error', 'Because y is constant'],
    why: 'y is an inside function of x.',
  },
  sections: [
    [
      'A curve that is no function',
      `The circle x² + y² = 25 has two y values for most x. You could solve for y, but you need not. Differentiate both sides with respect to x:
> 2x + 2y·y′ = 0
> y′ = −x/y
> At (3, 4): y′ = −3/4`,
      checkQuestion('What is the slope of x² + y² = 25 at (4, 3)?', '−4/3', ['−3/4', '4/3'], 'y′ = −x/y.'),
    ],
    [
      'The recipe',
      `- Differentiate each term with respect to x.
- Every time you differentiate a y, write y′ behind it.
- Collect the terms with y′ and solve.
> x·y = 6 gives 1·y + x·y′ = 0
> So y′ = −y/x`,
      checkQuestion(
        'What is the derivative of x·y with respect to x?',
        'y + x·y′',
        ['y′', 'x·y′'],
        'Product rule, and y depends on x.',
      ),
    ],
    [
      'Derivatives of inverse functions',
      `y = ln x means that e to the power y is x. Differentiate: e^y · y′ = 1, so y′ = 1/e^y = 1/x. In the same way:
= ( arctan x )′ = 1/(1 + x²)
= ( arcsin x )′ = 1/√(1 − x²)
The slope of an inverse function is 1 divided by the slope of the original.`,
      checkQuestion(
        'f has slope 4 at a point. What is the slope of the inverse function at the matching point?',
        '1/4',
        ['−4', '4'],
        'Swapping x and y turns rise over run upside down.',
      ),
    ],
    [
      'Related rates',
      `Two quantities are linked, and both change with time. Differentiate the link with respect to t.
> Sphere: V = (4/3)·π·r³
> dV/dt = 4·π·r²·dr/dt
> r = 10 mm, dr/dt = 1 mm per month: dV/dt ≈ 1,257 mm³ per month
Put in the numbers only after differentiating.`,
      checkQuestion(
        'The radius of a tumour doubles, dr/dt stays the same. How does dV/dt change?',
        '4 times as large',
        ['2 times as large', '8 times as large'],
        'It grows like r².',
      ),
    ],
    [
      'Take logs first',
      `Products and powers become easy after taking logarithms. Since (ln y)′ = y′/y:
> y = xˣ, so ln y = x·ln x
> y′/y = ln x + 1
> y′ = xˣ·(ln x + 1)
The expression y′/y is the relative growth rate, for example "3% per day". The hazard in survival analysis is such a rate.`,
      checkQuestion(
        'y = 200 and y′ = 10 per day. What is the relative growth rate?',
        '5% per day',
        ['10% per day', '20% per day'],
        '10/200.',
      ),
    ],
  ],
  problems: [
    () => {
      const [a, b] = pick([
        [3, 4],
        [4, 3],
        [6, 8],
        [5, 12],
      ]);
      return textProblem(
        `What is the slope of x<sup>2</sup> + y<sup>2</sup> = ${a * a + b * b} at (${a}, ${b})?`,
        fmt(-a / b),
        [fmt(a / b), fmt(-b / a), fmt(b / a)],
        `y′ = −x/y = −${a}/${b}.`,
      );
    },
    () => {
      const x = randInt(1, 4),
        y = randInt(2, 6);
      return numberProblem(
        `x·y = ${x * y}. What is y′ at (${x}, ${y})?`,
        -y / x,
        `y + x·y′ = 0, so y′ = −${y}/${x}.`,
        [y / x, -x / y],
      );
    },
    () => {
      const s = randInt(2, 6),
        v = randInt(1, 4);
      return numberProblem(
        `A square has side ${s} cm and the side grows by ${v} cm per hour. How fast does the area grow, in cm² per hour?`,
        2 * s * v,
        `A = s², so dA/dt = 2·s·ds/dt = 2·${s}·${v}.`,
        [v * v, s * v, s * s * v + 1],
      );
    },
    () => {
      const y = pick([50, 80, 200]),
        r = pick([2, 5, 10]);
      return numberProblem(
        `y = ${y} grows with y′ = ${(y * r) / 100} per day. What is the relative growth rate?`,
        r,
        `y′/y = ${(y * r) / 100}/${y} = ${r}%.`,
        [(y * r) / 100 + 1, r * 10],
        1,
        '%',
      );
    },
  ],
});
