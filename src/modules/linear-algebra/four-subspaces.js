defineLesson({
  id: 'four-subspaces',
  label: 'Four subspaces',
  title: 'The big picture of a matrix',
  icon: '<path d="M4 6h13v11H4ZM23 6h13v11H23ZM4 21h13v11H4ZM23 21h13v11H23Z"/>',
  idea: 'Every matrix comes with <b>four subspaces</b>: row space and null space on the input side, column space and left null space on the output side. Each pair stands at right angles.',
  medical:
    'Residuals of a fitted model lie in the left null space of the data: they are the part no choice of weights can explain.',
  formula: 'C(Aᵀ) ⟂ N(A)     C(A) ⟂ N(Aᵀ)',
  code: `import numpy as np
from scipy.linalg import orth, null_space
A = np.array([[1., 2., 3.], [2., 4., 6.]])
print(orth(A.T).shape[1], null_space(A).shape[1])  # 1 and 2`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise: 'Find bases for all four subspaces of ( 1 2 ; 2 4 ).',
  quiz: {
    question: 'A is 3 × 5 with rank 3. Can A·x = b be solved for every b?',
    options: ['Yes, the column space is all of ℝ³', 'No, never', 'Only for b = 0'],
    why: 'The outputs have 3 numbers, so they live in ℝ³. Rank 3 means that the column space has 3 dimensions, which is all of ℝ³. So every b can be reached, and because 5 − 3 = 2 directions are free, even in many ways.',
  },
  sections: [
    [
      'Two sides',
      `An m × n matrix takes inputs from ℝⁿ and gives outputs in ℝᵐ. On each side there are two subspaces.
- Input side: row space and null space
- Output side: column space and left null space
The left null space holds all y with Aᵀ·y = 0.`,
      checkQuestion(
        'A is 4 × 7. In which space does its null space live?',
        'ℝ⁷',
        ['ℝ⁴', 'ℝ¹¹'],
        'The null space is a set of inputs x that A sends to zero. An input needs one number per column, so 7 numbers, and the null space lives in ℝ⁷. The outputs are the vectors with 4 numbers.',
      ),
    ],
    [
      'Four dimensions, one number',
      `Let r be the rank.
- Row space: r
- Null space: n − r
- Column space: r
- Left null space: m − r
> A is 3 × 5 with rank 2: dimensions 2, 3, 2 and 1`,
      checkQuestion(
        'A is 6 × 4 with rank 3. What is the dimension of the left null space?',
        '3',
        ['1', '4'],
        'The left null space lies on the output side, which has m = 6 dimensions. The column space uses r = 3 of them, so 6 − 3 = 3 are left. The value 4 − 3 = 1 belongs to the null space on the input side.',
      ),
    ],
    [
      'Right angles',
      `A·x = 0 says: the dot product of x with every row is 0. So the null space stands at a right angle to the row space. In the same way the left null space is orthogonal to the column space.
> Rows (1, 2) and (2, 4): the row space is the line through (1, 2)
> The null space is the line through (2, −1), and (1, 2) · (2, −1) = 0 ✓`,
      checkQuestion(
        'The row space is the line through (3, 1). What is the null space in the plane?',
        'The line through (1, −3)',
        ['The line through (3, 1)', 'The whole plane'],
        'The null space stands at a right angle to the row space. Test it: (3, 1) · (1, −3) = 3 − 3 = 0. The line through (3, 1) is the row space itself, and the whole plane would mean that A is the zero matrix.',
      ),
      planeFigure({
        label: 'Row space and null space at a right angle',
        range: 3,
        curves: [
          [(x) => 2 * x, 'var(--pink-soft)'],
          [(x) => -x / 2, 'var(--blue-soft)'],
        ],
        arrows: [
          [1, 2, 'row'],
          [2, -1, 'null', 'var(--blue)'],
        ],
      }),
    ],
    [
      'What happens to an input',
      `Split any input: x = row part + null part. The null part is sent to zero. The row part does all the work, and no two different row parts give the same output. So between row space and column space A is a perfect one-to-one map.`,
      checkQuestion(
        'x has row part (1, 2) and null part (4, −2). What decides A·x?',
        'Only the row part',
        ['Only the null part', 'Both in equal shares'],
        'A works on both parts alone and then adds the results. The null part (4, −2) is sent to zero by definition, so it leaves no trace. What comes out is A times the row part, so only (1, 2) matters.',
      ),
    ],
    [
      'The link to least squares',
      `If b is not in the column space, split it: b = p + e. The projection p lies in the column space, the error e in the left null space. That is the condition
= Aᵀ·e = 0
Regression is exactly this picture: predictions in one space, residuals in the other.`,
      checkQuestion(
        'In which subspace do the residuals of a linear regression lie?',
        'The left null space of X',
        ['The row space of X', 'The column space of X'],
        'The residuals stand at a right angle to every column of X, so Xᵀ·e = 0. That is exactly the rule for the left null space. The column space holds the predictions, which are the part the model can explain.',
      ),
    ],
  ],
  problems: [
    () => {
      const m = randInt(4, 8),
        n = randInt(4, 8),
        r = randInt(1, 3);
      return numberProblem(
        `A is ${m} × ${n} with rank ${r}. What is the dimension of the null space?`,
        n - r,
        `The null space is on the input side, which has one dimension per column, so ${n}. The row space takes ${r} of them, and ${n} − ${r} = ${n - r} remain. Counting with the rows instead gives the left null space.`,
        [m - r, r, n],
      );
    },
    () => {
      const m = randInt(4, 8),
        n = randInt(4, 8),
        r = randInt(1, 3);
      return numberProblem(
        `A is ${m} × ${n} with rank ${r}. What is the dimension of the left null space?`,
        m - r,
        `Outputs have one number per row, so there are ${m} dimensions on this side. The column space fills ${r} of them, and ${m} − ${r} = ${m - r} are left over for the left null space. The number of columns plays no part here.`,
        [n - r, r, m],
      );
    },
    () => {
      const a = randInt(1, 4),
        b = randInt(1, 4);
      return textProblem(
        `The row space is the line through (${a}, ${b}). Which vector lies in the null space?`,
        vectorText([-b, a]),
        [vectorText([a, b]), vectorText([b, a]), vectorText([-a, -b])],
        `The dot product with (${a}, ${b}) must be 0, because the two spaces stand at a right angle. Check: ${a}·(−${b}) + ${b}·${a} = −${a * b} + ${a * b} = 0. To find such a vector, swap the two numbers and change one sign.`,
      );
    },
    () => {
      const r = randInt(2, 5);
      return numberProblem(
        `The row space of A has dimension ${r}. What is the dimension of its column space?`,
        r,
        `Both dimensions are equal to the rank, because a matrix always has as many independent rows as independent columns. So the column space has dimension ${r} too, whatever the shape of A is.`,
        [r + 1, r - 1, 2 * r],
      );
    },
  ],
});
