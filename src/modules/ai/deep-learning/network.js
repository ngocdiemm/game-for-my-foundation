defineLesson({
  id: 'network',
  label: 'Network',
  title: 'Learn a heart',
  icon: '<path d="M8 9l12-2 12 10M8 9l12 18 12-10M8 25 20 7M8 25l12 2"/><circle cx="8" cy="9" r="2"/><circle cx="8" cy="25" r="2"/><circle cx="20" cy="7" r="2"/><circle cx="20" cy="27" r="2"/><circle cx="32" cy="17" r="2"/>',
  idea: 'Each hidden neuron draws a soft line. The <b>activation function</b> bends it, and the next layer combines the pieces into a shape. Without activations, many layers collapse into one linear map. The <b>universal approximation theorem</b> says one hidden layer can approximate any continuous function if it is wide enough. It does not say that training will find the weights, or that the model generalises. This network really trains in your browser with Adam and backprop.',
  medical:
    'On tables such as lab values, boosted trees often match or beat deep networks. Always include that baseline before you claim that deep learning was needed.',
  formula: 'h = tanh(W₁x + b₁),   p = σ(W₂h + b₂)',
  code: `import torch, torch.nn as nn
net = nn.Sequential(nn.Linear(2, 8), nn.Tanh(), nn.Linear(8, 1))
opt = torch.optim.Adam(net.parameters(), lr=0.05)
for epoch in range(600):
    loss = nn.functional.binary_cross_entropy_with_logits(
        net(X).squeeze(1), y)
    opt.zero_grad(); loss.backward(); opt.step()`,
  reading: [
    'Cybenko (1989), Approximation by superpositions of a sigmoidal function',
    'https://doi.org/10.1007/BF02551274',
  ],
  exercise: 'Train this network with 5 random seeds. Report mean and standard deviation, as a paper should.',
  quiz: {
    question: 'You remove all activation functions and add 10 layers. What can the network draw?',
    options: ['Only one straight boundary', 'A sharper heart', 'Any shape'],
    why: 'A product of matrices is just another matrix. Curves need nonlinearity.',
  },
  sections: [
    [
      'Why one neuron is not enough',
      `One neuron can only draw a straight line. The XOR problem (positive if exactly one of two inputs is on) cannot be separated by any line. Add a layer of neurons and it becomes easy.`,
      checkQuestion(
        'Why can one neuron not solve XOR?',
        'It can only draw one straight line',
        ['It has no bias', 'It needs more data'],
        'The two positive corners lie on opposite sides.',
      ),
    ],
    [
      'Layers',
      `= h = ReLU( W₁·x + b₁ )     ŷ = σ( W₂·h + b₂ )
- The <b>hidden layer</b> computes new features h.
- The last layer is a simple linear model on these features.
Each hidden neuron draws one line. Together they can enclose a region, even one shaped like a heart.`,
      checkQuestion(
        'What does a hidden layer compute?',
        'New features',
        ['The labels', 'The learning rate'],
        'The last layer is a linear model on these features.',
      ),
    ],
    [
      'Why the activation must bend',
      `Without it, W₂·(W₁·x) = (W₂W₁)·x is just one linear layer. The bend is what makes depth useful.
- <b>ReLU</b>: max(0, z), fast and the usual default
- <b>GELU</b>: a smooth version, common in transformers
- <b>tanh</b> and <b>sigmoid</b>: flat at the ends, so gradients become small`,
      checkQuestion('What does ReLU(−3) give?', '0', ['−3', '3'], 'max(0, −3) = 0.'),
    ],
    [
      'Count the parameters',
      `> 2 inputs, 8 hidden neurons, 1 output
> First layer: 2·8 weights + 8 biases = 24
> Second layer: 8·1 + 1 = 9. Total 33`,
      checkQuestion(
        'A layer has 4 inputs and 3 neurons. How many parameters, with biases?',
        '15',
        ['12', '7'],
        '4·3 weights + 3 biases.',
      ),
    ],
    [
      'What it can represent',
      `The <b>universal approximation theorem</b> says that one hidden layer with enough neurons can approximate any continuous function on a bounded region. It does not say how many neurons you need or that training will find them. Depth often needs far fewer.`,
      checkQuestion(
        'What does the universal approximation theorem not promise?',
        'That training finds the solution',
        ['That a solution exists', 'That one hidden layer can be enough'],
        'It is about what a network can represent.',
      ),
    ],
    [
      'Training well',
      `- Start with small random weights. If all are equal, all neurons learn the same thing.
- Standardise the inputs.
- Stop when the validation loss stops falling (<b>early stopping</b>).
- <b>Dropout</b> switches off random neurons during training.
- <b>Weight decay</b> keeps weights small.
- First check that your network can overfit 10 examples. If not, you have a bug.`,
      checkQuestion(
        'Your new network cannot overfit 10 examples. What do you suspect?',
        'A bug',
        ['Too little data', 'Too many epochs'],
        'Memorising 10 examples should always be easy.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'What happens if you remove all activation functions from a 10-layer network?',
        'It becomes one linear layer',
        ['It becomes more powerful', 'It trains 10 times better', 'It can still learn XOR'],
        'A product of matrices is one matrix.',
      ),
    () => {
      const z = [randNonZero(-4, 5), randNonZero(-4, 5)],
        v = [randNonZero(-3, 3), randNonZero(-3, 3)],
        b = randInt(-2, 2),
        r = Math.max(0, z[0]) * v[0] + Math.max(0, z[1]) * v[1] + b;
      return numberProblem(
        `Hidden values before ReLU: ${fmt(z[0])} and ${fmt(z[1])}. Output weights ${fmt(v[0])} and ${fmt(v[1])}, bias ${fmt(b)}. What is the output before the sigmoid?`,
        r,
        `ReLU gives ${Math.max(0, z[0])} and ${Math.max(0, z[1])}. Then ${Math.max(0, z[0])}·(${fmt(v[0])}) + ${Math.max(0, z[1])}·(${fmt(v[1])}) + ${fmt(b)} = ${fmt(r)}.`,
        [z[0] * v[0] + z[1] * v[1] + b, r - b],
      );
    },
    () => {
      const i = randInt(2, 20),
        h = randInt(4, 32),
        o = randInt(1, 5);
      return numberProblem(
        `${i} inputs, ${h} hidden neurons, ${o} output${o > 1 ? 's' : ''}, with biases. How many parameters?`,
        i * h + h + h * o + o,
        `${i}·${h} + ${h} = ${i * h + h}, and ${h}·${o} + ${o} = ${h * o + o}. Together ${i * h + h + h * o + o}.`,
        [i * h + h * o, i * h * o, i + h + o],
      );
    },
    () =>
      textProblem(
        'Training loss falls, but validation loss has been rising for 10 epochs. What should you do?',
        'Stop and keep the weights from the best validation epoch',
        ['Train much longer', 'Double the network size', 'Remove the validation set'],
        'The network has started to memorise. This is early stopping.',
      ),
  ],
});
