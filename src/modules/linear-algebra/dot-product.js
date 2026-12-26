defineLesson({
  id: 'dot-product',
  label: 'Dot product',
  title: 'How similar?',
  icon: '<path d="M6 28 32 24M6 28 24 6M18 26c0-4-2-7-4-8"/>',
  goal: 'Turn the blue vector to the right position in 4 tasks. At most 1 mistake earns full stars.',
  idea: 'The <b>dot product</b> multiplies matching entries and adds them. It is large when two vectors agree, zero at a right angle and negative when they oppose each other. Neurons, attention and search engines all run on it.',
  medical:
    'To find similar patients or similar scans, systems embed them as vectors and rank them by cosine similarity.',
  formula: 'u · v = Σ uᵢvᵢ = ‖u‖‖v‖ cos θ',
  code: `import numpy as np
def cosine(u, v):
    return u @ v / (np.linalg.norm(u) * np.linalg.norm(v))
cosine(np.array([3, 4]), np.array([4, 3]))   # 0.96`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise:
    'Take 5 short sentences and count words to make vectors. Rank them by cosine similarity to the first. Where does it fail?',
  quiz: {
    question: 'u · v = 0 for two vectors that are not zero. What do you know?',
    options: ['They are at a right angle', 'They are equal', 'One is twice the other'],
    why: 'cos 90° = 0.',
  },
  sections: [
    [
      'Multiply and add',
      `The <b>dot product</b> takes two vectors and returns one number. Multiply matching positions, then add.
= u · v = u₁v₁ + u₂v₂ + ... + uₙvₙ
> (1, 2, 3) · (4, 0, −1) = 4 + 0 − 3 = 1
Both vectors need the same length. This is the most common operation in all of AI: one neuron computes w · x + b.`,
    ],
    [
      'What it means',
      `= u · v = ‖u‖ · ‖v‖ · cos θ
θ is the angle between the arrows.
- Positive: they point in a similar direction.
- Zero: they are at a right angle, called <b>orthogonal</b>.
- Negative: they point in opposite directions.`,
    ],
    [
      'Cosine similarity',
      `Long vectors give big dot products even if the direction differs. Divide by the lengths to compare direction only:
= cos θ = ( u · v ) / ( ‖u‖·‖v‖ )
It lies between −1 and 1.
> u = (3, 4), v = (4, 3)
> u · v = 12 + 12 = 24, both lengths are 5
> cos θ = 24 / 25 = 0.96, almost the same direction
Search engines and language models compare text embeddings this way.`,
    ],
    [
      'Projection onto a direction',
      `If u has length 1, then v · u tells you how far v reaches in the direction of u, like the shadow of v on that line. PCA uses exactly this number.`,
    ],
    [
      'Weights as a question',
      `Read w · x as a weighted vote. Each feature xᵢ votes with strength wᵢ.
> w = (0.5, −2), x = (4, 1)
> w · x = 2 − 2 = 0. The two votes cancel
A <b>linear classifier</b> says "yes" when w · x + b > 0. Its boundary is the line where w · x + b = 0, and w is at a right angle to that line.`,
    ],
    [
      'The square of a length',
      `v · v = ‖v‖². So the sum of squared errors is a dot product too: if e is the vector of errors, then Σ eᵢ² = e · e. Papers use this shorthand all the time.`,
    ],
  ],
  problems: [
    () => {
      const n = randInt(2, 3),
        u = Array.from(
          {
            length: n,
          },
          () => randInt(-4, 5),
        ),
        v = Array.from(
          {
            length: n,
          },
          () => randInt(-4, 5),
        ),
        r = u.reduce((s, x, i) => s + x * v[i], 0);
      return numberProblem(
        `${vectorText(u)} · ${vectorText(v)} = ?`,
        r,
        `${u.map((x, i) => `${fmt(x)}·${v[i] < 0 ? `(${fmt(v[i])})` : v[i]}`).join(' + ')} = ${fmt(r)}.`,
        [u.reduce((s, x, i) => s + x + v[i], 0), -r],
      );
    },
    () => {
      const a = randInt(1, 5),
        b = randInt(1, 5),
        ok = random() < 0.5,
        v = ok ? [-b, a] : [b, a];
      return textProblem(
        `Are ${vectorText([a, b])} and ${vectorText(v)} orthogonal?`,
        ok ? 'Yes, the dot product is 0' : 'No, the dot product is not 0',
        [
          ok ? 'No, the dot product is not 0' : 'Yes, the dot product is 0',
          'Yes, because the lengths are equal',
        ],
        `${a}·(${fmt(v[0])}) + ${b}·${v[1]} = ${fmt(a * v[0] + b * v[1])}.`,
      );
    },
    () => {
      const p = pick([
        [[3, 4], [4, 3], 0.96],
        [[3, 4], [5, 0], 0.6],
        [[3, 4], [0, 2], 0.8],
        [[1, 0], [0, 3], 0],
        [[2, 0], [5, 0], 1],
        [[1, 2], [-1, -2], -1],
      ]);
      return numberProblem(
        `What is the cosine similarity of ${vectorText(p[0])} and ${vectorText(p[1])}?`,
        p[2],
        `Dot product divided by both lengths: ${fmt(p[0][0] * p[1][0] + p[0][1] * p[1][1])} / (${fmt(Math.hypot(...p[0]))}·${fmt(Math.hypot(...p[1]))}) = ${fmt(p[2])}.`,
        [p[0][0] * p[1][0] + p[0][1] * p[1][1], p[2] ? -p[2] : 1, 0.5],
      );
    },
    () => {
      const w = [randNonZero(-3, 3), randNonZero(-3, 3)],
        b = randInt(-3, 3),
        x = [randInt(-2, 3), randInt(-2, 3)],
        z = w[0] * x[0] + w[1] * x[1] + b;
      return numberProblem(
        `A neuron has w = ${vectorText(w)} and b = ${fmt(b)}. The input is x = ${vectorText(x)}. What is w · x + b?`,
        z,
        `w · x = ${fmt(z - b)}, plus b gives ${fmt(z)}.`,
        [z - b, z - 2 * b],
      );
    },
  ],
  run(c) {
    const u = [4 * Math.cos(0.5), 4 * Math.sin(0.5)],
      Q = [
        [
          'Make v orthogonal to u.',
          (x) => Math.abs(x) <= 0.03,
          'Look for a right angle. The cosine must be 0.',
        ],
        ['Make the cosine similarity 0.5.', (x) => Math.abs(x - 0.5) <= 0.03, 'cos 60° = 0.5.'],
        [
          'Make v as different from u as possible.',
          (x) => x <= -0.995,
          'The most negative cosine is −1: the opposite direction.',
        ],
        [
          'Make the dot product half of its largest possible value, but with a negative sign.',
          (x) => Math.abs(x + 0.5) <= 0.03,
          'The largest value is ‖u‖·‖v‖. You need a cosine of −0.5.',
        ],
      ];
    let k = 0,
      a = 20,
      miss = 0,
      lk = 0;
    const p = createPlane(c, 5),
      s1 = c.stat('Task'),
      s2 = c.stat('Angle'),
      q = createEl('p', 'qt');
    c.stage.prepend(q);
    const cs = () => Math.cos((a * Math.PI) / 180 - 0.5),
      dr = (sh) => {
        const v = [3 * Math.cos((a * Math.PI) / 180), 3 * Math.sin((a * Math.PI) / 180)],
          t = (3 * cs()) / 1;
        p.draw(
          `<path d="M${p.sx(v[0])} ${p.sy(v[1])}L${p.sx(t * Math.cos(0.5))} ${p.sy(t * Math.sin(0.5))}" stroke="var(--peach)" stroke-width="3" stroke-dasharray="6 5"/>` +
            p.arrow(...u, 'var(--pink)', 'u') +
            p.arrow(...v, 'var(--blue)', 'v') +
            p.arrow(t * Math.cos(0.5), t * Math.sin(0.5), 'var(--peach)', '', 0, 0, 7),
        );
        s1(k + 1 + '/4');
        s2(Math.round((Math.acos(clamp(cs(), -1, 1)) * 180) / Math.PI) + '°');
        q.textContent = Q[k][0];
      };
    c.stage.append(
      createEl(
        'p',
        'cap',
        'The orange arrow is the shadow of v on u. Its length, with sign, is the dot product divided by ‖u‖.',
      ),
    );
    c.slider(
      'Direction of v',
      0,
      359,
      1,
      a,
      (v) => {
        a = v;
        dr();
      },
      (v) => v + '°',
    );
    c.btn(
      'Check',
      () => {
        if (lk) return;
        if (!Q[k][1](cs())) {
          miss++;
          return c.no(
            `Here the cosine is ${fmt(cs())} and u · v is ${fmt(12 * cs(), 1)}. ${Q[k][2]}`,
            'think',
          );
        }
        if (k === 3)
          return c.win(miss <= 1 ? 2 : 1, 'You can now see a dot product instead of only computing it.');
        lk = 1;
        playSound('good');
        c.say(`Yes. u · v = ${fmt(12 * cs(), 1)}.`);
        c.after(1100, () => {
          k++;
          lk = 0;
          dr();
        });
      },
      1,
    );
    c.say('u has length 4 and v has length 3. Only the angle can change.');
    dr();
  },
});
