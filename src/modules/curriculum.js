/* The map of the village: 4 modules, each with chapters, each with lessons in learning order.
   Ids of modules and chapters must all be different, because test scores are saved under them.
   To add a lesson: create its file, add its id here and in prerequisites.js,
   and add a <script> tag in index.html. */
const MODULES = [
  {
    id: 'linear-algebra',
    title: 'Linear Algebra',
    guide: 'vector',
    greeting: 'Hop on! Every picture, word and patient becomes an arrow here.',
    chapters: [
      {
        id: 'vectors-matrices',
        title: 'Vectors and Matrices',
        blurb: 'The two objects everything else is built from.',
        lessons: ['vectors', 'dot-product', 'matrices', 'matrix-multiply', 'special-matrices'],
      },
      {
        id: 'linear-systems',
        title: 'Linear Systems',
        blurb: 'Many equations, solved at once.',
        lessons: ['systems', 'inverse', 'lu'],
      },
      {
        id: 'vector-spaces',
        title: 'Vector Spaces',
        blurb: 'What can be reached, and what gets lost.',
        lessons: ['subspaces', 'independence', 'four-subspaces', 'change-of-basis'],
      },
      {
        id: 'orthogonality',
        title: 'Orthogonality',
        blurb: 'Right angles, shadows and best fits.',
        lessons: ['projection', 'least-squares', 'gram-schmidt'],
      },
      {
        id: 'eigen-svd',
        title: 'Eigenvalues and SVD',
        blurb: 'The directions that explain a matrix.',
        lessons: ['determinant', 'eigenvectors', 'diagonalisation', 'positive-definite', 'svd', 'pca'],
      },
    ],
  },
  {
    id: 'calculus',
    title: 'Calculus',
    guide: 'explorer',
    greeting: 'I climb hills all day. A slope tells me which way is up.',
    chapters: [
      {
        id: 'functions-limits',
        title: 'Functions and Limits',
        blurb: 'The curves you will meet again and again.',
        lessons: ['functions', 'trigonometry', 'exp-log', 'limits'],
      },
      {
        id: 'derivatives',
        title: 'Derivatives',
        blurb: 'How fast does it change?',
        lessons: ['derivative', 'rules', 'chain-rule', 'implicit'],
      },
      {
        id: 'using-derivatives',
        title: 'Using Derivatives',
        blurb: 'Find the best point and copy any curve.',
        lessons: ['optimise', 'curve-sketching', 'taylor'],
      },
      {
        id: 'integrals',
        title: 'Integrals and Series',
        blurb: 'Add up tiny pieces, even infinitely many.',
        lessons: ['integral', 'substitution', 'improper', 'series', 'differential-equations'],
      },
      {
        id: 'several-variables',
        title: 'Several Variables',
        blurb: 'Landscapes instead of curves.',
        lessons: ['gradient', 'jacobian-hessian', 'lagrange', 'double-integrals'],
      },
    ],
  },
  {
    id: 'probability-statistics',
    title: 'Probability and Statistics',
    guide: 'dice',
    greeting: 'I never know what I will roll, but I know how often.',
    chapters: [
      {
        id: 'probability-basics',
        title: 'Probability',
        blurb: 'Count, combine and update chances.',
        lessons: ['probability', 'counting', 'conditional'],
      },
      {
        id: 'distributions-chapter',
        title: 'Random Variables',
        blurb: 'Numbers that depend on luck.',
        lessons: [
          'random-variables',
          'expectation',
          'covariance',
          'distributions',
          'joint-distributions',
          'conditional-expectation',
        ],
      },
      {
        id: 'processes',
        title: 'Random Processes',
        blurb: 'Chance that unfolds in time.',
        lessons: ['poisson-process', 'markov-chains'],
      },
      {
        id: 'estimation',
        title: 'Estimation',
        blurb: 'From a sample to the truth.',
        lessons: [
          'inequalities',
          'central-limit',
          'estimators',
          'likelihood',
          'confidence',
          'bayesian-inference',
        ],
      },
      {
        id: 'testing',
        title: 'Testing',
        blurb: 'Is it real or is it luck?',
        lessons: ['hypothesis-test', 't-tests', 'chi-square', 'power'],
      },
      {
        id: 'information',
        title: 'Information Theory',
        blurb: 'Measure surprise, and the distance between beliefs.',
        lessons: ['entropy', 'cross-entropy'],
      },
    ],
  },
  {
    id: 'ai',
    title: 'AI / ML / DL',
    guide: 'robot',
    greeting: 'Now we put the maths to work and build machines that learn.',
    chapters: [
      {
        id: 'algorithms',
        title: 'Algorithms',
        blurb: 'Clear rules, written by hand.',
        lessons: ['binary-search', 'sorting', 'hashing', 'dijkstra', 'alignment', 'triage'],
      },
      {
        id: 'machine-learning',
        title: 'Machine Learning',
        blurb: 'Let the data write the rules.',
        lessons: [
          'learning-workflow',
          'regression',
          'descent',
          'regularisation',
          'logistic-regression',
          'softmax',
          'knn',
          'naive-bayes',
          'model-selection',
          'trees',
          'svm',
          'k-means',
          'gaussian-mixture',
        ],
      },
      {
        id: 'evaluation',
        title: 'Clinical Evaluation',
        blurb: 'Is the model good enough for a patient?',
        lessons: ['bayes', 'roc', 'calibration', 'bias', 'leakage'],
      },
      {
        id: 'deep-learning',
        title: 'Deep Learning',
        blurb: 'Many simple neurons, stacked in layers.',
        lessons: [
          'neuron',
          'backprop',
          'network',
          'initialisation',
          'optimisers',
          'normalisation',
          'cnn',
          'resnet',
          'rnn',
          'embeddings',
          'attention',
          'transformer',
          'sampling',
          'pretraining',
          'vision-transformer',
          'graph-networks',
          'explainability',
        ],
      },
      {
        id: 'research',
        title: 'PhD Research',
        blurb: 'Real studies, with all their traps.',
        lessons: ['segmentation', 'survival', 'confounding', 'review'],
      },
      {
        id: 'diffusion-models',
        title: 'Diffusion Models',
        blurb: 'Start from pure noise and paint something new, one small step at a time.',
        featured: 'painter',
        lessons: [
          'autoencoder',
          'gaussian-tools',
          'elbo',
          'vae',
          'gan',
          'diffusion',
          'forward-process',
          'reverse-process',
          'denoising-loss',
          'denoising-unet',
          'score',
          'diffusion-sde',
          'ddim',
          'guidance',
          'flow-matching',
          'latent-diffusion',
          'inverse-problems',
          'generative-evaluation',
        ],
      },
      {
        id: 'world-models',
        title: 'World Models (JEPA)',
        blurb: 'Imagine what happens next, then choose what to do.',
        featured: 'dreamer',
        lessons: [
          'mdp',
          'q-learning',
          'policy-gradient',
          'world-model',
          'latent-dynamics',
          'self-supervised',
          'jepa',
          'collapse',
          'energy-based',
          'video-jepa',
          'latent-planning',
        ],
      },
    ],
  },
];

