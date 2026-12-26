defineLesson({
  id: 'projection',
  label: 'Project',
  title: 'The shortest distance',
  icon: '<path d="M5 28 35 18M14 5l5 17M15.500 18.500l3-1 1.200 3.500"/>',
  goal: 'Find the closest point on the line 3 times, then fit a slope. At most 1 mistake earns full stars.',
  idea: 'The <b>projection</b> is the closest point in a line or plane. The error is at a right angle to it. <b>Least squares regression</b> projects the measured outcomes onto the space that your features can reach.',
  medical:
    'Every adjusted effect in a clinical paper ("adjusted for age and sex") comes from a projection like this.',
  formula: 'p = a·(a·b)/(a·a)     w = (XᵀX)⁻¹Xᵀy',
  code: `import numpy as np
x = np.array([1., 2., 3.]); y = np.array([2., 3., 7.])
w = x @ y / (x @ x)          # 2.07
error = y - w * x
x @ error                    # 0 (up to rounding)`,
  reading: READ_MML_LINEAR_ALGEBRA,
  exercise:
    'Derive the normal equations twice: once with geometry (orthogonal error) and once with the gradient.',
  quiz: {
    question: 'Why must the least squares error be orthogonal to the features?',
    options: [
      'Otherwise you could still reduce it by moving along a feature',
      'Because noise is always orthogonal',
      'Because features are independent',
    ],
    why: 'A remaining part along a feature means that its weight is not yet optimal.',
  },
  sections: [
    [
      'The closest point on a line',
      `You have a vector b and a line in the direction a. Which point on the line is closest to b? Drop a straight line from b that meets a at a <b>right angle</b>. The foot is the <b>projection</b> p of b onto a.`,
    ],
    [
      'Derive the formula',
      `The point lies on the line, so p = t·a for some number t. The error e = b − t·a must be orthogonal to a.
> a · (b − t·a) = 0
> a · b − t·(a · a) = 0
= t = ( a · b ) / ( a · a )     p = t·a
> a = (2, 1), b = (3, 4): a·b = 10, a·a = 5, so t = 2
> p = (4, 2). Error e = (−1, 2). Check: a · e = −2 + 2 = 0 ✓`,
    ],
    [
      'Least squares',
      `In regression every patient gives one equation, and noise makes them disagree. X·w = y has no exact solution. The predictions X·w can only reach the space spanned by the columns of X. The best we can do is to project y onto that space.
The error must be orthogonal to every column of X:
= Xᵀ( y − X·w ) = 0
= w = ( XᵀX )⁻¹ Xᵀ y
These are the <b>normal equations</b>. You get the same result when you set the gradient of ‖y − X·w‖² to zero.`,
    ],
    [
      'One slope by hand',
      `> Model ŷ = w·x without intercept. Data: x = (1, 2, 3), y = (2, 3, 7)
> x · y = 2 + 6 + 21 = 29, x · x = 14
> w = 29/14 ≈ 2.07`,
    ],
    [
      'Orthogonal directions',
      `If basis vectors have length 1 and are at right angles, they are <b>orthonormal</b>. Then every coefficient is just a dot product, and no system has to be solved. A matrix Q with orthonormal columns has QᵀQ = I. It rotates or mirrors but never stretches.`,
    ],
    [
      'When XᵀX has no inverse',
      `If two features are copies of each other, XᵀX has determinant 0 and w is not unique. <b>Ridge regression</b> adds a small value λ to the diagonal: w = (XᵀX + λI)⁻¹Xᵀy. That always works for λ > 0 and keeps the weights small.`,
    ],
  ],
  problems: [
    () => {
      const a = [randInt(1, 3), randInt(0, 2)],
        t = randNonZero(-2, 3),
        e = pick([1, -1]),
        b = [t * a[0] - e * a[1], t * a[1] + e * a[0]];
      return textProblem(
        `Project b = ${vectorText(b)} onto a = ${vectorText(a)}. What is p?`,
        vectorText([t * a[0], t * a[1]]),
        [
          vectorText(b),
          vectorText([(t + 1) * a[0], (t + 1) * a[1]]),
          vectorText([-t * a[0], -t * a[1]]),
          vectorText([(t - 2) * a[0], (t - 2) * a[1]]),
        ],
        `t = a·b / a·a = ${fmt(a[0] * b[0] + a[1] * b[1])} / ${a[0] ** 2 + a[1] ** 2} = ${fmt(t)}. Then p = ${fmt(t)}·a.`,
      );
    },
    () => {
      const x = [1, 2, randInt(1, 3)],
        w = randInt(1, 3),
        n = [randInt(-1, 1), randInt(-1, 1), randInt(-1, 1)],
        y = x.map((v, i) => v * w + n[i]),
        xy = x.reduce((s, v, i) => s + v * y[i], 0),
        xx = x.reduce((s, v) => s + v * v, 0);
      return numberProblem(
        `Fit ŷ = w·x to x = ${vectorText(x)}, y = ${vectorText(y)}. What is the best w?`,
        xy / xx,
        `w = x·y / x·x = ${fmt(xy)} / ${xx} = ${fmt(xy / xx)}.`,
        [xx / xy, xy, y[0] / x[0]],
      );
    },
    () =>
      textProblem(
        'What is true for the error vector of a least squares fit?',
        'It is orthogonal to every feature column',
        ['It is always zero', 'It is parallel to the predictions', 'All its entries are positive'],
        'If the error had a part along some column, changing that weight would reduce it further.',
      ),
  ],
  run(c) {
    const mk = () => {
      const a = pick([
          [2, 1],
          [1, 2],
          [3, 1],
          [2, -1],
        ]),
        t = pick([-1, 1.5, 1, -1.5]),
        e = pick([1, -1]) * pick([0.6, 0.9]);
      return {
        a,
        t,
        b: [t * a[0] - e * a[1], t * a[1] + e * a[0]],
      };
    };
    let k = 0,
      t = 0,
      miss = 0,
      q = mk(),
      lk = 0;
    const p = createPlane(c, 5, 'Dark arrow: b. Orange: the error from your point to b.'),
      s1 = c.stat('Round'),
      s2 = c.stat('Error length');
    const set = c.slider(
      't (position p = t·a)',
      -2,
      2,
      0.05,
      t,
      (v) => {
        t = v;
        dr();
      },
      (v) => fmt(v),
    );
    const dr = () => {
      const { a, b } = q,
        P = [t * a[0], t * a[1]];
      p.draw(
        p.curve((x) => (a[1] / a[0]) * x, 'var(--pink-soft)', -5, 5, 3) +
          p.arrow(...b, 'var(--ink)', 'b') +
          p.arrow(...a, 'var(--pink)', 'a') +
          p.arrow(...b, 'var(--peach)', '', ...P, 4) +
          dot(p.sx(P[0]), p.sy(P[1]), 8, 'var(--blue)', '#fff', 3),
      );
      s1(k + 1 + '/4');
      s2(fmt(Math.hypot(b[0] - P[0], b[1] - P[1])));
    };
    c.btn(
      'This is the closest',
      () => {
        if (lk || k > 2) return;
        if (Math.abs(t - q.t) > 0.06) {
          miss++;
          const e = q.a[0] * (q.b[0] - t * q.a[0]) + q.a[1] * (q.b[1] - t * q.a[1]);
          return c.no(`a · error = ${fmt(e)}. It must be 0. ${e > 0 ? 'Increase' : 'Decrease'} t.`, 'think');
        }
        playSound('good');
        lk = 1;
        k++;
        if (k < 3) {
          c.say(
            `Right: t = a·b / a·a = ${fmt(q.a[0] * q.b[0] + q.a[1] * q.b[1])} / ${q.a[0] ** 2 + q.a[1] ** 2} = ${fmt(q.t)}.`,
          );
          return c.after(1500, () => {
            q = mk();
            lk = 0;
            set(0);
          });
        }
        s1('4/4');
        c.say('Now use the formula without the picture.');
        const x = [1, 2, 3],
          w = randInt(1, 3),
          y = [w + 1, 2 * w - 1, 3 * w + randInt(0, 1)],
          xy = x.reduce((s, v, i) => s + v * y[i], 0),
          o = numberProblem('', xy / 14, '', [14 / xy, xy, y[2] / 3 + 0.3]);
        c.ask(
          `Three patients: x = (1, 2, 3), y = ${vectorText(y)}. Which slope w fits ŷ = w·x best?`,
          shuffle([o.a, ...o.w]).map((v) => [v, v]),
          (v) => {
            if (v !== o.a) {
              miss++;
              return c.no('w = (x · y) / (x · x). Here x · x = 14.', 'think');
            }
            c.win(miss <= 1 ? 2 : 1, `w = ${fmt(xy)}/14 = ${o.a}. Regression is a projection.`);
          },
        );
      },
      1,
    );
    c.say(
      'Slide the blue point along the line until it is as close to b as possible. What does the angle look like?',
      'think',
    );
    dr();
  },
});
