defineLesson({
  id: 'denoising-loss',
  label: 'Training loss',
  title: 'Why guessing noise is enough',
  icon: '<path d="M4 6v24h32"/><path d="M8 9c4 14 10 17 26 18"/><circle cx="14" cy="21" r="2"/>',
  idea: 'The loss of a diffusion model looks too simple: the squared error between true and guessed noise. It is not a trick. It follows from the ELBO in three moves: one KL term per step, each KL becomes a distance between two centres, and each centre is written with noise. At the end a weight is dropped, because the pictures become better without it.',
  medical:
    'The training loss is an average over all noise levels and all pixels. A tiny lesion covers a few pixels only, so a model can miss it and still have a low loss. Check small findings separately.',
  formula: 'L_simple = E[ ‖ε − ε̂‖² ],   ε̂ = net( √ᾱₜ·x₀ + √(1 − ᾱₜ)·ε, t )',
  code: `for x0 in loader:                                  # one training step
    t = torch.randint(0, T, (len(x0),))            # a random step per image
    eps = torch.randn_like(x0)
    a = alpha_bar[t].view(-1, 1, 1, 1)
    xt = a.sqrt() * x0 + (1 - a).sqrt() * eps
    loss = ((eps - model(xt, t)) ** 2).mean()
    opt.zero_grad(); loss.backward(); opt.step()`,
  reading: [
    'Weng (2021), What are Diffusion Models?',
    'https://lilianweng.github.io/posts/2021-07-11-diffusion-models/',
  ],
  exercise:
    'Train a small network on 1D data from two groups. Plot the loss separately for small, middle and large t. Where is guessing the noise hardest?',
  quiz: {
    question: 'Why may a diffusion model be trained with a plain squared error?',
    options: [
      'For Gaussians of equal width, the KL divergence is a squared distance of the centres',
      'Because pixels are always between 0 and 1',
      'Because the noise is the same for every image',
    ],
    why: 'The ELBO asks for a small KL divergence at every step. Both distributions in it are Gaussian with the same fixed width, so only the squared distance of their centres is left. Written with noise, this is the squared error of the noise guess.',
  },
  sections: [
    [
      'One question per step',
      `The ELBO is a floor under the likelihood, and the loss is −ELBO. For a diffusion model it splits into one part per step:
= KL( q(xₜ₋₁|xₜ, x₀) ‖ p(xₜ₋₁|xₜ) )   for each t from 2 to T
- q is the <b>ideal</b> step back. It knows the clean image x₀.
- p is the <b>network's</b> step back. It sees only xₜ.
Two parts are left over: the start, which has nothing to learn, and the last step to x₀, which has a similar form.`,
      checkQuestion(
        'What does each KL term compare?',
        'The ideal step back and the step of the network',
        ['The clean image and pure noise', 'Two neighbouring training images'],
        'The ideal step knows the clean image, the network does not. The KL term measures how far the step of the network is from the ideal one at time t. If it is small at every t, the whole way back is good.',
      ),
    ],
    [
      'The KL becomes a distance',
      `Both steps are Gaussian, and we give them the same variance σₜ². Then only the centres matter:
= KL = ‖ μ̃ − μ̂ ‖² / (2σₜ²)
Here μ̃ is the ideal centre and μ̂ is the centre given by the network.
> μ̃ = 1.0, μ̂ = 0.8, σₜ² = 0.1
> KL = 0.2²/(2·0.1) = 0.04/0.2 = 0.2
So the network only has to hit the right centre. A question about distributions has become a simple prediction task.`,
      checkQuestion(
        'μ̃ = 3, μ̂ = 1, σₜ² = 0.5. What is the KL term?',
        '4',
        ['2', '8'],
        'The centres differ by 3 − 1 = 2, squared 4. Divide by 2·σₜ² = 2·0.5 = 1, which gives 4. The value 8 forgets the factor 2 below the line, and 2 forgets to square the distance.',
      ),
    ],
    [
      'From centres to noise',
      `Both centres have the same form. The ideal one contains the true noise ε, the other one the guess ε̂:
= centre = ( xₜ − βₜ/√(1 − ᾱₜ)·noise ) / √αₜ
Subtract them. xₜ is the same in both, so it cancels, and only the difference of the noises remains:
= KL = weight · ‖ ε − ε̂ ‖²
= weight = βₜ² / ( 2σₜ²·αₜ·(1 − ᾱₜ) )
Hitting the centre and guessing the noise are the same task.`,
      checkQuestion(
        'Why does xₜ disappear when the two centres are subtracted?',
        'It is the same known input in both',
        ['It is almost 0 for large t', 'The network predicts it perfectly'],
        'The ideal step and the network start from the same noisy image. Equal terms cancel in a subtraction, whatever their size. The only thing the network does not know is the noise, so only this difference remains.',
      ),
    ],
    [
      'Drop the weight',
      `With σₜ² = βₜ the weight is βₜ/(2αₜ(1 − ᾱₜ)). In the usual linear schedule it is 0.5 at the first step and only about 0.01 at the last. The authors of DDPM simply set it to 1:
= L_simple = mean of ‖ ε − ε̂ ‖²
Compared with the exact bound, the steps with little noise now count less. The network works harder on the noisy steps, where the shapes are decided. The images look better, although the loss is no longer the exact ELBO.`,
      checkQuestion(
        'What does the simple loss change compared with the ELBO?',
        'All steps get the same weight',
        ['The noise is no longer random', 'Only the last step is trained'],
        'In the ELBO, each step has its own factor, which is much larger for steps with little noise. The simple loss sets every factor to 1. This moves attention to the noisy steps, where the large shapes appear.',
      ),
    ],
    [
      'Three possible targets',
      `xₜ is known, so guessing one part gives the other. The network may predict
- <b>ε</b>, the noise. Weak at very high noise: x̂₀ then needs a division by a tiny √ᾱₜ.
- <b>x₀</b>, the clean image. Weak at very low noise: the answer is almost the input.
- <b>v</b>, a mix that behaves well at both ends:
= v = √ᾱₜ·ε − √(1 − ᾱₜ)·x₀
> ᾱₜ = 0.64, ε = 1, x₀ = 2: v = 0.8·1 − 0.6·2 = −0.4`,
      checkQuestion(
        'At very high noise, why is predicting ε a problem?',
        'A small error in ε̂ becomes a large error in x̂₀',
        ['The noise is too small to see', 'The network forgets the step t'],
        'To get the clean image you divide by √ᾱₜ, which is tiny at high noise. Dividing by a tiny number makes every small error large. The noise itself is easy to see there, since xₜ is almost all noise.',
      ),
    ],
    [
      'The training loop',
      `For each batch of images:
- draw a random step t for every image
- draw noise ε and make xₜ in one jump
- let the network guess ε̂ from xₜ and t
- lower ‖ε − ε̂‖² with a gradient step
How low should the loss be? A network that always answers 0 has an average error of ε² = 1 per pixel. Training pushes it far below 1, but never to 0: the noise can never be separated perfectly from the image.`,
      checkQuestion(
        'A network always answers ε̂ = 0. What is its average squared error per pixel?',
        '1',
        ['0', '0.5'],
        'The error is then the noise itself, so we need the average of ε². For standard noise with mean 0 this is the variance, which is 1. The average of ε is 0, but squares cannot cancel each other.',
      ),
      flowFigure({
        label: 'One training step of a diffusion model',
        steps: ['clean image x₀', 'random t and noise ε', 'noisy image xₜ', 'network guesses ε̂', '‖ε − ε̂‖²'],
      }),
    ],
  ],
  problems: [
    () => {
      const m = randInt(-3, 3);
      const d = randInt(1, 4);
      const variance = pick([0.5, 1, 2]);
      const value = (d * d) / (2 * variance);
      return numberProblem(
        `The ideal centre is ${fmt(m + d)}, the network says ${fmt(m)}, and both have variance σₜ² = ${variance}. What is the KL term?`,
        value,
        `The centres are ${d} apart, and ${d}² = ${d * d}. Divide by two times the variance, 2·${variance} = ${2 * variance}: ${d * d}/${2 * variance} = ${fmt(value)}. A smaller variance would make the same miss count more.`,
        [(d * d) / variance, d / (2 * variance), d * d * 2 * variance],
      );
    },
    () => {
      const e = [randNonZero(-2, 2), randNonZero(-2, 2)];
      const d = [pick([-1, 1, 0.5, -0.5]), pick([-1, 1, 2])];
      const guess = [e[0] - d[0], e[1] - d[1]];
      const value = d[0] ** 2 + d[1] ** 2;
      return numberProblem(
        `Two pixels: true noise ε = ${vectorText(e)}, guess ε̂ = ${vectorText(guess)}. What is ‖ε − ε̂‖²?`,
        value,
        `Subtract pixel by pixel: ε − ε̂ = ${vectorText(d)}. Square each difference and add: ${fmt(d[0] ** 2)} + ${fmt(d[1] ** 2)} = ${fmt(value)}. The squares make both directions of error count.`,
        [value / 4, d[0] + d[1], Math.sqrt(value)],
      );
    },
    () => {
      const [a, s, r] = pick([
        [0.64, 0.8, 0.6],
        [0.36, 0.6, 0.8],
      ]);
      const x = randInt(1, 4);
      const e = pick([-1, 1, 2]);
      const value = s * e - r * x;
      return numberProblem(
        `ᾱₜ = ${a}, x₀ = ${x}, ε = ${fmt(e)}. What is the target v = √ᾱₜ·ε − √(1 − ᾱₜ)·x₀?`,
        value,
        `The roots are √${a} = ${s} and √${fmt(1 - a)} = ${r}. So v = ${s}·${e < 0 ? `(${fmt(e)})` : e} − ${r}·${x} = ${fmt(s * e)} − ${fmt(r * x)} = ${fmt(value)}. The factor of the noise belongs to the image here, and the other way round.`,
        [s * x + r * e, s * x - r * e, s * e + r * x],
      );
    },
    () => {
      const [question, answer, wrong, solution] = pick([
        [
          'Why is a random step t drawn for every training image?',
          'The network must learn all noise levels',
          ['The images need different sizes', 'The noise must become smaller during training'],
          'When an image is created, the network meets every noise level, from pure noise to almost clean. So it has to practise all of them. Random steps spread the practice evenly, without running through the whole chain.',
        ],
        [
          'The network has guessed ε̂ from xₜ. What do you need to compute x̂₀?',
          'Only xₜ, ε̂ and ᾱₜ',
          ['A second network', 'The label of the image'],
          'xₜ is a mix of x₀ and noise with known factors √ᾱₜ and √(1 − ᾱₜ). Subtract the noise part and divide by √ᾱₜ. This is plain arithmetic, so nothing else has to be learned.',
        ],
        [
          'The training loss stops at a value above 0. Is something broken?',
          'No, noise and image can never be separated perfectly',
          ['Yes, a good network reaches 0', 'Yes, the schedule must be wrong'],
          'Many pairs of image and noise give the same xₜ, so even the best network can only guess the average noise. Some error always remains. Judge the model by its samples, not by a loss of 0.',
        ],
      ]);
      return textProblem(question, answer, wrong, solution);
    },
  ],
});
