defineLesson({
  id: 'autoencoder',
  label: 'Autoencoder',
  title: 'Squeeze and rebuild',
  icon: '<path d="M4 5 16 13v10L4 31ZM36 5 24 13v10l12 8Z"/><path d="M20 13v10"/>',
  idea: 'An <b>autoencoder</b> learns to describe an image with a few numbers, the <b>code</b>, and to rebuild the image from them. It needs no labels, because the target is the input itself. The code is useful for compression, for cleaning images and for finding unusual scans. But a random code usually gives nonsense, and this is the reason for the next step, the VAE.',
  medical:
    'An autoencoder trained only on normal heartbeats rebuilds normal ECGs well and strange ones badly. A large error can point a doctor to a recording that deserves a second look.',
  formula: 'z = encoder(x)     x̂ = decoder(z)     loss = mean of (x − x̂)²',
  code: `encoder = nn.Sequential(nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 32))
decoder = nn.Sequential(nn.Linear(32, 128), nn.ReLU(), nn.Linear(128, 784))
z = encoder(x)                      # x has shape (batch, 784)
loss = ((x - decoder(z)) ** 2).mean()
loss.backward()`,
  reading: [
    'Deep Learning, chapter 14: Autoencoders (free book by Goodfellow, Bengio and Courville)',
    'https://www.deeplearningbook.org/contents/autoencoders.html',
  ],
  exercise:
    'Train an autoencoder on MNIST with a code of 2 numbers. Plot the codes, then decode a point that lies between two groups of digits.',
  quiz: {
    question:
      'An autoencoder rebuilds every training scan almost perfectly. Can you now create new scans by decoding random codes?',
    options: [
      'Not reliably, because most random codes were never used in training',
      'Yes, a small rebuilding error guarantees this',
      'Yes, as long as the random codes are short enough',
    ],
    why: 'The loss only looks at codes that belong to real scans. Nothing teaches the decoder what to do with the empty places between them. A random code often lands in such a place and decodes into nonsense.',
  },
  sections: [
    [
      'A narrow passage',
      `An <b>encoder</b> network turns an image x into a short list of numbers, the <b>code</b> z. A <b>decoder</b> network turns z back into an image x̂.
> 28 × 28 pixels = 784 numbers → code of 32 numbers → 784 numbers
The short code is the <b>bottleneck</b>. Not everything fits through, so the network must find what the images have in common. If z had 784 numbers too, it could just copy the pixels.`,
      checkQuestion(
        'Why is the code smaller than the image?',
        'So that the network cannot simply copy the pixels',
        ['So that every image gets the same code', 'So that the decoder needs no training'],
        'With a code as large as the image, plain copying gives a perfect result and nothing is learned. A short code forces the network to keep the main patterns, such as shape and position. Different images still get different codes.',
      ),
      flowFigure({
        label: 'An autoencoder from input to rebuilt image',
        steps: ['image x: 784 numbers', 'encoder', 'code z: 32 numbers', 'decoder', 'rebuilt image x̂'],
      }),
    ],
    [
      'The reconstruction loss',
      `Compare the rebuilt image with the original, pixel by pixel:
= loss = mean of (x − x̂)²
> x = (1, 0, 0.5) and x̂ = (0.8, 0.1, 0.5)
> squares: 0.04, 0.01, 0, so the mean is 0.05/3 ≈ 0.017
This is the <b>reconstruction loss</b>. The input is its own target, so nobody has to write labels. If a detail does not fit into the code, the decoder paints an average of the options, which looks blurred.`,
      checkQuestion(
        'x = (2, 4) and x̂ = (2, 2). What is the mean squared error?',
        '2',
        ['4', '1'],
        'The differences are 2 − 2 = 0 and 4 − 2 = 2. Their squares are 0 and 4, and the mean is (0 + 4)/2 = 2. The value 4 forgets to divide by two pixels, and 1 forgets to square.',
      ),
    ],
    [
      'A curved relative of PCA',
      `PCA also describes data with a few numbers: it finds the flat directions along which the data vary most. Take an autoencoder with <b>only linear layers</b> and squared error. Its best solution uses the same flat subspace as PCA.
With activation functions such as ReLU, encoder and decoder can bend. Then the code can follow <b>curved</b> patterns, for example a face that turns to the side.`,
      checkQuestion(
        'What do activation functions add compared with PCA?',
        'The code can follow curved patterns',
        ['The code no longer loses information', 'The training needs labels'],
        'Linear layers can only project the data onto a flat subspace, just as PCA does. Activation functions allow bends, so a few numbers can follow a curved shape. Some information is still lost, because the code is short.',
      ),
    ],
    [
      'Cleaning noisy images',
      `A <b>denoising autoencoder</b> gets a damaged input but must produce the clean image:
= loss = mean of (x − decoder(encoder(x + noise)))²
To remove the noise, it must know what real images look like. So a copy of the input is no longer a good answer, even if the code is large. Keep this idea in mind: diffusion models take it further, with many noise levels.`,
      checkQuestion(
        'Why is copying the input a bad answer for a denoising autoencoder?',
        'The copy would still contain the noise',
        ['The copy would be too small', 'The code has no room for noise'],
        'The loss compares the output with the clean image, not with the noisy input. A copy carries all the noise along, so its error stays large. The network has to learn how clean images look.',
      ),
    ],
    [
      'Finding unusual scans',
      `Train only on normal scans. The network learns to rebuild normal anatomy, and it often fails on things it has never seen. So use the error as an alarm:
- Measure the error on other normal scans.
- Set a limit, for example mean + 3 standard deviations.
- Look at every scan above the limit.
Be careful: some lesions are rebuilt well and stay hidden, and a harmless artefact can also raise the error.`,
      checkQuestion(
        'A scan has a very large reconstruction error. What can you conclude?',
        'It differs from the training scans and needs a look',
        ['The patient is ill', 'The code was too large'],
        'A large error only says that the network has rarely seen something like this. The reason may be a disease, but also movement, a metal implant or another scanner. A person has to check the scan.',
      ),
    ],
    [
      'Holes in the latent space',
      `All possible codes together form the <b>latent space</b>. Each training image is one point in it. The network may put these points anywhere, with large empty areas between them. The decoder was never trained there.
> cats near z = −8, dogs near z = 9: what is z = 1?
Nobody knows, and the output is often nonsense. To create new images we need a space without holes. The <b>variational autoencoder</b> (VAE) builds one.`,
      checkQuestion(
        'Why does a random code often decode into nonsense?',
        'It lands where the decoder was never trained',
        ['The decoder forgets old images', 'Random codes are too long'],
        'The decoder has only practised with the codes of training images. Between them are empty areas, and nothing in the loss says what should appear there. A random point usually falls into such a hole.',
      ),
    ],
  ],
  problems: [
    () => {
      const side = pick([16, 32, 64]);
      const code = pick([16, 32, 64]);
      const total = side * side;
      return numberProblem(
        `An image has ${side} × ${side} grey pixels, the code has ${code} numbers. How many times fewer numbers is that?`,
        total / code,
        `First count the pixels: ${side}·${side} = ${total}. Then divide by the length of the code: ${total}/${code} = ${fmt(total / code)}. One side alone does not count all pixels.`,
        [side / code, total - code, (2 * side) / code],
      );
    },
    () => {
      const a = randInt(1, 6);
      const b = randInt(1, 6);
      const d1 = randInt(1, 3);
      const d2 = randInt(1, 3) + 1;
      const value = (d1 * d1 + d2 * d2) / 2;
      return numberProblem(
        `x = (${a}, ${b}) and x̂ = (${a + d1}, ${fmt(b - d2)}). What is the mean squared error?`,
        value,
        `The differences x − x̂ are ${fmt(-d1)} and ${d2}. Squaring removes the signs: ${d1 * d1} and ${d2 * d2}. The mean is (${d1 * d1} + ${d2 * d2})/2 = ${fmt(value)}.`,
        [d1 * d1 + d2 * d2, (d1 + d2) / 2, (d2 - d1) / 2],
      );
    },
    () => {
      const m = randInt(2, 6) / 100;
      const s = pick([0.01, 0.02]);
      const k = pick([2, 3]);
      return numberProblem(
        `Errors on normal scans have mean ${fmt(m)} and standard deviation ${s}. The alarm limit is mean + ${k} standard deviations. What is it?`,
        m + k * s,
        `Go ${k} standard deviations above the mean: ${fmt(m)} + ${k}·${s} = ${fmt(m)} + ${fmt(k * s)} = ${fmt(m + k * s)}. Most normal scans stay below this limit, so a scan above it is worth a look.`,
        [m + s, k * s, k * (m + s)],
      );
    },
    () => {
      const [question, answer, wrong, solution] = pick([
        [
          'You want to remove grain from X-ray images. How do you train the autoencoder?',
          'Noisy image as input, clean image as target',
          ['Clean image as input, noisy image as target', 'Noisy image as input and as target'],
          'The network should learn the way from noisy to clean, so the target has to be clean. With the noisy image as target it would learn to keep the grain, and the other direction would teach it to add grain.',
        ],
        [
          'You make the code as large as the image, without adding noise. What is the danger?',
          'The network copies pixels and learns little',
          ['The error becomes very large', 'The network needs labels'],
          'With enough room, every pixel can pass straight through. The error is then close to zero, but the code says nothing useful about the image. A bottleneck or added noise prevents this shortcut.',
        ],
        [
          'You want to find unusual scans by their reconstruction error. Which scans do you train on?',
          'Only normal scans',
          ['Only scans with rare diseases', 'As many different lesions as possible'],
          'The network should become good at normal anatomy and nothing else. Then unusual scans tend to stand out by a large error. If it practises on lesions, it learns to rebuild them too, and the alarm stays silent.',
        ],
      ]);
      return textProblem(question, answer, wrong, solution);
    },
  ],
});
