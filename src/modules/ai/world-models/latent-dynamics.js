defineLesson({
  id: 'latent-dynamics',
  label: 'Latent dynamics',
  title: 'Guess what you cannot see',
  icon: '<circle cx="8" cy="12" r="4"/><circle cx="20" cy="12" r="4"/><circle cx="32" cy="12" r="4"/><path d="M12 12h4M24 12h4"/><path d="M8 30V17M20 30V17M32 30V17" stroke-dasharray="3 3"/>',
  idea: 'You rarely see the full state of the world. A camera sees one side, a blood test sees a few numbers. A <b>latent dynamics model</b> keeps an inner state that sums up the past, predicts how it changes with each action, and corrects it with each new observation. One part of the state is <b>fixed by the past</b> and remembers. Another part is <b>random</b> and stands for what could go either way. With such a model an agent can practise in its imagination.',
  medical:
    'A patient is the best example of a hidden state. Lab values, images and vital signs are only glimpses of it. A latent model can fuse them over time, but it knows only treatments that were really given in the data.',
  formula:
    'hₜ = f(hₜ₋₁, zₜ₋₁, aₜ₋₁)     memory\nprior  p(zₜ | hₜ)     posterior  q(zₜ | hₜ, oₜ)\nloss = reconstruction error + KL( q ‖ p )',
  code: `# one training step of the recurrent state-space model
h = gru(torch.cat([z, a], -1), h)              # memory
prior = to_normal(prior_net(h))                # before looking
post = to_normal(post_net(torch.cat([h, encoder(o)], -1)))
z = post.rsample()
recon = ((decoder(torch.cat([h, z], -1)) - o) ** 2).sum(-1)
kl = torch.distributions.kl_divergence(post, prior).sum(-1)
loss = (recon + kl).mean()`,
  reading: [
    'Hafner et al. (2019), Learning Latent Dynamics for Planning from Pixels (PlaNet)',
    'https://arxiv.org/abs/1811.04551',
  ],
  exercise:
    'Read the Dreamer paper at <a href="https://arxiv.org/abs/1912.01603">arxiv.org/abs/1912.01603</a>. Draw its model as a graph with h, z, a and o, and mark which arrows are used while training and which while dreaming.',
  quiz: {
    question:
      'While the agent practises in imagination, which part of the model gives the next random state z?',
    options: [
      'The prior, since there is no new observation to look at',
      'The posterior, since it is more exact',
      'The decoder, since it draws the picture',
    ],
    why: 'The posterior needs a real observation, and a dream has none. That is why training pulls the prior towards the posterior: later it must work alone. Drawing a picture is not even needed for the next state.',
  },
  sections: [
    [
      'You see only a part',
      `One photo of a ball does not show which way it flies. One X-ray does not show if the fluid in the lung is rising or falling. What you get is an <b>observation</b> o. What you need is the <b>state</b> s, everything that matters for the future.
- Observation: temperature 38.5 now
- State: the infection behind it, and if it is getting better
If one observation is not enough, the situation is <b>partially observed</b>. The cure is memory: several photos show the direction.`,
      checkQuestion(
        'A single video frame shows a car. What important part of the state is missing?',
        'How fast and in which direction it moves',
        ['Its colour', 'Its position in the picture'],
        'Colour and position are visible in one frame. Movement is a change over time, so you need at least two frames or a memory of earlier ones. Without it you cannot predict where the car will be.',
      ),
    ],
    [
      'A belief instead of certainty',
      `You cannot know the hidden state, but you can hold a <b>belief</b>: a probability for each possible state. Each observation updates it by Bayes' rule.
> Before: P(infection) = 0.2
> Fever appears in 90% with infection, in 10% without
> With: 0.2·0.9 = 0.18. Without: 0.8·0.1 = 0.08
> After: 0.18/(0.18 + 0.08) = 0.69
The belief sums up all you have seen, so the old observations need not be stored. A latent model learns such a summary as a vector.`,
      checkQuestion(
        'Before a test, P(ill) = 0.5. The test is positive for 80% of the ill and 20% of the healthy. It is positive. What is the new belief?',
        '0.8',
        ['0.5', '0.4'],
        'Ill and positive: 0.5·0.8 = 0.4. Healthy and positive: 0.5·0.2 = 0.1. The share of the ill among all positives is 0.4/(0.4 + 0.1) = 0.8. Stopping at 0.4 forgets to divide by all positives.',
      ),
    ],
    [
      'Three jobs',
      `- <b>Encoder</b>: turns an observation into features for the latent state z
- <b>Transition</b>: predicts the next z from the state and the action
- <b>Decoder</b>: turns the state back into an observation, to check in training that nothing important was lost
A small extra head predicts the reward.
> scan → z → (action: give drug) → next z → expected scan
Only the transition moves forward in time. Planning can run on z alone, without drawing any image.`,
      checkQuestion(
        'Which part answers "what happens next if I give the drug"?',
        'The transition',
        ['The encoder', 'The decoder'],
        'The transition takes the current state and an action and gives the next state. The encoder only reads what is there now, and the decoder only shows a state as an image. Neither of them moves time forward.',
      ),
      flowFigure({
        label: 'Parts of a latent dynamics model',
        steps: [
          'observation',
          'encoder',
          'latent state z',
          'transition, with an action',
          'next latent state',
        ],
      }),
    ],
    [
      'One part sure, one part random',
      `PlaNet and Dreamer split the state into two parts. This is the <b>recurrent state-space model</b> (RSSM):
= hₜ = f(hₜ₋₁, zₜ₋₁, aₜ₋₁)     fixed by the past
= zₜ drawn from p(zₜ | hₜ)     random
- h is a recurrent memory. It carries facts over many steps without blurring them.
- z stands for what the past does not decide: will the patient react to the drug or not?
With h alone, the model would have to predict an average of both futures, which may never happen.`,
      checkQuestion(
        'Half of the patients recover fully, the others get much worse. What does a model without a random part predict, if it is trained with squared error?',
        'A middle state that fits hardly anyone',
        ['Both outcomes, each with 50%', 'Always full recovery'],
        'A fixed function gives one answer for one input, and squared error is smallest at the mean of the two outcomes. No patient is there. A random z can give one future on one draw and the other on the next.',
      ),
    ],
    [
      'Before and after looking',
      `The model guesses z twice:
- <b>Prior</b> p(zₜ | hₜ): the prediction before the new observation
- <b>Posterior</b> q(zₜ | hₜ, oₜ): the estimate after seeing it
The loss has two parts: rebuild the observation, and keep the two guesses close, measured by the KL divergence. For two bells with the same spread σ:
= KL = (μ_q − μ_p)² / (2σ²)
> μ_q = 3, μ_p = 1, σ = 1: KL = 4/2 = 2
So the prior learns to foresee what the eyes will report.`,
      checkQuestion(
        'At one time step the KL between posterior and prior is very large. What does this tell you?',
        'The observation was a surprise for the model',
        ['The prediction was perfect', 'The picture was rebuilt without error'],
        'KL measures how far the estimate after looking has moved from the prediction before looking. A perfect prediction would need no correction and give a KL near 0. The rebuilding error is a separate part of the loss.',
      ),
    ],
    [
      'Learning in a dream',
      `Start from a real state, then roll on with the prior only. In Dreamer an actor and a critic learn from many such short dreams.
But a dream has no observations to correct it. If each step adds independent random error with variance σ²:
= spread after H steps = σ·√H
> σ = 1, H = 4: spread 2
A steady error in one direction grows even faster, like H. So dream only a few steps. And a dream about a treatment that no patient in the data received is only a guess.`,
      checkQuestion(
        'Each imagined step adds independent random error with σ = 1. What is the spread after 9 steps?',
        '3',
        ['9', '1'],
        'Independent errors add their variances: 9 steps with variance 1 give 9. The spread is the root, √9 = 3. The full 9 would come out only if all errors pointed in the same direction.',
      ),
    ],
  ],
  problems: [
    () => {
      const prior = pick([0.1, 0.2, 0.5]);
      const hit = pick([0.8, 0.9]);
      const falseHit = pick([0.1, 0.2]);
      const yes = prior * hit;
      const no = (1 - prior) * falseHit;
      return numberProblem(
        `Belief before: P(infection) = ${prior}. A sign appears in ${fmt(hit * 100)}% with infection and in ${fmt(falseHit * 100)}% without. You see the sign. What is the new belief?`,
        yes / (yes + no),
        `Infection and sign: ${prior}·${hit} = ${fmt(yes)}. No infection but sign: ${fmt(1 - prior)}·${falseHit} = ${fmt(no)}. Divide the first by the sum of both: ${fmt(yes)}/${fmt(yes + no)} = ${fmt(yes / (yes + no))}. The value ${hit} answers another question: how often infected people show the sign.`,
        [hit, yes, prior],
      );
    },
    () => {
      const p = randInt(-2, 4);
      const gap = randNonZero(-4, 4);
      const sigma = randInt(1, 2);
      const kl = gap ** 2 / (2 * sigma ** 2);
      return numberProblem(
        `Prior mean ${fmt(p)}, posterior mean ${fmt(p + gap)}, both with σ = ${sigma}. What is KL = (μ_q − μ_p)²/(2σ²)?`,
        kl,
        `The means differ by ${fmt(p + gap)} − ${p < 0 ? `(${fmt(p)})` : p} = ${fmt(gap)}, and the square is ${gap ** 2}. Divide by 2σ² = 2·${sigma ** 2} = ${2 * sigma ** 2}: the result is ${fmt(kl, 3)}. Because of the square, only the size of the gap counts, not its direction.`,
        [gap ** 2, Math.abs(gap) / (2 * sigma ** 2), 2 * kl],
        3,
      );
    },
    () => {
      const start = 2 * randInt(4, 7);
      const first = randInt(1, 3);
      const second = randInt(0, 3);
      const mid = 0.5 * start + first;
      const end = 0.5 * mid + second;
      return numberProblem(
        `Transition: next z = 0.5·z + action. Start at z = ${start} and imagine action ${first}, then action ${second}. What is z after both steps?`,
        end,
        `Step 1: 0.5·${start} + ${first} = ${fmt(mid)}. Feed this result back in. Step 2: 0.5·${fmt(mid)} + ${second} = ${fmt(end)}. Starting the second step again from ${start} would ignore what the first action has already changed.`,
        [mid, 0.5 * start + second, 0.5 * start + first + second],
      );
    },
    () => {
      const [job, part, why] = pick([
        [
          'predicts z before the new observation is seen',
          'The prior',
          'The prior uses only the memory h, so it works before anything new is seen. The posterior also needs the observation. That is why dreams, which have no observations, run on this part.',
        ],
        [
          'estimates z with the help of the new observation',
          'The posterior',
          'The posterior joins the memory h with what was just observed, so it corrects the prediction. The prior has to manage without this look. During a dream there is nothing to look at, so this part rests.',
        ],
        [
          'turns the latent state back into an image',
          'The decoder',
          'The decoder rebuilds the observation from the state. In training this checks that the state has kept what matters. The prior and the posterior both give a latent state, not an image.',
        ],
      ]);
      return textProblem(
        `Which part of a latent dynamics model ${job}?`,
        part,
        ['The prior', 'The posterior', 'The decoder'],
        why,
      );
    },
  ],
});
