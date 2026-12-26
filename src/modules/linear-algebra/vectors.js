defineLesson({
  id: 'vectors',
  label: 'Vectors',
  title: 'Reach the target',
  icon: '<path d="M6 28 30 8M30 8h-9M30 8v9M6 28h12"/>',
  goal: 'Combine two vectors to reach 3 targets exactly. At most 2 wrong checks earns full stars.',
  idea: 'A <b>vector</b> is a list of numbers and also an arrow. Scaling and adding vectors gives <b>linear combinations</b>, and everything you can reach is the <b>span</b>. A model represents every patient, image or word as a vector.',
  medical:
    'A gene expression profile is a vector with about 20,000 numbers. Patients with similar disease activity lie close together.',
  formula: 'w = a·u + b·v     ‖v‖ = √(Σ vᵢ²)',
  code: `import numpy as np
u, v = np.array([2, 1]), np.array([-1, 2])
w = 3 * u - 1 * v
np.linalg.norm(w)          # length`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise:
    'Write 3 patients as vectors with 4 features. Compute all distances. Then change glucose from mmol/L to mg/dL and compute again. What happened?',
  quiz: {
    question: 'u = (1, 3) and v = (−2, −6). What is their span?',
    options: ['A line', 'The whole plane', 'A single point'],
    why: 'v = −2·u, so both arrows lie on the same line.',
  },
  sections: [
    [
      'A list of numbers',
      `A <b>vector</b> is an ordered list of numbers. A patient can be a vector: v = (age, blood pressure, glucose) = (54, 130, 6.1). The count of numbers is the <b>dimension</b>. This patient lives in ℝ³, the space of all vectors with 3 real numbers.
A small greyscale image with 28 × 28 pixels is a vector with 784 numbers. A word in a language model is a vector with hundreds or thousands of numbers.`,
    ],
    [
      'An arrow',
      `With 2 numbers you can draw it. v = (3, 2) is an arrow that goes 3 to the right and 2 up. Two arrows with the same length and direction are the same vector, wherever you draw them.`,
    ],
    [
      'Add and scale',
      `Work on each position separately.
= (a, b) + (c, d) = (a + c, b + d)     k·(a, b) = (k·a, k·b)
> (1, 2) + (3, −1) = (4, 1)
> 2·(1, 2) = (2, 4), the same direction and twice as long
> −1·(1, 2) = (−1, −2), the opposite direction
To add arrows, put the tail of the second one on the tip of the first.`,
    ],
    [
      'Length',
      `Pythagoras gives the length, called the <b>norm</b>:
= ‖v‖ = √( v₁² + v₂² + ... + vₙ² )
> ‖(3, 4)‖ = √(9 + 16) = 5
Divide a vector by its length and you get a <b>unit vector</b> of length 1. The distance between two patients is ‖u − v‖. The L1 norm |v₁| + |v₂| + ... is a common alternative.`,
    ],
    [
      'Linear combinations',
      `Take some vectors, scale them, add them up:
= w = a·u + b·v
The set of everything you can reach is the <b>span</b>. In the plane, two arrows that do not lie on one line reach every point. Two arrows on the same line reach only that line.`,
    ],
    [
      'Basis',
      `A <b>basis</b> is a smallest set of vectors that reaches everything. The standard basis of the plane is e₁ = (1, 0) and e₂ = (0, 1), because (3, 2) = 3·e₁ + 2·e₂. Other bases describe the same point with other numbers. Finding a <b>better basis</b> for data is the idea behind PCA and learned embeddings.`,
    ],
  ],
  problems: [
    () => {
      const u = [randInt(-5, 5), randInt(-5, 5)],
        v = [randInt(-5, 5), randInt(-5, 5)],
        k = randInt(2, 3);
      return textProblem(
        `u = ${vectorText(u)}, v = ${vectorText(v)}. What is u + ${k}v?`,
        vectorText([u[0] + k * v[0], u[1] + k * v[1]]),
        [
          vectorText([u[0] + v[0], u[1] + v[1]]),
          vectorText([k * (u[0] + v[0]), k * (u[1] + v[1])]),
          vectorText([u[0] - k * v[0], u[1] - k * v[1]]),
          vectorText([u[0] + k * v[0] + 1, u[1] + k * v[1]]),
        ],
        `Scale v first: ${vectorText([k * v[0], k * v[1]])}. Then add position by position.`,
      );
    },
    () => {
      const t = pick([
          [3, 4, 5],
          [6, 8, 10],
          [5, 12, 13],
          [8, 6, 10],
        ]),
        s = [pick([-1, 1]), pick([-1, 1])];
      return numberProblem(
        `What is the length of ${vectorText([t[0] * s[0], t[1] * s[1]])}?`,
        t[2],
        `√(${t[0] ** 2} + ${t[1] ** 2}) = √${t[2] ** 2} = ${t[2]}. Signs vanish when you square.`,
        [t[0] + t[1], t[2] ** 2],
      );
    },
    () => {
      const a = [randInt(0, 6), randInt(0, 6)],
        p = pick([
          [3, 4],
          [4, 3],
          [-3, 4],
        ]);
      return numberProblem(
        `How far apart are the points ${vectorText(a)} and ${vectorText([a[0] + p[0], a[1] + p[1]])}?`,
        5,
        `The difference is ${vectorText(p)}. Its length is √(9 + 16) = 5.`,
        [7, Math.abs(p[0] + p[1]), 25],
      );
    },
    () => {
      const k = randNonZero(-3, 3),
        u = [randNonZero(-3, 3), randNonZero(-3, 3)];
      const kk = k === 1 ? 2 : k;
      return textProblem(
        `Can ${vectorText(u)} and ${vectorText([u[0] * kk, u[1] * kk])} together reach every point of the plane?`,
        'No, they lie on one line',
        ['Yes, two vectors always can', 'Yes, because neither is zero', 'No, you always need three'],
        `The second is ${fmt(kk)} times the first, so it adds no new direction.`,
      );
    },
  ],
  run(c) {
    const B = shuffle([
      [
        [2, 1],
        [-1, 2],
      ],
      [
        [1, 2],
        [2, -1],
      ],
      [
        [1, -1],
        [1, 2],
      ],
      [
        [2, 1],
        [1, -1],
      ],
    ]);
    let k = 0,
      a = 1,
      b = 1,
      miss = 0,
      T,
      lk = 0;
    const p = createPlane(c, 8),
      s1 = c.stat('Target'),
      s2 = c.stat('a·u + b·v');
    const mk = () => {
      let q;
      do q = [randNonZero(-3, 3), randNonZero(-3, 3)];
      while (
        Math.abs(q[0] * B[k][0][0] + q[1] * B[k][1][0]) > 7 ||
        Math.abs(q[0] * B[k][0][1] + q[1] * B[k][1][1]) > 7 ||
        (q[0] === 1 && q[1] === 1)
      );
      T = [q[0] * B[k][0][0] + q[1] * B[k][1][0], q[0] * B[k][0][1] + q[1] * B[k][1][1]];
    };
    const w = () => [a * B[k][0][0] + b * B[k][1][0], a * B[k][0][1] + b * B[k][1][1]],
      dr = () => {
        const [u, v] = B[k],
          q = w();
        p.draw(
          `<path d="M${p.sx(T[0]) - 11} ${p.sy(T[1])}h22M${p.sx(T[0])} ${p.sy(T[1]) - 11}v22" stroke="var(--peach)" stroke-width="5"/>` +
            p.arrow(...u, 'var(--pink-mid)', 'u') +
            p.arrow(...v, 'var(--blue-mid)', 'v') +
            p.arrow(a * u[0], a * u[1], 'var(--pink)') +
            p.arrow(q[0], q[1], 'var(--blue)', '', a * u[0], a * u[1]) +
            dot(p.sx(q[0]), p.sy(q[1]), 6, 'var(--ink)'),
        );
        s1(`${k + 1}/3: ${vectorText(T)}`);
        s2(vectorText(q));
      };
    const sa = c.slider('a (scales u)', -4, 4, 1, a, (v) => {
        a = v;
        if (T) dr();
      }),
      sb = c.slider('b (scales v)', -4, 4, 1, b, (v) => {
        b = v;
        if (T) dr();
      });
    c.btn(
      'Check',
      () => {
        if (lk) return;
        const q = w();
        if (q[0] !== T[0] || q[1] !== T[1]) {
          miss++;
          return c.no(
            'The tip of your path must land on the yellow cross. Move a first, then see what is missing.',
            'think',
          );
        }
        if (k === 2)
          return c.win(
            miss <= 2 ? 2 : 1,
            'Three targets reached. Two independent vectors can reach the whole plane.',
          );
        lk = 1;
        playSound('good');
        c.say('Reached. New vectors, new target.');
        c.after(1000, () => {
          k++;
          lk = 0;
          mk();
          sa(1);
          sb(1);
          dr();
        });
      },
      1,
    );
    mk();
    c.say('First walk a steps along u, then b steps along v. Reach the yellow cross.');
    dr();
  },
});
