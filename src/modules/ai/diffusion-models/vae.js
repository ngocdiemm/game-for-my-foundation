defineLesson({
  id: 'vae',
  label: 'VAE',
  title: 'A map of cells',
  icon: '<path d="M5 6 17 13v8L5 28ZM35 6 23 13v8l12 7Z"/><circle cx="20" cy="17" r="1.500"/>',
  goal: 'Set β so that at least 80% of random points decode to real-looking cells while reconstruction error stays at 25% or lower. Error of 15% or lower earns full stars.',
  idea: 'An <b>autoencoder</b> squeezes data into a small <b>latent space</b> and rebuilds it. A <b>variational autoencoder</b> encodes each item as a small cloud instead of a point. The <b>KL term</b> pulls the clouds towards one shared normal distribution, so the space has no holes and you can sample from it. <b>β</b> sets the balance. Too low: sharp copies but holes. Too high: smooth but blurry, and the code finally ignores the input (<b>posterior collapse</b>). The clouds here follow the exact solution for a simple Gaussian model.',
  medical:
    'Latent spaces organise single-cell data, molecules and scans. The latent diffusion models behind many image generators run inside the latent space of an autoencoder.',
  formula: 'loss = reconstruction error + β · KL( q(z|x) ‖ N(0, I) )',
  code: `mu, logvar = encoder(x).chunk(2, dim=-1)
z = mu + torch.randn_like(mu) * (0.5 * logvar).exp()
recon = ((decoder(z) - x) ** 2).sum(-1).mean()
kl = -0.5 * (1 + logvar - mu**2 - logvar.exp()).sum(-1).mean()
loss = recon + beta * kl`,
  reading: ['Kingma and Welling (2013), Auto-Encoding Variational Bayes', 'https://arxiv.org/abs/1312.6114'],
  exercise: 'Train a VAE with a 2D latent space on MNIST. Plot the latent space for β = 0.1, 1 and 10.',
  quiz: {
    question:
      'Your VAE rebuilds training images perfectly, but random latent points decode to garbage. What is the likely cause?',
    options: [
      'The KL weight is too low, so the latent space has holes',
      'The KL weight is too high',
      'The decoder has too few inputs',
    ],
    why: 'Without enough KL pressure, codes sit far apart and the decoder never learns what lies between them.',
  },
  sections: [
    [
      'Generative models',
      `A classifier learns P(label | image). A <b>generative model</b> learns what images look like, so it can create new ones. In medicine it can create training data for rare diseases, fill in missing scans or suggest molecules.`,
    ],
    [
      'Autoencoders',
      `An <b>encoder</b> squeezes an image into a short code z. A <b>decoder</b> rebuilds the image from z. The network must keep what matters. The space of all codes is the <b>latent space</b>.
A plain autoencoder leaves holes in this space. A random z between two known codes may decode into nonsense.`,
    ],
    [
      'The variational idea',
      `A <b>VAE</b> encodes each image as a small cloud, a normal distribution with mean μ and SD σ, and draws z from it. A second force pulls all clouds towards N(0, 1). So the space is filled without holes, and random points decode into sensible images.`,
    ],
    [
      'The loss has two parts',
      `= L = reconstruction error + β · KL( q(z|x) ‖ N(0, 1) )
= KL = ½·( μ² + σ² − 1 − ln σ² )     for each latent dimension
> μ = 0, σ = 1: KL = 0, a perfect match with the prior
> μ = 2, σ = 1: KL = ½·4 = 2
- β too small: good copies, but holes in the space.
- β too large: a smooth space, but all images look the same (<b>posterior collapse</b>).`,
    ],
    [
      'KL divergence',
      `= KL(q ‖ p) = E_q[ ln q(z) − ln p(z) ]
It measures how different two distributions are. It is never negative, and 0 only if they are equal. It is not symmetric: KL(q ‖ p) ≠ KL(p ‖ q) in general.`,
    ],
    [
      'The reparameterisation trick',
      `You cannot send a gradient through "draw a random number". So write
= z = μ + σ·ε,  with ε from N(0, 1)
The randomness is now outside, and gradients reach μ and σ. The full loss is the negative <b>ELBO</b>, a lower bound on the log-likelihood. <b>GANs</b> use another idea: a generator tries to fool a discriminator. Images are sharp, but training is unstable.`,
    ],
  ],
  problems: [
    () => {
      const m = randInt(-3, 3);
      return numberProblem(
        `μ = ${fmt(m)}, σ = 1. What is KL = ½(μ² + σ² − 1 − ln σ²)?`,
        (m * m) / 2,
        `½·(${m * m} + 1 − 1 − 0) = ${fmt((m * m) / 2)}.`,
        [m * m || 1, Math.abs(m) || 0.5],
      );
    },
    () => {
      const m = randInt(-3, 3),
        s = pick([0.5, 1, 2]),
        e = pick([-1, 0.5, 1, -0.5]);
      return numberProblem(
        `μ = ${fmt(m)}, σ = ${s}, ε = ${fmt(e)}. What is z?`,
        m + s * e,
        `${fmt(m)} + ${s}·(${fmt(e)}) = ${fmt(m + s * e)}.`,
        [m + e, (m + s) * e, m - s * e],
      );
    },
    () => {
      const q = pick([
        ['very small', 'Good copies, but random points decode into nonsense'],
        ['very large', 'All outputs look alike, because z is ignored'],
      ]);
      return textProblem(
        `β is ${q[0]}. What do you expect?`,
        q[1],
        [
          'Good copies, but random points decode into nonsense',
          'All outputs look alike, because z is ignored',
          'The decoder disappears',
        ],
        'β balances faithful copies against a well-filled latent space.',
      );
    },
    () =>
      textProblem(
        'Which statement about KL divergence is true?',
        'It is 0 only when both distributions are equal',
        ['It can be negative', 'It is symmetric', 'It is always below 1'],
        'It is not a distance in the strict sense, because direction matters.',
      ),
  ],
  run(c) {
    const D = Array.from(
        {
          length: 60,
        },
        () => [gaussian(), gaussian()],
      ).filter((z) => Math.hypot(...z) < 2.4),
      S = [1, 0.6],
      PR = Array.from(
        {
          length: 500,
        },
        () => [gaussian(), gaussian()],
      );
    let be = 0.01,
      pick = null;
    const V = () => S.map((s) => Math.min(0.999, be / s)),
      M = () => {
        const v = V();
        return D.map((z) => z.map((q, i) => q * Math.sqrt(1 - v[i])));
      },
      inn = (z, m, v) => m.some((q) => (z[0] - q[0]) ** 2 / v[0] + (z[1] - q[1]) ** 2 / v[1] < 2.2),
      err = () => {
        const v = V();
        return (v[0] * S[0] + v[1] * S[1]) / (S[0] + S[1]);
      };
    const p = createPlot(c, 'Latent dimension 1', 'Latent dimension 2'),
      s1 = c.stat('Reconstruction error'),
      s2 = c.stat('Random points that work'),
      bx = createEl('div');
    c.stage.append(bx);
    const XX = (v) => plotX((v + 3) / 6),
      YY = (v) => plotY((v + 3) / 6);
    p.svg.style.cursor = 'crosshair';
    const cell = (z, bad) => {
      const r = 26 + z[0] * 5,
        h = (z[1] + 3) / 6,
        co = mixColor([255, 150, 185], [110, 175, 240], clamp(h, 0, 1));
      if (bad)
        return `<path d="M10 40 28 12 34 44 56 8 50 40 78 30 58 60 74 80 40 66 24 86 26 60Z" fill="#b9a7b0"/><path d="M30 40 50 60M52 36 32 64" stroke="var(--ink)" stroke-width="4"/>`;
      return `<ellipse cx="44" cy="46" rx="${r}" ry="${r * 0.88}" fill="${co}" opacity=".55" stroke="${co}" stroke-width="3"/><circle cx="${44 - r * 0.15}" cy="46" r="${r * 0.42}" fill="var(--ink)" opacity=".75"/><circle cx="${44 - r * 0.25}" cy="${46 - r * 0.12}" r="${r * 0.1}" fill="#fff"/>`;
    };
    const dr = () => {
      const v = V(),
        m = M(),
        cov = PR.filter((z) => inn(z, m, v)).length / PR.length;
      p.draw(
        `<svg x="40" y="12" width="350" height="308" viewBox="40 12 350 308">${m.map((q) => `<ellipse cx="${XX(q[0])}" cy="${YY(q[1])}" rx="${(350 / 6) * Math.sqrt(v[0] * 2.2)}" ry="${(308 / 6) * Math.sqrt(v[1] * 2.2)}" fill="var(--blue)" opacity=".13"/>`).join('')}${m.map((q) => dot(XX(q[0]), YY(q[1]), 3.5, 'var(--blue)', '#fff', 1)).join('')}${pick ? `<path d="M${XX(pick[0]) - 9} ${YY(pick[1])}h18M${XX(pick[0])} ${YY(pick[1]) - 9}v18" stroke="var(--pink)" stroke-width="4"/>` : ''}</svg>`,
      );
      s1(percent(err()));
      s2(percent(cov));
      const bad = pick && !inn(pick, m, v);
      bx.innerHTML = `<div style="display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;align-items:center;min-height:100px">${pick ? `<svg viewBox="0 0 90 92">${cell(pick, bad)}</svg><p>${bad ? 'You sampled a hole. The decoder has never seen this region, so the output is garbage.' : 'A valid cell. Dimension 1 controls its size, dimension 2 its colour.'}</p>` : '<span></span><p>Click the map to decode a cell from that point.</p>'}</div>`;
      return cov;
    };
    p.svg.onclick = (e) => {
      const [x, y] = p.at(e);
      pick = [x * 6 - 3, y * 6 - 3];
      playSound('tap');
      dr();
    };
    c.slider(
      'β (weight of the KL term)',
      0.01,
      1,
      0.01,
      be,
      (v) => {
        be = v;
        dr();
      },
      (v) => formatNumber(v, 2),
    );
    c.btn(
      'Accept this β',
      () => {
        const k = dr();
        if (k < 0.8)
          return c.no('Too many random points fall into holes. The clouds need to overlap more.', 'think');
        if (err() > 0.25)
          return c.no('The space is smooth, but the reconstructions are too blurry. Reduce β.', 'think');
        c.win(
          err() <= 0.15 ? 2 : 1,
          `${percent(k)} of random points work, with ${percent(err())} reconstruction error. That is the VAE trade-off.`,
        );
      },
      1,
    );
    c.btn('Random point', () => {
      pick = [gaussian(), gaussian()].map((v) => clamp(v, -2.9, 2.9));
      playSound('tap');
      dr();
    });
    c.say(
      'Every blue dot is a real cell, stored as two numbers. Could you invent a new cell by picking a random point on this map?',
      'think',
    );
    dr();
  },
});
