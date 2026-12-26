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
    why: 'One seed is one lucky or unlucky start, and a gap of 0.4% can easily come from that. Several seeds and confidence intervals show whether the gap is real. Looking for a dataset with a larger gap means choosing the result that you like.',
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
        'The Methods section is like a recipe: patients, data split, model, settings and statistics. With it another team should be able to repeat the work. The Abstract is too short for this, and the Discussion is about what the results mean.',
      ),
    ],
    [
      'How to read one',
      `First pass, 10 minutes: title, abstract, figures, conclusion. Second pass: methods and main results. Third pass: try to rebuild the idea yourself. After each paper write three lines: the question, the answer, the weakest point. After 50 papers you know a field.`,
      checkQuestion(
        'What do you read in the first 10 minutes?',
        'Title, abstract, figures, conclusion',
        ['Every formula', 'The reference list'],
        'These parts tell you the question, the main result and what the authors conclude. That is enough to decide whether the paper deserves a second pass. Formulas and references take a long time and help only when you know what the paper is about.',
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
        'If 3% are ill, a model that always says "healthy" is right for the other 97%. It finds no ill patient and still reaches 97% accuracy. Ask for sensitivity and precision instead. A large sample is a strength, not a fault.',
      ),
    ],
    [
      'Reporting guidelines',
      `<b>TRIPOD+AI</b> is for prediction models, <b>CONSORT-AI</b> for randomised trials with AI, <b>SPIRIT-AI</b> for trial protocols, <b>STARD</b> for diagnostic accuracy. Use the right one <b>before</b> you start. It is the cheapest way to a better study.`,
      checkQuestion(
        'Which guideline fits a clinical prediction model?',
        'TRIPOD+AI',
        ['CONSORT-AI', 'SPIRIT-AI'],
        'TRIPOD+AI was written for studies that build or test prediction models. CONSORT-AI is for reports of randomised trials and SPIRIT-AI for the plans of such trials. The type of study decides, not the type of AI.',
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
        'You take one part out, train again and compare. If the result gets worse, this part was useful. If nothing changes, the method does not need it. Repeating the study in another country would be external validation.',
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
        'An ethics board checks that patients are protected and that the study is worth the risk. This must happen before anyone works with the data. After training or publication it is too late to prevent harm. Details that identify a patient must be removed too.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'What is an ablation study?',
        'Removing parts of a method to see what each one contributes',
        ['Testing on a second hospital', 'Collecting more patients', 'Comparing two drugs'],
        'You switch off one part, train again and compare with the full method. If the result drops, you know what this part was worth. Testing in a second hospital is called external validation and answers another question: does it work elsewhere?',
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
        {
          'TRIPOD+AI':
            'TRIPOD+AI is the checklist for studies that build or test a prediction model. CONSORT-AI is for randomised trials, STARD for diagnostic accuracy and PRISMA for systematic reviews. The type of study decides which one you need.',
          'CONSORT-AI':
            'CONSORT is the known checklist for randomised trials, and CONSORT-AI adds the points that matter for AI systems. TRIPOD+AI is for prediction models without a trial, STARD for diagnostic accuracy and PRISMA for systematic reviews.',
          STARD:
            'STARD asks for what matters in a diagnostic study: who was tested, against which reference test, and how often the result was right. TRIPOD+AI is for prediction models, CONSORT-AI for randomised trials and PRISMA for systematic reviews.',
        }[q[1]],
      );
    },
    () => {
      const eq = (v, digits = 2) => `${Math.abs(v - v.toFixed(digits)) < 1e-9 ? '=' : '≈'} ${fmt(v, digits)}`;

      const v = [randInt(80, 84), randInt(83, 87), randInt(85, 90)];
      return numberProblem(
        `Three random seeds give an AUROC of ${v.join(', ')} (in %). Which mean do you report?`,
        mean(v),
        `Add the values and divide by the number of runs: (${v.join(' + ')})/3 = ${v[0] + v[1] + v[2]}/3 ${eq(mean(v), 1)}. Report the standard deviation too: about ${fmt(stdDev(v), 1)}. Giving only the best run, ${Math.max(...v)}, would make the model look better than it usually is.`,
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
        {
          'Accuracy is misleading with unbalanced classes':
            'Only 1% are ill, so a model that always says "healthy" also reaches 99% and finds nobody. When one class is so rare, ask for sensitivity, precision or AUROC instead of accuracy.',
          'The same patient can be on both sides':
            'There are many images of each patient. A random split puts some of them into training and others into the test set. The model can then recognise the person instead of the disease, and the result looks too good. Split by patient.',
          'There is no external validation':
            'The model was tested only at the hospital of its authors. Other places have different scanners, patients and habits, so it may do worse there. A claim about worldwide use needs tests on data from other hospitals.',
          'The difference is within the uncertainty':
            'With only 90 patients an AUROC can move by several points just by chance. A gap of 0.01 is much smaller than that, so it does not show that one model is better. A confidence interval would make this visible.',
          'The test set was used for choosing':
            'The test set should be used once, to measure a finished model. A threshold that is tuned on it fits exactly these patients, so the result looks too good. Choose the threshold on a validation set instead.',
        }[q[1]],
      );
    },
  ],
});
