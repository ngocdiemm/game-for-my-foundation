defineLesson({
  id: 'neuron',
  label: 'Neuron',
  title: 'One neuron decides',
  icon: '<path d="M4 8l12 7M4 26l12-7M28 17h8"/><circle cx="22" cy="17" r="6"/>',
  idea: 'A <b>neuron</b> multiplies each input by a <b>weight</b>, adds a <b>bias</b> and passes the sum z through an <b>activation function</b>. With a sigmoid, the output is a probability, and the whole unit is <b>logistic regression</b>. The sign of a weight says whether the input raises or lowers the risk. <b>Cross-entropy</b> loss punishes confident mistakes most. One neuron can only draw one straight boundary.',
  medical:
    'Many clinical risk scores are logistic regressions. A weight w means that one more unit of the input multiplies the odds by eʷ, which is the odds ratio doctors know.',
  formula: 'p = σ(w₁x₁ + w₂x₂ + b),   σ(z) = 1 / (1 + e⁻ᶻ)\nloss = −[ y·log p + (1 − y)·log(1 − p) ]',
  code: `import torch
model = torch.nn.Linear(2, 1)
loss_fn = torch.nn.BCEWithLogitsLoss()   # sigmoid + cross-entropy
loss = loss_fn(model(x).squeeze(1), y.float())
odds_ratio = model.weight.exp()`,
  reading: ['Rosenblatt (1958), The perceptron, Psychological Review', 'https://doi.org/10.1037/h0042519'],
  exercise:
    'Derive dL/dz for sigmoid with cross-entropy. The result is very simple. Why is that useful for training?',
  quiz: {
    question: 'A logistic risk model has weight 0.7 for "smoker" (0 or 1). What does that mean?',
    options: [
      'The odds are about 2 times higher for smokers, other inputs equal',
      'The risk is 70% for smokers',
      'Smoking causes 70% of the cases',
    ],
    why: 'e^0.7 ≈ 2.0. It is an odds ratio, not a probability, and by itself it does not prove causation.',
  },
  sections: [
    [
      'The smallest network',
      `An artificial <b>neuron</b> does two things.
= z = w₁x₁ + w₂x₂ + ... + b     (a dot product plus a bias)
= output = activation(z)
The weights say how important each input is. The bias shifts the point at which the neuron starts to fire.`,
      checkQuestion('w = (2, 1), x = (1, 3), b = −4. What is z?', '1', ['5', '9'], '2 + 3 − 4 = 1.'),
    ],
    [
      'Logistic regression',
      `Use the sigmoid as activation and you get a probability. This is <b>logistic regression</b>, a neuron with a statistical name.
= p = σ(w · x + b) = 1 / (1 + e⁻ᶻ)
> w = (1, −2), b = 0.5, x = (2, 1)
> z = 2 − 2 + 0.5 = 0.5, p = σ(0.5) ≈ 0.62`,
      checkQuestion(
        'What is logistic regression?',
        'A single neuron with a sigmoid',
        ['A tree with one split', 'A regression for lengths'],
        'Statisticians used it long before neural networks.',
      ),
    ],
    [
      'The decision border',
      `p = 0.5 exactly when w · x + b = 0. In two dimensions this is a straight line. Multiplying all weights by 10 leaves the line in place but makes the model more confident.`,
      checkQuestion(
        'w · x + b = 0. What probability does the neuron give?',
        '0.5',
        ['0', '1'],
        'σ(0) = 0.5, so the point lies on the border.',
      ),
    ],
    [
      'Cross-entropy loss',
      `= L = −[ y·ln p + (1 − y)·ln(1 − p) ]
> y = 1, p = 0.9: L = −ln 0.9 ≈ 0.105
> y = 1, p = 0.1: L = −ln 0.1 ≈ 2.303
Being confidently wrong is very expensive. The formula comes from maximum likelihood (see the statistics tier).`,
      checkQuestion(
        'y = 1. Which prediction has the largest loss?',
        'p = 0.01',
        ['p = 0.5', 'p = 0.99'],
        'Being confidently wrong is very expensive.',
      ),
    ],
    [
      'A beautiful gradient',
      `Apply the chain rule, and almost everything cancels:
= ∂L/∂z = p − y     ∂L/∂wⱼ = (p − y)·xⱼ     ∂L/∂b = p − y
> p = 0.62, y = 1, x = (2, 1): the gradient is (−0.76, −0.38), so both weights grow`,
      checkQuestion('p = 0.8, y = 1. What is ∂L/∂z?', '−0.2', ['0.8', '0.2'], 'It is simply p − y.'),
    ],
    [
      'Reading the weights',
      `e^w is an <b>odds ratio</b>. If w = 0.7 for smoking, smokers have e^0.7 ≈ 2 times the odds, with all other features fixed. That is why clinical papers like logistic regression. It says nothing about cause.
For more than two classes, use <b>softmax</b>: pᵢ = e^(zᵢ) / Σ e^(zⱼ).`,
      checkQuestion(
        'e^w = 1.5 for a risk factor. What does it mean?',
        'The odds are 1.5 times as high',
        ['The risk is 1.5%', 'The factor causes 1.5 cases'],
        'An odds ratio, with the other features fixed.',
      ),
    ],
  ],
  problems: [
    () => {
      const w = [randNonZero(-3, 3), randNonZero(-3, 3)],
        b = randInt(-2, 2),
        x = [randInt(-2, 3), randInt(-2, 3)],
        z = w[0] * x[0] + w[1] * x[1] + b;
      return numberProblem(
        `w = (${w.map((v) => fmt(v)).join(', ')}), b = ${fmt(b)}, x = (${x.map((v) => fmt(v)).join(', ')}). What is z?`,
        z,
        `${fmt(w[0])}·(${fmt(x[0])}) + ${fmt(w[1])}·(${fmt(x[1])}) + ${fmt(b)} = ${fmt(z)}.`,
        [z - b, z - 2 * b],
      );
    },
    () => {
      const z = pick([-3, -2, -1, 0, 1, 2, 3]);
      return numberProblem(
        `z = ${fmt(z)}. What is σ(z)?`,
        sigmoid(z),
        `1/(1 + e<sup>${fmt(-z)}</sup>) = ${sigmoidText(z)}. ${z ? `It is ${z > 0 ? 'above' : 'below'} 0.5 because z is ${z > 0 ? 'positive' : 'negative'}.` : 'z = 0 is exactly the border.'}`,
        [1 - sigmoid(z), Math.exp(z), 0.5 + z / 10],
        3,
      );
    },
    () => {
      const p = pick([0.5, 0.9, 0.1, 0.8]);
      return numberProblem(
        `The true label is 1, and the model says p = ${p}. What is the cross-entropy loss?`,
        -Math.log(p),
        `−ln ${p} = ${fmt(-Math.log(p))}.`,
        [1 - p, -Math.log(1 - p) === -Math.log(p) ? 1 : -Math.log(1 - p), p],
      );
    },
    () => {
      const p = pick([0.2, 0.6, 0.7, 0.9]),
        y = randInt(0, 1),
        x = randInt(1, 4);
      return numberProblem(
        `p = ${p}, true label y = ${y}, input x = ${x}. What is ∂L/∂w for cross-entropy?`,
        (p - y) * x,
        `(p − y)·x = (${p} − ${y})·${x} = ${fmt((p - y) * x)}.`,
        [p - y, (y - p) * x, p * x],
      );
    },
  ],
});
