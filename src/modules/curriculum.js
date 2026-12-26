/* The map of the village: 4 modules, each with chapters, each with lessons in learning order.
   To add a lesson: create its file, add its id here and add a <script> tag in index.html. */
const MODULES = [
  {
    id: 'linear-algebra',
    title: 'Linear Algebra',
    guide: 'vector',
    greeting: 'Hop on! Every picture, word and patient becomes an arrow here.',
    chapters: [
      {
        id: 'linear-algebra',
        lessons: [
          'vectors',
          'dot-product',
          'matrices',
          'matrix-multiply',
          'systems',
          'determinant',
          'projection',
          'eigenvectors',
        ],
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
        id: 'calculus',
        lessons: [
          'functions',
          'exp-log',
          'derivative',
          'rules',
          'chain-rule',
          'optimise',
          'gradient',
          'integral',
        ],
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
        id: 'probability-statistics',
        lessons: [
          'probability',
          'conditional',
          'expectation',
          'distributions',
          'central-limit',
          'likelihood',
          'confidence',
          'hypothesis-test',
        ],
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
        lessons: ['binary-search', 'dijkstra', 'alignment', 'triage'],
      },
      {
        id: 'machine-learning',
        title: 'Machine Learning',
        blurb: 'Let the data write the rules.',
        lessons: ['regression', 'descent', 'knn', 'k-means'],
      },
      {
        id: 'evaluation',
        title: 'Clinical Evaluation',
        blurb: 'Is the model good enough for a patient?',
        lessons: ['bayes', 'roc', 'bias', 'leakage'],
      },
      {
        id: 'deep-learning',
        title: 'Deep Learning',
        blurb: 'Many simple neurons, stacked in layers.',
        lessons: ['neuron', 'backprop', 'network', 'cnn', 'attention', 'sampling'],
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
        lessons: ['vae', 'diffusion', 'score', 'guidance'],
      },
      {
        id: 'world-models',
        title: 'World Models (JEPA)',
        blurb: 'Imagine what happens next, then choose what to do.',
        featured: 'dreamer',
        lessons: ['world-model', 'jepa', 'collapse', 'latent-planning'],
      },
    ],
  },
];

/* Flat list of all lessons in order, each with links to its chapter and module. */
const LESSONS = MODULES.flatMap((module) =>
  module.chapters.flatMap((chapter) =>
    chapter.lessons.map((id) => {
      const lesson = lessonsById.get(id);
      if (!lesson) throw new Error(`Lesson "${id}" is in the curriculum but its file is not loaded`);
      return Object.assign(lesson, { chapter, module });
    }),
  ),
);
LESSONS.forEach((lesson, index) => (lesson.index = index));
const chapterTitle = (lesson) => lesson.chapter.title || lesson.module.title;
