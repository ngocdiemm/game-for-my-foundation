defineLesson({
  id: 'limits',
  label: 'Limits',
  title: 'Getting as close as you like',
  icon: '<path d="M4 30c10 0 14-16 14-22M36 30c-10 0-14-16-14-22" /><path d="M20 4v28" stroke-dasharray="3 3"/>',
  idea: 'A <b>limit</b> is the value a function approaches, whether or not it gets there. A function is <b>continuous</b> where the limit and the value agree.',
  medical:
    'With a constant infusion the drug level approaches a steady state. It never quite arrives, but after 5 half-lives it is within about 3%.',
  formula: 'lim(x→a) f(x) = L',
  code: `from sympy import symbols, limit, sin, oo
x = symbols('x')
print(limit(sin(x) / x, x, 0))                 # 1
print(limit((3*x**2 + 1) / (x**2 - 5), x, oo)) # 3`,
  reading: READ_MIT_CALCULUS,
  exercise: 'Find lim(x→0) (√(x + 4) − 2)/x with algebra and check it with small numbers.',
  quiz: {
    question: 'f(2) is not defined. Can f still have a limit at 2?',
    options: ['Yes, the limit only looks at nearby points', 'No, never', 'Only if f is a polynomial'],
    why: 'The value at the point itself plays no role for the limit.',
  },
  sections: [
    [
      'Approach, not arrive',
      `Look at values close to a, from both sides. If f gets as close as you like to one number L, then L is the limit.
> f(x) = (x² − 1)/(x − 1) near x = 1
> f(0.99) = 1.99 and f(1.01) = 2.01
> The limit is 2, although f(1) is 0/0`,
      checkQuestion(
        'What decides the limit at x = a?',
        'Values near a',
        ['The value at a', 'The value at 0'],
        'You approach the point but never look at it.',
      ),
    ],
    [
      'One-sided limits',
      `Sometimes left and right disagree. A dose given at t = 2 makes the level jump: just before it is 1, just after it is 5. The left limit is 1, the right limit 5, and the two-sided limit does not exist.`,
      checkQuestion(
        'Left limit 3, right limit 3, f(a) = 7. What is the limit at a?',
        '3',
        ['7', 'It does not exist'],
        'Both sides agree. The value 7 does not matter.',
      ),
    ],
    [
      'How to calculate',
      `- First plug in. If you get a number, you are done.
- 0/0: factor and cancel, or use a rule.
- A number divided by 0: the function grows without bound.
> lim(x→3) (x² − 9)/(x − 3) = lim (x + 3) = 6
Limits of sums and products can be taken part by part.`,
      checkQuestion(
        'Plugging in gives 0/0. What does that mean?',
        'You must simplify first',
        ['The limit is 0', 'There is no limit'],
        '0/0 is undecided. Any answer is still possible.',
      ),
    ],
    [
      'L’Hôpital: compare speeds',
      `If you get 0/0 or ∞/∞, replace top and bottom by their derivatives:
= lim f/g = lim f′/g′
> lim(x→0) sin(x)/x = lim cos(x)/1 = 1
> lim(x→0) (eˣ − 1)/x = lim eˣ/1 = 1
It is not the quotient rule: top and bottom are differentiated separately.`,
      checkQuestion(
        'What is lim(x→0) sin(5x)/x?',
        '5',
        ['1', '0'],
        'Derivatives: 5·cos(5x)/1, which is 5 at 0.',
      ),
    ],
    [
      'Limits at infinity',
      `For very large x only the fastest term counts.
> (3x² + x)/(x² − 5) → 3
> (x + 1)/x² → 0
The order of growth is: ln x, then powers of x, then eˣ. So x¹⁰⁰/eˣ still goes to 0. This is the same thinking as Big-O in algorithms.`,
      checkQuestion(
        'What is lim(x→∞) (4x + 1)/(2x − 3)?',
        '2',
        ['4', '∞'],
        'Compare the leading terms: 4x/2x.',
      ),
      graphFigure({
        label: 'A curve approaching the value 3',
        x: [0, 10],
        y: [0, 4],
        curves: [[(x) => 3, 'var(--blue-mid)', '8 7'], [(x) => 3 * (1 - Math.exp(-0.5 * x))]],
      }),
    ],
    [
      'Continuity',
      `f is continuous at a if the limit equals f(a). You can draw it without lifting the pencil. Two useful facts for a continuous function on an interval [a, b]:
- It takes every value between f(a) and f(b). So a change of sign means there is a zero.
- It has a largest and a smallest value.`,
      checkQuestion(
        'f is continuous, f(1) = −2 and f(3) = 4. What is certain?',
        'f has a zero between 1 and 3',
        ['f(2) = 1', 'f has no zero'],
        'It must cross 0 on the way from −2 to 4.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 7);
      return numberProblem(
        `What is lim(x→${a}) (x<sup>2</sup> − ${a * a})/(x − ${a})?`,
        2 * a,
        `Factor: the fraction equals x + ${a}, which goes to ${2 * a}.`,
        [0, a, a * a],
      );
    },
    () => {
      const k = randInt(2, 6),
        m = randInt(2, 5);
      return numberProblem(
        `What is lim(x→0) sin(${k}x)/(${m}x)?`,
        k / m,
        `L'Hôpital: ${k}·cos(${k}x)/${m} goes to ${k}/${m}.`,
        [1, m / k, 0],
      );
    },
    () => {
      const a = randInt(2, 9),
        b = pick([1, 2, 4, 5]);
      return numberProblem(
        `What is lim(x→∞) (${a}x<sup>2</sup> + 3x)/(${b}x<sup>2</sup> + 1)?`,
        a / b,
        `Only the highest powers count: ${a}/${b}.`,
        [a + 3, 0, 3],
      );
    },
    () => {
      const a = randInt(1, 4),
        b = randInt(1, 5),
        k = randInt(2, 3);
      return numberProblem(
        `f(x) = ${k}x + ${b} for x < ${a}, and f(x) = c for x ≥ ${a}. Which c makes f continuous?`,
        k * a + b,
        `The left limit is ${k}·${a} + ${b} = ${k * a + b}.`,
        [b, k * a, a],
      );
    },
  ],
});
