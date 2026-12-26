defineLesson({
  id: 'eigenvectors',
  label: 'Eigen',
  title: 'The arrow that does not turn',
  icon: '<path d="M6 28 34 6M34 6h-8M34 6v8M12 23.500l-1-5M12 23.500l5-.500"/>',
  idea: 'An <b>eigenvector</b> keeps its direction under a matrix and is only stretched by its <b>eigenvalue</b>. The eigenvectors of a covariance matrix are the main directions of the data. That is <b>PCA</b>. The <b>SVD</b> extends the idea to every matrix.',
  medical:
    'PCA of genetic data separates people by ancestry. Studies include the first components in the model, so ancestry does not look like a disease effect.',
  formula: 'A·v = λ·v     C = QΛQᵀ     A = UΣVᵀ',
  code: `import numpy as np
Xc = X - X.mean(0)
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
explained = S**2 / np.sum(S**2)
scores = Xc @ Vt[:2].T       # data in the first two components`,
  reading: READ_MML_LINEAR_ALGEBRA,
  exercise:
    'Run PCA on the scikit-learn digits dataset. How many components keep 90% of the variance? Show some rebuilt digits.',
  quiz: {
    question:
      'The first principal component explains 95% of the variance. Is it the best feature for predicting disease?',
    options: [
      'Not necessarily, because PCA never looks at the labels',
      'Yes, always',
      'No, the last one is always better',
    ],
    why: 'PCA only looks at how widely the features spread, never at who is ill. A large spread can come from age, the scanner type or the laboratory. The signal for the disease may hide in a component with little variance, so you must test it with the labels.',
  },
  sections: [
    [
      'Directions that do not turn',
      `A matrix usually turns a vector. Some special vectors keep their direction and only get longer or shorter. These are the <b>eigenvectors</b>. The stretch factor is the <b>eigenvalue</b> λ.
= A·v = λ·v
> A = ( 2 1 ; 1 2 ), v = (1, 1)
> A·v = (3, 3) = 3·v. So v is an eigenvector with λ = 3
> v = (1, −1) gives (1, −1), so λ = 1`,
      checkQuestion(
        'A·v = 5·v. What does A do to v?',
        'It makes v 5 times longer',
        ['It turns v by 5°', 'It adds 5 to every entry'],
        'A·v = 5·v says that the result is 5 times the old vector. The direction stays the same and the length grows by the factor 5. A turn would change the direction, and adding 5 to every entry is not a multiplication.',
      ),
    ],
    [
      'Find them for a 2 × 2 matrix',
      `A·v = λ·v means (A − λI)·v = 0 for a vector that is not zero. So A − λI must squash the plane, and its determinant is 0.
> det ( 2−λ 1 ; 1 2−λ ) = (2 − λ)² − 1 = 0
> 2 − λ = ±1, so λ = 1 or λ = 3
A quick check: the sum of the eigenvalues equals the diagonal sum (<b>trace</b>), here 4. The product equals the determinant, here 3.`,
      checkQuestion(
        'A 2 × 2 matrix has trace 5 and determinant 6. What are its eigenvalues?',
        '2 and 3',
        ['1 and 5', '1 and 6'],
        'The eigenvalues must add up to the trace 5 and multiply to the determinant 6. For 2 and 3: 2 + 3 = 5 and 2·3 = 6. The pair 1 and 5 adds up to 6, and 1 and 6 adds up to 7, so both fail.',
      ),
    ],
    [
      'Symmetric matrices are friendly',
      `If A = Aᵀ, all eigenvalues are real numbers and the eigenvectors are at right angles. Then
= A = Q Λ Qᵀ
Q holds the eigenvectors, Λ (capital lambda) holds the eigenvalues on its diagonal. In words: rotate, stretch, rotate back.`,
      checkQuestion(
        'What is special about a symmetric matrix?',
        'Its eigenvectors are at right angles',
        ['It has no eigenvalues', 'Its eigenvalues are all 1'],
        'When A = Aᵀ, you can always find eigenvectors at right angles to each other, and all eigenvalues are real numbers. So the matrix only stretches along such axes. The eigenvalues can have any size and need not be 1.',
      ),
    ],
    [
      'PCA: the main directions of data',
      `<b>Principal component analysis</b> asks: along which direction do the data vary most?
- Centre the data: subtract the mean of each column.
- Compute the covariance matrix C = XᵀX / (n − 1).
- Its eigenvector with the largest eigenvalue is the first principal component.
- The eigenvalue is the variance along that direction.
> Eigenvalues 6, 3 and 1. The first component explains 6/10 = 60% of the variance
Keep the first few components and you compress the data with little loss. Scale features first if their units differ.`,
      checkQuestion(
        'What is the first step of PCA?',
        'Subtract the mean of every column',
        ['Compute the labels', 'Delete the smallest feature'],
        'PCA looks for the spread around the centre of the data. If you do not subtract the mean, the first direction mostly points from the origin to the mean and says little about the spread. Labels are never used in PCA.',
      ),
    ],
    [
      'SVD: for every matrix',
      `Not every matrix has eigenvectors, but every matrix has a <b>singular value decomposition</b>:
= A = U Σ Vᵀ
U and V are orthonormal, Σ is diagonal with singular values σ₁ ≥ σ₂ ≥ ... ≥ 0. Keeping only the k largest gives the best possible rank-k approximation of A. PCA is the SVD of centred data.`,
      checkQuestion(
        'Which matrices have a singular value decomposition?',
        'All of them',
        ['Only square ones', 'Only symmetric ones'],
        'Every table of numbers has an SVD, whatever its shape. Eigenvectors need a square matrix. In the SVD, U and V can have different sizes, one for the outputs and one for the inputs. That makes it so useful for data tables.',
      ),
    ],
    [
      'Repeating a matrix',
      `Aⁿ·v grows like λⁿ along each eigenvector. If the largest |λ| is above 1, values explode. If it is below 1, they vanish. The same happens to gradients in deep and recurrent networks.
> λ = 1.1 over 100 steps: 1.1¹⁰⁰ ≈ 13,781
> λ = 0.9 over 100 steps: 0.9¹⁰⁰ ≈ 0.00003`,
      checkQuestion(
        'The largest |λ| of A is 0.5. What happens to Aⁿ·v for large n?',
        'It goes to 0',
        ['It explodes', 'It stays the same length'],
        'Each step multiplies every eigenvector part by at most 0.5 in size. After 10 steps the factor is 0.5¹⁰ ≈ 0.001, and it keeps falling towards 0. The values would explode only if some |λ| were above 1.',
      ),
    ],
  ],
  problems: [
    () => {
      const l = randNonZero(-4, 5),
        v = [randNonZero(-3, 3), randNonZero(-3, 3)];
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return numberProblem(
        `A·v = ${vectorText([l * v[0], l * v[1]])} for v = ${vectorText(v)}. What is the eigenvalue?`,
        l,
        `An eigenvalue is the factor between v and A·v. Compare the first numbers: ${fmt(l * v[0])}/${br(v[0])} = ${fmt(l)}. The second numbers give the same factor: ${fmt(l * v[1])}/${br(v[1])} = ${fmt(l)}. So A·v is ${fmt(l)} times v.`,
        [-l, l * v[0]],
      );
    },
    () => {
      const A = [
        [randInt(1, 4), 0],
        [0, randInt(5, 8)],
      ];
      return textProblem(
        `Which vector is an eigenvector of ${matrixHtml(A)}?`,
        '(0, 1)',
        ['(1, 1)', '(1, 2)', '(2, −1)'],
        `A·(0, 1) = (0, ${A[1][1]}) = ${A[1][1]}·(0, 1), so the direction stays the same. The two axes are stretched by different factors, ${A[0][0]} and ${A[1][1]}. That is why a slanted vector turns: (1, 1) goes to (${A[0][0]}, ${A[1][1]}).`,
      );
    },
    () => {
      const e = [randInt(5, 9), randInt(2, 4), 1],
        s = e.reduce((a, b) => a + b);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `The covariance matrix has eigenvalues ${e.join(', ')}. What share of the variance do the first two components explain?`,
        Math.round(((e[0] + e[1]) / s) * 100),
        `Each eigenvalue is the variance along its component. Together they are ${e.join(' + ')} = ${s}, and the first two hold ${e[0]} + ${e[1]} = ${e[0] + e[1]}. So the share is ${e[0] + e[1]}/${s} ${eq(((e[0] + e[1]) / s) * 100, 0)}%. The total must include the last eigenvalue too.`,
        [Math.round((e[0] / s) * 100), Math.round((e[1] / s) * 100)],
        0,
        '%',
      );
    },
    () => {
      const a = randInt(1, 5),
        b = randInt(1, 3);
      return textProblem(
        `What are the eigenvalues of ${matrixHtml([
          [a, b],
          [b, a],
        ])}?`,
        `${fmt(a - b)} and ${a + b}`,
        [`${a} and ${b}`, `${a} and ${a}`, `${fmt(-a - b)} and ${fmt(b - a)}`, `0 and ${2 * a + 1}`],
        `The determinant of A − λI must be 0: (${a} − λ)² − ${b * b} = 0. So ${a} − λ is ${b} or −${b}, which gives λ = ${fmt(a - b)} or ${a + b}. Check: their sum is ${2 * a}, the same as the trace ${a} + ${a}.`,
      );
    },
  ],
});
