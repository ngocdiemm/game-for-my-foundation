defineLesson({
  id: 'forward-process',
  label: 'Adding noise',
  title: 'How an image dissolves',
  icon: '<rect x="3" y="11" width="13" height="13" rx="2"/><path d="M19 17h5M22 14l3 3-3 3"/><circle cx="30" cy="11" r="1.500"/><circle cx="35" cy="17" r="1.500"/><circle cx="29" cy="20" r="1.500"/><circle cx="34" cy="26" r="1.500"/>',
  idea: 'The <b>forward process</b> destroys an image in many small steps. Each step keeps most of the image and mixes in a little Gaussian noise, so that the overall spread stays the same. Because Gaussian steps can be combined, you can jump to any moment in one calculation. The <b>schedule</b> decides how quickly the image disappears.',
  medical:
    'With a bad schedule, small structures such as tiny vessels in a scan are gone after a few steps, and the network gets few examples from which it can learn to paint them.',
  formula: 'xₜ = √αₜ·xₜ₋₁ + √βₜ·ε,   αₜ = 1 − βₜ\nxₜ = √ᾱₜ·x₀ + √(1 − ᾱₜ)·ε,   ᾱₜ = α₁·α₂·...·αₜ',
  code: `T = 1000
beta = torch.linspace(1e-4, 0.02, T)          # linear schedule
alpha_bar = torch.cumprod(1 - beta, dim=0)    # product of all alphas so far

def add_noise(x0, t):
    a = alpha_bar[t]
    return a.sqrt() * x0 + (1 - a).sqrt() * torch.randn_like(x0)`,
  reading: [
    'Nichol and Dhariwal (2021), Improved Denoising Diffusion Probabilistic Models',
    'https://arxiv.org/abs/2102.09672',
  ],
  exercise:
    'Take one image and show it at t = 0, 200, 400, 600, 800 and 1,000 with the linear and with the cosine schedule. At which step do you no longer recognise it?',
  quiz: {
    question: 'During training you need x₅₀₀, the image after 500 noise steps. What do you do?',
    options: [
      'Compute it from x₀ in one step with ᾱ₅₀₀',
      'Run 500 noise steps one after the other',
      'Ask the network to predict it',
    ],
    why: 'The sum of many independent Gaussian parts is one Gaussian. So a single draw ε with the right factors has the same distribution as 500 small steps. This makes training fast, and no network is needed to add noise.',
  },
  sections: [
    [
      'One small step',
      `Write the pixels as numbers with mean 0 and variance about 1. In step t, shrink the image a little and add a little noise. βₜ (beta) is the variance of the new noise, and αₜ = 1 − βₜ (alpha) is what remains:
= xₜ = √αₜ·xₜ₋₁ + √βₜ·ε,   ε from N(0, 1)
> β = 0.19, α = 0.81, xₜ₋₁ = 2, ε = 1
> xₜ = 0.9·2 + 0.436·1 = 2.24
Real steps are much smaller. β often starts at 0.0001 and ends at 0.02.`,
      checkQuestion(
        'β = 0.36. By which factor is the old image multiplied in this step?',
        '0.8',
        ['0.64', '0.6'],
        'First find what remains: α = 1 − 0.36 = 0.64. The image is multiplied by the root, √0.64 = 0.8. The value 0.64 forgets the root, and 0.6 = √0.36 is the factor of the noise.',
      ),
    ],
    [
      'The variance stays 1',
      `Why shrink the image at all? If you only added noise, the values would grow without limit. With the shrinking, the parts balance. A factor counts squared in the variance, and independent variances add:
= new variance = αₜ·1 + βₜ·1 = 1
> 0.81 + 0.19 = 1
So xₜ has the same spread at every step, and the network always sees numbers of a similar size. This recipe is called <b>variance preserving</b>.`,
      checkQuestion(
        'x has variance 1. You compute x + 0.5·ε without shrinking x. What is the new variance?',
        '1.25',
        ['1.5', '1'],
        'The noise adds the variance 0.5² = 0.25, so the total is 1 + 0.25 = 1.25. The value 1.5 forgets to square the factor. After many steps like this, the numbers would become very large.',
      ),
    ],
    [
      'Jump to any step',
      `Put one step into the next. For two steps:
= x₂ = √(α₂·α₁)·x₀ + √α₂·√β₁·ε₁ + √β₂·ε₂
The noise variances add: α₂·(1 − α₁) + (1 − α₂) = 1 − α₁·α₂. So only the product counts. Call it <b>ᾱₜ</b> (alpha bar), the product of α₁ to αₜ:
= xₜ = √ᾱₜ·x₀ + √(1 − ᾱₜ)·ε
> α₁ = 0.8, α₂ = 0.8: ᾱ₂ = 0.64
> x₂ = 0.8·x₀ + 0.6·ε, in one jump`,
      checkQuestion(
        'α₁ = 0.9 and α₂ = 0.4. What is x₂?',
        '0.6·x₀ + 0.8·ε',
        ['0.36·x₀ + 0.64·ε', '0.8·x₀ + 0.6·ε'],
        'Multiply the alphas: ᾱ₂ = 0.9·0.4 = 0.36. The image gets √0.36 = 0.6 and the noise gets √(1 − 0.36) = √0.64 = 0.8. The roots must not be forgotten, and the image belongs to ᾱ itself.',
      ),
    ],
    [
      'Signal against noise',
      `How much of the image is left at step t? Compare the variance of the image part with that of the noise part. This is the <b>signal-to-noise ratio</b>:
= SNR = ᾱₜ / (1 − ᾱₜ)
> ᾱ = 0.9: SNR = 0.9/0.1 = 9, the image is clear
> ᾱ = 0.5: SNR = 1, equal shares
> ᾱ = 0.01: SNR ≈ 0.01, almost pure noise
Early on only fine texture is lost. Later the large shapes disappear too.`,
      checkQuestion(
        'ᾱ = 0.8. What is the signal-to-noise ratio?',
        '4',
        ['0.8', '0.25'],
        'The signal has variance 0.8 and the noise has 1 − 0.8 = 0.2. The ratio is 0.8/0.2 = 4, so the image is still four times as strong. The value 0.25 has the fraction upside down.',
      ),
    ],
    [
      'Schedules',
      `The list of all β values is the <b>noise schedule</b>.
- <b>Linear</b>: β grows in equal steps. The image is gone early: halfway, ᾱ is only about 0.08, and the last steps teach little.
- <b>Cosine</b>: choose ᾱ directly, close to cos²(π·t/(2T)), where T is the number of steps. Halfway, ᾱ is about 0.5.
The picture shows ᾱ over time: the solid curve is cosine, the dashed one linear. Small images profit from the slower start. Large images need more noise.`,
      checkQuestion(
        'What is the advantage of the cosine schedule for small images?',
        'The image disappears more evenly over the steps',
        ['Fewer noise steps are needed in training', 'The noise is no longer random'],
        'With the linear schedule the image is almost gone after half the time, so many late steps show nothing but noise. The cosine curve spreads the loss over all steps, and each step has something to teach.',
      ),
      graphFigure({
        label: 'Share of the signal over time for a cosine schedule (solid) and a linear schedule (dashed)',
        x: [0, 1],
        y: [0, 1],
        curves: [
          [(t) => Math.cos((t * Math.PI) / 2) ** 2],
          [(t) => Math.exp(-0.1 * t - 9.95 * t * t), 'var(--blue)', '8 7'],
        ],
      }),
    ],
    [
      'The end: pure noise',
      `After the last step T, ᾱ is almost 0. For the linear schedule with 1,000 steps it is about 0.00004:
= x_T ≈ 0·x₀ + 1·ε = ε
So every image, a cat or a brain scan, ends in the same distribution N(0, I). This is why creating images is possible: you can draw a starting point from N(0, I) without any image. If ᾱ stays clearly above 0 at the end, training and sampling do not fit together.`,
      checkQuestion(
        'Why must almost nothing of the image remain at step T?',
        'Because new images start from pure noise',
        ['Because the network has no memory', 'Because noise needs less storage'],
        'To create an image you draw a start from N(0, I), which contains no image at all. The network must have seen such inputs in training. If traces of real images remained there, the start would look unfamiliar.',
      ),
    ],
  ],
  problems: [
    () => {
      const [beta, keep, noise] = pick([
        [0.36, 0.8, 0.6],
        [0.64, 0.6, 0.8],
      ]);
      const x = randNonZero(-4, 4);
      const e = pick([-1, 1, 2]);
      const show = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      const value = keep * x + noise * e;
      return numberProblem(
        `One noise step with β = ${beta}: xₜ₋₁ = ${fmt(x)} and ε = ${fmt(e)}. What is xₜ?`,
        value,
        `α = 1 − ${beta} = ${fmt(1 - beta)}. The roots are √α = ${keep} and √β = ${noise}. So xₜ = ${keep}·${show(x)} + ${noise}·${show(e)} = ${fmt(keep * x)} + ${show(noise * e)} = ${fmt(value)}.`,
        [(1 - beta) * x + beta * e, noise * x + keep * e, x + noise * e],
      );
    },
    () => {
      const list = [pick([0.9, 0.95]), pick([0.8, 0.85]), pick([0.5, 0.6, 0.7])];
      const value = list[0] * list[1] * list[2];
      return numberProblem(
        `α₁ = ${list[0]}, α₂ = ${list[1]}, α₃ = ${list[2]}. What is ᾱ₃?`,
        value,
        `ᾱ₃ is the product of all three, because each step keeps only a share of what was left: ${list[0]}·${list[1]} = ${fmt(list[0] * list[1], 4)}, and times ${list[2]} gives ${fmt(value, 3)}. An average would ignore that the losses build up.`,
        [mean(list), list[2], 1 - value],
        3,
      );
    },
    () => {
      const a = pick([0.2, 0.5, 0.6, 0.75, 0.9]);
      return numberProblem(
        `ᾱₜ = ${a}. What is the signal-to-noise ratio ᾱₜ/(1 − ᾱₜ)?`,
        a / (1 - a),
        `The image part has variance ${a}, the noise part 1 − ${a} = ${fmt(1 - a)}. Divide signal by noise: ${a}/${fmt(1 - a)} = ${fmt(a / (1 - a))}. ${a > 0.5 ? 'A value above 1 means that the image is stronger.' : a < 0.5 ? 'A value below 1 means that the noise is stronger.' : 'A value of 1 means equal shares.'}`,
        [(1 - a) / a, a, 1 - a],
      );
    },
    () => {
      const [question, answer, wrong, solution] = pick([
        [
          'Someone adds noise but forgets to shrink the image. What happens over many steps?',
          'The numbers become larger and larger',
          ['The image stays exactly the same', 'All numbers go to 0'],
          'Each step adds the variance of its noise, and nothing takes any away. So the spread grows with every step. The factor √α in front of the image prevents this and keeps the variance at 1.',
        ],
        [
          'At which step is ᾱ close to 1?',
          'At the first steps',
          ['At the last steps', 'At every step'],
          'ᾱ is the share of the image that is left, measured as variance. After a few small steps almost everything is still there, so ᾱ is near 1. It then falls with every step and is almost 0 at the end.',
        ],
        [
          'What happens to ᾱ if all β values are doubled?',
          'It falls faster, so the image disappears earlier',
          ['It falls more slowly', 'It stays the same, only ε changes'],
          'A larger β makes every α = 1 − β smaller. ᾱ is the product of these α values, so it shrinks faster too. Less of the image is left at each step.',
        ],
      ]);
      return textProblem(question, answer, wrong, solution);
    },
  ],
});
