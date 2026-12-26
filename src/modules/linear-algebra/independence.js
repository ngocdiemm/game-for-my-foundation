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
    why: 'ℝ³ has only 3 independent directions, so at most 3 vectors can be independent. With 4 vectors, at least one can be built from the others. They need not reach all of ℝ³, for example when all four lie on one line.',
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
        'Take 5 times the zero vector and 0 times all others. The mix gives zero, although not every factor is 0. That breaks the test for independence, in every space and with any other vectors in the set.',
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
        'Suppose one vector had two recipes. Subtract them, and you get a mix that gives zero with factors that are not all 0. An independent set does not allow that. Right angles are practical, but not needed for this.',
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
        'Dimension counts how many basis vectors you need, not how many numbers each vector has. One vector along the line reaches every point on it by scaling. So the dimension is 1, even though each point has 10 numbers.',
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
        'The rank counts the vectors that bring a new direction, here 3. The other 5 − 3 = 2 can be mixed from those, so nothing is lost without them. The 3 is the number of useful vectors, not of the superfluous ones.',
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
        'Rank plus dimension of the null space equals the number of columns, here 3. The rank already uses all 3, so 3 − 3 = 0 dimensions are left. Only the zero vector remains, and it is always there. The 5 rows are not part of this count.',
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
        `Multiply ${vectorText(u)} by ${fmt(k)} and you get the second vector. Both lie on one line, so the second brings nothing new. In the other pairs no number turns the first vector into the second.`,
      );
    },
    () => {
      const n = randInt(5, 9),
        d = randInt(1, 4);
      return numberProblem(
        `A matrix has ${n} columns, and its null space has dimension ${d}. What is its rank?`,
        n - d,
        `Every column counts either for the rank or for the null space, so the two add up to ${n}. Take away the null space: ${n} − ${d} = ${n - d}. You do not need to know the number of rows for this.`,
        [d, n, n + d],
      );
    },
    () => {
      const n = randInt(3, 6);
      return textProblem(
        `You have ${n + 1} vectors in ℝ<sup>${n}</sup>. What is certain?`,
        'They are dependent',
        ['They are independent', 'They span the space', 'They form a basis'],
        `The space has only ${n} independent directions. With ${n + 1} vectors, at least one is a mix of the others, so they are dependent. They may even fail to span the space, for example when all of them lie on one line.`,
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
        `The first number of v is 0, so only u can produce the ${x}: take ${x} times u, which is (${x}, ${a * x}). The second number should be ${a * x + y}, so ${a * x + y} − ${a * x} = ${y} is missing. That is ${y} times v.`,
      );
    },
  ],
});
