defineLesson({
  id: 'descent',
  label: 'Descent',
  title: 'Down the foggy hill',
  icon: '<path d="M5 6c4 30 26 30 30 0"/><circle cx="11" cy="15" r="3"/>',
  idea: '<b>Gradient descent</b> trains almost every modern model. Measure the slope of the loss, then step against it. The <b>learning rate</b> sets the step size. Too small is slow and can stop in a <b>local minimum</b>. Too large jumps over the valley or diverges. Large steps first and small steps later often work, which is the idea behind <b>learning rate schedules</b>. Real training estimates the gradient from small batches (SGD), and Adam adapts the step for each weight.',
  medical:
    'Medical datasets are often small, so models are commonly <b>fine-tuned</b> from pretrained weights with a small learning rate, to keep what they already know.',
  formula: 'w ← w − η · dL/dw',
  code: `w, lr = 2.1, 0.6
for step in range(15):
    grad = w**3 - 2*w + 0.3
    w -= lr * grad
    if step == 0: lr = 0.3   # a very simple schedule`,
  reading: [
    'Kingma and Ba (2014), Adam: A Method for Stochastic Optimization',
    'https://arxiv.org/abs/1412.6980',
  ],
  exercise:
    'Add momentum to the code. Find a start point where momentum escapes the local minimum and plain descent does not.',
  quiz: {
    question: 'The training loss keeps jumping up and down around a value. What should you try first?',
    options: ['Lower the learning rate', 'Raise the learning rate', 'Add more layers'],
    why: 'The loss jumps because each step is so long that it lands on the other side of the valley. With a smaller learning rate the steps can settle near the bottom. A larger one would make the jumps worse.',
  },
  sections: [
    [
      'The goal of training',
      `The <b>loss</b> L(w) says how bad the model is with weights w. Training searches for the w with the lowest loss. For most models no formula gives the answer, so we walk.`,
      checkQuestion(
        'What does training search for?',
        'The weights with the lowest loss',
        ['The largest gradient', 'The best patient'],
        'The loss measures how wrong the predictions are, so training looks for the weights that make it as small as possible. The gradient is only the tool that shows the way. It becomes 0 at the lowest point, not large.',
      ),
    ],
    [
      'One step',
      `The gradient points uphill. Go the other way:
= w ← w − η · L′(w)
η is the <b>learning rate</b>, the size of the step.
> L(w) = w², so L′(w) = 2w. Start at w = 4 with η = 0.1
> Step 1: 4 − 0.1·8 = 3.2
> Step 2: 3.2 − 0.1·6.4 = 2.56
> Every step multiplies w by 0.8, so it approaches 0`,
      checkQuestion(
        'L(w) = w², w = 5, η = 0.1. What is the next w?',
        '4',
        ['6', '4.5'],
        'For w² the slope is 2w, here 2·5 = 10. Multiply it by the learning rate: 0.1·10 = 1. Then step against the slope: 5 − 1 = 4. Adding instead gives 6, which is uphill.',
      ),
    ],
    [
      'Choose the learning rate',
      `- Too small: training takes forever.
- Good: the loss falls quickly and settles.
- Too large: it jumps over the valley. For w², η = 1 jumps from 4 to −4 and back, and anything larger explodes.
Try values like 0.1, 0.01, 0.001 and look at the loss curve. A <b>schedule</b> starts with larger steps and lowers them later.`,
      checkQuestion(
        'The loss explodes to infinity after 3 steps. What do you change?',
        'Lower the learning rate',
        ['Raise the learning rate', 'Train longer'],
        'The steps are so long that each one lands higher on the other side of the valley. So the slope gets steeper and the next step even longer, until the loss explodes. Smaller steps stop this, but training longer would not.',
      ),
    ],
    [
      'Stochastic gradient descent',
      `Computing the gradient on a million patients for one step is wasteful. Take a random <b>mini-batch</b>, for example 32 patients. The gradient becomes noisy but cheap. One pass over all the data is an <b>epoch</b>.
> 6,400 patients, batch size 64: 100 steps per epoch`,
      checkQuestion(
        '1,000 patients, batch size 50. How many steps are in one epoch?',
        '20',
        ['50', '1,000'],
        'One epoch means that every patient is used once. Each step takes 50 patients, so 1,000/50 = 20 steps are needed. The 50 is the size of one batch, not the number of steps.',
      ),
    ],
    [
      'Momentum and Adam',
      `<b>Momentum</b> keeps a running average of past gradients, like a heavy ball that rolls through small bumps. <b>Adam</b> also gives each weight its own step size, based on how large its gradients usually are. <b>AdamW</b>, a version with cleaner weight decay, is the usual choice for transformers.`,
      checkQuestion(
        'What does momentum do?',
        'It keeps a running average of past gradients',
        ['It raises the learning rate each step', 'It removes bad data'],
        'Averaging the past gradients keeps the general direction and smooths out sudden changes. A heavy ball rolls in the same way: small bumps hardly stop it. The learning rate itself is not changed by momentum.',
      ),
    ],
    [
      'Local minima and starting points',
      `A curved loss can have several valleys, and the start decides where you end. Large networks have so many directions that bad local minima are rarely the main problem. Saddles and flat areas slow training more often. Normalised inputs make the valley rounder and the walk faster.`,
      checkQuestion(
        'What helps gradient descent to walk straight?',
        'Inputs on the same scale',
        ['More labels', 'Larger weights at the start'],
        'If one input has large numbers and another small ones, the valley becomes long and narrow, and the steps zigzag between its walls. With inputs on the same scale the valley is rounder, and the slope points more directly to the lowest point.',
      ),
    ],
  ],
  problems: [
    () => {
      const w = randNonZero(-5, 5),
        e = pick([0.1, 0.2, 0.25]);
      return numberProblem(
        `L(w) = w², w = ${fmt(w)}, η = ${e}. What is w after one step?`,
        w - e * 2 * w,
        `The slope of w² is 2w = ${fmt(2 * w)}. Go against it, with the step size ${e}: ${fmt(w)} − ${e}·(${fmt(2 * w)}) = ${fmt(w - e * 2 * w)}. The new w is closer to 0, where the loss is lowest. Adding the step would lead uphill.`,
        [w + e * 2 * w, w - e * w, w - 2 * w],
      );
    },
    () => {
      const b = pick([32, 50, 64, 100]),
        k = randInt(5, 40);
      return numberProblem(
        `${b * k} patients, batch size ${b}. How many steps does one epoch have?`,
        k,
        `In one epoch every patient is used once. Each step uses ${b} patients, so divide: ${b * k}/${b} = ${k} steps. After that, the next epoch starts with the same patients in a new order.`,
        [b, b * k],
      );
    },
    () =>
      textProblem(
        'Why use mini-batches instead of the whole dataset for each step?',
        'Many cheap, slightly noisy steps make faster progress',
        ['The gradient becomes exact', 'They remove overfitting completely', 'The loss becomes convex'],
        'The mean gradient over a few patients is close to the mean over all, and it costs far less. So in the same time you can take many more steps. The gradient is then a bit noisy, not exact, and overfitting is still possible.',
      ),
    () => {
      const q = pick([
        ['The loss jumps up and down and then becomes "nan"', 'The learning rate is too high'],
        ['The loss falls very slowly but steadily', 'The learning rate is too low'],
      ]);
      return textProblem(
        `${q[0]}. What is the most likely reason?`,
        q[1],
        [
          'The learning rate is too high',
          'The learning rate is too low',
          'The model is finished',
          'The labels are perfect',
        ],
        q[1].endsWith('high')
          ? 'When the steps are too long, they jump over the valley and land higher on the other side. The numbers then grow until the computer cannot store them, and it reports "nan". Slow but steady progress would point to steps that are too short.'
          : 'The loss goes down steadily, so the direction is right, but each step covers little ground. A larger learning rate would get there sooner. Steps that are too long would show up as jumps, not as slow progress.',
      );
    },
  ],
});
