defineLesson({
  id: 'taylor',
  label: 'Taylor',
  title: 'Copy any curve with a polynomial',
  icon: '<path d="M4 28c8 0 10-20 16-20s8 20 16 20"/><path d="M6 32c8-32 20-32 28 0" stroke-dasharray="3 3"/>',
  idea: 'A <b>Taylor polynomial</b> matches the value, slope, curvature and more of a function at one point. Close to that point it is an excellent copy.',
  medical:
    'For small risks, ln(1 + x) ≈ x. That is why a log odds ratio of 0.05 can be read as "about 5% higher odds".',
  formula: 'f(x) ≈ Σ f⁽ᵏ⁾(a)/k! · (x − a)ᵏ',
  code: `import math
x = 0.5
print(sum(x**k / math.factorial(k) for k in range(5)))
print(math.exp(x))`,
  reading: READ_MIT_CALCULUS,
  exercise: 'Write the first 4 terms of the series of cos x and test them at x = 1.',
  quiz: {
    question: 'Newton’s method uses a parabola, gradient descent a line. What is this?',
    options: ['Taylor polynomials of degree 2 and 1', 'Two kinds of integrals', 'Two learning rates'],
    why: 'Both methods replace the loss by a simple copy near the current point. A Taylor polynomial of degree 1 is a line, and gradient descent uses only this slope. Degree 2 is a parabola, so Newton also uses the curvature. No integral is involved.',
  },
  sections: [
    [
      'Match the derivatives',
      `Start with a polynomial c₀ + c₁x + c₂x² + ... and ask that at 0 it has the same derivatives as f.
= cₖ = f⁽ᵏ⁾(0) / k!
The factorial appears because differentiating xᵏ k times gives k!.`,
      checkQuestion(
        'f″(0) = 6. What is the coefficient of x²?',
        '3',
        ['6', '12'],
        'The coefficient of x² is f″(0)/2!, so 6/2 = 3. Check: the second derivative of 3x² is 6, as needed. Forgetting the factorial gives 6, and multiplying by it gives 12.',
      ),
    ],
    [
      'Series to know',
      `= eˣ = 1 + x + x²/2! + x³/3! + ...
= sin x = x − x³/3! + x⁵/5! − ...
= cos x = 1 − x²/2! + x⁴/4! − ...
= ln(1 + x) = x − x²/2 + x³/3 − ...     for −1 < x ≤ 1
= 1/(1 − x) = 1 + x + x² + ...     for |x| < 1`,
      checkQuestion(
        'Which function has only odd powers in its series?',
        'sin x',
        ['cos x', 'eˣ'],
        'The sine is odd: sin(−x) = −sin x. Odd powers change their sign in the same way, even powers do not, so only odd ones can appear. The cosine has only even powers, and eˣ has all of them.',
      ),
      graphFigure({
        label: 'sin x with its polynomials of degree 1 and 3',
        x: [-3.2, 3.2],
        y: [-2, 2],
        curves: [
          [(x) => x, 'var(--blue-mid)', '8 7'],
          [(x) => x - x ** 3 / 6, 'var(--blue)', '3 5'],
          [Math.sin],
        ],
      }),
    ],
    [
      'Around another point',
      `For a function near x = a, use powers of (x − a).
> √x near 4: f(4) = 2, f′(4) = 1/4
> √4.2 ≈ 2 + 0.2/4 = 2.05
> The true value is 2.0494
This first-order version is called linearisation.`,
      checkQuestion(
        'Estimate √9.6 with f(9) = 3 and f′(9) = 1/6.',
        '3.1',
        ['3.6', '3.06'],
        'Start at √9 = 3 and follow the tangent. The distance is 9.6 − 9 = 0.6 and the slope is 1/6, so add 0.6/6 = 0.1. That gives 3.1. The 3.6 forgets the slope. The true value is about 3.098.',
      ),
    ],
    [
      'How large is the error?',
      `The first term you leave out shows the size of the error. For degree n it shrinks like the power n + 1 of the distance.
> eˣ ≈ 1 + x at x = 0.1: error about 0.1²/2 = 0.005
> At x = 0.01: about 0.00005
Ten times closer, a hundred times better.`,
      checkQuestion(
        'You halve the distance to the point. What happens to the error of a linear copy?',
        'It becomes about 4 times smaller',
        ['It halves', 'It stays the same'],
        'The first term left out contains the square of the distance. Half the distance means (½)² = ¼ of the error, so it is about 4 times smaller. It would just halve only if the error grew in proportion to the distance.',
      ),
    ],
    [
      'Newton’s method',
      `To solve f(x) = 0, follow the tangent down to the axis and repeat:
= x ← x − f(x)/f′(x)
> f(x) = x² − 2, start at 1.5
> 1.5 − 0.25/3 = 1.41667
> Next: 1.414216. The true √2 is 1.414214
For minimisation, apply it to f′: x ← x − f′(x)/f″(x).`,
      checkQuestion(
        'For which function does Newton’s method for minimisation hit the target in one step?',
        'A parabola',
        ['Any function', 'A cubic'],
        'Newton replaces the function by a parabola and jumps to the lowest point of it. If the function already is a parabola, this copy is exact, so the jump lands right on the minimum. For other curves the copy is only close, so more steps are needed.',
      ),
    ],
  ],
  problems: [
    () => {
      const x = pick([0.1, 0.2, 0.3, 0.4]);
      return numberProblem(
        `Use 1 + x + x<sup>2</sup>/2 to estimate e<sup>${x}</sup>.`,
        1 + x + (x * x) / 2,
        `Put ${x} into each term. The last one is ${fmt(x * x, 3)}/2 = ${fmt((x * x) / 2, 3)}, so the sum is 1 + ${x} + ${fmt((x * x) / 2, 3)} = ${fmt(1 + x + (x * x) / 2, 3)}. Forgetting to divide the square by 2 makes the result too large.`,
        [1 + x, 1 + x + x * x],
        3,
      );
    },
    () => {
      const r = randInt(3, 9),
        d = pick([1, 2, 3]);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `Estimate √${r * r + d} with the tangent at ${r * r}.`,
        r + d / (2 * r),
        `Start at √${r * r} = ${r}. The slope of the root there is 1/(2·${r}) = 1/${2 * r}. You go ${d} further, so add ${d}/${2 * r}: ${r} + ${d}/${2 * r} ${eq(r + d / (2 * r), 3)}. Forgetting the 2 in the slope would add twice as much.`,
        [r + d / r, r + d],
        3,
      );
    },
    () => {
      const k = randInt(2, 4),
        v = randInt(1, 4) * factorial(k);
      return numberProblem(
        `The derivative number ${k} of f at 0 is ${v}. What is the coefficient of x<sup>${k}</sup>?`,
        v / factorial(k),
        `Divide the derivative by the factorial: ${k}! = ${factorial(k)}, so ${v}/${factorial(k)} = ${v / factorial(k)}. The factorial is there because differentiating x<sup>${k}</sup> exactly ${k} times leaves ${factorial(k)} in front.`,
        [v, v / k, v * factorial(k)],
      );
    },
    () => {
      const a = pick([2, 3, 5, 7]),
        x = Math.ceil(Math.sqrt(a));
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `One Newton step for x<sup>2</sup> − ${a} = 0 from x = ${x}. Where do you land?`,
        x - (x * x - a) / (2 * x),
        `Newton’s rule is x − f(x)/f′(x). At x = ${x} the height is ${x * x} − ${a} = ${x * x - a} and the slope is 2·${x} = ${2 * x}. So ${x} − ${x * x - a}/${2 * x} ${eq(x - (x * x - a) / (2 * x), 3)}. One step already comes close to √${a} ≈ ${fmt(Math.sqrt(a), 3)}.`,
        [x - (x * x - a), Math.sqrt(a)],
        3,
      );
    },
  ],
});
