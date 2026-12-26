defineLesson({
  id: 'collapse',
  label: 'Collapse',
  title: 'Do not all say the same',
  icon: '<circle cx="8" cy="9" r="2.5"/><circle cx="32" cy="9" r="2.5"/><circle cx="8" cy="28" r="2.5"/><circle cx="32" cy="28" r="2.5"/><circle cx="20" cy="18" r="4"/><path d="M12 12l3 2M28 12l-3 2M12 25l3-2M28 25l-3-2"/>',
  goal: 'Train an encoder that keeps two views of a scan together without collapsing: views differ by at most 25%, spread at least 90%, overlap at most 20%. 3 training runs or fewer earn full stars.',
  idea: 'Asking only that two views of the same thing get the same vector has a lazy solution: give <b>everything</b> the same vector. The loss is perfect and the model knows nothing. This is <b>collapse</b>. VICReg prevents it with two extra terms: <b>variance</b> keeps every dimension spread out, and <b>covariance</b> stops dimensions from repeating each other. I-JEPA uses stop-gradient and a slow target encoder instead.',
  medical:
    'A collapsed or nearly collapsed encoder can hide behind a low training loss. Before you use pretrained features on patients, check their spread and test them with a simple classifier on real labels.',
  formula: 'loss = λ · ‖ z − z′ ‖²  +  μ · Σ max(0, 1 − std(z_j))  +  ν · Σ cov(z_i, z_j)²',
  code: `def vicreg(z1, z2, lam=25., mu=25., nu=1.):
    inv = ((z1 - z2) ** 2).mean()
    loss = lam * inv
    for z in (z1, z2):
        z = z - z.mean(0)
        std = (z.var(0) + 1e-4).sqrt()
        cov = z.T @ z / (len(z) - 1)
        off = cov - torch.diag(torch.diag(cov))
        loss = loss + mu * torch.relu(1 - std).mean()
        loss = loss + nu * (off ** 2).sum() / z.shape[1]
    return loss`,
  reading: [
    'Bardes, Ponce and LeCun (2021), VICReg: Variance-Invariance-Covariance Regularization',
    'https://arxiv.org/abs/2105.04906',
  ],
  exercise:
    'Train a small encoder on two noisy copies of each MNIST digit with the invariance term only. Plot the standard deviation of each output dimension during training. Then add the variance term.',
  quiz: {
    question:
      'The training loss of your self-supervised model falls to almost zero in a few minutes. What do you check first?',
    options: [
      'Whether all outputs have become the same',
      'Whether the images are large enough',
      'Nothing, a low loss is what you want',
    ],
    why: 'A constant output makes the matching loss zero. Look at the standard deviation of each dimension over a batch.',
  },
  sections: [
    [
      'A perfect score for knowing nothing',
      `Take two photos of the same mushroom, one brighter than the other. Train an encoder so that both get the same vector:
= loss = ‖ z − z′ ‖²
An encoder that always answers (0, 0) has a loss of 0. It cannot tell a mushroom from a cloud. This is <b>collapse</b>.`,
    ],
    [
      'Two kinds of collapse',
      `- <b>Complete collapse</b>: all points fall on one spot.
- <b>Dimensional collapse</b>: the points lie on a line. The vector has many numbers, but they all say the same.
The second kind is harder to see, because the points are spread out.`,
    ],
    [
      'Variance: stay spread out',
      `Measure the standard deviation of each dimension over a batch. Punish it only if it falls below 1:
= variance term = Σ max(0, 1 − std(zⱼ))
> std = 0.3: penalty 0.7
> std = 1.4: penalty 0`,
    ],
    [
      'Covariance: do not repeat',
      `If dimension 2 is a copy of dimension 1, it adds nothing. The covariance between different dimensions should be 0:
= covariance term = Σ cov(zᵢ, zⱼ)²   for i ≠ j
You know covariance from statistics. The covariance matrix should have zeros everywhere except on its diagonal.`,
    ],
    [
      'Invariance: forget the difference',
      `The first term still has a job. The two views differ in things that do not matter, such as brightness. Making z and z′ equal teaches the encoder to <b>ignore</b> brightness. So the three terms together say: forget what changes between views, and keep everything else as rich as possible.`,
    ],
    [
      'Other ways out',
      `- <b>Contrastive</b> (SimCLR): push different images apart. Works best with many negative examples.
- <b>Stop-gradient and a slow target</b> (BYOL, I-JEPA): the two sides are not trained in the same way. It works well, but the theory is harder.
- <b>Regularise the distribution</b> (VICReg, and more recently LeJEPA): state directly how the vectors should be spread.
Always watch the spread, the correlation and a simple test task, not only the loss.`,
    ],
  ],
  problems: [
    () => {
      const spreads = [pick([0.2, 0.4, 0.7]), pick([0.5, 0.9, 1.3]), pick([1, 1.5])];
      const penalties = spreads.map((s) => Math.max(0, 1 - s));
      const total = penalties.reduce((a, b) => a + b, 0);
      return numberProblem(
        `Three dimensions have standard deviations ${spreads.join(', ')}. What is Σ max(0, 1 − std)?`,
        total,
        `The penalties are ${penalties.map((p) => fmt(p)).join(', ')}. Their sum is ${fmt(total)}.`,
        [spreads.reduce((sum, s) => sum + 1 - s, 0), spreads.reduce((a, b) => a + b, 0), total + 0.3],
      );
    },
    () => {
      const [description, name] = pick([
        ['All vectors are (0.1, 0.1)', 'Complete collapse'],
        ['Dimension 2 is always twice dimension 1', 'Dimensional collapse'],
        ['Both dimensions are spread out and uncorrelated', 'No collapse'],
      ]);
      return textProblem(
        `${description}. What is this?`,
        name,
        ['Complete collapse', 'Dimensional collapse', 'No collapse'],
        'One spot is complete collapse. A line is dimensional collapse.',
      );
    },
    () => {
      const cov = pick([0.2, 0.3, 0.5]);
      const nu = pick([1, 10]);
      return numberProblem(
        `z has 2 dimensions with cov(z₁, z₂) = ${cov}. The term adds both off-diagonal entries squared, times ν = ${nu}. What is it?`,
        nu * 2 * cov ** 2,
        `The matrix is symmetric, so ${cov} appears twice: ${nu}·2·${fmt(cov ** 2)} = ${fmt(nu * 2 * cov ** 2)}.`,
        [nu * cov ** 2, nu * 2 * cov, 2 * cov],
      );
    },
    () =>
      textProblem(
        'Which term makes the encoder ignore changes in brightness between two views?',
        'Invariance',
        ['Variance', 'Covariance', 'None of them'],
        'It asks both views to have the same vector. The other two only prevent collapse.',
      ),
  ],

  run(c) {
    const COUNT = 60;
    const KINDS = [
      { center: [1.2, 0.2], color: 'var(--pink)' },
      { center: [-0.5, 1.1], color: 'var(--blue)' },
      { center: [-0.8, -1.2], color: 'var(--aqua)' },
    ];
    /* Input: two features with content, and one that only holds brightness. */
    const FEATURES = [0, 1, 2];
    const VIEW_NOISE = [0.02, 0.02, 0.9];
    const TOTAL_STEPS = 1600;
    const STEPS_PER_FRAME = 40;
    const START_WEIGHTS = [0.5, 0.1, 0.5, 0.45, 0.15, 0.4];

    const inputs = Array.from({ length: COUNT }, (_, i) => {
      const [a, b] = KINDS[i % KINDS.length].center;
      return [1.4 * a + 0.7 * b + 0.35 * gaussian(), 0.3 * a + 0.6 * b + 0.3 * gaussian(), 1.2 * gaussian()];
    });
    const averages = FEATURES.map((k) => mean(inputs.map((x) => x[k])));
    for (const x of inputs) FEATURES.forEach((k) => (x[k] -= averages[k]));
    const shifts = inputs.map(() => VIEW_NOISE.map((variance) => Math.sqrt(2 * variance) * gaussian()));
    const inputCov = FEATURES.map((i) => FEATURES.map((j) => mean(inputs.map((x) => x[i] * x[j]))));

    let weights = [...START_WEIGHTS]; // linear encoder, 2 rows of 3
    let strength = { invariance: 1, variance: 0, covariance: 0 };
    let active = strength; // the values of the current training run
    let runs = 0;
    let isRunning = false;

    const encode = (x) => [0, 3].map((row) => FEATURES.reduce((sum, k) => sum + weights[row + k] * x[k], 0));

    /** Exact values of the three VICReg quantities for a linear encoder. */
    const measure = (w) => {
      const covariance = (a, b) => {
        let sum = 0;
        for (const i of FEATURES)
          for (const j of FEATURES) sum += w[a * 3 + i] * w[b * 3 + j] * inputCov[i][j];
        return sum;
      };
      const spreads = [0, 1].map((row) => Math.sqrt(covariance(row, row) + 1e-6));
      const viewGap = w.reduce((sum, value, i) => sum + 2 * VIEW_NOISE[i % 3] * value ** 2, 0);
      return { spreads, viewGap, crossCov: covariance(0, 1) };
    };
    const lossOf = (w) => {
      const { spreads, viewGap, crossCov } = measure(w);
      const variance = spreads.reduce((sum, s) => sum + Math.max(0, 1 - s), 0);
      return active.invariance * viewGap + active.variance * variance + active.covariance * crossCov ** 2;
    };
    const trainStep = () => {
      const h = 1e-4;
      const gradient = weights.map((_, i) => {
        const nudged = (d) => weights.map((w, j) => (i === j ? w + d : w));
        return (lossOf(nudged(h)) - lossOf(nudged(-h))) / (2 * h);
      });
      const rate = 0.01 * Math.min(1, 5 / (Math.hypot(...gradient) + 1e-9)); // clipped
      weights = weights.map((w, i) => w - rate * gradient[i]);
    };

    const plane = createPlane(
      c,
      3.5,
      'Each dot is one scan, coloured by its kind. The thin line leads to a second view of the same scan with another brightness. The encoder never sees the colours.',
    );
    const showGap = c.stat('Views differ');
    const showSpread = c.stat('Spread');
    const showOverlap = c.stat('Overlap');
    const showLoss = c.stat('Matching loss');

    const summary = () => {
      const { spreads, viewGap, crossCov } = measure(weights);
      return {
        gap: viewGap / (spreads[0] ** 2 + spreads[1] ** 2),
        spread: Math.min(...spreads),
        overlap: Math.abs(crossCov / (spreads[0] * spreads[1])),
        viewGap,
      };
    };
    const draw = () => {
      let lines = '';
      let dots = '';
      inputs.forEach((x, i) => {
        const [ax, ay] = encode(x);
        const [bx, by] = encode(x.map((v, k) => v + shifts[i][k]));
        const { color } = KINDS[i % KINDS.length];
        lines += `<path d="M${plane.sx(ax)} ${plane.sy(ay)}L${plane.sx(bx)} ${plane.sy(by)}" stroke="${color}" stroke-width="1.5" opacity=".45"/>`;
        dots += dot(plane.sx(ax), plane.sy(ay), 6, color);
      });
      plane.draw(lines + dots);
      const s = summary();
      showGap(percent(Math.min(s.gap, 9.99)));
      showSpread(percent(s.spread));
      showOverlap(percent(s.overlap));
      showLoss(fmt(s.viewGap, 3));
    };

    const finish = () => {
      isRunning = false;
      const { gap, spread, overlap } = summary();
      if (spread < 0.9) {
        return c.no(
          'Collapse. The matching loss is tiny, but the dots huddle together and the kinds are hard to tell apart. Which term keeps every dimension spread out?',
        );
      }
      if (gap > 0.25)
        return c.no(
          'Spread out, but two views of one scan land far apart. The encoder still listens to brightness.',
          'think',
        );
      if (overlap > 0.2)
        return c.no(
          'Everything lies on one line, so both dimensions say the same. Which term forbids copies?',
          'think',
        );
      c.win(
        runs <= 3 ? 2 : 1,
        'Three clean groups, without a single label. The encoder forgot the brightness and kept the content.',
        1500,
      );
    };

    const train = () => {
      if (isRunning) return;
      isRunning = true;
      runs++;
      weights = [...START_WEIGHTS];
      active = strength;
      let step = 0;
      c.say('Training from the start with your three weights.', 'think');
      c.every(60, () => {
        for (let i = 0; i < STEPS_PER_FRAME; i++) trainStep();
        step += STEPS_PER_FRAME;
        draw();
        if (step >= TOTAL_STEPS) {
          c.stop();
          finish();
        }
      });
    };

    const control = (name, key) =>
      c.slider(name, 0, 10, 1, strength[key], (value) => {
        strength = { ...strength, [key]: value };
      });
    control('λ invariance: views agree', 'invariance');
    control('μ variance: stay spread out', 'variance');
    control('ν covariance: do not repeat', 'covariance');
    c.btn('Train', train, true);
    c.say(
      'Only the first term is switched on. Train like this once and watch the matching loss and the dots.',
    );
    draw();
  },
});
