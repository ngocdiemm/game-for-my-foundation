defineLesson({
  id: 'chain-rule',
  label: 'Chain rule',
  title: 'Peel the layers',
  icon: '<circle cx="12" cy="17" r="7"/><circle cx="20" cy="17" r="7"/><circle cx="28" cy="17" r="7"/>',
  idea: 'The <b>chain rule</b> multiplies the rates of nested functions: outside derivative times inside derivative. Backpropagation is this rule, applied to a function with millions of layers and weights.',
  medical:
    'Dose changes blood level, blood level changes blood pressure. The effect of dose on pressure is the product of both sensitivities.',
  formula: 'dy/dx = dy/du · du/dx',
  code: `import torch
x = torch.tensor(2.0, requires_grad=True)
y = torch.exp(-x**2)
y.backward()
print(x.grad, -2 * x * torch.exp(-x**2))   # the same number`,
  reading: READ_MML_CALCULUS,
  exercise: 'Differentiate L = (σ(w·x + b) − y)² with respect to w by hand. Name every link of the chain.',
  quiz: {
    question: 'dy/du = 4 and du/dx = −3. What is dy/dx?',
    options: ['−12', '1', '−4/3'],
    why: 'If x grows a little, u changes −3 times as much. Then y changes 4 times as much as u. Together that is 4·(−3) = −12. Adding the two rates gives 1, but rates along a chain multiply.',
  },
  sections: [
    [
      'Functions inside functions',
      `Most useful functions are nested, like (3x + 1)² or e^(−x²). The <b>chain rule</b> tells you how a change travels from the inside to the outside.`,
      checkQuestion(
        'What is the inside function of e^(−x²)?',
        '−x²',
        ['eˣ', '−2x'],
        'Ask what you compute first when you put in a number: first −x², then e to this power. So −x² is the inside and the exponential is the outside. The −2x is the derivative of the inside, which you need later.',
      ),
    ],
    [
      'The idea with gears',
      `Gear A turns gear B 3 times as fast. Gear B turns gear C 2 times as fast. So C turns 3·2 = 6 times as fast as A. Rates along a chain are <b>multiplied</b>.`,
      checkQuestion(
        'A turns B 4 times as fast, B turns C half as fast. How fast is C compared with A?',
        '2 times',
        ['4.5 times', '8 times'],
        'One turn of A gives 4 turns of B. Each turn of B gives half a turn of C, so 4·½ = 2. The 4.5 comes from adding, and 8 would need a gear C that turns twice as fast as B.',
      ),
    ],
    [
      'The rule',
      `Call the inner part u. Then y depends on u, and u depends on x.
= dy/dx = dy/du · du/dx
= ( g(f(x)) )′ = g′( f(x) ) · f′(x)
In words: the derivative of the outside, with the inside left untouched, times the derivative of the inside.`,
      checkQuestion(
        'y = u³ and u = 2x. What is dy/dx?',
        '3u² · 2',
        ['3u²', '3u² + 2'],
        'The outside u³ has the derivative 3u². The inside 2x has the derivative 2. The chain rule multiplies them: 3u² · 2. Leaving out the 2 ignores that u changes twice as fast as x, and adding it is the wrong operation.',
      ),
    ],
    [
      'Worked examples',
      `> y = (3x + 1)²
> Inside: u = 3x + 1, so du/dx = 3. Outside: y = u², so dy/du = 2u
> dy/dx = 2(3x + 1)·3 = 6(3x + 1)
A second one:
> y = e^(−x²)
> Inside: u = −x², du/dx = −2x. Outside: eᵘ stays eᵘ
> dy/dx = −2x · e^(−x²)`,
      checkQuestion(
        'What is the derivative of (5x + 2)²?',
        '10(5x + 2)',
        ['2(5x + 2)', '25x²'],
        'The outside is u², so its derivative is 2u = 2(5x + 2). The inside 5x + 2 has the derivative 5. Multiply: 2·5 = 10, so 10(5x + 2). Writing 2(5x + 2) forgets the inside.',
      ),
    ],
    [
      'Longer chains',
      `With three layers you multiply three derivatives:
= dy/dx = dy/dv · dv/du · du/dx
This is exactly what <b>backpropagation</b> does. A network is a long chain, and training needs the derivative of the loss for every weight in it.`,
      checkQuestion(
        'y depends on v, v on u, u on x. How many factors has dy/dx?',
        '3',
        ['2', '1'],
        'The change travels over three links: from x to u, from u to v, and from v to y. Each link has its own rate, so there are 3 factors: dy/dv · dv/du · du/dx. A network with more layers simply has more factors.',
      ),
    ],
    [
      'The loss of one neuron',
      `Take a prediction ŷ = w·x + b and the loss L = (ŷ − y)².
> dL/dŷ = 2(ŷ − y)
> dŷ/dw = x
> dL/dw = 2(ŷ − y)·x
Check the meaning: if the prediction is too high and x is positive, the gradient is positive, so gradient descent lowers w. That is what you would do by hand.`,
      checkQuestion(
        'ŷ = 5, y = 3, x = 2, L = (ŷ − y)². What is dL/dw?',
        '8',
        ['4', '2'],
        'The error is ŷ − y = 5 − 3 = 2. The square turns it into 2·2 = 4, and the inside derivative with respect to w is x = 2. So 4·2 = 8. Stopping at 4 forgets the x.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randNonZero(-5, 6);
      const A = a === 1 ? 2 : a;
      return textProblem(
        `Differentiate e<sup>${polyHtml([A, 0])}</sup>`,
        `${A === -1 ? '−' : fmt(A)}e<sup>${polyHtml([A, 0])}</sup>`,
        [
          `e<sup>${polyHtml([A, 0])}</sup>`,
          `${A === -1 ? '−' : fmt(A)}e<sup>x</sup>`,
          `${fmt(A)}x·e<sup>${polyHtml([A, 0])}</sup>`,
        ],
        `The outside is e to the power u, and its derivative is the same function again. The inside ${polyHtml([A, 0])} has the derivative ${fmt(A)}. Multiply both, so ${fmt(A)} goes to the front. The power itself does not change.`,
      );
    },
    () => {
      const a = randNonZero(-4, 5),
        b = randNonZero(-5, 5),
        n = randInt(2, 4);
      const i = polyHtml([a, b]),
        u = n > 2 ? `<sup>${n - 1}</sup>` : '';
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return textProblem(
        `Differentiate (${i})<sup>${n}</sup>`,
        `${fmt(n * a)}(${i})${u}`,
        [
          `${n}(${i})${u}` === `${fmt(n * a)}(${i})${u}` ? `${n + 1}(${i})${u}` : `${n}(${i})${u}`,
          `${fmt(n * a)}(${i})<sup>${n}</sup>`,
          `${fmt(a)}(${i})${u}`,
        ],
        `Outside: the power ${n} comes to the front and drops by one. Inside: ${i} has the derivative ${fmt(a)}. Multiply the two numbers: ${n}·${br(a)} = ${fmt(n * a)}. The bracket itself stays as it is, because the inside is left untouched.`,
      );
    },
    () => {
      const n = randInt(2, 4),
        a = randInt(1, 6);
      return textProblem(
        `Differentiate ln(x<sup>${n}</sup> + ${a})`,
        `${n}x${n > 2 ? `<sup>${n - 1}</sup>` : ''} / (x<sup>${n}</sup> + ${a})`,
        [
          `1 / (x<sup>${n}</sup> + ${a})`,
          `${n}x${n > 2 ? `<sup>${n - 1}</sup>` : ''}`,
          `ln(${n}x${n > 2 ? `<sup>${n - 1}</sup>` : ''})`,
        ],
        `The derivative of ln u is 1/u, so the inside x<sup>${n}</sup> + ${a} goes below the line. Its own derivative, ${n}x${n > 2 ? `<sup>${n - 1}</sup>` : ''}, goes on top. The constant ${a} disappears there, because it never changes.`,
      );
    },
    () => {
      const w = randInt(1, 4),
        x = randNonZero(-3, 4),
        b = randInt(-3, 3),
        y = randInt(-4, 8),
        p = w * x + b,
        g = 2 * (p - y) * x;
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return numberProblem(
        `ŷ = w·x + b with w = ${w}, x = ${fmt(x)}, b = ${fmt(b)}. The true value is y = ${fmt(y)} and L = (ŷ − y)². What is dL/dw?`,
        g,
        `First the prediction: ${w}·${br(x)} + ${br(b)} = ${fmt(p)}. Outside: 2·(ŷ − y) = 2·(${fmt(p)} − ${br(y)}) = ${fmt(2 * (p - y))}. Inside: the derivative with respect to w is x = ${fmt(x)}. Multiply: ${fmt(2 * (p - y))}·${br(x)} = ${fmt(g)}.`,
        [2 * (p - y), (p - y) ** 2, (p - y) * x],
      );
    },
  ],
});
