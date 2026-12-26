defineLesson({
  id: 'jepa',
  label: 'JEPA',
  title: 'Predict the meaning',
  icon: '<rect x="4" y="8" width="13" height="20" rx="3"/><rect x="23" y="8" width="13" height="20" rx="3" stroke-dasharray="4 4"/><path d="M8 14h5M8 19h5M17 18h6"/>',
  goal: 'A part of each picture is hidden. Choose the 3 details that an encoder should keep because the rest of the picture lets you predict them. 3 pictures. At most 1 failed check earns full stars.',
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
    why: 'The JEPA loss compares representations, and the encoder can drop what cannot be predicted. A plain JEPA does not produce images at all.',
  },
  sections: [
    [
      'Learning without labels',
      `Labels are expensive, images are not. <b>Self-supervised learning</b> makes a task out of the data itself: hide a part and predict it from the rest. Language models do this with words. For images and video the question is <b>what</b> to predict.`,
    ],
    [
      'The trouble with pixels',
      `Hide a part of a forest photo. You know that there will be trees. You cannot know where each leaf is. A model that is trained on pixel error answers with the average, which is a blur, and wastes its capacity on details that cannot be known.
> A hidden pixel is 0 or 100, each with probability ½
> The best guess is 50, and it is wrong by 50 every time`,
    ],
    [
      'Predict in representation space',
      `A <b>JEPA</b> has three parts:
- The <b>context encoder</b> turns the visible part x into vectors.
- The <b>target encoder</b> turns the hidden part y into vectors z.
- The <b>predictor</b> guesses z from the context and the position of the hidden part.
= loss = ‖ ẑ − z ‖²
Nothing is ever redrawn. If a detail cannot be predicted, the target encoder can learn to leave it out.`,
    ],
    [
      'Three families',
      `- <b>Generative</b> (masked autoencoder, diffusion): predict the pixels.
- <b>Joint embedding</b> (such as SimCLR, DINO): two views of one image should get similar vectors.
- <b>Joint-embedding predictive</b> (JEPA): predict the vector of one part from another part.
JEPAs do not need hand-made image changes, such as random colours, which may not suit medical images.`,
    ],
    [
      'Why does it not cheat?',
      `If both encoders always output zero, the loss is perfect and the model is useless. I-JEPA avoids this with an asymmetric design: no gradient flows into the target encoder, and its weights are a slow <b>moving average</b> of the context encoder.
= θ_target ← m·θ_target + (1 − m)·θ_context
> m = 0.99, target 2.0, context 3.0
> new target = 1.98 + 0.03 = 2.01`,
    ],
    [
      'From images to the world',
      `- <b>I-JEPA</b> (2023): hidden blocks of an image.
- <b>V-JEPA</b> (2024): hidden regions of a video, so the model must learn about movement.
- <b>V-JEPA 2</b> (2025): trained on more than a million hours of video, then given robot actions, so that it can plan.
With an action as extra input, a JEPA becomes a <b>world model</b>. LeCun's 2022 position paper proposes this as a path to machines that reason and plan. Whether it is the best path is an open research question.`,
    ],
  ],
  problems: [
    () => {
      const m = pick([0.9, 0.99]);
      const target = randInt(1, 5);
      const context = target + pick([-2, -1, 1, 2]);
      const next = m * target + (1 - m) * context;
      return numberProblem(
        `Moving average with m = ${m}: the target weight is ${target}, the context weight is ${context}. What is the new target weight?`,
        next,
        `${m}·${target} + ${fmt(1 - m)}·${context} = ${fmt(next)}.`,
        [m * context + (1 - m) * target, (target + context) / 2, context],
      );
    },
    () => {
      const guess = [randInt(-3, 3), randInt(-3, 3)];
      const target = [guess[0] + randNonZero(-2, 2), guess[1] + randInt(-2, 2)];
      const gaps = guess.map((v, i) => v - target[i]);
      const loss = gaps[0] ** 2 + gaps[1] ** 2;
      return numberProblem(
        `The predictor says ẑ = ${vectorText(guess)}, the target encoder says z = ${vectorText(target)}. What is ‖ẑ − z‖²?`,
        loss,
        `The difference is ${vectorText(gaps)}. ${gaps[0] ** 2} + ${gaps[1] ** 2} = ${loss}.`,
        [Math.abs(gaps[0]) + Math.abs(gaps[1]), Math.sqrt(loss), loss + 2],
      );
    },
    () => {
      const high = pick([40, 60, 80, 200]);
      return numberProblem(
        `A hidden pixel is 0 or ${high}, each with probability ½. A model with squared error gives its best guess. What does it say?`,
        high / 2,
        `The mean minimises the squared error: (0 + ${high})/2 = ${high / 2}. This value never occurs in a real image, which is why it looks like blur.`,
        [0, high, high / 4],
      );
    },
    () =>
      textProblem(
        'What does the predictor of a JEPA output?',
        'The representation of the hidden part',
        ['The pixels of the hidden part', 'The label of the image', 'The next word'],
        'The loss compares two vectors in representation space.',
      ),
  ],

  run(c) {
    const DETAILS_TO_KEEP = 3;
    const hiddenBox = (x, y, width, height) =>
      `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="16" fill="#fff" stroke="var(--pink)" stroke-width="4" stroke-dasharray="10 8"/><text x="${x + width / 2}" y="${y + height / 2 + 12}" text-anchor="middle" style="font-size:38px;fill:var(--pink)">?</text>`;

    const village = `<rect width="400" height="220" rx="16" fill="var(--blue-soft)"/><path d="M0 176q200-40 400 0v44H0Z" fill="var(--pink-soft)"/>
      ${place(blossomTree(), 20, 64, 86, 122)}${place(mushroomHouse(0), 130, 24, 164, 176)}${place(cloud(), 300, 16, 90, 45)}${place(flower(), 326, 140, 44, 66)}${hiddenBox(200, 92, 104, 104)}`;
    const ribs = [0, 1, 2, 3]
      .map(
        (i) =>
          `<path d="M190 ${56 + i * 32}Q120 ${40 + i * 32} 98 ${84 + i * 30}M210 ${56 + i * 32}Q280 ${40 + i * 32} 302 ${84 + i * 30}"/>`,
      )
      .join('');
    const xray = `<rect width="400" height="220" rx="16" fill="var(--ink)"/><path d="M188 34C120 20 92 110 96 192q50 12 92-16ZM212 34c68-14 96 76 92 158q-50 12-92-16Z" fill="#7f9cc4"/><path d="M200 20v180" stroke="#fff" stroke-width="12" opacity=".8"/><g fill="none" stroke="#fff" stroke-width="5" opacity=".6">${ribs}</g>${hiddenBox(218, 62, 92, 92)}`;
    const ball = (x, opacity) =>
      `<g opacity="${opacity}">${dot(x, 150, 24, 'var(--pink-mid)', '#fff', 4)}<path d="M${x - 14} 142q14-14 28 0" stroke="#fff" stroke-width="4" fill="none"/></g>`;
    const video = `<rect width="400" height="220" rx="16" fill="var(--blue-pale)"/><path d="M0 174h400v46H0Z" fill="var(--blue-soft)"/>${ball(60, 0.4)}${ball(140, 0.7)}${ball(220, 1)}${place(blossomTree('#cbe5fb', '#a9d3f6'), 0, 20, 80, 113)}${hiddenBox(268, 92, 112, 100)}`;

    const ROUNDS = [
      {
        picture: village,
        title: 'A photo of the village. What about the hidden part should the representation keep?',
        keep: ['The wall of the house continues', 'The cap ends above it', 'There is ground at the bottom'],
        drop: [
          'The position of every blade of grass',
          'The grain of the camera sensor',
          'Which way an ant is walking',
        ],
        lesson:
          'The house explains the wall, the cap and the ground. Nothing in the picture explains the ant.',
      },
      {
        picture: xray,
        title: 'A chest X-ray. The other side of the body is visible.',
        keep: [
          'The ribs continue in an arc',
          'Lung tissue fills most of the area',
          'The chest is roughly symmetric',
        ],
        drop: ['The exact noise value of each pixel', 'A scratch on the detector', 'The random film grain'],
        lesson:
          'Anatomy is predictable, detector noise is not. One warning: a tiny nodule is hard to predict as well, so test whether the features still contain it.',
      },
      {
        picture: video,
        title: 'Three frames of a video on top of each other. What about the next frame should it keep?',
        keep: [
          'The ball moves on to the right',
          'The ball keeps its size and colour',
          'The floor stays where it is',
        ],
        drop: [
          'The flicker of the lamp in each pixel',
          'The flutter of one single leaf',
          'The compression noise of the file',
        ],
        lesson: 'Movement and objects can be predicted. That is what a video JEPA should learn.',
      },
    ];

    let index = 0;
    let misses = 0;
    let isLocked = false;
    let chosen;
    const box = c.stage.appendChild(createEl('div'));
    const showRound = c.stat('Picture');
    const showChosen = c.stat('Details kept');
    const showSurprise = c.stat('Noise kept at last check');

    const updateStats = () => {
      showRound(`${index + 1}/${ROUNDS.length}`);
      showChosen(`${chosen.size}/${DETAILS_TO_KEEP}`);
    };

    const startRound = () => {
      const round = ROUNDS[index];
      chosen = new Set();
      isLocked = false;
      box.innerHTML = `<p class="qt">${round.title}</p><svg viewBox="0 0 400 220" aria-hidden="true">${round.picture}</svg><div class="details-grid"></div>`;
      const list = box.querySelector('.details-grid');
      for (const detail of shuffle([...round.keep, ...round.drop])) {
        const button = createEl('button', '', detail);
        button.setAttribute('aria-pressed', false);
        button.onclick = () => {
          if (isLocked) return;
          button.classList.remove('miss');
          if (chosen.has(detail)) chosen.delete(detail);
          else if (chosen.size < DETAILS_TO_KEEP) chosen.add(detail);
          else return c.say('The representation is small. Drop one detail before you add another.', 'think');
          button.setAttribute('aria-pressed', chosen.has(detail));
          playSound('tap');
          updateStats();
        };
        list.append(button);
      }
      showSurprise('?');
      updateStats();
    };

    const check = () => {
      if (isLocked) return;
      const round = ROUNDS[index];
      if (chosen.size < DETAILS_TO_KEEP) return c.say(`Keep ${DETAILS_TO_KEEP} details.`, 'think');
      const noise = round.drop.filter((detail) => chosen.has(detail));
      showSurprise(noise.length);
      if (noise.length) {
        misses++;
        for (const button of box.querySelectorAll('.details-grid button')) {
          button.classList.toggle('miss', noise.includes(button.textContent));
        }
        return c.no(
          'The predictor can never guess the marked details from the visible part, so its error stays high. What does the context really tell you?',
          'think',
        );
      }
      if (index === ROUNDS.length - 1) {
        return c.win(
          misses <= 1 ? 2 : 1,
          'You kept what can be predicted and let the noise go. That is the idea behind JEPA.',
          1200,
        );
      }
      isLocked = true;
      playSound('good');
      c.say(round.lesson);
      c.after(3200, () => {
        index++;
        startRound();
        c.say('The next picture. Ask for each detail: does the visible part tell me this?', 'think');
      });
    };

    c.btn('Check', check, true);
    c.say(
      'You are the encoder. A pixel model would have to predict everything in the hidden box. You may choose what is worth keeping.',
    );
    startRound();
  },
});
