defineLesson({
  id: 'derivative',
  label: 'Slope',
  title: 'Zoom in on the slope',
  icon: '<path d="M5 28c12 0 18-8 24-24M8 26 34 10"/>',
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
    why: 'The slopes 3.5, 3.05, 3.005 come closer and closer to 3 as the two points move together. The derivative is this limit. The 3.5 is only the slope for one rather large step, and only h shrinks to 0, not the slope.',
  },
  sections: [
    [
      'How steep is a curve?',
      `A line has one slope. A curve has a different slope at every point. The <b>derivative</b> f′(x) is the slope of the curve at the point x. It tells you how fast the output changes when you change the input a little.`,
      checkQuestion(
        'What does f′(2) tell you?',
        'The slope of the curve at x = 2',
        ['The height of the curve at x = 2', 'The area up to x = 2'],
        'The small mark in f′ stands for the derivative, and this is the steepness of the curve at one point. The height at x = 2 is f(2), without the mark. The area under a curve belongs to integrals.',
      ),
    ],
    [
      'Limits: getting closer and closer',
      `A limit asks: which value does an expression approach, even if you cannot plug the number in?
= lim(x→2) (x² − 4) / (x − 2)
> At x = 2 this is 0/0, which has no meaning
> Close to 2: x = 2.1 gives 4.1, x = 2.01 gives 4.01, x = 2.001 gives 4.001
> Algebra agrees: x² − 4 = (x − 2)(x + 2), so the fraction equals x + 2, which approaches 4
A function is <b>continuous</b> if its limit at each point equals its value there. In simple words: no jumps and no holes.`,
      checkQuestion(
        'What does (x² − 9)/(x − 3) approach as x → 3?',
        '6',
        ['0', 'It has no limit'],
        'Factor the top: x² − 9 = (x − 3)(x + 3). The factor x − 3 cancels, so x + 3 is left, and close to 3 this is close to 6. The 0/0 at x = 3 itself does not mean that the limit is 0 or missing.',
      ),
    ],
    [
      'From secant to tangent',
      `Take two points on the curve, at x and at x + h. The line through them is a <b>secant</b>. Its slope is rise over run:
= ( f(x + h) − f(x) ) / h
Now let h shrink towards 0. The secant turns into the <b>tangent</b>, and its slope becomes the derivative:
= f′(x) = lim(h→0) ( f(x + h) − f(x) ) / h`,
      checkQuestion(
        'What does the secant become when h → 0?',
        'The tangent',
        ['The x axis', 'A parabola'],
        'The secant goes through two points of the curve. When h shrinks, the second point slides towards the first. In the end the line touches the curve at this one point and has the same steepness there. That line is the tangent.',
      ),
    ],
    [
      'Do it once by hand',
      `> f(x) = x²
> f(x + h) = (x + h)² = x² + 2xh + h²
> Subtract f(x): 2xh + h²
> Divide by h: 2x + h
> Let h → 0: f′(x) = 2x
So at x = 3 the parabola has slope 6. At x = 0 it is flat.`,
      checkQuestion(
        'f(x) = x². What is the slope at x = 5?',
        '10',
        ['25', '5'],
        'The derivative of x² is 2x. At x = 5 this gives 2·5 = 10. The 25 is the height f(5) = 5², not the slope. The 5 is only the place where you look.',
      ),
    ],
    [
      'How to read a derivative',
      `- f′(x) > 0: the function is rising there.
- f′(x) < 0: it is falling.
- f′(x) = 0: it is flat, maybe at a top or at a bottom.
Units help. If f is distance in km and x is time in hours, f′ is speed in km per hour. If f is the drug level in mg/L, f′ is mg/L per hour.
We also write dy/dx or df/dx. It reads: "a tiny change in y divided by the tiny change in x that caused it".`,
      checkQuestion(
        'C(t) is the drug level in mg/L and C′(3) = −2. What does it mean?',
        'At hour 3 the level falls by 2 mg/L per hour',
        ['The level at hour 3 is −2', 'The level fell by 2 in total'],
        'The unit of a derivative is output per input, here mg/L per hour. The minus sign says that the level is falling at that moment. The level itself is C(3), and a drug level cannot be negative.',
      ),
    ],
    [
      'Where no derivative exists',
      `At a sharp corner the left slope and the right slope differ. |x| has a corner at 0. ReLU, the most common activation function in deep learning, also has one. In practice software just picks a value there, usually 0.`,
      checkQuestion(
        'Why has |x| no derivative at 0?',
        'The left slope is −1 and the right slope is 1',
        ['It is not defined at 0', 'It has a jump at 0'],
        'Left of 0 the graph falls with slope −1, right of 0 it rises with slope 1. At the corner these two do not agree, so no single tangent fits. The function itself is fine there: |0| = 0, without any jump.',
      ),
    ],
  ],
  problems: [
    () => {
      const x = randNonZero(-5, 6);
      return numberProblem(
        `f(x) = x², so f′(x) = 2x. What is the slope at x = ${fmt(x)}?`,
        2 * x,
        `Put ${fmt(x)} into 2x: 2·(${fmt(x)}) = ${fmt(2 * x)}. ${x < 0 ? 'Left of 0 the parabola falls, so the slope is negative.' : 'Right of 0 the parabola rises, so the slope is positive.'} Do not mix this up with the height f(${fmt(x)}), which is the square.`,
        [x * x, x],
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
        `The sign of f′ gives the direction. ${s[0] > 0 ? 'Here it is positive, so the curve goes up at this point.' : s[0] < 0 ? 'Here it is negative, so the curve goes down at this point.' : 'Here it is 0, so the curve goes neither up nor down at this point.'} It says nothing about the height, so you cannot know whether f(5) is zero.`,
      );
    },
    () => {
      const x = randInt(1, 4),
        h = pick([1, 0.5, 0.1]);
      return numberProblem(
        `f(x) = x². What is the slope of the secant between x = ${x} and x = ${fmt(x + h)}?`,
        2 * x + h,
        `The slope is the change in height divided by the change in x: (${fmt((x + h) ** 2)} − ${x * x})/${h} = ${fmt(2 * x + h)}. The exact slope at x = ${x} is 2·${x} = ${2 * x}. A smaller step brings the secant closer to it.`,
        [2 * x, (x + h) ** 2 - x * x === 2 * x + h ? x : (x + h) ** 2 - x * x],
      );
    },
    () => {
      const a = randInt(2, 7);
      return numberProblem(
        `What is lim(x→${a}) (x² − ${a * a}) / (x − ${a})?`,
        2 * a,
        `At x = ${a} top and bottom are both 0, so simplify first. The top is (x − ${a})(x + ${a}), and x − ${a} cancels. What remains, x + ${a}, comes close to ${2 * a} when x comes close to ${a}.`,
        [0, a, a * a],
      );
    },
  ],
});
