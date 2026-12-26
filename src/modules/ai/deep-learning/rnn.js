defineLesson({
  id: 'rnn',
  label: 'RNN, LSTM',
  title: 'Networks with a memory',
  icon: '<circle cx="20" cy="20" r="7"/><path d="M14 15c-6-14 18-14 12 0M20 34v-7M27 20h8"/><path d="m28 10-2 5-4-3"/>',
  idea: 'A <b>recurrent network</b> reads a sequence step by step and carries a hidden state along. Gradients fade over long times, so <b>LSTM</b> and <b>GRU</b> add gates that decide what to keep.',
  medical:
    'Vital signs in intensive care arrive every minute for days. Recurrent networks read them as a stream and update a risk score.',
  formula: 'hₜ = tanh(W·hₜ₋₁ + U·xₜ + b)',
  code: `import torch
from torch import nn
lstm = nn.LSTM(input_size=8, hidden_size=64, batch_first=True)
x = torch.randn(4, 120, 8)       # 4 patients, 120 minutes, 8 signals
out, (h, c) = lstm(x)
print(out.shape, h.shape)`,
  reading: READ_D2L,
  exercise: 'Train a small GRU to predict the next letter of a text.',
  quiz: {
    question: 'Why did transformers replace RNNs for text?',
    options: [
      'They train in parallel and connect far apart words directly',
      'They need no data',
      'They have no weights',
    ],
    why: 'An RNN must finish step 1 before step 2.',
  },
  sections: [
    [
      'One network, many steps',
      `At each time the network gets the new input and its own last state:
= hₜ = tanh(W·hₜ₋₁ + U·xₜ + b)
The weights are the same at every step, so sequences of any length fit. The state is a summary of everything so far.
> h = 0, x = 1, W = 0.5, U = 2, b = 0: h = tanh(2) ≈ 0.96`,
      checkQuestion(
        'A sequence is twice as long. How many more weights does an RNN need?',
        'None',
        ['Twice as many', 'One more layer'],
        'The same weights are used at each step.',
      ),
    ],
    [
      'Shapes of tasks',
      `- Many to one: ECG → diagnosis
- One to many: image → caption
- Many to many, same length: a label for every minute
- Many to many, other length: translation, with an encoder and a decoder`,
      checkQuestion(
        '24 hours of vital signs → risk of sepsis. Which shape?',
        'Many to one',
        ['One to many', 'One to one'],
        'A sequence goes in, one number comes out.',
      ),
    ],
    [
      'Backprop through time',
      `Unroll the network: 100 steps become 100 layers with shared weights. The gradient is multiplied by W and the slope of tanh at each step.
> Factor 0.9 per step: after 50 steps 0.005
> Factor 1.1 per step: after 50 steps 117
So a plain RNN forgets what happened long ago, or training explodes.`,
      checkQuestion(
        'The factor per step is 0.5. What is left of the gradient after 10 steps?',
        'About 0.001',
        ['0.05', '5'],
        '0.5¹⁰ ≈ 0.00098.',
      ),
    ],
    [
      'LSTM: a memory with gates',
      `An LSTM has an extra cell state c, a conveyor belt through time. Gates are numbers between 0 and 1:
- Forget gate f: how much of the old memory stays
- Input gate i: how much new information enters
- Output gate o: what is shown
= cₜ = f·cₜ₋₁ + i·c̃
> f = 1, i = 0: the memory is copied without loss`,
      checkQuestion(
        'c = 5, f = 0.8, i = 0.5, c̃ = 2. What is the new c?',
        '5',
        ['7', '4'],
        '0.8·5 + 0.5·2 = 5.',
      ),
    ],
    [
      'GRU',
      `A gated recurrent unit has only two gates and no extra cell. It has fewer weights and is often as good. For small medical datasets that is an advantage.
= hₜ = (1 − z)·hₜ₋₁ + z·h̃`,
      checkQuestion(
        'In a GRU z = 0. What happens to the state?',
        'It stays as it was',
        ['It is erased', 'It becomes the input'],
        'The whole old state is kept.',
      ),
    ],
    [
      'Limits and successors',
      `RNNs work one step after another, which wastes the power of GPUs. And the whole past must fit into one vector. Attention solved the second problem, transformers both. New state space models such as Mamba return to recurrence, but in a form that can be computed in parallel.`,
      checkQuestion(
        'What is the bottleneck in an RNN encoder-decoder?',
        'One vector must hold the whole input',
        ['Too many weights', 'The softmax'],
        'Long sentences do not fit into it.',
      ),
    ],
  ],
  problems: [
    () => {
      const c = randInt(1, 8),
        f = pick([0, 0.5, 1, 0.9]),
        i = pick([0, 0.5, 1]),
        n = randInt(1, 6);
      return numberProblem(
        `LSTM: c = ${c}, f = ${f}, i = ${i}, new content ${n}. What is the new c?`,
        f * c + i * n,
        `${f}·${c} + ${i}·${n}.`,
        [c + n, f * c === f * c + i * n ? c + 1 : f * c, i * n === f * c + i * n ? n + 2 : i * n],
      );
    },
    () => {
      const k = pick([0.5, 0.8, 0.9]),
        n = pick([5, 10, 20]);
      return numberProblem(
        `Each step multiplies the gradient by ${k}. What is left after ${n} steps?`,
        k ** n,
        `${k} to the power ${n}.`,
        [k / n, 1 - k ** n, k * k],
        4,
      );
    },
    () => {
      const i = pick([4, 8, 10]),
        h = pick([16, 32]);
      return numberProblem(
        `Plain RNN: ${i} inputs, ${h} hidden units. How many weights and biases in the step for h?`,
        h * h + h * i + h,
        `${h}·${h} + ${h}·${i} + ${h}.`,
        [h * i + h, h * h, h * h + h * i],
        0,
      );
    },
    () => {
      const z = pick([0.25, 0.5, 0.9]),
        a = randInt(1, 6),
        b = randInt(1, 6) + 6;
      return numberProblem(
        `GRU: old state ${a}, candidate ${b}, z = ${z}. What is the new state?`,
        (1 - z) * a + z * b,
        `${fmt(1 - z)}·${a} + ${z}·${b}.`,
        [a + b, z * a + (1 - z) * b === (1 - z) * a + z * b ? a : z * a + (1 - z) * b],
      );
    },
  ],
});
