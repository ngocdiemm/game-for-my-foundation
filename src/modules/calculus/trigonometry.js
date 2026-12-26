defineLesson({
  id: 'trigonometry',
  label: 'Sine, cosine',
  title: 'Circles and waves',
  icon: '<path d="M3 18c5-16 11-16 17 0s12 16 17 0"/>',
  idea: 'Walk around a circle of radius 1: <b>cos</b> is your x position, <b>sin</b> your height. Unrolled over time this is a wave with amplitude, frequency and phase.',
  medical:
    'Heartbeats, breathing and body temperature over the day are described as sums of waves. An ECG monitor filters them by frequency.',
  formula: 'sin²θ + cos²θ = 1     y = A·sin(ωt + φ)',
  code: `import numpy as np
t = np.linspace(0, 1, 500)
heart = np.sin(2 * np.pi * 1.2 * t)     # 1.2 Hz = 72 per minute
print(np.sin(np.pi / 2), np.cos(np.pi))`,
  reading: READ_MIT_CALCULUS,
  exercise: 'Draw sin x, sin 2x and 2·sin x from 0 to 2π by hand.',
  quiz: {
    question: 'What is the period of sin(2πft)?',
    options: ['1/f', 'f', '2π'],
    why: 'After the time 1/f the inside has grown by 2π, one full turn.',
  },
  sections: [
    [
      'Radians',
      `Measure an angle by the length of the arc on a circle of radius 1. A full turn is 2π ≈ 6.28.
= 360° = 2π     180° = π     90° = π/2
> 60° = 60·π/180 = π/3 ≈ 1.05
In calculus angles are always in radians, otherwise the derivative rules are wrong.`,
      checkQuestion('How many radians are 45°?', 'π/4', ['π/2', '45'], '45/180 = 1/4 of π.'),
    ],
    [
      'Sine and cosine',
      `Stand on the unit circle at the angle θ. Your position is (cos θ, sin θ).
> θ = 0: position (1, 0), so cos 0 = 1 and sin 0 = 0
> θ = π/2: position (0, 1), so cos = 0 and sin = 1
Pythagoras gives sin²θ + cos²θ = 1. The tangent is sin θ / cos θ, the slope of the line.`,
      checkQuestion('What is cos π?', '−1', ['1', '0'], 'Half a turn ends at (−1, 0).'),
    ],
    [
      'Waves',
      `= y = A·sin(ωt + φ)
- A: amplitude, the height
- ω: angular frequency, ω = 2πf
- φ: phase, the shift in time
> A pulse of 72 per minute has f = 1.2 Hz and the period 1/1.2 ≈ 0.83 s`,
      checkQuestion(
        'y = 3·sin(t). What is the largest value of y?',
        '3',
        ['1', '6'],
        'Sine lies between −1 and 1, times 3.',
      ),
      graphFigure({
        label: 'sin t and 2 sin t',
        x: [0, 6.3],
        y: [-2.2, 2.2],
        curves: [[Math.sin, 'var(--blue)'], [(t) => 2 * Math.sin(t)]],
      }),
    ],
    [
      'Derivatives of waves',
      `Where the sine crosses zero it is steepest. Where it peaks it is flat. That is exactly the cosine.
= ( sin x )′ = cos x     ( cos x )′ = −sin x
= ( sin(ωx) )′ = ω·cos(ωx)
After four derivatives you are back at the start.`,
      checkQuestion('What is the slope of sin x at x = 0?', '1', ['0', '−1'], 'cos 0 = 1.'),
    ],
    [
      'Every signal is a sum of waves',
      `Fourier's idea: a signal can be written as a sum of sines and cosines of many frequencies. Then you can remove one part, such as the 50 Hz hum of the power line in an ECG. An MRI scanner measures these frequencies directly, and a computer turns them back into an image.
Transformers use sine waves of different frequencies to mark the position of each word.`,
      checkQuestion(
        'An ECG has a hum at 50 Hz. How can you remove it?',
        'Delete that frequency in the Fourier picture',
        ['Average all values', 'Take the derivative'],
        'In the frequency picture the hum is one narrow peak.',
      ),
    ],
  ],
  problems: [
    () => {
      const d = pick([30, 60, 120, 150, 270]);
      const m = { 30: 'π/6', 60: 'π/3', 120: '2π/3', 150: '5π/6', 270: '3π/2' };
      return textProblem(
        `How many radians are ${d}°?`,
        m[d],
        Object.values(m).filter((v) => v !== m[d]),
        `${d}/180 of π is ${m[d]}.`,
      );
    },
    () => {
      const [f, a, w] = pick([
        ['sin(π/2)', '1', ['0', '−1', '0.5']],
        ['cos 0', '1', ['0', '−1', '0.5']],
        ['sin π', '0', ['1', '−1', '0.5']],
        ['cos(π/2)', '0', ['1', '−1', '0.5']],
        ['sin(3π/2)', '−1', ['0', '1', '0.5']],
      ]);
      return textProblem(
        `What is ${f}?`,
        a,
        w,
        'Find the point on the unit circle: x is the cosine, y the sine.',
      );
    },
    () => {
      const b = pick([60, 75, 90, 120]);
      return numberProblem(
        `The heart beats ${b} times per minute. How long is one period in seconds?`,
        60 / b,
        `60/${b} = ${fmt(60 / b)} s.`,
        [b / 60, b],
      );
    },
    () => {
      const w = randInt(2, 6);
      return textProblem(
        `What is the derivative of sin(${w}x)?`,
        `${w}·cos(${w}x)`,
        [`cos(${w}x)`, `−${w}·cos(${w}x)`, `${w}·sin(${w}x)`],
        `Outside: cosine. Inside derivative: ${w}.`,
      );
    },
  ],
});
