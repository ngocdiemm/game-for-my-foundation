defineLesson({
  id: 'eigenvectors',
  label: 'Eigen',
  title: 'The arrow that does not turn',
  icon: '<path d="M6 28 34 6M34 6h-8M34 6v8M12 23.500l-1-5M12 23.500l5-.500"/>',
  goal: 'Find both eigenvector directions of 2 matrices, within 4 degrees. At most 1 mistake earns full stars.',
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
    why: 'High variance can come from age, scanner type or batch effects.',
  },
  sections: [
    [
      'Directions that do not turn',
      `A matrix usually turns a vector. Some special vectors keep their direction and only get longer or shorter. These are the <b>eigenvectors</b>. The stretch factor is the <b>eigenvalue</b> λ.
= A·v = λ·v
> A = ( 2 1 ; 1 2 ), v = (1, 1)
> A·v = (3, 3) = 3·v. So v is an eigenvector with λ = 3
> v = (1, −1) gives (1, −1), so λ = 1`,
    ],
    [
      'Find them for a 2 × 2 matrix',
      `A·v = λ·v means (A − λI)·v = 0 for a vector that is not zero. So A − λI must squash the plane, and its determinant is 0.
> det ( 2−λ 1 ; 1 2−λ ) = (2 − λ)² − 1 = 0
> 2 − λ = ±1, so λ = 1 or λ = 3
A quick check: the sum of the eigenvalues equals the diagonal sum (<b>trace</b>), here 4. The product equals the determinant, here 3.`,
    ],
    [
      'Symmetric matrices are friendly',
      `If A = Aᵀ, all eigenvalues are real numbers and the eigenvectors are at right angles. Then
= A = Q Λ Qᵀ
Q holds the eigenvectors, Λ (capital lambda) holds the eigenvalues on its diagonal. In words: rotate, stretch, rotate back.`,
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
    ],
    [
      'SVD: for every matrix',
      `Not every matrix has eigenvectors, but every matrix has a <b>singular value decomposition</b>:
= A = U Σ Vᵀ
U and V are orthonormal, Σ is diagonal with singular values σ₁ ≥ σ₂ ≥ ... ≥ 0. Keeping only the k largest gives the best possible rank-k approximation of A. PCA is the SVD of centred data.`,
    ],
    [
      'Repeating a matrix',
      `Aⁿ·v grows like λⁿ along each eigenvector. If the largest |λ| is above 1, values explode. If it is below 1, they vanish. The same happens to gradients in deep and recurrent networks.
> λ = 1.1 over 100 steps: 1.1¹⁰⁰ ≈ 13,781
> λ = 0.9 over 100 steps: 0.9¹⁰⁰ ≈ 0.00003`,
    ],
  ],
  problems: [
    () => {
      const l = randNonZero(-4, 5),
        v = [randNonZero(-3, 3), randNonZero(-3, 3)];
      return numberProblem(
        `A·v = ${vectorText([l * v[0], l * v[1]])} for v = ${vectorText(v)}. What is the eigenvalue?`,
        l,
        `${vectorText([l * v[0], l * v[1]])} is ${fmt(l)} times ${vectorText(v)}.`,
        [-l, l * v[0]],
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
        `(${a} − λ)² = ${b * b}, so λ = ${a} ± ${b}. Check: the sum ${2 * a} equals the trace.`,
      );
    },
    () => {
      const e = [randInt(5, 9), randInt(2, 4), 1],
        s = e.reduce((a, b) => a + b);
      return numberProblem(
        `The covariance matrix has eigenvalues ${e.join(', ')}. What share of the variance do the first two components explain?`,
        Math.round(((e[0] + e[1]) / s) * 100),
        `(${e[0]} + ${e[1]}) / ${s} = ${Math.round(((e[0] + e[1]) / s) * 100)}%.`,
        [Math.round((e[0] / s) * 100), Math.round((e[1] / s) * 100)],
        0,
        '%',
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
        `A·(0, 1) = (0, ${A[1][1]}), which is ${A[1][1]}·(0, 1). A diagonal matrix stretches along the axes.`,
      );
    },
  ],
  run(c) {
    const Q = [
      pick([
        [2, 1, 1, 2],
        [1, 1, 1, 1],
      ]),
      pick([
        [2, 0, 1, 1],
        [2, 1, 0, 1],
        [1, 2, 2, 1],
      ]),
    ];
    let k = 0,
      a = 10,
      miss = 0,
      fd = [],
      lk = 0;
    const mp = (M, x, y) => [M[0] * x + M[1] * y, M[2] * x + M[3] * y],
      eig = (M) => {
        const t = (M[0] + M[3]) / 2,
          s = Math.sqrt(t * t - (M[0] * M[3] - M[1] * M[2]));
        return [t + s, t - s].map((l) => {
          let v =
            Math.abs(M[1]) > 1e-9 ? [M[1], l - M[0]] : Math.abs(M[2]) > 1e-9 ? [l - M[3], M[2]] : [1, 0];
          if (Math.hypot(...v) < 1e-9) v = [0, 1];
          return {
            l,
            a: ((Math.atan2(v[1], v[0]) * 180) / Math.PI + 180) % 180,
          };
        });
      };
    let E = eig(Q[0]);
    const p = createPlane(c, 4, 'Pink: your vector x, always length 1.2. Blue: A·x.'),
      s1 = c.stat('Matrix'),
      s2 = c.stat('Found'),
      bx = createEl('div');
    c.ctl.prepend(bx);
    const dr = () => {
      const x = [1.2 * Math.cos((a * Math.PI) / 180), 1.2 * Math.sin((a * Math.PI) / 180)],
        y = mp(Q[k], ...x);
      p.draw(
        fd
          .map(
            (e) =>
              p.curve(
                (u) => Math.tan((e.a * Math.PI) / 180) * u,
                'var(--butter)',
                e.a > 89 && e.a < 91 ? -0.05 : -4,
                e.a > 89 && e.a < 91 ? 0.05 : 4,
                6,
              ) +
              (Math.abs(e.a - 90) < 1
                ? `<path d="M${p.sx(0)} 12V356" stroke="var(--butter)" stroke-width="6"/>`
                : ''),
          )
          .join('') +
          p.arrow(...y, 'var(--blue)', 'Ax', 0, 0, 5) +
          p.arrow(...x, 'var(--pink)', 'x', 0, 0, 5),
      );
      s1(k + 1 + '/2');
      s2(fd.length + '/2');
      bx.innerHTML =
        'A = ' +
        matrixHtml([
          [Q[k][0], Q[k][1]],
          [Q[k][2], Q[k][3]],
        ]);
    };
    const set = c.slider(
      'Direction of x',
      0,
      179,
      1,
      a,
      (v) => {
        a = v;
        dr();
      },
      (v) => v + '°',
    );
    c.btn(
      'This is an eigenvector',
      () => {
        if (lk) return;
        const e = E.find((e) => Math.min(Math.abs(e.a - a), 180 - Math.abs(e.a - a)) <= 4);
        if (!e) {
          miss++;
          return c.no('A·x still points in another direction. Both arrows must lie on one line.', 'think');
        }
        if (fd.includes(e)) return c.say('You have this direction already. Look for the other one.', 'think');
        fd.push(e);
        playSound('good');
        dr();
        c.say(
          `Yes. A stretches this direction by λ = ${fmt(e.l)}.${Math.abs(e.l) < 1e-9 ? ' It is squashed to zero.' : ''}`,
        );
        if (fd.length === 2) {
          if (k)
            return c.win(
              miss <= 1 ? 2 : 1,
              'Four eigenvectors found. Along these lines, a matrix acts like a simple number.',
            );
          lk = 1;
          c.after(1700, () => {
            k = 1;
            fd = [];
            lk = 0;
            E = eig(Q[1]);
            set(10);
            c.say('A new matrix. Its two directions need not be at a right angle.');
          });
        }
      },
      1,
    );
    c.say(
      'Turn x and watch where A sends it. For most directions A·x turns away. For two of them it does not.',
    );
    dr();
  },
});
