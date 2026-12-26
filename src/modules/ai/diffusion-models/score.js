defineLesson({
  id: 'score',
  label: 'Score',
  title: 'Follow the arrows',
  icon: '<path d="M5 9h9M11 5l4 4-4 4M5 27h9M11 23l4 4-4 4M35 18h-8M30 14l-4 4 4 4"/><circle cx="20" cy="18" r="3"/>',
  goal: 'Choose the starting noise and the fresh noise so that the samples match the data: the small island gets its fair share (20%, within 8 points) and the islands are not squashed. Two tries or fewer earn full stars.',
  idea: 'The <b>score</b> is an arrow at every point that shows where data gets denser. Follow the arrows with a little fresh noise and you draw samples from the data (<b>Langevin dynamics</b>). Without fresh noise all samples slide to the nearest peak. With too little starting noise they get stuck near the closest island, so the shares are wrong. Starting with <b>large noise</b> and lowering it slowly fixes both. Predicting the noise and predicting the score are the same task, up to a factor. This level uses the exact score of the data.',
  medical:
    'Score models can rebuild MRI scans from fewer measurements: the score pulls the image towards plausible anatomy while the measured data keeps it honest. The method can still invent or remove a small finding, so radiologists must test it.',
  formula:
    's(x, σ) = ∇ₓ log p_σ(x) = − ε / σ     (on average over ε)\nx ← x + η · s(x, σ) + √(2η) · z,   z ~ N(0, I)',
  code: `# annealed Langevin sampling with a trained score network
x = sigmas[0] * torch.randn(n, d)
for sigma in sigmas:                      # from large to small
    eta = 0.1 * sigma ** 2
    for _ in range(steps):
        z = torch.randn_like(x)
        x = x + eta * score(x, sigma) + (2 * eta) ** 0.5 * z`,
  reading: [
    'Song and Ermon (2019), Generative Modeling by Estimating Gradients of the Data Distribution',
    'https://arxiv.org/abs/1907.05600',
  ],
  exercise:
    'Write down the score of a mixture of two 1D Gaussians and sample from it with Langevin dynamics. Then read Song et al. (2021) at <a href="https://arxiv.org/abs/2011.13456">arxiv.org/abs/2011.13456</a>, which connects score models and diffusion models.',
  quiz: {
    question:
      'Your sampler creates the common disease type far too rarely and the rare type far too often. Each image looks fine. What do you try first?',
    options: [
      'Start from a larger noise level and lower it slowly',
      'Remove the fresh noise',
      'Make the images larger',
    ],
    why: 'At large noise the groups melt together, so samples can move between them and settle in the right proportions. At small noise they are trapped.',
  },
  sections: [
    [
      'A map of arrows',
      `Imagine that every possible image is a place on a map, and real images live on a few islands. The <b>score</b> gives an arrow at every place. It points to where real images become more likely.
= s(x) = ∇ₓ log p(x)
It is a gradient, as in calculus, but with respect to the <b>image</b> x, not the weights.`,
    ],
    [
      'The score of a Gaussian',
      `= p(x) = N(μ, σ²)   gives   s(x) = − (x − μ) / σ²
The arrow points to the mean. It is long when you are far away or when σ is small.
> μ = 2, σ = 1, x = 5
> s = −(5 − 2) / 1 = −3, so go left`,
    ],
    [
      'Why the score is practical',
      `A probability must add up to 1 over all images, and that sum is impossible to compute. The score does not need it: the constant disappears when you take the gradient of the logarithm.
= log( p(x) / Z ) = log p(x) − log Z,   and ∇ₓ log Z = 0`,
    ],
    [
      'Langevin sampling',
      `= x ← x + η·s(x) + √(2η)·z,   with z from N(0, 1)
The arrow pulls towards the data. The noise z keeps the samples spread out. Without the noise you only find the peaks, and all samples look the same.
> x = 5, s = −3, η = 0.02, z = 1
> x ← 5 − 0.06 + √0.04·1 = 5.14`,
    ],
    [
      'Why start with large noise?',
      `Far from all data, a network has never seen an example, so its arrows are poor. And islands far apart have no bridge between them. Add large noise and the islands melt into one hill. Now sample there, lower the noise a little, sample again, and so on. This is <b>annealing</b>, and it is what the reverse process of a diffusion model does.`,
    ],
    [
      'Same model, two names',
      `Make a noisy point xₜ = x₀ + σ·ε. The best guess of the score and the best guess of the noise are linked:
= s(xₜ) = − ε̂ / σ
So a network that predicts noise already knows the score. This view also allows <b>deterministic</b> samplers, which follow a smooth path without fresh noise during sampling (the probability flow ODE), and <b>flow matching</b>, which learns such paths directly.`,
    ],
  ],
  problems: [
    () => {
      const mu = randInt(-3, 3);
      const x = mu + randNonZero(-4, 4);
      const sigma = pick([1, 2]);
      const score = -(x - mu) / sigma ** 2;
      return numberProblem(
        `Data follow N(${fmt(mu)}, ${sigma ** 2}). What is the score at x = ${fmt(x)}?`,
        score,
        `s = −(x − μ)/σ² = −(${fmt(x - mu)})/${sigma ** 2} = ${fmt(score)}.`,
        [-score, x - mu, score * sigma],
      );
    },
    () => {
      const noise = randNonZero(-3, 3);
      const sigma = pick([0.5, 2, 4]);
      return numberProblem(
        `A network predicts the noise ε̂ = ${fmt(noise)} at noise level σ = ${sigma}. What is the score?`,
        -noise / sigma,
        `s = −ε̂/σ = −(${fmt(noise)})/${sigma} = ${fmt(-noise / sigma)}.`,
        [noise / sigma, -noise * sigma, -noise],
      );
    },
    () => {
      const x = randInt(1, 5);
      const score = -randInt(1, 4);
      const eta = pick([0.02, 0.08]);
      const spread = Math.sqrt(2 * eta);
      const next = x + eta * score + spread;
      return numberProblem(
        `One Langevin step: x = ${x}, score = ${fmt(score)}, η = ${eta}, z = 1. What is the new x?`,
        next,
        `${x} + ${eta}·(${fmt(score)}) + √${fmt(2 * eta)}·1 = ${x} − ${fmt(-eta * score)} + ${fmt(spread)} = ${fmt(next)}.`,
        [x + eta * score, x - eta * score + spread, x + score],
      );
    },
    () =>
      textProblem(
        'You run Langevin sampling but forget the fresh noise z. What happens?',
        'All samples end at the peaks, with no variety',
        ['The samples spread out forever', 'Nothing changes', 'The score becomes zero everywhere'],
        'Without noise it is plain gradient ascent on the density.',
      ),
  ],

  run(c) {
    const COUNT = 300;
    const LEVELS = 30;
    const STEPS_PER_LEVEL = 6;
    const LAST_SIGMA = 0.05;
    const SPREAD = 0.22; // standard deviation of each island
    const ISLANDS = [
      { share: 0.8, center: [-1.2, -0.7] },
      { share: 0.2, center: [1.3, 0.9] },
    ];
    const SMALL_SHARE = ISLANDS[1].share;

    let startSigma = LAST_SIGMA;
    let freshNoise = 0;
    let tries = 0;
    let isRunning = false;
    let points = [];

    const plot = createPlot(c, 'x', 'y');
    const showSigma = c.stat('Noise level now');
    const showShare = c.stat('Small island (data: 20%)');
    const showWidth = c.stat('Island width (data: 100%)');
    const toX = (v) => plotX((v + 2.6) / 5.2);
    const toY = (v) => plotY((v + 2.6) / 5.2);

    /** Exact score of the data after adding noise of size sigma. */
    const scoreAt = ([x, y], sigma) => {
      const variance = SPREAD ** 2 + sigma ** 2;
      const logs = ISLANDS.map(
        ({ share, center }) =>
          Math.log(share) - ((x - center[0]) ** 2 + (y - center[1]) ** 2) / (2 * variance),
      );
      const top = Math.max(...logs);
      const weights = logs.map((value) => Math.exp(value - top));
      const total = weights[0] + weights[1];
      const pull = (axis, position) =>
        ISLANDS.reduce((sum, { center }, i) => sum + (weights[i] / total) * (center[axis] - position), 0);
      return [pull(0, x) / variance, pull(1, y) / variance];
    };

    const arrows = (sigma) => {
      let path = '';
      for (let i = 0; i < 11; i++) {
        for (let j = 0; j < 11; j++) {
          const x = -2.4 + i * 0.48;
          const y = -2.4 + j * 0.48;
          const [dx, dy] = scoreAt([x, y], sigma);
          const length = Math.hypot(dx, dy) || 1;
          const [ux, uy] = [(dx / length) * 11, (-dy / length) * 11];
          const [ex, ey] = [toX(x) + ux, toY(y) + uy];
          path += `M${toX(x)} ${toY(y)}L${ex} ${ey}M${ex - ux * 0.4 - uy * 0.3} ${ey - uy * 0.4 + ux * 0.3}L${ex} ${ey}L${ex - ux * 0.4 + uy * 0.3} ${ey - uy * 0.4 - ux * 0.3}`;
        }
      }
      return `<path d="${path}" fill="none" stroke="var(--blue-mid)" stroke-width="1.8" stroke-linecap="round"/>`;
    };

    const draw = (sigma) => {
      const islands = ISLANDS.map(
        ({ center: [x, y] }) =>
          `<ellipse cx="${toX(x)}" cy="${toY(y)}" rx="38" ry="34" fill="var(--pink-soft)" opacity=".7"/>`,
      );
      const samples = points.map(([x, y]) => dot(toX(x), toY(y), 3.6, 'var(--pink)', '#fff', 0.8));
      plot.draw(`<svg ${PLOT_CLIP}>${islands.join('')}${arrows(sigma)}${samples.join('')}</svg>`);
      showSigma(formatNumber(sigma, 2));
    };

    const scatter = () => {
      points = Array.from({ length: COUNT }, () => [randFloat(-2.6, 2.6), randFloat(-2.6, 2.6)]);
    };

    const measure = () => {
      const isSmall = ([x, y]) => x + y > 0;
      const large = points.filter((point) => !isSmall(point));
      return {
        share: 1 - large.length / COUNT,
        width: large.length > 2 ? stdDev(large.map(([x]) => x)) / SPREAD : 0,
      };
    };

    const finish = () => {
      isRunning = false;
      const { share, width } = measure();
      showShare(percent(share));
      showWidth(percent(width));
      if (width < 0.7) {
        return c.no(
          'The islands shrank to small spots. Every sample is almost the same. What keeps samples apart?',
          'think',
        );
      }
      if (width > 1.35)
        return c.no('Too much fresh noise. The samples are blown off their islands.', 'think');
      if (Math.abs(share - SMALL_SHARE) > 0.08) {
        return c.no(
          `${percent(share)} landed on the small island, but only 20% of the data live there. Each point went to its nearest island. Start with more noise so the islands melt together.`,
          'think',
        );
      }
      c.win(
        tries <= 2 ? 2 : 1,
        'Right shares and right shapes. That is what annealed sampling, and so diffusion, does.',
        1400,
      );
    };

    const sample = () => {
      if (isRunning) return;
      isRunning = true;
      tries++;
      scatter();
      let level = 0;
      c.say('Every point follows the arrows. Watch how the arrows change as the noise goes down.', 'think');
      c.every(70, () => {
        const sigma = startSigma * (LAST_SIGMA / startSigma) ** (level / (LEVELS - 1));
        const eta = 0.2 * (SPREAD ** 2 + sigma ** 2);
        const jump = freshNoise * Math.sqrt(2 * eta);
        for (let step = 0; step < STEPS_PER_LEVEL; step++) {
          points = points.map((point) => {
            const score = scoreAt(point, sigma);
            return point.map((v, axis) => v + eta * score[axis] + jump * gaussian());
          });
        }
        draw(sigma);
        if (++level === LEVELS) {
          c.stop();
          finish();
        }
      });
    };

    const twoDigits = (value) => formatNumber(value, 2);
    c.slider(
      'Starting noise σ',
      LAST_SIGMA,
      3,
      0.05,
      startSigma,
      (value) => {
        startSigma = value;
        if (!isRunning) draw(value);
      },
      twoDigits,
    );
    c.slider(
      'Fresh noise per step (1 = the formula)',
      0,
      2,
      0.25,
      freshNoise,
      (value) => (freshNoise = value),
      twoDigits,
    );
    c.btn('Sample', sample, true);
    scatter();
    draw(startSigma);
    showShare('?');
    showWidth('?');
    c.say(
      'Blue arrows are the score. The pink islands are the data, and 80% of it lives on the lower left one. Press Sample and see where 300 random points go.',
    );
  },
});
