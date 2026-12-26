/* What to know before each lesson. Every entry must come earlier in curriculum.js. */
const PREREQUISITES = {
  /* A.I Vectors and Matrices */
  vectors: [],
  'dot-product': ['vectors'],
  matrices: ['vectors', 'dot-product'],
  'matrix-multiply': ['dot-product', 'matrices'],
  'special-matrices': ['matrix-multiply'],

  /* A.II Linear Systems */
  systems: ['matrices'],
  inverse: ['special-matrices', 'systems'],
  lu: ['inverse'],

  /* A.III Vector Spaces */
  subspaces: ['systems'],
  independence: ['subspaces'],
  'four-subspaces': ['independence'],
  'change-of-basis': ['inverse', 'independence'],

  /* A.IV Orthogonality */
  projection: ['dot-product', 'systems'],
  'least-squares': ['projection'],
  'gram-schmidt': ['projection', 'special-matrices'],

  /* A.V Eigenvalues and SVD */
  determinant: ['matrix-multiply', 'independence'],
  eigenvectors: ['matrices', 'determinant'],
  diagonalisation: ['eigenvectors', 'change-of-basis'],
  'positive-definite': ['eigenvectors'],
  svd: ['diagonalisation', 'gram-schmidt'],
  pca: ['svd'],

  /* B.I Functions and Limits */
  functions: [],
  trigonometry: ['functions'],
  'exp-log': ['functions'],
  limits: ['functions', 'exp-log'],

  /* B.II Derivatives */
  derivative: ['limits'],
  rules: ['derivative', 'exp-log'],
  'chain-rule': ['rules'],
  implicit: ['chain-rule'],

  /* B.III Using Derivatives */
  optimise: ['rules'],
  'curve-sketching': ['optimise'],
  taylor: ['optimise'],

  /* B.IV Integrals and Series */
  integral: ['derivative', 'rules'],
  substitution: ['integral', 'chain-rule'],
  improper: ['substitution', 'limits'],
  series: ['limits'],
  'differential-equations': ['exp-log', 'integral'],

  /* B.V Several Variables */
  gradient: ['vectors', 'chain-rule', 'optimise'],
  'jacobian-hessian': ['gradient', 'matrix-multiply'],
  lagrange: ['gradient'],
  'double-integrals': ['substitution', 'jacobian-hessian'],

  /* C.I Probability */
  probability: [],
  counting: ['probability'],
  conditional: ['probability'],

  /* C.II Random Variables */
  'random-variables': ['probability'],
  expectation: ['random-variables'],
  covariance: ['expectation'],
  distributions: ['random-variables', 'expectation', 'exp-log', 'integral'],
  'joint-distributions': ['random-variables', 'conditional', 'covariance'],
  'conditional-expectation': ['joint-distributions'],

  /* C.III Random Processes */
  'poisson-process': ['distributions'],
  'markov-chains': ['conditional', 'diagonalisation'],

  /* C.IV Estimation */
  inequalities: ['expectation'],
  'central-limit': ['distributions', 'inequalities'],
  estimators: ['central-limit'],
  likelihood: ['estimators', 'exp-log', 'optimise'],
  confidence: ['central-limit', 'estimators'],
  'bayesian-inference': ['conditional', 'likelihood'],

  /* C.V Testing */
  'hypothesis-test': ['central-limit', 'confidence'],
  't-tests': ['hypothesis-test'],
  'chi-square': ['hypothesis-test'],
  power: ['hypothesis-test'],
  /* C.VI Information Theory */
  entropy: ['expectation', 'distributions', 'exp-log'],
  'cross-entropy': ['entropy', 'likelihood'],

  /* D.I Algorithms */
  'binary-search': ['exp-log'],
  sorting: ['binary-search'],
  hashing: ['binary-search'],
  dijkstra: ['binary-search'],
  alignment: ['binary-search', 'dijkstra'],
  triage: ['probability'],

  /* D.II Machine Learning */
  'learning-workflow': ['triage'],
  regression: ['learning-workflow', 'projection', 'likelihood'],
  descent: ['gradient', 'regression'],
  regularisation: ['regression'],
  'logistic-regression': ['likelihood', 'exp-log', 'descent'],
  softmax: ['logistic-regression', 'cross-entropy'],
  knn: ['vectors', 'regression'],
  'naive-bayes': ['conditional'],
  'model-selection': ['regularisation', 'knn'],
  trees: ['triage', 'regularisation', 'entropy'],
  svm: ['lagrange', 'regularisation'],
  'k-means': ['knn', 'expectation'],
  'gaussian-mixture': ['k-means', 'bayesian-inference'],

  /* D.III Clinical Evaluation */
  bayes: ['conditional'],
  roc: ['bayes'],
  calibration: ['roc'],
  bias: ['roc'],
  leakage: ['knn', 'roc'],

  /* D.IV Deep Learning */
  neuron: ['dot-product', 'logistic-regression'],
  backprop: ['chain-rule', 'neuron'],
  network: ['matrix-multiply', 'backprop', 'softmax'],
  initialisation: ['network', 'covariance'],
  optimisers: ['descent', 'network'],
  normalisation: ['initialisation', 'expectation'],
  cnn: ['network'],
  resnet: ['cnn', 'normalisation'],
  rnn: ['backprop', 'network'],
  embeddings: ['dot-product', 'network'],
  attention: ['matrix-multiply', 'softmax', 'embeddings'],
  transformer: ['attention', 'normalisation', 'resnet'],
  sampling: ['attention', 'softmax', 'entropy'],
  pretraining: ['transformer', 'sampling'],
  'vision-transformer': ['transformer', 'cnn'],
  'graph-networks': ['dijkstra', 'network', 'matrix-multiply'],
  explainability: ['cnn', 'gradient', 'trees'],

  /* D.V PhD Research */
  segmentation: ['cnn', 'roc'],
  survival: ['conditional', 'hypothesis-test'],
  confounding: ['conditional', 'bias'],
  review: ['leakage', 'hypothesis-test', 'confounding'],

  /* D.VI Diffusion Models */
  autoencoder: ['network', 'pca'],
  'gaussian-tools': ['distributions', 'cross-entropy'],
  elbo: ['gaussian-mixture', 'autoencoder', 'cross-entropy', 'inequalities'],
  vae: ['autoencoder', 'gaussian-tools', 'elbo'],
  gan: ['network', 'logistic-regression'],
  diffusion: ['vae', 'gaussian-tools'],
  'forward-process': ['diffusion', 'gaussian-tools'],
  'reverse-process': ['forward-process', 'bayesian-inference'],
  'denoising-loss': ['reverse-process', 'elbo'],
  'denoising-unet': ['denoising-loss', 'segmentation', 'attention'],
  score: ['gradient', 'denoising-loss'],
  'diffusion-sde': ['score', 'differential-equations'],
  ddim: ['reverse-process', 'score'],
  guidance: ['conditional', 'score'],
  'flow-matching': ['score', 'differential-equations'],
  'latent-diffusion': ['guidance', 'attention', 'denoising-unet', 'autoencoder'],
  'inverse-problems': ['guidance', 'bayesian-inference'],
  'generative-evaluation': ['gan', 'latent-diffusion', 'leakage'],

  /* D.VII World Models (JEPA) */
  mdp: ['markov-chains'],
  'q-learning': ['mdp', 'network'],
  'policy-gradient': ['q-learning', 'softmax'],
  'world-model': ['mdp', 'network', 'vae'],
  'latent-dynamics': ['world-model', 'rnn', 'elbo'],
  'self-supervised': ['cnn', 'attention'],
  jepa: ['world-model', 'self-supervised'],
  collapse: ['jepa', 'expectation'],
  'energy-based': ['jepa', 'collapse'],
  'video-jepa': ['jepa', 'transformer'],
  'latent-planning': ['world-model', 'video-jepa'],
};
