defineLesson({
  id: 'diffusion',
  label: 'Diffusion',
  title: 'From noise to heart',
  icon: '<circle cx="8" cy="9" r="1.500"/><circle cx="12" cy="22" r="1.500"/><circle cx="5" cy="27" r="1.500"/><path d="M12 15h8M17 11l4 4-4 4"/><path d="M31 25c-9-6-6-12-2-10l2 2 2-2c4-2 7 4-2 10Z"/>',
  goal: 'First add noise until at most 5% of the signal is left. Then rebuild the heart with 90% quality. 15 steps or fewer earns full stars.',
  idea: 'A <b>diffusion model</b> learns to undo noise. The <b>forward process</b> mixes data with Gaussian noise until nothing is left. The network is trained to predict the noise, and generation runs in <b>reverse</b> from pure noise. One big step gives the <b>average</b> of all possible answers, which is a blur. Many small steps let each sample commit to one answer. This level uses the exact denoiser for 120 training points. A perfect denoiser mostly copies its training data, and real networks generalise because they are imperfect.',
  medical:
    'Researchers have extracted near-copies of training images from diffusion models. With patient scans that is a privacy risk, so synthetic data is not automatically anonymous.',
  formula: 'x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε\nloss = ‖ ε − ε_θ(x_t, t) ‖²',
  code: `# one DDPM training step
t = torch.randint(0, T, (len(x0),))
eps = torch.randn_like(x0)
a = alpha_bar[t].view(-1, 1)
xt = a.sqrt() * x0 + (1 - a).sqrt() * eps
loss = ((eps - model(xt, t)) ** 2).mean()`,
  reading: [
    'Ho, Jain and Abbeel (2020), Denoising Diffusion Probabilistic Models',
    'https://arxiv.org/abs/2006.11239',
  ],
  exercise:
    'Train a small MLP to diffuse 2D points into a heart. Then read Carlini et al. (2023) at <a href="https://arxiv.org/abs/2301.13188">arxiv.org/abs/2301.13188</a> on extracting training data.',
  quiz: {
    question:
      'A hospital shares "synthetic" scans from a diffusion model trained on 200 patients. What is the main worry?',
    options: [
      'The model may have memorised real patients',
      'Diffusion models cannot make greyscale images',
      'Synthetic scans are always blurry',
    ],
    why: 'Small datasets and long training raise the risk of memorisation. Run a nearest-neighbour check against the training set.',
  },
  sections: [
    [
      'Destroy, then learn to repair',
      `Take an image and add a little noise again and again until only noise is left. That is easy. Then train a network to undo one small step. Start from pure noise, repair many times, and a new image appears. This is a <b>diffusion model</b>.`,
    ],
    [
      'The forward process',
      `= xₜ = √ᾱₜ · x₀ + √(1 − ᾱₜ) · ε,  with ε from N(0, 1)
ᾱₜ (alpha bar) falls from 1 to almost 0. It says how much of the signal's variance is left. You can jump to any step t directly.
> ᾱ = 0.64: xₜ = 0.8·x₀ + 0.6·ε
> The squares add up to 1 (0.64 + 0.36), so the total variance stays constant`,
    ],
    [
      'Training is simple',
      `- Take an image x₀, a random step t and random noise ε.
- Make xₜ with the formula above.
- The network guesses the noise: ε̂ = net(xₜ, t).
= loss = ‖ ε − ε̂ ‖²
It is only a mean squared error. That is why training is much more stable than for GANs.`,
    ],
    [
      'Sampling',
      `Start with noise. In each step, estimate the noise, remove a part of it, and usually add a little fresh noise. The first models needed 1,000 steps. Better samplers such as DDIM need 20 to 50, and distilled models only a few.`,
    ],
    [
      'Guidance and latent diffusion',
      `To follow a text prompt, compute the noise with and without the prompt and go further in that direction (<b>classifier-free guidance</b>). A large guidance scale follows the prompt closely but reduces variety. <b>Latent diffusion</b> (Stable Diffusion) works on the small code of an autoencoder instead of on pixels, which is much cheaper.`,
    ],
    [
      'Use in health research',
      `- Synthetic scans for rare diseases, better image quality with less radiation, protein and molecule design
- Risks: the model may <b>memorise</b> and reveal a real patient, invent a lesion that does not exist, or repeat bias
- Check: do synthetic data improve a model on <b>real</b> test data? FID alone does not answer this.`,
    ],
  ],
  problems: [
    () => {
      const a = pick([
          [0.64, 0.8, 0.6],
          [0.36, 0.6, 0.8],
          [0.25, 0.5, 0.866],
        ]),
        x = randInt(1, 5),
        e = randNonZero(-2, 2);
      return numberProblem(
        `ᾱ = ${a[0]}, x₀ = ${x}, ε = ${fmt(e)}. What is xₜ?`,
        a[1] * x + a[2] * e,
        `√${a[0]} = ${a[1]} and √${fmt(1 - a[0])} = ${a[2]}. ${a[1]}·${x} + ${a[2]}·(${fmt(e)}) = ${fmt(a[1] * x + a[2] * e)}.`,
        [a[0] * x + (1 - a[0]) * e, x + e],
      );
    },
    () => {
      const p = [0.9, 0.8, 0.5],
        n = randInt(2, 3),
        v = p.slice(0, n).reduce((s, x) => s * x, 1);
      return numberProblem(
        `α₁ to α₃ are 0.9, 0.8, 0.5. ᾱₜ is the product of the first t values. What is ᾱ${n === 2 ? '₂' : '₃'}?`,
        v,
        `${p.slice(0, n).join('·')} = ${fmt(v)}.`,
        [p[n - 1], p.slice(0, n).reduce((s, x) => s + x, 0) / n, 1 - v],
      );
    },
    () =>
      textProblem(
        'What does the network in a standard diffusion model predict during training?',
        'The noise that was added',
        ['The label of the image', 'The next word', 'Whether an image is fake'],
        'Knowing the noise is enough to compute the cleaner image.',
      ),
    () =>
      textProblem(
        'How do you best test whether synthetic scans are useful?',
        'Train with them and measure on real test patients',
        ['Look at five nice examples', 'Measure on synthetic test data', 'Count how many you made'],
        'Only real patients show whether something useful was learned.',
      ),
  ],
  run(c) {
    const N = 120,
      H = Array.from(
        {
          length: N,
        },
        (_, i) => {
          const t = (i / N) * 2 * Math.PI;
          return [
            Math.sin(t) ** 3 * 0.95,
            ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2) / 16) *
              0.95,
          ];
        },
      ),
      E = H.map(() => [gaussian(), gaussian()]),
      h2 = 0.0009;
    let ph = 0,
      al = 1,
      st = 1,
      x = null,
      run = 0;
    const p = createPlot(c, 'x', 'y'),
      s1 = c.stat('Signal left'),
      s2 = c.stat('Quality'),
      s3 = c.stat('Steps'),
      XX = (v) => plotX((v + 2.6) / 5.2),
      YY = (v) => plotY((v + 2.6) / 5.2);
    const den = (q, a, s) => {
      const v = s * s + a * a * h2;
      let W = 0,
        m = [0, 0],
        b = 1e9;
      const d = H.map((k) => {
        const e = ((q[0] - a * k[0]) ** 2 + (q[1] - a * k[1]) ** 2) / 2 / v;
        b = Math.min(b, e);
        return e;
      });
      H.forEach((k, i) => {
        const w = Math.exp(b - d[i]);
        W += w;
        m[0] += w * k[0];
        m[1] += w * k[1];
      });
      return m.map((k, i) => {
        k /= W;
        return k + ((a * h2) / v) * (q[i] - a * k);
      });
    };
    const dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
      qual = () =>
        Math.min(
          x.filter((q) => H.some((k) => dd(q, k) < 0.09)).length / x.length,
          H.filter((k) => x.some((q) => dd(q, k) < 0.16)).length / N,
        );
    const dr = (q = null) => {
      const pts = ph
        ? x
        : H.map((k, i) => [
            Math.sqrt(al) * k[0] + Math.sqrt(1 - al) * E[i][0],
            Math.sqrt(al) * k[1] + Math.sqrt(1 - al) * E[i][1],
          ]);
      p.draw(
        `<svg x="40" y="12" width="350" height="308" viewBox="40 12 350 308">${pts.map((k) => dot(XX(k[0]), YY(k[1]), 4, ph ? 'var(--blue)' : 'var(--pink)', '#fff', 0.8)).join('')}</svg>`,
      );
      s1(percent(ph ? 0 : al));
      s2(q == null ? '?' : percent(q));
      s3(ph ? st : '0');
    };
    const nz = () => {
      x = Array.from(
        {
          length: 200,
        },
        () => [gaussian(), gaussian()],
      );
    };
    const sl = c.slider(
      'Forward: noise added',
      0,
      100,
      1,
      0,
      (v) => {
        if (ph) return;
        al = Math.cos(((v / 100) * Math.PI) / 2) ** 2;
        dr();
      },
      (v) => v + '%',
    );
    const b = c.btn(
      'Lock the noise level',
      () => {
        if (run) return;
        if (!ph) {
          if (al > 0.05)
            return c.no(
              `${percent(al)} of the signal is still there. If training stops here, the model never learns to start from pure noise.`,
              'think',
            );
          ph = 1;
          $('#r0').disabled = true;
          c.slider('Reverse: number of steps', 1, 50, 1, 1, (v) => {
            if (run) return;
            st = v;
            s3(v);
          });
          nz();
          b.textContent = 'Generate';
          dr();
          playSound('good');
          return c.say('Pure noise. Now run it backwards. Start with a single step and see what happens.');
        }
        nz();
        run = 1;
        let i = 0;
        const n = st,
          f = (k) => ((0.985 * Math.PI) / 2) * (1 - k / n);
        dr();
        c.say('Each step predicts the clean data, then moves a little way towards it.', 'think');
        c.every(Math.max(45, Math.min(260, 1500 / n)), () => {
          const a = Math.cos(f(i)),
            s = Math.sin(f(i)),
            a2 = Math.cos(f(i + 1)),
            s2 = Math.sin(f(i + 1));
          x = x.map((q) => {
            const z = den(q, a, s);
            return z.map((k, j) => a2 * k + (s2 * (q[j] - a * k)) / s);
          });
          i++;
          dr();
          if (i === n) {
            c.stop();
            run = 0;
            const u = qual();
            dr(u);
            if (u >= 0.9)
              c.win(
                n <= 15 ? 2 : 1,
                `${percent(u)} quality in ${n} steps. Nearly every sample committed to one part of the heart.`,
                1400,
              );
            else
              c.no(
                n < 3
                  ? 'One jump lands on the average of all training points, which is a blob in the middle. Use more steps.'
                  : `${percent(u)} quality. The samples are not settled on the outline yet. Use more steps.`,
              );
          }
        });
      },
      1,
    );
    c.say('This heart is the training data. Diffusion starts by destroying it. Add noise slowly and watch.');
    dr();
  },
});
