defineLesson({
  id: 'score',
  label: 'Score',
  title: 'Follow the arrows',
  icon: '<path d="M5 9h9M11 5l4 4-4 4M5 27h9M11 23l4 4-4 4M35 18h-8M30 14l-4 4 4 4"/><circle cx="20" cy="18" r="3"/>',
  idea: 'The <b>score</b> is an arrow at every point that shows where data gets denser. Follow the arrows with a little fresh noise and you draw samples from the data (<b>Langevin dynamics</b>). Without fresh noise all samples slide to the nearest peak. With too little starting noise they get stuck near the closest island, so the shares are wrong. Starting with <b>large noise</b> and lowering it slowly fixes both. Predicting the noise and predicting the score are the same task, up to a factor. This level uses the exact score of the data.',
  medical:
    'Score models can rebuild MRI scans from fewer measurements: the score pulls the image towards plausible anatomy while the measured data keeps it honest. The method can still invent or remove a small finding, so radiologists must test it.',
  formula:
    's(x, σ) = ∇ₓ log p_σ(x) = − ε / σ     (on average over ε)\nx ← x + η · s(x, σ) + √(2η) · z,   z ~ N(0, I)',
  code: `# annealed Langevin sampling with a trained score network
x = sigmas[0] * torch.randn(n, d)
for sigma in sigmas:                      # from large to small
    eta = 0.1 * sigma ** 2
    for _ in range(steps):
        z = torch.randn_like(x)
        x = x + eta * score(x, sigma) + (2 * eta) ** 0.5 * z`,
  reading: [
    'Song and Ermon (2019), Generative Modeling by Estimating Gradients of the Data Distribution',
    'https://arxiv.org/abs/1907.05600',
  ],
  exercise:
    'Write down the score of a mixture of two 1D Gaussians and sample from it with Langevin dynamics. Then read Song et al. (2021) at <a href="https://arxiv.org/abs/2011.13456">arxiv.org/abs/2011.13456</a>, which connects score models and diffusion models.',
  quiz: {
    question:
      'Your sampler creates the common disease type far too rarely and the rare type far too often. Each image looks fine. What do you try first?',
    options: [
      'Start from a larger noise level and lower it slowly',
      'Remove the fresh noise',
      'Make the images larger',
    ],
    why: 'With little noise the groups are like islands without bridges, and each sample stays on the island nearest to its start. So the shares come out wrong. Large noise melts the islands together, and samples can move to the right proportions. Without fresh noise they would be trapped even more.',
  },
  sections: [
    [
      'A map of arrows',
      `Imagine that every possible image is a place on a map, and real images live on a few islands. The <b>score</b> gives an arrow at every place. It points to where real images become more likely.
= s(x) = ∇ₓ log p(x)
It is a gradient, as in calculus, but with respect to the <b>image</b> x, not the weights.`,
      checkQuestion(
        'Where does the score point?',
        'To where data become more likely',
        ['To the origin', 'Away from all data'],
        'The score is the gradient of log p(x), and a gradient points where a function rises fastest. So the arrow leads to places where real data are denser. The origin has no special role, and the opposite direction would lead away from the data.',
      ),
    ],
    [
      'The score of a Gaussian',
      `= p(x) = N(μ, σ²)   gives   s(x) = − (x − μ) / σ²
The arrow points to the mean. It is long when you are far away or when σ is small.
> μ = 2, σ = 1, x = 5
> s = −(5 − 2) / 1 = −3, so go left`,
      checkQuestion(
        'μ = 0, σ = 1, x = 2. What is the score?',
        '−2',
        ['2', '0'],
        'Put the numbers into −(x − μ)/σ²: −(2 − 0)/1 = −2. The point lies to the right of the mean, so the arrow must point left, which is the minus sign. The score would be 0 only exactly at the mean.',
      ),
    ],
    [
      'Why the score is practical',
      `A probability must add up to 1 over all images, and that sum is impossible to compute. The score does not need it: the constant disappears when you take the gradient of the logarithm.
= log( p(x) / Z ) = log p(x) − log Z,   and ∇ₓ log Z = 0`,
      checkQuestion(
        'Why does the unknown constant Z not matter?',
        'The gradient of log Z is 0',
        ['Z is always 1', 'Z is very small'],
        'log(p/Z) is log p − log Z. Z is one fixed number for all images, so it does not change when x changes, and its gradient is 0. Z can be huge or tiny, it drops out in every case.',
      ),
    ],
    [
      'Langevin sampling',
      `= x ← x + η·s(x) + √(2η)·z,   with z from N(0, 1)
The arrow pulls towards the data. The noise z keeps the samples spread out. Without the noise you only find the peaks, and all samples look the same.
> x = 5, s = −3, η = 0.02, z = 1
> x ← 5 − 0.06 + √0.04·1 = 5.14`,
      checkQuestion(
        'You leave out the noise in Langevin sampling. What do you get?',
        'Only the peaks',
        ['Better samples', 'Pure noise'],
        'Without the noise only the arrows are left, and they always lead uphill to denser data. Every sample climbs to the nearest peak and stays there. So you get the most typical images, but no variety. That is worse, not better.',
      ),
    ],
    [
      'Why start with large noise?',
      `Far from all data, a network has never seen an example, so its arrows are poor. And islands far apart have no bridge between them. Add large noise and the islands melt into one hill. Now sample there, lower the noise a little, sample again, and so on. This is <b>annealing</b>, and it is what the reverse process of a diffusion model does.`,
      checkQuestion(
        'Why begin with large noise?',
        'It joins the islands into one hill',
        ['It is faster', 'It hides errors'],
        'Far apart islands have empty space between them, and samples cannot cross it. Large noise blurs everything into one hill, so every start can reach every region. Then the noise is lowered slowly. This takes extra steps, so it is not faster.',
      ),
    ],
    [
      'Same model, two names',
      `Make a noisy point xₜ = x₀ + σ·ε. The best guess of the score and the best guess of the noise are linked:
= s(xₜ) = − ε̂ / σ
So a network that predicts noise already knows the score. This view also allows <b>deterministic</b> samplers, which follow a smooth path without fresh noise during sampling (the probability flow ODE), and <b>flow matching</b>, which learns such paths directly.`,
      checkQuestion(
        'ε̂ = 0.5 and σ = 0.5. What is the score?',
        '−1',
        ['1', '−0.25'],
        'Put the numbers into s = −ε̂/σ: −0.5/0.5 = −1. The noise pushed the point away from the data, and the score points back, hence the minus sign. The answer 1 forgets it, and −0.25 multiplies by σ instead of dividing.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'You run Langevin sampling but forget the fresh noise z. What happens?',
        'All samples end at the peaks, with no variety',
        ['The samples spread out forever', 'Nothing changes', 'The score becomes zero everywhere'],
        'Without fresh noise each step only follows the arrow uphill. So every sample ends at a nearby peak of the density, and the samples look alike. The noise is what keeps them spread out like the real data. The score itself does not change.',
      ),
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const mu = randInt(-3, 3);
      const x = mu + randNonZero(-4, 4);
      const sigma = pick([1, 2]);
      const score = -(x - mu) / sigma ** 2;
      return numberProblem(
        `Data follow N(${fmt(mu)}, ${sigma ** 2}). What is the score at x = ${fmt(x)}?`,
        score,
        `The score is −(x − μ)/σ². The distance from the mean is ${fmt(x)} − ${br(mu)} = ${fmt(x - mu)}, and the variance σ² is ${sigma ** 2}. So −${br(x - mu)}/${sigma ** 2} = ${fmt(score)}. ${x > mu ? 'x lies above the mean, so the arrow points down.' : 'x lies below the mean, so the arrow points up.'}`,
        [-score, x - mu, score * sigma],
      );
    },
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const noise = randNonZero(-3, 3);
      const sigma = pick([0.5, 2, 4]);
      return numberProblem(
        `A network predicts the noise ε̂ = ${fmt(noise)} at noise level σ = ${sigma}. What is the score?`,
        -noise / sigma,
        `Noise and score point in opposite directions: s = −ε̂/σ = −${br(noise)}/${sigma} = ${fmt(-noise / sigma)}. The noise pushed the point away from the data, and the score leads back. Forgetting the minus sign would send the sample the wrong way.`,
        [noise / sigma, -noise * sigma, -noise],
      );
    },
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const x = randInt(1, 5);
      const score = -randInt(1, 4);
      const eta = pick([0.02, 0.08]);
      const spread = Math.sqrt(2 * eta);
      const next = x + eta * score + spread;
      return numberProblem(
        `One Langevin step: x = ${x}, score = ${fmt(score)}, η = ${eta}, z = 1. What is the new x?`,
        next,
        `The arrow moves x by ${eta}·${br(score)} = ${fmt(eta * score)}. The noise adds √(2·${eta})·1 = √${fmt(2 * eta)} = ${fmt(spread)}. Together ${x} + ${fmt(eta * score)} + ${fmt(spread)} = ${fmt(next)}. Leaving out the noise would give only ${fmt(x + eta * score)}.`,
        [x + eta * score, x - eta * score + spread, x + score],
      );
    },
  ],
});
