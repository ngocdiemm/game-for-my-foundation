defineLesson({
  id: 'review',
  label: 'Review',
  title: 'You are the reviewer',
  icon: '<path d="M8 4h16l7 7v20H8ZM24 4v7h7M13 17h13M13 23h9"/>',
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
      checkQuestion(
        'Where do you find out how to repeat a study?',
        'Methods',
        ['Abstract', 'Discussion'],
        'They should contain every detail.',
      ),
    ],
    [
      'How to read one',
      `First pass, 10 minutes: title, abstract, figures, conclusion. Second pass: methods and main results. Third pass: try to rebuild the idea yourself. After each paper write three lines: the question, the answer, the weakest point. After 50 papers you know a field.`,
      checkQuestion(
        'What do you read in the first 10 minutes?',
        'Title, abstract, figures, conclusion',
        ['Every formula', 'The reference list'],
        'Then decide whether the paper deserves a second pass.',
      ),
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
      checkQuestion(
        'A paper reports 97% accuracy for a disease with 3% prevalence. What is wrong?',
        'Accuracy says little for rare diseases',
        ['Nothing', 'The sample is too large'],
        'Always saying "healthy" would also reach 97%.',
      ),
    ],
    [
      'Reporting guidelines',
      `<b>TRIPOD+AI</b> is for prediction models, <b>CONSORT-AI</b> for randomised trials with AI, <b>SPIRIT-AI</b> for trial protocols, <b>STARD</b> for diagnostic accuracy. Use the right one <b>before</b> you start. It is the cheapest way to a better study.`,
      checkQuestion(
        'Which guideline fits a clinical prediction model?',
        'TRIPOD+AI',
        ['CONSORT-AI', 'SPIRIT-AI'],
        'The other two are for randomised trials.',
      ),
    ],
    [
      'Doing your own research',
      `- Write a question that data can answer: population, input, comparison, outcome (PICO).
- Reproduce a published result first.
- Change <b>one</b> thing at a time. An <b>ablation</b> study removes parts to show what each one contributes.
- Fix random seeds, and report mean and SD over several seeds.
- Share code. Keep a lab notebook, also for failures.`,
      checkQuestion(
        'What does an ablation study do?',
        'It removes parts to see what each contributes',
        ['It repeats the study in another country', 'It deletes patients'],
        'Change one thing at a time.',
      ),
    ],
    [
      'Ethics and applying for a PhD',
      `Patient data need approval by an ethics board, a legal basis, and removal of identifying details. Disclose funding and conflicts of interest. Check every reference yourself, also when AI tools helped you.
For applications you need: one or two finished projects with public code, a clear statement of the question that interests you, a supervisor whose recent papers you have read, and people who can write about your work.`,
      checkQuestion(
        'What must happen before you use patient data?',
        'Approval by an ethics board',
        ['Publication', 'Training the model'],
        'And identifying details must be removed.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'What is an ablation study?',
        'Removing parts of a method to see what each one contributes',
        ['Testing on a second hospital', 'Collecting more patients', 'Comparing two drugs'],
        'It shows whether your new component really causes the improvement.',
      ),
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
  ],
});
