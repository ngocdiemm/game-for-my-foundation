defineLesson({
  id: 'svd',
  label: 'SVD',
  title: 'The master key: singular values',
  icon: '<ellipse cx="20" cy="18" rx="15" ry="7" transform="rotate(-25 20 18)"/><path d="M20 18 33 12M20 18l-3-7"/>',
  idea: 'Every matrix is a turn, a stretch and another turn: <b>A = U·Σ·Vᵀ</b>. The singular values tell which directions matter, and keeping only the largest gives the best compression.',
  medical:
    'MRI images can be denoised by an SVD: large singular values carry structure, small ones mostly noise.',
  formula: 'A = U·Σ·Vᵀ = Σᵢ σᵢ·uᵢ·vᵢᵀ',
  code: `import numpy as np
A = np.random.rand(100, 80)
U, s, Vt = np.linalg.svd(A, full_matrices=False)
A5 = U[:, :5] * s[:5] @ Vt[:5]     # best rank-5 copy`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise: 'Load a greyscale image, keep 5, 20 and 50 singular values, and compare the results.',
  quiz: {
    question: 'A 100 × 100 matrix has the singular values 50, 20 and then only zeros. What is its rank?',
    options: ['2', '100', '70'],
    why: 'Each singular value that is not 0 stands for one direction that survives. Here these are 50 and 20, so there are 2 directions and the rank is 2. The size 100 is only the largest possible rank, and the sum 70 has no meaning here.',
  },
  sections: [
    [
      'A circle becomes an ellipse',
      `Apply a matrix to all points of the unit circle. You always get an ellipse (or a flat one). The half axes of the ellipse have the lengths σ₁ and σ₂, the singular values.
> ( 3 0 ; 0 1 ) gives an ellipse with half axes 3 and 1`,
      checkQuestion(
        'A maps the unit circle to a circle of radius 2. What are its singular values?',
        '2 and 2',
        ['4 and 4', '2 and 0'],
        'The singular values are the half axes of the image. A circle with radius 2 has the half axis 2 in every direction, so both are 2. A value of 0 would press the circle flat onto a line, and 4 is the full width.',
      ),
    ],
    [
      'Three simple steps',
      `= A = U·Σ·Vᵀ
- Vᵀ turns the input so that the special directions lie on the axes.
- Σ stretches each axis by σ.
- U turns the result into place.
U and V are orthogonal, Σ is diagonal. This works for every matrix, also for rectangular ones.`,
      checkQuestion(
        'Which part of U·Σ·Vᵀ changes lengths?',
        'Σ',
        ['U', 'Vᵀ'],
        'U and Vᵀ are orthogonal: they only turn or mirror, so every length stays the same. Only Σ multiplies the axes by the singular values. All stretching and shrinking happens there.',
      ),
      flowFigure({
        label: 'The three steps of the SVD',
        steps: ['x', 'Vᵀ: turn', 'Σ: stretch', 'U: turn', 'A·x'],
      }),
    ],
    [
      'Where the numbers come from',
      `AᵀA is symmetric and semidefinite. Its eigenvectors are the columns of V, and its eigenvalues are the squares of the singular values.
= σᵢ = √λᵢ(AᵀA)
> AᵀA has eigenvalues 9 and 4, so σ₁ = 3 and σ₂ = 2`,
      checkQuestion(
        'AᵀA has the eigenvalues 25 and 1. What are the singular values of A?',
        '5 and 1',
        ['25 and 1', '12.5 and 0.5'],
        'The eigenvalues of AᵀA are the squares of the singular values. So take roots: √25 = 5 and √1 = 1. Stopping at 25 forgets the root, and dividing by 2 is not the same as taking a root.',
      ),
    ],
    [
      'A sum of simple layers',
      `A is a sum of matrices with rank 1, sorted by importance:
= A = σ₁·u₁·v₁ᵀ + σ₂·u₂·v₂ᵀ + ...
Stop after k terms, and you have the best possible approximation with rank k. No other matrix of rank k is closer.`,
      checkQuestion(
        'Which terms do you keep for compression?',
        'Those with the largest singular values',
        ['The last ones', 'Every second one'],
        'Each term has the strength σ, because u and v have length 1. A large σ adds much to the matrix, a tiny one almost nothing. The terms are sorted, so the last ones are the weakest and can be left out first.',
      ),
    ],
    [
      'How much is saved?',
      `An m × n matrix has m·n numbers. A rank-k copy needs k·(m + n + 1).
> 1,000 × 800 image: 800,000 numbers
> k = 50: 50·1,801 = 90,050, about 11%
LoRA uses this idea: a large weight update is stored as a product of two thin matrices.`,
      checkQuestion(
        'Rank-1 copy of a 200 × 100 matrix: about how many numbers?',
        '301',
        ['20,000', '100'],
        'One layer needs the vector u with 200 numbers, the vector v with 100 numbers and one σ. Together that is 200 + 100 + 1 = 301. The full matrix has 200·100 = 20,000 numbers, so this copy is very small.',
      ),
    ],
    [
      'The pseudoinverse',
      `Turn, divide by the stretch, turn back:
= A⁺ = V·Σ⁺·Uᵀ
Here Σ⁺ holds 1/σ for every σ that is not 0. It gives the least squares solution, and if there are many, the shortest one. Very small σ are dangerous, because 1/σ is huge. So they are usually set to zero.`,
      checkQuestion(
        'Why drop tiny singular values in a pseudoinverse?',
        '1/σ would blow up the noise',
        ['They are always wrong', 'To make A symmetric'],
        'The pseudoinverse multiplies by 1/σ. For σ = 0.001 that is 1,000, so a small measurement error becomes 1,000 times larger. Setting this part to zero loses a little information but keeps the answer stable.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(3, 9),
        b = randInt(1, a - 1);
      return numberProblem(
        `AᵀA has the eigenvalues ${a * a} and ${b * b}. What is the largest singular value of A?`,
        a,
        `The eigenvalues of AᵀA are the squared singular values, so take the roots: √${a * a} = ${a} and √${b * b} = ${b}. The larger one is ${a}. Stopping at ${a * a} forgets the root.`,
        [a * a, a + b, b],
      );
    },
    () => {
      const m = pick([100, 200, 500]),
        n = pick([80, 100, 300]),
        k = randInt(2, 6) * 5;
      return numberProblem(
        `How many numbers does a rank-${k} copy of a ${m} × ${n} matrix need?`,
        k * (m + n + 1),
        `Each of the ${k} layers needs ${m} numbers for u, ${n} for v and 1 for σ, so ${m + n + 1}. Times ${k} layers: ${k}·${m + n + 1} = ${k * (m + n + 1)}. The full matrix would need ${m}·${n} = ${m * n} numbers.`,
        [m * n, k * m, k * (m + n) * 2],
      );
    },
    () => {
      const s = pick([
        [4, 2, 0, 0],
        [7, 3, 1, 0],
        [9, 0, 0, 0],
        [5, 4, 2, 1],
      ]);
      const r = s.filter(Boolean).length;
      return numberProblem(
        `The singular values are ${s.join(', ')}. What is the rank?`,
        r,
        `Each singular value above 0 stands for one independent direction. Here ${r} of the 4 values ${r === 1 ? 'is' : 'are'} above 0, so the rank is ${r}. The size of the values does not matter for this, only whether they are 0.`,
        [4 === r ? 3 : 4, s[0]],
      );
    },
    () => {
      const s = pick([
          [6, 3, 2],
          [4, 2, 2],
          [8, 4, 1],
        ]),
        t = s.reduce((a, x) => a + x * x, 0);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `Singular values ${s.join(', ')}. Which share of the total Σσ² does the first carry?`,
        (s[0] ** 2 / t) * 100,
        `Square the values first and add: ${s.map((x) => x * x).join(' + ')} = ${t}. The first one gives ${s[0] ** 2}, so its share is ${s[0] ** 2}/${t} ${eq((s[0] ** 2 / t) * 100, 0)}%. Without squaring, the share would come out too small.`,
        [(s[0] / (s[0] + s[1] + s[2])) * 100, 100 / 3],
        0,
        '%',
      );
    },
  ],
});
