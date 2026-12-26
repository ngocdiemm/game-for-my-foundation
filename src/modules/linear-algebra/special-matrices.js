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
    why: 'An orthogonal matrix only turns or mirrors. Lengths stay the same, because ‖Q·v‖² = vᵀ·QᵀQ·v = vᵀ·v. So 5 stays 5 for every orthogonal Q. The 25 is the squared length.',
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
        'A diagonal matrix treats each entry on its own. First: 3·1 = 3. Second: 2·4 = 8. So the result is (3, 8). The zeros beside the diagonal mean that the two entries never mix.',
      ),
    ],
    [
      'Identity and scalar matrices',
      `The identity I has ones on the diagonal. It is the number 1 of matrices: A·I = I·A = A. A scalar matrix c·I multiplies every vector by c.`,
      checkQuestion(
        'What is 4·I times the vector (2, −1)?',
        '(8, −4)',
        ['(6, 3)', '(2, −1)'],
        '4·I has the number 4 on the diagonal, so it multiplies each entry by 4: 4·2 = 8 and 4·(−1) = −4. Adding 4 to each entry would give (6, 3), but a matrix multiplies. Only I alone leaves the vector unchanged.',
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
        'Below the diagonal stands a 0, so the second product disappears: 2·5 − 7·0 = 10. For a triangular matrix only the diagonal counts. The 7 has no influence, so 2·7 = 14 uses the wrong number.',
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
        'Symmetric means that the table looks the same after swapping rows and columns. So the two numbers beside the diagonal must be equal, here 4 and 4. The pairs 4 and −4, or 2 and 3, are different. The diagonal itself can hold any numbers.',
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
        'For an orthogonal matrix QᵀQ = I. This says that Qᵀ undoes Q, which is just what an inverse does. So swapping rows and columns is enough. A turn or a mirror image can always be undone, so an inverse exists.',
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
        'If most entries are 0, you only store the few others and their positions. With 8 codes out of 10,000 per patient, that saves more than 99% of the space. The numbers themselves do not become more exact.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(2, 5),
        b = randInt(2, 6),
        x = randNonZero(-4, 4),
        y = randNonZero(-4, 4);
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return textProblem(
        `Diagonal matrix with ${a} and ${b} on the diagonal, times ${vectorText([x, y])}?`,
        vectorText([a * x, b * y]),
        [vectorText([b * x, a * y]), vectorText([a + x, b + y]), vectorText([a * x + b * y, 0])],
        `Each diagonal number works on one entry only: ${a}·${br(x)} = ${fmt(a * x)} and ${b}·${br(y)} = ${fmt(b * y)}. The zeros beside the diagonal mean that the two entries never mix, so nothing is added.`,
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
        `Start with the last line, because it has only one unknown: y = ${d * y}/${d} = ${y}. Put it into the first line: ${a}x = ${a * x + b * y} − ${b}·${y} = ${a * x}. Divide by ${a}: x = ${x}.`,
        [y, x + y, a * x],
      );
    },
    () => {
      const d = [randInt(1, 4), randInt(2, 5), randInt(2, 4)];
      return numberProblem(
        `An upper triangular matrix has the diagonal ${d.join(', ')}. What is its determinant?`,
        d[0] * d[1] * d[2],
        `In a triangular matrix every other product contains a 0, so only the diagonal counts: ${d.join('·')} = ${d[0] * d[1] * d[2]}. The numbers above the diagonal have no influence. Adding the diagonal gives the trace, not the determinant.`,
        [d[0] + d[1] + d[2], 0],
      );
    },
    () => {
      const n = randInt(3, 8);
      return numberProblem(
        `How many different numbers can a symmetric ${n} × ${n} matrix hold?`,
        (n * (n + 1)) / 2,
        `Numbers mirrored at the diagonal are equal, so count each pair once. The diagonal has ${n} numbers, and the part above it has ${n}·${n - 1}/2 = ${(n * (n - 1)) / 2}. Together that is ${n} + ${(n * (n - 1)) / 2} = ${(n * (n + 1)) / 2}. All ${n * n} would count the pairs twice.`,
        [n * n, (n * (n - 1)) / 2],
      );
    },
  ],
});
