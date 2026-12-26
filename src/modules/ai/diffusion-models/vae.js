defineLesson({
  id: 'vae',
  label: 'VAE',
  title: 'A map of cells',
  icon: '<path d="M5 6 17 13v8L5 28ZM35 6 23 13v8l12 7Z"/><circle cx="20" cy="17" r="1.500"/>',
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
      checkQuestion(
        'What does a generative model learn?',
        'What the data look like',
        ['Only the labels', 'Only the borders between classes'],
        'So it can create new examples.',
      ),
    ],
    [
      'Autoencoders',
      `An <b>encoder</b> squeezes an image into a short code z. A <b>decoder</b> rebuilds the image from z. The network must keep what matters. The space of all codes is the <b>latent space</b>.
A plain autoencoder leaves holes in this space. A random z between two known codes may decode into nonsense.`,
      checkQuestion(
        'What is z in an autoencoder?',
        'A short code for the image',
        ['The label', 'The error'],
        'The decoder rebuilds the image from it.',
      ),
    ],
    [
      'The variational idea',
      `A <b>VAE</b> encodes each image as a small cloud, a normal distribution with mean μ and SD σ, and draws z from it. A second force pulls all clouds towards N(0, 1). So the space is filled without holes, and random points decode into sensible images.`,
      checkQuestion(
        'How does a VAE encode an image?',
        'As a small cloud with mean and SD',
        ['As one fixed point', 'As a label'],
        'The clouds fill the holes in the space.',
      ),
    ],
    [
      'The loss has two parts',
      `= L = reconstruction error + β · KL( q(z|x) ‖ N(0, 1) )
= KL = ½·( μ² + σ² − 1 − ln σ² )     for each latent dimension
> μ = 0, σ = 1: KL = 0, a perfect match with the prior
> μ = 2, σ = 1: KL = ½·4 = 2
- β too small: good copies, but holes in the space.
- β too large: a smooth space, but all images look the same (<b>posterior collapse</b>).`,
      checkQuestion(
        'β is far too large. What happens?',
        'All images look the same',
        ['Copies become perfect', 'Training stops'],
        'The codes match the prior and carry no information.',
      ),
    ],
    [
      'KL divergence',
      `= KL(q ‖ p) = E_q[ ln q(z) − ln p(z) ]
It measures how different two distributions are. It is never negative, and 0 only if they are equal. It is not symmetric: KL(q ‖ p) ≠ KL(p ‖ q) in general.`,
      checkQuestion(
        'KL(q ‖ p) = 0. What follows?',
        'q and p are equal',
        ['q is zero', 'p is normal'],
        'KL is 0 only for identical distributions.',
      ),
    ],
    [
      'The reparameterisation trick',
      `You cannot send a gradient through "draw a random number". So write
= z = μ + σ·ε,  with ε from N(0, 1)
The randomness is now outside, and gradients reach μ and σ. The full loss is the negative <b>ELBO</b>, a lower bound on the log-likelihood. <b>GANs</b> use another idea: a generator tries to fool a discriminator. Images are sharp, but training is unstable.`,
      checkQuestion(
        'Why write z = μ + σ·ε?',
        'So that gradients can reach μ and σ',
        ['To make z larger', 'To remove the randomness'],
        'The random part no longer blocks the path.',
      ),
    ],
  ],
  problems: [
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
      const m = randInt(-3, 3);
      return numberProblem(
        `μ = ${fmt(m)}, σ = 1. What is KL = ½(μ² + σ² − 1 − ln σ²)?`,
        (m * m) / 2,
        `½·(${m * m} + 1 − 1 − 0) = ${fmt((m * m) / 2)}.`,
        [m * m || 1, Math.abs(m) || 0.5],
      );
    },
    () =>
      textProblem(
        'Which statement about KL divergence is true?',
        'It is 0 only when both distributions are equal',
        ['It can be negative', 'It is symmetric', 'It is always below 1'],
        'It is not a distance in the strict sense, because direction matters.',
      ),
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
  ],
});
