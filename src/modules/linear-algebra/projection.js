defineLesson({
  id: 'projection',
  label: 'Project',
  title: 'The shortest distance',
  icon: '<path d="M5 28 35 18M14 5l5 17M15.500 18.500l3-1 1.200 3.500"/>',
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
    why: 'Suppose a part of the error still points along a feature. Then changing the weight of that feature a little would remove this part and make the error shorter. At the best fit nothing like this is left, so the error stands at a right angle to all features.',
  },
  sections: [
    [
      'The closest point on a line',
      `You have a vector b and a line in the direction a. Which point on the line is closest to b? Drop a straight line from b that meets a at a <b>right angle</b>. The foot is the <b>projection</b> p of b onto a.`,
      checkQuestion(
        'How does the shortest path from b to a line meet that line?',
        'At a right angle',
        ['Parallel to it', 'At 45°'],
        'At a right angle you walk straight towards the line. A slanted path is the long side of a right triangle, so it is always longer than the straight one. A path parallel to the line never reaches it.',
      ),
    ],
    [
      'Derive the formula',
      `The point lies on the line, so p = t·a for some number t. The error e = b − t·a must be orthogonal to a.
> a · (b − t·a) = 0
> a · b − t·(a · a) = 0
= t = ( a · b ) / ( a · a )     p = t·a
> a = (2, 1), b = (3, 4): a·b = 10, a·a = 5, so t = 2
> p = (4, 2). Error e = (−1, 2). Check: a · e = −2 + 2 = 0 ✓`,
      checkQuestion(
        'a = (1, 0), b = (3, 4). What is the projection of b onto a?',
        '(3, 0)',
        ['(0, 4)', '(3, 4)'],
        'Use t = (a · b)/(a · a) = 3/1 = 3, so p = 3·(1, 0) = (3, 0). The line of a is the x axis, so the projection keeps the 3 and drops the 4. The part (0, 4) that is left over is the error.',
      ),
    ],
    [
      'Least squares',
      `In regression every patient gives one equation, and noise makes them disagree. X·w = y has no exact solution. The predictions X·w can only reach the space spanned by the columns of X. The best we can do is to project y onto that space.
The error must be orthogonal to every column of X:
= Xᵀ( y − X·w ) = 0
= w = ( XᵀX )⁻¹ Xᵀ y
These are the <b>normal equations</b>. You get the same result when you set the gradient of ‖y − X·w‖² to zero.`,
      checkQuestion(
        'In least squares, what do we project?',
        'y onto the space of the columns of X',
        ['X onto y', 'The weights onto the errors'],
        'X·w can only produce mixes of the columns of X. The measured y usually lies outside of that space, because of noise. So we take the point in the space that is closest to y, and that is the projection of y.',
      ),
    ],
    [
      'One slope by hand',
      `> Model ŷ = w·x without intercept. Data: x = (1, 2, 3), y = (2, 3, 7)
> x · y = 2 + 6 + 21 = 29, x · x = 14
> w = 29/14 ≈ 2.07`,
      checkQuestion(
        'x = (1, 1), y = (2, 4), model ŷ = w·x. What is the best w?',
        '3',
        ['2', '6'],
        'The best slope is (x · y)/(x · x). On top: 1·2 + 1·4 = 6. Below: 1·1 + 1·1 = 2. So w = 6/2 = 3, the mean of 2 and 4. Stopping at 6 forgets to divide, and 2 fits only the first point.',
      ),
    ],
    [
      'Orthogonal directions',
      `If basis vectors have length 1 and are at right angles, they are <b>orthonormal</b>. Then every coefficient is just a dot product, and no system has to be solved. A matrix Q with orthonormal columns has QᵀQ = I. It rotates or mirrors but never stretches.`,
      checkQuestion(
        'Q has orthonormal columns. What is QᵀQ?',
        'I',
        ['Q', '0'],
        'Each entry of QᵀQ is the dot product of two columns. A column with itself gives 1, because its length is 1. Two different columns give 0, because they are at right angles. Ones on the diagonal and zeros elsewhere make I.',
      ),
    ],
    [
      'When XᵀX has no inverse',
      `If two features are copies of each other, XᵀX has determinant 0 and w is not unique. <b>Ridge regression</b> adds a small value λ to the diagonal: w = (XᵀX + λI)⁻¹Xᵀy. That always works for λ > 0 and keeps the weights small.`,
      checkQuestion(
        'What does ridge regression add to XᵀX?',
        'λ on the diagonal',
        ['A new column', 'Random noise'],
        'Ridge adds λ·I, so every diagonal number of XᵀX grows by λ. With copied features the determinant was 0, and this small addition lifts it above 0. The data stay the same: no new column and no noise is added.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'What is true for the error vector of a least squares fit?',
        'It is orthogonal to every feature column',
        ['It is always zero', 'It is parallel to the predictions', 'All its entries are positive'],
        'If the error had a part along some column, changing that weight would make the error smaller. At the best fit no such part is left. The errors themselves are usually not zero: some points lie above the line, others below.',
      ),
    () => {
      const a = [randInt(1, 3), randInt(0, 2)],
        t = randNonZero(-2, 3),
        e = pick([1, -1]),
        b = [t * a[0] - e * a[1], t * a[1] + e * a[0]];
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return textProblem(
        `Project b = ${vectorText(b)} onto a = ${vectorText(a)}. What is p?`,
        vectorText([t * a[0], t * a[1]]),
        [
          vectorText(b),
          vectorText([(t + 1) * a[0], (t + 1) * a[1]]),
          vectorText([-t * a[0], -t * a[1]]),
          vectorText([(t - 2) * a[0], (t - 2) * a[1]]),
        ],
        `The factor is t = (a·b)/(a·a) = (${a[0]}·${br(b[0])} + ${a[1]}·${br(b[1])})/${a[0] ** 2 + a[1] ** 2} = ${fmt(a[0] * b[0] + a[1] * b[1])}/${a[0] ** 2 + a[1] ** 2} = ${fmt(t)}. Then p = ${fmt(t)}·${vectorText(a)} = ${vectorText([t * a[0], t * a[1]])}. The rest, b − p = ${vectorText([b[0] - t * a[0], b[1] - t * a[1]])}, stands at a right angle to a.`,
      );
    },
    () => {
      const x = [1, 2, randInt(1, 3)],
        w = randInt(1, 3),
        n = [randInt(-1, 1), randInt(-1, 1), randInt(-1, 1)],
        y = x.map((v, i) => v * w + n[i]),
        xy = x.reduce((s, v, i) => s + v * y[i], 0),
        xx = x.reduce((s, v) => s + v * v, 0);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `Fit ŷ = w·x to x = ${vectorText(x)}, y = ${vectorText(y)}. What is the best w?`,
        xy / xx,
        `Multiply each x with its y and add: ${x.map((v, i) => `${v}·${y[i]}`).join(' + ')} = ${fmt(xy)}. Add the squares of x: ${x.map((v) => v * v).join(' + ')} = ${xx}. The best slope is the first divided by the second: ${fmt(xy)}/${xx} ${eq(xy / xx)}.`,
        [xx / xy, xy, y[0] / x[0]],
      );
    },
  ],
});
