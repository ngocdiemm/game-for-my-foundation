defineLesson({
  id: 'determinant',
  label: 'Rank',
  title: 'Area and collapse',
  icon: '<path d="M6 28 14 8h20l-8 20Z"/>',
  goal: 'Place column 2 to get the right determinant in 4 tasks. At most 1 mistake earns full stars.',
  idea: 'The <b>determinant</b> measures how a matrix changes area. Zero means collapse: the columns are dependent, the <b>rank</b> drops and information is lost for good.',
  medical:
    'If two lab values always move together, the data matrix is nearly rank-deficient. Regression weights then become huge and unstable.',
  formula: `det ${matrixHtml([
    ['a', 'b'],
    ['c', 'd'],
  ])} = a·d − b·c`,
  code: `import numpy as np
A = np.array([[1, 2], [2, 4]])
np.linalg.det(A)             # 0.0
np.linalg.matrix_rank(A)     # 1`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise:
    'Create a data matrix where one column is the sum of two others. Compute its rank, then add tiny noise and compute it again.',
  quiz: {
    question: 'A 3 × 3 matrix has rank 2. What does it do to space?',
    options: ['It flattens 3D space onto a plane', 'It rotates space', 'It doubles all volumes'],
    why: 'Two independent output directions remain, so the volume becomes 0.',
  },
  sections: [
    [
      'How much does area grow?',
      `A matrix moves the unit square, with area 1, to a parallelogram. The <b>determinant</b> is the area of that parallelogram.
= det ( a b ; c d ) = a·d − b·c
> det ( 3 1 ; 0 2 ) = 3·2 − 1·0 = 6. Every area becomes 6 times larger`,
    ],
    [
      'What the sign says',
      `A negative determinant means that the plane was flipped over, like a mirror image. The size of the area is the absolute value.`,
    ],
    [
      'Zero is special',
      `If the determinant is 0, the parallelogram is flat. The plane was squashed onto a line or a point.
- The matrix has no inverse.
- The columns lie on one line.
- Information is lost: many inputs give the same output.`,
    ],
    [
      'Linear independence',
      `Vectors are <b>independent</b> if none of them is a combination of the others. Each one adds a new direction.
> (1, 2) and (2, 4): dependent, the second is twice the first
> (1, 2) and (2, 1): independent
In data, height in cm and height in inches are dependent columns. One of them is useless and makes regression unstable.`,
    ],
    [
      'Rank',
      `The <b>rank</b> of a matrix is the number of independent columns. It equals the number of independent rows. It is the dimension of everything the matrix can output.
> ( 1 2 ; 2 4 ) has rank 1
> A dataset with 50 columns and rank 10 really has only 10 different directions
<b>Low-rank</b> matrices need few numbers. LoRA, a popular way to fine-tune language models, adds only a low-rank update to the big weight matrices.`,
    ],
    [
      'Useful facts',
      `= det(A·B) = det(A)·det(B)     det(I) = 1     det(A⁻¹) = 1/det(A)
Generative models called normalizing flows use the determinant to track how a transformation stretches probability.`,
    ],
  ],
  problems: [
    () => {
      const m = [
          [randInt(-3, 5), randInt(-3, 5)],
          [randInt(-3, 5), randInt(-3, 5)],
        ],
        D = m[0][0] * m[1][1] - m[0][1] * m[1][0];
      return numberProblem(
        `det ${matrixHtml(m)} = ?`,
        D,
        `a·d − b·c = ${fmt(m[0][0] * m[1][1])} − (${fmt(m[0][1] * m[1][0])}) = ${fmt(D)}.`,
        [m[0][0] * m[1][1] + m[0][1] * m[1][0], -D],
      );
    },
    () => {
      const u = [randNonZero(-3, 4), randNonZero(-3, 4)],
        k = randInt(2, 3),
        dep = random() < 0.5,
        v = dep ? [u[0] * k, u[1] * k] : [u[0] * k, u[1] * k + 1];
      return textProblem(
        `What is the rank of ${matrixHtml([
          [u[0], v[0]],
          [u[1], v[1]],
        ])}?`,
        dep ? 1 : 2,
        [dep ? 2 : 1, 0, 4],
        dep
          ? `The second column is ${k} times the first, so there is only one direction.`
          : `det = ${fmt(u[0] * v[1] - v[0] * u[1])}, not zero, so both columns are independent.`,
      );
    },
    () => {
      const a = randInt(2, 5),
        b = randNonZero(-4, 4);
      return numberProblem(
        `det(A) = ${a} and det(B) = ${fmt(b)}. What is det(A·B)?`,
        a * b,
        `Areas are scaled one after the other: ${a}·(${fmt(b)}) = ${fmt(a * b)}.`,
        [a + b, a - b],
      );
    },
    () => {
      const d = pick([-1, 1]) * randInt(2, 6);
      return textProblem(
        `A has determinant ${fmt(d)}. What happens to a shape with area 2?`,
        `Its area becomes ${2 * Math.abs(d)}${d < 0 ? ', and it is mirrored' : ''}`,
        [
          `Its area becomes ${2 * Math.abs(d)}${d < 0 ? '' : ', and it is mirrored'}`,
          `Its area becomes ${2 + Math.abs(d)}`,
          'Its area stays 2',
        ],
        'Multiply the area by |det|. A negative sign means a flip.',
      );
    },
  ],
  run(c) {
    const u = pick([
        [3, 1],
        [2, 1],
        [3, -1],
      ]),
      Q = [
        ['Make the area of the parallelogram exactly 6, without flipping (determinant 6).', 6],
        ['Make the columns dependent (determinant 0), but do not use the zero vector.', 0],
        ['Flip the plane: determinant −4.', -4],
        ['Determinant 6 again, with a different second column than before.', 6],
      ].map((q) => [...q]);
    let k = 0,
      v = [0, 2],
      miss = 0,
      lk = 0,
      old = '';
    const p = createPlane(c, 5),
      s1 = c.stat('Task'),
      q = createEl('p', 'qt'),
      bx = createEl('div');
    c.stage.prepend(q);
    c.ctl.prepend(bx);
    const D = () => u[0] * v[1] - v[0] * u[1];
    const dr = () => {
      p.draw(
        `<path d="M${p.sx(0)} ${p.sy(0)}L${p.sx(u[0])} ${p.sy(u[1])}L${p.sx(u[0] + v[0])} ${p.sy(u[1] + v[1])}L${p.sx(v[0])} ${p.sy(v[1])}Z" fill="${D() < 0 ? 'var(--blue-mid)' : 'var(--pink-soft)'}" opacity=".8"/>` +
          p.arrow(...u, 'var(--pink)', 'col 1') +
          p.arrow(...v, 'var(--blue)', 'col 2'),
      );
      s1(k + 1 + '/4');
      q.textContent = Q[k][0];
      bx.innerHTML =
        'A = ' +
        matrixHtml([
          [u[0], v[0]],
          [u[1], v[1]],
        ]);
    };
    c.slider('Column 2, x', -4, 4, 1, v[0], (a) => {
      v[0] = a;
      dr();
    });
    c.slider('Column 2, y', -4, 4, 1, v[1], (a) => {
      v[1] = a;
      dr();
    });
    c.btn(
      'Check',
      () => {
        if (lk) return;
        const d = D();
        if (!v[0] && !v[1])
          return c.no('The zero vector is not allowed. Find an arrow on the same line as column 1.', 'think');
        if (d !== Q[k][1]) {
          miss++;
          return c.no(
            `Your determinant is ${u[0]}·(${fmt(v[1])}) − (${fmt(v[0])})·(${fmt(u[1])}) = ${fmt(d)}. You need ${fmt(Q[k][1])}.`,
            'think',
          );
        }
        if (k === 3 && v.join() === old)
          return c.no(
            'That is the column you used in task 1. Slide it along the direction of column 1.',
            'think',
          );
        if (!k) old = v.join();
        if (k === 3)
          return c.win(
            miss <= 1 ? 2 : 1,
            'Many different matrices share one determinant. Shearing never changes the area.',
          );
        lk = 1;
        playSound('good');
        c.say(
          [
            'Area 6.',
            'Collapsed. This matrix has no inverse.',
            'Flipped. The colour changed because the orientation did.',
          ][k],
        );
        c.after(1100, () => {
          k++;
          lk = 0;
          dr();
        });
      },
      1,
    );
    c.say('Column 1 is fixed. Calculate a·d − b·c for your choice of column 2.');
    dr();
  },
});
