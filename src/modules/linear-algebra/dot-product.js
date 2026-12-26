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
    why: 'u · v = ‖u‖·‖v‖·cos θ. Both lengths are above 0, so the product can only be 0 if cos θ = 0, and that happens at 90°. Equal vectors would give the squared length, which is above 0.',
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
        'Multiply matching positions: 2·3 = 6 and 1·4 = 4. Then add both: 6 + 4 = 10. Stopping at (6, 4) leaves out the adding. A dot product is always one number, not a vector.',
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
        'The sign comes from cos θ, because lengths are never negative. The cosine is 1 at 0°, falls to 0 at 90° and is negative beyond that: cos 120° = −0.5. The arrows point more against each other than together.',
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
        'If u becomes twice as long, u · v doubles, but the length ‖u‖ below the fraction line doubles too. The two factors of 2 cancel. The cosine depends only on the angle, and the angle did not change.',
      ),
    ],
    [
      'Projection onto a direction',
      `If u has length 1, then v · u tells you how far v reaches in the direction of u, like the shadow of v on that line. PCA uses exactly this number.`,
      checkQuestion(
        'u has length 1 and v · u = 0. How long is the shadow of v on the line of u?',
        '0',
        ['1', 'It is as long as v'],
        'With u of length 1, the size of v · u is the length of the shadow, here 0. This happens when v stands at a right angle to the line, like a pole with the sun straight above it. The shadow is then just a point.',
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
        'Put the numbers in: w · x + b = 1·3 + (−1)·5 + 0 = −2. The rule says "yes" only above 0, and −2 is below. The second feature votes against, and its 5 beats the 3 of the first.',
      ),
    ],
    [
      'The square of a length',
      `v · v = ‖v‖². So the sum of squared errors is a dot product too: if e is the vector of errors, then Σ eᵢ² = e · e. Papers use this shorthand all the time.`,
      checkQuestion(
        'The errors of three patients are e = (1, −2, 2). What is e · e?',
        '9',
        ['1', '3'],
        'Multiply each error by itself and add: 1·1 + (−2)·(−2) + 2·2 = 1 + 4 + 4 = 9. Adding the errors without squares gives 1, because plus and minus cancel. The 3 is the root of 9, so the length of e.',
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
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return numberProblem(
        `${vectorText(u)} · ${vectorText(v)} = ?`,
        r,
        `Multiply the numbers at matching positions, then add: ${u.map((x, i) => `${fmt(x)}·${br(v[i])}`).join(' + ')} = ${u.map((x, i) => fmt(x * v[i])).join(' + ')} = ${fmt(r)}. The result is a single number, because all products are added up.`,
        [u.reduce((s, x, i) => s + x + v[i], 0), -r],
      );
    },
    () => {
      const w = [randNonZero(-3, 3), randNonZero(-3, 3)],
        b = randInt(-3, 3),
        x = [randInt(-2, 3), randInt(-2, 3)],
        z = w[0] * x[0] + w[1] * x[1] + b;
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return numberProblem(
        `A neuron has w = ${vectorText(w)} and b = ${fmt(b)}. The input is x = ${vectorText(x)}. What is w · x + b?`,
        z,
        `First weight times input: ${fmt(w[0])}·${br(x[0])} + ${fmt(w[1])}·${br(x[1])} = ${fmt(z - b)}. Then add the bias: ${fmt(z - b)} + ${br(b)} = ${fmt(z)}. The bias comes in once at the end and is not multiplied by the input.`,
        [z - b, z - 2 * b],
      );
    },
    () => {
      const a = randInt(1, 5),
        b = randInt(1, 5),
        ok = random() < 0.5,
        v = ok ? [-b, a] : [b, a];
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return textProblem(
        `Are ${vectorText([a, b])} and ${vectorText(v)} orthogonal?`,
        ok ? 'Yes, the dot product is 0' : 'No, the dot product is not 0',
        [
          ok ? 'No, the dot product is not 0' : 'Yes, the dot product is 0',
          'Yes, because the lengths are equal',
        ],
        `Multiply and add: ${a}·${br(v[0])} + ${b}·${v[1]} = ${fmt(a * v[0] + b * v[1])}. ${ok ? 'A result of 0 means a right angle. The equal lengths are not the reason, because they say nothing about the angle.' : 'Only a result of 0 means a right angle. The lengths are equal, but length says nothing about the angle.'}`,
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
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      const dot = p[0][0] * p[1][0] + p[0][1] * p[1][1];
      const lengths = p
        .slice(0, 2)
        .map((v) => (Number.isInteger(Math.hypot(...v)) ? Math.hypot(...v) : `√${v[0] ** 2 + v[1] ** 2}`));
      return numberProblem(
        `What is the cosine similarity of ${vectorText(p[0])} and ${vectorText(p[1])}?`,
        p[2],
        `First the dot product: ${p[0][0]}·${br(p[1][0])} + ${p[0][1]}·${br(p[1][1])} = ${fmt(dot)}. Then divide by both lengths: ${fmt(dot)}/(${lengths.join('·')}) = ${fmt(p[2])}. Dividing removes the effect of length, so only the direction counts.`,
        [p[0][0] * p[1][0] + p[0][1] * p[1][1], p[2] ? -p[2] : 1, 0.5],
      );
    },
  ],
});
