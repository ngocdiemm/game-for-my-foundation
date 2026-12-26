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
    why: 'A GAN is a contest between two networks. It can lose its balance, and the generator may paint only a few kinds of images. A diffusion model learns a plain prediction task, which is more stable and keeps more variety. Speed is where GANs still win: they need a single pass.',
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
        'The generator starts from random numbers z and turns them into an image, so another z gives another image. It never sees real images. Only the discriminator does, and the generator learns from the feedback that comes back through it.',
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
        'The output of D is the probability that the image is real. 0.02 means that D is almost sure it is a fake, and D is right. The generator would be winning if D gave its fakes a high value.',
      ),
    ],
    [
      'The balance',
      `If G copies the data distribution perfectly, D can only guess: D(x) = 0.5 everywhere. In theory this is the end of the game. In practice both keep circling around each other, and the loss curves say little about image quality.`,
      checkQuestion(
        'What does D output at the perfect end?',
        '0.5',
        ['0', '1'],
        'If the fakes look exactly like real images, D has no clue left and can only guess. Real and fake are equally likely, so the best answer is 0.5. A value near 0 or 1 would mean that D still sees a difference.',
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
        'A perfect D gives every fake a value near 0, and small changes of the image do not change that. The loss is flat there, so its slope is almost 0. G gets no hint in which direction it should improve.',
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
        'The generator has found one kind of image that fools D and repeats it. Each 1 may look real, but the other nine digits are missing. This loss of variety is called mode collapse. The fault lies in the images of G, not in D.',
      ),
    ],
    [
      'Measure image quality',
      `FID compares the mean and covariance of features of real and generated images. Lower is better. But the features come from a network trained on everyday photos, and FID does not notice copied training images. For medicine: ask experts, search for near copies, and test on a real task.`,
      checkQuestion(
        'A model copies its training images exactly. What does the FID say?',
        'It looks excellent',
        ['It is very bad', 'It cannot be computed'],
        'The FID compares the mean and covariance of image features. Exact copies have the same features as the training images, so the FID looks almost perfect. It cannot see that nothing new was made, so search for copies yourself.',
      ),
    ],
  ],
  problems: [
    () => {
      const d = pick([0.9, 0.8, 0.5, 0.2]);
      return numberProblem(
        `D says ${d} for a real image. What is −ln D(x), its loss?`,
        -Math.log(d),
        `For a real image the loss of D is −ln D(x) = −ln ${d} ≈ ${fmt(-Math.log(d))}. It would be 0 if D said 1. ${d > 0.5 ? 'D is fairly sure and right, so the loss is small.' : d === 0.5 ? 'With 0.5, D is only guessing.' : 'D takes the real image for a fake, so the loss is large.'}`,
        [1 - d, -Math.log(1 - d) === -Math.log(d) ? 0.25 : -Math.log(1 - d)],
      );
    },
    () => {
      const d = pick([0.1, 0.3, 0.6, 0.9]);
      return numberProblem(
        `D says ${d} for a fake. What is its loss −ln(1 − D)?`,
        -Math.log(1 - d),
        `For a fake, D should say 0, so the loss looks at the rest: 1 − ${d} = ${fmt(1 - d)}. Then −ln ${fmt(1 - d)} ≈ ${fmt(-Math.log(1 - d))}. ${d < 0.5 ? 'D rightly doubts the image, so the loss is small.' : 'D takes the fake for real, so it is punished.'} Using −ln ${d} would be the loss for a real image.`,
        [-Math.log(d), d],
      );
    },
    () => {
      const a = randInt(1, 4) / 10;
      return numberProblem(
        `At a point x the data density is ${a} and the generator density ${fmt(a * 3)}. The best D is p_data/(p_data + p_gen). What does it say?`,
        0.25,
        `Put the densities into the formula: ${a}/(${a} + ${fmt(a * 3)}) = ${a}/${fmt(a * 4)} = 0.25. At this point fakes are three times as common as real images, so only 1 in 4 is real. The answer 0.75 would be the share of fakes.`,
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
          ['Mode collapse', 'A sign of a good FID'],
        ],
      ]);
      return textProblem(
        `${q}. What is the name of the problem?`,
        a,
        w,
        {
          'Mode collapse':
            'The generator has found one kind of image that fools the discriminator and keeps repeating it. Each sample may look real, but the variety is gone. This is called mode collapse. A label error cannot be the reason, because a plain GAN uses no labels.',
          'Vanishing gradient for G':
            'If D is always right, its value for fakes is near 0 and hardly reacts to small changes. The loss is flat there, so G gets a gradient of almost 0 and does not know how to improve. In mode collapse G would still fool D.',
          Memorisation:
            'The model repeats images from the training set instead of making new ones, so it has learned them by heart. The FID can still look good. With patient data this is also a privacy problem. In mode collapse the samples would look like each other.',
        }[a],
      );
    },
  ],
});
