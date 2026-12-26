defineLesson({
  id: 'review',
  label: 'Review',
  title: 'You are the reviewer',
  icon: '<path d="M8 4h16l7 7v20H8ZM24 4v7h7M13 17h13M13 23h9"/>',
  goal: 'Find the 5 serious flaws in this invented abstract. No false accusations earns full stars.',
  idea: 'Peer review asks one question: <b>do the claims follow from the evidence?</b> Typical flaws in medical AI are leakage between training and test data, tuning on the test set, accuracy on rare diseases, reporting only the best run, missing baselines and claims far beyond the data. Reviewing is the fastest way to improve your own papers. Before you submit, attack your own abstract like this.',
  medical:
    '<b>TRIPOD+AI</b> lists what a paper on a clinical prediction model should report. External validation, calibration and a plan for clinical use separate a demo from evidence.',
  formula: 'claim ≤ evidence',
  code: `# Before you submit
checks = ["split by patient", "test set used once",
          "simple baseline tuned equally", "all seeds, mean and SD",
          "confidence intervals", "subgroup results", "calibration",
          "external validation", "code and data statement"]`,
  reading: ['Collins et al. (2024), TRIPOD+AI statement, BMJ', 'https://doi.org/10.1136/bmj-2023-078378'],
  exercise:
    'Take one medical AI paper you admire. Write a one-page review: summary, two strengths, two weaknesses, one question to the authors.',
  quiz: {
    question: 'Your new model beats the baseline by 0.4% AUC on one seed. What is the most honest next step?',
    options: [
      'Repeat with several seeds and report confidence intervals',
      'Submit quickly before others do',
      'Search for a dataset where the gap is larger',
    ],
    why: 'A difference that small may be noise. Estimate the uncertainty before you write a claim.',
  },
  sections: [
    [
      'What a research paper contains',
      `- <b>Abstract</b>: the whole story in about 250 words
- <b>Introduction</b>: the problem, what is known, the gap, your contribution
- <b>Methods</b>: everything needed to repeat the work
- <b>Results</b>: numbers and figures, without opinion
- <b>Discussion</b>: meaning, limits, next steps`,
    ],
    [
      'How to read one',
      `First pass, 10 minutes: title, abstract, figures, conclusion. Second pass: methods and main results. Third pass: try to rebuild the idea yourself. After each paper write three lines: the question, the answer, the weakest point. After 50 papers you know a field.`,
    ],
    [
      'A checklist for clinical AI papers',
      `- Who are the patients, and are they like those in the clinic?
- Was the split made <b>by patient</b>? Any leakage?
- Is there <b>external validation</b>?
- Is there a fair <b>baseline</b>, like logistic regression or nnU-Net?
- Are there confidence intervals?
- Is accuracy used although the classes are unbalanced?
- Are results shown for subgroups?
- Does the conclusion claim more than the data show?`,
    ],
    [
      'Reporting guidelines',
      `<b>TRIPOD+AI</b> is for prediction models, <b>CONSORT-AI</b> for randomised trials with AI, <b>SPIRIT-AI</b> for trial protocols, <b>STARD</b> for diagnostic accuracy. Use the right one <b>before</b> you start. It is the cheapest way to a better study.`,
    ],
    [
      'Doing your own research',
      `- Write a question that data can answer: population, input, comparison, outcome (PICO).
- Reproduce a published result first.
- Change <b>one</b> thing at a time. An <b>ablation</b> study removes parts to show what each one contributes.
- Fix random seeds, and report mean and SD over several seeds.
- Share code. Keep a lab notebook, also for failures.`,
    ],
    [
      'Ethics and applying for a PhD',
      `Patient data need approval by an ethics board, a legal basis, and removal of identifying details. Disclose funding and conflicts of interest. Check every reference yourself, also when AI tools helped you.
For applications you need: one or two finished projects with public code, a clear statement of the question that interests you, a supervisor whose recent papers you have read, and people who can write about your work.`,
    ],
  ],
  problems: [
    () => {
      const q = pick([
        [
          '"The model has 99% accuracy." 1% of patients are ill.',
          'Accuracy is misleading with unbalanced classes',
        ],
        ['"We split the 5,000 images of 300 patients at random."', 'The same patient can be on both sides'],
        [
          '"The model, tested at our own hospital, is ready for worldwide use."',
          'There is no external validation',
        ],
        [
          '"AUROC 0.86 against 0.85 on 90 patients shows that we are superior."',
          'The difference is within the uncertainty',
        ],
        ['"We tuned the threshold on the test set."', 'The test set was used for choosing'],
      ]);
      return textProblem(
        `What is the main flaw? ${q[0]}`,
        q[1],
        [
          'Accuracy is misleading with unbalanced classes',
          'The same patient can be on both sides',
          'There is no external validation',
          'The difference is within the uncertainty',
          'The test set was used for choosing',
        ].sort(() => random() - 0.5),
        'Go through the checklist: patients, split, validation, baseline, uncertainty, metric, claim.',
      );
    },
    () => {
      const q = pick([
        ['a prediction model', 'TRIPOD+AI'],
        ['a randomised trial of an AI system', 'CONSORT-AI'],
        ['a study of diagnostic accuracy', 'STARD'],
      ]);
      return textProblem(
        `Which reporting guideline fits ${q[0]}?`,
        q[1],
        ['TRIPOD+AI', 'CONSORT-AI', 'STARD', 'PRISMA'],
        'PRISMA is for systematic reviews.',
      );
    },
    () => {
      const v = [randInt(80, 84), randInt(83, 87), randInt(85, 90)];
      return numberProblem(
        `Three random seeds give an AUROC of ${v.join(', ')} (in %). Which mean do you report?`,
        mean(v),
        `(${v.join(' + ')})/3 = ${fmt(mean(v), 1)}. Add the standard deviation: ${fmt(stdDev(v), 1)}. Do not report only the best run.`,
        [Math.max(...v), v[1] + 0.5],
        1,
      );
    },
    () =>
      textProblem(
        'What is an ablation study?',
        'Removing parts of a method to see what each one contributes',
        ['Testing on a second hospital', 'Collecting more patients', 'Comparing two drugs'],
        'It shows whether your new component really causes the improvement.',
      ),
  ],
  run(c) {
    const A = [
      ['We collected 4,200 chest CT slices from 310 patients with ethics approval.'],
      ['Two radiologists labelled each slice independently, and a third resolved disagreements.'],
      [
        'Slices were randomly divided into 80% training and 20% test data.',
        'Slices from one patient land on both sides. The split must be by patient.',
      ],
      ['We trained a 3D-aware CNN with standard augmentation.'],
      [
        'Training was stopped at the epoch with the highest test accuracy.',
        'The test set was used to choose the model, so it is no longer a test set.',
      ],
      [
        'The disease was present in 3% of slices, and the model reached 97% accuracy.',
        'Predicting "healthy" every time also gives 97%. Sensitivity, PPV and AUC are missing.',
      ],
      [
        'We trained with 20 random seeds and report the best one.',
        'Reporting the best seed is cherry-picking. Report mean and spread over all seeds.',
      ],
      ['95% confidence intervals were computed by bootstrapping over patients.'],
      ['The code is available, and data access is described in the appendix.'],
      [
        'We conclude that the system is ready to replace radiologists worldwide.',
        'One hospital, no external validation, no clinical trial. The claim goes far beyond the evidence.',
      ],
    ];
    let f = 0,
      w = 0;
    const g = c.stage.appendChild(createEl('div', 'abs')),
      s1 = c.stat('Flaws found'),
      s2 = c.stat('False accusations');
    g.innerHTML = A.map((a, i) => `<button data-i="${i}">${a[0]}</button>`).join('');
    s1('0/5');
    s2(0);
    g.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || b.className) return;
      const a = A[+b.dataset.i];
      if (a[1]) {
        b.className = 'hit';
        f++;
        s1(f + '/5');
        const n = createEl('div', 'cap');
        n.style.margin = '4px 0 0';
        n.textContent = 'Flaw: ' + a[1];
        b.append(n);
        playSound('good');
        c.say(a[1]);
        if (f === 5)
          c.win(w ? 1 : 2, 'All 5 flaws found. Your review: major revision, with clear reasons.', 2200);
      } else {
        b.className = 'fine';
        w++;
        s2(w);
        c.no('This sentence is good practice. A fair reviewer also recognises what was done well.', 'think');
      }
    };
    c.say(
      'Reviewer 2 is on holiday, so you step in. Click every sentence that would make you reject the claim.',
    );
  },
});
