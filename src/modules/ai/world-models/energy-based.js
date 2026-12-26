defineLesson({
  id: 'energy-based',
  label: 'Energy',
  title: 'Low energy means "fits together"',
  icon: '<path d="M4 8c4 20 9 20 13 8 3-9 6 12 9 12 4 0 6-10 10-20"/><circle cx="26" cy="24" r="2.500"/>',
  idea: 'An <b>energy-based model</b> gives a number to a pair (x, y): low if they fit, high if not. No probabilities are needed, and several answers can be good. A <b>latent variable</b> picks one of them. JEPA is built on this view.',
  medical:
    'After one scan several courses of a disease are possible. A single average forecast would describe a patient who does not exist.',
  formula: 'F(x, y) = min over z of E(x, y, z)     p(y | x) ∝ e^(−F(x, y))',
  code: `y = torch.randn(2, requires_grad=True)
opt = torch.optim.SGD([y], lr=0.1)
for _ in range(100):          # inference = walk downhill in y
    opt.zero_grad(); energy(x, y).backward(); opt.step()`,
  reading: [
    'A Path Towards Autonomous Machine Intelligence (LeCun, 2022)',
    'https://openreview.net/forum?id=BZ5a1r-kVsf',
  ],
  exercise: 'Draw an energy over y for a coin that lands on 0 or 1. Where are the valleys?',
  quiz: {
    question: 'The energy is low for every pair (x, y). What happened?',
    options: ['The model has collapsed', 'The model is perfect', 'The learning rate is too small'],
    why: 'An energy that is flat cannot tell good from bad.',
  },
  sections: [
    [
      'Energy instead of probability',
      `E(x, y) measures how badly x and y fit together.
> x = first half of a video, y = second half
> True continuation: low energy. A continuation in which the cup flies away: high energy
To answer, search for the y with the lowest energy.`,
      checkQuestion(
        'What does a high energy mean?',
        'x and y do not fit',
        ['x and y fit well', 'x is large'],
        'Like a ball high up on a hill.',
      ),
    ],
    [
      'Why avoid probabilities?',
      `Probabilities must add up to 1. For all possible videos that sum cannot be computed. Energies have no such duty. If you need probabilities:
= p(y | x) = e^(−E(x, y)) / Z
Z is the sum over all y, and that is the hard part.`,
      checkQuestion(
        'What makes p(y | x) hard to compute?',
        'The sum Z over all y',
        ['The minus sign', 'The exponential'],
        'Energies alone avoid it.',
      ),
    ],
    [
      'Several valleys',
      `A car at a crossing may turn left or right. An energy can have two valleys. A model with squared error gives one answer, the middle: straight into the wall.`,
      checkQuestion(
        'Left (−1) and right (+1) are equally likely. What does a squared error model predict?',
        '0',
        ['−1', '1'],
        'The mean, which never happens.',
      ),
      graphFigure({
        label: 'An energy with two valleys',
        x: [-2, 2],
        y: [0, 3],
        curves: [[(y) => (y * y - 1) ** 2 * 0.9 + 0.15]],
        points: [
          [-1, 0.15, 'left'],
          [1, 0.15, 'right'],
        ],
      }),
    ],
    [
      'Latent variables',
      `Let z hold what x cannot tell, for example "turns left". For each z the predictor gives one clear answer:
= F(x, y) = min over z of E(x, y, z)
z must be limited. If it may hold everything, it simply copies y, and every y has low energy.`,
      checkQuestion(
        'Why must z carry little information?',
        'Otherwise it copies the answer',
        ['To save memory', 'z must be positive'],
        'Then the energy is low everywhere: collapse.',
      ),
    ],
    [
      'Two ways to train',
      `Pushing down the energy of true pairs is easy. But what keeps the rest up?
- Contrastive: push up the energy of wrong pairs. In high dimensions there are far too many of them.
- Regularised: limit how much space can have low energy, for example with variance and covariance terms.
JEPA uses the second way.`,
      checkQuestion(
        'Training only lowers the energy of true pairs. What may happen?',
        'Energy becomes low everywhere',
        ['Energy becomes high everywhere', 'Nothing bad'],
        'Nothing pushes back.',
      ),
    ],
    [
      'JEPA as an energy',
      `= E(x, y) = ‖ predictor(enc(x), z) − enc(y) ‖²
The energy is the prediction error in representation space. Planning becomes energy minimisation: search for the actions with the lowest total cost. Diffusion models fit here as well: their score is the negative gradient of an energy with respect to x.`,
      checkQuestion(
        'What is the energy of a JEPA?',
        'The prediction error between two vectors',
        ['The electricity it needs', 'The number of pixels'],
        'Low error means that x and y fit.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(0, 2),
        b = a + randInt(1, 3);
      return numberProblem(
        `Two answers have the energies ${a} and ${b}. What is p of the first, e^(−E)/Z?`,
        1 / (1 + Math.exp(a - b)),
        `1/(1 + e^(−${b - a})).`,
        [1 / (1 + Math.exp(b - a)), b / (a + b) === 1 ? 0.5 : b / (a + b), 0.5],
        3,
      );
    },
    () => {
      const p = [randInt(0, 4), randInt(0, 4)],
        y = [p[0] + randInt(0, 2), p[1] + randInt(1, 3)];
      const e = (p[0] - y[0]) ** 2 + (p[1] - y[1]) ** 2;
      return numberProblem(
        `Prediction ${vectorText(p)}, target ${vectorText(y)}. What is the energy ‖ẑ − z‖²?`,
        e,
        `Add the squared differences.`,
        [Math.abs(p[0] - y[0]) + Math.abs(p[1] - y[1]), e * e + 1, Math.sqrt(e)],
      );
    },
    () => {
      const e = shuffle([randInt(1, 3), randInt(4, 6), randInt(7, 9)]);
      const i = e.indexOf(Math.min(...e));
      return textProblem(
        `Energies: y₁ → ${e[0]}, y₂ → ${e[1]}, y₃ → ${e[2]}. Which answer does the model give?`,
        'y' + '₁₂₃'[i],
        ['y₁', 'y₂', 'y₃'],
        'The lowest energy fits best.',
      );
    },
    () => {
      const z = [randInt(3, 9), randInt(1, 2), randInt(3, 9)];
      return numberProblem(
        `E(x, y, z) is ${z.join(', ')} for three values of z. What is F(x, y)?`,
        Math.min(...z),
        'Take the smallest value over z.',
        [Math.max(...z), (z[0] + z[1] + z[2]) / 3],
      );
    },
  ],
});
