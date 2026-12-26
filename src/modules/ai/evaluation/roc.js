defineLesson({
  id: 'roc',
  label: 'Threshold',
  title: 'Choose the threshold',
  icon: '<path d="M6 5v24h28M6 29C8 12 14 8 32 7"/>',
  idea: 'A classifier gives a score. The <b>threshold</b> turns it into a decision. Lower it and you catch more disease (<b>sensitivity</b>) but raise more false alarms (lower <b>specificity</b>). The <b>ROC curve</b> shows every possible trade-off, and the <b>AUC</b> is the chance that a random ill patient scores higher than a random healthy one. AUC does not choose the threshold. The cost of each error does. Also check <b>calibration</b>: among patients given 20% risk, about 20% should be ill.',
  medical:
    'Screening usually accepts false alarms so that few cancers are missed. Before risky surgery you need the opposite. Decision curve analysis makes this trade-off explicit.',
  formula: 'sens = TP / (TP + FN)     spec = TN / (TN + FP)\nexpected cost = c_FN · FN + c_FP · FP',
  code: `from sklearn.metrics import roc_curve, roc_auc_score
fpr, tpr, thr = roc_curve(y_val, score_val)
cost = 5 * n_ill * (1 - tpr) + 1 * n_healthy * fpr
t = thr[cost.argmin()]          # choose on validation data
print(roc_auc_score(y_test, score_test))`,
  reading: [
    'Hanley and McNeil (1982), The meaning and use of the area under a ROC curve, Radiology',
    'https://doi.org/10.1148/radiology.143.1.7063747',
  ],
  exercise:
    'Simulate two models with the same AUC but different curves. Show a clinical setting where one is clearly better.',
  quiz: {
    question: 'Model A has AUC 0.90, model B has 0.88. Which one should the clinic use?',
    options: ['It depends on performance at the operating point and on calibration', 'Always A', 'Always B'],
    why: 'AUC averages over thresholds nobody will use. The clinic works at one threshold with specific costs.',
  },
  sections: [
    [
      'From score to decision',
      `A classifier gives a score, like 0.73. You need a <b>threshold</b> to turn it into yes or no. Lower the threshold and you catch more ill patients, but you alarm more healthy ones. The model stays the same. Only the decision changes.`,
      checkQuestion(
        'You lower the threshold. What happens?',
        'More ill patients found, more false alarms',
        ['Fewer false alarms', 'The model learns more'],
        'Only the decision changes, not the model.',
      ),
    ],
    [
      'The ROC curve',
      `Try every threshold and plot
- the <b>true positive rate</b> TPR = sensitivity on the vertical axis
- the <b>false positive rate</b> FPR = 1 − specificity on the horizontal axis
The top left corner is perfect. The diagonal is guessing.`,
      checkQuestion(
        'Where is the perfect point in a ROC plot?',
        'Top left',
        ['Bottom right', 'On the diagonal'],
        'TPR = 1 and FPR = 0.',
      ),
    ],
    [
      'AUROC',
      `The area under the ROC curve has a simple meaning: take one random ill and one random healthy patient. The <b>AUROC</b> is the chance that the ill one has the higher score.
> Ill: 0.9, 0.4. Healthy: 0.5, 0.2
> Pairs: 0.9 beats both, 0.4 beats 0.2 but not 0.5. AUROC = 3/4 = 0.75
0.5 is chance level, 1.0 is perfect ranking.`,
      checkQuestion(
        'What does AUROC = 0.8 mean?',
        'In 80% of ill-healthy pairs the ill one scores higher',
        ['80% of the patients are classified correctly', '80% are ill'],
        'It measures ranking, not accuracy.',
      ),
    ],
    [
      'When disease is rare: precision and recall',
      `With 1% prevalence, an FPR of 5% looks small but creates 5 times more false alarms than there are patients. The <b>precision-recall curve</b> shows this honestly. Its area (AUPRC) has the prevalence as its baseline, not 0.5.
= F1 = 2·precision·recall / (precision + recall)`,
      checkQuestion(
        'Which curve do you show for a very rare disease?',
        'Precision-recall',
        ['ROC only', 'The loss curve'],
        'It shows how many alarms are false.',
      ),
    ],
    [
      'Why accuracy misleads',
      `> 1% are ill. A model that always says "healthy" has 99% accuracy and finds nobody
Report sensitivity and specificity, or balanced accuracy = (TPR + TNR)/2.`,
      checkQuestion(
        '2% of patients are ill. What accuracy has a model that always says "healthy"?',
        '98%',
        ['2%', '50%'],
        'And it finds nobody.',
      ),
    ],
    [
      'Calibration and cost',
      `A model is <b>calibrated</b> if, among patients with a predicted risk of 20%, about 20% become ill. A high AUROC does not guarantee this. Check a calibration plot and the Brier score, the mean of (p − y)².
The best threshold depends on cost. If missing a patient is 9 times worse than a false alarm, act from a risk of 10%:
= threshold = cost(FP) / ( cost(FP) + cost(FN) )`,
      checkQuestion(
        'What does calibrated mean?',
        'Of patients with predicted risk 20%, about 20% become ill',
        ['The AUROC is above 0.9', 'The threshold is 0.5'],
        'The numbers can be read as real probabilities.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'You lower the threshold. What happens?',
        'Sensitivity rises or stays, specificity falls or stays',
        ['Both rise', 'Sensitivity falls, specificity rises', 'The AUROC rises'],
        'More patients are called positive, among both the ill and the healthy.',
      ),
    () => {
      const p = pick([0.5, 0.6, 0.8, 0.9]),
        r = pick([0.4, 0.5, 0.75, 0.9]);
      return numberProblem(
        `Precision ${p}, recall ${r}. What is F1?`,
        (2 * p * r) / (p + r),
        `2·${p}·${r}/(${p} + ${r}) = ${fmt((2 * p * r) / (p + r))}.`,
        [(p + r) / 2 + 0.001 > (2 * p * r) / (p + r) + 0.006 ? (p + r) / 2 : p * r, p * r, p + r],
      );
    },
    () => {
      const f = randInt(1, 9);
      return numberProblem(
        `Missing a patient costs ${f} times as much as a false alarm. From which predicted risk should you act?`,
        1 / (1 + f),
        `1/(1 + ${f}) = ${fmt(1 / (1 + f))}.`,
        [f / (1 + f), 0.5 + f / 100, (1 / f) * 0.9],
      );
    },
    () => {
      const a = [randInt(5, 9) / 10, randInt(3, 8) / 10],
        b = [randInt(1, 5) / 10 + 0.05, randInt(2, 6) / 10 + 0.05];
      let s = 0;
      a.forEach((x) => b.forEach((y) => (s += x > y)));
      return numberProblem(
        `Scores of ill patients: ${a.join(', ')}. Healthy: ${b.map((v) => fmt(v)).join(', ')}. What is the AUROC?`,
        s / 4,
        `Compare all 4 pairs. The ill patient scores higher in ${s} of them: ${s}/4 = ${fmt(s / 4)}.`,
        [0.5, 1 - s / 4, 0.75, 0.25, 1],
      );
    },
  ],
});
