defineLesson({
  id: 'knn',
  label: 'Overfit',
  title: 'Ask the neighbours',
  icon: '<circle cx="20" cy="17" r="12" stroke-dasharray="4 4"/><circle cx="20" cy="17" r="2"/><circle cx="14" cy="13" r="2"/><circle cx="26" cy="20" r="2"/>',
  idea: '<b>k-nearest neighbours</b> predicts from the k most similar patients. With k = 1 it scores 100% on patients it has seen, because it memorises each one with its noise. It does worse on new patients. That is <b>overfitting</b> (high variance). With a very large k it only predicts the majority, which is <b>underfitting</b> (high bias). Choose k on a <b>validation set</b>, then report the result once on a separate <b>test set</b>.',
  medical:
    '"Patients like mine" tools work this way. In high dimensions distances lose meaning, so modern systems compare learned embeddings instead of raw lab values.',
  formula: 'expected error = bias² + variance + noise',
  code: `from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import cross_val_score
for k in range(1, 56, 2):
    acc = cross_val_score(KNeighborsClassifier(k), X, y, cv=5).mean()
    print(k, round(acc, 3))`,
  reading: [
    'Cover and Hart (1967), Nearest neighbor pattern classification',
    'https://doi.org/10.1109/TIT.1967.1053964',
  ],
  exercise:
    'Plot training and validation accuracy against k. Mark where the model overfits and where it underfits.',
  quiz: {
    question:
      'You tried 28 values of k on the validation set and kept the best one. Why is its validation accuracy too optimistic?',
    options: [
      'You picked the maximum of many noisy scores',
      'k-NN has no training step',
      'Validation sets are always too easy',
    ],
    why: 'Each score is a bit too high or too low by chance. If you take the highest of 28, you probably pick one that was lucky. On new patients this luck is gone, so only an untouched test set gives an honest number.',
  },
  sections: [
    [
      'Classify by similarity',
      `<b>k-nearest neighbours</b> (kNN) has no training. To classify a new patient, find the k most similar known patients and let them vote.
> k = 5, and the neighbours are ill, ill, healthy, ill, healthy
> 3 of 5 votes: predict "ill", with an estimated probability of 0.6`,
      checkQuestion(
        'k = 3, neighbours: ill, healthy, ill. What is the prediction?',
        'Ill',
        ['Healthy', 'No decision'],
        'The three nearest patients vote. Two of them are ill and one is healthy, so "ill" wins with 2 of 3 votes. With two classes and an odd k, there is never a tie.',
      ),
    ],
    [
      'Distance',
      `= Euclidean: d(a, b) = √ Σ (aᵢ − bᵢ)²
> a = (1, 2), b = (4, 6): √(9 + 16) = 5
Manhattan distance adds |aᵢ − bᵢ|, here 7. For text and images, cosine similarity between embeddings is common.`,
      checkQuestion(
        'What is the Euclidean distance between (0, 0) and (3, 4)?',
        '5',
        ['7', '25'],
        'Square the difference in each direction, add, and take the root: √(3² + 4²) = √(9 + 16) = √25 = 5. The value 7 adds the two sides directly (Manhattan distance), and 25 forgets the root.',
      ),
    ],
    [
      'Scale your features',
      `Age ranges from 0 to 100, creatinine from 0.5 to 5. Without scaling, age decides everything. Standardise each feature with its mean and SD from the <b>training</b> set:
= z = (x − mean) / SD`,
      checkQuestion(
        'Why standardise features before kNN?',
        'So that no feature dominates only because of its units',
        ['So that labels are balanced', 'To get more neighbours'],
        'A distance adds up the differences of all features. If age runs from 0 to 100 and creatinine only from 0.5 to 5, age would decide almost alone. After standardising, each feature is counted in its own SDs. Labels are not affected.',
      ),
    ],
    [
      'Choosing k',
      `- Small k: the border is wiggly and follows noise. Low bias, high variance.
- Large k: the border is smooth and may miss real detail. High bias, low variance.
This is the <b>bias-variance trade-off</b>. Bias is error from being too simple. Variance is error from reacting too strongly to the particular training data.`,
      checkQuestion(
        'k = 1 usually gives...',
        'low bias and high variance',
        ['high bias and low variance', 'no error on new data'],
        'With k = 1, each training point decides alone about the area around it. The border can follow every detail, so bias is low. But it also follows random noise, and with other training patients it would look quite different. That is high variance.',
      ),
    ],
    [
      'Validation and cross-validation',
      `Never choose k on the test set. Split off a <b>validation</b> set, or use <b>5-fold cross-validation</b>: cut the training data into 5 parts, train on 4 and validate on the fifth, rotate, average the 5 scores. Then use the test set once, at the very end.`,
      checkQuestion(
        'In 5-fold cross-validation, how often is each patient used for validation?',
        'Once',
        ['Five times', 'Never'],
        'The data are cut into 5 parts, and each patient sits in exactly one of them. Each part has one turn as the validation part, so every patient is validated once. In the other four rounds the patient is used for training.',
      ),
    ],
    [
      'The curse of dimensionality',
      `With hundreds of features, all points are far away from each other and "near" loses its meaning. That is why we use kNN on a few good features, or on <b>embeddings</b> learned by a neural network. Searching such embeddings is the retrieval step of RAG systems.`,
      checkQuestion(
        'What happens to distances in very high dimensions?',
        'Almost all points are similarly far away',
        ['They go to 0', 'They become negative'],
        'Each new feature adds another difference to the distance. With hundreds of features, all these sums become similar, so the nearest patient is hardly nearer than any other. Distances do not shrink to 0, and they can never be negative.',
      ),
    ],
  ],
  problems: [
    () => {
      const k = pick([3, 5, 7]),
        a = randInt(0, k);
      return numberProblem(
        `k = ${k}. ${a} neighbours are ill, ${k - a} are healthy. What probability of "ill" does kNN report?`,
        a / k,
        `The reported probability is the share of ill neighbours among the ${k} nearest: ${a}/${k} = ${fmt(a / k)}. ${2 * a > k ? 'That is more than half, so kNN predicts "ill".' : 'That is less than half, so kNN predicts "healthy".'}`,
        [(k - a) / k, a / (k + 1), 1 / k],
      );
    },
    () => {
      const p = pick([
          [3, 4, 5],
          [6, 8, 10],
          [5, 12, 13],
        ]),
        a = [randInt(0, 5), randInt(0, 5)];
      return numberProblem(
        `What is the Euclidean distance between (${a}) and (${[a[0] + p[0], a[1] + p[1]]})?`,
        p[2],
        `The two points differ by ${p[0]} in the first number and by ${p[1]} in the second. Square, add and take the root: √(${p[0] ** 2} + ${p[1] ** 2}) = √${p[2] ** 2} = ${p[2]}. Adding ${p[0]} + ${p[1]} directly would be the Manhattan distance.`,
        [p[0] + p[1], p[2] ** 2],
      );
    },
    () => {
      const m = pick([50, 60, 70]),
        s = pick([5, 10]),
        z = randNonZero(-3, 3);
      return numberProblem(
        `Training mean ${m}, SD ${s}. What is the standardised value of ${m + z * s}?`,
        z,
        `Subtract the training mean, then divide by the SD: (${m + z * s} − ${m})/${s} = ${fmt(z * s)}/${s} = ${fmt(z)}. So the value lies ${Math.abs(z)} SD${Math.abs(z) === 1 ? '' : 's'} ${z > 0 ? 'above' : 'below'} the mean. Without the division you would still be in the old unit.`,
        [z * s, -z],
      );
    },
    () =>
      textProblem(
        'You raise k from 1 to 50. What happens?',
        'The border gets smoother: more bias, less variance',
        ['The border gets more wiggly', 'Training accuracy rises to 100%', 'The model needs fewer data'],
        'With 50 voters, one odd patient hardly matters, so the border gets smoother and depends less on chance (less variance). But small real groups are outvoted too, which adds bias. Training accuracy usually falls, since k = 1 already fits every training point.',
      ),
  ],
});
