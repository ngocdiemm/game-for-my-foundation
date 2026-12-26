defineLesson({
  id: 'svm',
  label: 'SVM, kernels',
  title: 'The widest street between two villages',
  icon: '<path d="M6 30 30 4"/><path d="M12 34 36 8M2 24 24 0" stroke-dasharray="3 3"/><circle cx="10" cy="10" r="2"/><circle cx="30" cy="26" r="2"/>',
  idea: 'A <b>support vector machine</b> draws the border with the widest margin. Only the closest points count. With a <b>kernel</b> it bends the border without ever computing the new features.',
  medical:
    'SVMs were the standard for gene expression data, with thousands of features and few patients, and still work well there.',
  formula: 'margin = 2/‖w‖     loss = max(0, 1 − y·f(x))',
  code: `from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
clf = make_pipeline(StandardScaler(), SVC(kernel='rbf', C=1.0))`,
  reading: READ_ISL,
  exercise: 'Show that (x · z)² equals a dot product of the features x₁², √2·x₁x₂, x₂².',
  quiz: {
    question: 'You delete a training point far away from the border. What happens to the SVM?',
    options: ['Nothing', 'The border jumps', 'The margin halves'],
    why: 'Only the support vectors decide.',
  },
  sections: [
    [
      'The widest margin',
      `Many lines can separate two groups. The SVM takes the one with the largest distance to the nearest points. A wide street leaves room for new patients who differ a little.
= f(x) = w · x + b,   class = sign of f(x)`,
      checkQuestion(
        'Two lines separate the training data. Which one does the SVM prefer?',
        'The one with more distance to the closest points',
        ['The steeper one', 'The one through a point'],
        'Maximum margin.',
      ),
    ],
    [
      'Margin and weights',
      `Scale w so that the closest points have f(x) = ±1. Then the street has the width 2/‖w‖. Wide street means small weights, so the SVM contains an L2 penalty.
> w = (3, 4): width 2/5 = 0.4`,
      checkQuestion('‖w‖ = 4. How wide is the margin?', '0.5', ['8', '4'], '2/4.'),
    ],
    [
      'Support vectors',
      `Only points on the edge of the street, inside it or on the wrong side influence the result. They are the support vectors. All others could be deleted. In the language of Lagrange multipliers: their λ is not 0.`,
      checkQuestion(
        'What is a support vector?',
        'A training point that decides the border',
        ['The normal of the border', 'The mean of a class'],
        'Usually a small part of the data.',
      ),
    ],
    [
      'Soft margin',
      `Real groups overlap. So allow violations, but charge for them with the hinge loss:
= max(0, 1 − y·f(x)),   y = ±1
> y = 1, f = 2: loss 0. f = 0.3: loss 0.7. f = −1: loss 2
C sets the price. Large C: few violations, narrow street. Small C: wide street, more violations.`,
      checkQuestion(
        'y = −1 and f(x) = 0.5. What is the hinge loss?',
        '1.5',
        ['0.5', '0'],
        '1 − (−1)·0.5 = 1.5.',
      ),
      graphFigure({
        label: 'Hinge loss against y times f',
        x: [-2, 3],
        y: [0, 3.2],
        curves: [[(z) => Math.max(0, 1 - z)]],
      }),
    ],
    [
      'The kernel trick',
      `Points on a line, class A in the middle, B outside: no single cut works. Add the feature x² and it becomes easy. The SVM needs only dot products between points, so replace them by a kernel:
= k(x, z) = (x · z + 1)²     polynomial
= k(x, z) = e^(−γ·‖x − z‖²)     RBF
The kernel equals a dot product in a much larger space that you never have to build.`,
      checkQuestion(
        'What does a kernel return?',
        'The similarity of two points',
        ['A new dataset', 'The class'],
        'It takes the place of the dot product.',
      ),
    ],
    [
      'Kernels today',
      `The kernel matrix has n² entries, so a million patients are too many. For images and text neural networks have won. For small tables and special data, such as molecules or sequences, kernels remain strong. Gaussian processes use the same kernels and also give an uncertainty.`,
      checkQuestion(
        'What limits kernel methods?',
        'The n × n kernel matrix',
        ['The number of classes', 'They need labels'],
        'Memory grows with the square of n.',
      ),
    ],
  ],
  problems: [
    () => {
      const w = pick([
          [3, 4],
          [6, 8],
          [0, 2],
          [5, 12],
          [0, 4],
        ]),
        n = Math.hypot(...w);
      return numberProblem(`w = ${vectorText(w)}. How wide is the margin?`, 2 / n, `2/‖w‖ = 2/${n}.`, [
        n,
        1 / n,
        2 * n,
      ]);
    },
    () => {
      const y = pick([-1, 1]),
        f = pick([-2, -0.5, 0.2, 0.6, 1.5, 3]);
      return numberProblem(
        `y = ${fmt(y)}, f(x) = ${fmt(f)}. What is the hinge loss?`,
        Math.max(0, 1 - y * f),
        `max(0, 1 − ${fmt(y * f)}).`.replace('− −', '+ '),
        [Math.abs(1 - f) + (y === 1 ? 1 : 0), Math.max(0, 1 + y * f), 1],
      );
    },
    () => {
      const x = [randInt(0, 3), randInt(1, 3)],
        z = [randInt(1, 3), randInt(0, 3)];
      const d = x[0] * z[0] + x[1] * z[1];
      return numberProblem(
        `k(x, z) = (x · z + 1)<sup>2</sup>, x = ${vectorText(x)}, z = ${vectorText(z)}. What is k?`,
        (d + 1) ** 2,
        `x · z = ${d}, so ${d + 1}².`,
        [d * d + 1, d + 1, d * d],
      );
    },
    () => {
      const d = pick([0, 1, 2]),
        g = pick([0.5, 1]);
      return numberProblem(
        `RBF kernel with γ = ${g}. Two points have distance ${d}. What is k?`,
        Math.exp(-g * d * d),
        `e to the power −${g * d * d}.`,
        [0, 1 - Math.exp(-g * d * d), Math.exp(-g * d) === Math.exp(-g * d * d) ? 0.75 : Math.exp(-g * d)],
        3,
      );
    },
  ],
});
