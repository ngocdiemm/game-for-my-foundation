defineLesson({
  id: 'vae',
  label: 'VAE',
  title: 'A map of cells',
  icon: '<path d="M5 6 17 13v8L5 28ZM35 6 23 13v8l12 7Z"/><circle cx="20" cy="17" r="1.500"/>',
  idea: 'A <b>variational autoencoder</b> encodes each item as a small cloud instead of a point. The <b>KL term</b> pulls all clouds towards one shared normal distribution, so the latent space has few holes and you can sample from it. <b>β</b> sets the balance. Too low: sharp copies but holes. Too high: smooth but blurry, and in the end the code ignores the input (<b>posterior collapse</b>).',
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
    why: 'With little KL pressure, the clouds shrink to points and drift far apart. The decoder never practises on the places between them, so random points give garbage. A KL weight that is too high would show the opposite: poor copies.',
  },
  sections: [
    [
      'From a point to a cloud',
      `A plain autoencoder turns each image into one point of the latent space and leaves holes between the points. A <b>VAE</b> turns each image into a small cloud, a normal distribution q(z|x). The encoder gives two outputs for each latent number: the centre μ and the spread σ.
> scan A: μ = 1.2, σ = 0.3
> in training, z is drawn from this cloud: 1.0, 1.4, 1.3, ...
All these z must decode to scan A. So near points give similar images.`,
      checkQuestion(
        'What does the encoder of a VAE give for each latent number?',
        'A centre μ and a spread σ',
        ['One fixed value z', 'The probability of a class'],
        'The two outputs describe a cloud of possible codes instead of one point. In training z is drawn from this cloud, so the decoder practises on a whole area. A single fixed value is what a plain autoencoder gives.',
      ),
      flowFigure({
        label: 'A variational autoencoder from input to output',
        steps: ['image x', 'encoder', 'μ and σ', 'draw z from the cloud', 'decoder', 'image x̂'],
      }),
    ],
    [
      'Two forces in the loss',
      `The loss is the negative ELBO, the bound on the log-likelihood:
= loss = reconstruction error + KL( q(z|x) ‖ N(0, 1) )
- <b>Reconstruction</b> pushes clouds apart and makes them small, so that images are not mixed up.
- <b>KL</b> pulls every cloud towards N(0, 1): centre 0, spread 1.
Together they pack the clouds closely around 0, with little empty space between them. Without the KL term, the clouds would shrink to points and the holes would return.`,
      checkQuestion(
        'What would happen without the KL term?',
        'The clouds shrink to points and holes appear',
        ['All clouds become N(0, 1)', 'The images can no longer be rebuilt'],
        'The reconstruction alone prefers tiny clouds far apart, because then no two images are confused. The rebuilt images would be fine, but the space between them stays empty. Only the KL term pulls the clouds to N(0, 1).',
      ),
    ],
    [
      'The KL term in numbers',
      `For a normal distribution against N(0, 1) there is a ready formula for each latent number:
= KL = ½·( μ² + σ² − 1 − ln σ² )
> μ = 0, σ = 1: ½·(0 + 1 − 1 − 0) = 0, a perfect match
> μ = 2, σ = 1: ½·(4 + 1 − 1 − 0) = 2, far from the centre
> μ = 0, σ = 0.1: ½·(0.01 − 1 + 4.61) = 1.81, too narrow
Both a shifted centre and a wrong spread cost something. Very narrow clouds become expensive, because −ln σ² grows.`,
      checkQuestion(
        'μ = 3 and σ = 1. What is the KL term?',
        '4.5',
        ['9', '3'],
        'With σ = 1 the parts σ² − 1 and ln σ² are both 0. Only the centre counts: ½·3² = ½·9 = 4.5. The value 9 forgets the factor ½, and 3 forgets to square.',
      ),
    ],
    [
      'The reparameterisation trick',
      `The encoder must learn better μ and σ, but "draw a random z" has no derivative. So move the randomness outside:
= z = μ + σ·ε,   ε from N(0, 1)
The distribution of z is the same, but now z is a simple function of μ and σ:
= dz/dμ = 1   and   dz/dσ = ε
> μ = 1, σ = 0.5, ε = −2: z = 1 + 0.5·(−2) = 0
The gradient flows through μ and σ, and ε is treated like a given number.`,
      checkQuestion(
        'Why write z = μ + σ·ε?',
        'So that gradients can reach μ and σ',
        ['So that z is no longer random', 'So that z stays between 0 and 1'],
        'A random draw blocks the gradient, because it is not a function you can differentiate. Here the draw is only in ε, and z depends on μ and σ by adding and multiplying. z is still random.',
      ),
    ],
    [
      'β and posterior collapse',
      `The <b>β-VAE</b> gives the KL term a weight:
= loss = reconstruction error + β·KL
- β small: good copies, but holes in the space.
- β large: a smooth space, but blurry copies.
In the extreme, the encoder gives μ = 0 and σ = 1 for <b>every</b> image. Then KL = 0, but z says nothing about x. This is <b>posterior collapse</b>. It also happens if the decoder is so strong that it does not need z. A usual remedy: start with β = 0 and raise it slowly.`,
      checkQuestion(
        'For every image the encoder gives μ = 0 and σ = 1. What does this mean?',
        'z carries no information about the image',
        ['The VAE is perfectly trained', 'The decoder copies every image'],
        'If all images have the same cloud, nobody can tell from z which image was meant. The KL term is a perfect 0, but this is a trap. The decoder can then only produce outputs that ignore the input.',
      ),
    ],
    [
      'Creating new data',
      `After training you no longer need the encoder. Draw z from N(0, 1) and decode it: a new image appears. You can also walk from one code to another and watch a cell change.
VAE images are often <b>blurred</b>. If z leaves several sharp versions possible, squared error rewards their average. GANs and diffusion models are sharper.
In medicine VAEs help to group single cells, to fill gaps in data and to compress scans for latent diffusion. A small lesion may get lost in the blur.`,
      checkQuestion(
        'Why are VAE images often blurred?',
        'Squared error rewards the average of the possible images',
        ['The random z has too many decimals', 'The encoder is missing during sampling'],
        'One code can fit several sharp images that differ in detail. An average of them has the smallest squared error, so the decoder paints this average. Fine lines at different places then turn into a blur.',
      ),
    ],
  ],
  problems: [
    () => {
      const m = randInt(-3, 3);
      const s = pick([0.5, 1, 2]);
      const e = pick([-1, 0.5, 1, -0.5]);
      const show = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return numberProblem(
        `μ = ${fmt(m)}, σ = ${s}, ε = ${fmt(e)}. What is z?`,
        m + s * e,
        `Use z = μ + σ·ε. First stretch the noise by the spread: ${s}·${show(e)} = ${fmt(s * e)}. Then move it to the centre: ${fmt(m)} + ${show(s * e)} = ${fmt(m + s * e)}.`,
        [m + e, (m + s) * e, m - s * e],
      );
    },
    () => {
      const m = randInt(-3, 3);
      return numberProblem(
        `μ = ${fmt(m)}, σ = 1. What is KL = ½·(μ² + σ² − 1 − ln σ²)?`,
        (m * m) / 2,
        `With σ = 1, the parts σ² − 1 and ln σ² are both 0. Only the centre is left: ½·${m < 0 ? `(${fmt(m)})` : m}² = ½·${m * m} = ${fmt((m * m) / 2)}. ${m ? 'The further the centre is from 0, the higher the price.' : 'The cloud is exactly N(0, 1), so there is no price.'}`,
        [m * m || 1, Math.abs(m) || 0.5],
      );
    },
    () => {
      const [s, square, log] = pick([
        [0.5, 0.25, -1.386],
        [2, 4, 1.386],
        [0.1, 0.01, -4.605],
      ]);
      const value = (square - 1 - log) / 2;
      return numberProblem(
        `μ = 0, σ = ${s}, ln σ² = ${fmt(log, 3)}. What is KL = ½·(μ² + σ² − 1 − ln σ²)?`,
        value,
        `Put in the numbers: ½·(0 + ${square} − 1 − ${log < 0 ? `(${fmt(log, 3)})` : fmt(log, 3)}) = ½·${fmt(2 * value, 3)} = ${fmt(value)}. The centre is right, but the cloud is too ${s < 1 ? 'narrow' : 'wide'}, and this also has a price.`,
        [2 * value, 0, (square - 1 + log) / 2],
      );
    },
    () => {
      const [question, answer, wrong, solution] = pick([
        [
          'β is very small. What do you expect?',
          'Good copies, but random points decode into nonsense',
          ['All outputs look alike, because z is ignored', 'The clouds become exactly N(0, 1)'],
          'The KL term hardly counts, so the network cares only about good copies. The clouds shrink and move apart, and holes appear between them. A random point then often falls into a hole.',
        ],
        [
          'β is very large. What do you expect?',
          'All outputs look alike, because z is ignored',
          ['Good copies, but random points decode into nonsense', 'The clouds shrink to single points'],
          'The KL term dominates, so every cloud is pushed to exactly N(0, 1). Then all images share the same cloud, and z no longer says which image was meant. The decoder can only paint an average.',
        ],
        [
          'You want to create a new cell image with a trained VAE. What do you do?',
          'Draw z from N(0, 1) and run the decoder',
          ['Draw z from N(0, 1) and run the encoder', 'Average the pixels of all training images'],
          'The KL term has placed the codes of real images around N(0, 1), so a draw from there is a sensible code. The decoder turns codes into images. The encoder works in the other direction and is not needed.',
        ],
      ]);
      return textProblem(question, answer, wrong, solution);
    },
  ],
});
