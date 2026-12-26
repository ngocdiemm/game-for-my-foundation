defineLesson({
  id: 'optimise',
  label: 'Optimise',
  title: 'Tops and valleys',
  icon: '<path d="M4 20c6-20 12-12 16 0s10 14 16-8"/><circle cx="25" cy="25" r="2"/>',
  idea: 'At an <b>optimum</b> the slope is zero. The <b>second derivative</b> tells a valley from a top. Setting a derivative to zero gives exact solutions for simple models. For the rest, gradient descent walks there step by step.',
  medical:
    'A dose that is too low does not work and one that is too high harms. The best dose is a maximum of benefit minus harm.',
  formula: 'f′(x) = 0 and f″(x) > 0  →  local minimum',
  code: `from scipy.optimize import minimize_scalar
f = lambda x: x**3 - 3*x
minimize_scalar(f, bounds=(-2, 3), method="bounded").x   # about 1.0`,
  reading: READ_MML_CALCULUS,
  exercise: 'Show that the c which minimises Σ|xᵢ − c| is the median. Try it with 5 numbers first.',
  quiz: {
    question: 'Why is a convex loss pleasant to train?',
    options: [
      'Every local minimum is also the global minimum',
      'It has no minimum',
      'Its gradient is never zero',
    ],
    why: 'A convex loss is one single bowl. Wherever you start, going downhill leads to the lowest level, so no bad valley can trap you. The gradient is still zero at the bottom, and a convex loss can very well have a minimum.',
  },
  sections: [
    [
      'Where is the best point?',
      `Training a model means finding the input that makes a function as small as possible. At the bottom of a valley the curve is flat. So the first clue is:
= f′(x) = 0
Points where this holds are called <b>critical points</b>.`,
      checkQuestion(
        'What do you know about the slope at the bottom of a smooth valley?',
        'It is 0',
        ['It is as negative as possible', 'It is 1'],
        'Left of the bottom the curve goes down, right of it the curve goes up. At the lowest point it does neither, so the slope is 0. If the slope were negative there, you could walk a bit further and get even lower.',
      ),
    ],
    [
      'The second derivative',
      `f″(x) is the derivative of the derivative. It measures how the slope changes, which is the <b>curvature</b>.
- f″ > 0: the curve bends upwards like a cup.
- f″ < 0: it bends downwards like a cap.
At a critical point this decides what you have found:
- f′ = 0 and f″ > 0: local <b>minimum</b>
- f′ = 0 and f″ < 0: local <b>maximum</b>
- f″ = 0: the test gives no answer, look closer`,
      checkQuestion(
        'f′(3) = 0 and f″(3) = 2. What is at x = 3?',
        'A local minimum',
        ['A local maximum', 'You cannot tell'],
        'f′(3) = 0 says that the curve is flat at 3. f″(3) = 2 is positive, so it bends upwards like a cup. A flat point in a cup is its bottom. A maximum needs f″ < 0, and only f″ = 0 would leave the question open.',
      ),
    ],
    [
      'A full example',
      `> f(x) = x³ − 3x
> f′(x) = 3x² − 3 = 0, so x² = 1, so x = 1 or x = −1
> f″(x) = 6x
> At x = 1: f″ = 6 > 0, a minimum. At x = −1: f″ = −6 < 0, a maximum`,
      checkQuestion(
        'f(x) = x² − 6x. Where is the critical point?',
        'x = 3',
        ['x = 6', 'x = 0'],
        'Critical means that the slope is 0. The derivative is f′(x) = 2x − 6. Set it to 0: 2x = 6, so x = 3. At x = 6 and x = 0 the function itself is 0, but not its slope.',
      ),
    ],
    [
      'Local and global',
      `A <b>local</b> minimum is the lowest point nearby. The <b>global</b> minimum is the lowest of all. A <b>convex</b> function has f″ ≥ 0 everywhere, a single bowl, so every local minimum is also global. Linear and logistic regression have convex losses. Neural networks do not.`,
      checkQuestion(
        'Which loss is convex?',
        'Linear regression with squared error',
        ['A deep neural network', 'Any function with a minimum'],
        'The squared error of a linear model is one single bowl. A deep network has many valleys and saddles. And having a minimum is not enough: a curve with two valleys has minima too, but it is not convex.',
      ),
    ],
    [
      'Approximate with a simple curve',
      `Near a point a, any smooth function looks like a line, and even more like a parabola. This is the <b>Taylor expansion</b>:
= f(x) ≈ f(a) + f′(a)·(x − a) + ½·f″(a)·(x − a)²
> eˣ near 0: f(0) = 1, f′(0) = 1, f″(0) = 1
> So eˣ ≈ 1 + x + x²/2. For x = 0.1 this gives 1.105, and the true value is 1.10517
Gradient descent trusts the line. Newton's method trusts the parabola.`,
      checkQuestion(
        'Use eˣ ≈ 1 + x + x²/2. What is e^0.2, roughly?',
        '1.22',
        ['1.20', '1.24'],
        'Put x = 0.2 into each term: 1 + 0.2 + 0.04/2 = 1 + 0.2 + 0.02 = 1.22. Stopping after the line gives 1.20, and 1.24 forgets to divide the square by 2. The true value is about 1.2214.',
      ),
    ],
    [
      'The mean is an optimum',
      `Which single number c is closest to the data in squared distance?
> f(c) = Σ (xᵢ − c)²
> f′(c) = −2·Σ (xᵢ − c) = 0
> Σ xᵢ = n·c, so c = (1/n)·Σ xᵢ
It is the mean. Many formulas in statistics come from exactly this step: write a loss, differentiate, set it to zero.`,
      checkQuestion(
        'Which number has the smallest sum of squared distances to 1, 2 and 9?',
        '4',
        ['2', '5'],
        'The sum of squared distances is smallest at the mean: (1 + 2 + 9)/3 = 12/3 = 4. The 2 is the median, which is best for plain distances. The 5 is the middle between 1 and 9 and ignores the 2.',
      ),
    ],
  ],
  problems: [
    () => {
      const f = pick([
        [0, 4, 'a local minimum'],
        [0, -3, 'a local maximum'],
        [2, 5, 'not a critical point'],
        [-1, -2, 'not a critical point'],
      ]);
      return textProblem(
        `At some point f′ = ${fmt(f[0])} and f″ = ${fmt(f[1])}. What is this point?`,
        `It is ${f[2]}`,
        [
          'It is a local minimum',
          'It is a local maximum',
          'It is not a critical point',
          'It is always the global minimum',
        ],
        `${f[0] ? `A critical point needs the slope 0, but here f′ = ${fmt(f[0])}. So the function is still ${f[0] > 0 ? 'rising' : 'falling'} at this point. The value of f″ says what kind of point it is only when the slope is 0.` : `The slope is 0, so this is a critical point. f″ = ${fmt(f[1])} is ${f[1] > 0 ? 'positive, so the curve bends upwards like a cup and this is its bottom' : 'negative, so the curve bends downwards like a cap and this is its top'}. These two numbers only describe the area nearby, not the whole curve.`}`,
      );
    },
    () => {
      const a = randNonZero(-3, 4),
        b = randNonZero(-5, 5),
        x = randInt(-3, 3);
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return numberProblem(
        `f(x) = ${polyHtml([a, b, 0, 0])}. What is f″(${fmt(x)})?`,
        6 * a * x + 2 * b,
        `Differentiate once: f′ = ${polyHtml([3 * a, 2 * b, 0])}. Differentiate again: f″ = ${polyHtml([6 * a, 2 * b])}. Now put in ${fmt(x)}: ${fmt(6 * a)}·${br(x)} + ${br(2 * b)} = ${fmt(6 * a * x + 2 * b)}. Putting the number into f′ would stop one step too early.`,
        [3 * a * x * x + 2 * b * x, 6 * a * x],
      );
    },
    () => {
      const a = randInt(1, 4),
        h = randNonZero(-5, 5);
      return numberProblem(
        `f(x) = ${polyHtml([a, -2 * a * h, randInt(-5, 5)])}. Where is its minimum?`,
        h,
        `At the lowest point the slope is 0: f′(x) = ${polyHtml([2 * a, -2 * a * h])} = 0, so x = ${fmt(h)}. The second derivative ${2 * a} is above 0, so the curve bends upwards and this is a minimum. The last number of f only moves the curve up or down.`,
        [-h, 2 * h, -2 * a * h],
      );
    },
    () => {
      const x = pick([0.1, 0.2, 0.3]);
      return numberProblem(
        `Use eˣ ≈ 1 + x + x²/2. What is e<sup>${x}</sup> approximately?`,
        1 + x + (x * x) / 2,
        `Put ${x} into each term: 1 + ${x} + ${fmt(x * x, 3)}/2 = 1 + ${x} + ${fmt((x * x) / 2, 3)} = ${fmt(1 + x + (x * x) / 2, 3)}. The square must be divided by 2. The true value is about ${fmt(Math.exp(x), 4)}, so three terms are already very close.`,
        [1 + x, 1 + x + x * x, x + (x * x) / 2],
        3,
      );
    },
  ],
});
