defineLesson({
  id: 'calibration',
  label: 'Calibration',
  title: 'Does 20% really mean 20%?',
  icon: '<path d="M6 30V6M6 30h28"/><path d="M6 30 32 6" stroke-dasharray="3 3"/><path d="M6 30c12-2 20-8 26-20"/>',
  idea: 'A model is <b>calibrated</b> if its probabilities match what happens. Ranking (AUROC) and calibration are different things. Simple methods such as <b>temperature scaling</b> repair the numbers without changing the ranking.',
  medical:
    'Treatment decisions use thresholds like "treat above 10% risk". If the risks are twice too high, thousands are treated for nothing.',
  formula: 'P(ill | predicted p) = p     ECE = Σ (n_b/n)·|accuracy − confidence|',
  code: `from sklearn.calibration import calibration_curve
from sklearn.metrics import brier_score_loss
true, pred = calibration_curve(y, p, n_bins=10)
print(brier_score_loss(y, p))`,
  reading: ['On Calibration of Modern Neural Networks (paper)', 'https://arxiv.org/abs/1706.04599'],
  exercise: 'Draw the calibration plot of a random forest and of logistic regression on the same data.',
  quiz: {
    question: 'All predicted risks are halved. What happens to the AUROC?',
    options: ['Nothing, the ranking is the same', 'It halves', 'It rises'],
    why: 'AUROC only asks whether ill patients get higher scores than healthy ones. Halving all risks keeps this order, so it does not change. But a true risk of 20% is now shown as 10%, so the calibration is lost.',
  },
  sections: [
    [
      'What calibration means',
      `Take all patients with a predicted risk near 20%. If about 20 of 100 become ill, the model is calibrated there. The weather forecast is a good example: on days with "30% rain" it should rain on 30% of them.`,
      checkQuestion(
        '100 patients were told "10% risk". 30 became ill. What is wrong?',
        'The model underestimates the risk',
        ['The model overestimates the risk', 'Nothing'],
        'Of 100 patients, 10 should have become ill, but it was 30. So the real risk was three times higher than the model said, and the predictions are too low. Overestimating would mean that fewer patients become ill than predicted.',
      ),
    ],
    [
      'The calibration plot',
      `Sort predictions into bins, for example 0–10%, 10–20%. For each bin plot the mean prediction against the observed share. A perfect model lies on the diagonal. Below it, the model predicts too much risk. Above it, too little.`,
      checkQuestion(
        'Mean prediction 0.8, observed 0.6. Where is the point?',
        'Below the diagonal',
        ['Above the diagonal', 'On the diagonal'],
        'The prediction stands on the horizontal axis and the observed share on the vertical one. On the diagonal both are equal, so at 0.8 its height is 0.8. The observed 0.6 lies lower. The model predicts more risk than really occurs.',
      ),
      graphFigure({
        label: 'Calibration curve of an overconfident model',
        x: [0, 1],
        y: [0, 1],
        curves: [
          [(p) => p, 'var(--blue-mid)', '8 7'],
          [(p) => 1 / (1 + Math.exp(-0.5 * Math.log((p + 1e-4) / (1 - p + 1e-4))))],
        ],
      }),
    ],
    [
      'One number: ECE and Brier',
      `ECE averages the gap between prediction and reality over the bins, weighted by their size.
> 60% of patients in a bin with gap 0.05, 40% with gap 0.10
> ECE = 0.03 + 0.04 = 0.07
The Brier score is the mean of (p − y)². It rewards calibration and good ranking together. Lower is better.`,
      checkQuestion(
        'p = 0.9 and the patient is ill (y = 1). What does this add to the Brier sum?',
        '0.01',
        ['0.1', '0.81'],
        'The Brier score squares the distance between prediction and result: (0.9 − 1)² = (−0.1)² = 0.01. The value 0.1 forgets to square. 0.81 would be right for a healthy patient, (0.9 − 0)².',
      ),
    ],
    [
      'Why networks are overconfident',
      `Large networks can reach a training accuracy of 100%. The cross-entropy then still falls if the logits grow, so training pushes probabilities towards 0 and 1. On new patients this confidence is not deserved.`,
      checkQuestion(
        'A network says 99% again and again, but is right in 85% of these cases. It is...',
        'overconfident',
        ['underconfident', 'calibrated'],
        'If a model says 99%, it should be right in about 99 of 100 such cases. Here it is right in only 85. It promises more than it delivers, which is called overconfident. Underconfident would be the reverse.',
      ),
    ],
    [
      'Temperature scaling',
      `Divide all logits by one number T, learned on the validation set:
= p = softmax(z/T)
> Logit 4, T = 1: σ(4) = 0.98. T = 2: σ(2) = 0.88
T > 1 makes the model less sure. The order of the classes stays, so accuracy does not change. Platt scaling and isotonic regression are alternatives.`,
      checkQuestion(
        'What does temperature scaling change?',
        'The confidence, not the predicted class',
        ['The accuracy', 'The weights of all layers'],
        'Dividing all logits by the same positive number keeps their order, so the class with the largest logit still wins. Only the probabilities move closer together or further apart. No layer is trained again, and the accuracy stays the same.',
      ),
    ],
    [
      'New hospital, new prevalence',
      `A model from a clinic with 30% ill patients is too pessimistic where 5% are ill. Often it is enough to shift the intercept (recalibration in the large). Check calibration again at every new site and every year.
The net benefit (decision curve) shows whether using the model beats "treat all" and "treat none".`,
      checkQuestion(
        'The ranking is still good at a new hospital, but all risks are too high. What do you do first?',
        'Recalibrate the model',
        ['Throw it away', 'Train a larger network'],
        'The model still sorts patients in the right order, so it has learned something useful. Only the level of the risks is wrong, probably because fewer people are ill here. Shifting the intercept can repair this with little data, without a new network.',
      ),
    ],
  ],
  problems: [
    () => {
      const n = pick([50, 100, 200]),
        k = pick([0.1, 0.2, 0.3, 0.4]),
        p = pick([0.15, 0.25, 0.5]);
      return numberProblem(
        `${n} patients with predicted risk ${p}. ${n * k} become ill. How large is the calibration gap?`,
        Math.abs(k - p),
        `The observed share is ${n * k}/${n} = ${k}, and the prediction was ${p}. The gap is the distance between them: |${k} − ${p}| = ${fmt(Math.abs(k - p))}. ${k > p ? 'More patients became ill than predicted, so the model is too optimistic.' : 'Fewer patients became ill than predicted, so the model shows too much risk.'}`,
        [k, p, k * p],
      );
    },
    () => {
      const p = randInt(1, 9) / 10,
        y = randInt(0, 1);
      return numberProblem(
        `p = ${p}, y = ${y}. What is the Brier term (p − y)²?`,
        (p - y) ** 2,
        `Take the difference between prediction and result, then square it: (${p} − ${y})² = (${fmt(p - y)})² = ${fmt((p - y) ** 2)}. ${y === 1 ? 'The patient is ill, so a prediction near 1 costs little.' : 'The patient is healthy, so a prediction near 0 costs little.'} The size of the difference alone is not squared yet.`,
        [Math.abs(p - y), (1 - y - p) ** 2, p],
      );
    },
    () => {
      const w = pick([0.2, 0.3, 0.5]),
        a = pick([0.02, 0.05]),
        b = pick([0.1, 0.2]);
      return numberProblem(
        `${w * 100}% of patients in a bin with gap ${a}, the rest with gap ${b}. What is the ECE?`,
        w * a + (1 - w) * b,
        `Weight each gap by its share of patients: ${w}·${a} + ${fmt(1 - w)}·${b} = ${fmt(w * a, 3)} + ${fmt((1 - w) * b, 3)} = ${fmt(w * a + (1 - w) * b, 3)}. Simply adding the gaps would ignore how many patients are in each bin.`,
        [a + b, (a + b) / 2 === w * a + (1 - w) * b ? 0.01 : (a + b) / 2],
        3,
      );
    },
    () => {
      const z = pick([2, 3, 4, 6]),
        t = pick([2, 4, 0.5]);
      return numberProblem(
        `Logit ${z}, temperature T = ${t}. What is the probability σ(z/T)?`,
        sigmoid(z / t),
        `Divide the logit by the temperature: ${z}/${t} = ${fmt(z / t)}. Then use the sigmoid: σ(${fmt(z / t)}) = ${sigmoidText(z / t)}. ${t > 1 ? `With T = 1 it would be ${sigmoidText(z)}, so T > 1 makes the model less sure.` : `With T = 1 it would be ${sigmoidText(z)}, so T below 1 makes the model even surer.`}`,
        [sigmoid(z), 1 - sigmoid(z / t), sigmoid(z * t)],
        3,
      );
    },
  ],
});
