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
    why: 'The inside of the cosine is x², and its derivative 2x stands right beside it. So u = x² turns the integral into ∫ cos(u) du = sin(u) + C. By parts is for products whose factors are not linked in this way.',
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
        'Look for an inside whose derivative also appears. The inside of the fifth power is x³ + 1, and its derivative 3x² stands in front. So the integral becomes ∫ u⁵ du. The 3x² is used up as part of du.',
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
        'Differentiate sin(3x): you get 3·cos(3x), which is 3 times too large. So divide by 3 to repair it. Multiplying by 3 would be the rule for differentiating, not for integrating.',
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
        'The new limits are the values of u at the old limits. At x = 0: u = 2·0 + 1 = 1. At x = 3: u = 2·3 + 1 = 7. Keeping 0 to 3 mixes up x and u, and 0 to 6 forgets the + 1.',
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
        'By parts replaces u by its derivative, so u should become simpler. The derivative of x is 1, and then only a cosine is left to integrate. With u = sin x you would have to integrate x to x²/2, and the problem gets harder.',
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
        'The trapezoid has the width 3 − 1 = 2 and the mean height (4 + 10)/2 = 7. So the area is 2·7 = 14. The 28 forgets to divide by 2, and 20 treats the level as if it were 10 all the time.',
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
        `Check by differentiating: e<sup>${k}x</sup> gives ${k}·e<sup>${k}x</sup>, which is ${k} times too large. Dividing by ${k} repairs this. The power itself stays ${k}x. Multiplying by ${k} would be differentiating instead of integrating.`,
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
        `Call the inside u = x<sup>2</sup> + ${a}. Its derivative 2x stands right in front, so you only integrate u<sup>${n}</sup>, which gives u<sup>${n + 1}</sup>/${n + 1} + C. Then put the inside back. Forgetting to divide by ${n + 1} is a common mistake.`,
      );
    },
    () => {
      const h = randInt(1, 4),
        a = randInt(1, 8),
        b = randInt(1, 8);
      const middle = fmt((a + b) / 2);
      return numberProblem(
        `Drug levels ${a} and ${b} mg/L, ${h} h apart. What is the trapezoid area?`,
        (h * (a + b)) / 2,
        `Take the mean of the two levels: (${a} + ${b})/2 = ${middle}. Multiply it by the time between them: ${middle}·${h} = ${fmt((h * (a + b)) / 2)}. The mean is right here, because the rule joins the two points by a straight line.`,
        [h * (a + b), h * a, (a + b) / 2],
      );
    },
    () => {
      const b = randInt(2, 4);
      const top = b * b + 1;
      return numberProblem(
        `Calculate the integral of 2x·(x<sup>2</sup> + 1) from 0 to ${b}.`,
        ((b * b + 1) ** 2 - 1) / 2,
        `Call the inside u = x<sup>2</sup> + 1, so 2x dx becomes du. The limits change too: x = 0 gives u = 1, and x = ${b} gives u = ${top}. The antiderivative is u<sup>2</sup>/2, so the result is (${top ** 2} − 1)/2 = ${(top ** 2 - 1) / 2}.`,
        [(b * b + 1) ** 2 / 2, b * b * (b * b + 1)],
      );
    },
  ],
});
