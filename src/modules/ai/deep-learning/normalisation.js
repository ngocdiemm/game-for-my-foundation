defineLesson({
  id: 'normalisation',
  label: 'Init, norm',
  title: 'Keep the signal alive',
  icon: '<path d="M4 18h5l3-10 5 20 5-20 5 20 3-10h6"/>',
  idea: 'In a deep network signals must neither fade nor explode. Good <b>initial weights</b>, <b>normalisation layers</b> and <b>residual connections</b> keep their size stable. <b>Dropout</b> fights overfitting.',
  medical:
    '3D scans allow only one or two images per batch. Batch norm then works badly, so medical networks often use instance or group norm.',
  formula: 'x̂ = (x − μ)/√(σ² + ε)     output = γ·x̂ + β',
  code: `from torch import nn
block = nn.Sequential(nn.Linear(256, 256), nn.LayerNorm(256),
                      nn.GELU(), nn.Dropout(0.1))
nn.init.kaiming_normal_(block[0].weight)`,
  reading: READ_D2L,
  exercise:
    'Send random data through 50 linear layers with weights of SD 0.01, 1 and 1/√n. Watch the size of the output.',
  quiz: {
    question:
      'A network with batch norm gives a different result for a patient depending on who else is in the batch. Why?',
    options: ['It is still in training mode', 'The labels are wrong', 'The kernel is too large'],
    why: 'At test time the stored averages must be used: call model.eval().',
  },
  sections: [
    [
      'Why the start matters',
      `If all weights are equal, all neurons of a layer learn the same thing. So start with random values. But how large? The variance of a sum of n terms is n times larger:
= Var(z) = n·Var(w)·Var(x)
Choose Var(w) = 1/n and the size stays the same.`,
      checkQuestion(
        'A layer has 400 inputs. Which SD for the weights keeps the signal stable?',
        '0.05',
        ['1', '0.0025'],
        '√(1/400) = 1/20.',
      ),
    ],
    [
      'Xavier and He',
      `- Xavier: Var(w) = 2/(n_in + n_out), for tanh and sigmoid
- He: Var(w) = 2/n_in, for ReLU, because ReLU sets half of the signal to 0
> n = 200 inputs with ReLU: Var(w) = 0.01, SD 0.1
With a wrong factor of 0.5 per layer, after 20 layers only a millionth is left.`,
      checkQuestion(
        'Why does He initialisation use 2/n and not 1/n?',
        'ReLU removes half of the signal',
        ['There are two classes', 'It has two layers'],
        'The factor 2 brings it back.',
      ),
    ],
    [
      'Batch norm',
      `For each feature: subtract the mean of the batch, divide by its SD, then scale with learned γ and shift with β.
> Values 2, 4, 6 with mean 4 and SD 1.63: −1.22, 0, 1.22
Training becomes faster and allows larger learning rates. At test time stored averages are used, so the result does not depend on the batch.`,
      checkQuestion(
        'What does batch norm use at test time?',
        'Averages stored during training',
        ['The current batch', 'Nothing'],
        'One patient alone must get a stable answer.',
      ),
    ],
    [
      'Layer norm',
      `Instead of one feature over the batch, normalise all features of one example. Then the batch size plays no role. Transformers use layer norm. Group norm and instance norm are versions for images.`,
      checkQuestion(
        'Batch size 1. Which normalisation still works in training?',
        'Layer norm',
        ['Batch norm', 'None'],
        'It needs only a single example.',
      ),
    ],
    [
      'Residual connections',
      `= y = x + f(x)
The block learns only the change. If f is 0, the signal passes through unchanged, so adding layers does no harm. The derivative is 1 + f′(x): the 1 is a road without tolls for the gradient. With this trick ResNets went from about 20 to 152 layers.`,
      checkQuestion(
        'f′(x) = 0 in a residual block. What reaches the layers below?',
        'The full gradient',
        ['No gradient', 'Half of the gradient'],
        'The path x has derivative 1.',
      ),
    ],
    [
      'Dropout and early stopping',
      `Dropout sets each neuron to 0 with probability p during training, and scales the others by 1/(1 − p). No neuron can rely on a single partner. At test time all are active. Early stopping keeps the weights from the epoch with the best validation loss.
> Value 6, p = 0.5, neuron kept: 12`,
      checkQuestion(
        'When is dropout active?',
        'Only during training',
        ['Only at test time', 'Always'],
        'Predictions should not be random.',
      ),
    ],
  ],
  problems: [
    () => {
      const s = pick([10, 20, 25, 50]);
      return numberProblem(
        `A linear layer has ${s * s} inputs. Which SD 1/√n keeps the signal stable?`,
        1 / s,
        `1/√${s * s} = 1/${s}.`,
        [1 / s / s, 1, (1 / s) * 2],
        4,
      );
    },
    () => {
      const n = pick([50, 100, 200, 400]);
      return numberProblem(
        `He initialisation for ${n} inputs. What is Var(w)?`,
        2 / n,
        `2/${n}.`,
        [1 / n, Math.sqrt(2 / n), n / 2],
        4,
      );
    },
    () => {
      const m = randInt(2, 8),
        s = randInt(1, 4),
        z = pick([-2, -1, 1, 2]);
      return numberProblem(
        `Batch mean ${m}, SD ${s}. What does x = ${m + z * s} become, before γ and β?`,
        z,
        `(${fmt(m + z * s)} − ${m})/${s}.`,
        [z * s === z ? z + 1 : z * s, -z, m],
      );
    },
    () => {
      const p = pick([0.2, 0.5, 0.75]),
        x = randInt(1, 6) * 3;
      return numberProblem(
        `Dropout p = ${p}. A neuron with value ${x} is kept. What is its scaled value?`,
        x / (1 - p),
        `${x}/(1 − ${p}).`,
        [x, x * (1 - p), x / p],
      );
    },
  ],
});
