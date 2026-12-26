defineLesson({
  id: 'matrices',
  label: 'Matrices',
  title: 'Move the plane',
  icon: '<path d="M10 5H6v24h4M30 5h4v24h-4M14 12h3M23 12h3M14 22h3M23 22h3"/>',
  goal: 'Find the matrix that turns the pink flag into the dashed one, 3 times. At most 2 wrong checks earns full stars.',
  idea: 'A <b>matrix</b> is an action on space. Its columns show where the basis vectors land, and everything else follows. A neural network layer is a matrix followed by a simple bend.',
  medical:
    'Aligning two brain scans of the same patient uses a matrix that rotates, scales and shears one image onto the other.',
  formula: 'A·x = x₁·(column 1) + x₂·(column 2)',
  code: `import numpy as np
A = np.array([[0, -1],
              [1,  0]])      # turn 90 degrees left
A @ np.array([3, 1])         # [-1, 3]`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise:
    'Write the matrix that rotates by angle θ. Check that rotating by 30° three times equals rotating by 90° once.',
  quiz: {
    question: 'The columns of A are (2, 0) and (0, 3). Where does (1, 1) go?',
    options: ['(2, 3)', '(3, 2)', '(5, 5)'],
    why: '1·(2, 0) + 1·(0, 3) = (2, 3).',
  },
  sections: [
    [
      'A table of numbers',
      `A <b>matrix</b> is a table with rows and columns. A 2 × 3 matrix has 2 rows and 3 columns, always rows first. The entry Aᵢⱼ sits in row i and column j. A dataset is a matrix too: one row per patient, one column per feature.`,
    ],
    [
      'Matrix times vector',
      `Take the dot product of every row with the vector.
= ( a  b ; c  d ) · (x, y) = (a·x + b·y, c·x + d·y)
> Rows (2, 1) and (0, 3), vector (4, 5)
> First: 2·4 + 1·5 = 13. Second: 0·4 + 3·5 = 15
> The result is (13, 15)
An m × n matrix takes a vector with n numbers and returns one with m numbers.`,
    ],
    [
      'The second view: mixing columns',
      `The same result is a combination of the columns: x times the first column plus y times the second column. So the columns tell you <b>where the basis vectors land</b>. The first column is where (1, 0) goes, the second is where (0, 1) goes.`,
    ],
    [
      'A matrix moves space',
      `Think of a matrix as an action on the whole plane. Straight lines stay straight, and the origin stays fixed.
- ( 2 0 ; 0 2 ) doubles every length
- ( −1 0 ; 0 1 ) mirrors left and right
- ( 0 −1 ; 1 0 ) turns by 90° to the left
- ( 1 1 ; 0 1 ) shears, like pushing a stack of cards
- ( 1 0 ; 0 1 ) is the <b>identity</b> I. It changes nothing.`,
    ],
    [
      'Transpose',
      `Aᵀ swaps rows and columns. A 2 × 3 matrix becomes 3 × 2. A matrix with A = Aᵀ is <b>symmetric</b>. Covariance matrices are symmetric.`,
    ],
    [
      'A neural network layer',
      `= h = activation( W·x + b )
W is a matrix with one row for each neuron. A layer from 784 inputs to 100 neurons has a W with 100 rows and 784 columns, so 78,400 weights, plus 100 biases. The matrix turns and stretches the data, the activation bends it.`,
    ],
  ],
  problems: [
    () => {
      const A = [
          [randInt(-3, 4), randInt(-3, 4)],
          [randInt(-3, 4), randInt(-3, 4)],
        ],
        x = [randInt(-3, 4), randInt(-3, 4)],
        r = A.map((a) => a[0] * x[0] + a[1] * x[1]),
        t = [A[0][0] * x[0] + A[1][0] * x[1], A[0][1] * x[0] + A[1][1] * x[1]];
      return textProblem(
        `${matrixHtml(A)} times ${vectorText(x)} = ?`,
        vectorText(r),
        [
          vectorText(t),
          vectorText([A[0][0] * x[0], A[1][1] * x[1]]),
          vectorText([r[1], r[0]]),
          vectorText([r[0] + 1, r[1]]),
          vectorText([r[0], r[1] - 1]),
        ],
        `Row 1: ${fmt(A[0][0])}·(${fmt(x[0])}) + ${fmt(A[0][1])}·(${fmt(x[1])}) = ${fmt(r[0])}. Row 2 gives ${fmt(r[1])}.`,
      );
    },
    () => {
      const m = randInt(2, 5),
        n = randInt(2, 5);
      return textProblem(
        `A is a ${m} × ${n} matrix. How many numbers must x have so that A·x works, and how many come out?`,
        `${n} in, ${m} out`,
        [`${m} in, ${n} out`, `${m} in, ${m} out`, `${n} in, ${n} out`, `${m * n} in, 1 out`],
        `Every row has ${n} entries and needs a partner for each. There are ${m} rows, so ${m} results.`,
      );
    },
    () => {
      const i = randInt(3, 20) * 10,
        o = randInt(2, 9) * 10;
      return numberProblem(
        `A layer maps ${i} inputs to ${o} neurons, with biases. How many parameters does it have?`,
        i * o + o,
        `Weights: ${i}·${o} = ${i * o}. One bias per neuron: ${o}. Total ${i * o + o}.`,
        [i * o, i + o, i * o + i],
      );
    },
    () => {
      const q = pick([
        [
          [
            [0, -1],
            [1, 0],
          ],
          'Turns by 90° to the left',
        ],
        [
          [
            [-1, 0],
            [0, 1],
          ],
          'Mirrors left and right',
        ],
        [
          [
            [3, 0],
            [0, 3],
          ],
          'Makes everything 3 times longer',
        ],
        [
          [
            [1, 0],
            [0, 0],
          ],
          'Flattens everything onto the x axis',
        ],
      ]);
      return textProblem(
        `What does ${matrixHtml(q[0])} do to the plane?`,
        q[1],
        [
          'Turns by 90° to the left',
          'Mirrors left and right',
          'Makes everything 3 times longer',
          'Flattens everything onto the x axis',
        ],
        'Read the columns: they show where (1, 0) and (0, 1) land.',
      );
    },
  ],
  run(c) {
    const S = [
        [0, 0],
        [0, 2],
        [1.3, 1.5],
        [0, 1],
      ],
      Q = [
        pick([
          [2, 0, 0, 1],
          [-1, 0, 0, 1],
          [1, 0, 0, -1],
        ]),
        pick([
          [0, -1, 1, 0],
          [0, 1, -1, 0],
        ]),
        pick([
          [1, 1, 0, 2],
          [2, -1, 0, 1],
          [1, 0, 1, 2],
        ]),
      ];
    let k = 0,
      m = [1, 0, 0, 1],
      miss = 0,
      lk = 0;
    const p = createPlane(
        c,
        5,
        'Column 1 (pink arrow) is where (1, 0) lands. Column 2 (blue arrow) is where (0, 1) lands.',
      ),
      s1 = c.stat('Round'),
      bx = createEl('div');
    c.ctl.prepend(bx);
    const mp = (M, q) => [M[0] * q[0] + M[1] * q[1], M[2] * q[0] + M[3] * q[1]],
      sh = (M, st) =>
        `<path d="${S.map((q, i) => {
          const r = mp(M, q);
          return (i ? 'L' : 'M') + p.sx(r[0]) + ' ' + p.sy(r[1]);
        }).join('')}" ${st}/>`;
    const dr = () => {
      p.draw(
        sh(
          m,
          'fill="var(--pink-mid)" opacity=".7" stroke="var(--pink)" stroke-width="4" stroke-linejoin="round"',
        ) +
          sh(
            Q[k],
            'fill="none" stroke="var(--ink)" stroke-width="4" stroke-dasharray="8 6" stroke-linejoin="round"',
          ) +
          p.arrow(m[0], m[2], 'var(--pink)') +
          p.arrow(m[1], m[3], 'var(--blue)'),
      );
      s1(k + 1 + '/3');
      bx.innerHTML =
        'A = ' +
        matrixHtml([
          [m[0], m[1]],
          [m[2], m[3]],
        ]);
    };
    const st = ['a (column 1, x)', 'b (column 2, x)', 'c (column 1, y)', 'd (column 2, y)'].map((t, i) =>
      c.slider(t, -2, 2, 1, m[i], (v) => {
        m[i] = v;
        dr();
      }),
    );
    c.btn(
      'Check',
      () => {
        if (lk) return;
        if (m.some((v, i) => v !== Q[k][i])) {
          miss++;
          return c.no(
            'The pole of the flag is the vertical direction, so it shows column 2. Set b and d first, then column 1.',
            'think',
          );
        }
        if (k === 2)
          return c.win(miss <= 2 ? 2 : 1, 'You built three transformations by placing two arrows each time.');
        lk = 1;
        playSound('good');
        c.say(k ? 'A rotation needs no stretch at all.' : 'Correct. Next, a turn.');
        c.after(1100, () => {
          k++;
          lk = 0;
          m = [1, 0, 0, 1];
          st.forEach((f, i) => f([1, 0, 0, 1][i]));
        });
      },
      1,
    );
    c.say(
      'The pink flag starts where the identity matrix leaves it. Change the four numbers until it covers the dashed flag.',
    );
    dr();
  },
});
