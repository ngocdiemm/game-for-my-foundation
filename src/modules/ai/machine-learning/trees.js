defineLesson({
  id: 'trees',
  label: 'Trees, forests',
  title: 'Twenty questions, asked by a crowd',
  icon: '<path d="M20 5v8M20 13 10 21M20 13l10 8M10 21l-5 9M10 21l5 9M30 21l-5 9M30 21l5 9"/>',
  idea: 'A <b>decision tree</b> asks yes/no questions that make groups purer. One deep tree overfits. A <b>random forest</b> averages many different trees, <b>boosting</b> adds small trees that repair earlier errors.',
  medical:
    'On tables with age, lab values and codes, boosted trees are often the strongest baseline for predicting readmission or sepsis.',
  formula: 'gain = impurity(before) − weighted impurity(after)',
  code: `from sklearn.ensemble import RandomForestClassifier, HistGradientBoostingClassifier
rf = RandomForestClassifier(500, oob_score=True).fit(X, y)
gb = HistGradientBoostingClassifier(learning_rate=0.05).fit(X, y)
print(rf.oob_score_)`,
  reading: READ_ISL,
  exercise: 'Compute the Gini gain of the best split for 6 patients of your choice.',
  quiz: {
    question: 'Which ensemble gets worse if you add far too many trees?',
    options: ['Boosting', 'Random forest', 'Both equally'],
    why: 'In boosting, each new tree repairs what is still wrong. After too many trees, only noise is left to repair, and the model learns it by heart. A forest averages independent trees, so more of them only make the average steadier.',
  },
  sections: [
    [
      'Growing a tree',
      `Try every feature and every threshold. Keep the split that makes the two groups purest, then repeat inside each group.
> 10 patients, 5 ill: Gini 0.5
> Split at CRP 50: left 4 healthy, 0 ill. Right 1 healthy, 5 ill
> Gini right: 2·(5/6)·(1/6) = 0.28
> After the split: 0.4·0 + 0.6·0.28 = 0.17, gain 0.33`,
      checkQuestion(
        'A split leaves both groups as mixed as before. What is the gain?',
        '0',
        ['0.5', '1'],
        'Gain is the impurity before the split minus the weighted impurity after it. If both groups are as mixed as before, the two numbers are equal and the difference is 0. Such a question tells you nothing about the illness.',
      ),
    ],
    [
      'Entropy',
      `Another measure of impurity is the entropy:
= H = −Σ pᵢ·log₂ pᵢ
> Half and half: 1 bit. Pure group: 0 bits
The drop in entropy is the information gain. Gini and entropy nearly always choose similar splits.`,
      checkQuestion(
        'A group has 8 ill and 8 healthy patients. What is its entropy?',
        '1 bit',
        ['0 bits', '0.5 bits'],
        'Both shares are ½, and log₂(½) = −1. So H = −(½·(−1) + ½·(−1)) = 1 bit. This is the maximum for two classes, because you cannot do better than guess. A pure group would have 0 bits.',
      ),
    ],
    [
      'When to stop',
      `A tree that grows until every leaf is pure learns the training data by heart. Limit the depth, ask for a minimum number of patients per leaf, or cut weak branches afterwards (pruning). Trees are easy to read, but a small change in the data can change the whole tree: high variance.`,
      checkQuestion(
        'A leaf holds a single patient. What is the danger?',
        'Overfitting',
        ['Underfitting', 'Too much bias'],
        'A rule based on one patient follows whatever was special about this person, including chance. For new patients it is then unreliable. That is overfitting, or high variance. Bias would be too high if the leaves were far too large.',
      ),
    ],
    [
      'Bagging and random forests',
      `Draw many bootstrap samples, grow a deep tree on each, and average the votes. That lowers variance. To make trees differ more, each split may use only a random part of the features. This is the random forest.
Each tree has not seen about 37% of the patients. They give a free test: the out-of-bag error.`,
      checkQuestion(
        'Why may each split use only some features?',
        'So that the trees make different errors',
        ['To save labels', 'To raise the depth'],
        'If all trees used the same strong feature first, they would look alike and make the same mistakes. Averaging cancels only errors that differ. With a random choice of features, the trees become more varied, so the forest is steadier.',
      ),
    ],
    [
      'Boosting',
      `Start with a simple guess. Then repeat: fit a small tree to the residuals and add a small part of it.
= F ← F + η·tree(residuals)
> Truth 10, prediction 6, tree says 4, η = 0.1: new prediction 6.4
This is gradient descent, where each step is a tree. XGBoost and LightGBM are famous versions.`,
      checkQuestion(
        'What does the next tree in boosting learn?',
        'What is still wrong',
        ['The original labels again', 'A random target'],
        'After each round, boosting calculates the residuals, the difference between truth and prediction. The next small tree learns these leftovers, and a part of it is added. Learning the original labels again would repeat what is already known.',
      ),
    ],
    [
      'Which feature matters?',
      `Permutation importance: shuffle one feature in the validation data and see how much the score falls. SHAP values split a single prediction into contributions of the features. Both explain the model, not the disease: an important feature need not be a cause.`,
      checkQuestion(
        'You shuffle a feature and the score does not change. What does it mean?',
        'The model does not need it',
        ['It is the cause', 'The model is broken'],
        'Shuffling destroys the information in this feature. If the score stays the same, the model did not rely on it. Another feature may carry the same information, so it can still matter for the disease. It says nothing about causes.',
      ),
    ],
  ],
  problems: [
    () => {
      const n = 10,
        k = randInt(1, 9);
      return numberProblem(
        `A group has ${k} ill and ${n - k} healthy patients. What is the Gini impurity 2p(1 − p)?`,
        ((2 * k) / n) * (1 - k / n),
        `The share of ill patients is p = ${k}/10 = ${k / n}, and the healthy share is ${fmt(1 - k / n)}. So 2·${k / n}·${fmt(1 - k / n)} = ${fmt(((2 * k) / n) * (1 - k / n))}. ${k === 5 ? 'This is the maximum, because the mix is even.' : 'An even mix would have the maximum, 0.5.'}`,
        [k / n, (k / n) * (1 - k / n), 1 - k / n],
      );
    },
    () => {
      const y = randInt(8, 20),
        f = y - randInt(2, 6),
        e = pick([0.1, 0.2, 0.5]);
      return numberProblem(
        `Truth ${y}, prediction ${f}, η = ${e}, and the tree predicts the residual exactly. New prediction?`,
        f + e * (y - f),
        `The residual is truth minus prediction: ${y} − ${f} = ${y - f}. Add only the part η of it: ${f} + ${e}·${y - f} = ${fmt(f + e * (y - f))}. Jumping straight to ${y} would be a step with η = 1, which overfits more easily.`,
        [y, f + e, f - e * (y - f)],
      );
    },
    () => {
      const a = randInt(2, 8) * 10,
        g = pick([0.1, 0.2, 0.3]),
        h = pick([0.4, 0.5]);
      return numberProblem(
        `${a}% of patients go left (Gini ${g}), the rest right (Gini ${h}). Impurity after the split?`,
        (a / 100) * g + (1 - a / 100) * h,
        `Weight the impurity of each group by its share of patients: ${a / 100}·${g} + ${fmt(1 - a / 100)}·${h} = ${fmt((a / 100) * g + (1 - a / 100) * h, 3)}. The plain average ${fmt((g + h) / 2, 3)} would be right only if both groups were equally large.`,
        [(g + h) / 2 === (a / 100) * g + (1 - a / 100) * h ? 0.1 : (g + h) / 2, g + h],
        3,
      );
    },
    () => {
      const t = randInt(5, 9) * 10 + 1,
        v = randInt(Math.ceil(t / 2), t - 3);
      return textProblem(
        `${t} trees vote, ${v} say "ill". What does the forest predict?`,
        `Ill, with probability ${fmt(v / t)}`,
        [
          `Healthy, with probability ${fmt(v / t)}`,
          'Ill, with probability 1',
          `Ill, with probability ${fmt(1 - v / t)}`,
        ],
        `${v} of ${t} trees say "ill", which is ${v}/${t} = ${fmt(v / t)}. That is more than half, so the forest predicts "ill". The share of votes also serves as the probability. It would be 1 only if all trees agreed.`,
      );
    },
  ],
});
