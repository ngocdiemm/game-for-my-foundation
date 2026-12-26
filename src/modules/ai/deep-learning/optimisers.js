defineLesson({
  id: 'optimisers',
  label: 'Optimisers',
  title: 'Momentum, Adam and schedules',
  icon: '<path d="M4 8c6 0 6 20 14 20s8-12 18-12"/><circle cx="18" cy="28" r="3"/>',
  idea: '<b>Momentum</b> remembers past gradients. <b>Adam</b> also gives each weight its own step size. A <b>schedule</b> warms up, then cools down. Together they make deep training work.',
  medical:
    'With only a few hundred scans, a small learning rate and few epochs of fine-tuning matter more than a clever architecture.',
  formula: 'm ← β₁m + (1 − β₁)g     v ← β₂v + (1 − β₂)g²     w ← w − η·m̂/(√v̂ + ε)',
  code: `import torch
opt = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.05)
sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=1000)
# loop: loss.backward(); opt.step(); sched.step(); opt.zero_grad()`,
  reading: ['Adam: A Method for Stochastic Optimization (paper)', 'https://arxiv.org/abs/1412.6980'],
  exercise: 'Implement Adam in 10 lines and compare it with SGD on a small network.',
  quiz: {
    question: 'The loss is NaN after a few steps of transformer training. What do you try first?',
    options: ['A smaller learning rate, warm-up and gradient clipping', 'A larger batch only', 'More layers'],
    why: 'NaN usually means that numbers became too large for the computer, because the steps were too big. A smaller learning rate, a slow warm-up and a limit on the gradient all keep the steps small. A larger batch alone sets no such limit, and more layers make training harder.',
  },
  sections: [
    [
      'The trouble with plain SGD',
      `In a long narrow valley the gradient points mostly across, not along. SGD jumps from wall to wall and moves forward slowly. A smaller learning rate stops the jumping, but then the way along the valley takes forever.`,
      checkQuestion(
        'What does SGD do in a narrow valley?',
        'It zigzags',
        ['It stops at once', 'It goes straight to the minimum'],
        'The walls of the valley are steep and its floor is almost flat, so the gradient points mostly sideways. Each step jumps to the other wall and back again. SGD still moves forward, but slowly and not in a straight line.',
      ),
    ],
    [
      'Momentum',
      `Keep a running average of gradients and step along it:
= v ← β·v + g     w ← w − η·v
Jumps across cancel, the direction along the valley adds up. With β = 0.9 a steady gradient grows up to 1/(1 − 0.9) = 10 times.
> v = 2, g = 1, β = 0.9: new v = 2.8`,
      checkQuestion(
        'v = 10, g = 0, β = 0.9. What is the new v?',
        '9',
        ['0', '10'],
        'Put the numbers into β·v + g: 0.9·10 + 0 = 9. Even without a new gradient the old movement goes on, like a rolling ball that slowly loses speed. The answer 0 forgets the past, and 10 forgets the factor β.',
      ),
    ],
    [
      'A step size for each weight',
      `Some weights get large gradients, others tiny ones. RMSProp keeps a running average of g² and divides by its root. So all weights move at a similar speed.
> Gradients 100 and 0.01, divided by their own size: both about 1`,
      checkQuestion(
        'A weight always gets huge gradients. What does RMSProp do?',
        'It shrinks its steps',
        ['It enlarges its steps', 'It freezes the weight'],
        'RMSProp divides each gradient by the usual size of the gradients of that weight. Huge gradients are divided by a large number, so the steps shrink to a normal size. The weight is not frozen, it just moves at a similar speed as the others.',
      ),
    ],
    [
      'Adam',
      `Adam = momentum + RMSProp, plus a correction at the start, because both averages begin at 0:
= m̂ = m/(1 − β₁ᵗ)     v̂ = v/(1 − β₂ᵗ)
> First step, g = 4: m = 0.4, v = 0.016, corrected 4 and 16
> Step = η·4/√16 = η
In the first step every weight moves by about η, whatever its gradient. AdamW applies weight decay separately from the gradient, which works better.`,
      checkQuestion(
        'Why does Adam correct m and v at the start?',
        'They begin at 0 and are too small',
        ['To save memory', 'To add noise'],
        'Both averages start at 0 and take in only a small part of each new gradient. With a first gradient of 4, m is only 0.4. Dividing by 1 − β₁ = 0.1 repairs this: 0.4/0.1 = 4. After many steps the correction is close to 1.',
      ),
    ],
    [
      'Schedules',
      `- Warm-up: raise η from 0 during the first steps, while the averages are still unreliable.
- Then lower it, often along a cosine curve.
Large steps explore, small steps settle.`,
      checkQuestion(
        'Why lower the learning rate near the end?',
        'To settle in the valley instead of bouncing',
        ['To train faster', 'To use more data'],
        'Every mini-batch gives a slightly noisy gradient. Near the minimum, large steps jump back and forth over the lowest point, while small steps can settle there. Small steps are not faster, so they come only at the end.',
      ),
      graphFigure({
        label: 'Learning rate with warm-up and cosine decay',
        x: [0, 100],
        y: [0, 1.1],
        curves: [[(t) => (t < 10 ? t / 10 : 0.5 * (1 + Math.cos((Math.PI * (t - 10)) / 90)))]],
      }),
    ],
    [
      'Batch size and clipping',
      `A batch 4 times larger halves the noise of the gradient. Then a larger learning rate is possible, but there are fewer steps per epoch.
Gradient clipping: if ‖g‖ is above a limit c, scale it to length c. The direction stays.
> ‖g‖ = 10, c = 1: multiply g by 0.1`,
      checkQuestion(
        '‖g‖ = 5 and the limit is 1. What does clipping do?',
        'It multiplies g by 0.2',
        ['It sets g to 0', 'It adds 1 to g'],
        'Clipping scales the gradient so that its length equals the limit: 1/5 = 0.2, and 0.2·5 = 1. All parts shrink by the same factor, so the direction stays the same. Setting g to 0 would throw the whole step away.',
      ),
    ],
  ],
  problems: [
    () => {
      const v = randInt(1, 9),
        g = randInt(-4, 4),
        b = pick([0.9, 0.5, 0.8]);
      return numberProblem(
        `Momentum: v = ${v}, g = ${fmt(g)}, β = ${b}. What is the new v = βv + g?`,
        b * v + g,
        `First keep a part of the old movement: ${b}·${v} = ${fmt(b * v)}. Then add the new gradient: ${fmt(b * v)} + ${fmt(g)} = ${fmt(b * v + g)}. ${g ? 'β belongs only to the old v, not to the new gradient.' : 'The gradient is 0, so the old movement simply fades a little.'}`,
        [v + g + (g ? 0 : 1), b * (v + g), g],
      );
    },
    () => {
      const b = pick([0.9, 0.99, 0.5, 0.8]);
      return numberProblem(
        `A constant gradient of 1 and β = ${b}. To which value does v = βv + g grow?`,
        1 / (1 - b),
        `v stops growing when a step no longer changes it: v = ${b}·v + 1. That means v·(1 − ${b}) = 1, so v = 1/${fmt(1 - b)} = ${fmt(1 / (1 - b))}. It is larger than a single gradient, because many past gradients add up.`,
        [1, b * 10],
      );
    },
    () => {
      const c = pick([1, 2]),
        k = pick([2, 4, 5, 10]);
      return numberProblem(
        `‖g‖ = ${c * k}, clipping at ${c}. By which factor is g multiplied?`,
        1 / k,
        `Clipping shortens the gradient to the limit. The factor is limit divided by length: ${c}/${c * k} = ${fmt(1 / k)}. Check: ${fmt(1 / k)}·${c * k} = ${c}. A factor above 1 would make the gradient longer, and that is not the aim.`,
        [k, c * k, 1 / k / 2],
      );
    },
    () => {
      const n = pick([6400, 12800, 3200]),
        b = pick([32, 64, 128]),
        e = randInt(2, 5);
      return numberProblem(
        `${n} images, batch size ${b}, ${e} epochs. How many update steps?`,
        (n / b) * e,
        `One epoch uses every image once, in groups of ${b}: ${n}/${b} = ${n / b} steps. With ${e} epochs: ${n / b}·${e} = ${(n / b) * e}. One step uses a whole batch, so do not count every image as a step.`,
        [n / b, n * e, b * e],
      );
    },
  ],
});
