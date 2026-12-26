defineLesson({
  id: 'positive-definite',
  label: 'Definite',
  title: 'Matrices shaped like a bowl',
  icon: '<path d="M6 8c2 28 26 28 28 0"/><path d="M6 8c6 5 22 5 28 0-6-5-22-5-28 0Z"/>',
  idea: 'A symmetric matrix is <b>positive definite</b> if xᵀAx is positive for every x that is not zero. Its graph is a bowl, all eigenvalues are positive, and minimisation has one answer.',
  medical:
    'A covariance matrix can never give a negative variance. That is why it is always positive semidefinite.',
  formula: 'xᵀ·A·x > 0 for all x ≠ 0   ⇔   all λ > 0',
  code: `import numpy as np
A = np.array([[2., 1.], [1., 3.]])
print(np.linalg.eigvalsh(A))      # all positive?
print(np.linalg.cholesky(A))      # works only if A is positive definite`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise: 'For which values of b is ( 1 b ; b 4 ) positive definite?',
  quiz: {
    question: 'The Hessian of a loss has the eigenvalues 5 and −2. What is this point, if the gradient is 0?',
    options: ['A saddle', 'A minimum', 'A maximum'],
    why: 'The gradient is 0, so the ground is flat at this point. The eigenvalue 5 means that the loss bends upwards in one direction, and −2 that it bends downwards in another. Up one way and down the other is a saddle. A minimum cannot have a negative eigenvalue.',
  },
  sections: [
    [
      'Quadratic forms',
      `xᵀ·A·x turns a vector into one number, a mix of squares and products.
> A = ( 2 1 ; 1 3 ), x = (x, y)
> xᵀ·A·x = 2x² + 2xy + 3y²
The diagonal holds the numbers of the squares. The product xy gets both off-diagonal entries.`,
      checkQuestion(
        'Which matrix belongs to x² + 6xy + 5y²?',
        '( 1 3 ; 3 5 )',
        ['( 1 6 ; 6 5 )', '( 1 0 ; 0 5 )'],
        'The squares take the diagonal: 1 for x² and 5 for y². The product xy appears twice in xᵀ·A·x, once from each side of the diagonal. So the 6 is split into 3 + 3. Writing 6 in both places would give 12xy.',
      ),
    ],
    [
      'Bowl, saddle or dome',
      `Draw z = xᵀ·A·x above the plane.
- Positive definite: a bowl, always above 0
- Negative definite: a dome
- Indefinite: a saddle, up one way and down another
- Semidefinite: a valley with a flat direction`,
      checkQuestion(
        'x² − y² is...',
        'a saddle',
        ['a bowl', 'a dome'],
        'Walk along x: x² grows, so it goes up. Walk along y: −y² falls, so it goes down. A surface that rises one way and falls another is a saddle. A bowl would need a plus in front of both squares.',
      ),
    ],
    [
      'Four tests',
      `For a symmetric matrix these all say "positive definite":
- xᵀ·A·x > 0 for all x that are not zero
- all eigenvalues are positive
- all pivots are positive
- all upper left determinants are positive
> ( 2 1 ; 1 3 ): 2 > 0 and det = 5 > 0 ✓`,
      checkQuestion(
        'Is ( 1 3 ; 3 5 ) positive definite?',
        'No, its determinant is −4',
        ['Yes, all entries are positive', 'Yes, the diagonal is positive'],
        'The determinant is 1·5 − 3·3 = 5 − 9 = −4. It is the product of the two eigenvalues, so one of them is negative. Positive entries are not enough: for the vector (1, −0.5) the form gives 1 − 3 + 1.25 = −0.75.',
      ),
    ],
    [
      'Where they come from',
      `For any matrix X the product XᵀX is at least semidefinite:
= vᵀ·XᵀX·v = ‖X·v‖² ≥ 0
If the columns of X are independent, it is even positive definite. So least squares always has a bowl to walk down.`,
      checkQuestion(
        'Why can vᵀ·XᵀX·v never be negative?',
        'It is a squared length',
        ['X has only positive entries', 'v is a unit vector'],
        'Group the product as (X·v)ᵀ·(X·v). That is the vector X·v times itself, so a sum of squares, and squares are never below 0. The entries of X may well be negative, and v can have any length.',
      ),
    ],
    [
      'Cholesky: a square root',
      `Every positive definite matrix splits into A = L·Lᵀ with a lower triangular L.
> ( 4 2 ; 2 5 ) = ( 2 0 ; 1 2 ) · ( 2 1 ; 0 2 )
This is used to draw correlated random numbers: if z has independent standard normal entries, then L·z has covariance A.`,
      checkQuestion(
        'You need random numbers with covariance A. What do you multiply with standard normal draws?',
        'The Cholesky factor L of A',
        ['A itself', 'The inverse of A'],
        'The draws z have covariance I. After multiplying by L, the covariance is L·I·Lᵀ = L·Lᵀ, which is exactly A. With A itself you would get A·Aᵀ, and that is usually not A. L works like a square root of A.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 4),
        b = randInt(1, 3),
        d = randInt(1, 5),
        x = randInt(1, 3),
        y = randNonZero(-2, 2);
      const v = a * x * x + 2 * b * x * y + d * y * y;
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return numberProblem(
        `A has the rows (${a}, ${b}) and (${b}, ${d}). What is xᵀAx for x = ${vectorText([x, y])}?`,
        v,
        `The form is ${a}·x₁² + 2·${b}·x₁·x₂ + ${d}·x₂². Put in ${x} and ${fmt(y)}: ${a}·${x * x} + 2·${b}·${x}·${br(y)} + ${d}·${y * y} = ${a * x * x} + ${fmt(2 * b * x * y)} + ${d * y * y} = ${fmt(v)}. The mixed product counts twice, once for each ${b} in the matrix.`,
        [a * x * x + b * x * y + d * y * y, a * x * x + d * y * y],
      );
    },
    () => {
      const a = randInt(1, 5),
        b = randInt(1, 5),
        d = randInt(1, 6),
        D = a * d - b * b;
      return textProblem(
        `Is the matrix with rows (${a}, ${b}) and (${b}, ${d}) positive definite?`,
        D > 0 ? 'Yes' : 'No',
        [D > 0 ? 'No' : 'Yes', 'The entries are not enough to decide'],
        `Check the upper left determinants. The first is ${a}, above 0. The second is ${a}·${d} − ${b}·${b} = ${fmt(D)}. ${D > 0 ? 'It is positive too, so the test is passed and all eigenvalues are positive.' : D === 0 ? 'So one eigenvalue is 0. Positive definite needs every eigenvalue above 0.' : 'It is negative, so one eigenvalue is negative, although all entries are positive.'}`,
      );
    },
    () => {
      const b = randInt(1, 6) * 2,
        a = randInt(1, 4),
        d = randInt(1, 5);
      return numberProblem(
        `${a > 1 ? a : ''}x² + ${b}xy + ${d > 1 ? d : ''}y²: what is the entry off the diagonal of its symmetric matrix?`,
        b / 2,
        `A symmetric matrix has the same number in both places beside the diagonal, and both add to the xy term. So the ${b} is split in half: ${b}/2 = ${b / 2}. Writing ${b} in both places would give ${2 * b}xy.`,
        [b, 2 * b],
      );
    },
  ],
});
