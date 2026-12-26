defineLesson({
  id: 'gram-schmidt',
  label: 'Gram-Schmidt',
  title: 'Make everything perpendicular',
  icon: '<path d="M8 30V8M8 30h24M8 24h6v6"/><path d="M8 30 28 12" stroke-dasharray="3 3"/>',
  idea: '<b>Gram-Schmidt</b> turns any basis into an orthonormal one: subtract from each vector what the earlier ones already cover, then scale to length 1. In matrix form this is <b>A = Q·R</b>.',
  medical:
    'In EEG analysis, a known eye-movement signal is removed from the other channels by subtracting its projection.',
  formula: 'w = v − (v · q)·q     A = Q·R',
  code: `import numpy as np
A = np.array([[3., 1.], [4., 7.]])
Q, R = np.linalg.qr(A)
print(np.round(Q.T @ Q, 6))    # the identity`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise: 'Run Gram-Schmidt on (1, 1, 0) and (1, 0, 1).',
  quiz: {
    question: 'During Gram-Schmidt one vector becomes exactly zero. What does that tell you?',
    options: ['It was a mix of the earlier ones', 'The method failed', 'It was already orthogonal'],
    why: 'Nothing new was left after subtracting the known directions.',
  },
  sections: [
    [
      'Why orthonormal?',
      `With an orthonormal basis every coordinate is a dot product, lengths follow Pythagoras, and rounding errors stay small. So we want to turn a given basis into such a one without changing its span.`,
      checkQuestion(
        'What does "orthonormal" ask for?',
        'Right angles and length 1',
        ['Only right angles', 'Only length 1'],
        '"Ortho" is the angle, "normal" the length.',
      ),
    ],
    [
      'Step 1: normalise the first',
      `Divide the first vector by its length.
> a = (3, 4), length 5
> q₁ = (0.6, 0.8)`,
      checkQuestion(
        'What is the unit vector in the direction of (0, −7)?',
        '(0, −1)',
        ['(0, 7)', '(0, 1)'],
        'Divide by the length 7. The direction stays.',
      ),
    ],
    [
      'Step 2: remove the shadow',
      `Subtract from the second vector its projection onto q₁. What is left stands at a right angle.
> b = (1, 7), q₁ = (0.6, 0.8)
> b · q₁ = 0.6 + 5.6 = 6.2
> w = (1, 7) − 6.2·(0.6, 0.8) = (−2.72, 2.04)
> Check: w · q₁ = −1.632 + 1.632 = 0 ✓
Then scale w to length 1.`,
      checkQuestion(
        'b = (5, 2), q = (1, 0). What is left after removing the shadow?',
        '(0, 2)',
        ['(5, 0)', '(4, 2)'],
        'b · q = 5, so subtract (5, 0).',
      ),
      planeFigure({
        label: 'Removing the shadow of b on q',
        range: 3,
        arrows: [
          [4, 1.8, 'b'],
          [4, 0, 'shadow', 'var(--blue-mid)'],
          [4, 1.8, '', 'var(--blue)', 4, 0],
        ],
      }),
    ],
    [
      'Go on',
      `For the third vector subtract the shadows on q₁ and on q₂. Every new vector loses all parts that earlier ones cover.
= w₃ = v₃ − (v₃ · q₁)·q₁ − (v₃ · q₂)·q₂`,
      checkQuestion(
        'How many shadows do you subtract from the 5th vector?',
        '4',
        ['5', '1'],
        'One for each earlier direction.',
      ),
    ],
    [
      'The QR factorisation',
      `Collect the q vectors in Q and the dot products in an upper triangular R:
= A = Q·R
Least squares becomes easy, because QᵀQ = I:
= R·x = Qᵀ·b
Software uses this instead of the normal equations, since it loses fewer digits.`,
      checkQuestion(
        'Why is R·x = Qᵀ·b quick to solve?',
        'R is triangular',
        ['R is the identity', 'Q is sparse'],
        'Solve from the last line upwards.',
      ),
    ],
  ],
  problems: [
    () => {
      const t = pick([
        [3, 4, 5],
        [6, 8, 10],
        [4, 3, 5],
        [8, 6, 10],
      ]);
      return textProblem(
        `What is the unit vector in the direction of (${t[0]}, ${t[1]})?`,
        `(${t[0] / t[2]}, ${t[1] / t[2]})`,
        [`(${t[1] / t[2]}, ${t[0] / t[2]})`, `(${t[0] / 2}, ${t[1] / 2})`, '(1, 1)'],
        `The length is ${t[2]}. Divide both numbers by it.`,
      );
    },
    () => {
      const a = randNonZero(-5, 5),
        b = randNonZero(-5, 5),
        c = randNonZero(-5, 5);
      return textProblem(
        `Remove from ${vectorText([a, b, c])} its shadow on q = (0, 1, 0). What is left?`,
        vectorText([a, 0, c]),
        [vectorText([0, b, 0]), vectorText([a, b, 0]), vectorText([a, b - 1, c])],
        `The dot product with q is ${fmt(b)}. Subtract ${vectorText([0, b, 0])}.`,
      );
    },
    () => {
      const x = randInt(1, 5) * 5,
        y = randInt(1, 5) * 5;
      return numberProblem(
        `q = (0.8, 0.6), b = (${x}, ${y}). What is the length of the shadow of b on q?`,
        0.8 * x + 0.6 * y,
        `b · q = 0.8·${x} + 0.6·${y} = ${fmt(0.8 * x + 0.6 * y)}.`,
        [0.6 * x + 0.8 * y, x + y],
      );
    },
    () => {
      const n = randInt(3, 7);
      return numberProblem(
        `Gram-Schmidt on ${n} vectors: how many shadows do you subtract in total?`,
        (n * (n - 1)) / 2,
        `0 + 1 + ... + ${n - 1} = ${(n * (n - 1)) / 2}.`,
        [n, n * n, n - 1],
      );
    },
  ],
});
