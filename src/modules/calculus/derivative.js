defineLesson({
  id: 'derivative',
  label: 'Slope',
  title: 'Zoom in on the slope',
  icon: '<path d="M5 28c12 0 18-8 24-24M8 26 34 10"/>',
  goal: 'Shrink h, watch the secant become the tangent, and name the exact slope 3 times. At most 1 mistake earns full stars.',
  idea: 'The <b>derivative</b> is the limit of secant slopes as the two points move together. It is the best straight-line description of the curve at one point. All of deep learning rests on this number: it says in which direction to change a weight.',
  medical:
    'A glucose monitor reports the value and its trend arrow. The arrow is a derivative, and it can matter more than the value.',
  formula: 'f′(x) = lim(h→0) ( f(x + h) − f(x) ) / h',
  code: `def slope(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)   # central difference

slope(lambda x: x**2, 3)     # 6.0`,
  reading: READ_MIT_CALCULUS,
  exercise:
    'Compute the secant slope of x³ at x = 2 for h = 1, 0.1, 0.01, ... 1e-15 in Python. Why does it get worse at the end?',
  quiz: {
    question: 'The secant slopes of f at x = 1 are 3.5, 3.05, 3.005 as h shrinks. What is f′(1)?',
    options: ['3', '3.5', '0'],
    why: 'The values approach 3. The derivative is the limit, not one of the steps.',
  },
  sections: [
    [
      'How steep is a curve?',
      `A line has one slope. A curve has a different slope at every point. The <b>derivative</b> f′(x) is the slope of the curve at the point x. It tells you how fast the output changes when you change the input a little.`,
    ],
    [
      'Limits: getting closer and closer',
      `A limit asks: which value does an expression approach, even if you cannot plug the number in?
= lim(x→2) (x² − 4) / (x − 2)
> At x = 2 this is 0/0, which has no meaning
> Close to 2: x = 2.1 gives 4.1, x = 2.01 gives 4.01, x = 2.001 gives 4.001
> Algebra agrees: x² − 4 = (x − 2)(x + 2), so the fraction equals x + 2, which approaches 4
A function is <b>continuous</b> if its limit at each point equals its value there. In simple words: no jumps and no holes.`,
    ],
    [
      'From secant to tangent',
      `Take two points on the curve, at x and at x + h. The line through them is a <b>secant</b>. Its slope is rise over run:
= ( f(x + h) − f(x) ) / h
Now let h shrink towards 0. The secant turns into the <b>tangent</b>, and its slope becomes the derivative:
= f′(x) = lim(h→0) ( f(x + h) − f(x) ) / h`,
    ],
    [
      'Do it once by hand',
      `> f(x) = x²
> f(x + h) = (x + h)² = x² + 2xh + h²
> Subtract f(x): 2xh + h²
> Divide by h: 2x + h
> Let h → 0: f′(x) = 2x
So at x = 3 the parabola has slope 6. At x = 0 it is flat.`,
    ],
    [
      'How to read a derivative',
      `- f′(x) > 0: the function is rising there.
- f′(x) < 0: it is falling.
- f′(x) = 0: it is flat, maybe at a top or at a bottom.
Units help. If f is distance in km and x is time in hours, f′ is speed in km per hour. If f is the drug level in mg/L, f′ is mg/L per hour.
We also write dy/dx or df/dx. It reads: "a tiny change in y divided by the tiny change in x that caused it".`,
    ],
    [
      'Where no derivative exists',
      `At a sharp corner the left slope and the right slope differ. |x| has a corner at 0. ReLU, the most common activation function in deep learning, also has one. In practice software just picks a value there, usually 0.`,
    ],
  ],
  problems: [
    () => {
      const x = randNonZero(-5, 6);
      return numberProblem(
        `f(x) = x², so f′(x) = 2x. What is the slope at x = ${fmt(x)}?`,
        2 * x,
        `f′(${fmt(x)}) = 2·(${fmt(x)}) = ${fmt(2 * x)}.`,
        [x * x, x],
      );
    },
    () => {
      const a = randInt(2, 7);
      return numberProblem(
        `What is lim(x→${a}) (x² − ${a * a}) / (x − ${a})?`,
        2 * a,
        `x² − ${a * a} = (x − ${a})(x + ${a}). The fraction is x + ${a}, which approaches ${2 * a}.`,
        [0, a, a * a],
      );
    },
    () => {
      const x = randInt(1, 4),
        h = pick([1, 0.5, 0.1]);
      return numberProblem(
        `f(x) = x². What is the slope of the secant between x = ${x} and x = ${fmt(x + h)}?`,
        2 * x + h,
        `(${fmt((x + h) ** 2)} − ${x * x}) / ${h} = ${fmt(2 * x + h)}. The exact derivative is ${2 * x}, and a smaller h gets closer to it.`,
        [2 * x, (x + h) ** 2 - x * x === 2 * x + h ? x : (x + h) ** 2 - x * x],
      );
    },
    () => {
      const s = pick([
        [3, 'rising'],
        [-2, 'falling'],
        [0, 'flat for a moment'],
      ]);
      return textProblem(
        `f′(5) = ${fmt(s[0])}. What does the function do at x = 5?`,
        `It is ${s[1]}`,
        ['It is rising', 'It is falling', 'It is flat for a moment', 'It equals zero'],
        `The sign of the derivative gives the direction. It says nothing about the height f(5).`,
      );
    },
  ],
  run(c) {
    const Q = shuffle([
      [(x) => (x * x) / 2, (x) => x, 'f(x) = x²/2', pick([1, 2, 3])],
      [(x) => x * x - 3, (x) => 2 * x, 'f(x) = x² − 3', pick([-1, 1])],
      [(x) => x ** 3 / 4, (x) => 0.75 * x * x, 'f(x) = x³/4', 2],
      [(x) => 4 - (x * x) / 2, (x) => -x, 'f(x) = 4 − x²/2', pick([1, 2])],
    ]).slice(0, 3);
    let k = 0,
      h = 1.5,
      miss = 0,
      lk = 0;
    const p = createPlane(c, 5, 'Yellow line: secant through two points. The slope is rise divided by run.'),
      s1 = c.stat('Round'),
      s2 = c.stat('h'),
      s3 = c.stat('Secant slope');
    const set = c.slider(
      'Distance h',
      0.01,
      1.5,
      0.01,
      h,
      (v) => {
        h = v;
        dr();
      },
      (v) => fmt(v),
    );
    const dr = () => {
      const [f, d, t, x] = Q[k],
        m = (f(x + h) - f(x)) / h;
      p.draw(
        p.curve(f, 'var(--pink)') +
          p.curve((u) => f(x) + m * (u - x), 'var(--peach)') +
          dot(p.sx(x), p.sy(f(x)), 7, 'var(--ink)') +
          dot(p.sx(x + h), p.sy(f(x + h)), 6, 'var(--blue)') +
          `<text x="20" y="28">${t}, point x = ${fmt(x)}</text>`,
      );
      s1(k + 1 + '/3');
      s2(fmt(h));
      s3(fmt(m, 3));
      const v = d(x),
        o = [...new Set([v, -v, v + 1, v + 0.5, f(x)].map((a) => fmt(a)))].slice(0, 4);
      c.ask(
        `What is the exact derivative at x = ${fmt(x)}?`,
        shuffle(o).map((a) => [a, a]),
        (a) => {
          if (lk) return;
          if (h > 0.1)
            return c.say('Shrink h to 0.1 or less first, and watch where the slope is heading.', 'think');
          if (a !== fmt(v)) {
            miss++;
            return c.no(
              'Look at the secant slope while h goes to 0. Which round number does it approach?',
              'think',
            );
          }
          if (k === 2)
            return c.win(
              miss <= 1 ? 2 : 1,
              'Three limits found by eye. The rules in the next lesson make this quick.',
            );
          lk = 1;
          playSound('good');
          c.say('Exactly. The tangent has slope ' + fmt(v) + '.');
          c.after(1100, () => {
            k++;
            lk = 0;
            h = 1.5;
            set(1.5);
          });
        },
      );
    };
    c.say('Two points define a line. Move the blue point towards the dark one by shrinking h.');
    dr();
  },
});
