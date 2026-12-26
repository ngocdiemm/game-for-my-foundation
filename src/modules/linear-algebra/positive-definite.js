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
    why: 'It goes up in one direction and down in another.',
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
        'The 6 is split into two halves.',
      ),
    ],
    [
      'Bowl, saddle or dome',
      `Draw z = xᵀ·A·x above the plane.
- Positive definite: a bowl, always above 0
- Negative definite: a dome
- Indefinite: a saddle, up one way and down another
- Semidefinite: a valley with a flat direction`,
      checkQuestion('x² − y² is...', 'a saddle', ['a bowl', 'a dome'], 'It rises along x and falls along y.'),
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
        '5 − 9 = −4, so one eigenvalue is negative.',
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
        'It equals ‖X·v‖².',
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
        'The covariance of L·z is L·Lᵀ = A.',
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
      return numberProblem(
        `A has the rows (${a}, ${b}) and (${b}, ${d}). What is xᵀAx for x = ${vectorText([x, y])}?`,
        v,
        `${a}·${x * x} + 2·${b}·${x}·${fmt(y)} + ${d}·${y * y} = ${fmt(v)}.`,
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
        `${a} > 0 and the determinant is ${a * d} − ${b * b} = ${fmt(D)}${D > 0 ? ', which is positive' : ', which is not positive'}.`,
      );
    },
    () => {
      const b = randInt(1, 6) * 2,
        a = randInt(1, 4),
        d = randInt(1, 5);
      return numberProblem(
        `${a > 1 ? a : ''}x² + ${b}xy + ${d > 1 ? d : ''}y²: what is the entry off the diagonal of its symmetric matrix?`,
        b / 2,
        `Half of ${b}, because xy appears twice.`,
        [b, 2 * b],
      );
    },
  ],
});
