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
    why: 'Rates along a chain are multiplied.',
  },
  sections: [
    [
      'Functions inside functions',
      `Most useful functions are nested, like (3x + 1)² or e^(−x²). The <b>chain rule</b> tells you how a change travels from the inside to the outside.`,
      checkQuestion(
        'What is the inside function of e^(−x²)?',
        '−x²',
        ['eˣ', '−2x'],
        'It is what you compute first.',
      ),
    ],
    [
      'The idea with gears',
      `Gear A turns gear B 3 times as fast. Gear B turns gear C 2 times as fast. So C turns 3·2 = 6 times as fast as A. Rates along a chain are <b>multiplied</b>.`,
      checkQuestion(
        'A turns B 4 times as fast, B turns C half as fast. How fast is C compared with A?',
        '2 times',
        ['4.5 times', '8 times'],
        'Rates multiply: 4 · ½ = 2.',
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
        'Outside derivative times inside derivative.',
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
        '2u times the inside derivative 5.',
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
        'One factor for every link of the chain.',
      ),
    ],
    [
      'The loss of one neuron',
      `Take a prediction ŷ = w·x + b and the loss L = (ŷ − y)².
> dL/dŷ = 2(ŷ − y)
> dŷ/dw = x
> dL/dw = 2(ŷ − y)·x
Check the meaning: if the prediction is too high and x is positive, the gradient is positive, so gradient descent lowers w. That is what you would do by hand.`,
      checkQuestion('ŷ = 5, y = 3, x = 2, L = (ŷ − y)². What is dL/dw?', '8', ['4', '2'], '2·(5 − 3)·2 = 8.'),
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
        `The outside eᵘ stays the same. Multiply by the derivative of the inside, ${fmt(A)}.`,
      );
    },
    () => {
      const a = randNonZero(-4, 5),
        b = randNonZero(-5, 5),
        n = randInt(2, 4);
      const i = polyHtml([a, b]),
        u = n > 2 ? `<sup>${n - 1}</sup>` : '';
      return textProblem(
        `Differentiate (${i})<sup>${n}</sup>`,
        `${fmt(n * a)}(${i})${u}`,
        [
          `${n}(${i})${u}` === `${fmt(n * a)}(${i})${u}` ? `${n + 1}(${i})${u}` : `${n}(${i})${u}`,
          `${fmt(n * a)}(${i})<sup>${n}</sup>`,
          `${fmt(a)}(${i})${u}`,
        ],
        `Outside: ${n}·( )${u}. Inside derivative: ${fmt(a)}. Multiply: ${n}·(${fmt(a)}) = ${fmt(n * a)}.`,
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
        'Outside: 1/u. Inside derivative goes to the top.',
      );
    },
    () => {
      const w = randInt(1, 4),
        x = randNonZero(-3, 4),
        b = randInt(-3, 3),
        y = randInt(-4, 8),
        p = w * x + b,
        g = 2 * (p - y) * x;
      return numberProblem(
        `ŷ = w·x + b with w = ${w}, x = ${fmt(x)}, b = ${fmt(b)}. The true value is y = ${fmt(y)} and L = (ŷ − y)². What is dL/dw?`,
        g,
        `ŷ = ${fmt(p)}. dL/dŷ = 2·(${fmt(p)} − ${fmt(y)}) = ${fmt(2 * (p - y))}. Times x = ${fmt(x)}: ${fmt(g)}.`,
        [2 * (p - y), (p - y) ** 2, (p - y) * x],
      );
    },
  ],
});
