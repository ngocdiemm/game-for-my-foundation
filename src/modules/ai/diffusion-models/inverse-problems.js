defineLesson({
  id: 'inverse-problems',
  label: 'Restoring scans',
  title: 'Fill the gaps, honestly',
  icon: '<path d="M5 5h30v26H5Z"/><path d="M16 12h9v8h-9Z" stroke-dasharray="3 3"/><path d="M5 25l8-7M35 16l-8 8-5 7"/>',
  idea: 'A scanner gives incomplete or noisy measurements, and you want the image behind them. This is an <b>inverse problem</b>. Many images fit the same data. A diffusion model knows what real images look like and picks <b>plausible</b> ones, while a data term keeps them <b>true to the measurement</b>. What the data do not say, the model fills in from experience. That part can be wrong.',
  medical:
    'Faster MRI, CT with less radiation, and removing metal artefacts are all inverse problems. A restored scan can show a lesion that is not there or hide one that is, so it needs tests on real, fully measured cases.',
  formula: 'y = A·x + noise\nlog p(x | y) = log p(x) + log p(y | x) + constant\nx ← x − ζ·∇ₓ ‖ y − A·x̂₀ ‖²',
  code: `# inpainting: mask = 1 where the pixel is known
for t, s in zip(times[:-1], times[1:]):          # s is the next, less noisy time
    x = denoise_step(x, t, s)
    eps = torch.randn_like(y)
    known = abar[s]**.5 * y + (1 - abar[s])**.5 * eps
    x = mask * known + (1 - mask) * x`,
  reading: [
    'Chung et al. (2023), Diffusion Posterior Sampling for General Noisy Inverse Problems',
    'https://arxiv.org/abs/2209.14687',
  ],
  exercise:
    'Take a pretrained diffusion model for digits, hide the lower half of a digit and fill it in 20 times. Make a map of the standard deviation per pixel. Where is the model unsure, and is it right to be?',
  quiz: {
    question: 'A restored scan is perfectly sharp and shows a small lesion. What does the sharpness prove?',
    options: [
      'Nothing about the lesion, because the model can invent sharp details',
      'The lesion is real, because errors always look blurry',
      'The scanner measured everything that matters',
    ],
    why: 'The model has learned to produce sharp images, also where nothing was measured. So a clean look comes from its experience, not from this patient. Only the measured data or another scan can support the lesion.',
  },
  sections: [
    [
      'From measurement back to image',
      `The scanner does not give you the image x. It gives
= y = A·x + noise
A describes the known measuring process: some pixels are missing, blurred or mixed. Going back from y to x is an <b>inverse problem</b>.
> x has two pixels, A adds them, y = 8
> (3, 5), (4, 4) and (8, 0) all fit
Too few measurements leave many images that fit equally well.`,
      checkQuestion(
        'Half of the pixels were never measured, and the rest are exact. How many images fit the data?',
        'Very many',
        ['Exactly one', 'None'],
        'The missing pixels can take any value without disagreeing with the measurement. So the data alone cannot choose. You need extra knowledge about what real images look like.',
      ),
    ],
    [
      'Experience plus data',
      `Bayes' rule joins two sources:
= log p(x | y) = log p(x) + log p(y | x) + constant
- <b>Prior</b> p(x): does x look like a real scan? The diffusion model knows this.
- <b>Data fit</b> p(y | x): would x give the measurement y? A tells you this.
> The prior expects 0 and the measurement says 2, both with variance 1. The best guess is halfway: 1
The noisier the data, the more the prior decides.`,
      checkQuestion(
        'The measurement gets much noisier. What happens to the restored image?',
        'It depends more on the prior',
        ['It depends more on the data', 'The prior is no longer needed'],
        'Noisy data fit many different images almost equally well, so they say little. The balance then moves to what the model expects. The image may still look good, but it tells you less about this patient.',
      ),
    ],
    [
      'Inpainting',
      `Part of an image is hidden, the rest is known. Start from noise and denoise as usual. After each step, replace the known part by the true pixels, <b>with noise added to the same level</b>:
= known = √ᾱₜ·y + √(1 − ᾱₜ)·ε
> y = 2, ᾱₜ = 0.64, ε = 1: 0.8·2 + 0.6 = 2.2
The hidden part sees its surroundings in each step and learns to fit in. Going back and forth a few times makes the border smoother.`,
      checkQuestion(
        'Why is noise added to the known pixels before they are put in?',
        'The network expects the same noise level in the whole image',
        ['To protect the identity of the patient', 'To make the known part uncertain in the end'],
        'At time t the network was trained on images that are equally noisy everywhere. Clean pixels in a noisy image would look strange to it. At the last step the noise is 0, so the known part ends up exact.',
      ),
    ],
    [
      'Pulling towards the data',
      `Blur or mixing cannot be fixed by replacing pixels. Instead, guess the clean image x̂₀, pretend to measure it, and compare. The difference y − A·x̂₀ is the <b>residual</b>. Take a small step ζ (zeta) that makes it smaller:
= x ← x − ζ·∇ₓ ‖ y − A·x̂₀ ‖²
If you could move x̂₀ directly, the step would be +2ζ·A·(y − A·x̂₀):
> A = 1, y = 3, x̂₀ = 2, ζ = 0.1: move by 2·0.1·1 = 0.2
Then denoise again, and repeat.`,
      checkQuestion(
        'A = 2, y = 10 and the current guess is x̂₀ = 4. What is the residual y − A·x̂₀?',
        '2',
        ['6', '18'],
        'First measure the guess: A·x̂₀ = 2·4 = 8. Then compare with the real measurement: 10 − 8 = 2. Taking 10 − 4 = 6 forgets that the scanner sees A·x and not x itself.',
      ),
      flowFigure({
        label: 'One step of data-guided sampling',
        steps: [
          'noisy image x',
          'guess of the clean image',
          'pretend to measure it',
          'compare with y',
          'correct x and denoise',
        ],
      }),
    ],
    [
      'MRI and CT',
      `- <b>MRI</b> measures wave patterns (frequencies) of the image, line by line. Measuring only every fourth line takes about a quarter of the time. A is then a Fourier transform followed by a mask.
- <b>CT</b> counts X-ray photons. Fewer photons mean less radiation but more noise:
= relative noise ∝ 1/√dose
> a quarter of the dose: √4 = 2 times the noise
In both cases the prior has to make up for missing information.`,
      checkQuestion(
        'A CT uses only 1/9 of the usual dose. How does the relative noise change?',
        'It is 3 times as large',
        ['It is 9 times as large', 'It stays the same'],
        'Relative noise goes with 1 divided by the square root of the dose. With 9 times fewer photons it grows by √9 = 3. It is not 9, because random errors partly cancel when you count many photons.',
      ),
    ],
    [
      'Invented details',
      `Where the data are silent, the model paints what it saw in training. It may add a lesion or erase a rare one, and it looks real. How to check:
- Draw several samples for the same y. Where they differ, the data do not decide.
- Measure the result again: does A·x fit y?
- Compare with fully measured scans, also for rare diseases.
> A spot in 4 of 10 samples is a guess, not a finding
If all samples agree, they can still share the same wrong habit.`,
      checkQuestion(
        'You draw 10 restorations from the same data. A small spot appears in 4 of them. What do you conclude?',
        'The data do not settle whether the spot is there',
        ['The spot is real, since it appeared', 'The spot is certainly not there'],
        'All 10 images use the same measurement, so what changes between them comes from the model. The spot is possible but not shown by the data. A new or fuller scan is needed to decide.',
      ),
    ],
  ],
  problems: [
    () => {
      const [s, r, bar] = pick([
        [0.8, 0.6, 0.64],
        [0.6, 0.8, 0.36],
      ]);
      const y = randInt(1, 5);
      const e = pick([-1, 1, 0.5]);
      return numberProblem(
        `Inpainting: a known pixel has the value ${y}. The current level is ᾱ = ${bar} and the noise is ε = ${fmt(e)}. Which value do you put in?`,
        s * y + r * e,
        `The known pixel must get the same noise level as the rest. Signal part: √${bar}·${y} = ${s}·${y} = ${fmt(s * y)}. Noise part: √${fmt(1 - bar)}·ε = ${fmt(r * e)}. Together ${fmt(s * y)} + ${fmt(r * e)} = ${fmt(s * y + r * e)}.`,
        [bar * y + (1 - bar) * e, y, r * y + s * e],
      );
    },
    () => {
      const A = randInt(1, 2);
      const guess = randInt(1, 5);
      const residual = randNonZero(-4, 4);
      const y = A * guess + residual;
      const move = 0.2 * A * residual;
      return numberProblem(
        `Data step: A = ${A}, y = ${fmt(y)}, x̂₀ = ${guess}, ζ = 0.1. What is x̂₀ + 2ζ·A·(y − A·x̂₀)?`,
        guess + move,
        `Measure the guess: ${A}·${guess} = ${A * guess}. The residual is ${fmt(y)} − ${A * guess} = ${fmt(residual)}. The move is 2·0.1·${A}·${residual < 0 ? `(${fmt(residual)})` : residual} = ${fmt(move)}, so the new value is ${guess} + ${fmt(move)} = ${fmt(guess + move)}. It now fits the measurement better.`,
        [guess - move, guess + residual, guess + move / 2],
      );
    },
    () => {
      const root = randInt(2, 5);
      const cut = root ** 2;
      return numberProblem(
        `A CT scan uses 1/${cut} of the normal dose. By which factor does the relative noise grow?`,
        root,
        `Relative noise is proportional to 1/√dose. The dose is ${cut} times smaller, so the noise is √${cut} = ${root} times larger. A factor of ${cut} would be right only if noise followed the dose directly, without the square root.`,
        [cut, cut / 2, 1 / root],
      );
    },
    () => {
      const skip = pick([2, 4, 8]);
      const seconds = pick([2, 3]);
      const lines = 256 / skip;
      return numberProblem(
        `A full MRI scan measures 256 lines and needs ${seconds} s per line. You measure only 1 of every ${skip} lines. How long does the scan take?`,
        lines * seconds,
        `The number of measured lines is 256/${skip} = ${lines}. At ${seconds} s per line this takes ${lines}·${seconds} = ${lines * seconds} s, compared with ${256 * seconds} s for the full scan. The missing lines must then be filled in by the reconstruction.`,
        [256 * seconds, lines, (256 - lines) * seconds],
        2,
        ' s',
      );
    },
  ],
});
