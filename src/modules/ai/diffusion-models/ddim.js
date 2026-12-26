defineLesson({
  id: 'ddim',
  label: 'Samplers',
  title: 'From 1,000 steps to 20',
  icon: '<path d="M4 8h6v5h6v5h6v5h6v5h8"/><path d="M4 8 36 28" stroke-dasharray="3 3"/>',
  idea: 'The noise prediction gives a guess of the clean image at every moment. <b>DDPM</b> adds fresh noise in each step. <b>DDIM</b> does not, so it can take large steps and is repeatable.',
  medical:
    'Making an MRI scan sharper has to be quick in the clinic. Fast samplers turn minutes into seconds.',
  formula: 'x̂₀ = (xₜ − √(1 − ᾱₜ)·ε̂)/√ᾱₜ     xₛ = √ᾱₛ·x̂₀ + √(1 − ᾱₛ)·ε̂',
  code: `def ddim_step(x, eps, a_t, a_s):       # a = alpha bar
    x0 = (x - (1 - a_t)**.5 * eps) / a_t**.5
    return a_s**.5 * x0 + (1 - a_s)**.5 * eps`,
  reading: ['Denoising Diffusion Implicit Models (paper)', 'https://arxiv.org/abs/2010.02502'],
  exercise: 'Run DDIM on 1D data with 5, 20 and 100 steps and compare the histograms.',
  quiz: {
    question: 'You use the same start noise twice with DDIM. What do you get?',
    options: ['The same image', 'Two different images', 'Pure noise'],
    why: 'Nothing random happens on the way.',
  },
  sections: [
    [
      'Noise schedules',
      `βₜ is the small amount of noise added at step t. With αₜ = 1 − βₜ:
= ᾱₜ = α₁·α₂·...·αₜ
> β = 0.1 for 3 steps: ᾱ₃ = 0.9³ = 0.729
A linear schedule destroys small images too quickly. The cosine schedule loses information more evenly.`,
      checkQuestion('α₁ = 0.9 and α₂ = 0.8. What is ᾱ₂?', '0.72', ['0.85', '1.7'], 'Multiply: 0.9·0.8.'),
      graphFigure({
        label: 'Cosine schedule: share of the signal over time',
        x: [0, 1],
        y: [0, 1],
        curves: [[(t) => Math.cos((t * Math.PI) / 2) ** 2]],
      }),
    ],
    [
      'Guess the clean image',
      `From xₜ = √ᾱₜ·x₀ + √(1 − ᾱₜ)·ε follows
= x̂₀ = ( xₜ − √(1 − ᾱₜ)·ε̂ ) / √ᾱₜ
> xₜ = 2, ᾱ = 0.64, ε̂ = 1
> x̂₀ = (2 − 0.6)/0.8 = 1.75
Early in sampling this guess is a blur, later it becomes sharp.`,
      checkQuestion('xₜ = 1, ᾱₜ = 0.64, ε̂ = 0. What is x̂₀?', '1.25', ['0.8', '1'], '1/0.8.'),
    ],
    [
      'DDPM: with fresh noise',
      `Each step moves to the average the model expects and adds a bit of new noise. The variance of that noise is known from the schedule. It corrects small errors on the way, but needs many small steps: often 1,000 network calls per image.`,
      checkQuestion(
        'Why is DDPM sampling slow?',
        'Every step needs a run of the network',
        ['The images are large', 'The noise is slow to draw'],
        '1,000 steps are 1,000 calls.',
      ),
    ],
    [
      'DDIM: straight on',
      `Guess x̂₀, then jump to any earlier time s with the same noise direction:
= xₛ = √ᾱₛ·x̂₀ + √(1 − ᾱₛ)·ε̂
> x̂₀ = 1.75, ε̂ = 1, ᾱₛ = 0.81: 0.9·1.75 + 0.44 = 2.01
You may skip times: 1000 → 950 → 900... The same trained network is used, no new training.`,
      checkQuestion(
        'Do you need to retrain the network for DDIM?',
        'No',
        ['Yes, with more steps', 'Yes, without noise'],
        'Only the way of sampling changes.',
      ),
    ],
    [
      'The path as an equation',
      `With tiny steps, DDIM solves a differential equation, the probability flow ODE. So better solvers help: DPM-Solver and Heun need about 10 to 25 calls. And because the path can be run backwards, a real image can be turned into its noise, edited and brought back.`,
      checkQuestion(
        'What does running the ODE backwards on a real image give?',
        'The noise that belongs to it',
        ['Its label', 'A sharper image'],
        'This is called inversion, and it is used for editing.',
      ),
    ],
    [
      'Even fewer steps',
      `- Distillation: a student learns to do two teacher steps in one, again and again.
- Consistency models: jump from any point of a path straight to its end.
- Fewer steps usually cost some quality or variety.
Always state the number of network calls when you compare speed.`,
      checkQuestion(
        'What does the student learn in progressive distillation?',
        'To do two steps of the teacher in one',
        ['To add noise faster', 'To label images'],
        'Repeat: 1,000, 500, 250 ...',
      ),
    ],
  ],
  problems: [
    () => {
      const a = pick([0.9, 0.8, 0.95]),
        n = randInt(2, 4);
      return numberProblem(
        `α = ${a} at every step. What is ᾱ after ${n} steps?`,
        a ** n,
        `${a} to the power ${n}.`,
        [a * n > 1 ? 1 - a : a * n, 1 - (1 - a) * n, a],
        3,
      );
    },
    () => {
      const [s, r] = pick([
          [0.8, 0.6],
          [0.6, 0.8],
        ]),
        x = randInt(1, 4),
        e = pick([-1, 0, 1, 0.5]);
      return numberProblem(
        `xₜ = ${x}, √ᾱ = ${s}, √(1 − ᾱ) = ${r}, ε̂ = ${fmt(e)}. What is x̂₀?`,
        (x - r * e) / s,
        `(${x} − ${r}·${fmt(e)})/${s}.`,
        [x - r * e === (x - r * e) / s ? x + 1 : x - r * e, s * x + r * e, (x + r * e) / s],
      );
    },
    () => {
      const x = randInt(1, 4),
        e = pick([-1, 1, 0.5]);
      return numberProblem(
        `x̂₀ = ${x}, ε̂ = ${fmt(e)}. Go to ᾱₛ = 0.64 with DDIM. What is xₛ?`,
        0.8 * x + 0.6 * e,
        `0.8·${x} + 0.6·${fmt(e)}.`,
        [0.64 * x + 0.36 * e, x + e, 0.6 * x + 0.8 * e],
      );
    },
    () => {
      const n = pick([20, 25, 50]),
        t = pick([10, 20, 40]);
      return numberProblem(
        `One network call takes ${t} ms. How long do ${n} steps with guidance (two calls per step) take, in seconds?`,
        (2 * n * t) / 1000,
        `2·${n}·${t} ms.`,
        [(n * t) / 1000, n * t],
      );
    },
  ],
});
