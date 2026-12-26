defineLesson({
  id: 'elbo',
  label: 'ELBO',
  title: 'A floor under the likelihood',
  icon: '<path d="M4 9h32" stroke-dasharray="3 3"/><path d="M4 28c9 0 11-13 32-14"/><path d="M36 14v-5"/>',
  idea: 'Many models explain data by something hidden, a <b>latent variable</b> z. To train them we want a high likelihood of the data, but the exact value needs all possible z. The way out: a helper q suggests good z, and we raise a floor that always lies below the true log-likelihood. This floor is the <b>evidence lower bound</b>, or ELBO. VAEs and diffusion models are both trained with it.',
  medical:
    'A lab profile depends on things nobody measured directly, such as the stage of a disease. A latent variable model adds up all possible stages, each weighted by how common it is.',
  formula: 'ln p(x) ≥ ELBO = E_q[ ln p(x|z) ] − KL( q(z|x) ‖ p(z) )',
  code: `prior = torch.tensor([0.5, 0.5])         # p(z) for z = 0, 1
like = torch.tensor([0.2, 0.8])          # p(x|z) for the observed x
q = torch.tensor([0.5, 0.5])             # helper distribution
log_px = (prior * like).sum().log()      # -0.693
elbo = (q * (like.log() + prior.log() - q.log())).sum()   # -0.916
gap = log_px - elbo                      # 0.223, never negative`,
  reading: [
    'Kingma and Welling (2019), An Introduction to Variational Autoencoders',
    'https://arxiv.org/abs/1906.02691',
  ],
  exercise:
    'Run the code with q = (0.2, 0.8), which is the true posterior. Check that the gap becomes 0. Then try three other choices of q.',
  quiz: {
    question: 'You train a model and its ELBO rises from −120 to −100. What do you know for sure?',
    options: [
      'The log-likelihood of the data is now at least −100',
      'The log-likelihood of the data is now exactly −100',
      'The log-likelihood of the data rose by exactly 20',
    ],
    why: 'The ELBO is a floor: the true log-likelihood is never below it. How far above it lies depends on the helper q, and this gap can change during training. So neither the exact value nor the exact rise is known.',
  },
  sections: [
    [
      'Hidden causes',
      `We see x, for example a scan. Behind it are things we do not see, such as pose, age or disease. They are called <b>latent variables</b> z. The model first draws z from p(z), then draws x from p(x|z). The probability of x adds up all possible causes:
= p(x) = Σ p(x|z)·p(z)
> z is 0 or 1, each with probability 0.5
> p(x|z=1) = 0.8 and p(x|z=0) = 0.2
> p(x) = 0.5·0.8 + 0.5·0.2 = 0.5`,
      checkQuestion(
        'p(z=1) = 0.1, p(x|z=1) = 0.9 and p(x|z=0) = 0.1. What is p(x)?',
        '0.18',
        ['0.5', '0.09'],
        'Weight each case by how common it is. z = 1 gives 0.1·0.9 = 0.09, and z = 0 gives 0.9·0.1 = 0.09. Together that is 0.18. The value 0.5 is a plain average that ignores that z = 1 is rare.',
      ),
    ],
    [
      'Why the exact sum is out of reach',
      `If z is a list of continuous numbers, the sum becomes an integral over all of them:
= p(x) = ∫ p(x|z)·p(z) dz
> 10 test values for each of 20 numbers: 10²⁰ combinations
Random guessing does not help much either: almost every z explains this scan badly and adds almost 0. So use a helper, a distribution <b>q(z|x)</b>. It looks at x and suggests the few z that fit. In a VAE, the encoder plays this role.`,
      checkQuestion(
        'What is the job of the helper q(z|x)?',
        'To suggest values of z that fit this x',
        ['To suggest new images x', 'To count all possible values of z'],
        'Nearly all z explain a given scan badly, so trying them all wastes the work. The helper looks at x and puts its weight on the few z that matter. Then a handful of samples is enough.',
      ),
    ],
    [
      'The bound: log of a mean, mean of logs',
      `Rewrite p(x) as an average over draws from q:
= p(x) = E_q[ p(x|z)·p(z) / q(z|x) ]
The curve of ln bends downwards. So the ln of an average is at least the average of the ln values. This is <b>Jensen's inequality</b>:
> ln of the mean of 0.8 and 0.2: ln 0.5 = −0.69
> mean of ln 0.8 and ln 0.2: (−0.22 − 1.61)/2 = −0.92
Applied to p(x):
= ln p(x) ≥ E_q[ ln( p(x|z)·p(z) / q(z|x) ) ] = ELBO`,
      checkQuestion(
        'For positive numbers, how do ln(mean) and mean(ln) compare?',
        'ln(mean) is at least as large',
        ['mean(ln) is at least as large', 'They are always equal'],
        'The curve of ln bends downwards, so a straight line between two of its points lies below the curve. The line stands for the mean of the logs. Both are equal only if all numbers are the same.',
      ),
      graphFigure({
        label: 'The ln curve lies above the straight line between x = 0.2 and x = 0.8',
        x: [0, 1],
        y: [-2.5, 0],
        curves: [
          [(x) => Math.log(x)],
          [
            (x) =>
              x < 0.2 || x > 0.8 ? NaN : Math.log(0.2) + ((x - 0.2) / 0.6) * (Math.log(0.8) - Math.log(0.2)),
            'var(--blue)',
            '8 7',
          ],
        ],
        points: [
          [0.5, Math.log(0.5), 'ln(mean)'],
          [0.5, (Math.log(0.2) + Math.log(0.8)) / 2, 'mean(ln)', 'var(--blue)'],
        ],
      }),
    ],
    [
      'Two readable parts',
      `Split the logarithm of the fraction, and the ELBO becomes a sentence:
= ELBO = E_q[ ln p(x|z) ] − KL( q(z|x) ‖ p(z) )
- <b>Reconstruction</b>: do the suggested z explain x well?
- <b>KL term</b>: does the helper stay close to the prior p(z)?
> In the small example with q = (0.5, 0.5), q equals the prior, so KL = 0
> ELBO = −0.92 − 0 = −0.92
Networks are trained by lowering the loss −ELBO.`,
      checkQuestion(
        'The mean of ln p(x|z) is −50 and the KL term is 8. What is the ELBO?',
        '−58',
        ['−42', '58'],
        'The KL term is a price, so it is subtracted: −50 − 8 = −58. Adding it would give −42 and reward a helper that is far from the prior. The value 58 is the loss, which is −ELBO.',
      ),
    ],
    [
      'How large is the gap?',
      `The distance between the floor and the true value is known exactly:
= ln p(x) − ELBO = KL( q(z|x) ‖ p(z|x) )
Here p(z|x) is the <b>true posterior</b>: how probable each cause is once x is seen.
> true value −0.69, floor −0.92: the gap is 0.22 (unrounded numbers)
> the posterior is (0.8, 0.2), but q was (0.5, 0.5)
A better helper closes the gap. If q equals the posterior, floor and true value meet.`,
      checkQuestion(
        'When is the ELBO equal to ln p(x)?',
        'When q equals the true posterior',
        ['When q equals the prior', 'When the reconstruction is perfect'],
        'The gap is the KL divergence between q and the true posterior p(z|x), and a KL is 0 only for equal distributions. If q equals the prior, a different term is 0: the KL inside the ELBO.',
      ),
    ],
    [
      'Diffusion as a deep VAE',
      `Stack many latent layers: x₀ → x₁ → x₂ → ... → x_T, each noisier than the one before. This is a diffusion model seen as a VAE:
- The encoder is <b>fixed</b>. It only adds noise and has nothing to learn.
- Each latent xₜ is as large as the image.
- The decoder goes back one step at a time, with one network shared by all steps.
The ELBO then splits into one KL term per step. Each term asks: does the network go back one step in the right way?`,
      checkQuestion(
        'What is different about the encoder of a diffusion model?',
        'It only adds noise and is not trained',
        ['It makes the image much smaller', 'It is trained before the decoder'],
        'In a VAE the encoder is a network that learns to compress. In a diffusion model this direction is a fixed recipe for adding noise, and the size stays the same. All learning happens on the way back.',
      ),
    ],
  ],
  problems: [
    () => {
      const p = pick([0.1, 0.2, 0.3, 0.4]);
      const a = pick([0.6, 0.8, 0.9]);
      const b = pick([0.1, 0.2]);
      const value = p * a + (1 - p) * b;
      return numberProblem(
        `p(z=1) = ${p}, p(x|z=1) = ${a}, p(x|z=0) = ${b}. What is p(x)?`,
        value,
        `Weight each hidden cause by its probability: ${p}·${a} = ${fmt(p * a)} for z = 1, and ${fmt(1 - p)}·${b} = ${fmt((1 - p) * b)} for z = 0. The sum is ${fmt(value)}.`,
        [(a + b) / 2, p * a, a + b],
      );
    },
    () => {
      const r = -randInt(20, 90);
      const k = randInt(2, 15);
      return numberProblem(
        `The mean of ln p(x|z) under q is ${fmt(r)}, and KL( q(z|x) ‖ p(z) ) = ${k}. What is the ELBO?`,
        r - k,
        `The ELBO is reconstruction minus KL: ${fmt(r)} − ${k} = ${fmt(r - k)}. The KL term always lowers the value, because it is the price for a helper that moves away from the prior.`,
        [r + k, k - r, -r - k],
      );
    },
    () => {
      const l = -randInt(40, 90);
      const g = randInt(2, 12);
      return numberProblem(
        `The true ln p(x) is ${fmt(l)} and the ELBO is ${fmt(l - g)}. How large is the KL divergence between q and the true posterior?`,
        g,
        `This KL is exactly the gap between the true value and the floor: ${fmt(l)} − (${fmt(l - g)}) = ${g}. It cannot be negative, because the ELBO never lies above ln p(x).`,
        [-g, 0, 2 * l - g],
      );
    },
    () => {
      const [question, answer, wrong, solution] = pick([
        [
          'The helper q ignores x and always equals the prior. Which part of the ELBO is 0?',
          'The KL term',
          ['The reconstruction term', 'The gap to ln p(x)'],
          'The KL term compares q with the prior, and equal distributions have KL 0. The reconstruction usually suffers, because the suggested z have nothing to do with x. The gap is about the posterior, not the prior.',
        ],
        [
          'Why do we raise the ELBO instead of ln p(x) itself?',
          'ln p(x) needs all possible z, the ELBO only samples from q',
          ['The ELBO is always larger than ln p(x)', 'ln p(x) needs labels for every image'],
          'The exact value needs an integral over every hidden cause, which is far too much work. The ELBO can be estimated with a few z drawn from the helper. It lies below ln p(x), never above.',
        ],
        [
          'Someone reports an ELBO that is higher than the true ln p(x). What do you think?',
          'There must be a mistake in the calculation',
          ['The model is better than the data', 'The helper q is perfect'],
          'The gap ln p(x) − ELBO is a KL divergence, and that is never negative. So the exact ELBO can reach ln p(x) at best, namely with a perfect helper. It cannot be higher.',
        ],
      ]);
      return textProblem(question, answer, wrong, solution);
    },
  ],
});
