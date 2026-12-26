defineLesson({
  id: 'backprop',
  label: 'Backprop',
  title: 'Send the error back',
  icon: '<path d="M34 10H8M14 4 8 10l6 6M6 25h26M26 19l6 6-6 6"/>',
  idea: '<b>Backpropagation</b> is the chain rule applied from the loss back to the inputs. Every node multiplies the gradient that arrives by its own <b>local derivative</b>. One forward and one backward pass give the gradients of all weights, even for billions of them. Watch the <b>ReLU</b>: when its input is negative, the local derivative is 0, and nothing before it learns from that example.',
  medical:
    'The same gradients, taken with respect to the image instead of the weights, give saliency maps that hint at which pixels moved a prediction. They are useful for debugging, but they do not prove what the model "looked at".',
  formula: 'dL/dw = dL/da · da/dz · dz/dw',
  code: `import torch
w = torch.tensor(2., requires_grad=True)
b = torch.tensor(1., requires_grad=True)
a = torch.relu(w * 3. + b)
loss = (a - 5.) ** 2
loss.backward()
print(w.grad, b.grad)    # tensor(12.) tensor(4.)`,
  reading: [
    'Rumelhart, Hinton and Williams (1986), Learning representations by back-propagating errors, Nature',
    'https://doi.org/10.1038/323533a0',
  ],
  exercise:
    'Write a tiny autograd engine: a Value class with +, ×, relu and backward(). About 60 lines of Python are enough.',
  quiz: {
    question: 'Why do residual connections, y = x + f(x), help very deep networks train?',
    options: [
      'The gradient has a direct path with local derivative 1',
      'They remove the need for a loss',
      'They halve the number of weights',
    ],
    why: "The slope of x + f(x) is 1 + f'(x). Even if f'(x) is close to 0, the 1 stays, so the gradient survives many layers. The network still needs a loss, and it does not have fewer weights.",
  },
  sections: [
    [
      'The question',
      `A network has millions of weights. For each one we need ∂L/∂w: how does the loss change if I change only this weight? <b>Backpropagation</b> computes all of them in one sweep, at about the cost of one or two forward passes.`,
      checkQuestion(
        'What does backpropagation compute?',
        'The derivative of the loss for every weight',
        ['The best weights directly', 'The prediction'],
        'For each weight, backpropagation says how the loss would change if that weight moved a little. It does not choose new weights. Gradient descent does that afterwards, with small steps against these slopes. The prediction is made earlier, in the forward pass.',
      ),
    ],
    [
      'Computation graph',
      `Break the calculation into tiny steps and draw them as a graph: multiply, add, activate. Each step has an easy <b>local derivative</b>.
- add: a + b passes the gradient on unchanged
- multiply: for a·b, the gradient to a is multiplied by b, and to b by a
- square: u² multiplies by 2u
- ReLU: passes the gradient if the input is positive, otherwise 0`,
      checkQuestion(
        'What does an add node do to the incoming gradient?',
        'It passes it on unchanged',
        ['It doubles it', 'It sets it to 0'],
        'If a grows a little, a + b grows by exactly the same amount. So the local derivative is 1 for both inputs, and multiplying the gradient by 1 changes nothing. Doubling would need a local derivative of 2.',
      ),
    ],
    [
      'Forward, then backward',
      `> f = (x·w + b − y)² with x = 2, w = 3, b = 1, y = 5
> Forward: x·w = 6, + b = 7, − y = 2, squared = 4
> Backward: start with 1. Square: 2·2 = 4. Subtract and add: still 4
> ∂f/∂b = 4. Multiply: ∂f/∂w = 4·x = 8 and ∂f/∂x = 4·w = 12`,
      checkQuestion(
        'f = (x·w)², x = 1, w = 3. What is ∂f/∂w?',
        '6',
        ['9', '3'],
        'Work from the outside in. The square gives 2·(x·w) = 2·3 = 6. The inner part x·w has the slope x = 1, so 6·1 = 6. The 9 is the value of f, not its slope, and 3 forgets the factor 2.',
      ),
    ],
    [
      'When paths join',
      `If a value is used in two places, <b>add</b> the gradients that come back. This is the chain rule for several paths. It also explains why frameworks add gradients up, and why you must call <code>optimizer.zero_grad()</code> before each step.`,
      checkQuestion(
        'A value is used in two places. What happens to the two gradients?',
        'They are added',
        ['They are multiplied', 'The larger one wins'],
        'The value changes the loss along both paths, so its total effect is the sum of the two. Multiplying is right for steps that follow each other on one path. Keeping only the larger gradient would lose a part of the effect.',
      ),
    ],
    [
      'In matrix form',
      `For a layer z = W·x + b, h = act(z), with the incoming gradient g = ∂L/∂h:
= δ = g ⊙ act′(z)     ∂L/∂W = δ·xᵀ     ∂L/∂b = δ     ∂L/∂x = Wᵀ·δ
Check the shapes: ∂L/∂W always has the shape of W.`,
      checkQuestion(
        'W has shape 100 × 784. What is the shape of ∂L/∂W?',
        '100 × 784',
        ['784 × 100', '100 × 1'],
        'Every weight has its own derivative, so the gradient needs one number for each place in W. That gives the same rows and columns. Only then can the update subtract the gradient from W place by place.',
      ),
    ],
    [
      'Vanishing and exploding',
      `Many layers multiply many factors. Factors below 1 make the gradient <b>vanish</b>, factors above 1 make it <b>explode</b>. Remedies:
- ReLU-like activations and careful initial weights
- <b>Residual connections</b>: h = x + f(x), so the gradient has a direct road back
- <b>Normalisation</b> layers and gradient clipping
Test your own gradients with (L(w + ε) − L(w − ε)) / 2ε.`,
      checkQuestion(
        'What helps against vanishing gradients?',
        'Residual connections',
        ['More sigmoid layers', 'A smaller dataset'],
        'With h = x + f(x) the gradient can flow back through the plain x with factor 1, so it is not shrunk in every layer. Sigmoid layers do the opposite: their slope is at most 0.25, so more of them make the gradient fade faster.',
      ),
    ],
  ],
  problems: [
    () => {
      const z = randNonZero(-4, 4),
        g = randNonZero(-5, 5);
      return numberProblem(
        `h = ReLU(z), z = ${fmt(z)}, ∂L/∂h = ${fmt(g)}. What is ∂L/∂z?`,
        z > 0 ? g : 0,
        z > 0
          ? `ReLU leaves positive numbers as they are, so its slope at z = ${fmt(z)} is 1. The arriving gradient is multiplied by it: ${fmt(g)}·1 = ${fmt(g)}. The size of z does not matter, only that it is positive.`
          : `ReLU gives 0 for every negative input. A small change of z = ${fmt(z)} changes nothing, so the slope is 0. The arriving gradient is multiplied by it: ${fmt(g)}·0 = 0. The weights before this point learn nothing from this example.`,
        [z > 0 ? 0 : g, g * z],
      );
    },
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const a = randNonZero(-5, 5),
        b = randNonZero(-5, 5),
        g = randNonZero(-4, 4);
      return numberProblem(
        `u = a·b with a = ${fmt(a)}, b = ${fmt(b)}. The gradient ∂L/∂u is ${fmt(g)}. What is ∂L/∂a?`,
        g * b,
        `If a grows by 1, a·b grows by b. So the local derivative for a is the other factor, b = ${fmt(b)}. Multiply it by the arriving gradient: ${fmt(g)}·${br(b)} = ${fmt(g * b)}. Taking a itself as the factor would give the gradient for b.`,
        [g * a, g, a * b],
      );
    },
    () => {
      const eq = (v, digits = 2) => `${Math.abs(v - v.toFixed(digits)) < 1e-9 ? '=' : '≈'} ${fmt(v, digits)}`;

      const p = pick([0.5, 0.25, 0.9]),
        n = pick([5, 10]);
      return numberProblem(
        `Each layer multiplies the gradient by ${p}. What is left after ${n} layers?`,
        p ** n,
        `Each layer multiplies what is left, so the factor ${p} appears ${n} times: ${p}<sup>${n}</sup> ${eq(p ** n, 6)}. Multiplying ${p}·${n} would be wrong, because the losses build on each other. ${p < 0.9 ? 'Very little reaches the early layers: the gradient vanishes.' : 'Even a factor close to 1 takes away a lot over many layers.'}`,
        [p * n, p / n, 1 - p ** n],
        6,
      );
    },
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const x = randNonZero(-3, 4),
        w = randNonZero(-3, 4),
        b = randInt(-3, 3),
        y = randInt(-4, 6),
        e = x * w + b - y;
      return numberProblem(
        `f = (x·w + b − y)² with x = ${fmt(x)}, w = ${fmt(w)}, b = ${fmt(b)}, y = ${fmt(y)}. What is ∂f/∂w?`,
        2 * e * x,
        `First the bracket: ${fmt(x)}·${br(w)} + ${fmt(b)} − ${br(y)} = ${fmt(e)}. The square gives 2·${br(e)} = ${fmt(2 * e)}. When w grows by 1, the bracket grows by x = ${fmt(x)}, so multiply by it: ${fmt(2 * e)}·${br(x)} = ${fmt(2 * e * x)}.`,
        [2 * e, e * x, 2 * e * w],
      );
    },
  ],
});
