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
    why: 'The limit asks which value f approaches when x gets close to 2 from both sides. The value at 2 itself is never used, so it may even be missing. Example: (x² − 4)/(x − 2) is not defined at 2, but it approaches 4.',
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
        'A limit describes where f is heading when x comes closer and closer to a. So only values near a count. The value at a may be missing or different, and the value at 0 has nothing to do with it.',
      ),
    ],
    [
      'One-sided limits',
      `Sometimes left and right disagree. A dose given at t = 2 makes the level jump: just before it is 1, just after it is 5. The left limit is 1, the right limit 5, and the two-sided limit does not exist.`,
      checkQuestion(
        'Left limit 3, right limit 3, f(a) = 7. What is the limit at a?',
        '3',
        ['7', 'It does not exist'],
        'From the left and from the right the function approaches 3, so the limit is 3. The value f(a) = 7 is a single point that sits apart from the curve. The limit would fail to exist only if left and right disagreed.',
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
        '0/0 does not tell you the answer: top and bottom both shrink, and it depends on which one shrinks faster. So simplify first, for example by factoring. (x² − 9)/(x − 3) gives 0/0 at 3, but its limit is 6.',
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
        'Plugging in gives 0/0, so take the derivatives of top and bottom. The top becomes 5·cos(5x), because the inside adds a factor 5. The bottom becomes 1. At x = 0 this is 5·1/1 = 5. Forgetting the inside would give 1.',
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
        'For huge x the + 1 and the − 3 hardly matter, so compare 4x with 2x: 4/2 = 2. Check with x = 1,000: 4,001/1,997 ≈ 2.004. The fraction does not grow forever, because the bottom grows too.',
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
        'A continuous function has no jumps. To get from −2 up to 4 it must pass every value between them, also 0. What happens exactly at x = 2 is open: f(2) = 1 is possible, but not certain.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 7);
      return numberProblem(
        `What is lim(x→${a}) (x<sup>2</sup> − ${a * a})/(x − ${a})?`,
        2 * a,
        `Plugging in gives 0/0, so simplify: x<sup>2</sup> − ${a * a} = (x − ${a})(x + ${a}). The factor x − ${a} cancels, and x + ${a} is left. At x = ${a} this is ${a} + ${a} = ${2 * a}.`,
        [0, a, a * a],
      );
    },
    () => {
      const k = randInt(2, 6),
        m = randInt(2, 5);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `What is lim(x→0) sin(${k}x)/(${m}x)?`,
        k / m,
        `Top and bottom both go to 0, so differentiate each of them: ${k}·cos(${k}x) and ${m}. At x = 0 the cosine is 1, so the limit is ${k}/${m} ${eq(k / m)}. The two factors in front of x decide the result, not the sine itself.`,
        [1, m / k, 0],
      );
    },
    () => {
      const a = randInt(2, 9),
        b = pick([1, 2, 4, 5]);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `What is lim(x→∞) (${a}x<sup>2</sup> + 3x)/(${b}x<sup>2</sup> + 1)?`,
        a / b,
        `For very large x the terms with x<sup>2</sup> win, so 3x and 1 hardly matter. What stays is ${a}x<sup>2</sup> over ${b === 1 ? '' : b}x<sup>2</sup>, and x<sup>2</sup> cancels: ${a}/${b} ${eq(a / b)}. Top and bottom grow equally fast, so the limit is not 0.`,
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
        `Continuous means that there is no jump at x = ${a}. From the left the function approaches ${k}·${a} + ${b} = ${k * a + b}. At x = ${a} and to the right it is c, so c must have the same value, ${k * a + b}.`,
        [b, k * a, a],
      );
    },
  ],
});
