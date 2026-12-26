defineLesson({
  id: 'collapse',
  label: 'Collapse',
  title: 'Do not all say the same',
  icon: '<circle cx="8" cy="9" r="2.5"/><circle cx="32" cy="9" r="2.5"/><circle cx="8" cy="28" r="2.5"/><circle cx="32" cy="28" r="2.5"/><circle cx="20" cy="18" r="4"/><path d="M12 12l3 2M28 12l-3 2M12 25l3-2M28 25l-3-2"/>',
  idea: 'Asking only that two views of the same thing get the same vector has a lazy solution: give <b>everything</b> the same vector. The loss is perfect and the model knows nothing. This is <b>collapse</b>. VICReg prevents it with two extra terms: <b>variance</b> keeps every dimension spread out, and <b>covariance</b> stops dimensions from repeating each other. I-JEPA uses stop-gradient and a slow target encoder instead.',
  medical:
    'A collapsed or nearly collapsed encoder can hide behind a low training loss. Before you use pretrained features on patients, check their spread and test them with a simple classifier on real labels.',
  formula: 'loss = λ · ‖ z − z′ ‖²  +  μ · Σ max(0, 1 − std(z_j))  +  ν · Σ cov(z_i, z_j)²',
  code: `def vicreg(z1, z2, lam=25., mu=25., nu=1.):
    inv = ((z1 - z2) ** 2).mean()
    loss = lam * inv
    for z in (z1, z2):
        z = z - z.mean(0)
        std = (z.var(0) + 1e-4).sqrt()
        cov = z.T @ z / (len(z) - 1)
        off = cov - torch.diag(torch.diag(cov))
        loss = loss + mu * torch.relu(1 - std).mean()
        loss = loss + nu * (off ** 2).sum() / z.shape[1]
    return loss`,
  reading: [
    'Bardes, Ponce and LeCun (2021), VICReg: Variance-Invariance-Covariance Regularization',
    'https://arxiv.org/abs/2105.04906',
  ],
  exercise:
    'Train a small encoder on two noisy copies of each MNIST digit with the invariance term only. Plot the standard deviation of each output dimension during training. Then add the variance term.',
  quiz: {
    question:
      'The training loss of your self-supervised model falls to almost zero in a few minutes. What do you check first?',
    options: [
      'Whether all outputs have become the same',
      'Whether the images are large enough',
      'Nothing, a low loss is what you want',
    ],
    why: 'If the encoder gives every image the same vector, two views always match and the loss is almost zero, although the model knows nothing. So look at the standard deviation of each output dimension over a batch. Values near 0 mean collapse.',
  },
  sections: [
    [
      'A perfect score for knowing nothing',
      `Take two photos of the same mushroom, one brighter than the other. Train an encoder so that both get the same vector:
= loss = ‖ z − z′ ‖²
An encoder that always answers (0, 0) has a loss of 0. It cannot tell a mushroom from a cloud. This is <b>collapse</b>.`,
      checkQuestion(
        'An encoder always answers (0, 0). How large is the loss ‖z − z′‖²?',
        '0',
        ['1', 'Infinite'],
        'Both views get (0, 0), so the difference is (0, 0) and its squared length is 0. The loss cannot be better, yet the encoder cannot tell any two images apart. So a low loss alone proves nothing.',
      ),
    ],
    [
      'Two kinds of collapse',
      `- <b>Complete collapse</b>: all points fall on one spot.
- <b>Dimensional collapse</b>: the points lie on a line. The vector has many numbers, but they all say the same.
The second kind is harder to see, because the points are spread out.`,
      checkQuestion(
        'All points lie on one line in 64 dimensions. What is it?',
        'Dimensional collapse',
        ['Complete collapse', 'No problem'],
        'On a line one number is enough to say where a point is. So the 64 numbers carry only the information of one, and the rest is repetition. In a complete collapse all points would lie on one single spot.',
      ),
    ],
    [
      'Variance: stay spread out',
      `Measure the standard deviation of each dimension over a batch. Punish it only if it falls below 1:
= variance term = Σ max(0, 1 − std(zⱼ))
> std = 0.3: penalty 0.7
> std = 1.4: penalty 0`,
      checkQuestion(
        'std = 0.6. What is the variance penalty max(0, 1 − std)?',
        '0.4',
        ['0.6', '0'],
        '1 − 0.6 = 0.4 is larger than 0, so the penalty is 0.4. The spread is too small, and the term pushes it up towards 1. The penalty would be 0 only for a spread of 1 or more. The answer 0.6 is the spread itself.',
      ),
    ],
    [
      'Covariance: do not repeat',
      `If dimension 2 is a copy of dimension 1, it adds nothing. The covariance between different dimensions should be 0:
= covariance term = Σ cov(zᵢ, zⱼ)²   for i ≠ j
You know covariance from statistics. The covariance matrix should have zeros everywhere except on its diagonal.`,
      checkQuestion(
        'What does the covariance term forbid?',
        'Dimensions that repeat each other',
        ['Large values', 'Negative values'],
        'If one dimension always moves together with another, their covariance is far from 0 and the second one adds nothing new. The term pushes these covariances towards 0, so each dimension describes something different. Large or negative values are allowed.',
      ),
    ],
    [
      'Invariance: forget the difference',
      `The first term still has a job. The two views differ in things that do not matter, such as brightness. Making z and z′ equal teaches the encoder to <b>ignore</b> brightness. So the three terms together say: forget what changes between views, and keep everything else as rich as possible.`,
      checkQuestion(
        'Two views differ in brightness only. What should the encoder do?',
        'Give them the same vector',
        ['Give them opposite vectors', 'Reject one'],
        'The loss pulls the vectors of the two views together. Only the brightness differs, so the encoder learns to ignore it and keeps what both views share, such as the shape. Opposite vectors would make brightness the most important thing.',
      ),
    ],
    [
      'Other ways out',
      `- <b>Contrastive</b> (SimCLR): push different images apart. Works best with many negative examples.
- <b>Stop-gradient and a slow target</b> (BYOL, I-JEPA): the two sides are not trained in the same way. It works well, but the theory is harder.
- <b>Regularise the distribution</b> (VICReg, and more recently LeJEPA): state directly how the vectors should be spread.
Always watch the spread, the correlation and a simple test task, not only the loss.`,
      checkQuestion(
        'What does SimCLR do against collapse?',
        'It pushes different images apart',
        ['It copies the encoder slowly', 'It lowers the learning rate'],
        'If different images must get different vectors, giving the same vector to everything becomes expensive. So collapse no longer pays off. The slow copy of the encoder is another way out, used by BYOL and I-JEPA.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'Which term makes the encoder ignore changes in brightness between two views?',
        'Invariance',
        ['Variance', 'Covariance', 'None of them'],
        'Invariance asks for the same vector for both views. They differ in brightness, so the encoder must learn to ignore it. Variance keeps the vectors spread out, and covariance stops dimensions from repeating each other. Neither of them compares the two views.',
      ),
    () => {
      const [description, name] = pick([
        ['All vectors are (0.1, 0.1)', 'Complete collapse'],
        ['Dimension 2 is always twice dimension 1', 'Dimensional collapse'],
        ['Both dimensions are spread out and uncorrelated', 'No collapse'],
      ]);
      return textProblem(
        `${description}. What is this?`,
        name,
        ['Complete collapse', 'Dimensional collapse', 'No collapse'],
        {
          'Complete collapse':
            'Every image gets the same vector, so all points lie on one spot and the spread is 0. That is complete collapse. In a dimensional collapse the points would still be spread out along a line.',
          'Dimensional collapse':
            'If you know the first number, you also know the second. So all points lie on one line, and the second dimension adds nothing. That is dimensional collapse. For a complete collapse all points would have to lie on one spot.',
          'No collapse':
            'Both dimensions are spread out, so the points do not lie on one spot. They are also uncorrelated, so neither simply repeats the other. That is the healthy case that VICReg aims for.',
        }[name],
      );
    },
    () => {
      const spreads = [pick([0.2, 0.4, 0.7]), pick([0.5, 0.9, 1.3]), pick([1, 1.5])];
      const penalties = spreads.map((s) => Math.max(0, 1 - s));
      const total = penalties.reduce((a, b) => a + b, 0);
      return numberProblem(
        `Three dimensions have standard deviations ${spreads.join(', ')}. What is Σ max(0, 1 − std)?`,
        total,
        `Only a spread below 1 is punished, by the amount that is missing. For ${spreads.join(', ')} the penalties are ${penalties.map((p) => fmt(p)).join(', ')}. The sum is ${penalties.map((p) => fmt(p)).join(' + ')} = ${fmt(total)}. A spread above 1 costs nothing, but it gives no bonus either.`,
        [spreads.reduce((sum, s) => sum + 1 - s, 0), spreads.reduce((a, b) => a + b, 0), total + 0.3],
      );
    },
    () => {
      const cov = pick([0.2, 0.3, 0.5]);
      const nu = pick([1, 10]);
      return numberProblem(
        `z has 2 dimensions with cov(z₁, z₂) = ${cov}. The term adds both off-diagonal entries squared, times ν = ${nu}. What is it?`,
        nu * 2 * cov ** 2,
        `The covariance matrix is symmetric, so ${cov} stands in it twice, above and below the diagonal. Its square is ${cov}·${cov} = ${fmt(cov ** 2)}. Twice that is ${fmt(2 * cov ** 2)}, and times ν it is ${nu}·${fmt(2 * cov ** 2)} = ${fmt(nu * 2 * cov ** 2)}.`,
        [nu * cov ** 2, nu * 2 * cov, 2 * cov],
      );
    },
  ],
});
