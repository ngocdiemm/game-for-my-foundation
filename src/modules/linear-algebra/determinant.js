defineLesson({
  id: 'determinant',
  label: 'Rank',
  title: 'Area and collapse',
  icon: '<path d="M6 28 14 8h20l-8 20Z"/>',
  idea: 'The <b>determinant</b> measures how a matrix changes area. Zero means collapse: the columns are dependent, the <b>rank</b> drops and information is lost for good.',
  medical:
    'If two lab values always move together, the data matrix is nearly rank-deficient. Regression weights then become huge and unstable.',
  formula: `det ${matrixHtml([
    ['a', 'b'],
    ['c', 'd'],
  ])} = a·d − b·c`,
  code: `import numpy as np
A = np.array([[1, 2], [2, 4]])
np.linalg.det(A)             # 0.0
np.linalg.matrix_rank(A)     # 1`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise:
    'Create a data matrix where one column is the sum of two others. Compute its rank, then add tiny noise and compute it again.',
  quiz: {
    question: 'A 3 × 3 matrix has rank 2. What does it do to space?',
    options: ['It flattens 3D space onto a plane', 'It rotates space', 'It doubles all volumes'],
    why: 'Rank 2 means that only 2 independent directions are left in the output. Everything from 3D space lands on a flat plane through the origin. A plane has no volume, so volumes become 0 instead of doubling. A rotation would keep all 3 directions.',
  },
  sections: [
    [
      'How much does area grow?',
      `A matrix moves the unit square, with area 1, to a parallelogram. The <b>determinant</b> is the area of that parallelogram.
= det ( a b ; c d ) = a·d − b·c
> det ( 3 1 ; 0 2 ) = 3·2 − 1·0 = 6. Every area becomes 6 times larger`,
      checkQuestion(
        'What is det ( 2 0 ; 0 5 )?',
        '10',
        ['7', '0'],
        'Use a·d − b·c: 2·5 − 0·0 = 10. The 1 by 1 square becomes a rectangle of 2 by 5, and its area is 10. Adding 2 + 5 = 7 mixes up the area with the lengths of the sides.',
      ),
    ],
    [
      'What the sign says',
      `A negative determinant means that the plane was flipped over, like a mirror image. The size of the area is the absolute value.`,
      checkQuestion(
        'det A = −3. What happens to areas?',
        'They grow 3 times and the plane is flipped',
        ['They shrink by 3', 'They become negative'],
        'Read the number in two parts. The size 3 says that every area becomes 3 times as large. The minus sign says that the plane is turned over, like a mirror image. An area itself can never be negative.',
      ),
    ],
    [
      'Zero is special',
      `If the determinant is 0, the parallelogram is flat. The plane was squashed onto a line or a point.
- The matrix has no inverse.
- The columns lie on one line.
- Information is lost: many inputs give the same output.`,
      checkQuestion(
        'det A = 0. What is certain?',
        'A has no inverse',
        ['A is the zero matrix', 'A changes nothing'],
        'Determinant 0 means that the plane is pressed flat onto a line or a point. Then different inputs land on the same output, and there is no way back. The matrix need not be all zeros: ( 1 2 ; 2 4 ) also has determinant 0.',
      ),
    ],
    [
      'Linear independence',
      `Vectors are <b>independent</b> if none of them is a combination of the others. Each one adds a new direction.
> (1, 2) and (2, 4): dependent, the second is twice the first
> (1, 2) and (2, 1): independent
In data, height in cm and height in inches are dependent columns. One of them is useless and makes regression unstable.`,
      checkQuestion(
        'Which pair of vectors is independent?',
        '(1, 0) and (1, 1)',
        ['(1, 2) and (3, 6)', '(2, 2) and (−1, −1)'],
        'No number turns (1, 0) into (1, 1), so each has its own direction. In the other pairs one vector is a multiple of the other: (3, 6) = 3·(1, 2), and (2, 2) = −2·(−1, −1).',
      ),
    ],
    [
      'Rank',
      `The <b>rank</b> of a matrix is the number of independent columns. It equals the number of independent rows. It is the dimension of everything the matrix can output.
> ( 1 2 ; 2 4 ) has rank 1
> A dataset with 50 columns and rank 10 really has only 10 different directions
<b>Low-rank</b> matrices need few numbers. LoRA, a popular way to fine-tune language models, adds only a low-rank update to the big weight matrices.`,
      checkQuestion(
        'A 100 × 5 data matrix has rank 3. What does that mean?',
        'Two columns can be built from the others',
        ['Two rows are empty', 'Three patients are missing'],
        'Rank 3 means that only 3 of the 5 columns bring something new. The other 5 − 3 = 2 can be computed from them, like height in inches from height in cm. The rank does not count missing patients or empty rows.',
      ),
    ],
    [
      'Useful facts',
      `= det(A·B) = det(A)·det(B)     det(I) = 1     det(A⁻¹) = 1/det(A)
Generative models called normalizing flows use the determinant to track how a transformation stretches probability.`,
      checkQuestion(
        'det A = 4 and det B = 0.5. What is det(A·B)?',
        '2',
        ['4.5', '8'],
        'B acts first and changes every area by the factor 0.5. Then A makes it 4 times as large. One after the other means multiply: 4·0.5 = 2. Adding would give 4.5, and 8 comes from dividing by 0.5.',
      ),
    ],
  ],
  problems: [
    () => {
      const m = [
          [randInt(-3, 5), randInt(-3, 5)],
          [randInt(-3, 5), randInt(-3, 5)],
        ],
        D = m[0][0] * m[1][1] - m[0][1] * m[1][0];
      return numberProblem(
        `det ${matrixHtml(m)} = ?`,
        D,
        `Multiply along the main diagonal: a·d = ${fmt(m[0][0] * m[1][1])}. Multiply the other two: b·c = ${fmt(m[0][1] * m[1][0])}. Subtract: ${fmt(m[0][0] * m[1][1])} − (${fmt(m[0][1] * m[1][0])}) = ${fmt(D)}. Adding the products, or subtracting in the wrong order, are common mistakes.`,
        [m[0][0] * m[1][1] + m[0][1] * m[1][0], -D],
      );
    },
    () => {
      const d = pick([-1, 1]) * randInt(2, 6);
      return textProblem(
        `A has determinant ${fmt(d)}. What happens to a shape with area 2?`,
        `Its area becomes ${2 * Math.abs(d)}${d < 0 ? ', and it is mirrored' : ''}`,
        [
          `Its area becomes ${2 * Math.abs(d)}${d < 0 ? '' : ', and it is mirrored'}`,
          `Its area becomes ${2 + Math.abs(d)}`,
          'Its area stays 2',
        ],
        `The size of the determinant is the stretch factor, so the area becomes ${Math.abs(d)}·2 = ${2 * Math.abs(d)}. ${d < 0 ? 'The minus sign says that the shape is also mirrored.' : 'The determinant is positive, so nothing is mirrored.'} The factor is multiplied with the area, not added to it.`,
      );
    },
    () => {
      const a = randInt(2, 5),
        b = randNonZero(-4, 4);
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return numberProblem(
        `det(A) = ${a} and det(B) = ${fmt(b)}. What is det(A·B)?`,
        a * b,
        `B scales areas first, then A scales the result, so the factors multiply: ${a}·${br(b)} = ${fmt(a * b)}. ${b < 0 ? 'The minus sign says that the plane is flipped once.' : 'Both numbers are positive, so nothing is flipped.'} Adding them would be the wrong rule.`,
        [a + b, a - b],
      );
    },
    () => {
      const u = [randNonZero(-3, 4), randNonZero(-3, 4)],
        k = randInt(2, 3),
        dep = random() < 0.5,
        v = dep ? [u[0] * k, u[1] * k] : [u[0] * k, u[1] * k + 1];
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return textProblem(
        `What is the rank of ${matrixHtml([
          [u[0], v[0]],
          [u[1], v[1]],
        ])}?`,
        dep ? 1 : 2,
        [dep ? 2 : 1, 0, 4],
        `${dep ? `Multiply the first column by ${k} and you get the second. Both point along the same line, so there is only one direction and the rank is 1. The number of entries, 4, has nothing to do with it.` : `The determinant is ${fmt(u[0])}·${br(v[1])} − ${br(v[0])}·${br(u[1])} = ${fmt(u[0] * v[1] - v[0] * u[1])}, which is not 0. So neither column is a multiple of the other, and each brings its own direction. With 2 columns, 2 is also the largest possible rank.`}`,
      );
    },
  ],
});
