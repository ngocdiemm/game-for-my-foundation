defineLesson({
  id: 'subspaces',
  label: 'Subspaces',
  title: 'Rooms inside a space',
  icon: '<path d="M4 26 14 10h22L26 26Z"/><circle cx="20" cy="18" r="2"/>',
  idea: 'A <b>subspace</b> is a set of vectors that you cannot leave by adding or scaling. The <b>column space</b> holds everything A can produce, the <b>null space</b> everything A sends to zero.',
  medical:
    'If a set of measurements cannot tell two tissue states apart, their difference lies in the null space of the measurement.',
  formula: 'C(A) = { A·x }     N(A) = { x : A·x = 0 }',
  code: `import numpy as np
from scipy.linalg import null_space
A = np.array([[1., 2.], [2., 4.]])
print(np.linalg.matrix_rank(A), null_space(A).T)`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise: 'Describe the null space of the 1 × 3 matrix with the row (1, 1, 1).',
  quiz: {
    question: 'x solves A·x = b and n lies in the null space. What is A·(x + n)?',
    options: ['b', 'b + n', '0'],
    why: 'A works on each part alone: A·(x + n) = A·x + A·n. The first part is b, and the second is 0 because n lies in the null space. So the sum is b, and one solution can be shifted into many others.',
  },
  sections: [
    [
      'Closed under adding and scaling',
      `A subspace is a set of vectors with two rules:
- The sum of two members is a member.
- Any multiple of a member is a member.
It follows that the zero vector is always inside. In ℝ³ the subspaces are: the origin, lines through it, planes through it, and all of ℝ³.`,
      checkQuestion(
        'Which set is a subspace of the plane?',
        'The line y = 2x',
        ['The line y = 2x + 1', 'All points with x > 0'],
        'Twice a point on y = 2x is again on this line, and so is the sum of two of its points. The zero vector is inside too. The line y = 2x + 1 misses the origin, and points with x > 0 leave the set when you multiply by −1.',
      ),
    ],
    [
      'The column space',
      `A·x is a mix of the columns of A. All possible mixes together form the column space C(A).
> A = ( 1 2 ; 2 4 )
> Both columns lie on the line through (1, 2), so C(A) is that line
A·x = b has a solution exactly when b lies in the column space.`,
      checkQuestion(
        'C(A) is the line through (1, 2). For which b can A·x = b be solved?',
        'b = (3, 6)',
        ['b = (3, 5)', 'b = (0, 1)'],
        'A·x = b can be solved only if b lies in the column space, here the line through (1, 2). Since 3·(1, 2) = (3, 6), this b is on the line. For the other two, the second number is not twice the first, so they are out of reach.',
      ),
      planeFigure({
        label: 'The column space is a line',
        range: 4,
        curves: [[(x) => 2 * x, 'var(--blue-mid)']],
        arrows: [
          [1, 2, ''],
          [-1.5, -3, '', 'var(--blue)'],
        ],
        points: [[3, 1, 'not reachable']],
      }),
    ],
    [
      'The null space',
      `All vectors that A sends to zero form the null space N(A).
> A = ( 1 2 ; 2 4 ), x = (2, −1)
> A·x = (2 − 2, 4 − 4) = (0, 0) ✓
> So N(A) is the line through (2, −1)
If A has an inverse, only the zero vector is sent to zero.`,
      checkQuestion(
        'Which vector lies in the null space of the row (1, −1)?',
        '(3, 3)',
        ['(1, −1)', '(1, 0)'],
        'In the null space, the row times the vector must be 0. For (3, 3): 1·3 + (−1)·3 = 0, so it fits. The row with itself gives 1 + 1 = 2, and (1, 0) gives 1, so neither of them is sent to zero.',
      ),
    ],
    [
      'All solutions of a system',
      `Find one solution x₀ of A·x = b. Then add every vector of the null space:
= all solutions = x₀ + N(A)
> x + 2y = 4 has the solution (4, 0)
> The null space is the line through (−2, 1)
> All solutions: (4, 0) + t·(−2, 1)`,
      checkQuestion(
        'The null space holds only the zero vector. How many solutions can A·x = b have?',
        'At most one',
        ['Exactly two', 'Infinitely many'],
        'All solutions are one solution plus any vector of the null space. If that space holds only zero, you can only add zero, so no second solution appears. There may also be none at all, when b lies outside the column space.',
      ),
    ],
    [
      'Why it matters for data',
      `Two different weight vectors w and w + n give the same predictions if n lies in the null space of X. The data cannot tell them apart. Networks with many more weights than data have huge null spaces, so the training method decides which solution you get.`,
      checkQuestion(
        'X has more columns than rows. What follows for X·w = y?',
        'If there is one solution, there are infinitely many',
        ['There is no solution', 'There is exactly one solution'],
        'The rank cannot be larger than the number of rows, so some columns bring nothing new. Then the null space holds more than zero. Add any multiple of such a vector to one solution, and you get another one, without end.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randNonZero(-4, 4),
        b = randNonZero(-4, 4),
        k = randInt(2, 4);
      return textProblem(
        `Which vector lies on the line through the origin and ${vectorText([a, b])}?`,
        vectorText([k * a, k * b]),
        [
          vectorText([a + 1, b]),
          vectorText([k * a, b]),
          vectorText([-b * k, a * k + (a === b || a === -b ? 1 : 0)]),
        ],
        `A line through the origin holds all multiples of its vector. Multiply both numbers by ${k}: ${k}·${vectorText([a, b])} = ${vectorText([k * a, k * b])}. If you multiply only one of the two numbers, the direction changes and you leave the line.`,
      );
    },
    () => {
      const a = randInt(1, 5),
        b = randInt(1, 5);
      return textProblem(
        `Which vector lies in the null space of the row (${a}, ${b})?`,
        vectorText([b * 2, -a * 2]),
        [vectorText([a, b]), vectorText([b, a]), vectorText([-b, -a])],
        `Test each vector with the row, because the dot product must be 0: ${a}·${2 * b} + ${b}·(−${2 * a}) = ${2 * a * b} − ${2 * a * b} = 0. The trick is to swap the two numbers and change one sign. If both signs are the same, the products cannot cancel.`,
      );
    },
    () => {
      const m = randInt(2, 4),
        b = randInt(1, 5);
      return textProblem(
        'Which line is a subspace?',
        `y = ${m}x`,
        [`y = ${m}x + ${b}`, `y = ${b}`, `x = ${b}`],
        `A subspace must contain the origin (0, 0). For x = 0 this line gives y = ${m}·0 = 0, so it passes through it. The other lines are shifted by ${b} and miss the origin, so already the zero vector is outside.`,
      );
    },
    () => {
      const n = randInt(4, 9),
        r = randInt(2, n - 1);
      return numberProblem(
        `A has ${n} columns and rank ${r}. What is the dimension of its null space?`,
        n - r,
        `Each column counts either for the rank or for the null space. There are ${n} columns, and ${r} of them bring a new direction. The rest, ${n} − ${r} = ${n - r}, are free, and each gives one dimension of the null space.`,
        [r, n, n + r],
      );
    },
  ],
});
