defineLesson({
  id: 'optimise',
  label: 'Optimise',
  title: 'Tops and valleys',
  icon: '<path d="M4 20c6-20 12-12 16 0s10 14 16-8"/><circle cx="25" cy="25" r="2"/>',
  goal: 'Find every flat point on 3 curves and classify it. At most 1 mistake earns full stars.',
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
    why: 'You cannot get stuck in a bad valley, because there is only one valley.',
  },
  sections: [
    [
      'Where is the best point?',
      `Training a model means finding the input that makes a function as small as possible. At the bottom of a valley the curve is flat. So the first clue is:
= f′(x) = 0
Points where this holds are called <b>critical points</b>.`,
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
    ],
    [
      'A full example',
      `> f(x) = x³ − 3x
> f′(x) = 3x² − 3 = 0, so x² = 1, so x = 1 or x = −1
> f″(x) = 6x
> At x = 1: f″ = 6 > 0, a minimum. At x = −1: f″ = −6 < 0, a maximum`,
    ],
    [
      'Local and global',
      `A <b>local</b> minimum is the lowest point nearby. The <b>global</b> minimum is the lowest of all. A <b>convex</b> function has f″ ≥ 0 everywhere, a single bowl, so every local minimum is also global. Linear and logistic regression have convex losses. Neural networks do not.`,
    ],
    [
      'Approximate with a simple curve',
      `Near a point a, any smooth function looks like a line, and even more like a parabola. This is the <b>Taylor expansion</b>:
= f(x) ≈ f(a) + f′(a)·(x − a) + ½·f″(a)·(x − a)²
> eˣ near 0: f(0) = 1, f′(0) = 1, f″(0) = 1
> So eˣ ≈ 1 + x + x²/2. For x = 0.1 this gives 1.105, and the true value is 1.10517
Gradient descent trusts the line. Newton's method trusts the parabola.`,
    ],
    [
      'The mean is an optimum',
      `Which single number c is closest to the data in squared distance?
> f(c) = Σ (xᵢ − c)²
> f′(c) = −2·Σ (xᵢ − c) = 0
> Σ xᵢ = n·c, so c = (1/n)·Σ xᵢ
It is the mean. Many formulas in statistics come from exactly this step: write a loss, differentiate, set it to zero.`,
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 4),
        h = randNonZero(-5, 5);
      return numberProblem(
        `f(x) = ${polyHtml([a, -2 * a * h, randInt(-5, 5)])}. Where is its minimum?`,
        h,
        `f′(x) = ${polyHtml([2 * a, -2 * a * h])} = 0 gives x = ${fmt(h)}. f″ = ${2 * a} > 0, so it is a minimum.`,
        [-h, 2 * h, -2 * a * h],
      );
    },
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
        f[0]
          ? 'The slope is not zero, so the function is still moving.'
          : `The slope is zero, and f″ ${f[1] > 0 ? '> 0 means a cup: minimum' : '< 0 means a cap: maximum'}.`,
      );
    },
    () => {
      const a = randNonZero(-3, 4),
        b = randNonZero(-5, 5),
        x = randInt(-3, 3);
      return numberProblem(
        `f(x) = ${polyHtml([a, b, 0, 0])}. What is f″(${fmt(x)})?`,
        6 * a * x + 2 * b,
        `f′ = ${polyHtml([3 * a, 2 * b, 0])}. f″ = ${polyHtml([6 * a, 2 * b])}. At ${fmt(x)} this is ${fmt(6 * a * x + 2 * b)}.`,
        [3 * a * x * x + 2 * b * x, 6 * a * x],
      );
    },
    () => {
      const x = pick([0.1, 0.2, 0.3]);
      return numberProblem(
        `Use eˣ ≈ 1 + x + x²/2. What is e<sup>${x}</sup> approximately?`,
        1 + x + (x * x) / 2,
        `1 + ${x} + ${fmt(x * x, 3)}/2 = ${fmt(1 + x + (x * x) / 2, 3)}. The exact value is ${fmt(Math.exp(x), 4)}.`,
        [1 + x, 1 + x + x * x, x + (x * x) / 2],
        3,
      );
    },
  ],
  run(c) {
    const mk = () => {
        const a = randInt(-3, -1),
          b = randInt(1, 3),
          s = pick([-1, 1]) * 0.12 * (27 / (b - a) ** 2);
        return {
          f: (x) => s * (x ** 3 / 3 - ((a + b) * x * x) / 2 + a * b * x) * 2.2,
          d: (x) => s * (x - a) * (x - b) * 2.2,
          e: (x) => s * (2 * x - a - b) * 2.2,
          z: [a, b],
        };
      },
      Q = [
        {
          f: (x) => 0.5 * (x - 1) ** 2 - 3,
          d: (x) => x - 1,
          e: () => 1,
          z: [1],
        },
        mk(),
        mk(),
      ];
    let k = 0,
      x = -3.5,
      miss = 0,
      fd = [],
      lk = 0;
    const p = createPlane(c, 5, 'The yellow line is the tangent at your point.'),
      s1 = c.stat('Curve'),
      s2 = c.stat('Slope f′(x)'),
      s3 = c.stat('Curvature f″(x)'),
      s4 = c.stat('Found');
    const set = c.slider(
      'Position x',
      -4,
      4,
      0.1,
      x,
      (v) => {
        x = v;
        dr();
      },
      (v) => fmt(v),
    );
    const dr = () => {
      const q = Q[k],
        m = q.d(x);
      p.draw(
        p.curve(q.f, 'var(--pink)') +
          p.curve((u) => q.f(x) + m * (u - x), 'var(--peach)', x - 1.6, x + 1.6) +
          fd
            .map(
              (z) =>
                `<path d="M${p.sx(z)} ${p.sy(q.f(z)) - 12}l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="var(--butter)" stroke="var(--ink)"/>`,
            )
            .join('') +
          dot(p.sx(x), p.sy(q.f(x)), 8, 'var(--blue)', '#fff', 3),
      );
      s1(k + 1 + '/3');
      s2(fmt(m));
      s3(fmt(q.e(x)));
      s4(fd.length + '/' + q.z.length);
    };
    const cls = (t) => {
      if (lk) return;
      const q = Q[k],
        z = q.z.find((v) => Math.abs(v - x) < 0.16);
      if (z == null) {
        miss++;
        return c.no(`The slope here is ${fmt(q.d(x))}, not 0. Move until the tangent is flat.`, 'think');
      }
      if (fd.includes(z)) return c.say('You already found this one. There is another flat point.', 'think');
      if ((q.e(z) > 0 ? 'min' : 'max') !== t) {
        miss++;
        return c.no('Check the curvature. Positive means a cup, negative means a cap.', 'think');
      }
      fd.push(z);
      playSound('good');
      dr();
      if (fd.length < q.z.length) return c.say('Correct. This curve has another flat point.');
      if (k === 2) return c.win(miss <= 1 ? 2 : 1, 'All flat points found and classified.');
      lk = 1;
      c.say('Curve complete.');
      c.after(1000, () => {
        k++;
        fd = [];
        lk = 0;
        x = -3.5;
        set(-3.5);
        c.say('A new curve. This one has two flat points.');
      });
    };
    c.btn('This is a minimum', () => cls('min'), 1);
    c.btn('This is a maximum', () => cls('max'), 1);
    c.say('Slide the point along the curve. Stop where the tangent is flat, then decide what you found.');
    dr();
  },
});
