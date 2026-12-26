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
    why: 'A wave repeats when the inside has grown by 2π, one full turn. 2πft grows by 2π when t grows by 1/f. Example: with 2 turns per second, one turn takes 1/2 second. So f tells how often, and 1/f tells how long.',
  },
  sections: [
    [
      'Radians',
      `Measure an angle by the length of the arc on a circle of radius 1. A full turn is 2π ≈ 6.28.
= 360° = 2π     180° = π     90° = π/2
> 60° = 60·π/180 = π/3 ≈ 1.05
In calculus angles are always in radians, otherwise the derivative rules are wrong.`,
      checkQuestion(
        'How many radians are 45°?',
        'π/4',
        ['π/2', '45'],
        '180° is the same as π. And 45° is a quarter of 180°, because 45/180 = 1/4. So it is π/4 ≈ 0.79. The value π/2 belongs to 90°, and 45 is still the number in degrees.',
      ),
    ],
    [
      'Sine and cosine',
      `Stand on the unit circle at the angle θ. Your position is (cos θ, sin θ).
> θ = 0: position (1, 0), so cos 0 = 1 and sin 0 = 0
> θ = π/2: position (0, 1), so cos = 0 and sin = 1
Pythagoras gives sin²θ + cos²θ = 1. The tangent is sin θ / cos θ, the slope of the line.`,
      checkQuestion(
        'What is cos π?',
        '−1',
        ['1', '0'],
        'π is half a turn on the unit circle. You start at (1, 0) and end on the opposite side, at (−1, 0). The cosine is the first number, so −1. The 0 is the second number, which is sin π.',
      ),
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
        'The sine never goes above 1 or below −1. The factor 3 stretches the wave, so its top is 3·1 = 3. The 6 is the whole distance from the lowest value −3 to the highest value 3.',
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
      checkQuestion(
        'What is the slope of sin x at x = 0?',
        '1',
        ['0', '−1'],
        'The derivative of sin x is cos x. At x = 0 that is cos 0 = 1, so the wave rises with slope 1 there. The 0 is the height sin 0, not the slope.',
      ),
    ],
    [
      'Every signal is a sum of waves',
      `Fourier's idea: a signal can be written as a sum of sines and cosines of many frequencies. Then you can remove one part, such as the 50 Hz hum of the power line in an ECG. An MRI scanner measures these frequencies directly, and a computer turns them back into an image.
Transformers use sine waves of different frequencies to mark the position of each word.`,
      checkQuestion(
        'An ECG has a hum at 50 Hz. How can you remove it?',
        'Delete that frequency in the Fourier picture',
        ['Average all values', 'Take the derivative'],
        'A Fourier picture shows how strong each frequency is. The hum is one narrow peak at 50 Hz, so you can remove it and turn the rest back into a curve. Averaging all values would leave a single number and destroy the ECG.',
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
        `180° is the same as π, so divide the angle by 180 and multiply by π: ${d}/180·π = ${m[d]}. ${d > 180 ? 'It is more than half a turn, so the result is above π.' : d > 90 ? 'The angle lies between a quarter and half a turn, so the result lies between π/2 and π.' : 'It is less than a quarter turn, so the result is below π/2.'}`,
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
      const where = {
        'sin(π/2)': 'π/2 is a quarter turn, so you stand at the top, at (0, 1).',
        'cos 0': 'At the angle 0 you are still at the start, at (1, 0).',
        'sin π': 'π is half a turn, so you stand on the left, at (−1, 0).',
        'cos(π/2)': 'π/2 is a quarter turn, so you stand at the top, at (0, 1).',
        'sin(3π/2)': '3π/2 is three quarters of a turn, so you stand at the bottom, at (0, −1).',
      };
      return textProblem(
        `What is ${f}?`,
        a,
        w,
        `Walk along the unit circle. ${where[f]} The cosine is the first number of this point and the sine is the second, so the answer is ${a}.`,
      );
    },
    () => {
      const b = pick([60, 75, 90, 120]);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `The heart beats ${b} times per minute. How long is one period in seconds?`,
        60 / b,
        `One minute has 60 seconds, and ${b} beats share them: 60/${b} ${eq(60 / b)} s for each beat. The other way round, ${b}/60 is the number of beats per second. That is the frequency, not the period.`,
        [b / 60, b],
      );
    },
    () => {
      const w = randInt(2, 6);
      return textProblem(
        `What is the derivative of sin(${w}x)?`,
        `${w}·cos(${w}x)`,
        [`cos(${w}x)`, `−${w}·cos(${w}x)`, `${w}·sin(${w}x)`],
        `The outside sine becomes a cosine, and the inside ${w}x stays as it is. Then multiply by the derivative of the inside, ${w}. The wave runs ${w} times as fast as sin x, so it is also ${w} times as steep.`,
      );
    },
  ],
});
