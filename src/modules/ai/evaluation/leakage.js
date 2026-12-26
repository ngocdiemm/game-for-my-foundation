defineLesson({
  id: 'leakage',
  label: 'Leakage',
  title: 'Split without leaking',
  icon: '<path d="M20 4v26" stroke-dasharray="4 4"/><rect x="4" y="9" width="10" height="16" rx="2"/><rect x="26" y="9" width="10" height="16" rx="2"/>',
  goal: 'Build a fair test set: 20% to 35% of the scans, both classes, and no person on both sides. First try earns full stars.',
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
    why: 'The effect is often small here, but the rule is general: every step that learns from data must be fitted on training data only.',
  },
  sections: [
    [
      'Why we split data',
      `A model must work on patients it has never seen. So we hide some data.
- <b>Training set</b>: the model learns its weights here.
- <b>Validation set</b>: you choose settings here (learning rate, architecture, when to stop).
- <b>Test set</b>: touched once, at the end, for the honest number.
Common shares are 70/15/15 or 80/10/10.`,
    ],
    [
      'What is leakage?',
      `<b>Leakage</b> means that information which will not be available in real use sneaks into training. Results look great and collapse in the clinic. A survey by Kapoor and Narayanan found leakage in papers from 17 fields.`,
    ],
    [
      'Leak 1: the same patient on both sides',
      `Two scans of one person look alike. If one is in training and the other in the test set, the model can recognise the <b>person</b>. Always split by patient, not by image.`,
    ],
    [
      'Leak 2: preprocessing before the split',
      `> Wrong: standardise all data, then split
> Right: split, compute mean and SD on the training set only, then apply them to all sets
The same holds for feature selection, filling in missing values, oversampling and PCA.`,
    ],
    [
      'Leak 3: features from the future',
      `Predicting pneumonia with "antibiotic given" as a feature is cheating, because doctors give it after the diagnosis. For each feature ask: would I know this at the moment of the prediction? For data over time, train on the past and test on the future.`,
    ],
    [
      'Shortcuts and external validation',
      `A model for pneumonia learned to recognise the <b>hospital</b> from marks on the X-ray, because one hospital had more sick patients (Zech and colleagues, 2018). Its results dropped at other hospitals. The best protection is <b>external validation</b>: test at a hospital that provided no training data.`,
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
        'Ask: did anything from the test patients, or from the future, reach the training?',
      );
    },
    () => {
      const p = pick([200, 400, 1000]),
        i = randInt(2, 6);
      return numberProblem(
        `${p} patients with ${i} scans each. 20% of the patients go to the test set. How many scans are in the test set?`,
        p * 0.2 * i,
        `${p * 0.2} patients · ${i} scans = ${p * 0.2 * i}. Split the patients, then take all of their scans.`,
        [p * 0.2, p * 0.8 * i],
      );
    },
    () =>
      textProblem(
        'You tried 40 models and report the best score on the test set. What is wrong?',
        'The test set was used for choosing, so the score is too optimistic',
        ['Nothing, more models are better', '40 models are too few', 'The training set is too small'],
        'Choose on the validation set. Use the test set once.',
      ),
  ],
  run(c) {
    const dob = () =>
        `${randInt(1, 28)} ${['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'][randInt(0, 5)]} ${randInt(1941, 1989)}`,
      ps = [
        ['P01', 1, 3],
        ['P02', 0, 2],
        ['P03', 1, 2],
        ['P04', 0, 3],
        ['P05', 0, 2],
        ['P06', 1, 2],
        ['P07', 0, 3],
      ].map((p) => ({
        id: p[0],
        y: p[1],
        n: p[2],
        b: dob(),
        s: random(),
      }));
    const tw = {
      ...ps[2],
      id: 'P11',
      n: 1,
    };
    const S = shuffle(
      [...ps, tw].flatMap((p) =>
        Array.from(
          {
            length: p.n,
          },
          () => ({
            p,
            t: 0,
          }),
        ),
      ),
    );
    let tries = 0;
    const g = c.stage.appendChild(createEl('div', 'grid scan')),
      s1 = c.stat('Scans in test'),
      s2 = c.stat('Test share');
    c.stage.append(
      createEl(
        'p',
        'cap',
        'Click a scan to move it between training (white) and test (blue). ID and birth date come from the image header.',
      ),
    );
    const xr = (p) =>
      `<svg viewBox="0 0 80 64" aria-hidden="true"><rect width="80" height="64" rx="8" fill="var(--ink)"/><path d="M36 ${12 + p.s * 4}C20 6 12 26 13 52q12 4 21-3ZM44 ${12 + p.s * 4}C60 6 68 26 67 52q-12 4-21-3Z" fill="var(--blue-mid)" opacity="${0.55 + p.s * 0.4}"/><path d="M40 6v52" stroke="#fff" stroke-width="${3 + p.s * 2}" opacity=".7"/>${p.y ? `<circle cx="${22 + p.s * 6}" cy="${30 + p.s * 12}" r="5" fill="#fff"/>` : ''}</svg>`;
    const dr = () => {
      g.innerHTML = S.map(
        (o, i) =>
          `<button class="cell ${o.t ? 'test' : ''}" data-i="${i}" aria-pressed="${!!o.t}">${xr(o.p)}<br>${o.p.id}, ${o.p.y ? 'nodule' : 'healthy'}<br>${o.p.b}<br>${o.t ? 'Test' : 'Train'}</button>`,
      ).join('');
      const n = S.filter((o) => o.t).length;
      s1(n + '/18');
      s2(percent(n / 18));
    };
    g.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const o = S[+b.dataset.i];
      o.t = 1 - o.t;
      playSound('tap');
      dr();
      g.children[+b.dataset.i].focus();
    };
    c.btn(
      'Audit the split',
      () => {
        const t = S.filter((o) => o.t),
          r = S.filter((o) => !o.t),
          sh = t.length / 18;
        tries++;
        if (sh < 0.2 || sh > 0.35)
          return c.no(`The test set holds ${percent(sh)} of the scans. Aim for 20% to 35%.`, 'think');
        if (new Set(t.map((o) => o.p.y)).size < 2)
          return c.no(
            'The test set has only one class, so you cannot measure sensitivity and specificity.',
            'think',
          );
        const bad = t.find((o) => r.some((q) => q.p.b === o.p.b));
        if (bad) {
          const q = r.find((q) => q.p.b === bad.p.b),
            two = q.p.id !== bad.p.id;
          return c.no(
            two
              ? `Leak. ${bad.p.id} and ${q.p.id} have different IDs but the same birth date. This person was registered twice.`
              : `Leak. ${bad.p.id} appears in both training and test. The model could recognise the person.`,
          );
        }
        c.win(
          tries === 1 ? 2 : 1,
          `Clean split: ${t.length} test scans from people the model has never seen.`,
        );
      },
      1,
    );
    c.say(
      '18 chest scans, but fewer than 18 people. Choose the test set so that it measures what happens with new patients.',
    );
    dr();
  },
});
