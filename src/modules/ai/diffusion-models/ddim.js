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
    why: 'DDIM adds no fresh noise on the way. Every step is a fixed calculation, so the same start always leads to the same end. In DDPM each step draws new random noise, and that would make the two images different.',
  },
  sections: [
    [
      'Noise schedules',
      `βₜ is the small amount of noise added at step t. With αₜ = 1 − βₜ:
= ᾱₜ = α₁·α₂·...·αₜ
> β = 0.1 for 3 steps: ᾱ₃ = 0.9³ = 0.729
A linear schedule destroys small images too quickly. The cosine schedule loses information more evenly.`,
      checkQuestion(
        'α₁ = 0.9 and α₂ = 0.8. What is ᾱ₂?',
        '0.72',
        ['0.85', '1.7'],
        'ᾱ₂ is the product of all α values so far, because each step keeps only a part of what was left. So 0.9·0.8 = 0.72. Adding them (1.7) or averaging them (0.85) would ignore that the losses build on each other.',
      ),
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
      checkQuestion(
        'xₜ = 1, ᾱₜ = 0.64, ε̂ = 0. What is x̂₀?',
        '1.25',
        ['0.8', '1'],
        'First take away the predicted noise. It is 0 here, so 1 − 0 = 1 stays. Then divide by √0.64 = 0.8 to undo the shrinking: 1/0.8 = 1.25. The answer 0.8 multiplies instead of dividing.',
      ),
    ],
    [
      'DDPM: with fresh noise',
      `Each step moves to the average the model expects and adds a bit of new noise. The variance of that noise is known from the schedule. It corrects small errors on the way, but needs many small steps: often 1,000 network calls per image.`,
      checkQuestion(
        'Why is DDPM sampling slow?',
        'Every step needs a run of the network',
        ['The images are large', 'The noise is slow to draw'],
        'Each step starts from the result of the step before, so the steps cannot run at the same time. The network must run once per step: 1,000 steps are 1,000 runs. Drawing the noise takes almost no time compared with that.',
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
        'The network has learned to predict the noise at every time t. DDIM uses exactly these predictions and only combines them in another way, with larger jumps and without fresh noise. So the weights stay the same.',
      ),
    ],
    [
      'The path as an equation',
      `With tiny steps, DDIM solves a differential equation, the probability flow ODE. So better solvers help: DPM-Solver and Heun need about 10 to 25 calls. And because the path can be run backwards, a real image can be turned into its noise, edited and brought back.`,
      checkQuestion(
        'What does running the ODE backwards on a real image give?',
        'The noise that belongs to it',
        ['Its label', 'A sharper image'],
        'Forwards, the path leads from noise to an image. It has no random steps, so you can also follow it in the other direction, from a real image to its noise. This is called inversion. Then you can change something and go forwards again.',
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
        'The student learns to reach in one step the point that the teacher reaches in two. Then the student becomes the next teacher, and the trick is repeated: 1,000 steps, 500, 250 and so on. Every round halves the number of steps.',
      ),
    ],
  ],
  problems: [
    () => {
      const eq = (v, digits = 2) => `${Math.abs(v - v.toFixed(digits)) < 1e-9 ? '=' : '≈'} ${fmt(v, digits)}`;

      const a = pick([0.9, 0.8, 0.95]),
        n = randInt(2, 4);
      return numberProblem(
        `α = ${a} at every step. What is ᾱ after ${n} steps?`,
        a ** n,
        `Each step keeps only the share ${a} of what is left, so multiply ${n} times: ${Array(n).fill(a).join('·')} ${eq(a ** n, 3)}. The losses build on each other, so ${a}·${n} or subtracting the same amount each time would not be right.`,
        [a * n > 1 ? 1 - a : a * n, 1 - (1 - a) * n, a],
        3,
      );
    },
    () => {
      const eq = (v, digits = 2) => `${Math.abs(v - v.toFixed(digits)) < 1e-9 ? '=' : '≈'} ${fmt(v, digits)}`;

      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const [s, r] = pick([
          [0.8, 0.6],
          [0.6, 0.8],
        ]),
        x = randInt(1, 4),
        e = pick([-1, 0, 1, 0.5]);
      return numberProblem(
        `xₜ = ${x}, √ᾱ = ${s}, √(1 − ᾱ) = ${r}, ε̂ = ${fmt(e)}. What is x̂₀?`,
        (x - r * e) / s,
        `First take away the noise part: ${x} − ${r}·${br(e)} = ${fmt(x - r * e)}. Then undo the shrinking of the image by dividing by √ᾱ: ${fmt(x - r * e)}/${s} ${eq((x - r * e) / s)}. Stopping after the subtraction is a typical mistake.`,
        [x - r * e === (x - r * e) / s ? x + 1 : x - r * e, s * x + r * e, (x + r * e) / s],
      );
    },
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const x = randInt(1, 4),
        e = pick([-1, 1, 0.5]);
      return numberProblem(
        `x̂₀ = ${x}, ε̂ = ${fmt(e)}. Go to ᾱₛ = 0.64 with DDIM. What is xₛ?`,
        0.8 * x + 0.6 * e,
        `DDIM mixes the clean guess and the noise again, with square roots as weights: √0.64 = 0.8 and √(1 − 0.64) = 0.6. So 0.8·${x} + 0.6·${br(e)} = ${fmt(0.8 * x + 0.6 * e)}. Using 0.64 and 0.36 directly would forget the roots.`,
        [0.64 * x + 0.36 * e, x + e, 0.6 * x + 0.8 * e],
      );
    },
    () => {
      const n = pick([20, 25, 50]),
        t = pick([10, 20, 40]);
      return numberProblem(
        `One network call takes ${t} ms. How long do ${n} steps with guidance (two calls per step) take, in seconds?`,
        (2 * n * t) / 1000,
        `With guidance the network runs twice in every step: 2·${n} = ${2 * n} calls. Each takes ${t} ms: ${2 * n}·${t} = ${2 * n * t} ms. Divide by 1,000 to get seconds: ${fmt((2 * n * t) / 1000)}. One call per step would give only half of this.`,
        [(n * t) / 1000, n * t],
      );
    },
  ],
});
