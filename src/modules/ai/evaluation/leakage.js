defineLesson({
  id: 'leakage',
  label: 'Leakage',
  title: 'Split without leaking',
  icon: '<path d="M20 4v26" stroke-dasharray="4 4"/><rect x="4" y="9" width="10" height="16" rx="2"/><rect x="26" y="9" width="10" height="16" rx="2"/>',
  idea: '<b>Data leakage</b> means the model sees information in training that it will not have in real use. Two scans of one person are almost copies. If one is in training and the other is in the test set, the model can recognise the person instead of the disease, and the score looks too good. Split by <b>patient</b>, never by image. Fit scaling, feature selection and tuning on training data only.',
  medical:
    'A review found leakage in papers from 17 scientific fields. In medicine, a random split over images is one of the first things a careful reviewer looks for.',
  formula: 'patients(train) ∩ patients(test) = ∅',
  code: `from sklearn.model_selection import GroupShuffleSplit
split = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=0)
train, test = next(split.split(X, y, groups=patient_id))
assert not set(patient_id[train]) & set(patient_id[test])`,
  reading: [
    'Kapoor and Narayanan (2023), Leakage and the reproducibility crisis in ML-based science, Patterns',
    'https://doi.org/10.1016/j.patter.2023.100804',
  ],
  exercise:
    'Take any dataset with several images per patient. Compare a random split with a patient split and report both scores.',
  quiz: {
    question:
      'You normalise all images with the mean of the whole dataset and then split. Is that a problem?',
    options: [
      'Yes, test data influenced the preprocessing',
      'No, normalisation is harmless',
      'Only if the images are in colour',
    ],
    why: 'The mean of the whole dataset also contains the test images, so a little information from them reaches the training. Here the effect is often small, but with other steps it can be large. Split first, then compute the mean on the training set only.',
  },
  sections: [
    [
      'Why we split data',
      `A model must work on patients it has never seen. So we hide some data.
- <b>Training set</b>: the model learns its weights here.
- <b>Validation set</b>: you choose settings here (learning rate, architecture, when to stop).
- <b>Test set</b>: touched once, at the end, for the honest number.
Common shares are 70/15/15 or 80/10/10.`,
      checkQuestion(
        'On which set do you choose the learning rate?',
        'Validation set',
        ['Test set', 'All data'],
        'Settings like the learning rate are chosen by comparing results, and that uses up the honesty of the data. So this is done on the validation set. If you chose on the test set, its score would be too good.',
      ),
    ],
    [
      'What is leakage?',
      `<b>Leakage</b> means that information which will not be available in real use sneaks into training. Results look great and collapse in the clinic. A survey by Kapoor and Narayanan found leakage in papers from 17 fields.`,
      checkQuestion(
        'What is a typical sign of leakage?',
        'Great results that collapse in the clinic',
        ['A slow training', 'A loss that is not zero'],
        'With leakage, the model uses hints that exist only in the dataset, for example a second scan of the same patient. In the clinic these hints are missing, so the good results disappear. Slow training or a loss above zero are normal.',
      ),
    ],
    [
      'Leak 1: the same patient on both sides',
      `Two scans of one person look alike. If one is in training and the other in the test set, the model can recognise the <b>person</b>. Always split by patient, not by image.`,
      checkQuestion(
        'How do you split 1,000 scans from 200 patients?',
        'By patient',
        ['By scan, at random', 'By file name'],
        'Two scans of one person look alike. If they are on different sides, the model can recognise the person and not the disease, and the score looks too good. So all scans of a patient stay together. File names say nothing about this.',
      ),
    ],
    [
      'Leak 2: preprocessing before the split',
      `> Wrong: standardise all data, then split
> Right: split, compute mean and SD on the training set only, then apply them to all sets
The same holds for feature selection, filling in missing values, oversampling and PCA.`,
      checkQuestion(
        'On which data do you compute the mean for standardising?',
        'Training set only',
        ['All data', 'Test set only'],
        'The mean is learned from data, so it belongs to the training. If test patients are included, they influence the model before the test begins. Use the training mean for the validation and test data too, exactly as you would for a new patient.',
      ),
    ],
    [
      'Leak 3: features from the future',
      `Predicting pneumonia with "antibiotic given" as a feature is cheating, because doctors give it after the diagnosis. For each feature ask: would I know this at the moment of the prediction? For data over time, train on the past and test on the future.`,
      checkQuestion(
        'You predict sepsis at admission. Which feature leaks?',
        'Antibiotics given on day 2',
        ['Age', 'Temperature at admission'],
        'At admission nobody knows what will be given on day 2. The feature also almost gives the answer away, because doctors give antibiotics when they suspect an infection. Age and the first temperature are known at that moment.',
      ),
    ],
    [
      'Shortcuts and external validation',
      `A model for pneumonia learned to recognise the <b>hospital</b> from marks on the X-ray, because one hospital had more sick patients (Zech and colleagues, 2018). Its results dropped at other hospitals. The best protection is <b>external validation</b>: test at a hospital that provided no training data.`,
      checkQuestion(
        'What is the best protection against shortcuts?',
        'Testing at another hospital',
        ['A larger network', 'More epochs'],
        'A shortcut, such as a mark on the X-rays of one hospital, helps only in that hospital. Elsewhere it is missing, and the score drops, so you discover the problem. A larger network or more epochs would learn the shortcut even better.',
      ),
    ],
  ],
  problems: [
    () => {
      const q = pick([
        ['Standardise all data, then split', 'Yes'],
        ['Split by patient, then compute the mean on the training set', 'No'],
        ['Select the best 50 genes with all labels, then cross-validate', 'Yes'],
        ['Use the discharge diagnosis to predict the risk at admission', 'Yes'],
        ['Train on 2015 to 2020, test on 2021 with new patients', 'No'],
        ['Split images at random, with 5 images per patient', 'Yes'],
      ]);
      return textProblem(
        `Is there leakage? ${q[0]}.`,
        q[1],
        ['Yes', 'No'],
        q[0].startsWith('Standardise')
          ? 'The mean and SD were computed with the test patients included. So the training already contains a little information about them. Split first, then compute both numbers on the training set only.'
          : q[0].startsWith('Split by patient')
            ? 'Each patient is on one side only, and the mean comes from the training set alone. So nothing from the test patients reaches the training. You may then use this mean for the test data too.'
            : q[0].startsWith('Select')
              ? 'The genes were chosen with the labels of all patients, also of those used for validation later. So the score looks too good, even with random data. The selection must be repeated inside each training fold.'
              : q[0].startsWith('Use the discharge')
                ? 'The discharge diagnosis is written at the end of the stay, so at admission nobody knows it. The model would look into the future. In real use this feature is missing and the good score disappears.'
                : q[0].startsWith('Train on')
                  ? 'The model learns from the past and is tested on later, new patients. That is just how it would be used in real life. No patient is on both sides, and nothing from the future reaches the training.'
                  : 'With 5 images each, most patients end up with images on both sides. The model can then recognise the person and not the disease. Split by patient, so that all 5 images stay together.',
      );
    },
    () => {
      const p = pick([200, 400, 1000]),
        i = randInt(2, 6);
      return numberProblem(
        `${p} patients with ${i} scans each. 20% of the patients go to the test set. How many scans are in the test set?`,
        p * 0.2 * i,
        `First split the patients: 20% of ${p} is ${p * 0.2}. All ${i} scans of each of them go along, so ${p * 0.2}·${i} = ${p * 0.2 * i} scans. The number ${p * 0.2} counts patients, not scans.`,
        [p * 0.2, p * 0.8 * i],
      );
    },
    () =>
      textProblem(
        'You tried 40 models and report the best score on the test set. What is wrong?',
        'The test set was used for choosing, so the score is too optimistic',
        ['Nothing, more models are better', '40 models are too few', 'The training set is too small'],
        'Every score contains some luck, and the best of 40 is probably one of the luckiest. So the reported number is too good. Choose the model on the validation set, and use the test set only once, for the final model.',
      ),
  ],
});
