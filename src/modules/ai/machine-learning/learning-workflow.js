defineLesson({
  id: 'learning-workflow',
  label: 'Workflow',
  title: 'How a machine learns',
  icon: '<rect x="4" y="6" width="14" height="24" rx="3"/><rect x="21" y="6" width="6" height="24" rx="2"/><rect x="30" y="6" width="6" height="24" rx="2"/><path d="M8 12h6M8 18h6M8 24h6"/>',
  idea: 'Nobody writes the rules by hand. The computer sees examples and adjusts the numbers inside a <b>model</b> until its answers fit. What counts is how well it works on <b>new cases</b>. So hide some data, start with a simple <b>baseline</b> and compare the errors.',
  medical:
    'A model that knows its own training patients by heart helps nobody. The ward needs good answers for the patient who arrives tomorrow.',
  formula: 'model: ŷ = f(x)     goal: a small error on new x',
  code: `from sklearn.model_selection import train_test_split
from sklearn.dummy import DummyClassifier
X_rest, X_test, y_rest, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=0)
X_train, X_val, y_train, y_val = train_test_split(X_rest, y_rest, test_size=0.25, random_state=0)
baseline = DummyClassifier().fit(X_train, y_train)   # always the most common class
print(baseline.score(X_val, y_val))`,
  reading: ['An Introduction to Statistical Learning (free book), chapter 2', 'https://www.statlearning.com'],
  exercise:
    'Choose a question from your work. Write down the features, the label, a baseline and how you would split the data.',
  quiz: {
    question:
      'A model has 99% accuracy on the patients it was trained on. What does this say about new patients?',
    options: [
      'Little, because it may have learned the training patients by heart',
      'It will reach 99% on them too',
      'It will be wrong for most of them',
    ],
    why: 'The model has already seen these answers, so a high score may be memory and not understanding. It may still do well, or it may fail. Only patients that were kept away from training can show this.',
  },
  sections: [
    [
      'What learning means',
      `In a normal program a person writes the rules: "if the temperature is above 38, say fever". In <b>machine learning</b> the computer finds the rule from examples. A <b>model</b> is a formula with adjustable numbers, the <b>parameters</b>. <b>Training</b> changes them step by step until the error on the examples is small.
The real goal is to be right on cases the model has never seen. This is called <b>generalisation</b>.`,
      checkQuestion(
        'What is the real goal of training a model?',
        'Good answers for new cases',
        ['No error on the training examples', 'As many parameters as possible'],
        'We already know the answers for the training examples, so nobody needs a model for them. The model is useful only if its rule also works for cases it has not seen. Perfect training results may be pure memory.',
      ),
    ],
    [
      'Features and labels',
      `Picture a table with one row per patient. The columns you give to the model are the <b>features</b> x. The column you want to know is the <b>label</b> y.
> Features: age 71, CRP 120, temperature 38.9
> Label: sepsis, yes
A feature must be known at the time of the prediction. The length of the hospital stay cannot help on the first day, because nobody knows it yet.`,
      checkQuestion(
        'From age, CRP and temperature you want to predict sepsis. What is the label?',
        'Sepsis, yes or no',
        ['The temperature', 'The age of the patient'],
        'The label is the answer the model has to find, and here that is sepsis. Age, CRP and temperature are known before the prediction. They go into the model, so they are features.',
      ),
    ],
    [
      'Three ways to learn',
      `- <b>Supervised</b>: every example has a label. Example: X-rays with a diagnosis.
- <b>Unsupervised</b>: there are no labels, and the model looks for structure. Example: groups of similar patients.
- <b>Reinforcement</b>: the model acts, gets a reward and tries to collect more of it. Example: a program that learns to play chess.
Most medical models are supervised, and good labels are the expensive part.`,
      checkQuestion(
        'A program tries insulin doses in a simulator and gets points when the blood sugar is good. Which kind of learning is it?',
        'Reinforcement learning',
        ['Supervised learning', 'Unsupervised learning'],
        'The program acts and then receives a reward. Nobody tells it the correct dose, so there are no labels as in supervised learning. It is also not just looking for groups, because its actions change what happens next.',
      ),
    ],
    [
      'Three parts of the data',
      `Split the data before you start:
- <b>Training set</b>, often 60 to 80%: the model learns from it.
- <b>Validation set</b>: you compare models and settings on it.
- <b>Test set</b>: used once, at the very end, for an honest result.
Think of exercises, a practice exam and the final exam. All data of one patient belong in the same part. Otherwise the model meets a person it already knows.`,
      checkQuestion(
        'One patient has five X-rays. How do you split them?',
        'All five go into the same part',
        ['One or two into each part', 'Each image at random'],
        'Images of one person look alike. If some are in training and some in the test set, the model can recognise the patient instead of the disease. The test result then looks better than it will be for new people.',
      ),
      flowFigure({
        label: 'Training set, validation set and test set are used one after the other',
        steps: ['Training set: learn', 'Validation set: compare and choose', 'Test set: one final result'],
      }),
    ],
    [
      'A baseline first',
      `Before you build something clever, build something trivial. A <b>baseline</b> always gives the most common class, or the mean for a number.
> 95 of 100 patients are healthy
> "Always healthy" has 95% accuracy and finds no ill patient
So a model with 95% accuracy may have learned nothing. Next compare with a simple model or with the score used in the clinic. A complex model must beat both.`,
      checkQuestion(
        '90% of patients recover. Your model has 90% accuracy. How much better is it than the baseline?',
        'Not better at all',
        ['90 percentage points better', '40 percentage points better'],
        'The baseline says "recovers" for everyone and is right in 90% of cases. Your model reaches the same number, so the gain is 90 − 90 = 0. Comparing with 50% is a mistake, since the classes are not equally common.',
      ),
    ],
    [
      'Too simple or too flexible',
      `Compare the error in training with the error in validation:
- Both high: <b>underfitting</b>. The model is too simple. Give it better features or more freedom.
- Training low, validation high: <b>overfitting</b>. It learned accidents of the training data. Use more data or a simpler model.
- Both low and close: good.
In the figure the training error (blue) keeps falling. The validation error (pink) falls and then rises again.`,
      checkQuestion(
        'Training error 30%, validation error 31%. Doctors reach 10%. What is the problem?',
        'Underfitting',
        ['Overfitting', 'The validation set is too easy'],
        'The model is bad even on the data it learned from, while doctors show that 10% is possible. So it is too simple or lacks good features. Overfitting would show a large gap, but here it is only 1 point.',
      ),
      graphFigure({
        label: 'Training and validation error against the flexibility of the model',
        x: [0, 10],
        y: [0, 6],
        curves: [
          [(c) => 0.3 + 4.7 * Math.exp(-0.45 * c), 'var(--blue)'],
          [(c) => 0.6 + 4.7 * Math.exp(-0.45 * c) + 0.035 * c ** 2],
        ],
        points: [[4.3, 1.93, 'best']],
      }),
    ],
  ],
  problems: [
    () => {
      const n = randInt(2, 20) * 100,
        [a, b, c] = pick([
          [70, 15, 15],
          [60, 20, 20],
          [80, 10, 10],
          [70, 20, 10],
        ]);
      return numberProblem(
        `You split ${n} patients into ${a}% training, ${b}% validation and ${c}% test. How many patients are in the test set?`,
        (n * c) / 100,
        `Take ${c}% of all patients: ${n}·${c / 100} = ${(n * c) / 100}. The training set gets ${(n * a) / 100} and the validation set ${(n * b) / 100}. Together these three numbers give ${n} again.`,
        [(n * a) / 100, (n * (b + c)) / 100, (n * (100 - c)) / 100],
      );
    },
    () => {
      const n = pick([100, 200, 400, 500]),
        k = (n / 100) * randInt(5, 40);
      return numberProblem(
        `${k} of ${n} patients are ill. What accuracy does the baseline "always healthy" reach, in %?`,
        (100 * (n - k)) / n,
        `The baseline is right for every healthy patient: ${n} − ${k} = ${n - k}. That is ${n - k}/${n} = ${fmt((100 * (n - k)) / n)}%. It misses all ${k} ill patients, so accuracy alone can hide a useless model.`,
        [(100 * k) / n, 50, 100],
        1,
        '%',
      );
    },
    () => {
      const kind = pick(['Overfitting', 'Underfitting', 'A good fit']),
        best = randInt(4, 6),
        train = kind === 'Underfitting' ? randInt(25, 35) : kind === 'Overfitting' ? randInt(0, 3) : best,
        val = train + (kind === 'Overfitting' ? randInt(18, 30) : 1);
      return textProblem(
        `Training error ${train}%, validation error ${val}%. Doctors reach about ${best}%. What do you see?`,
        kind,
        ['Overfitting', 'Underfitting', 'A good fit'],
        {
          Overfitting: `The gap is large: ${val} − ${train} = ${val - train} points. The model does well only on data it has seen, so it learned details that do not repeat in new patients.`,
          Underfitting: `The gap is only 1 point, but ${train}% is far above the ${best}% of doctors. The model fails even on its own training data, so it is too simple or lacks good features.`,
          'A good fit': `The gap is only 1 point, so the model also works on unseen data. Its training error of ${train}% is as low as the error of doctors, so it is not too simple either.`,
        }[kind],
      );
    },
    () => {
      const base = randInt(60, 90),
        gain = pick([-4, -2, 3, 5, 8]);
      return textProblem(
        `The most common class has ${base}% of the patients. Your model has ${base + gain}% accuracy. What do you conclude?`,
        gain > 0
          ? `It beats the baseline by ${gain} points`
          : `It is ${-gain} points worse than the baseline`,
        [
          gain > 0
            ? `It is ${gain} points worse than the baseline`
            : `It beats the baseline by ${-gain} points`,
          `It beats the baseline by ${base + gain - 50} points`,
          'Accuracy cannot be compared with a baseline',
        ],
        `Always naming the most common class is right in ${base}% of cases, so this is the bar. The model has ${base + gain}%, and ${base + gain} − ${base} = ${fmt(gain)} points. Comparing with 50% would be wrong, because the classes are not equally common.`,
      );
    },
  ],
});
