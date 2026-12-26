defineLesson({
  id: 'gaussian-tools',
  label: 'Gaussian tools',
  title: 'Adding noise by the rules',
  icon: '<path d="M3 29c8 0 7-22 12-22s4 22 12 22"/><path d="M13 29c8 0 7-14 12-14s4 14 12 14" stroke-dasharray="3 3"/>',
  idea: 'Diffusion models use one kind of randomness only: Gaussian noise. A few rules are enough to follow all later steps. Every Gaussian number is mean plus spread times standard noise. Scaling and adding keep the bell shape, and <b>variances add</b>. So many small noise steps can be replaced by one. And comparing two Gaussians with the same spread means measuring the distance of their centres.',
  medical:
    'Two sources of error in a blood test, such as taking the sample and running the machine, behave the same way. If they are independent, their variances add, not their standard deviations.',
  formula: 'x = μ + σ·ε,   ε ~ N(0, 1)\nKL( N(μ₁, σ²I) ‖ N(μ₂, σ²I) ) = ‖μ₁ − μ₂‖² / (2σ²)',
  code: `eps1, eps2 = torch.randn(100_000), torch.randn(100_000)
x = 5 + 2 * eps1                 # mean 5, standard deviation 2
total = 3 * eps1 + 4 * eps2      # two independent sources
print(x.mean(), x.std())         # about 5 and 2
print(total.std())               # about 5, not 7`,
  reading: READ_MML_PROBABILITY,
  exercise:
    'Draw 100,000 pairs of independent Gaussian numbers with standard deviations 0.6 and 0.8. Add them and check that the sum has a standard deviation close to 1.',
  quiz: {
    question:
      'You add noise with SD 1 a hundred times, each time independent. What SD does the total noise have?',
    options: ['10', '100', '1'],
    why: 'Variances add, so the total variance is 100·1² = 100. The standard deviation is the square root, √100 = 10. Pushes to the left and to the right partly cancel, so the spread does not grow to 100.',
  },
  sections: [
    [
      'Every Gaussian is standard noise in disguise',
      `Let ε be a draw from N(0, 1), the standard normal distribution: mean 0, standard deviation (SD) 1. Stretch it by σ and move it by μ:
= x = μ + σ·ε   is a draw from N(μ, σ²)
> μ = 120, σ = 10, ε = −1.5
> x = 120 + 10·(−1.5) = 105
So ε says how many standard deviations x lies away from the mean. Note that N(μ, σ²) names the <b>variance</b> σ², the square of the SD.`,
      checkQuestion(
        'μ = 4, σ = 3, ε = 2. What is x?',
        '10',
        ['18', '9'],
        'First stretch the noise: 3·2 = 6. Then move it by the mean: 4 + 6 = 10. The value 18 multiplies the mean by ε as well as σ, and 9 only adds the three numbers.',
      ),
    ],
    [
      'Scaling and shifting',
      `Take x from N(μ, σ²) and compute a·x + b. The result is Gaussian again:
= a·x + b   follows   N(a·μ + b, a²·σ²)
The variance gets a <b>squared</b> factor, because variance is measured in squared units. The shift b moves the centre but does not change the spread.
> x from N(10, 4) and y = 0.5·x + 1
> mean 0.5·10 + 1 = 6, variance 0.25·4 = 1`,
      checkQuestion(
        'x has variance 1. What is the variance of 0.8·x?',
        '0.64',
        ['0.8', '1'],
        'A factor in front of x enters the variance squared: 0.8²·1 = 0.64. The factor 0.8 itself applies to the standard deviation, not to the variance.',
      ),
    ],
    [
      'Adding independent noise',
      `Add two independent Gaussian numbers. The sum is Gaussian, the means add and the <b>variances add</b>:
= σ² = σ₁² + σ₂²
> SD 3 and SD 4: variance 9 + 16 = 25, so the SD is 5
The SDs do not add up to 7. Independent errors often have opposite signs and partly cancel. The picture shows both bells dashed and the sum as the solid, widest one. In the other direction: 3·ε₁ + 4·ε₂ can be replaced by 5·ε with a single draw ε.`,
      checkQuestion(
        'You add independent noise with SD 6 and SD 8. What is the SD of the sum?',
        '10',
        ['14', '100'],
        'Work with variances: 6² + 8² = 36 + 64 = 100. The square root gives the SD, √100 = 10. The value 14 adds the SDs, and 100 is still the variance.',
      ),
      graphFigure({
        label: 'Bell curves with standard deviation 3, 4 and 5: the sum of the first two is the widest',
        x: [-12, 12],
        y: [0, 0.15],
        curves: [
          [(x) => Math.exp((-x * x) / 18) / (3 * Math.sqrt(2 * Math.PI)), 'var(--blue-mid)', '8 7'],
          [(x) => Math.exp((-x * x) / 32) / (4 * Math.sqrt(2 * Math.PI)), 'var(--blue)', '3 5'],
          [(x) => Math.exp((-x * x) / 50) / (5 * Math.sqrt(2 * Math.PI))],
        ],
      }),
    ],
    [
      'Two noise steps become one',
      `Now combine both rules. Shrink x₀ and add noise, then do it again:
= x₁ = 0.8·x₀ + 0.6·ε₁
= x₂ = 0.8·x₁ + 0.6·ε₂
Put the first line into the second: x₂ = 0.64·x₀ + 0.48·ε₁ + 0.6·ε₂. The two noise parts have variance 0.48² + 0.6² = 0.2304 + 0.36 = 0.5904.
= x₂ = 0.64·x₀ + √0.5904·ε
One draw ε replaces two. Diffusion training uses exactly this shortcut.`,
      checkQuestion(
        'The noise in x₁ has variance 0.36. Then x₂ = 0.5·x₁ + new noise with variance 0.75. What is the noise variance in x₂?',
        '0.84',
        ['1.11', '0.93'],
        'The old noise is multiplied by 0.5, so its variance shrinks by 0.5² = 0.25: 0.25·0.36 = 0.09. Add the new part: 0.09 + 0.75 = 0.84. The value 0.93 uses 0.5 without squaring, and 1.11 does not shrink the old noise.',
      ),
    ],
    [
      'Many dimensions',
      `An image with d pixels is a point with d coordinates. N(μ, σ²I) means: every pixel gets its own independent noise with the same SD σ. I is the identity matrix.
= x = μ + σ·ε   with d separate draws in ε
The squared length ‖ε‖² is a sum of d squares, each 1 on average. So noise has a typical length:
= ‖ε‖ ≈ √d
> d = 10,000 pixels: the length is about 100`,
      checkQuestion(
        'ε holds standard noise for 2,500 pixels. About how long is this vector?',
        '50',
        ['1', '2,500'],
        'Each pixel adds about 1 to the squared length, so ‖ε‖² is about 2,500. The length is the root, √2,500 = 50. The value 1 is the SD of a single pixel, not of the whole vector.',
      ),
    ],
    [
      'KL as a distance of centres',
      `The KL divergence measures how different two distributions are. For two Gaussians with the <b>same</b> variance, almost everything cancels:
= KL = ‖μ₁ − μ₂‖² / (2σ²)
> μ₁ = 3, μ₂ = 1, σ = 1: KL = 2²/2 = 2
> the same centres with σ = 2: KL = 4/8 = 0.5
Wide bells overlap more, so the same gap matters less. For several dimensions, add the squared differences of all coordinates. This is why the loss of a diffusion model is a simple squared error.`,
      checkQuestion(
        'μ₁ = 5, μ₂ = 1, both with σ = 2. What is the KL divergence?',
        '2',
        ['4', '1'],
        'The centres are 5 − 1 = 4 apart, squared 16. Divide by 2σ² = 2·4 = 8 and you get 16/8 = 2. The value 4 forgets the factor 2, and 1 divides the gap by 2σ without squaring.',
      ),
    ],
  ],
  problems: [
    () => {
      const mu = randInt(-5, 10);
      const sigma = randInt(2, 5);
      const e = pick([-2, -1.5, -1, 0.5, 1.5, 2]);
      return numberProblem(
        `μ = ${fmt(mu)}, σ = ${sigma}, and the noise draw is ε = ${fmt(e)}. What is x = μ + σ·ε?`,
        mu + sigma * e,
        `Stretch the noise first: ${sigma}·${e < 0 ? `(${fmt(e)})` : fmt(e)} = ${fmt(sigma * e)}. Then add the mean: ${fmt(mu)} + ${sigma * e < 0 ? `(${fmt(sigma * e)})` : fmt(sigma * e)} = ${fmt(mu + sigma * e)}. The sign of ε decides on which side of the mean x lies.`,
        [mu - sigma * e, (mu + sigma) * e, mu + e],
      );
    },
    () => {
      const [a, b, c] = pick([
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [8, 15, 17],
      ]);
      return numberProblem(
        `Two independent sources of noise have standard deviations ${a} and ${b}. What is the standard deviation of their sum?`,
        c,
        `Variances add, not standard deviations: ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}. Take the root to return to a standard deviation: √${c * c} = ${c}. Adding ${a} + ${b} would ignore that errors partly cancel.`,
        [a + b, c * c, b],
      );
    },
    () => {
      const a = pick([0.5, 0.8, 0.9]);
      const v = pick([0.2, 0.4, 0.6]);
      const w = pick([0.1, 0.3]);
      const value = a * a * v + w;
      return numberProblem(
        `x₁ contains noise with variance ${v}. Then x₂ = ${a}·x₁ + fresh independent noise with variance ${w}. What is the noise variance in x₂?`,
        value,
        `The factor ${a} enters the variance squared: ${fmt(a * a)}·${v} = ${fmt(a * a * v, 3)}. The fresh noise is independent, so its variance is added: ${fmt(a * a * v, 3)} + ${w} = ${fmt(value, 3)}.`,
        [a * v + w, v + w, a * a * (v + w)],
        3,
      );
    },
    () => {
      const d1 = randInt(1, 4);
      const d2 = randInt(1, 4);
      const sigma = pick([1, 2]);
      const m = randInt(0, 3);
      const square = d1 * d1 + d2 * d2;
      const value = square / (2 * sigma * sigma);
      return numberProblem(
        `Two Gaussians in 2D have means (${m + d1}, ${m}) and (${m}, ${m + d2}), and both have σ = ${sigma} in every direction. What is their KL divergence?`,
        value,
        `The means differ by ${d1} and by ${d2}. The squared distance is ${d1 * d1} + ${d2 * d2} = ${square}. Divide by 2σ² = 2·${sigma * sigma} = ${2 * sigma * sigma}: ${square}/${2 * sigma * sigma} = ${fmt(value, 3)}.`,
        [square / (sigma * sigma), square, (d1 + d2) / (2 * sigma * sigma)],
        3,
      );
    },
  ],
});
