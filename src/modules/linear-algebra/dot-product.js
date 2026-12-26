defineLesson({
  id: 'dot-product',
  label: 'Dot product',
  title: 'How similar?',
  icon: '<path d="M6 28 32 24M6 28 24 6M18 26c0-4-2-7-4-8"/>',
  idea: 'The <b>dot product</b> multiplies matching entries and adds them. It is large when two vectors agree, zero at a right angle and negative when they oppose each other. Neurons, attention and search engines all run on it.',
  medical:
    'To find similar patients or similar scans, systems embed them as vectors and rank them by cosine similarity.',
  formula: 'u · v = Σ uᵢvᵢ = ‖u‖‖v‖ cos θ',
  code: `import numpy as np
def cosine(u, v):
    return u @ v / (np.linalg.norm(u) * np.linalg.norm(v))
cosine(np.array([3, 4]), np.array([4, 3]))   # 0.96`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise:
    'Take 5 short sentences and count words to make vectors. Rank them by cosine similarity to the first. Where does it fail?',
  quiz: {
    question: 'u · v = 0 for two vectors that are not zero. What do you know?',
    options: ['They are at a right angle', 'They are equal', 'One is twice the other'],
    why: 'cos 90° = 0.',
  },
  sections: [
    [
      'Multiply and add',
      `The <b>dot product</b> takes two vectors and returns one number. Multiply matching positions, then add.
= u · v = u₁v₁ + u₂v₂ + ... + uₙvₙ
> (1, 2, 3) · (4, 0, −1) = 4 + 0 − 3 = 1
Both vectors need the same length. This is the most common operation in all of AI: one neuron computes w · x + b.`,
      checkQuestion(
        'What is (2, 1) · (3, 4)?',
        '10',
        ['(6, 4)', '24'],
        '2·3 + 1·4 = 10. The result is one number, not a vector.',
      ),
    ],
    [
      'What it means',
      `= u · v = ‖u‖ · ‖v‖ · cos θ
θ is the angle between the arrows.
- Positive: they point in a similar direction.
- Zero: they are at a right angle, called <b>orthogonal</b>.
- Negative: they point in opposite directions.`,
      checkQuestion(
        'The angle between two arrows is 120°. What is the sign of their dot product?',
        'Negative',
        ['Positive', 'Zero'],
        'The cosine of an angle between 90° and 180° is negative.',
      ),
    ],
    [
      'Cosine similarity',
      `Long vectors give big dot products even if the direction differs. Divide by the lengths to compare direction only:
= cos θ = ( u · v ) / ( ‖u‖·‖v‖ )
It lies between −1 and 1.
> u = (3, 4), v = (4, 3)
> u · v = 12 + 12 = 24, both lengths are 5
> cos θ = 24 / 25 = 0.96, almost the same direction
Search engines and language models compare text embeddings this way.`,
      checkQuestion(
        'You double the length of u. What happens to the cosine similarity of u and v?',
        'Nothing',
        ['It doubles', 'It halves'],
        'Dividing by the lengths removes their influence. Only direction is left.',
      ),
    ],
    [
      'Projection onto a direction',
      `If u has length 1, then v · u tells you how far v reaches in the direction of u, like the shadow of v on that line. PCA uses exactly this number.`,
      checkQuestion(
        'u has length 1 and v · u = 0. How long is the shadow of v on the line of u?',
        '0',
        ['1', 'It is as long as v'],
        'v stands at a right angle to the line, so its shadow is a point.',
      ),
    ],
    [
      'Weights as a question',
      `Read w · x as a weighted vote. Each feature xᵢ votes with strength wᵢ.
> w = (0.5, −2), x = (4, 1)
> w · x = 2 − 2 = 0. The two votes cancel
A <b>linear classifier</b> says "yes" when w · x + b > 0. Its boundary is the line where w · x + b = 0, and w is at a right angle to that line.`,
      checkQuestion(
        'w = (1, −1), x = (3, 5), b = 0. What does a linear classifier say when "yes" means w · x + b > 0?',
        'No',
        ['Yes', 'It cannot decide'],
        'w · x = 3 − 5 = −2, which is below 0.',
      ),
    ],
    [
      'The square of a length',
      `v · v = ‖v‖². So the sum of squared errors is a dot product too: if e is the vector of errors, then Σ eᵢ² = e · e. Papers use this shorthand all the time.`,
      checkQuestion(
        'The errors of three patients are e = (1, −2, 2). What is e · e?',
        '9',
        ['1', '3'],
        '1 + 4 + 4 = 9, the sum of squared errors.',
      ),
    ],
  ],
  problems: [
    () => {
      const n = randInt(2, 3),
        u = Array.from(
          {
            length: n,
          },
          () => randInt(-4, 5),
        ),
        v = Array.from(
          {
            length: n,
          },
          () => randInt(-4, 5),
        ),
        r = u.reduce((s, x, i) => s + x * v[i], 0);
      return numberProblem(
        `${vectorText(u)} · ${vectorText(v)} = ?`,
        r,
        `${u.map((x, i) => `${fmt(x)}·${v[i] < 0 ? `(${fmt(v[i])})` : v[i]}`).join(' + ')} = ${fmt(r)}.`,
        [u.reduce((s, x, i) => s + x + v[i], 0), -r],
      );
    },
    () => {
      const w = [randNonZero(-3, 3), randNonZero(-3, 3)],
        b = randInt(-3, 3),
        x = [randInt(-2, 3), randInt(-2, 3)],
        z = w[0] * x[0] + w[1] * x[1] + b;
      return numberProblem(
        `A neuron has w = ${vectorText(w)} and b = ${fmt(b)}. The input is x = ${vectorText(x)}. What is w · x + b?`,
        z,
        `w · x = ${fmt(z - b)}, plus b gives ${fmt(z)}.`,
        [z - b, z - 2 * b],
      );
    },
    () => {
      const a = randInt(1, 5),
        b = randInt(1, 5),
        ok = random() < 0.5,
        v = ok ? [-b, a] : [b, a];
      return textProblem(
        `Are ${vectorText([a, b])} and ${vectorText(v)} orthogonal?`,
        ok ? 'Yes, the dot product is 0' : 'No, the dot product is not 0',
        [
          ok ? 'No, the dot product is not 0' : 'Yes, the dot product is 0',
          'Yes, because the lengths are equal',
        ],
        `${a}·(${fmt(v[0])}) + ${b}·${v[1]} = ${fmt(a * v[0] + b * v[1])}.`,
      );
    },
    () => {
      const p = pick([
        [[3, 4], [4, 3], 0.96],
        [[3, 4], [5, 0], 0.6],
        [[3, 4], [0, 2], 0.8],
        [[1, 0], [0, 3], 0],
        [[2, 0], [5, 0], 1],
        [[1, 2], [-1, -2], -1],
      ]);
      return numberProblem(
        `What is the cosine similarity of ${vectorText(p[0])} and ${vectorText(p[1])}?`,
        p[2],
        `Dot product divided by both lengths: ${fmt(p[0][0] * p[1][0] + p[0][1] * p[1][1])} / (${fmt(Math.hypot(...p[0]))}·${fmt(Math.hypot(...p[1]))}) = ${fmt(p[2])}.`,
        [p[0][0] * p[1][0] + p[0][1] * p[1][1], p[2] ? -p[2] : 1, 0.5],
      );
    },
  ],
});
