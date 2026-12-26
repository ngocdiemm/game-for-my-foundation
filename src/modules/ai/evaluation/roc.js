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
    why: 'The AUC averages over all thresholds, but the clinic uses just one. There, model B may find more patients at the same number of false alarms, or give more honest risks. A difference of 0.02 can also be chance.',
  },
  sections: [
    [
      'From score to decision',
      `A classifier gives a score, like 0.73. You need a <b>threshold</b> to turn it into yes or no. Lower the threshold and you catch more ill patients, but you alarm more healthy ones. The model stays the same. Only the decision changes.`,
      checkQuestion(
        'You lower the threshold. What happens?',
        'More ill patients found, more false alarms',
        ['Fewer false alarms', 'The model learns more'],
        'With a lower limit, more patients count as positive. Among them are more ill people, so fewer are missed, but also more healthy ones, so there are more false alarms. The scores stay the same, since nothing is trained again.',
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
        'A perfect test finds all ill people, so TPR = 1, at the very top. It raises no false alarm, so FPR = 0, at the far left. The diagonal is pure guessing, and the bottom right is wrong about everybody.',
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
        'Pick one ill and one healthy patient at random. AUROC is the chance that the ill one gets the higher score, here 80%. It measures only the order of the scores. Accuracy also needs a threshold, and the share of ill people is something else.',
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
        'If hardly anyone is ill, even a small false positive rate means many false alarms, and the ROC curve hides this. Precision asks how many of the alarms are true, so the problem becomes visible. The loss curve only shows the progress of training.',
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
        '98 of 100 patients are healthy, and for all of them "healthy" is right. So the accuracy is 98%, although the model finds none of the ill people. This is why accuracy alone is useless for rare diseases.',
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
        'Calibrated means that the numbers can be taken literally: among 100 patients with "20% risk", about 20 become ill. A high AUROC shows only a good order, and the numbers themselves may still be far off. The threshold is a separate choice.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'You lower the threshold. What happens?',
        'Sensitivity rises or stays, specificity falls or stays',
        ['Both rise', 'Sensitivity falls, specificity rises', 'The AUROC rises'],
        'With a lower limit, nobody loses a positive result, but some patients get a new one. If they are ill, sensitivity rises. If they are healthy, specificity falls. The AUROC does not move, because it already contains all thresholds.',
      ),
    () => {
      const p = pick([0.5, 0.6, 0.8, 0.9]),
        r = pick([0.4, 0.5, 0.75, 0.9]);
      return numberProblem(
        `Precision ${p}, recall ${r}. What is F1?`,
        (2 * p * r) / (p + r),
        `F1 combines both numbers: 2·precision·recall/(precision + recall) = 2·${p}·${r}/(${p} + ${r}) = ${fmt(2 * p * r, 3)}/${fmt(p + r)} = ${fmt((2 * p * r) / (p + r))}. ${p === r ? 'When both are equal, F1 has the same value.' : 'The result lies closer to the smaller of the two, so one weak number pulls F1 down.'}`,
        [(p + r) / 2 + 0.001 > (2 * p * r) / (p + r) + 0.006 ? (p + r) / 2 : p * r, p * r, p + r],
      );
    },
    () => {
      const f = randInt(1, 9);
      return numberProblem(
        `Missing a patient costs ${f} times as much as a false alarm. From which predicted risk should you act?`,
        1 / (1 + f),
        `Compare the costs: a false alarm costs 1, a missed patient costs ${f}. The threshold is cost(FP)/(cost(FP) + cost(FN)) = 1/(1 + ${f}) = ${fmt(1 / (1 + f))}. ${f === 1 ? 'Both errors are equally bad, so the limit is one half.' : 'Missing a patient is worse, so you act before the risk reaches one half.'}`,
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
        `Pair each ill patient with each healthy one, which makes 2·2 = 4 pairs. The ill patient has the higher score in ${s} of them, so AUROC = ${s}/4 = ${fmt(s / 4)}. ${s === 4 ? 'All pairs are in the right order, so the ranking is perfect.' : s < 2 ? 'This is below 0.5, so here the order is worse than guessing.' : s === 2 ? 'This is chance level, no better than guessing.' : 'One pair is in the wrong order, so the ranking is good but not perfect.'}`,
        [0.5, 1 - s / 4, 0.75, 0.25, 1],
      );
    },
  ],
});
