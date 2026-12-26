defineLesson({
  id: 'independence',
  label: 'Independence',
  title: 'Basis and dimension',
  icon: '<path d="M8 30V8M8 30h24M8 30l18-16"/><circle cx="26" cy="14" r="3"/>',
  idea: 'Vectors are <b>independent</b> if only the trivial mix gives zero. A <b>basis</b> is an independent set that reaches everything, and the size of a basis is the <b>dimension</b>.',
  medical:
    'BMI is computed from height and weight. It adds a curve, but a feature that is a plain sum of others adds nothing to a linear model.',
  formula: 'c₁v₁ + ... + cₙvₙ = 0  only for  c₁ = ... = cₙ = 0',
  code: `import numpy as np
V = np.array([[1, 0, 1], [2, 1, 3], [0, 1, 1]])  # columns
print(np.linalg.matrix_rank(V))   # 2, so they are dependent`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise: 'Find a basis for the plane x + y + z = 0 in ℝ³.',
  quiz: {
    question: 'You have 4 vectors in ℝ³. What is certain?',
    options: ['They are dependent', 'They reach all of ℝ³', 'They are independent'],
    why: 'More vectors than dimensions can never be independent.',
  },
  sections: [
    [
      'The test',
      `Set a mix of the vectors to zero. If the only way is to take 0 of each, they are independent.
> c₁·(1, 2) + c₂·(3, 6) = 0 works with c₁ = 3, c₂ = −1, so they are dependent
> c₁·(1, 0) + c₂·(1, 1) = 0 forces c₂ = 0 and then c₁ = 0, so they are independent`,
      checkQuestion(
        'A set contains the zero vector. Is it independent?',
        'No, never',
        ['Yes, always', 'Only in the plane'],
        'Take 5 times the zero vector: the mix is zero but not all numbers are.',
      ),
    ],
    [
      'Basis',
      `A basis of a space has two properties:
- Independent: nothing is superfluous.
- Spanning: everything can be reached.
Then every vector has exactly one recipe. The numbers in that recipe are its coordinates.`,
      checkQuestion(
        'Why does each vector have only one recipe in a basis?',
        'Because the basis is independent',
        ['Because it is orthogonal', 'Because it is small'],
        'Two recipes would differ by a mix that gives zero.',
      ),
    ],
    [
      'Dimension',
      `All bases of a space have the same number of vectors. This number is the dimension.
> The plane x + y + z = 0 in ℝ³ has the basis (1, −1, 0) and (0, 1, −1)
> So its dimension is 2, although each vector has 3 numbers`,
      checkQuestion(
        'A line through the origin in ℝ¹⁰ has which dimension?',
        '1',
        ['10', '2'],
        'One vector is enough to reach the whole line.',
      ),
    ],
    [
      'Rank counts',
      `Put the vectors as columns into a matrix and count the pivots after elimination. That is the rank.
= rank = number of independent columns = number of independent rows
A matrix with rank equal to its number of columns has full column rank.`,
      checkQuestion(
        'Five vectors as columns give rank 3. How many are superfluous?',
        '2',
        ['3', '5'],
        'Only 3 of them bring new directions.',
      ),
    ],
    [
      'Rank and nullity',
      `Every column either has a pivot or is free. So
= rank + dimension of the null space = number of columns
> A 4 × 6 matrix with rank 4: the null space has dimension 2
> Such a system always has a solution, and it is never unique`,
      checkQuestion(
        'A 5 × 3 matrix has rank 3. What is in its null space?',
        'Only the zero vector',
        ['A line', 'A plane'],
        '3 − 3 = 0 dimensions are left.',
      ),
    ],
  ],
  problems: [
    () => {
      const u = [randInt(1, 4), randInt(1, 4)],
        k = pick([-2, 2, 3]);
      return textProblem(
        'Which pair is dependent?',
        `${vectorText(u)} and ${vectorText([u[0] * k, u[1] * k])}`,
        [
          `${vectorText(u)} and ${vectorText([u[0] * k, u[1] * k + 1])}`,
          '(1, 0) and (0, 1)',
          `(1, 1) and (1, −1)`,
        ],
        `The second is ${fmt(k)} times the first.`,
      );
    },
    () => {
      const n = randInt(5, 9),
        d = randInt(1, 4);
      return numberProblem(
        `A matrix has ${n} columns, and its null space has dimension ${d}. What is its rank?`,
        n - d,
        `${n} − ${d} = ${n - d}.`,
        [d, n, n + d],
      );
    },
    () => {
      const n = randInt(3, 6);
      return textProblem(
        `You have ${n + 1} vectors in ℝ<sup>${n}</sup>. What is certain?`,
        'They are dependent',
        ['They are independent', 'They span the space', 'They form a basis'],
        `At most ${n} vectors can be independent there.`,
      );
    },
    () => {
      const a = randInt(1, 3),
        b = randInt(1, 3),
        x = randInt(1, 4),
        y = randInt(1, 4);
      return textProblem(
        `Basis u = (1, ${a}), v = (0, 1). What are the coordinates of (${x}, ${a * x + y})?`,
        `(${x}, ${y})`,
        [`(${x}, ${a * x + y})`, `(${y + (x === y ? 1 : 0)}, ${x})`, `(${x + b}, ${y})`],
        `First number: ${x} times u. That gives (${x}, ${a * x}), so ${y} times v is missing.`,
      );
    },
  ],
});
