defineLesson({
  id: 'diffusion',
  label: 'Diffusion',
  title: 'From noise to heart',
  icon: '<circle cx="8" cy="9" r="1.500"/><circle cx="12" cy="22" r="1.500"/><circle cx="5" cy="27" r="1.500"/><path d="M12 15h8M17 11l4 4-4 4"/><path d="M31 25c-9-6-6-12-2-10l2 2 2-2c4-2 7 4-2 10Z"/>',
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
      checkQuestion(
        'What does the network of a diffusion model learn?',
        'To undo a small step of noise',
        ['To add noise', 'To label images'],
        'Adding noise is easy and needs no learning.',
      ),
    ],
    [
      'The forward process',
      `= xₜ = √ᾱₜ · x₀ + √(1 − ᾱₜ) · ε,  with ε from N(0, 1)
ᾱₜ (alpha bar) falls from 1 to almost 0. It says how much of the signal's variance is left. You can jump to any step t directly.
> ᾱ = 0.64: xₜ = 0.8·x₀ + 0.6·ε
> The squares add up to 1 (0.64 + 0.36), so the total variance stays constant`,
      checkQuestion(
        'ᾱ = 0.36. How much of x₀ is in xₜ?',
        '0.6·x₀',
        ['0.36·x₀', '0.8·x₀'],
        'Take the square root of ᾱ.',
      ),
    ],
    [
      'Training is simple',
      `- Take an image x₀, a random step t and random noise ε.
- Make xₜ with the formula above.
- The network guesses the noise: ε̂ = net(xₜ, t).
= loss = ‖ ε − ε̂ ‖²
It is only a mean squared error. That is why training is much more stable than for GANs.`,
      checkQuestion(
        'What is the training loss?',
        'Squared error between true and guessed noise',
        ['Accuracy', 'The number of steps'],
        'Just a regression, which is why training is stable.',
      ),
    ],
    [
      'Sampling',
      `Start with noise. In each step, estimate the noise, remove a part of it, and usually add a little fresh noise. The first models needed 1,000 steps. Better samplers such as DDIM need 20 to 50, and distilled models only a few.`,
      checkQuestion(
        'What does DDIM improve?',
        'Fewer sampling steps',
        ['Less training data', 'Larger images'],
        'From about 1,000 steps to 20 to 50.',
      ),
    ],
    [
      'Guidance and latent diffusion',
      `To follow a text prompt, compute the noise with and without the prompt and go further in that direction (<b>classifier-free guidance</b>). A large guidance scale follows the prompt closely but reduces variety. <b>Latent diffusion</b> (Stable Diffusion) works on the small code of an autoencoder instead of on pixels, which is much cheaper.`,
      checkQuestion(
        'Where does latent diffusion work?',
        'On the small code of an autoencoder',
        ['On pixels', 'On labels'],
        'That is much cheaper.',
      ),
    ],
    [
      'Use in health research',
      `- Synthetic scans for rare diseases, better image quality with less radiation, protein and molecule design
- Risks: the model may <b>memorise</b> and reveal a real patient, invent a lesion that does not exist, or repeat bias
- Check: do synthetic data improve a model on <b>real</b> test data? FID alone does not answer this.`,
      checkQuestion(
        'Which risk is special for generated patient data?',
        'It may reveal a real training patient',
        ['It is always too small', 'It cannot be stored'],
        'Models can memorise rare examples.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'What does the network in a standard diffusion model predict during training?',
        'The noise that was added',
        ['The label of the image', 'The next word', 'Whether an image is fake'],
        'Knowing the noise is enough to compute the cleaner image.',
      ),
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
    () =>
      textProblem(
        'How do you best test whether synthetic scans are useful?',
        'Train with them and measure on real test patients',
        ['Look at five nice examples', 'Measure on synthetic test data', 'Count how many you made'],
        'Only real patients show whether something useful was learned.',
      ),
  ],
});
