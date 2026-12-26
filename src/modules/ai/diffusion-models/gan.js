defineLesson({
  id: 'gan',
  label: 'GAN',
  title: 'The forger and the detective',
  icon: '<circle cx="11" cy="14" r="6"/><path d="M4 30c0-9 14-9 14 0"/><circle cx="28" cy="14" r="6"/><path d="m32 18 5 6"/>',
  idea: 'A <b>generator</b> turns noise into images, a <b>discriminator</b> tries to unmask them. Each improves the other. The images are sharp and quick to make, but training is unstable and can lose variety.',
  medical:
    'GANs were used to turn MRI into CT-like images for radiotherapy planning. They can also invent or remove a lesion, so every use needs checking.',
  formula: 'min_G max_D  E[ln D(x)] + E[ln(1 − D(G(z)))]',
  code: `# one training step (PyTorch style)
d_loss = bce(D(real), ones) + bce(D(G(z).detach()), zeros)
d_loss.backward(); opt_d.step()
g_loss = bce(D(G(z)), ones)      # the generator wants "real"
g_loss.backward(); opt_g.step()`,
  reading: ['Generative Adversarial Networks (paper)', 'https://arxiv.org/abs/1406.2661'],
  exercise: 'Train a tiny GAN on points from a circle in 2D and plot the samples every 100 steps.',
  quiz: {
    question: 'Why did diffusion models replace GANs for many tasks?',
    options: ['Stable training and more variety', 'Sampling is faster', 'They need no neural network'],
    why: 'Speed is the one point where GANs still win: a single pass.',
  },
  sections: [
    [
      'Two players',
      `- Generator G: noise z in, image out. It wants to fool D.
- Discriminator D: image in, probability "real" out.
D is an ordinary classifier. G never sees a real image. It learns only from the gradient that comes back through D.`,
      checkQuestion(
        'What does the generator get as input?',
        'Random noise',
        ['Real images', 'Labels of D'],
        'Another z gives another image.',
      ),
      flowFigure({
        label: 'How a GAN works',
        steps: ['noise z', 'generator', 'fake image', 'discriminator', 'real or fake?'],
      }),
    ],
    [
      'The game',
      `= min_G max_D  E[ln D(x)] + E[ln(1 − D(G(z)))]
D raises this value, G lowers it. They take turns with gradient steps.
> D says 0.9 for a real image: ln 0.9 = −0.11, good for D
> D says 0.9 for a fake: ln 0.1 = −2.30, bad for D`,
      checkQuestion(
        'D gives a fake image 0.02. Who is winning?',
        'The discriminator',
        ['The generator', 'Nobody'],
        'It is almost sure that the image is fake.',
      ),
    ],
    [
      'The balance',
      `If G copies the data distribution perfectly, D can only guess: D(x) = 0.5 everywhere. In theory this is the end of the game. In practice both keep circling around each other, and the loss curves say little about image quality.`,
      checkQuestion(
        'What does D output at the perfect end?',
        '0.5',
        ['0', '1'],
        'Real and fake can no longer be told apart.',
      ),
    ],
    [
      'When D is too strong',
      `At the start fakes are obvious, D(G(z)) is near 0, and the curve ln(1 − D) is flat there: G gets no gradient. Trick: let G maximise ln D(G(z)) instead.
The Wasserstein GAN measures a distance between distributions rather than right or wrong, which gives useful gradients all the time.`,
      checkQuestion(
        'Why does G stop learning when D is perfect?',
        'Its gradient is almost 0',
        ['It has no more noise', 'D is switched off'],
        'The loss is flat there.',
      ),
    ],
    [
      'Mode collapse',
      `G may find one image that always fools D and paint only that. All samples look the same: mode collapse. Remedies: show D whole batches so that it sees the lack of variety, use other losses, regularise D.
A diffusion model must explain every training image, so it does not have this problem to the same degree.`,
      checkQuestion(
        'A GAN trained on 10 digits draws only the digit 1. What is this?',
        'Mode collapse',
        ['Overfitting of D', 'Underflow'],
        'Variety is lost, though each image looks real.',
      ),
    ],
    [
      'Measure image quality',
      `FID compares the mean and covariance of features of real and generated images. Lower is better. But the features come from a network trained on everyday photos, and FID does not notice copied training images. For medicine: ask experts, search for near copies, and test on a real task.`,
      checkQuestion(
        'A model copies its training images exactly. What does the FID say?',
        'It looks excellent',
        ['It is very bad', 'It cannot be computed'],
        'So you must search for copies yourself.',
      ),
    ],
  ],
  problems: [
    () => {
      const d = pick([0.9, 0.8, 0.5, 0.2]);
      return numberProblem(
        `D says ${d} for a real image. What is −ln D(x), its loss?`,
        -Math.log(d),
        `−ln ${d}.`,
        [1 - d, -Math.log(1 - d) === -Math.log(d) ? 0.25 : -Math.log(1 - d)],
      );
    },
    () => {
      const d = pick([0.1, 0.3, 0.6, 0.9]);
      return numberProblem(
        `D says ${d} for a fake. What is its loss −ln(1 − D)?`,
        -Math.log(1 - d),
        `−ln ${fmt(1 - d)}.`,
        [-Math.log(d), d],
      );
    },
    () => {
      const a = randInt(1, 4) / 10;
      return numberProblem(
        `At a point x the data density is ${a} and the generator density ${fmt(a * 3)}. The best D is p_data/(p_data + p_gen). What does it say?`,
        0.25,
        `${a}/(${a} + ${fmt(a * 3)}).`,
        [0.75, 0.33, 0.5],
      );
    },
    () => {
      const [q, a, w] = pick([
        ['All samples look alike', 'Mode collapse', ['Overconfidence', 'A label error']],
        [
          'D is always right and G no longer improves',
          'Vanishing gradient for G',
          ['Mode collapse', 'Too much variety'],
        ],
        [
          'Samples are near copies of training images',
          'Memorisation',
          ['Mode collapse', 'A good FID problem'],
        ],
      ]);
      return textProblem(
        `${q}. What is the name of the problem?`,
        a,
        w,
        'Variety, gradient and copying are three different problems.',
      );
    },
  ],
});
