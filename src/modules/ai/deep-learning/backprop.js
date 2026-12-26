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
    why: "The derivative of x + f(x) is 1 + f'(x). The 1 keeps the signal alive through many layers.",
  },
  sections: [
    [
      'The question',
      `A network has millions of weights. For each one we need ∂L/∂w: how does the loss change if I change only this weight? <b>Backpropagation</b> computes all of them in one sweep, at about the cost of one or two forward passes.`,
      checkQuestion(
        'What does backpropagation compute?',
        'The derivative of the loss for every weight',
        ['The best weights directly', 'The prediction'],
        'The update itself is made by gradient descent.',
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
        'The derivative of a + b is 1 for both inputs.',
      ),
    ],
    [
      'Forward, then backward',
      `> f = (x·w + b − y)² with x = 2, w = 3, b = 1, y = 5
> Forward: x·w = 6, + b = 7, − y = 2, squared = 4
> Backward: start with 1. Square: 2·2 = 4. Subtract and add: still 4
> ∂f/∂b = 4. Multiply: ∂f/∂w = 4·x = 8 and ∂f/∂x = 4·w = 12`,
      checkQuestion('f = (x·w)², x = 1, w = 3. What is ∂f/∂w?', '6', ['9', '3'], '2·(x·w)·x = 2·3·1.'),
    ],
    [
      'When paths join',
      `If a value is used in two places, <b>add</b> the gradients that come back. This is the chain rule for several paths. It also explains why frameworks add gradients up, and why you must call <code>optimizer.zero_grad()</code> before each step.`,
      checkQuestion(
        'A value is used in two places. What happens to the two gradients?',
        'They are added',
        ['They are multiplied', 'The larger one wins'],
        'Both paths change the loss.',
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
        'Every weight has exactly one derivative.',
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
        'The gradient gets a direct road back.',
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
          ? 'z is positive, so the gradient passes unchanged.'
          : 'z is negative, so ReLU is flat here and nothing passes.',
        [z > 0 ? 0 : g, g * z],
      );
    },
    () => {
      const a = randNonZero(-5, 5),
        b = randNonZero(-5, 5),
        g = randNonZero(-4, 4);
      return numberProblem(
        `u = a·b with a = ${fmt(a)}, b = ${fmt(b)}. The gradient ∂L/∂u is ${fmt(g)}. What is ∂L/∂a?`,
        g * b,
        `Multiplication hands over the other factor: ${fmt(g)}·(${fmt(b)}) = ${fmt(g * b)}.`,
        [g * a, g, a * b],
      );
    },
    () => {
      const p = pick([0.5, 0.25, 0.9]),
        n = pick([5, 10]);
      return numberProblem(
        `Each layer multiplies the gradient by ${p}. What is left after ${n} layers?`,
        p ** n,
        `${p}<sup>${n}</sup> = ${fmt(p ** n, 6)}. ${p < 0.9 ? 'This is the vanishing gradient problem.' : 'Even 0.9 costs a lot over many layers.'}`,
        [p * n, p / n, 1 - p ** n],
        6,
      );
    },
    () => {
      const x = randNonZero(-3, 4),
        w = randNonZero(-3, 4),
        b = randInt(-3, 3),
        y = randInt(-4, 6),
        e = x * w + b - y;
      return numberProblem(
        `f = (x·w + b − y)² with x = ${fmt(x)}, w = ${fmt(w)}, b = ${fmt(b)}, y = ${fmt(y)}. What is ∂f/∂w?`,
        2 * e * x,
        `The bracket is ${fmt(e)}. 2·(${fmt(e)}) = ${fmt(2 * e)}. Times x: ${fmt(2 * e * x)}.`,
        [2 * e, e * x, 2 * e * w],
      );
    },
  ],
});
