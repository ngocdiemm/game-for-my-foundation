defineLesson({
  id: 'special-matrices',
  label: 'Special types',
  title: 'A zoo of matrices',
  icon: '<path d="M6 6h28v24H6Z"/><path d="M8 8l24 20"/><circle cx="28" cy="13" r="3"/>',
  idea: 'Some matrices have a shape that makes them easy: <b>diagonal</b> ones only stretch, <b>triangular</b> ones solve step by step, <b>symmetric</b> ones equal their transpose, <b>orthogonal</b> ones only turn or mirror.',
  medical:
    'A covariance matrix of lab values is symmetric: glucose with weight is the same as weight with glucose.',
  formula: 'symmetric: A = Aᵀ     orthogonal: QᵀQ = I',
  code: `import numpy as np
A = np.array([[2, 1], [1, 3]])
print((A == A.T).all())      # symmetric
print(np.diag([2, 5]))       # diagonal matrix`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise: 'Show that AᵀA is symmetric for every matrix A.',
  quiz: {
    question: 'Q is orthogonal and v has length 5. How long is Q·v?',
    options: ['5', '25', 'It depends on Q'],
    why: 'Orthogonal matrices turn or mirror, but never stretch.',
  },
  sections: [
    [
      'Diagonal matrices',
      `Only the diagonal has numbers that are not zero. Each axis is stretched on its own.
> ( 2 0 ; 0 5 ) · (3, 4) = (6, 20)
Products are easy too: multiply the diagonals. Powers are just as easy: the diagonal of D³ holds the cubes.`,
      checkQuestion(
        'What is ( 3 0 ; 0 2 ) · (1, 4)?',
        '(3, 8)',
        ['(7, 6)', '(3, 2)'],
        'Each entry is multiplied by its own diagonal number.',
      ),
    ],
    [
      'Identity and scalar matrices',
      `The identity I has ones on the diagonal. It is the number 1 of matrices: A·I = I·A = A. A scalar matrix c·I multiplies every vector by c.`,
      checkQuestion(
        'What is 4·I times the vector (2, −1)?',
        '(8, −4)',
        ['(6, 3)', '(2, −1)'],
        'Every entry is multiplied by 4.',
      ),
    ],
    [
      'Triangular matrices',
      `Upper triangular: all entries below the diagonal are 0. Such a system can be solved from the last line upwards.
> 2x + y = 7
> 3y = 9
> The last line gives y = 3, then 2x = 4, so x = 2
The determinant is the product of the diagonal.`,
      checkQuestion(
        'What is the determinant of ( 2 7 ; 0 5 )?',
        '10',
        ['3', '14'],
        'Triangular: multiply the diagonal, 2·5.',
      ),
    ],
    [
      'Symmetric matrices',
      `A = Aᵀ: the entry in row i, column j equals the entry in row j, column i. Distance tables, correlation matrices and Hessians are symmetric. You can store about half of the numbers.
For any table X, the product XᵀX is symmetric. You will meet it in regression and PCA.`,
      checkQuestion(
        'Which matrix is symmetric?',
        '( 1 4 ; 4 2 )',
        ['( 1 4 ; −4 2 )', '( 1 2 ; 3 1 )'],
        'The two numbers off the diagonal must be equal.',
      ),
    ],
    [
      'Orthogonal matrices',
      `The columns have length 1 and stand at right angles to each other. Then QᵀQ = I, so the inverse is simply the transpose.
= Q⁻¹ = Qᵀ
Rotations and mirror images are orthogonal. Lengths and angles stay the same.`,
      checkQuestion(
        'How do you invert an orthogonal matrix?',
        'Transpose it',
        ['Divide by its trace', 'It has no inverse'],
        'QᵀQ = I says exactly that Qᵀ undoes Q.',
      ),
    ],
    [
      'Sparse matrices',
      `Most entries are 0. A table of patients and all possible diagnoses is sparse: each patient has only a few. Store only the entries that are not zero, with their positions.
> 1,000,000 patients × 10,000 codes = 10¹⁰ cells
> With 8 codes per patient only 8 million are not zero`,
      checkQuestion(
        'Why store a matrix in a sparse format?',
        'It saves memory when most entries are 0',
        ['It makes the numbers more exact', 'It turns it into a diagonal matrix'],
        'Zeros need not be written down.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(2, 5),
        b = randInt(2, 6),
        x = randNonZero(-4, 4),
        y = randNonZero(-4, 4);
      return textProblem(
        `Diagonal matrix with ${a} and ${b} on the diagonal, times ${vectorText([x, y])}?`,
        vectorText([a * x, b * y]),
        [vectorText([b * x, a * y]), vectorText([a + x, b + y]), vectorText([a * x + b * y, 0])],
        `Stretch each entry alone: ${a}·${fmt(x)} and ${b}·${fmt(y)}.`,
      );
    },
    () => {
      const a = randInt(2, 5),
        b = randInt(1, 6),
        d = randInt(2, 5),
        y = randInt(1, 4),
        x = randInt(1, 4);
      return numberProblem(
        `${a}x + ${b}y = ${a * x + b * y} and ${d}y = ${d * y}. What is x?`,
        x,
        `The last line gives y = ${y}. Then ${a}x = ${a * x + b * y} − ${b * y} = ${a * x}, so x = ${x}.`,
        [y, x + y, a * x],
      );
    },
    () => {
      const d = [randInt(1, 4), randInt(2, 5), randInt(2, 4)];
      return numberProblem(
        `An upper triangular matrix has the diagonal ${d.join(', ')}. What is its determinant?`,
        d[0] * d[1] * d[2],
        `Multiply the diagonal: ${d.join('·')} = ${d[0] * d[1] * d[2]}.`,
        [d[0] + d[1] + d[2], 0],
      );
    },
    () => {
      const n = randInt(3, 8);
      return numberProblem(
        `How many different numbers can a symmetric ${n} × ${n} matrix hold?`,
        (n * (n + 1)) / 2,
        `The diagonal has ${n}, and one half beside it has ${(n * (n - 1)) / 2}. Together ${(n * (n + 1)) / 2}.`,
        [n * n, (n * (n - 1)) / 2],
      );
    },
  ],
});
