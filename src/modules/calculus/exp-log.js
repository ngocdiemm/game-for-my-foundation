defineLesson({
  id: 'exp-log',
  label: 'Exp, log',
  title: 'Growth and decay',
  icon: '<path d="M6 4v25h28M8 27c14 0 20-6 22-22"/>',
  goal: 'Match a growth curve, a drug curve and a sigmoid. At most 1 wrong check earns full stars.',
  idea: '<b>Exponentials</b> multiply in every step, <b>logarithms</b> turn multiplication into addition, and the <b>sigmoid</b> turns any number into a probability. Together they appear in almost every loss function.',
  medical:
    'Many drugs leave the body at a rate proportional to their level, which gives C(t) = C₀·e⁻ᵏᵗ and a constant half-life.',
  formula: 't½ = ln 2 / k     σ(x) = 1/(1 + e⁻ˣ)',
  code: `import numpy as np
C0, k = 80, 0.3
t = np.linspace(0, 12, 100)
C = C0 * np.exp(-k * t)
half_life = np.log(2) / k      # np.log is the natural log`,
  reading: READ_MIT_CALCULUS,
  exercise:
    'Multiply 1,000 probabilities of 0.5 in Python, then 2,000. What happens? Do the same with a sum of logs.',
  quiz: {
    question: 'Why do we add log-probabilities instead of multiplying probabilities?',
    options: [
      'The product of many small numbers becomes 0 on a computer',
      'Logs make the model more accurate',
      'Probabilities cannot be multiplied',
    ],
    why: 'This is called underflow. ln is increasing, so the best parameters stay the same.',
  },
  sections: [
    [
      'Growing by multiplication',
      `A line adds the same amount in every step. An <b>exponential</b> multiplies by the same factor in every step. A cell culture that doubles every hour has 1, 2, 4, 8, 16... cells.
= N(t) = N₀ · 2ᵗ
N₀ is the amount at the start, because 2⁰ = 1.`,
    ],
    [
      'The number e',
      `e ≈ 2.718 is the base that makes calculus simple: the slope of eˣ at any point equals its own height. Every exponential can be written with e.
= y = C · e^(k·x)
- k > 0: growth. k < 0: decay.
- C is the value at x = 0.
- eᵃ · eᵇ = eᵃ⁺ᵇ and e⁰ = 1
- eˣ is always positive, even for very negative x`,
    ],
    [
      'The logarithm asks the question backwards',
      `ln(x) answers: "e to which power gives x?" It undoes the exponential.
= ln(eˣ) = x     e^(ln x) = x
> ln(1) = 0 because e⁰ = 1
> ln(e) = 1 because e¹ = e
> ln(0) does not exist: no power of e gives 0
In machine learning and in most code, "log" means the natural logarithm ln.`,
    ],
    [
      'Three rules of logarithms',
      `= ln(a·b) = ln a + ln b
= ln(a/b) = ln a − ln b
= ln(aⁿ) = n · ln a
Logs turn multiplication into addition. A model multiplies thousands of small probabilities, and the product would become 0 on a computer. Adding their logs is safe. This is why loss functions contain logs.`,
    ],
    [
      'Half-life, worked out',
      `A drug decays as C(t) = C₀·e^(−k·t). When is half of it left?
> We need e^(−k·t) = 1/2
> Take ln on both sides: −k·t = ln(1/2) = −ln 2
> So t = ln 2 / k ≈ 0.693 / k
> For k = 0.1 per hour, the half-life is about 6.9 hours`,
    ],
    [
      'The sigmoid',
      `= σ(x) = 1 / (1 + e⁻ˣ)
It squeezes any number into the range from 0 to 1, so we can read the output as a probability. σ(0) = 0.5, large x gives almost 1, very negative x gives almost 0. Its inverse is the <b>logit</b>: ln(p / (1 − p)), the log of the odds.`,
    ],
  ],
  problems: [
    () => {
      const a = randInt(2, 6),
        b = randInt(2, 5);
      return textProblem(
        `Simplify e<sup>${a}</sup> · e<sup>${b}</sup>`,
        `e<sup>${a + b}</sup>`,
        [`e<sup>${a * b}</sup>`, `2e<sup>${a + b}</sup>`, `e<sup>${Math.abs(a - b)}</sup>`],
        `Same base: add the powers. ${a} + ${b} = ${a + b}.`,
      );
    },
    () => {
      const n = randInt(2, 9);
      return textProblem(
        `What is ln(e<sup>${n}</sup>)?`,
        n,
        [`e<sup>${n}</sup>`, 1, `${n}e`],
        `ln undoes e to the power, so only the exponent ${n} is left.`,
      );
    },
    () => {
      const a = randInt(2, 9),
        b = randInt(2, 9);
      return textProblem(
        `ln ${a} + ln ${b} = ?`,
        `ln ${a * b}`,
        [`ln ${a + b}`, `ln ${a} · ln ${b}`, `ln(${a}/${b})`],
        `Adding logs means multiplying inside: ${a}·${b} = ${a * b}.`,
      );
    },
    () => {
      const h = pick([2, 3, 4, 6]),
        n = randInt(2, 4),
        c = pick([80, 160, 320, 400]);
      return numberProblem(
        `A drug has a half-life of ${h} hours. You start with ${c} mg. How much is left after ${h * n} hours?`,
        c / 2 ** n,
        `${h * n} hours are ${n} half-lives. ${c} divided by 2 exactly ${n} times gives ${fmt(c / 2 ** n)} mg.`,
        [c / n, c / (2 * n), c / 2 ** (n + 1)],
        2,
        ' mg',
      );
    },
    () => {
      const k = pick([0.05, 0.1, 0.2, 0.35]);
      return numberProblem(
        `C(t) = 100·e<sup>−${k}t</sup>. What is the half-life? (ln 2 ≈ 0.693)`,
        0.693 / k,
        `t = ln 2 / k = 0.693 / ${k} = ${fmt(0.693 / k, 1)}.`,
        [0.693 * k, 1 / k, 2 / k],
        1,
      );
    },
  ],
  run: matchCurveLevel([
    {
      t: 'Bacteria: N(t) = N₀ · e^(k·t)',
      s: (p) => `N = ${fmt(p[0])}·e^(${fmt(p[1])}t)`,
      f: (x, p) => p[0] * Math.exp(p[1] * x),
      ps: [
        ['Start N₀', 1, 20, 1, 1],
        ['Growth rate k', 0, 0.8, 0.05, 0],
      ],
      x: [0, 6],
      y: [0, 100],
      xl: 'Hours',
      yl: 'Cells (thousand)',
      tg: () => [randInt(4, 9), pick([0.3, 0.35, 0.4])],
      h: 'The start value is the height at time 0. Then bend the curve with k.',
    },
    {
      t: 'A drug after injection: C(t) = C₀ · e^(−k·t)',
      s: (p) => `C = ${fmt(p[0])}·e^(−${fmt(p[1])}t), half-life ${p[1] ? fmt(0.693 / p[1], 1) + ' h' : '∞'}`,
      f: (x, p) => p[0] * Math.exp(-p[1] * x),
      ps: [
        ['Start C₀', 10, 100, 5, 40],
        ['Decay rate k', 0, 1, 0.05, 0],
      ],
      x: [0, 12],
      y: [0, 110],
      xl: 'Hours',
      yl: 'Level (mg/L)',
      tg: () => [pick([60, 75, 90]), pick([0.15, 0.25, 0.4])],
      h: 'Set the height at time 0 first. Then look when the target has lost half of it.',
    },
    {
      t: 'A risk curve: p(x) = σ(w·x + b)',
      s: (p) => `p = σ(${fmt(p[0])}x + ${fmt(p[1])})`,
      f: (x, p) => sigmoid(p[0] * x + p[1]),
      ps: [
        ['Steepness w', -3, 3, 0.5, 0.5],
        ['Shift b', -6, 6, 1, 0],
      ],
      x: [-6, 6],
      y: [0, 1],
      xl: 'Biomarker',
      yl: 'Probability',
      tg: () => [pick([-1.5, 1, 2]), randNonZero(-3, 3)],
      h: 'The curve crosses 0.5 where w·x + b = 0. A negative w makes it fall.',
    },
  ]),
});
