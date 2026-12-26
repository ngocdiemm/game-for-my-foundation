defineLesson({
  id: 'k-means',
  label: 'Cluster',
  title: 'Discover subtypes',
  icon: '<circle cx="13" cy="12" r="8"/><circle cx="28" cy="22" r="8"/><circle cx="13" cy="12" r="1"/><circle cx="28" cy="22" r="1"/>',
  idea: '<b>k-means</b> is <b>unsupervised learning</b>: nobody provides labels. It repeats two steps, assigning each patient to the nearest centre and moving each centre to the mean of its group. The total distance never goes up, but the result can be a poor <b>local optimum</b>, so people run it from many starts (k-means++ picks them well). It always returns k groups, even when the data has none.',
  medical:
    'Researchers have clustered sepsis patients into subtypes that may respond differently to treatment. The hard part is showing that the groups are stable in other hospitals and useful for decisions.',
  formula: 'minimise J = Σᵢ ‖xᵢ − μ_c(i)‖²',
  code: `import numpy as np
C = X[np.random.choice(len(X), 4, replace=False)]
for _ in range(20):
    label = ((X[:, None] - C) ** 2).sum(-1).argmin(1)
    C = np.stack([X[label == j].mean(0) for j in range(4)])`,
  reading: [
    'Seymour et al. (2019), Clinical phenotypes for sepsis, JAMA',
    'https://pubmed.ncbi.nlm.nih.gov/31104070/',
  ],
  exercise:
    'Run k-means on pure random noise. Compare its silhouette score with real clusters. What would convince a reviewer?',
  quiz: {
    question: 'k-means gives you 4 clean-looking groups. What have you shown so far?',
    options: [
      'Only that the algorithm split the data into 4 parts',
      'That the disease has 4 subtypes',
      'That 4 is the best number of groups',
    ],
    why: 'k-means always returns k groups. You still need stability tests, external data and clinical differences.',
  },
  sections: [
    [
      'Learning without labels',
      `<b>Unsupervised learning</b> looks for structure when nobody gives you the answers. <b>Clustering</b> groups similar patients. <b>Dimensionality reduction</b>, like PCA, compresses many features into a few.`,
      checkQuestion(
        'What is missing in unsupervised learning?',
        'The labels',
        ['The features', 'The patients'],
        'The algorithm must find structure by itself.',
      ),
    ],
    [
      'k-means step by step',
      `- Choose the number of clusters k and place k centres.
- <b>Assign</b> each point to its nearest centre.
- <b>Update</b> each centre to the mean of its points.
- Repeat until nothing changes.
> Points on a line: 1, 2, 9, 10. Centres start at 1 and 2
> Assign: {1} and {2, 9, 10}. New centres 1 and 7
> Assign: {1, 2} and {9, 10}. New centres 1.5 and 9.5
> Nothing changes any more. Done`,
      checkQuestion(
        'What is the update step of k-means?',
        'Move each centre to the mean of its points',
        ['Move each point to its centre', 'Add one more centre'],
        'Then the points are assigned again.',
      ),
    ],
    [
      'What it minimises',
      `= J = Σ ‖ xᵢ − centre of its cluster ‖²
This is called <b>inertia</b>. Both steps can only lower J, so the algorithm always stops. But it may stop in a poor solution. Run it from several starts and keep the lowest J. The <b>k-means++</b> method spreads the starting centres out.`,
      checkQuestion(
        'Can one step of k-means raise the inertia J?',
        'No, never',
        ['Yes, at the start', 'Yes, if k is large'],
        'Both steps can only lower J or keep it.',
      ),
    ],
    [
      'How many clusters?',
      `J always falls when k grows, and with k = n it is 0. So do not just minimise it.
- <b>Elbow</b>: plot J against k and look for the bend.
- <b>Silhouette</b>: compares the distance to the own cluster with the distance to the next one. Near 1 is good.
- Ask whether the clusters mean something and appear again in new data.`,
      checkQuestion(
        'Why not choose the k with the lowest J?',
        'J always falls when k grows',
        ['J cannot be computed', 'A low J is bad'],
        'With one cluster per point J would be 0.',
      ),
    ],
    [
      'Limits',
      `k-means expects round clusters of similar size and is sensitive to outliers and scales. Alternatives:
- <b>Gaussian mixtures</b>: soft membership and oval shapes, fitted with the EM algorithm
- <b>Hierarchical clustering</b>: a tree of merges
- <b>DBSCAN</b>: dense regions of any shape, and it marks outliers`,
      checkQuestion(
        'Your clusters are long and curved. Which method fits better?',
        'DBSCAN',
        ['k-means', 'Linear regression'],
        'It follows dense regions of any shape.',
      ),
    ],
    [
      'A warning for medicine',
      `Clustering always returns clusters, even in pure noise. New "disease subtypes" need to be confirmed in an independent dataset and must differ in something that matters, such as survival or treatment response.`,
      checkQuestion(
        'You find 3 clusters in one hospital. What comes next?',
        'Check them in independent data',
        ['Name them as new diseases', 'Raise k'],
        'Clustering returns clusters even in pure noise.',
      ),
    ],
  ],
  problems: [
    () => {
      const c = [randInt(0, 4), randInt(8, 12)],
        x = randInt(0, 14),
        t = Math.abs(x - c[0]);
      const X1 = t === Math.abs(x - c[1]) ? x + 1 : x,
        f = Math.abs(X1 - c[0]) < Math.abs(X1 - c[1]);
      return textProblem(
        `Centres at ${c[0]} and ${c[1]}. To which one does the point ${X1} belong?`,
        f ? `The centre at ${c[0]}` : `The centre at ${c[1]}`,
        [f ? `The centre at ${c[1]}` : `The centre at ${c[0]}`, 'Both'],
        `Distances: ${Math.abs(X1 - c[0])} and ${Math.abs(X1 - c[1])}.`,
      );
    },
    () => {
      const a = randInt(1, 5),
        b = a + randInt(1, 3),
        d = b + randInt(5, 8),
        e = d + randInt(1, 4);
      return numberProblem(
        `One cluster holds the points ${a}, ${b}, ${d}, ${e}. Where does its centre move?`,
        (a + b + d + e) / 4,
        `The mean: ${a + b + d + e}/4 = ${fmt((a + b + d + e) / 4)}.`,
        [(b + d) / 2 + 0.25, (a + e) / 2 + 0.5],
      );
    },
    () => {
      const c = randInt(3, 6),
        p = [c - randInt(1, 2), c + randInt(1, 3)];
      return numberProblem(
        `A centre at ${c} has the points ${p.join(' and ')}. What does this cluster add to J?`,
        (p[0] - c) ** 2 + (p[1] - c) ** 2,
        `${(p[0] - c) ** 2} + ${(p[1] - c) ** 2} = ${(p[0] - c) ** 2 + (p[1] - c) ** 2}.`,
        [Math.abs(p[0] - c) + Math.abs(p[1] - c), p[0] + p[1]],
      );
    },
    () =>
      textProblem(
        'You increase k and J falls. Does that prove the larger k is better?',
        'No, J always falls when k grows',
        ['Yes, a lower J is always better', 'Yes, but only for even k', 'No, J should rise'],
        'With one cluster per point J is 0, and nothing was learned.',
      ),
  ],
});
