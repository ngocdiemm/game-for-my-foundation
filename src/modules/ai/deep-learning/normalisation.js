defineLesson({
  id: 'normalisation',
  label: 'Norm, dropout',
  title: 'Keep the values in range',
  icon: '<path d="M4 30h32M20 30V6"/><path d="M5 27c9 0 9-18 15-18s6 18 15 18"/><path d="M11 33h18"/>',
  idea: 'While a network learns, the size of its inner values keeps changing. <b>Normalisation layers</b> bring them back to mean 0 and SD 1 in every step, so training is faster and more stable. <b>Dropout</b> and <b>early stopping</b> solve another problem: they fight overfitting.',
  medical:
    '3D scans are so large that often only one or two fit into a batch. The batch mean is then very unreliable, so medical networks often use instance or group norm.',
  formula: 'x̂ = (x − μ)/√(σ² + ε)     output = γ·x̂ + β',
  code: `from torch import nn
block = nn.Sequential(nn.Linear(256, 256), nn.BatchNorm1d(256),
                      nn.ReLU(), nn.Dropout(0.1))
block.train()   # batch mean and SD, dropout on
block.eval()    # stored mean and SD, dropout off`,
  reading: READ_D2L,
  exercise:
    'Train a small network with batch norm. Then predict one patient alone and together with 31 others, first in training mode and then after model.eval(). Compare the results.',
  quiz: {
    question:
      'A network with batch norm gives a different result for a patient depending on who else is in the batch. Why?',
    options: [
      'It is still in training mode',
      'Its learning rate is too large',
      'Its weights were never trained',
    ],
    why: 'In training mode batch norm uses the mean and SD of the current batch, so the other patients influence the result. In test mode it uses stored values that never change. Call model.eval() before you predict.',
  },
  sections: [
    [
      'Why normalise inside the network',
      `You already standardise the inputs, so that age and blood pressure have a similar size. But a deep layer does not see these inputs. It sees the outputs of the layer before, and those change with every training step: today around 3, soon around 40.
A <b>normalisation layer</b> sits between the layers and brings the values back to mean 0 and SD 1. Each layer then gets inputs of a steady size, and larger learning rates become possible.`,
      checkQuestion(
        'The inputs are standardised. Why can the values in layer 10 still be far too large?',
        'The layers before it change their size',
        ['Standardised inputs grow by themselves', 'Layer 10 sees the raw inputs'],
        'Layer 10 receives what layer 9 puts out, not the inputs themselves. Every layer multiplies by its weights, and these change in training. So values can grow on the way, although the inputs had a good size.',
      ),
    ],
    [
      'Batch norm step by step',
      `<b>Batch norm</b> looks at one feature over all examples of the batch:
- take the mean μ
- take the SD σ (the square root of the average squared distance to μ)
- compute x̂ = (x − μ)/σ
> Four patients have the values 2, 2, 6, 6
> μ = 4. Each value is 2 away from it, so σ = 2
> x̂ = −1, −1, 1, 1
In code a tiny ε is added to σ², so that we never divide by 0.`,
      checkQuestion(
        'A feature has batch mean 10 and SD 5. What does batch norm make of the value 20?',
        '2',
        ['10', '4'],
        'First subtract the mean: 20 − 10 = 10. Then divide by the SD: 10/5 = 2. So the value lies 2 SD above the mean. If you stop at 10, you forgot to divide. 20/5 = 4 forgets the mean.',
      ),
    ],
    [
      'Scale and shift: γ and β',
      `Mean 0 and SD 1 are not always best for the next layer. So batch norm ends with two learned numbers per feature:
= output = γ·x̂ + β
γ (gamma) sets the spread, β (beta) sets the mean. They start at γ = 1 and β = 0, and training changes them.
> x̂ = −1, γ = 3, β = 5: output = 3·(−1) + 5 = 2
The spread is now chosen by two numbers, not by the accidents of all earlier layers.`,
      checkQuestion(
        'After normalisation x̂ = 2. The layer has learned γ = 3 and β = 1. What comes out?',
        '7',
        ['9', '6'],
        'First scale, then shift: 3·2 = 6, and 6 + 1 = 7. Adding before multiplying would give 3·(2 + 1) = 9, which is the wrong order. The answer 6 forgets the shift β.',
      ),
    ],
    [
      'Training mode and test mode',
      `In training, μ and σ come from the current batch. In the clinic there may be only one patient, and a mean of one value says nothing. So during training batch norm also keeps a <b>running average</b> of μ and σ. At test time these stored values are used:
> Stored μ = 4, σ = 2. One new patient has x = 7
> x̂ = (7 − 4)/2 = 1.5, whoever else is examined today
In PyTorch you switch with model.train() and model.eval().`,
      checkQuestion(
        'What does batch norm use at test time?',
        'Averages stored during training',
        ['The mean of the current batch', 'The mean of the test labels'],
        'A patient must get the same answer alone or in a group. Fixed values from training make this possible. The mean of the current batch would change the result whenever other patients are in it.',
      ),
    ],
    [
      'Layer norm and group norm',
      `Batch norm needs a large batch. Other versions take the mean and SD inside <b>one example</b>, so the batch size plays no role, and training and test work alike:
- <b>Layer norm</b>: over all features of one example. Transformers do this for each token.
- <b>Group norm</b>: over a group of channels of one image
- <b>Instance norm</b>: over each single channel of one image
> One token with features 1, 3, 5, 7: layer norm uses μ = 4`,
      checkQuestion(
        'Every batch holds only one patient. Which method works just as well as with a large batch?',
        'Layer norm',
        ['Batch norm', 'None of them'],
        'Layer norm takes its mean over the features of a single example, so other patients are not needed. Batch norm takes it over the batch, and a mean from one patient is far too unreliable.',
      ),
    ],
    [
      'Dropout and early stopping',
      `Two tools against <b>overfitting</b>:
- <b>Dropout</b>: in each training step every neuron is set to 0 with probability p. No neuron can rely on one partner. The kept values are divided by 1 − p, so the average stays the same. At test time all neurons work.
- <b>Early stopping</b>: watch the validation loss and keep the weights from its best epoch.
> Value 6, p = 0.5, neuron kept: 6/0.5 = 12
> On average: half of 12 and half of 0 = 6`,
      checkQuestion(
        'When does dropout switch neurons off?',
        'Only during training',
        ['Only at test time', 'In training and at test time'],
        'Dropout makes learning harder on purpose, so that the network does not depend on single neurons. At test time we want the full network and the same answer every time, so nothing is switched off.',
      ),
    ],
  ],
  problems: [
    () => {
      const m = randInt(2, 8),
        s = randInt(1, 4),
        z = pick([-2, -1, 1, 2]),
        x = m + z * s;
      return numberProblem(
        `A feature has batch mean ${m} and SD ${s}. What does batch norm make of x = ${fmt(x)}, before γ and β?`,
        z,
        `Subtract the mean, then divide by the SD: (${fmt(x)} − ${m})/${s} = ${fmt(z * s)}/${s} = ${fmt(z)}. The value lies ${z < 0 ? 'below' : 'above'} the mean, so the result is ${z < 0 ? 'negative' : 'positive'}.`,
        [z * s, -z, m],
      );
    },
    () => {
      const x = pick([-2, -1, 1, 2]),
        g = randInt(2, 5),
        b = randInt(1, 6);
      return numberProblem(
        `After normalisation x̂ = ${fmt(x)}. The layer has learned γ = ${g} and β = ${b}. What is the output?`,
        g * x + b,
        `The output is γ·x̂ + β: first scale, then shift. ${g}·${x < 0 ? `(${fmt(x)})` : x} = ${fmt(g * x)}, and adding ${b} gives ${fmt(g * x + b)}. Adding β before you multiply would scale the shift too.`,
        [g * (x + b), g * x, x + b],
      );
    },
    () => {
      const p = pick([0.2, 0.5, 0.75]),
        x = randInt(1, 6) * 3,
        v = x / (1 - p);
      return numberProblem(
        `Dropout with p = ${p}. A neuron with value ${x} is kept in this training step. What is its scaled value?`,
        v,
        `A kept value is divided by the chance to be kept, 1 − ${p} = ${fmt(1 - p)}. So ${x}/${fmt(1 - p)} = ${fmt(v)}. It must grow, because it makes up for the neurons that were switched off.`,
        [x, x * (1 - p), x / p],
      );
    },
    () => {
      const best = randInt(2, 4),
        low = randInt(20, 40),
        losses = [1, 2, 3, 4, 5, 6].map((e) => (low + 6 * Math.abs(e - best)) / 100);
      return numberProblem(
        `Validation loss after epochs 1 to 6: ${losses.map((v) => fmt(v)).join(', ')}. The training loss falls all the time. From which epoch do you keep the weights?`,
        best,
        `The lowest validation loss is ${fmt(low / 100)}, after epoch ${best}. From then on it rises although the training loss still falls, so the network has started to memorise. The last epoch is not the best one here.`,
        [6, 1, best + 1],
      );
    },
  ],
});
