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
    why: 'In each step you subtract everything that the earlier directions already cover. If nothing is left, the vector brought no new direction and was a mix of the earlier ones. An orthogonal vector is the opposite case: nothing is subtracted, and all of it remains.',
  },
  sections: [
    [
      'Why orthonormal?',
      `With an orthonormal basis every coordinate is a dot product, lengths follow Pythagoras, and rounding errors stay small. So we want to turn a given basis into such a one without changing its span.`,
      checkQuestion(
        'What does "orthonormal" ask for?',
        'Right angles and length 1',
        ['Only right angles', 'Only length 1'],
        'The word has two parts. "Ortho" stands for right angles between the vectors, and "normal" for length 1. You need both: then each coordinate is a plain dot product, without dividing by any length.',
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
        'The length of (0, −7) is 7, so divide both numbers by 7. That gives (0, −1). A length is never negative, so the minus sign stays and the arrow still points down. The vector (0, 1) would point up.',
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
        'The dot product b · q = 5·1 + 2·0 = 5 is the length of the shadow. The shadow itself is 5·(1, 0) = (5, 0). Subtract it: (5, 2) − (5, 0) = (0, 2), which stands at a right angle to q.',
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
        'The 5th vector comes after 4 others, and each of them has given one direction q. You remove one shadow per direction, so 4. Its own direction is not ready yet, because it is what remains at the end.',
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
        'R has zeros below its diagonal, so the last line has only one unknown. Solve it, put the value into the line above, and go on up to the top. No elimination is needed. R is usually not the identity.',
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
        `The length is √(${t[0] ** 2} + ${t[1] ** 2}) = ${t[2]}. Divide both numbers by it: ${t[0]}/${t[2]} = ${t[0] / t[2]} and ${t[1]}/${t[2]} = ${t[1] / t[2]}. The direction stays and the new length is 1. Swapping the two numbers would point in another direction.`,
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
        `The dot product with q = (0, 1, 0) picks out the middle number, ${fmt(b)}. So the shadow is ${vectorText([0, b, 0])}. Subtract it: the middle number becomes 0, and the other two stay as they are.`,
      );
    },
    () => {
      const x = randInt(1, 5) * 5,
        y = randInt(1, 5) * 5;
      return numberProblem(
        `q = (0.8, 0.6), b = (${x}, ${y}). What is the length of the shadow of b on q?`,
        0.8 * x + 0.6 * y,
        `q has length 1, because 0.64 + 0.36 = 1. So the dot product is already the length of the shadow: 0.8·${x} + 0.6·${y} = ${fmt(0.8 * x)} + ${fmt(0.6 * y)} = ${fmt(0.8 * x + 0.6 * y)}. Always pair the first numbers and the second numbers.`,
        [0.6 * x + 0.8 * y, x + y],
      );
    },
    () => {
      const n = randInt(3, 7);
      return numberProblem(
        `Gram-Schmidt on ${n} vectors: how many shadows do you subtract in total?`,
        (n * (n - 1)) / 2,
        `The first vector needs no subtraction, and each further vector needs one more than the one before. Add them: ${Array.from({ length: n }, (_, i) => i).join(' + ')} = ${(n * (n - 1)) / 2}. Each vector only loses the shadows of the earlier ones.`,
        [n, n * n, n - 1],
      );
    },
  ],
});
