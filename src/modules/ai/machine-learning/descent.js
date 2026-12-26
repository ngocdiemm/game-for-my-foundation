defineLesson({
  id: 'descent',
  label: 'Descent',
  title: 'Down the foggy hill',
  icon: '<path d="M5 6c4 30 26 30 30 0"/><circle cx="11" cy="15" r="3"/>',
  goal: 'Reach the lowest valley within 15 steps. 8 steps or fewer earns full stars.',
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
    why: 'The steps are longer than the valley is wide. Shorter steps can settle into it.',
  },
  sections: [
    [
      'The goal of training',
      `The <b>loss</b> L(w) says how bad the model is with weights w. Training searches for the w with the lowest loss. For most models no formula gives the answer, so we walk.`,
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
    ],
    [
      'Choose the learning rate',
      `- Too small: training takes forever.
- Good: the loss falls quickly and settles.
- Too large: it jumps over the valley. For w², η = 1 jumps from 4 to −4 and back, and anything larger explodes.
Try values like 0.1, 0.01, 0.001 and look at the loss curve. A <b>schedule</b> starts with larger steps and lowers them later.`,
    ],
    [
      'Stochastic gradient descent',
      `Computing the gradient on a million patients for one step is wasteful. Take a random <b>mini-batch</b>, for example 32 patients. The gradient becomes noisy but cheap. One pass over all the data is an <b>epoch</b>.
> 6,400 patients, batch size 64: 100 steps per epoch`,
    ],
    [
      'Momentum and Adam',
      `<b>Momentum</b> keeps a running average of past gradients, like a heavy ball that rolls through small bumps. <b>Adam</b> also gives each weight its own step size, based on how large its gradients usually are. <b>AdamW</b>, a version with cleaner weight decay, is the usual choice for transformers.`,
    ],
    [
      'Local minima and starting points',
      `A curved loss can have several valleys, and the start decides where you end. Large networks have so many directions that bad local minima are rarely the main problem. Saddles and flat areas slow training more often. Normalised inputs make the valley rounder and the walk faster.`,
    ],
  ],
  problems: [
    () => {
      const w = randNonZero(-5, 5),
        e = pick([0.1, 0.2, 0.25]);
      return numberProblem(
        `L(w) = w², w = ${fmt(w)}, η = ${e}. What is w after one step?`,
        w - e * 2 * w,
        `L′ = 2w = ${fmt(2 * w)}. ${fmt(w)} − ${e}·(${fmt(2 * w)}) = ${fmt(w - e * 2 * w)}.`,
        [w + e * 2 * w, w - e * w, w - 2 * w],
      );
    },
    () => {
      const b = pick([32, 50, 64, 100]),
        k = randInt(5, 40);
      return numberProblem(
        `${b * k} patients, batch size ${b}. How many steps does one epoch have?`,
        k,
        `${b * k}/${b} = ${k}.`,
        [b, b * k],
      );
    },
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
        'Large steps overshoot the valley, small steps crawl.',
      );
    },
    () =>
      textProblem(
        'Why use mini-batches instead of the whole dataset for each step?',
        'Many cheap, slightly noisy steps make faster progress',
        ['The gradient becomes exact', 'They remove overfitting completely', 'The loss becomes convex'],
        'A mini-batch gradient is a sample mean. It is right on average and much cheaper.',
      ),
  ],
  run(c) {
    const F = (w) => 0.25 * w ** 4 - w * w + 0.3 * w + 1.75,
      G = (w) => w ** 3 - 2 * w + 0.3,
      W = 2.35;
    let ws = -1;
    for (let w = -2; w < 2; w += 0.001) if (F(w) < F(ws)) ws = w;
    const px = (w) => plotX((w + W) / (2 * W)),
      py = (v) => plotY(0.1 + v / 4.4);
    let w,
      n,
      seen,
      tr,
      lr = 0.05,
      over;
    const p = createPlot(c, 'Weight w', 'Loss'),
      st = c.stat('Steps'),
      s2 = c.stat('Loss'),
      s3 = c.stat('Gradient');
    const dr = () => {
      let d = '';
      for (let i = 0; i <= 94; i++) {
        const x = -W + (i * 2 * W) / 94;
        d += (i ? 'L' : 'M') + px(x) + ' ' + py(F(x));
      }
      const fog = Array.from(
        {
          length: 47,
        },
        (_, i) => {
          const x = -W + ((i + 0.5) * 2 * W) / 47;
          return over || seen.some((s) => Math.abs(s - x) < 0.3)
            ? ''
            : `<rect x="${px(x) - 3.9}" y="14" width="7.9" height="304" fill="var(--blue-pale)"/>`;
        },
      ).join('');
      const g = G(w),
        k = 0.34 / Math.hypot(1, g * 0.8);
      p.draw(
        `<path d="${d}L390 319H40Z" fill="var(--butter)"/><path d="${d}" fill="none" stroke="var(--ink)" stroke-width="3"/>${fog}<path d="M${px(w - k)} ${py(F(w) - g * k)}L${px(w + k)} ${py(F(w) + g * k)}" stroke="var(--blue)" stroke-width="4" stroke-linecap="round"/>${tr.map((t, i) => dot(px(t), py(F(t)), 4, 'var(--pink-mid)') + (i ? '' : `<text x="${px(t)}" y="${py(F(t)) + (n ? 4 : -20)}" dx="${n ? -12 : -6}" text-anchor="end">start</text>`)).join('')}${dot(px(w), py(F(w)) - 11, 11, 'var(--pink)', '#fff', 3)}`,
      );
      st(n + '/15');
      s2(formatNumber(F(w), 2));
      s3(formatNumber(g, 2));
    };
    const nw = () => {
      w = randFloat(1.95, 2.2);
      n = 0;
      seen = [w];
      tr = [w];
      over = 0;
      c.stop();
      dr();
    };
    c.slider(
      'Learning rate',
      0.01,
      0.8,
      0.01,
      lr,
      (v) => (lr = v),
      (v) => formatNumber(v, 2),
    );
    c.btn(
      'Step',
      () => {
        if (over) return;
        n++;
        const a = w;
        let nx = w - lr * G(w);
        const out = Math.abs(nx) > W;
        nx = clamp(nx, -W, W);
        tr.push(w);
        for (let i = 0; i <= 10; i++) seen.push(a + ((nx - a) * i) / 10);
        w = nx;
        playSound('tap');
        if (Math.abs(w - ws) < 0.09) {
          over = 1;
          dr();
          return c.win(
            n <= 8 ? 2 : 1,
            `Lowest valley reached in ${n} steps. The fog is gone: on the right is a local minimum where small steps get stuck.`,
            1500,
          );
        }
        if (n >= 15) {
          over = 1;
          dr();
          playSound('bad');
          return c.say(
            '15 steps used. The fog lifts so you can see the whole hill. Press Restart and try larger first steps.',
            'sad',
          );
        }
        dr();
        c.say(
          out
            ? 'That step was too long and the ball flew to the edge.'
            : Math.abs(G(w)) < 0.12
              ? 'The slope is almost zero, but this is only a local minimum. Restart with a larger step.'
              : G(w) > 0
                ? 'The slope rises to the right, so the next step goes left.'
                : 'The slope rises to the left, so the next step goes right.',
          out ? 'sad' : 'think',
        );
      },
      1,
    );
    c.btn('Restart', () => {
      nw();
      c.say('You can change the learning rate at any time, even halfway down.');
    });
    c.say('In the fog you only see the slope under your feet (blue line). Choose a step size and go down.');
    nw();
  },
});
