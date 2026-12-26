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
    why: 'Strong guidance keeps the most typical pneumonia images and pushes the unusual ones away. The classifier then never sees unusual cases in training and may miss them in real patients. The scans still look like pneumonia, even very clearly. So check the variety and test on real patients.',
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
        'The prompt is your wish in words, for example "chest X-ray with pneumonia". The network reads it together with the noisy image and the time, so its noise prediction can follow the wish. The loss is used only in training, it is never an input.',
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
        'Guidance compares two predictions, one with the prompt and one without. If the prompt is sometimes missing in training, one network learns both jobs. Otherwise you would need a second network. Training does not become faster by this.',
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
      checkQuestion(
        'free = 1, text = 2, w = 3. What is ε̂?',
        '4',
        ['6', '2'],
        'First the difference: text − free = 2 − 1 = 1. Multiply it by w: 3·1 = 3. Add it to the free prediction: 1 + 3 = 4. The answer 6 multiplies the text prediction by 3, and 2 is the result without extra guidance.',
      ),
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
        'The part ∇ log p(prompt | x) asks how well an image fits the prompt. That is the job of a classifier, but nobody trains one here, so it is invisible. A larger w lets this part count more.',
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
        'A low w also lets through unusual but possible images, and a classifier needs to see those. A very high w keeps only the most typical ones, so they look alike. A negative w would even push the images away from the prompt.',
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
        'ControlNet takes an extra picture, such as the outline of an organ, and the new image follows its shape. A negative prompt only says what you do not want. DDIM is a way to sample in fewer steps.',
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
        {
          0: 'Put w = 0 into the formula: free + 0·(text − free) = free. Only the prediction without the prompt is left, so your text has no effect on the image.',
          1: 'Put w = 1 into the formula: free + 1·(text − free) = text. The free part cancels, and what is left is the prediction with the prompt. That is the plain conditional model, without any extra push.',
          10: 'With w = 10 the step is ten times the difference between text and free, far beyond the plain text prediction. The images follow the prompt very closely, but unusual ones disappear, so they look alike.',
        }[w],
      );
    },
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const free = randInt(-4, 4) / 10;
      const text = free + randNonZero(-4, 4) / 10;
      const w = randInt(2, 6);
      const guided = free + w * (text - free);
      return numberProblem(
        `free = ${fmt(free)}, text = ${fmt(text)}, w = ${w}. What is the guided prediction?`,
        guided,
        `First the difference: text − free = ${fmt(text)} − ${br(free)} = ${fmt(text - free)}. Multiply it by w: ${w}·${br(text - free)} = ${fmt(w * (text - free))}. Then add it to the free prediction: ${fmt(free)} + ${fmt(w * (text - free))} = ${fmt(guided)}. The start is always free, not text.`,
        [w * (text - free), w * text, text + w * (text - free)],
      );
    },
    () => {
      const steps = pick([20, 30, 50]);
      return numberProblem(
        `You sample with ${steps} steps and classifier-free guidance. How many network predictions does one image need?`,
        2 * steps,
        `Guidance needs the difference between the prediction with the prompt and the one without it. So the network runs twice in every step: 2·${steps} = ${2 * steps}. Counting one run per step would give only ${steps}.`,
        [steps, steps + 1, steps ** 2],
      );
    },
    () =>
      textProblem(
        'Why is the prompt hidden for some training images?',
        'So that the same network also learns to predict without a prompt',
        ['To save memory', 'To make training faster', 'To protect patient names'],
        'During sampling, guidance compares the prediction with the prompt to the one without it. Hiding the prompt at random, for about 10% of the images, teaches both to the same network. It is not done for speed, memory or privacy.',
      ),
  ],
});
