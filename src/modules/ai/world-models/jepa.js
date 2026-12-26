defineLesson({
  id: 'jepa',
  label: 'JEPA',
  title: 'Predict the meaning',
  icon: '<rect x="4" y="8" width="13" height="20" rx="3"/><rect x="23" y="8" width="13" height="20" rx="3" stroke-dasharray="4 4"/><path d="M8 14h5M8 19h5M17 18h6"/>',
  idea: 'A <b>JEPA</b> (joint-embedding predictive architecture) hides a part of the input and predicts its <b>representation</b>, not its pixels. A model that must redraw every pixel spends effort on leaves, noise and texture that nobody can predict. A JEPA may leave such details out of the representation and keep what the context explains: objects, positions, movement. The price is a new danger, <b>collapse</b>, which is the topic of the next lesson.',
  medical:
    'Most scans have no labels. A model can first learn from thousands of unlabelled scans by predicting hidden regions, and then needs fewer labelled cases. Be careful: a rare tiny lesion can look like an unpredictable detail and be dropped.',
  formula:
    'z_y = target_encoder( y )     ẑ_y = predictor( encoder( x ), position of y )\nloss = ‖ ẑ_y − stop_gradient( z_y ) ‖²',
  code: `# one I-JEPA-style training step (simplified)
context = encoder(patches[visible])
with torch.no_grad():                       # no gradient into the target
    target = target_encoder(patches)[hidden]
pred = predictor(context, hidden_positions)
loss = ((pred - target) ** 2).mean()
loss.backward(); optimizer.step()
for t, s in zip(target_encoder.parameters(), encoder.parameters()):
    t.data.lerp_(s.data, 1 - momentum)      # slow copy, e.g. momentum = 0.996`,
  reading: [
    'Assran et al. (2023), Self-Supervised Learning from Images with a Joint-Embedding Predictive Architecture',
    'https://arxiv.org/abs/2301.08243',
  ],
  exercise:
    'Read LeCun (2022), <a href="https://openreview.net/forum?id=BZ5a1r-kVsf">A Path Towards Autonomous Machine Intelligence</a>, sections 3 and 4. Draw the JEPA figure from memory and mark where gradients flow.',
  quiz: {
    question:
      'Two models see a video of a tree in the wind. One predicts pixels, the other is a JEPA. What is the main difference?',
    options: [
      'The JEPA may ignore the random motion of single leaves',
      'The JEPA produces sharper video',
      'Only the pixel model needs video',
    ],
    why: 'Nobody can predict how every single leaf moves. A pixel model is punished for each such mistake. A JEPA compares representations, and its encoder can leave out what cannot be predicted. It produces no images, so sharper video is not its strength.',
  },
  sections: [
    [
      'Learning without labels',
      `Labels are expensive, images are not. <b>Self-supervised learning</b> makes a task out of the data itself: hide a part and predict it from the rest. Language models do this with words. For images and video the question is <b>what</b> to predict.`,
      checkQuestion(
        'What gives the task in self-supervised learning?',
        'The data itself',
        ['A doctor', 'A robot'],
        'One part of the data is hidden and serves as the answer, and the rest is the question. So millions of images can be used without a single label. That is why no doctor is needed at this stage.',
      ),
    ],
    [
      'The trouble with pixels',
      `Hide a part of a forest photo. You know that there will be trees. You cannot know where each leaf is. A model that is trained on pixel error answers with the average, which is a blur, and wastes its capacity on details that cannot be known.
> A hidden pixel is 0 or 100, each with probability ½
> The best guess is 50, and it is wrong by 50 every time`,
      checkQuestion(
        'A pixel is 0 or 100, half and half. What does a model trained on squared error say?',
        '50',
        ['0', '100'],
        'The model must give one answer, and the average of 0 and 100 has the smallest squared error: 50. It is always wrong by 50. But saying 0 would be wrong by 100 in half of the cases, and squaring makes large mistakes very expensive.',
      ),
    ],
    [
      'Predict in representation space',
      `A <b>JEPA</b> has three parts:
- The <b>context encoder</b> turns the visible part x into vectors.
- The <b>target encoder</b> turns the hidden part y into vectors z.
- The <b>predictor</b> guesses z from the context and the position of the hidden part.
= loss = ‖ ẑ − z ‖²
Nothing is ever redrawn. If a detail cannot be predicted, the target encoder can learn to leave it out.`,
      checkQuestion(
        'What does a JEPA predict?',
        'The vector of the hidden part',
        ['The pixels of the hidden part', 'The file name'],
        'The target encoder turns the hidden part into a vector, and the predictor tries to guess this vector. Pixels are never drawn. So details that nobody can know, such as the place of each leaf, can be left out.',
      ),
    ],
    [
      'Three families',
      `- <b>Generative</b> (masked autoencoder, diffusion): predict the pixels.
- <b>Joint embedding</b> (such as SimCLR, DINO): two views of one image should get similar vectors.
- <b>Joint-embedding predictive</b> (JEPA): predict the vector of one part from another part.
JEPAs do not need hand-made image changes, such as random colours, which may not suit medical images.`,
      checkQuestion(
        'Which family redraws the pixels?',
        'Masked autoencoder',
        ['JEPA', 'DINO'],
        'A masked autoencoder hides patches and then paints the missing pixels, so it is generative. A JEPA and DINO never redraw anything, they only compare vectors. That is the main difference between the families.',
      ),
    ],
    [
      'Why does it not cheat?',
      `If both encoders always output zero, the loss is perfect and the model is useless. I-JEPA avoids this with an asymmetric design: no gradient flows into the target encoder, and its weights are a slow <b>moving average</b> of the context encoder.
= θ_target ← m·θ_target + (1 − m)·θ_context
> m = 0.99, target 2.0, context 3.0
> new target = 1.98 + 0.03 = 2.01`,
      checkQuestion(
        'm = 0.9, target 1.0, context 2.0. What is the new target?',
        '1.1',
        ['1.9', '1.5'],
        'Keep 0.9 of the old target and take 0.1 of the context: 0.9·1 + 0.1·2 = 0.9 + 0.2 = 1.1. The target should move only slowly. The answer 1.9 swaps the two shares, and 1.5 is the plain average.',
      ),
    ],
    [
      'From images to the world',
      `- <b>I-JEPA</b> (2023): hidden blocks of an image.
- <b>V-JEPA</b> (2024): hidden regions of a video, so the model must learn about movement.
- <b>V-JEPA 2</b> (2025): trained on more than a million hours of video, then given robot actions, so that it can plan.
With an action as extra input, a JEPA becomes a <b>world model</b>. LeCun's 2022 position paper proposes this as a path to machines that reason and plan. Whether it is the best path is an open research question.`,
      checkQuestion(
        'How does a JEPA become a world model?',
        'Add the action as an extra input',
        ['Add more pixels', 'Remove the encoder'],
        'To plan, you must know what each action leads to. With the action as an input, the JEPA predicts the next state for every action you consider, and you can compare them. More pixels would not tell the model what you intend to do.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'What does the predictor of a JEPA output?',
        'The representation of the hidden part',
        ['The pixels of the hidden part', 'The label of the image', 'The next word'],
        'The predictor guesses the vector that the target encoder makes from the hidden part. The loss then measures how far these two vectors are apart. Nothing is painted, and there is no label or next word in this task.',
      ),
    () => {
      const guess = [randInt(-3, 3), randInt(-3, 3)];
      const target = [guess[0] + randNonZero(-2, 2), guess[1] + randInt(-2, 2)];
      const gaps = guess.map((v, i) => v - target[i]);
      const loss = gaps[0] ** 2 + gaps[1] ** 2;
      return numberProblem(
        `The predictor says ẑ = ${vectorText(guess)}, the target encoder says z = ${vectorText(target)}. What is ‖ẑ − z‖²?`,
        loss,
        `Subtract place by place: ẑ − z = ${vectorText(gaps)}. Square both numbers and add them: ${gaps[0] ** 2} + ${gaps[1] ** 2} = ${loss}. The small 2 behind the bars means the squared length, so do not take a root at the end.`,
        [Math.abs(gaps[0]) + Math.abs(gaps[1]), Math.sqrt(loss), loss + 2],
      );
    },
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const m = pick([0.9, 0.99]);
      const target = randInt(1, 5);
      const context = target + pick([-2, -1, 1, 2]);
      const next = m * target + (1 - m) * context;
      return numberProblem(
        `Moving average with m = ${m}: the target weight is ${target}, the context weight is ${fmt(context)}. What is the new target weight?`,
        next,
        `The target keeps ${m} of its old weight and takes only ${fmt(1 - m)} of the context: ${m}·${target} + ${fmt(1 - m)}·${br(context)} = ${fmt(next)}. So it moves slowly and stays stable. With the shares swapped it would jump almost to the context weight.`,
        [m * context + (1 - m) * target, (target + context) / 2, context],
      );
    },
    () => {
      const high = pick([40, 60, 80, 200]);
      return numberProblem(
        `A hidden pixel is 0 or ${high}, each with probability ½. A model with squared error gives its best guess. What does it say?`,
        high / 2,
        `The squared error is smallest at the mean: (0 + ${high})/2 = ${high / 2}. The model is then always wrong by ${high / 2}, but saying 0 or ${high} would cost more on average. No real image has this value here, which is why the result looks like blur.`,
        [0, high, high / 4],
      );
    },
  ],
});
