defineLesson({
  id: 'pca',
  label: 'PCA',
  title: 'See 100 features in 2 dimensions',
  icon: '<circle cx="10" cy="26" r="2"/><circle cx="16" cy="20" r="2"/><circle cx="22" cy="19" r="2"/><circle cx="29" cy="11" r="2"/><path d="M5 31 35 6"/>',
  idea: '<b>PCA</b> finds the directions along which centred data vary most. They are the eigenvectors of the covariance matrix, and a few of them often tell most of the story.',
  medical:
    'Gene expression of 20,000 genes is often shown as a plot of the first two components. Groups that appear there may be diseases, or only different laboratories.',
  formula: 'C = XᵀX/(n − 1)     z = (x − mean) · v',
  code: `from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
Z = StandardScaler().fit_transform(X)
pca = PCA(n_components=2).fit(Z)
print(pca.explained_variance_ratio_)`,
  reading: READ_MML_LINEAR_ALGEBRA,
  exercise: 'Run PCA on the iris data, plot two components and interpret the loadings.',
  quiz: {
    question:
      'You run PCA on height in mm and temperature in °C without scaling. What does the first component show?',
    options: ['Almost only height', 'Almost only temperature', 'Both equally'],
    why: 'Height in mm has by far the largest variance, only because of its unit.',
  },
  sections: [
    [
      'The question',
      `100 lab values per patient cannot be drawn. PCA looks for a few new axes that keep as much of the spread as possible. Each new axis is a mix of the old features.`,
      checkQuestion(
        'What does the first component maximise?',
        'The variance along it',
        ['The number of features', 'The accuracy of a classifier'],
        'It is the direction in which the data are widest.',
      ),
    ],
    [
      'The recipe',
      `- Subtract the mean of every column. Divide by the SD if units differ.
- Compute C = XᵀX/(n − 1).
- Find its eigenvectors, sorted by eigenvalue.
- Project: the score of a patient is the dot product with the eigenvector.
> Centred patient (2, −1), v = (0.8, 0.6)
> Score = 1.6 − 0.6 = 1.0`,
      checkQuestion(
        'Centred patient (3, 4), v = (0.6, 0.8). What is the score?',
        '5',
        ['7', '1'],
        '1.8 + 3.2 = 5.',
      ),
    ],
    [
      'How many components?',
      `Each eigenvalue is the variance along its component.
= share = λᵢ / (sum of all λ)
> λ = 5, 3, 1, 1: the first two hold 8/10 = 80%
Plot the shares and look for a bend, or keep enough for 90%.`,
      checkQuestion(
        'Eigenvalues 6, 2, 1, 1. How much do the first two explain?',
        '80%',
        ['60%', '20%'],
        '8 of 10.',
      ),
      barFigure({
        label: 'Explained variance per component',
        bars: [
          ['PC1', 50],
          ['PC2', 30],
          ['PC3', 10],
          ['PC4', 10],
        ],
      }),
    ],
    [
      'Reading a component',
      `The entries of the eigenvector are the loadings. Large ones show which features matter.
> v = (0.70, 0.69, 0.05, −0.10) for weight, waist, age, height
> The component means "body size around the waist"
The sign is arbitrary: v and −v are the same axis.`,
      checkQuestion(
        'Your colleague gets the same component with all signs flipped. Who is wrong?',
        'Nobody',
        ['You', 'Your colleague'],
        'An axis has no preferred direction.',
      ),
    ],
    [
      'Limits',
      `- PCA sees only straight directions. A spiral stays a mess.
- The largest variance need not be what matters for the disease.
- Differences between hospitals or devices often form the first component (batch effects).
- Fit PCA on the training set only.
For pictures of curved data people use t-SNE or UMAP. There, distances between far groups should not be interpreted.`,
      checkQuestion(
        'PC1 separates two laboratories, not the diseases. What is this called?',
        'A batch effect',
        ['Overfitting', 'A saddle'],
        'It is a technical difference, not a biological one.',
      ),
    ],
  ],
  problems: [
    () => {
      const e = pick([
          [6, 3, 1],
          [5, 3, 2],
          [8, 1, 1],
          [7, 2, 1],
        ]),
        k = randInt(1, 2);
      const s = e.slice(0, k).reduce((a, b) => a + b, 0);
      return numberProblem(
        `Eigenvalues ${e.join(', ')}. How much ${k === 1 ? 'does the first component' : 'do the first two components'} explain?`,
        s * 10,
        `${s} of ${e[0] + e[1] + e[2]}.`,
        [e[0] * 10 === s * 10 ? e[1] * 10 : e[0] * 10, 33, 100 - s * 10],
        0,
        '%',
      );
    },
    () => {
      const a = randInt(-3, 3) * 5,
        b = randInt(1, 4) * 5;
      return numberProblem(
        `Centred patient ${vectorText([a, b])}, component v = (0.6, 0.8). What is the score?`,
        0.6 * a + 0.8 * b,
        `0.6·${fmt(a)} + 0.8·${b} = ${fmt(0.6 * a + 0.8 * b)}.`,
        [0.8 * a + 0.6 * b, a + b],
      );
    },
    () => {
      const m = randInt(100, 140),
        x = m + randNonZero(-20, 20);
      return numberProblem(
        `Mean blood pressure ${m}, this patient has ${x}. Which value goes into PCA after centring?`,
        x - m,
        `${x} − ${m}.`,
        [x, m, x + m],
      );
    },
    () => {
      const n = pick([50, 200]),
        p = pick([10, 30]);
      return textProblem(
        `${n} patients, ${p} features. What is the shape of the covariance matrix?`,
        `${p} × ${p}`,
        [`${n} × ${n}`, `${n} × ${p}`, `${p} × ${n}`],
        'One row and one column per feature.',
      );
    },
  ],
});
