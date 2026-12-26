defineLesson({
  id: 'rules',
  label: 'Rules',
  title: 'Match the derivative',
  icon: '<path d="M6 28C10 4 16 4 20 17s10 13 14-11M6 17h28"/>',
  idea: 'The derivative of a function is again a function. Where f rises, f′ is positive. Where f is flat, f′ crosses zero. The <b>power, sum, product and quotient rules</b> give the formula without limits.',
  medical:
    'If f is the number of infections, f′ is new infections per day. The peak of the daily curve is where the total grows fastest.',
  formula: '(xⁿ)′ = n·xⁿ⁻¹     (f·g)′ = f′g + f·g′     (f/g)′ = (f′g − f·g′)/g²',
  code: `import sympy as sp
x = sp.symbols("x")
sp.diff(x**2 * sp.exp(x), x)   # x**2*exp(x) + 2*x*exp(x)`,
  reading: READ_MIT_CALCULUS,
  exercise: 'Differentiate 10 functions by hand and check each one with SymPy.',
  quiz: {
    question: 'f has a maximum at x = 2. What does the graph of f′ do there?',
    options: [
      'It crosses zero from positive to negative',
      'It has a maximum too',
      'It crosses zero from negative to positive',
    ],
    why: 'Before the maximum f rises, so f′ is positive. At the top it is flat, so f′ = 0. After it f falls, so f′ is negative. That is why f′ crosses zero from plus to minus. From minus to plus belongs to a minimum.',
  },
  sections: [
    [
      'Why rules?',
      `You will not compute limits by hand every time. A few rules cover almost every function in machine learning. Learn them like multiplication tables.`,
      checkQuestion(
        'Why learn rules instead of limits?',
        'They give the same result with much less work',
        ['Limits are wrong for polynomials', 'Rules work without a function'],
        'Each rule was proved once with a limit, so it gives exactly the same result. After that you can use it in seconds instead of doing the long calculation again. Limits are not wrong for polynomials, only slow.',
      ),
    ],
    [
      'The power rule',
      `= ( xⁿ )′ = n · xⁿ⁻¹
Bring the power down as a factor, then lower the power by one.
> (x³)′ = 3x²
> (x)′ = 1
> (5)′ = 0, a constant never changes
> (1/x)′ = (x⁻¹)′ = −x⁻² = −1/x²
> (√x)′ = (x^½)′ = ½·x^(−½) = 1 / (2√x)`,
      checkQuestion(
        'What is (x⁴)′?',
        '4x³',
        ['x³', '4x⁴'],
        'Bring the power 4 to the front as a factor, then lower the power by one: 4·x³. Writing 4x⁴ forgets to lower the power, and x³ alone forgets the factor 4.',
      ),
    ],
    [
      'Constants and sums',
      `= ( c·f )′ = c·f′     ( f + g )′ = f′ + g′
> (4x³ − 5x + 7)′ = 4·3x² − 5 + 0 = 12x² − 5`,
      checkQuestion(
        'What is (6x² + 3x − 1)′?',
        '12x + 3',
        ['12x + 2', '6x + 3'],
        'Take each term alone: 6x² gives 2·6x = 12x, 3x gives 3, and the constant −1 gives 0, because it never changes. So the sum is 12x + 3. The result 12x + 2 comes from keeping the −1.',
      ),
    ],
    [
      'The product rule',
      `= ( f·g )′ = f′·g + f·g′
Each factor takes a turn at changing while the other one waits. Note that (f·g)′ is not f′·g′.
> (x²·eˣ)′ = 2x·eˣ + x²·eˣ`,
      checkQuestion(
        'What is (x·eˣ)′?',
        'eˣ + x·eˣ',
        ['eˣ', 'x·eˣ'],
        'There are two factors, so each has one turn. x changes and eˣ waits: 1·eˣ. Then eˣ changes and x waits: x·eˣ. Add both. Multiplying the two derivatives gives only eˣ, and that is a common mistake.',
      ),
    ],
    [
      'The quotient rule',
      `= ( f / g )′ = ( f′·g − f·g′ ) / g²
> (x / (x + 1))′ = (1·(x + 1) − x·1) / (x + 1)² = 1 / (x + 1)²`,
      checkQuestion(
        'What does the quotient rule put below the line?',
        'g²',
        ['g′', 'f²'],
        'The rule is (f′·g − f·g′)/g², so the bottom function appears below the line as a square. Example: x/(x + 1) gets (x + 1)² below the line. The derivative g′ appears only on top.',
      ),
    ],
    [
      'Derivatives to know by heart',
      `= ( eˣ )′ = eˣ     ( ln x )′ = 1/x
= ( sin x )′ = cos x     ( cos x )′ = −sin x
= σ′(x) = σ(x)·( 1 − σ(x) )     ( tanh x )′ = 1 − tanh² x
= ReLU′(x) = 1 if x > 0, and 0 if x < 0
The sigmoid slope is at most 0.25, at x = 0. Multiply many of those together and the gradient vanishes. That is one reason why deep networks switched to ReLU.`,
      checkQuestion(
        'What is the largest slope of the sigmoid?',
        '0.25',
        ['1', '0.5'],
        'The slope is σ·(1 − σ). The two factors always add up to 1, and their product is largest when both are 0.5: 0.5·0.5 = 0.25. The 0.5 is the height of the sigmoid at x = 0, not its slope.',
      ),
    ],
  ],
  problems: [
    () => {
      const n = randInt(2, 6),
        a = randNonZero(-5, 6);
      return textProblem(
        `Differentiate ${polyHtml([a, ...Array(n).fill(0)])}`,
        polyHtml([a * n, ...Array(n - 1).fill(0)]),
        [
          polyHtml([a * n, ...Array(n).fill(0)]),
          polyHtml([a, ...Array(n - 1).fill(0)]),
          polyHtml([a * (n - 1), ...Array(n - 1).fill(0)]),
          polyHtml([-a * n, ...Array(n - 1).fill(0)]),
        ],
        `Bring the power ${n} to the front as a factor: ${fmt(a)}·${n} = ${fmt(a * n)}. Then lower the power by one, from ${n} to ${n - 1}. Both steps are needed, a new factor and a smaller power.`,
      );
    },
    () => {
      const c = [randNonZero(-4, 4), randNonZero(-5, 5), randNonZero(-6, 6), randInt(-9, 9)],
        d = polyDerivative(c);
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return textProblem(
        `Differentiate ${polyHtml(c)}`,
        polyHtml(d),
        [
          polyHtml([c[0], c[1], c[2]]),
          polyHtml([d[0], d[1], d[2] + (c[3] || 1)]),
          polyHtml([-d[0], d[1], d[2]]),
          polyHtml([d[0], c[1], d[2]]),
        ],
        `Take each term alone. The x<sup>3</sup> term gives 3·${br(c[0])} = ${fmt(d[0])} in front of x<sup>2</sup>. The x<sup>2</sup> term gives 2·${br(c[1])} = ${fmt(d[1])} in front of x. The x term leaves only its factor ${fmt(c[2])}.${c[3] ? ` The constant ${fmt(c[3])} never changes, so it disappears.` : ''}`,
      );
    },
    () => {
      const a = randInt(2, 7);
      return textProblem(
        `Differentiate ${a}·ln x`,
        `${a}/x`,
        [`${a}·ln x`, `1/(${a}x)`, `${a}x`],
        `The derivative of ln x is 1/x. A constant factor just waits in front, so you get ${a}·(1/x) = ${a}/x. The logarithm itself is gone, and the ${a} stays on top, not below the line.`,
      );
    },
    () => {
      const p = pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.8, 0.9]);
      return numberProblem(
        `A sigmoid outputs σ(x) = ${p}. What is its derivative at that point?`,
        p * (1 - p),
        `The slope of the sigmoid follows from its own output: σ·(1 − σ) = ${p}·(1 − ${p}) = ${p}·${fmt(1 - p)} = ${fmt(p * (1 - p))}. It is never larger than 0.25, and it reaches this value at σ = 0.5.`,
        [1 - p, p * p, p],
      );
    },
    () => {
      const n = randInt(2, 5);
      const lower = `${n}x${n > 2 ? `<sup>${n - 1}</sup>` : ''}`;
      return textProblem(
        `Differentiate x<sup>${n}</sup>·eˣ`,
        `${n}x${n > 2 ? `<sup>${n - 1}</sup>` : ''}·eˣ + x<sup>${n}</sup>·eˣ`,
        [
          `${n}x${n > 2 ? `<sup>${n - 1}</sup>` : ''}·eˣ`,
          `x<sup>${n}</sup>·eˣ`,
          `${n}x${n > 2 ? `<sup>${n - 1}</sup>` : ''} + eˣ`,
        ],
        `Both factors contain x, so each has one turn. First x<sup>${n}</sup> changes: ${lower}·eˣ. Then eˣ changes, and its derivative is eˣ again: x<sup>${n}</sup>·eˣ. Add the two parts. Keeping only one of them forgets that both factors change.`,
      );
    },
  ],
});
