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
    why: 'At x = 5 the new graph has the height f(5 − 3) = f(2). So every height appears 3 steps later, and the graph moves to the right. The minus sign misleads many people. To move it down, you would write f(x) − 3.',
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
      checkQuestion(
        'f(x) = 3x − 2. What is f(4)?',
        '10',
        ['12', '5'],
        'Replace x by 4 and multiply first: 3·4 = 12. Then subtract 2: 12 − 2 = 10. Stopping at 12 forgets the −2, and 5 comes from 3 + 4 − 2, which adds where 3x asks you to multiply.',
      ),
    ],
    [
      'The graph',
      `Put x on the horizontal axis and y on the vertical axis. For every x, draw a point at height f(x). All points together form the graph. If you can read a graph, you can read most figures in a research paper.`,
      checkQuestion(
        'On a graph, what is the height of the curve above x = 2?',
        'f(2)',
        ['2', 'f′(2)'],
        'Each point of the graph stands at the height that the function gives for its x. Above x = 2 that is f(2). The 2 itself is only the place on the horizontal axis, and f′(2) is the steepness, not the height.',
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
        'In y = m·x + b the slope is the number in front of x, here −2. When x grows by 1, y falls by 2. The minus sign belongs to the slope, because the line goes down. The 7 is the height at x = 0.',
      ),
    ],
    [
      'Powers and polynomials',
      `xⁿ means x multiplied by itself n times. x² = x·x is a parabola, a U shape. A polynomial adds several powers, like 2x³ − x + 4. Rules you need all the time:
= xᵃ · xᵇ = xᵃ⁺ᵇ     (xᵃ)ᵇ = xᵃᵇ     x⁻ⁿ = 1/xⁿ     x^(1/2) = √x     x⁰ = 1`,
      checkQuestion(
        'What is x³ · x²?',
        'x⁵',
        ['x⁶', '2x⁵'],
        'Write it out: (x·x·x) · (x·x) is 5 times the factor x. So the powers are added: 3 + 2 = 5. Multiplying them to get x⁶ would be right for (x³)². No 2 appears in front, because nothing is added.',
      ),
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
        'The square is smallest when it is 0, so when x + 3 = 0. That happens at x = −3, which is 3 to the left of the old lowest point. A shift upwards would need the + 3 outside the square.',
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
        'Start with the inner function: f(3) = 2·3 = 6. Then put 6 into g: 6 + 1 = 7. The 8 comes from the wrong order: g(3) = 4 and then 2·4 = 8. Stopping at 6 leaves out g.',
      ),
    ],
    [
      'The sum sign Σ',
      `Σ is only a short way to write a long addition.
= Σ xᵢ (i from 1 to 3) = x₁ + x₂ + x₃
> For x = (4, 1, 7): Σ xᵢ = 12, and Σ xᵢ² = 16 + 1 + 49 = 66
The mean of n numbers is (1/n)·Σ xᵢ.`,
      checkQuestion(
        'x = (2, 3, 5). What is Σ xᵢ?',
        '10',
        ['30', '38'],
        'Σ means that you add all entries: 2 + 3 + 5 = 10. Multiplying them gives 30, but Σ never multiplies. The 38 is the sum of the squares, 4 + 9 + 25.',
      ),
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
        `Put ${fmt(x)} in place of x and multiply first: ${fmt(a)}·(${fmt(x)}) = ${fmt(a * x)}. ${b ? `Then ${b < 0 ? 'subtract' : 'add'} ${Math.abs(b)}: ${fmt(a * x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(a * x + b)}. The ${fmt(a)} belongs only to x, not to the number behind it.` : 'There is no other number to add, so this is already the result.'}`,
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
        `The slope tells how much y changes for each step in x. y changes by ${fmt(m * (x + g) + b)} − (${fmt(m * x + b)}) = ${fmt(m * g)}, and x changes by ${x + g} − ${x} = ${g}. Divide: ${fmt(m * g)}/${g} = ${fmt(m)}. ${m < 0 ? 'The line falls, so the slope is negative.' : 'The line rises, so the slope is positive.'}`,
        [m * g, -m],
      );
    },
    () => {
      const v = [randInt(1, 6), randInt(1, 6), randInt(1, 6)];
      return numberProblem(
        `x = (${v.join(', ')}). What is Σ xᵢ²?`,
        v.reduce((s, a) => s + a * a, 0),
        `Square each number first, then add: ${v.map((a) => a * a).join(' + ')} = ${v.reduce((s, a) => s + a * a, 0)}. If you add first and square the total, you get ${v.reduce((s, a) => s + a, 0)}² = ${v.reduce((s, a) => s + a, 0) ** 2}, which is a different quantity.`,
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
        `Begin inside: f(${x}) = ${x} + ${a} = ${x + a}. Then put ${x + a} into g: ${b === 1 ? '' : `${b}·`}${x + a}² = ${b * (x + a) ** 2}. The whole result of f is squared, not only the x.`,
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
        `A square is never below 0, and it is 0 only when the bracket is 0, so at x = ${fmt(h)}. There y = ${fmt(k)}, and this is the lowest point. Careful with the sign: x ${h > 0 ? '−' : '+'} ${Math.abs(h)} is zero at ${fmt(h)}, not at ${fmt(-h)}.`,
      );
    },
  ],
});
