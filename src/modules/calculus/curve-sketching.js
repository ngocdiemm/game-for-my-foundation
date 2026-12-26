defineLesson({
  id: 'curve-sketching',
  label: 'Curve shapes',
  title: 'Read a function like a map',
  icon: '<path d="M4 28c6-26 12-26 16-10s10 16 16-10"/>',
  idea: 'The signs of <b>f′</b> and <b>f″</b> tell the whole shape: rising or falling, cup or cap. Where the curvature changes sign there is an <b>inflection point</b>.',
  medical:
    'In an epidemic the inflection point is the day with the most new cases: from then on growth slows down.',
  formula: 'f′ > 0 rising     f″ > 0 cup     f″ changes sign: inflection',
  code: `from sympy import symbols, diff, solve
x = symbols('x')
f = x**3 - 6*x**2 + 9*x
print(solve(diff(f, x)), solve(diff(f, x, 2)))   # [1, 3] [2]`,
  reading: READ_MIT_CALCULUS,
  exercise: 'Sketch f(x) = x·e^(−x) with zeros, extreme points, inflection point and limits.',
  quiz: {
    question: 'f′ > 0 and f″ < 0. How does the curve look?',
    options: ['It rises, but slower and slower', 'It rises faster and faster', 'It falls'],
    why: 'Positive slope that shrinks: like a learning curve that levels off.',
  },
  sections: [
    [
      'Four combinations',
      `- f′ > 0 and f″ > 0: rises faster and faster
- f′ > 0 and f″ < 0: rises, but slows down
- f′ < 0 and f″ > 0: falls, but slows down
- f′ < 0 and f″ < 0: falls faster and faster`,
      checkQuestion(
        'A loss curve falls quickly, then slower and slower. Which signs?',
        'f′ < 0 and f″ > 0',
        ['f′ < 0 and f″ < 0', 'f′ > 0 and f″ > 0'],
        'It falls, and the slope rises towards 0.',
      ),
    ],
    [
      'A sign table',
      `> f(x) = x³ − 6x² + 9x
> f′(x) = 3x² − 12x + 9 = 3(x − 1)(x − 3)
> x < 1: rising. Between 1 and 3: falling. x > 3: rising
> So a maximum at x = 1 with f(1) = 4, and a minimum at x = 3 with f(3) = 0
Between two critical points the sign cannot change, so one test value is enough.`,
      checkQuestion(
        'f′ changes from − to + at x = 3. What is there?',
        'A minimum',
        ['A maximum', 'An inflection point'],
        'First down, then up.',
      ),
      graphFigure({
        label: 'x cubed minus 6 x squared plus 9 x',
        x: [-0.3, 4.4],
        y: [-2, 6],
        curves: [[(x) => x ** 3 - 6 * x * x + 9 * x]],
        points: [
          [1, 4, 'max'],
          [3, 0, 'min'],
          [2, 2, 'inflection'],
        ],
      }),
    ],
    [
      'Inflection points',
      `Where f″ changes its sign, a cup becomes a cap. There the slope is largest or smallest.
> f″(x) = 6x − 12 = 0 at x = 2
> Left of 2: cap. Right of 2: cup
f″ = 0 alone is not enough: x⁴ has f″(0) = 0 but stays a cup.`,
      checkQuestion(
        'What happens at the inflection point of an S-shaped growth curve?',
        'Growth is fastest',
        ['Growth stops', 'The curve has its maximum'],
        'The slope is at its peak there.',
      ),
    ],
    [
      'Ends and gaps',
      `Look at what happens far out and near gaps.
- Horizontal asymptote: f approaches a number for x → ∞.
- Vertical asymptote: f explodes near a zero of the denominator.
> f(x) = (2x + 1)/(x − 3)
> Horizontal at y = 2, vertical at x = 3`,
      checkQuestion(
        'Where is the vertical asymptote of 1/(x + 5)?',
        'x = −5',
        ['x = 5', 'y = 0'],
        'The denominator is 0 there.',
      ),
    ],
    [
      'Largest and smallest on an interval',
      `On a closed interval [a, b] the largest value lies at a critical point or at an end. So compare all of them.
> f(x) = x³ − 6x² + 9x on [0, 5]
> f(0) = 0, f(1) = 4, f(3) = 0, f(5) = 20
> The largest value is at the end x = 5`,
      checkQuestion(
        'Why check the ends of the interval?',
        'The largest value may sit there with a slope that is not 0',
        ['The slope is always 0 there', 'They are always the minimum'],
        'The curve is simply cut off at the end.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(-3, 2),
        b = a + 2 * randInt(1, 3);
      return numberProblem(
        `f′(x) = (x − ${fmt(a)})(x − ${fmt(b)}). Where is the minimum of f?`.replace(/− −(\d)/g, '+ $1'),
        b,
        `f′ changes from − to + at the larger zero, x = ${fmt(b)}.`,
        [a, (a + b) / 2],
      );
    },
    () => {
      const a = randInt(1, 5);
      return numberProblem(
        `f(x) = x<sup>3</sup> − ${3 * a}x<sup>2</sup>. Where is the inflection point?`,
        a,
        `f″(x) = 6x − ${6 * a} = 0 gives x = ${a}.`,
        [2 * a, 3 * a, 0],
      );
    },
    () => {
      const a = randInt(2, 6),
        b = randInt(1, 5);
      return textProblem(
        `Which asymptotes has (${a}x + 1)/(x − ${b})?`,
        `y = ${a} and x = ${b}`,
        [`y = ${b} and x = ${a}`, `y = 0 and x = ${b}`, `y = ${a} and x = −${b}`],
        `Far out: ${a}x/x = ${a}. The denominator is 0 at ${b}.`,
      );
    },
    () => {
      const [s, a, w] = pick([
        ['f′ > 0, f″ > 0', 'rises faster and faster', ['rises but slows down', 'falls but slows down']],
        ['f′ > 0, f″ < 0', 'rises but slows down', ['rises faster and faster', 'falls faster and faster']],
        ['f′ < 0, f″ > 0', 'falls but slows down', ['falls faster and faster', 'rises but slows down']],
        ['f′ < 0, f″ < 0', 'falls faster and faster', ['falls but slows down', 'rises faster and faster']],
      ]);
      return textProblem(
        `${s.replace(/</g, '&lt;')}: what does the curve do?`,
        'It ' + a,
        w.map((x) => 'It ' + x),
        'The first sign gives the direction, the second tells how the slope changes.',
      );
    },
  ],
});
