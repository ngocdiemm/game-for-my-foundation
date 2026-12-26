defineLesson({
  id: 'diffusion',
  label: 'Diffusion',
  title: 'From noise to heart',
  icon: '<circle cx="8" cy="9" r="1.500"/><circle cx="12" cy="22" r="1.500"/><circle cx="5" cy="27" r="1.500"/><path d="M12 15h8M17 11l4 4-4 4"/><path d="M31 25c-9-6-6-12-2-10l2 2 2-2c4-2 7 4-2 10Z"/>',
  idea: 'A <b>diffusion model</b> learns to undo noise. The <b>forward process</b> mixes data with Gaussian noise until nothing is left. The network is trained to guess the noise, and new images are made in <b>reverse</b>, from pure noise. One big step would give the <b>average</b> of all possible answers, which is a blur. Many small steps let each sample settle on one answer. This lesson shows the whole picture; the next ones explain each part.',
  medical:
    'Researchers have extracted near-copies of training images from diffusion models. With patient scans that is a privacy risk, so synthetic data is not automatically anonymous.',
  formula: 'xₜ = √ᾱₜ · x₀ + √(1 − ᾱₜ) · ε\nloss = ‖ ε − ε̂ ‖²,   ε̂ = net(xₜ, t)',
  code: `# one training step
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
    why: 'With only 200 patients, the network sees each scan very often and may learn it by heart. A "synthetic" scan can then be a near-copy of a real one. Compare each new scan with its closest training scans before sharing.',
  },
  sections: [
    [
      'Destroy, then learn to repair',
      `Take an image and add a little noise, again and again, until only noise is left. That is easy and needs no learning. Now train a network to undo one small step. Start from pure noise, repair many times, and a new image appears. This is a <b>diffusion model</b>.
It resembles a sculptor who begins with a rough block and removes a little at a time. No single step has to be brilliant.`,
      checkQuestion(
        'What does the network of a diffusion model learn?',
        'To undo a small step of noise',
        ['To add noise to an image', 'To recognise what an image shows'],
        'Adding noise is a fixed recipe, so there is nothing to learn. The way back is hard, because one must know what real images look like. The network learns this small repair and repeats it many times.',
      ),
      flowFigure({
        label: 'Forward and reverse direction of a diffusion model',
        steps: [
          'clean image',
          'add noise in small steps',
          'pure noise',
          'remove noise in small steps',
          'new image',
        ],
      }),
    ],
    [
      'The way to noise',
      `Adding noise is called the <b>forward process</b>. Call the clean image x₀ and the noisy version after t steps xₜ. You can make xₜ in one jump, as a mix of image and noise:
= xₜ = √ᾱₜ·x₀ + √(1 − ᾱₜ)·ε,   ε from N(0, 1)
ᾱₜ (say "alpha bar") tells how much of the image is left. It falls from almost 1 to almost 0.
> ᾱₜ = 0.64: xₜ = 0.8·x₀ + 0.6·ε
Where this formula comes from is the topic of a later lesson.`,
      checkQuestion(
        'ᾱₜ is close to 0. What does xₜ look like?',
        'Almost pure noise',
        ['Almost the clean image', 'A black image'],
        'The image is multiplied by √ᾱₜ, which is then close to 0, so it nearly vanishes. The noise is multiplied by √(1 − ᾱₜ), close to 1. The noise takes over, so the image is grainy, not black.',
      ),
    ],
    [
      'Training: guess the noise',
      `- Take a clean image x₀, a random step t and random noise ε.
- Mix them to get xₜ.
- The network sees xₜ and t and guesses the noise: ε̂ = net(xₜ, t).
- Compare the guess with the truth:
= loss = ‖ ε − ε̂ ‖²
We made the noise ourselves, so the right answer is always known. This is ordinary prediction with a squared error. There is no opponent as in a GAN, so training is much more stable.`,
      checkQuestion(
        'Where does the right answer for the training come from?',
        'We added the noise ourselves, so we know it',
        ['Experts label the noise in each image', 'A second network judges the result'],
        'The noise is drawn by the computer before it is mixed in, so it can be stored and compared with the guess. No human labels are needed. A second network as judge is the idea of a GAN.',
      ),
    ],
    [
      'Creating an image step by step',
      `Start with pure noise. Then repeat:
- The network guesses the noise in the current image.
- Remove a <b>small part</b> of it.
- Often add a little fresh noise.
Why not remove all noise at once? Pure noise could become any image. The best single guess is the average of all of them, a grey blur. In small steps, a rough shape appears first. The next steps build on it and fill in the details.`,
      checkQuestion(
        'What do you get if you remove all noise in one big step?',
        'A blur, the average of many possible images',
        ['A sharp image, only much faster', 'An exact copy of a training image'],
        'Pure noise fits every possible image equally well, so the safest guess lies in the middle of all of them. Such an average has no sharp lines. Small steps allow the image to settle on one version.',
      ),
    ],
    [
      'What comes next',
      `The basic model is slow and paints whatever it likes. Later lessons improve it:
- <b>Speed</b>: the first models needed about 1,000 steps. Better samplers need 20 to 50.
- <b>Control</b>: a text prompt can steer every step. This is called <b>guidance</b>.
- <b>Cost</b>: <b>latent diffusion</b> works on the small code of an autoencoder instead of on all pixels.
- <b>Theory</b>: why guessing the noise is the right task, and how it is linked to the shape of the data.`,
      checkQuestion(
        'Why is a basic diffusion model slow at making images?',
        'The network has to run once for every step',
        ['It must first be trained again', 'It searches through all training images'],
        'Each small repair needs one full pass through the network, and the steps must follow one another. With 1,000 steps that is 1,000 passes for one image. A GAN needs only one pass.',
      ),
    ],
    [
      'Use in health research',
      `Useful ideas: extra scans for rare diseases, better images with less radiation, design of proteins and molecules. The risks are real too:
- The model may <b>memorise</b> a patient and show this person again.
- It may invent a lesion or remove one, and the scan still looks real.
- It repeats the bias of its training data.
So test it: do the new images improve a model on <b>real</b> patients? A nice look is no proof.`,
      checkQuestion(
        'A generated scan looks completely real. What does this prove?',
        'Nothing about whether the findings are true',
        ['That no training patient was copied', 'That it is safe for diagnosis'],
        'The model is trained to make images that look plausible, not images that are true. A lesion may be invented, and a very realistic scan may even be a copy of a real patient. Both need separate tests.',
      ),
    ],
  ],
  problems: [
    () => {
      const [question, answer, wrong, solution] = pick([
        [
          'What does the network in a standard diffusion model guess during training?',
          'The noise that was added',
          ['The label of the image', 'Whether an image is fake', 'The next training image'],
          'The noisy image is a mix of the clean image and noise. If you know the noise, you can subtract it and get the clean part. Telling real from fake is the job of the discriminator in a GAN.',
        ],
        [
          'Which direction of a diffusion model needs a trained network?',
          'From noise to image',
          ['From image to noise', 'Both directions', 'Neither direction'],
          'Making an image noisy only needs random numbers and fixed factors. The way back needs knowledge of what real images look like, and this knowledge must be learned from data.',
        ],
      ]);
      return textProblem(question, answer, wrong, solution);
    },
    () => {
      const steps = pick([20, 50, 1000]);
      const ms = pick([20, 40, 50]);
      const seconds = (steps * ms) / 1000;
      return numberProblem(
        `One run of the network takes ${ms} ms. How many seconds does an image with ${steps} steps take?`,
        seconds,
        `Every step needs one run of the network: ${steps}·${ms} ms = ${steps * ms} ms. A second has 1,000 ms, so this is ${steps * ms}/1000 = ${fmt(seconds)} s.`,
        [ms / 1000, seconds * 10, seconds / 10],
      );
    },
    () => {
      const [a, s, r] = pick([
        [0.64, 0.8, 0.6],
        [0.36, 0.6, 0.8],
      ]);
      const x = randInt(1, 5);
      const e = randNonZero(-2, 2);
      const show = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      const value = s * x + r * e;
      return numberProblem(
        `ᾱₜ = ${a}, x₀ = ${x}, ε = ${fmt(e)}. What is xₜ = √ᾱₜ·x₀ + √(1 − ᾱₜ)·ε?`,
        value,
        `Take the roots first: √${a} = ${s} and √${fmt(1 - a)} = ${r}. Then mix image and noise: ${s}·${x} + ${r}·${show(e)} = ${fmt(s * x)} + ${show(r * e)} = ${fmt(value)}.`,
        [a * x + (1 - a) * e, x + e, r * x + s * e],
      );
    },
    () =>
      textProblem(
        'How do you best test whether synthetic scans are useful?',
        'Train with them and measure on real test patients',
        ['Look at five nice examples', 'Measure on synthetic test data', 'Count how many you made'],
        'The scans should help with real patients, so real patients must be the test. On synthetic test data, the model could repeat the errors of the generator and still get a good score. A few nice examples prove nothing.',
      ),
  ],
});
