defineLesson({
  id: 'systems',
  label: 'Systems',
  title: 'Solve by elimination',
  icon: '<path d="M5 28 33 7M7 6l24 22"/><circle cx="19.500" cy="17" r="3"/>',
  goal: 'Solve 2 systems step by step. At most 1 mistake earns full stars.',
  idea: '<b>Elimination</b> removes one unknown at a time until the answer can be read off. The same procedure solves systems with thousands of unknowns. A system can have one, none or infinitely many solutions.',
  medical:
    'Dose planning, image reconstruction in CT and mixed models in genetics all end in large linear systems.',
  formula: 'A·x = b  →  x = A⁻¹·b, if det A ≠ 0',
  code: `import numpy as np
A = np.array([[2., 1.], [1., -1.]])
b = np.array([7., 2.])
np.linalg.solve(A, b)        # [3. 1.]`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise:
    'Solve a system with 3 equations by hand and check it with NumPy. Then make it unsolvable by changing one number.',
  quiz: {
    question:
      'You have 100 weights but only 20 training examples. How many weight settings fit a linear model perfectly?',
    options: ['Usually infinitely many', 'Exactly one', 'None'],
    why: 'There are fewer equations than unknowns. Regularisation or the optimiser decides which solution you get.',
  },
  sections: [
    [
      'Several equations at once',
      `> 2x + y = 7
> x − y = 2
One pair (x, y) must satisfy both. Each equation is a line, and the solution is the point where the lines cross. With matrices the whole system is one line of text:
= A·x = b`,
    ],
    [
      'Elimination',
      `Subtract a multiple of one equation from another so that one unknown disappears. This is <b>Gaussian elimination</b>.
> Start: 2x + y = 7 and x − y = 2
> Take equation 2 minus ½ of equation 1: −1.5y = −1.5, so y = 1
> Put it back: 2x + 1 = 7, so x = 3
> Check in equation 2: 3 − 1 = 2 ✓
You may multiply an equation by a number, swap two equations, or add a multiple of one to another. The solution stays the same.`,
    ],
    [
      'How many solutions?',
      `- <b>One</b>: the lines cross.
- <b>None</b>: the lines are parallel.
- <b>Infinitely many</b>: both equations describe the same line.
More unknowns than equations usually means infinitely many solutions. A neural network with more weights than data points is in this situation.`,
    ],
    [
      'The inverse',
      `A⁻¹ is the matrix that undoes A, so A⁻¹·A = I. Then x = A⁻¹·b. For a 2 × 2 matrix:
= ( a b ; c d )⁻¹ = 1/(ad − bc) · ( d −b ; −c a )
> A = ( 2 1 ; 1 1 ): ad − bc = 1, so A⁻¹ = ( 1 −1 ; −1 2 )
If ad − bc = 0, there is no inverse. The matrix has squashed the plane flat, and nobody can undo that.`,
    ],
    [
      'Practice in code',
      `Do not compute the inverse to solve a system. <code>np.linalg.solve(A, b)</code> uses elimination. It is faster and has smaller rounding errors.`,
    ],
    [
      'When data disagree',
      `Real data have more equations than unknowns, and measurements contain noise. Then no exact solution exists. We look for the x with the smallest error instead. That is <b>least squares</b>, the topic of the projection lesson.`,
    ],
  ],
  problems: [
    () => {
      const x = randInt(-4, 5),
        y = randInt(-4, 5),
        a = randInt(1, 3),
        b = randInt(1, 3);
      return textProblem(
        `Solve: ${polyHtml([a, 0])} + ${b === 1 ? '' : b}y = ${fmt(a * x + b * y)} and x − y = ${fmt(x - y)}`,
        `x = ${fmt(x)}, y = ${fmt(y)}`,
        [
          `x = ${fmt(y)}, y = ${fmt(x)}`,
          `x = ${fmt(x + 1)}, y = ${fmt(y + 1)}`,
          `x = ${fmt(-x)}, y = ${fmt(y)}`,
          `x = ${fmt(x + 2)}, y = ${fmt(y - 1)}`,
        ],
        `From the second equation x = y ${x - y < 0 ? '−' : '+'} ${Math.abs(x - y)}. Put this into the first: ${a + b}y = ${fmt((a + b) * y)}, so y = ${fmt(y)} and x = ${fmt(x)}.`,
      );
    },
    () => {
      const q = pick([
        [[1, 2], [2, 4], 4, 8, 'Infinitely many'],
        [[1, 2], [2, 4], 4, 9, 'None'],
        [[1, 2], [3, 1], 4, 5, 'Exactly one'],
      ]);
      return textProblem(
        `How many solutions? ${polyHtml([q[0][0], 0])} + ${q[0][1]}y = ${q[2]} and ${polyHtml([q[1][0], 0])} + ${q[1][1] === 1 ? '' : q[1][1]}y = ${q[3]}`,
        q[4],
        ['Infinitely many', 'None', 'Exactly one'],
        q[4] === 'Exactly one'
          ? 'The lines have different slopes, so they cross once.'
          : `The left side of equation 2 is twice that of equation 1. The right side is ${q[4] === 'None' ? 'not, so the lines are parallel' : 'too, so it is the same line'}.`,
      );
    },
    () => {
      const a = randInt(1, 4),
        d = randInt(1, 4),
        b = randInt(0, 3),
        e = randInt(0, 3),
        D = a * d - b * e;
      return textProblem(
        `Does ${matrixHtml([
          [a, b],
          [e, d],
        ])} have an inverse?`,
        D ? 'Yes' : 'No',
        [D ? 'No' : 'Yes', 'Only if it is symmetric'],
        `ad − bc = ${a}·${d} − ${b}·${e} = ${fmt(D)}. ${D ? 'It is not zero, so the inverse exists.' : 'Zero means no inverse.'}`,
      );
    },
  ],
  run(c) {
    let k = 0,
      st = 0,
      miss = 0,
      q,
      lk = 0;
    const mk = () => {
      for (;;) {
        const x = randNonZero(-3, 4),
          y = randNonZero(-3, 4),
          a = randInt(1, 3),
          b = randNonZero(-3, 3),
          m = randInt(2, 3),
          d = a * m,
          e = randNonZero(-4, 4);
        if (e !== b * m && Math.abs(x) <= 4 && x !== y)
          return {
            x,
            y,
            a,
            b,
            m,
            d,
            e,
            f: a * x + b * y,
            g: d * x + e * y,
          };
      }
    };
    const p = createPlane(c, 6),
      w = c.stage.appendChild(createEl('div', 'ex')),
      s1 = c.stat('System'),
      s2 = c.stat('Mistakes'),
      eq = (a, b, f) => {
        const t = b
          ? `${b < 0 ? (a ? ' − ' : '−') : a ? ' + ' : ''}${Math.abs(b) === 1 ? '' : Math.abs(b)}y`
          : '';
        return `${a ? polyHtml([a, 0]) : ''}${t} = ${fmt(f)}`;
      };
    const dr = () => {
      const { x, y, a, b, m, d, e, f, g } = q,
        E = e - m * b,
        G = g - m * f;
      p.draw(
        p.curve((u) => (f - a * u) / b, 'var(--pink)') +
          (st < 1 ? p.curve((u) => (g - d * u) / e, 'var(--blue)') : p.curve(() => G / E, 'var(--blue)')) +
          (st > 2 ? dot(p.sx(x), p.sy(y), 9, 'var(--butter)', 'var(--ink)', 3) : ''),
      );
      w.innerHTML = `<p>Equation 1 (pink): ${eq(a, b, f)}</p><p>Equation 2 (blue): ${st < 1 ? eq(d, e, g) : eq(0, E, G)}</p>${st > 1 ? `<p>y = ${fmt(y)}</p>` : ''}${st > 2 ? `<p>x = ${fmt(x)}</p>` : ''}`;
      s1(k + 1 + '/2');
      s2(miss);
      if (st > 2) return;
      const A = [
        [
          `Subtract how many times equation 1 from equation 2 to remove x?`,
          m,
          [1 / m, m + 1, -m],
          `Equation 2 has ${d}x and equation 1 has ${a}x. How many times does ${a} fit into ${d}?`,
        ],
        [`Equation 2 now has only y. What is y?`, y, [-y, G, y + 1], `Divide ${fmt(G)} by ${fmt(E)}.`],
        [
          `Put y = ${fmt(y)} into equation 1. What is x?`,
          x,
          [-x, x + 1, x - 2],
          `${a === 1 ? '' : a}x = ${fmt(f)} − (${fmt(b * y)}) = ${fmt(f - b * y)}. Then divide by ${a}.`,
        ],
      ][st];
      const o = numberProblem('', A[1], '', A[2]);
      c.ask(
        A[0],
        shuffle([o.a, ...o.w]).map((v) => [v, v]),
        (v) => {
          if (lk) return;
          if (v !== o.a) {
            miss++;
            s2(miss);
            return c.no(A[3], 'think');
          }
          st++;
          playSound('good');
          dr();
          if (st < 3)
            return c.say(
              st === 1
                ? 'The blue line became horizontal, but the crossing point did not move.'
                : 'One unknown is known. Go back to equation 1.',
            );
          lk = 1;
          if (k)
            return c.win(miss <= 1 ? 2 : 1, 'Both systems solved. The lines cross exactly at your answer.');
          c.say('Solved. The lines cross at your answer.');
          c.after(1600, () => {
            k = 1;
            st = 0;
            lk = 0;
            q = mk();
            dr();
          });
        },
      );
    };
    q = mk();
    c.say('Two lines, one crossing point. Do not guess it from the picture, calculate it.');
    dr();
  },
});
