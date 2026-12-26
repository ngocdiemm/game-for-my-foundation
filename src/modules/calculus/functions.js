defineLesson({
  id: 'functions',
  label: 'Functions',
  title: 'Shape a function',
  icon: '<path d="M6 4v25h28M8 8c4 22 18 22 22 0"/>',
  idea: 'A <b>function</b> gives one output for every input. Its <b>parameters</b> (here a, h and k) control its shape. In machine learning the model is a function with many parameters, and training moves them until the curve fits the data. You just did this by hand.',
  medical: 'A dose-response curve is a function: the dose goes in, the expected effect comes out.',
  formula: 'y = a·f(x − h) + k',
  code: `import numpy as np
def f(x, a, h, k):
    return a * (x - h)**2 + k
x = np.linspace(-5, 5, 101)
y = f(x, a=0.5, h=1, k=-2)`,
  reading: READ_MIT_CALCULUS,
  exercise: 'Draw y = x², y = (x − 2)² and y = −x² + 3 on paper without a computer. Then check with Python.',
  quiz: {
    question: 'How does the graph of f(x − 3) differ from f(x)?',
    options: ['It is moved 3 to the right', 'It is moved 3 to the left', 'It is moved 3 down'],
    why: 'The new graph reaches the same height only when x is 3 larger.',
  },
  sections: [
    [
      'What is a function?',
      `A function is a machine. You put one number in, and exactly one number comes out. We write y = f(x) and say "f of x". The input is x, the output is y.
= f(x) = 2x + 1
> Example: f(3)
> Replace every x by 3: f(3) = 2·3 + 1 = 7
> Replace every x by −2: f(−2) = 2·(−2) + 1 = −3
The same input always gives the same output. Two different inputs may share an output: for f(x) = x², both 3 and −3 give 9.`,
      checkQuestion('f(x) = 3x − 2. What is f(4)?', '10', ['12', '5'], '3·4 − 2 = 10.'),
    ],
    [
      'The graph',
      `Put x on the horizontal axis and y on the vertical axis. For every x, draw a point at height f(x). All points together form the graph. If you can read a graph, you can read most figures in a research paper.`,
      checkQuestion(
        'On a graph, what is the height of the curve above x = 2?',
        'f(2)',
        ['2', 'f′(2)'],
        'The graph shows the output as height.',
      ),
    ],
    [
      'Straight lines',
      `= y = m·x + b
- <b>m</b> is the slope. If x grows by 1, y changes by m.
- <b>b</b> is the intercept. It is the height of the line at x = 0.
> Find the line through (1, 5) and (3, 11)
> m = change in y / change in x = (11 − 5) / (3 − 1) = 3
> Use the point (1, 5): 5 = 3·1 + b, so b = 2
> The line is y = 3x + 2`,
      checkQuestion(
        'What is the slope of y = −2x + 7?',
        '−2',
        ['7', '2'],
        'The slope is the number in front of x.',
      ),
    ],
    [
      'Powers and polynomials',
      `xⁿ means x multiplied by itself n times. x² = x·x is a parabola, a U shape. A polynomial adds several powers, like 2x³ − x + 4. Rules you need all the time:
= xᵃ · xᵇ = xᵃ⁺ᵇ     (xᵃ)ᵇ = xᵃᵇ     x⁻ⁿ = 1/xⁿ     x^(1/2) = √x     x⁰ = 1`,
      checkQuestion('What is x³ · x²?', 'x⁵', ['x⁶', '2x⁵'], 'Same base: add the powers.'),
    ],
    [
      'Move and stretch a graph',
      `= y = a·f(x − h) + k
- <b>k</b> moves the graph up.
- <b>h</b> moves it to the right. The minus sign surprises everyone: (x − 2) moves it 2 to the right.
- <b>a</b> stretches it vertically. A negative a flips it upside down.`,
      checkQuestion(
        'How does y = (x + 3)² differ from y = x²?',
        'It is moved 3 to the left',
        ['It is moved 3 to the right', 'It is moved 3 up'],
        'The bottom is where x + 3 = 0, so at x = −3.',
      ),
    ],
    [
      'Put functions inside functions',
      `g(f(x)) means: first apply f, then give the result to g. This is <b>composition</b>. A neural network is a long composition of simple functions, so this small idea carries the whole of deep learning.
> f(x) = x + 1 and g(x) = x²
> g(f(2)) = g(3) = 9, but f(g(2)) = f(4) = 5. The order matters.`,
      checkQuestion(
        'f(x) = 2x, g(x) = x + 1. What is g(f(3))?',
        '7',
        ['8', '6'],
        'First f(3) = 6, then g(6) = 7.',
      ),
    ],
    [
      'The sum sign Σ',
      `Σ is only a short way to write a long addition.
= Σ xᵢ (i from 1 to 3) = x₁ + x₂ + x₃
> For x = (4, 1, 7): Σ xᵢ = 12, and Σ xᵢ² = 16 + 1 + 49 = 66
The mean of n numbers is (1/n)·Σ xᵢ.`,
      checkQuestion('x = (2, 3, 5). What is Σ xᵢ?', '10', ['30', '38'], 'Σ means add: 2 + 3 + 5.'),
    ],
  ],
  problems: [
    () => {
      const a = randNonZero(-5, 5),
        b = randInt(-6, 6),
        x = randInt(-4, 4);
      return numberProblem(
        `f(x) = ${polyHtml([a, b])}. What is f(${fmt(x)})?`,
        a * x + b,
        `Replace x by ${fmt(x)}: ${fmt(a)}·(${fmt(x)}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(a * x + b)}.`,
        [a * x - b, a + x + b],
      );
    },
    () => {
      const m = randNonZero(-4, 5),
        b = randInt(-5, 5),
        x = randInt(0, 3),
        g = randInt(1, 4);
      return numberProblem(
        `A line goes through (${x}, ${fmt(m * x + b)}) and (${x + g}, ${fmt(m * (x + g) + b)}). What is its slope?`,
        m,
        `Slope = change in y / change in x = ${fmt(m * g)} / ${g} = ${fmt(m)}.`,
        [m * g, -m],
      );
    },
    () => {
      const v = [randInt(1, 6), randInt(1, 6), randInt(1, 6)];
      return numberProblem(
        `x = (${v.join(', ')}). What is Σ xᵢ²?`,
        v.reduce((s, a) => s + a * a, 0),
        `Square first, then add: ${v.map((a) => a * a).join(' + ')} = ${v.reduce((s, a) => s + a * a, 0)}.`,
        [v.reduce((s, a) => s + a, 0) ** 2, v.reduce((s, a) => s + a, 0)],
      );
    },
    () => {
      const a = randInt(1, 4),
        b = randInt(1, 4),
        x = randInt(1, 3);
      return numberProblem(
        `f(x) = x + ${a} and g(x) = ${b === 1 ? '' : b}x². What is g(f(${x}))?`,
        b * (x + a) ** 2,
        `First f(${x}) = ${x + a}. Then g(${x + a}) = ${b}·${(x + a) ** 2} = ${b * (x + a) ** 2}.`,
        [b * x * x + a, b * (x * x + a * a)],
      );
    },
    () => {
      const h = randNonZero(-4, 4),
        k = randNonZero(-4, 4);
      return textProblem(
        `y = (x ${h > 0 ? '−' : '+'} ${Math.abs(h)})² ${k < 0 ? '−' : '+'} ${Math.abs(k)}. Where is the lowest point of this parabola?`,
        `(${fmt(h)}, ${fmt(k)})`,
        [`(${fmt(-h)}, ${fmt(k)})`, `(${fmt(h)}, ${fmt(-k)})`, `(${fmt(-h)}, ${fmt(-k)})`],
        `The square is smallest (zero) when x = ${fmt(h)}. Then y = ${fmt(k)}.`,
      );
    },
  ],
});
