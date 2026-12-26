defineLesson({
  id: 'video-jepa',
  label: 'V-JEPA',
  title: 'Learn physics by watching',
  icon: '<path d="M5 8h22v20H5ZM27 15l8-5v16l-8-5Z"/><path d="M9 12h6v6H9Z" fill="currentColor" stroke="none"/>',
  idea: '<b>V-JEPA</b> hides large parts of a video and predicts their vectors. It learns motion and object permanence without labels. With actions added, <b>V-JEPA 2-AC</b> becomes a world model for robots.',
  medical:
    'Ultrasound of a beating heart is video. Self-supervised video models can learn normal motion from many unlabelled recordings.',
  formula: 'loss = ‖ predictor(enc(visible), positions) − sg(enc_target(video)) ‖₁',
  code: `# idea of one training step
z = predictor(encoder(video, keep=visible), hidden_positions)
with torch.no_grad():
    target = ema_encoder(video)[hidden_positions]
loss = (z - target).abs().mean()`,
  reading: ['V-JEPA 2: Self-Supervised Video Models (paper)', 'https://arxiv.org/abs/2506.09985'],
  exercise: 'Read the V-JEPA 2 paper and list three things the authors name as limits.',
  quiz: {
    question:
      'A model watches a ball roll behind a box and is surprised when it does not come out. What has it learned?',
    options: ['Objects continue to exist when hidden', 'The colour of the box', 'The names of objects'],
    why: 'The model expected the ball to come out again, so it must have kept the ball in mind while it was hidden. This is object permanence, one of the first things that babies learn about the world. Colours or names would not explain the surprise.',
  },
  sections: [
    [
      'Video as tokens',
      `Cut the video into small tubes, for example 2 frames × 16 × 16 pixels. Each tube is a token.
> 16 frames of 224 × 224: 8·14·14 = 1,568 tokens
A vision transformer reads them. Positions have three numbers: time, height, width.`,
      checkQuestion(
        '8 frames, tubes of 2 frames, 10 × 10 patches per frame. How many tokens?',
        '400',
        ['800', '100'],
        'Each tube covers 2 frames, so 8 frames give 8/2 = 4 steps in time. Each of them has 10·10 = 100 patches, and 4·100 = 400. The answer 800 counts every frame alone, and 100 counts only one step in time.',
      ),
    ],
    [
      'Hide a lot',
      `Neighbouring frames are almost equal. If you hide one small block in one frame, the model copies it from the next frame and learns nothing. So the same region is hidden in all frames, and about 90% of the video in total.`,
      checkQuestion(
        'Why hide the same region in all frames?',
        'So that it cannot be copied from the next frame',
        ['To save disk space', 'To make it blurry'],
        'Neighbouring frames look almost the same. If a region is hidden in only one frame, the model can copy it from the next one without understanding anything. If it is hidden in all frames, the model must work out what happens there.',
      ),
    ],
    [
      'Predict vectors',
      `The context encoder sees only the visible tokens. The predictor gets the positions of the hidden ones and guesses their vectors. The targets come from a slow copy of the encoder that sees the whole video. No gradient flows into the targets, and nothing is redrawn.
Leaves in the wind need not be predicted, the path of the ball must be.`,
      checkQuestion(
        'Which part sees the whole video?',
        'The target encoder',
        ['The context encoder', 'The predictor'],
        'The target encoder sees everything, so it can make good vectors for the hidden places. These are the right answers for the task. The context encoder and the predictor must not see the hidden parts, or they could simply look up the answer.',
      ),
      flowFigure({
        label: 'One V-JEPA training step',
        steps: [
          'visible tubes',
          'context encoder',
          'predictor + hidden positions',
          'guessed vectors',
          'compare with target encoder',
        ],
      }),
    ],
    [
      'What does it know?',
      `Freeze the encoder and train a small head on labelled videos: it is strong at telling actions apart, such as "put something behind something".
Surprise test: show a possible and an impossible video. If the prediction error is larger for the impossible one, the model has some intuition of physics.`,
      checkQuestion(
        'How do you measure the surprise of the model?',
        'By its prediction error',
        ['By asking it in words', 'By the length of the video'],
        'The model predicts what it expects to see. If the real video is far from this, the error is large: it did not expect that. The model has no words, so you cannot ask it, and the length of the video says nothing about surprise.',
      ),
    ],
    [
      'Add actions',
      `V-JEPA 2-AC keeps the encoder frozen and trains a new predictor on robot data:
= ẑₜ₊₁ = predictor(zₜ, aₜ, robot stateₜ)
Less than 62 hours of robot video were enough. Then the robot plans: imagine many action sequences, compare the end with the vector of a goal photo, carry out the first action, look again.`,
      checkQuestion(
        'Which part is new in V-JEPA 2-AC?',
        'A predictor that uses actions',
        ['The video encoder', 'A text decoder'],
        'The encoder already understands video and stays frozen. What it does not know is how an action of the robot changes the scene. So a new predictor is trained that also gets the action and the robot state. No text is produced.',
      ),
    ],
    [
      'Open questions',
      `- Long horizons: errors add up, and tasks have many stages.
- Uncertainty: several futures are possible, and one vector shows one.
- Goals: a photo of the goal is often not available.
- Other senses: touch and sound.
- Does it beat generative world models that draw the future? Both sides have good arguments.
These gaps are possible PhD topics.`,
      checkQuestion(
        'What is hard about long tasks?',
        'Prediction errors add up',
        ['Videos have no sound', 'There are too few pixels'],
        'Each prediction starts from the one before, so a small mistake is passed on and grows from step to step. After many steps the imagined state can be far from the real one. That is why robots look again after each action.',
      ),
    ],
  ],
  problems: [
    () => {
      const f = pick([8, 16, 32]),
        t = 2,
        p = pick([10, 14, 16]);
      return numberProblem(
        `${f} frames, tubes of ${t} frames, ${p} × ${p} patches. How many tokens?`,
        (f / t) * p * p,
        `Each tube covers 2 frames, so there are ${f}/2 = ${f / t} steps in time. Each has ${p}·${p} = ${p * p} patches. Together ${f / t}·${p * p} = ${(f / t) * p * p} tokens. Counting every frame alone would give twice as many.`,
        [f * p * p, p * p, (f / t) * p],
      );
    },
    () => {
      const n = pick([400, 800, 1000, 1600]),
        h = pick([75, 80, 90]);
      return numberProblem(
        `${n} tokens, ${h}% are hidden. How many does the context encoder see?`,
        (n * (100 - h)) / 100,
        `If ${h}% are hidden, 100 − ${h} = ${100 - h}% stay visible. That is ${n}·${100 - h}/100 = ${(n * (100 - h)) / 100} tokens for the context encoder. The other ${(n * h) / 100} are the ones whose vectors the predictor must guess.`,
        [(n * h) / 100, n],
      );
    },
    () => {
      const m = pick([0.9, 0.99]),
        t = randInt(1, 5),
        c = t + randInt(1, 4);
      return numberProblem(
        `Slow copy with m = ${m}: target weight ${t}, encoder weight ${c}. New target weight?`,
        m * t + (1 - m) * c,
        `The slow copy keeps ${m} of its old weight and takes only ${fmt(1 - m)} of the encoder: ${m}·${t} + ${fmt(1 - m)}·${c} = ${fmt(m * t)} + ${fmt((1 - m) * c)} = ${fmt(m * t + (1 - m) * c, 3)}. It moves only a little, so the targets stay stable. The plain average would move it much too fast.`,
        [c, (t + c) / 2, (1 - m) * t + m * c],
        3,
      );
    },
    () => {
      const a = randInt(2, 9) / 10,
        b = a + randInt(2, 6) / 10;
      return textProblem(
        `Prediction error ${fmt(a)} for video A and ${fmt(b)} for video B. Which one surprises the model?`,
        'Video B',
        ['Video A', 'Neither can be compared'],
        `A model is surprised when the real video is far from its prediction, and the prediction error measures exactly this. ${fmt(b)} is larger than ${fmt(a)}, so video B fits its expectation less well. Both errors come from the same model, so they can be compared.`,
      );
    },
  ],
});
