/* What to know before each lesson. Every entry must come earlier in curriculum.js. */
const PREREQUISITES = {
  /* 1.1 Vectors and Matrices */
  vectors: [],
  'dot-product': ['vectors'],
  matrices: ['vectors', 'dot-product'],
  'matrix-multiply': ['dot-product', 'matrices'],
  'special-matrices': ['matrix-multiply'],

  /* 1.2 Linear Systems */
  systems: ['matrices'],
  inverse: ['special-matrices', 'systems'],
  lu: ['inverse'],

  /* 1.3 Vector Spaces */
  subspaces: ['systems'],
  independence: ['subspaces'],
  'four-subspaces': ['independence'],
  'change-of-basis': ['inverse', 'independence'],

  /* 1.4 Orthogonality */
  projection: ['dot-product', 'systems'],
  'least-squares': ['projection'],
  'gram-schmidt': ['projection', 'special-matrices'],

  /* 1.5 Eigenvalues and SVD */
  determinant: ['matrix-multiply', 'independence'],
  eigenvectors: ['matrices', 'determinant'],
  diagonalisation: ['eigenvectors', 'change-of-basis'],
  'positive-definite': ['eigenvectors'],
  svd: ['diagonalisation', 'gram-schmidt'],
  pca: ['svd'],

  /* 2.1 Functions and Limits */
  functions: [],
  trigonometry: ['functions'],
  'exp-log': ['functions'],
  limits: ['functions', 'exp-log'],

  /* 2.2 Derivatives */
  derivative: ['limits'],
  rules: ['derivative', 'exp-log'],
  'chain-rule': ['rules'],
  implicit: ['chain-rule'],

  /* 2.3 Using Derivatives */
  optimise: ['rules'],
  'curve-sketching': ['optimise'],
  taylor: ['optimise'],

  /* 2.4 Integrals and Series */
  integral: ['derivative', 'rules'],
  substitution: ['integral', 'chain-rule'],
  improper: ['substitution', 'limits'],
  series: ['limits'],
  'differential-equations': ['exp-log', 'integral'],

  /* 2.5 Several Variables */
  gradient: ['vectors', 'chain-rule', 'optimise'],
  'jacobian-hessian': ['gradient', 'matrix-multiply'],
  lagrange: ['gradient'],
  'double-integrals': ['substitution', 'jacobian-hessian'],

  /* 3.1 Probability */
  probability: [],
  counting: ['probability'],
  conditional: ['probability'],

  /* 3.2 Random Variables */
  'random-variables': ['probability'],
  expectation: ['random-variables'],
  covariance: ['expectation'],
  distributions: ['random-variables', 'expectation', 'exp-log', 'integral'],
  'joint-distributions': ['random-variables', 'conditional', 'covariance'],
  'conditional-expectation': ['joint-distributions'],

  /* 3.3 Random Processes */
  'poisson-process': ['distributions'],
  'markov-chains': ['conditional', 'diagonalisation'],

  /* 3.4 Estimation */
  inequalities: ['expectation'],
  'central-limit': ['distributions', 'inequalities'],
  estimators: ['central-limit'],
  likelihood: ['estimators', 'exp-log', 'optimise'],
  confidence: ['central-limit', 'estimators'],
  'bayesian-inference': ['conditional', 'likelihood'],

  /* 3.5 Testing */
  'hypothesis-test': ['central-limit', 'confidence'],
  't-tests': ['hypothesis-test'],
  'chi-square': ['hypothesis-test'],
  power: ['hypothesis-test'],

  /* 4.1 Algorithms */
  'binary-search': ['exp-log'],
  sorting: ['binary-search'],
  hashing: ['binary-search'],
  dijkstra: ['binary-search'],
  alignment: ['binary-search', 'dijkstra'],
  triage: ['probability'],

  /* 4.2 Machine Learning */
  regression: ['projection', 'likelihood'],
  descent: ['gradient', 'regression'],
  regularisation: ['regression'],
  knn: ['vectors', 'regression'],
  'k-means': ['knn', 'expectation'],
  'naive-bayes': ['conditional'],
  trees: ['triage', 'regularisation'],
  svm: ['lagrange', 'regularisation'],

  /* 4.3 Clinical Evaluation */
  bayes: ['conditional'],
  roc: ['bayes'],
  calibration: ['roc'],
  bias: ['roc'],
  leakage: ['knn', 'roc'],

  /* 4.4 Deep Learning */
  neuron: ['dot-product', 'exp-log', 'descent'],
  backprop: ['chain-rule', 'neuron'],
  network: ['matrix-multiply', 'backprop'],
  optimisers: ['descent', 'network'],
  normalisation: ['network', 'expectation'],
  cnn: ['network'],
  rnn: ['backprop', 'network'],
  attention: ['matrix-multiply', 'network'],
  transformer: ['attention', 'normalisation'],
  sampling: ['attention', 'probability'],
  pretraining: ['transformer', 'sampling'],

  /* 4.5 PhD Research */
  segmentation: ['cnn', 'roc'],
  survival: ['conditional', 'hypothesis-test'],
  confounding: ['conditional', 'bias'],
  review: ['leakage', 'hypothesis-test', 'confounding'],

  /* 4.6 Diffusion Models */
  vae: ['network', 'distributions', 'likelihood'],
  gan: ['network'],
  diffusion: ['vae', 'distributions'],
  score: ['gradient', 'diffusion'],
  ddim: ['diffusion', 'score'],
  guidance: ['conditional', 'score'],
  'flow-matching': ['score', 'differential-equations'],
  'latent-diffusion': ['guidance', 'attention'],

  /* 4.7 World Models (JEPA) */
  mdp: ['markov-chains'],
  'world-model': ['mdp', 'network', 'vae'],
  'self-supervised': ['cnn', 'attention'],
  jepa: ['world-model', 'self-supervised'],
  collapse: ['jepa', 'expectation'],
  'energy-based': ['jepa', 'collapse'],
  'video-jepa': ['jepa', 'transformer'],
  'latent-planning': ['world-model', 'video-jepa'],
};
