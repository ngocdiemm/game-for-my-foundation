defineLesson({
  id: 'substitution',
  label: 'Techniques',
  title: 'Tools for harder integrals',
  icon: '<path d="M14 30c5 0 4-24 9-24"/><path d="M6 12h8M26 24h8M10 8v8"/>',
  idea: '<b>Substitution</b> is the chain rule backwards, <b>integration by parts</b> the product rule backwards. Together they solve most integrals you meet in statistics.',
  medical:
    'The mean waiting time in a clinic with an exponential distribution comes from ∫ t·λe^(−λt) dt, solved by parts.',
  formula: '∫ f(g(x))·g′(x) dx = ∫ f(u) du     ∫ u·v′ = u·v − ∫ u′·v',
  code: `from sympy import symbols, integrate, exp
x = symbols('x')
print(integrate(2*x*exp(x**2), x))   # exp(x**2)
print(integrate(x*exp(x), x))        # (x - 1)*exp(x)`,
  reading: READ_MIT_CALCULUS,
  exercise: 'Integrate ln x by parts. Hint: write it as 1·ln x.',
  quiz: {
    question: '∫ 2x·cos(x²) dx. Which method?',
    options: ['Substitution with u = x²', 'By parts with u = cos(x²)', 'Neither works'],
    why: 'The derivative 2x of the inside is already there.',
  },
  sections: [
    [
      'Substitution',
      `Look for a function and its derivative standing side by side. Call the inside u.
> ∫ 2x·e^(x²) dx with u = x², du = 2x dx
> = ∫ e^u du = e^u + C = e^(x²) + C
Check by differentiating: the chain rule brings the 2x back.`,
      checkQuestion(
        '∫ 3x²·(x³ + 1)⁵ dx: what is u?',
        'x³ + 1',
        ['3x²', 'x²'],
        'Its derivative 3x² is right there.',
      ),
    ],
    [
      'A missing constant',
      `Constants may be moved in and out.
> ∫ x·e^(x²) dx: we need 2x but have x
> = ½·∫ 2x·e^(x²) dx = ½·e^(x²) + C
A missing x cannot be repaired this way. Only numbers can leave the integral.`,
      checkQuestion(
        'What is ∫ cos(3x) dx?',
        'sin(3x)/3 + C',
        ['3·sin(3x) + C', 'sin(3x) + C'],
        'The inside derivative 3 must be compensated.',
      ),
    ],
    [
      'Change the limits too',
      `With limits, translate them into u and never go back to x.
> ∫₀² 2x·(x² + 1) dx, u = x² + 1
> x = 0 gives u = 1, x = 2 gives u = 5
> ∫ u du from 1 to 5 = (25 − 1)/2 = 12`,
      checkQuestion(
        'u = 2x + 1 and x runs from 0 to 3. From where to where does u run?',
        '1 to 7',
        ['0 to 3', '0 to 6'],
        'Put the limits into the formula for u.',
      ),
    ],
    [
      'By parts',
      `= ∫ u·v′ dx = u·v − ∫ u′·v dx
Choose u so that it becomes simpler when you differentiate it.
> ∫ x·eˣ dx: u = x, v′ = eˣ
> = x·eˣ − ∫ 1·eˣ dx = x·eˣ − eˣ + C`,
      checkQuestion(
        '∫ x·sin x dx: which part should be u?',
        'x',
        ['sin x', 'x·sin x'],
        'Its derivative is 1, so the rest becomes easy.',
      ),
    ],
    [
      'Numbers instead of formulas',
      `Many functions have no antiderivative in closed form, for example e^(−x²). Then add up numerically.
- Trapezoid rule: connect the points by lines. AUROC and drug exposure are computed this way.
- Simpson's rule: use parabolas, much more exact.
> Trapezoid for heights 2 and 6 at distance 3: 3·(2 + 6)/2 = 12`,
      checkQuestion(
        'Measured levels 4 and 10 at hours 1 and 3. What is the trapezoid area?',
        '14',
        ['28', '20'],
        '2·(4 + 10)/2.',
      ),
    ],
  ],
  problems: [
    () => {
      const k = randInt(2, 6);
      return textProblem(
        `What is ∫ e<sup>${k}x</sup> dx?`,
        `e<sup>${k}x</sup>/${k} + C`,
        [`${k}·e<sup>${k}x</sup> + C`, `e<sup>${k}x</sup> + C`, `e<sup>${k + 1}x</sup>/${k + 1} + C`],
        `Differentiate to check: the factor ${k} must cancel.`,
      );
    },
    () => {
      const n = randInt(2, 5),
        a = randInt(1, 6);
      return textProblem(
        `What is ∫ 2x·(x<sup>2</sup> + ${a})<sup>${n}</sup> dx?`,
        `(x<sup>2</sup> + ${a})<sup>${n + 1}</sup>/${n + 1} + C`,
        [
          `(x<sup>2</sup> + ${a})<sup>${n + 1}</sup> + C`,
          `${n}·(x<sup>2</sup> + ${a})<sup>${n - 1}</sup> + C`,
          `x<sup>2</sup>·(x<sup>2</sup> + ${a})<sup>${n}</sup> + C`,
        ],
        `u = x² + ${a}, so ∫ u^${n} du.`,
      );
    },
    () => {
      const h = randInt(1, 4),
        a = randInt(1, 8),
        b = randInt(1, 8);
      return numberProblem(
        `Drug levels ${a} and ${b} mg/L, ${h} h apart. What is the trapezoid area?`,
        (h * (a + b)) / 2,
        `${h}·(${a} + ${b})/2.`,
        [h * (a + b), h * a, (a + b) / 2],
      );
    },
    () => {
      const b = randInt(2, 4);
      return numberProblem(
        `Calculate the integral of 2x·(x<sup>2</sup> + 1) from 0 to ${b}.`,
        ((b * b + 1) ** 2 - 1) / 2,
        `u runs from 1 to ${b * b + 1}: (${(b * b + 1) ** 2} − 1)/2.`,
        [(b * b + 1) ** 2 / 2, b * b * (b * b + 1)],
      );
    },
  ],
});