/* Flat list of all lessons in order. Each lesson learns its place:
     number: "B.III.1" is lesson 1 of chapter III in module B
     index: position in this list, used internally
     needs: the lessons to know before this one */
const MODULE_LETTERS = ['A', 'B', 'C', 'D'];
const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const LESSONS = [];
MODULES.forEach((module, m) => {
  module.number = MODULE_LETTERS[m];
  module.chapters.forEach((chapter, c) => {
    chapter.roman = ROMAN_NUMERALS[c];
    chapter.number = `${module.number}.${chapter.roman}`;
    chapter.lessons.forEach((id, i) => {
      const lesson = lessonsById.get(id);
      if (!lesson) throw new Error(`Lesson "${id}" is in the curriculum but its file is not loaded`);
      if (!PREREQUISITES[id]) throw new Error(`Lesson "${id}" has no entry in prerequisites.js`);
      const needs = PREREQUISITES[id].map((needed) => {
        const earlier = LESSONS.find((other) => other.id === needed);
        if (!earlier) throw new Error(`"${id}" needs "${needed}", which must come earlier`);
        return earlier;
      });
      const index = LESSONS.length;
      LESSONS.push(
        Object.assign(lesson, { module, chapter, needs, index, number: `${chapter.number}.${i + 1}` }),
      );
    });
  });
});

/** Everything that ends with a test. */
const COURSE_PARTS = MODULES.flatMap((module) => [module, ...module.chapters]);
