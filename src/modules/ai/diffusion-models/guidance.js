defineLesson({
  id: 'guidance',
  label: 'Guidance',
  title: 'Listen to the prompt',
  icon: '<path d="M5 8h22v14H15l-6 6v-6H5Z"/><path d="M10 13h12M10 17h7"/><path d="M31 12c3 4 3 8 0 12M35 9c5 6 5 12 0 18"/>',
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
      checkQuestion(
        'What does a conditional model get as extra input?',
        'The prompt',
        ['The answer', 'The loss'],
        'For example "chest X-ray with pneumonia".',
      ),
    ],
    [
      'Two predictions',
      `During training, hide the prompt for about 10% of the images. One network then learns both jobs. During sampling, ask it twice:
- <b>free</b>: the noise without a prompt
- <b>text</b>: the noise with the prompt
The difference (text − free) is the direction that the prompt asks for.`,
      checkQuestion(
        'Why hide the prompt for 10% of the training images?',
        'The network also learns to work without it',
        ['To save time', 'To hide patient names'],
        'Then one network gives both predictions.',
      ),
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
      checkQuestion('free = 1, text = 2, w = 3. What is ε̂?', '4', ['6', '2'], '1 + 3·(2 − 1).'),
    ],
    [
      'The Bayes view',
      `Bayes' rule splits the conditional score into two parts:
= ∇ log p(x | prompt) = ∇ log p(x) + ∇ log p(prompt | x)
Guidance multiplies the last part by w. An invisible classifier becomes louder: "make it even more obviously pneumonia".`,
      checkQuestion(
        'In the Bayes view, what does w make louder?',
        'An invisible classifier',
        ['The noise', 'The decoder'],
        'It multiplies ∇ log p(prompt | x).',
      ),
    ],
    [
      'Fidelity against variety',
      `Imagine three kinds of pneumonia, and one that looks almost like a healthy lung. The classifier is unsure about this one, so a large w pushes it away.
- Low w: varied, but some images miss the prompt
- High w: every image fits, but they look alike, often with colours that are too strong
There is no best w. It depends on what the images are for.`,
      checkQuestion(
        'You need varied training images. Which w do you try?',
        'A low one',
        ['A very high one', 'A negative one'],
        'High guidance makes images look alike.',
      ),
    ],
    [
      'Other ways to steer',
      `- <b>Negative prompt</b>: replace "free" by the prediction for what you do not want.
- <b>ControlNet</b>: add an outline or a mask as extra input, for example the shape of an organ.
- <b>Fine-tuning</b> (such as LoRA): teach the model a new style or modality with few images.
Guidance doubles the number of network calls, unless the model is distilled.`,
      checkQuestion(
        'Which tool adds an outline as extra input?',
        'ControlNet',
        ['Negative prompt', 'DDIM'],
        'For example the shape of an organ.',
      ),
    ],
  ],
  problems: [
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
});
