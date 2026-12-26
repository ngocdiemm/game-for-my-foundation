defineLesson({
  id: 'model-selection',
  label: 'Choose a model',
  title: 'Pick a winner, stay honest',
  icon: '<rect x="4" y="5" width="32" height="6" rx="3"/><rect x="4" y="15" width="32" height="6" rx="3"/><rect x="4" y="25" width="32" height="6" rx="3"/><path d="M12 5v6M20 15v6M28 25v6"/>',
  idea: 'Some numbers are learned from the data, others you must choose yourself: the <b>hyperparameters</b>. Try many settings with <b>cross-validation</b>, but do not believe the score of the winner, because it was also lucky. <b>Nested</b> cross-validation or an untouched test set gives the honest number.',
  medical:
    'With 200 patients one split into training and validation depends a lot on chance. Cross-validation uses every patient for both jobs, but never at the same time.',
  formula: 'CV error = (1/k)·Σ errorⱼ     SE = SD(errorⱼ)/√k',
  code: `from sklearn.model_selection import GridSearchCV, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
pipe = make_pipeline(StandardScaler(), LogisticRegression())
inner = GridSearchCV(pipe, {'logisticregression__C': [0.01, 0.1, 1, 10]}, cv=5)
print(cross_val_score(inner, X, y, cv=5).mean())   # nested: an honest score`,
  reading: [
    'Bergstra and Bengio (2012), Random Search for Hyper-Parameter Optimization',
    'https://www.jmlr.org/papers/v13/bergstra12a.html',
  ],
  exercise:
    'Take random labels and 1,000 random features. Choose the 10 best features on all data, then cross-validate. Explain the good score.',
  quiz: {
    question:
      'The test score disappoints you. You change λ and test again on the same test set. What has happened?',
    options: [
      'The test set has become a second validation set',
      'Nothing, a test set can be used many times',
      'The model has now been trained on the test labels',
    ],
    why: 'You used the test result to make a choice, and that is the job of a validation set. The next score is partly fitted to these patients and looks too good. For an honest number you now need new data.',
  },
  sections: [
    [
      'Learned or chosen?',
      `<b>Parameters</b> are found by training, such as the weights w and b. <b>Hyperparameters</b> are set by you before training starts:
- the number of neighbours k in kNN
- the penalty λ in ridge regression
- the learning rate η
Training cannot choose λ for you. A penalty always makes the training error larger, so the training data would vote for λ = 0. You need data that were not used for training.`,
      checkQuestion(
        'What is λ in ridge regression?',
        'A hyperparameter',
        ['A parameter learned in training', 'A feature'],
        'You fix λ before training, and training then finds the weights for this λ. If training could choose, it would take λ = 0, because this gives the lowest training error. So λ is chosen on validation data.',
      ),
    ],
    [
      'Grid or random search',
      `<b>Grid search</b> tries every combination of a few values. <b>Random search</b> draws the combinations by chance.
> Two hyperparameters, 9 trials
> Grid 3 × 3: only 3 different values of each
> Random: 9 different values of each
Often only one of them really matters, and then random search explores it better. Use steps that multiply, such as 0.001, 0.01, 0.1, 1. With cross-validation each trial is trained once per fold.`,
      checkQuestion(
        'Grid search with 4 values of λ and 5 learning rates, each with 5-fold cross-validation. How many trainings?',
        '100',
        ['20', '14'],
        'Every λ is combined with every learning rate: 4·5 = 20 settings. Each setting is trained once per fold, so 20·5 = 100. Adding 4 + 5 + 5 = 14 would mean that you never combine them.',
      ),
    ],
    [
      'Do k-fold properly',
      `You know the idea: split into k folds, validate on each one once and take the mean. The details matter:
- Keep the share of ill patients equal in all folds (<b>stratified</b>).
- Keep all data of one patient in one fold (<b>grouped</b>).
- Repeat every step that learns from data inside each fold: scaling, filling gaps, choosing features.
Otherwise the validation fold leaks into training, and the score is too good.`,
      checkQuestion(
        'You standardise features before cross-validation. Where does the mean come from?',
        'In each fold, from its training part only',
        ['Once, from all the data', 'From the validation part of each fold'],
        'The validation part plays the role of future patients, and you cannot know their values yet. A mean over all data already contains them. With scaling the effect is often small, but with feature selection it can be huge.',
      ),
    ],
    [
      'The winner was lucky',
      `Every validation score is the true quality plus some luck. If you take the best of 50 scores, you also select good luck. So the score of the winner is <b>too optimistic</b>.
<b>Nested cross-validation</b> solves this with two loops:
- The inner loop chooses the hyperparameters.
- The outer loop tests this whole procedure on a fold that the inner loop never saw.
It costs time: 5 outer folds, 5 inner folds and 20 settings are 500 trainings.`,
      checkQuestion(
        'What is the outer loop in nested cross-validation for?',
        'To measure the quality on data not used for choosing',
        ['To choose the hyperparameters', 'To give the model more training data'],
        'The inner loop already chooses, so its best score contains luck. The outer fold took no part in that choice. Therefore its score shows how the whole procedure, search included, works on new patients.',
      ),
    ],
    [
      'Learning curves',
      `Train on 100, 200, 400 ... patients and draw both errors. This <b>learning curve</b> tells you what to do next.
- A large gap that is still closing: more data will help.
- Both curves are flat, close together and too high: more data will not help. You need better features or a more flexible model.
In the figure the validation error (pink) still falls while the training error (blue) rises.`,
      checkQuestion(
        'Both curves are flat, close together and too high. What helps?',
        'Better features or a more flexible model',
        ['Twice as many patients', 'A stronger penalty'],
        'The curves have already met, so the model has learned all it can from this input. More patients would only confirm the same high error. A stronger penalty makes the model even simpler, and it is too simple already.',
      ),
      graphFigure({
        label: 'Learning curve: training and validation error against the number of patients in hundreds',
        x: [0, 10],
        y: [0, 0.6],
        curves: [
          [(n) => 0.2 - 0.17 * Math.exp(-0.25 * n), 'var(--blue)'],
          [(n) => 0.22 + 0.3 * Math.exp(-0.3 * n)],
        ],
      }),
    ],
    [
      'Prefer the simple model',
      `Small differences between scores are often noise. The <b>one-standard-error rule</b>: find the lowest error, add its standard error, and take the simplest model below this limit.
> 20 features: error 0.200, SE 0.015, limit 0.215
> 8 features: 0.210, below the limit
> 3 features: 0.260, above it
> Choose 8 features
Simple models are easier to explain, to check and to use at another hospital. Start with one, and add complexity only if it pays.`,
      checkQuestion(
        'Errors: 20 features 0.18 (SE 0.02), 5 features 0.19, 2 features 0.25. What does the rule choose?',
        '5 features',
        ['20 features', '2 features'],
        'The limit is the lowest error plus its standard error: 0.18 + 0.02 = 0.20. The model with 5 features has 0.19 and stays below it. With 2 features the error 0.25 is clearly worse, so simpler is not always better.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(3, 6),
        b = randInt(2, 5),
        k = pick([5, 10]);
      return numberProblem(
        `Grid search: ${a} values of λ, ${b} learning rates, ${k}-fold cross-validation. How many trainings?`,
        a * b * k,
        `Every λ meets every learning rate, so there are ${a}·${b} = ${a * b} settings. Each one is trained ${k} times, once per fold: ${a * b}·${k} = ${a * b * k}. The numbers multiply, because all combinations are tried.`,
        [a * b, a + b + k, (a + b) * k],
      );
    },
    () => {
      const e = Array.from({ length: 5 }, () => randInt(10, 30)),
        sum = e.reduce((a, b) => a + b);
      return numberProblem(
        `The errors in 5 folds are ${e.join('%, ')}%. What is the cross-validation error, in %?`,
        sum / 5,
        `It is the mean over all folds: ${sum}/5 = ${fmt(sum / 5)}%. Reporting only the best fold (${Math.min(...e)}%) would mean choosing the patients that happened to be easy.`,
        [Math.min(...e), Math.max(...e), sum / 4],
        1,
        '%',
      );
    },
    () => {
      const low = randInt(15, 25),
        se = randInt(2, 4),
        inside = pick([true, false]),
        mid = inside ? low + randInt(1, se - 1) : low + se + randInt(1, 3),
        small = low + se + randInt(5, 9);
      return textProblem(
        `Errors: 30 features ${low}% (standard error ${se}%), 10 features ${mid}%, 3 features ${small}%. What does the one-standard-error rule choose?`,
        inside ? '10 features' : '30 features',
        ['30 features', '10 features', '3 features'],
        `The limit is the lowest error plus its standard error: ${low} + ${se} = ${low + se}%. ${
          inside
            ? `The model with 10 features has ${mid}% and stays below it, the one with 3 features does not. So 10 features is the simplest good model.`
            : `Both smaller models lie above it, with ${mid}% and ${small}%. The rule counts such a difference as real, so the model with 30 features stays.`
        }`,
      );
    },
    () => {
      const gap = pick([true, false]),
        train = gap ? randInt(2, 6) : randInt(24, 30),
        val = train + (gap ? randInt(15, 22) : 1);
      return textProblem(
        `At the end of the learning curve the training error is ${train}% and the validation error ${val}%${gap ? ' and still falling' : ', both flat'}. Your goal is ${gap ? 10 : 12}%. What helps most?`,
        gap ? 'More patients' : 'Better features or a more flexible model',
        ['More patients', 'Better features or a more flexible model', 'Choosing settings on the test set'],
        gap
          ? `The gap is ${val} − ${train} = ${val - train} points, and the validation error still falls. The model fits its own data well, but has seen too few patients to find what is general.`
          : `The gap is only 1 point, so the model has learned what it can. Even in training it has ${train}%, far above the goal. More patients would not lower that number.`,
      );
    },
  ],
});
