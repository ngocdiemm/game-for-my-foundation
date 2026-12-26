defineLesson({
  id: 'guidance',
  label: 'Guidance',
  title: 'Listen to the prompt',
  icon: '<path d="M5 8h22v14H15l-6 6v-6H5Z"/><path d="M10 13h12M10 17h7"/><path d="M31 12c3 4 3 8 0 12M35 9c5 6 5 12 0 18"/>',
  goal: 'Set the guidance scale for 3 customers. No failed checks earns full stars.',
  idea: 'With <b>classifier-free guidance</b> the network predicts the noise twice, once with the prompt and once without. The sampler then steps further in the direction of the difference. Scale 0 ignores the prompt, 1 is the plain conditional model, and larger values push for obvious examples. The price is <b>variety</b>: images that match the prompt but look unusual disappear first. This level samples from the idealised target p(x) · p(prompt | x)^w. Real guided samplers only approximate it.',
  medical:
    'Strong guidance makes textbook-like synthetic scans and drops atypical cases. A classifier trained on them can then miss exactly the rare presentations that doctors find hard, too.',
  formula: 'ε̂ = ε(x, ∅) + w · ( ε(x, prompt) − ε(x, ∅) )\ntarget  ∝  p(x) · p(prompt | x)^w',
  code: `# one guided prediction; the prompt is dropped for ~10% of training images
eps_free = model(xt, t, prompt=None)
eps_text = model(xt, t, prompt=prompt)
eps = eps_free + w * (eps_text - eps_free)`,
  reading: ['Ho and Salimans (2022), Classifier-Free Diffusion Guidance', 'https://arxiv.org/abs/2207.12598'],
  exercise:
    'Generate 50 images for one prompt with an open diffusion model at w = 1, 4 and 12. Describe what gets better and what gets lost. Fix the random seeds so that the comparison is fair.',
  quiz: {
    question:
      'You make synthetic "pneumonia" scans with a very high guidance scale to train a classifier. What is the main risk?',
    options: [
      'Atypical pneumonia is missing, so the classifier fails on it',
      'The scans no longer look like pneumonia',
      'Sampling needs a different network',
    ],
    why: 'High guidance keeps the most typical examples. Check the variety, and always test on real patients.',
  },
  sections: [
    [
      'Asking for something',
      `An unconditional model paints anything it has seen. Usually you want something specific: "chest X-ray with pneumonia". So the network gets the prompt as an extra input:
= ε̂ = net(xₜ, t, prompt)
In practice such a model often follows the prompt only loosely.`,
    ],
    [
      'Two predictions',
      `During training, hide the prompt for about 10% of the images. One network then learns both jobs. During sampling, ask it twice:
- <b>free</b>: the noise without a prompt
- <b>text</b>: the noise with the prompt
The difference (text − free) is the direction that the prompt asks for.`,
    ],
    [
      'Step further',
      `= ε̂ = free + w·(text − free)
> free = 0.2, text = 0.5, w = 4
> ε̂ = 0.2 + 4·0.3 = 1.4
- w = 0: the prompt is ignored
- w = 1: the plain conditional model
- w > 1: more than the model really believes
Papers and tools do not agree on the notation. Some write (1 + w) instead of w, so check before you compare numbers.`,
    ],
    [
      'The Bayes view',
      `Bayes' rule splits the conditional score into two parts:
= ∇ log p(x | prompt) = ∇ log p(x) + ∇ log p(prompt | x)
Guidance multiplies the last part by w. An invisible classifier becomes louder: "make it even more obviously pneumonia".`,
    ],
    [
      'Fidelity against variety',
      `Imagine three kinds of pneumonia, and one that looks almost like a healthy lung. The classifier is unsure about this one, so a large w pushes it away.
- Low w: varied, but some images miss the prompt
- High w: every image fits, but they look alike, often with colours that are too strong
There is no best w. It depends on what the images are for.`,
    ],
    [
      'Other ways to steer',
      `- <b>Negative prompt</b>: replace "free" by the prediction for what you do not want.
- <b>ControlNet</b>: add an outline or a mask as extra input, for example the shape of an organ.
- <b>Fine-tuning</b> (such as LoRA): teach the model a new style or modality with few images.
Guidance doubles the number of network calls, unless the model is distilled.`,
    ],
  ],
  problems: [
    () => {
      const free = randInt(-4, 4) / 10;
      const text = free + randNonZero(-4, 4) / 10;
      const w = randInt(2, 6);
      const guided = free + w * (text - free);
      return numberProblem(
        `free = ${fmt(free)}, text = ${fmt(text)}, w = ${w}. What is the guided prediction?`,
        guided,
        `${fmt(free)} + ${w}·(${fmt(text - free)}) = ${fmt(guided)}.`,
        [w * (text - free), w * text, text + w * (text - free)],
      );
    },
    () => {
      const [w, effect] = pick([
        [0, 'The prompt is ignored'],
        [1, 'You get the plain conditional model'],
        [10, 'Images fit the prompt very closely, with little variety'],
      ]);
      return textProblem(
        `With ε̂ = free + w·(text − free), what happens at w = ${w}?`,
        effect,
        [
          'The prompt is ignored',
          'You get the plain conditional model',
          'Images fit the prompt very closely, with little variety',
        ],
        'Put w into the formula: 0 leaves "free", 1 leaves "text", large values go far beyond "text".',
      );
    },
    () => {
      const steps = pick([20, 30, 50]);
      return numberProblem(
        `You sample with ${steps} steps and classifier-free guidance. How many network predictions does one image need?`,
        2 * steps,
        `Each step needs one prediction with and one without the prompt: 2·${steps} = ${2 * steps}.`,
        [steps, steps + 1, steps ** 2],
      );
    },
    () =>
      textProblem(
        'Why is the prompt hidden for some training images?',
        'So that the same network also learns to predict without a prompt',
        ['To save memory', 'To make training faster', 'To protect patient names'],
        'Guidance needs both predictions. Hiding the prompt at random gives both with one network.',
      ),
  ],

  run(c) {
    const SAMPLES = 260;
    const GRID = 80;
    /* [x, y, width] of each kind of scan; the last pneumonia kind looks almost healthy */
    const PNEUMONIA = [
      [-1.6, 0.1, 0.38],
      [-0.6, 1.4, 0.38],
      [0.5, -0.2, 0.4],
    ];
    const HEALTHY = [
      [1.5, 0.6, 0.6],
      [0.9, -1.2, 0.6],
    ];
    const TASKS = [
      {
        text: 'A teacher: "I need clear textbook examples. At least 94% must obviously show pneumonia."',
        isDone: ({ match }) => match >= 0.94,
        hint: 'Too many images look healthy or unclear. Turn the prompt up.',
      },
      {
        text: 'A researcher: "I train a classifier. Keep at least 85% of the unusual kind, with a match of at least 80%."',
        isDone: ({ match, rare }) => match >= 0.8 && rare >= 0.85,
        hint: 'Look at the lower pink island, the unusual kind. High guidance removes it, low guidance lets healthy scans in. Find the middle.',
      },
      {
        text: 'A statistician: "Show me what the model paints when it ignores the prompt completely."',
        isDone: ({ w }) => w === 0,
        hint: 'Which value of w removes the prompt from the formula?',
      },
    ];

    const bump = (x, y, [cx, cy, width]) =>
      Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * width ** 2)) / width ** 2;
    const density = (kinds, x, y) => kinds.reduce((sum, kind) => sum + bump(x, y, kind), 0) / kinds.length;
    const looksRare = (x, y) => {
      const [first, second, rare] = PNEUMONIA.map((kind) => bump(x, y, kind));
      return rare > first && rare > second;
    };

    const cells = [];
    for (let i = 0; i < GRID; i++) {
      for (let j = 0; j < GRID; j++) {
        const x = -3 + (6 * i) / (GRID - 1);
        const y = -3 + (6 * j) / (GRID - 1);
        const ill = density(PNEUMONIA, x, y);
        const healthy = density(HEALTHY, x, y);
        const posterior = ill / (ill + healthy + 1e-300);
        cells.push({ x, y, all: ill + healthy, posterior, isRare: posterior > 0.5 && looksRare(x, y) });
      }
    }

    /** Exact shares under p(x) · p(prompt | x)^w, plus random samples from it. */
    const generate = (w) => {
      const weights = cells.map((cell) => cell.all * cell.posterior ** w);
      const total = weights.reduce((a, b) => a + b, 0);
      const shareOf = (test) => weights.reduce((sum, v, i) => sum + (test(cells[i]) ? v : 0), 0) / total;
      const targets = Array.from({ length: SAMPLES }, () => random() * total).sort((a, b) => a - b);
      const points = [];
      let sum = 0;
      cells.forEach((cell, i) => {
        sum += weights[i];
        while (points.length < SAMPLES && targets[points.length] <= sum) {
          points.push({ ...cell, x: cell.x + randFloat(-0.04, 0.04), y: cell.y + randFloat(-0.04, 0.04) });
        }
      });
      return {
        w,
        points,
        match: shareOf((cell) => cell.posterior > 0.8),
        rareShare: shareOf((cell) => cell.isRare),
      };
    };
    const plainRareShare = generate(1).rareShare;

    let task = 0;
    let misses = 0;
    let isLocked = false;
    let result;
    const taskText = c.stage.appendChild(createEl('p', 'qt'));
    const plot = createPlot(c, 'Looks like pneumonia  ←   →  looks healthy', 'Image style');
    c.stage.append(
      createEl(
        'p',
        'cap',
        'Each mark is one generated scan. Pink heart: clearly pneumonia. Blue dot: unclear or healthy. Pink areas: the three real kinds of pneumonia. Blue areas: healthy scans.',
      ),
    );
    const showTask = c.stat('Customer');
    const showMatch = c.stat('Matches the prompt');
    const showRare = c.stat('Unusual kind kept');
    const toX = (v) => plotX((v + 3) / 6);
    const toY = (v) => plotY((v + 3) / 6);

    const island =
      (color) =>
      ([x, y, width]) =>
        `<ellipse cx="${toX(x)}" cy="${toY(y)}" rx="${width * 110}" ry="${width * 98}" fill="${color}" opacity=".75"/>`;
    const backdrop =
      PNEUMONIA.map(island('var(--pink-soft)')).join('') + HEALTHY.map(island('var(--blue-soft)')).join('');

    const update = (w) => {
      result = generate(w);
      result.rare = Math.min(1, result.rareShare / plainRareShare);
      const marks = result.points.map((p) => marker(p.posterior > 0.8, toX(p.x), toY(p.y), 4.5, '#fff', 0.8));
      plot.draw(`<svg ${PLOT_CLIP}>${backdrop}${marks.join('')}</svg>`);
      taskText.textContent = TASKS[task].text;
      showTask(`${task + 1}/${TASKS.length}`);
      showMatch(percent(result.match));
      showRare(percent(result.rare));
    };

    c.slider('Guidance scale w', 0, 10, 0.5, 1, update, (value) => formatNumber(value));
    c.btn(
      'Deliver',
      () => {
        if (isLocked) return;
        if (!TASKS[task].isDone(result)) {
          misses++;
          return c.no(TASKS[task].hint, 'think');
        }
        if (task === TASKS.length - 1) {
          return c.win(
            misses ? 1 : 2,
            'Same model, three customers, three scales. Report the scale whenever you publish generated images.',
          );
        }
        isLocked = true;
        playSound('good');
        c.say('Exactly what was needed. Here comes the next customer.');
        c.after(1400, () => {
          task++;
          isLocked = false;
          update(result.w);
          c.say('A new wish. Does the old scale still fit?', 'think');
        });
      },
      true,
    );
    c.say(
      'The prompt is "pneumonia". Move w and watch two things: do the scans fit, and do all three kinds survive?',
    );
    update(1);
  },
});
