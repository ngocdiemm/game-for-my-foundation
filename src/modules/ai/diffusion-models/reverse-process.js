defineLesson({
  id: 'reverse-process',
  label: 'Going back',
  title: 'One step back from noise',
  icon: '<circle cx="33" cy="10" r="1.500"/><circle cx="36" cy="18" r="1.500"/><circle cx="32" cy="25" r="1.500"/><path d="M27 18H16M20 14l-4 4 4 4"/><rect x="3" y="12" width="10" height="12" rx="2"/>',
  idea: 'Adding noise is easy, going back is the real task. If a noise step was small, the step back is again almost Gaussian, so we only need its <b>centre</b> and its <b>width</b>. With a known clean image, both follow from simple formulas. When we create something new, the clean image is unknown, so the network guesses it from the noise it sees. This gives the <b>DDPM step</b>: remove a part of the noise, rescale, add a little fresh noise.',
  medical:
    'Because each step back contains fresh noise, one blurred scan can lead to several different sharp versions. Where they disagree, the model is unsure, and a doctor should not trust the detail.',
  formula: 'xₜ₋₁ = ( xₜ − βₜ/√(1 − ᾱₜ)·ε̂ ) / √αₜ + σₜ·z,   z ~ N(0, I),   z = 0 in the last step',
  code: `x = torch.randn(shape)                          # start: pure noise
for t in reversed(range(T)):
    eps = model(x, t)
    x = (x - beta[t] / (1 - alpha_bar[t]).sqrt() * eps) / alpha[t].sqrt()
    if t > 0:                                   # no noise in the last step
        x = x + beta[t].sqrt() * torch.randn_like(x)`,
  reading: [
    'Luo (2022), Understanding Diffusion Models: A Unified Perspective',
    'https://arxiv.org/abs/2208.11970',
  ],
  exercise:
    'Take α = 0.64, ᾱₜ = 0.36, xₜ = 2 and ε̂ = 1. Compute the centre of the step back in two ways: with the guess x̂₀ and with the DDPM formula. Check that both give 1.94.',
  quiz: {
    question: 'Why does DDPM add fresh noise after it has just removed some?',
    options: [
      'The step back is a distribution, and the noise draws one sample from it',
      'The network removes too much noise by mistake',
      'The image would otherwise become too large to store',
    ],
    why: 'Several slightly cleaner images could have led to the same noisy one. The formula gives the centre of these options, and the fresh noise picks one of them. If you always take the centre, the results tend to be too smooth.',
  },
  sections: [
    [
      'Why small steps',
      `You see a noisy image xₜ. Which cleaner image did it come from? There are many candidates.
- After one <b>big</b> step, very different images are possible: a cat or a dog. No single bell curve describes this.
- After a <b>small</b> step, all candidates lie close to xₜ. Their distribution is almost a Gaussian.
A Gaussian needs only a centre and a width. So the hard task becomes many easy ones.`,
      checkQuestion(
        'Why are many small steps easier to undo than one big step?',
        'Each step back is then almost a Gaussian',
        ['Small steps contain no randomness', 'Small steps need no network'],
        'After a small step, all possible origins lie close together and form nearly a bell curve. The network only has to find its centre. After a big step, very different origins are possible, and one bell cannot describe them.',
      ),
    ],
    [
      'If the clean image were known',
      `Suppose we know x₀. Then xₜ₋₁ has two clues: it was made from x₀, and it became xₜ. Both are Gaussian, and together they give a Gaussian whose centre is a <b>weighted mean</b> of the two:
= μ̃ = ( √ᾱₜ₋₁·βₜ·x₀ + √αₜ·(1 − ᾱₜ₋₁)·xₜ ) / (1 − ᾱₜ)
> αₜ = 0.64, βₜ = 0.36, ᾱₜ₋₁ = 0.5625, ᾱₜ = 0.36
> weight of x₀: 0.75·0.36/0.64 = 0.42
> weight of xₜ: 0.8·0.4375/0.64 = 0.55`,
      checkQuestion(
        'The weights are 0.4 for x₀ and 0.6 for xₜ. With x₀ = 1 and xₜ = 3, where is the centre?',
        '2.2',
        ['2', '1.8'],
        'Multiply each value by its own weight and add: 0.4·1 + 0.6·3 = 0.4 + 1.8 = 2.2. The value 2 is the plain average without weights, and 1.8 has the two weights swapped.',
      ),
    ],
    [
      'How wide is the step?',
      `The variance of this Gaussian depends on the schedule only, not on the image:
= β̃ₜ = (1 − ᾱₜ₋₁)/(1 − ᾱₜ) · βₜ
> with the numbers from before: 0.4375/0.64·0.36 = 0.246
It is smaller than βₜ, because knowing x₀ removes some doubt. So the width needs no learning. For small steps the two are almost equal, and DDPM may use βₜ or β̃ₜ as the variance σₜ².`,
      checkQuestion(
        'βₜ = 0.25, 1 − ᾱₜ₋₁ = 0.2, 1 − ᾱₜ = 0.4. What is β̃ₜ?',
        '0.125',
        ['0.5', '0.25'],
        'Divide first: 0.2/0.4 = 0.5. Then multiply by βₜ: 0.5·0.25 = 0.125. The value 0.5 is only the fraction, without the factor βₜ, and 0.25 is βₜ without the fraction.',
      ),
    ],
    [
      'The network fills the gap',
      `When we create a new image, x₀ is unknown. But the network guesses the noise ε̂ in xₜ, and this gives a guess of the clean image:
= x̂₀ = ( xₜ − √(1 − ᾱₜ)·ε̂ ) / √ᾱₜ
> xₜ = 2, ε̂ = 1, ᾱₜ = 0.36: x̂₀ = (2 − 0.8)/0.6 = 2
Put x̂₀ in the place of x₀. After sorting the terms, a short formula remains:
= centre = ( xₜ − βₜ/√(1 − ᾱₜ)·ε̂ ) / √αₜ
> (2 − 0.36/0.8·1)/0.8 = 1.55/0.8 = 1.94`,
      checkQuestion(
        'What replaces the unknown x₀ in the formula for the centre?',
        'A guess computed from xₜ and the predicted noise',
        ['The average of all training images', 'A fresh draw from N(0, I)'],
        'xₜ is a known mix of clean image and noise. Once the network has guessed the noise, you subtract it and rescale, and the rest is a guess of x₀. An average image would ignore what xₜ already shows.',
      ),
    ],
    [
      'The complete DDPM step',
      `Take the centre and add fresh noise with SD σₜ:
= xₜ₋₁ = ( xₜ − βₜ/√(1 − ᾱₜ)·ε̂ ) / √αₜ + σₜ·z
> centre 1.94, σₜ = √0.246 ≈ 0.5, fresh draw z = −1
> xₜ₋₁ = 1.94 − 0.5 = 1.44
- z is new noise from N(0, I). It is <b>not</b> the noise ε̂ that was guessed.
- Only a small part of ε̂ is removed. The next step looks again and can correct errors.`,
      checkQuestion(
        'The centre is 0.7, σₜ = 0.2 and z = 1.5. What is xₜ₋₁?',
        '1',
        ['2.2', '0.4'],
        'Scale the fresh noise first: 0.2·1.5 = 0.3. Then add it to the centre: 0.7 + 0.3 = 1. The value 2.2 forgets σₜ, and 0.4 subtracts the noise although z is positive.',
      ),
    ],
    [
      'The loop and the last step',
      `Start with x_T from N(0, I). Repeat for t = T, T − 1, ..., 1:
- guess the noise ε̂ with the network
- compute the centre
- add fresh noise σₜ·z, but <b>only if t > 1</b>
The last step goes from x₁ to x₀. No later step could remove noise added here, so it would stay visible as grain. The formula agrees: ᾱ₀ = 1, so β̃₁ = 0, and the centre is exactly the guess x̂₀.`,
      checkQuestion(
        'Why is no noise added in the last step?',
        'No later step could remove it',
        ['The network has run out of noise', 'The image is already too bright'],
        'In all earlier steps the network gets another chance to clean up the added noise. After the last step the image is finished. Noise added there would simply stay in the result as grain.',
      ),
    ],
  ],
  problems: [
    () => {
      const [alpha, rootAlpha, alphaBar, rootNoise] = pick([
        [0.64, 0.8, 0.36, 0.8],
        [0.64, 0.8, 0.19, 0.9],
        [0.81, 0.9, 0.75, 0.5],
      ]);
      const beta = 1 - alpha;
      const factor = beta / rootNoise;
      const x = randInt(1, 4);
      const e = pick([-2, -1, 1, 2]);
      const rest = x - factor * e;
      return numberProblem(
        `xₜ = ${x}, ε̂ = ${fmt(e)}, αₜ = ${alpha}, ᾱₜ = ${alphaBar}. What is the centre of the DDPM step?`,
        rest / rootAlpha,
        `β = 1 − ${alpha} = ${fmt(beta)} and √(1 − ᾱₜ) = ${rootNoise}, so the noise factor is ${fmt(beta)}/${rootNoise} = ${fmt(factor)}. Subtract: ${x} − ${fmt(factor)}·${e < 0 ? `(${fmt(e)})` : e} = ${fmt(rest)}. Divide by √αₜ: ${fmt(rest)}/${rootAlpha} = ${fmt(rest / rootAlpha)}.`,
        [rest, (x + factor * e) / rootAlpha, (x - e) / rootAlpha],
      );
    },
    () => {
      const c = randInt(-10, 10) / 10;
      const s = pick([0.1, 0.2, 0.5]);
      const z = pick([-2, -1, 1, 2]);
      return numberProblem(
        `The centre of a step back is ${fmt(c)}, σₜ = ${s}, and the fresh noise is z = ${fmt(z)}. What is xₜ₋₁?`,
        c + s * z,
        `Scale the fresh noise: ${s}·${z < 0 ? `(${fmt(z)})` : z} = ${fmt(s * z)}. Add it to the centre: ${fmt(c)} + ${z < 0 ? `(${fmt(s * z)})` : fmt(s * z)} = ${fmt(c + s * z)}. The factor σₜ keeps the random push small.`,
        [c + z, c - s * z, c],
      );
    },
    () => {
      const [before, now] = pick([
        [0.9, 0.72],
        [0.8, 0.6],
        [0.5, 0.4],
        [0.75, 0.6],
      ]);
      const beta = 1 - now / before;
      const value = ((1 - before) / (1 - now)) * beta;
      return numberProblem(
        `ᾱₜ₋₁ = ${before}, ᾱₜ = ${now}, βₜ = ${fmt(beta)}. What is β̃ₜ, the variance of the step back when x₀ is known?`,
        value,
        `Compare the noise before and after the step: (1 − ${before})/(1 − ${now}) = ${fmt(1 - before)}/${fmt(1 - now)}. Multiply by βₜ = ${fmt(beta)}: the result is ${fmt(value, 3)}. It is smaller than βₜ, because x₀ gives extra information.`,
        [beta, (1 - before) / (1 - now), (before / now) * beta],
        3,
      );
    },
    () => {
      const [question, answer, wrong, solution] = pick([
        [
          'A sampler adds fresh noise in the last step too. What do you see?',
          'A slightly grainy image',
          ['A completely different subject', 'A perfectly smooth image'],
          'The last step has small noise, so the subject does not change. But no further step follows that could remove this noise, and it stays visible as fine grain.',
        ],
        [
          'Two runs start from the same x_T but draw different fresh noise. What do you get with DDPM?',
          'Usually two different images',
          ['Always the same image', 'Two copies of a training image'],
          'The start is the same, but every step adds its own random push σₜ·z. These pushes lead the two runs apart. To get the same image you would have to repeat the fresh noise as well.',
        ],
        [
          'Which part of the DDPM step must be learned from data?',
          'The noise guess ε̂',
          ['The factor 1/√αₜ', 'The fresh noise z'],
          'All α and β values come from the schedule, which is chosen before training. The fresh noise is just a random draw. Only the guess of the noise in xₜ needs knowledge about real images.',
        ],
      ]);
      return textProblem(question, answer, wrong, solution);
    },
  ],
});
