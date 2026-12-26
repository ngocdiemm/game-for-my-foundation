defineLesson({
  id: 'change-of-basis',
  label: 'New basis',
  title: 'The same vector, other numbers',
  icon: '<path d="M8 30V10M8 30h20"/><path d="M8 30 22 8M8 30l24-8" stroke-dasharray="3 3"/>',
  idea: 'Coordinates depend on the <b>basis</b>. With the new basis vectors as columns of P, the new coordinates are P⁻¹·v, and a matrix A becomes P⁻¹·A·P.',
  medical:
    'A scanner reports positions in its own axes. To compare two scans, positions are changed into one common patient-based system.',
  formula: '[v]_new = P⁻¹·v     B = P⁻¹·A·P',
  code: `import numpy as np
P = np.array([[1., 1.], [1., -1.]])   # new basis as columns
v = np.array([5., 1.])
print(np.linalg.solve(P, v))          # new coordinates [3. 2.]`,
  reading: READ_MML_LINEAR_ALGEBRA,
  exercise: 'Write the matrix that mirrors at the line y = x in the basis (1, 1), (1, −1).',
  quiz: {
    question: 'Two matrices describe the same map in different bases. What do they share?',
    options: ['Trace, determinant and eigenvalues', 'All entries', 'Only their size'],
    why: 'These numbers belong to the map, not to the axes.',
  },
  sections: [
    [
      'Coordinates are a recipe',
      `(5, 1) means 5 steps along e₁ and 1 step along e₂. With other basis vectors the same arrow needs another recipe.
> u = (1, 1), v = (1, −1)
> 3·u + 2·v = (3 + 2, 3 − 2) = (5, 1)
> In the new basis the vector is called (3, 2)`,
      checkQuestion(
        'Basis u = (2, 0), v = (0, 1). What are the new coordinates of (6, 5)?',
        '(3, 5)',
        ['(12, 5)', '(6, 5)'],
        '3 times u and 5 times v.',
      ),
      planeFigure({
        label: 'The vector (5, 1) in two bases',
        range: 3.4,
        arrows: [
          [3, 3, '3u'],
          [5, 1, '', 'var(--blue)', 3, 3],
          [1, 1, 'u'],
          [1, -1, 'v', 'var(--blue)'],
        ],
        points: [[5, 1, '(5, 1)']],
      }),
    ],
    [
      'Back and forth',
      `Put the new basis vectors into the columns of P.
= v = P·c     c = P⁻¹·v
P turns new coordinates into old ones. The inverse goes the other way.`,
      checkQuestion(
        'P holds the new basis as columns. What does P⁻¹·v give?',
        'The new coordinates of v',
        ['The old coordinates of v', 'The length of v'],
        'v = P·c, so c = P⁻¹·v.',
      ),
    ],
    [
      'Orthonormal bases are easy',
      `If the new basis vectors have length 1 and stand at right angles, P⁻¹ = Pᵀ. Each coordinate is one dot product.
> q = (0.6, 0.8), v = (5, 5)
> Coordinate along q: 0.6·5 + 0.8·5 = 7
No system must be solved. The Fourier transform and PCA work this way.`,
      checkQuestion(
        'q = (0, 1) belongs to an orthonormal basis. What is the coordinate of (4, 9) along q?',
        '9',
        ['4', '13'],
        'The dot product with q.',
      ),
    ],
    [
      'A map in another basis',
      `To apply A in the new language: translate back, act, translate forth.
= B = P⁻¹·A·P
Read from right to left. A and B are called similar. They are two descriptions of one map.`,
      checkQuestion(
        'In P⁻¹·A·P·c, what happens first?',
        'c is translated to old coordinates',
        ['A acts', 'The result is translated back'],
        'P stands next to c.',
      ),
    ],
    [
      'Why bother?',
      `In a good basis hard things become simple. In a basis of eigenvectors a matrix is diagonal. In the Fourier basis blur is a plain multiplication. A neural network learns, layer by layer, a new description in which the classes are easy to separate.`,
      checkQuestion(
        'In which basis is a matrix diagonal?',
        'A basis of its eigenvectors',
        ['The standard basis, always', 'Any orthonormal basis'],
        'There the matrix only stretches along the axes.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(-3, 3),
        b = randNonZero(-3, 3);
      return textProblem(
        `Basis u = (1, 1), v = (1, −1). What are the coordinates of ${vectorText([a + b, a - b])}?`,
        vectorText([a, b]),
        [
          vectorText([b, a]),
          vectorText([a + b, a - b]),
          vectorText([2 * a, 2 * b]),
          vectorText([a + 1, b + 1]),
        ],
        `${fmt(a)}·u + ${fmt(b)}·v gives the vector.`,
      );
    },
    () => {
      const a = randInt(1, 4),
        b = randInt(1, 4);
      return textProblem(
        `Basis u = (2, 1), v = (0, 1). The coordinates are (${a}, ${b}). Which vector is it?`,
        `(${2 * a}, ${a + b})`,
        [`(${a}, ${b})`, `(${2 * a}, ${b})`, `(${2 * a + b}, ${a})`],
        `${a}·(2, 1) + ${b}·(0, 1).`,
      );
    },
    () => {
      const x = randInt(1, 6) * 5,
        y = randInt(1, 6) * 5;
      return numberProblem(
        `q = (0.6, 0.8) belongs to an orthonormal basis. What is the coordinate of (${x}, ${y}) along q?`,
        0.6 * x + 0.8 * y,
        `0.6·${x} + 0.8·${y} = ${fmt(0.6 * x + 0.8 * y)}.`,
        [0.8 * x + 0.6 * y, x + y],
      );
    },
    () => {
      const a = randInt(1, 5),
        d = randInt(1, 5);
      return numberProblem(
        `A has trace ${a + d}. What is the trace of P⁻¹·A·P?`,
        a + d,
        'The trace does not depend on the basis.',
        [1 / (a + d), a * d + 1, 0],
      );
    },
  ],
});
