defineLesson({
  id: 'explainability',
  label: 'Explain it',
  title: 'Why did the model say that?',
  icon: '<circle cx="17" cy="15" r="11"/><path d="M25 23l10 10M13 12c0-6 9-5 8 0-.500 3-4 3-4 6M17 21.500v.500"/>',
  idea: 'A network gives a number, not a reason. <b>Explanation methods</b> ask which inputs mattered: shuffle a feature, follow the gradient, draw a heat map or share out the credit fairly. They are good at finding mistakes. They describe the <b>model</b>, not the disease, and they can mislead.',
  medical:
    'Models for skin cancer have paid attention to rulers and pen marks, because doctors place them next to suspicious spots. An explanation can reveal such a shortcut before patients are harmed.',
  formula: 'importance = score before − score after shuffling\nGrad-CAM = ReLU( Σₖ αₖ·Aₖ )',
  code: `from sklearn.inspection import permutation_importance
r = permutation_importance(model, X_val, y_val, n_repeats=20)
for i in r.importances_mean.argsort()[::-1]:
    print(names[i], r.importances_mean[i], r.importances_std[i])`,
  reading: [
    'Molnar, Interpretable Machine Learning (free book)',
    'https://christophm.github.io/interpretable-ml-book/',
  ],
  exercise:
    'Add a column of random numbers to a table of patient data and train a model. How important is this column by permutation, on the training data and on the validation data?',
  quiz: {
    question:
      'The heat map of a pneumonia model lights up on the hospital name in the corner of the X-ray. What have you learned?',
    options: [
      'The model uses a shortcut and may fail in other hospitals',
      'The hospital name causes pneumonia',
      'The heat map must be broken, since text is no organ',
    ],
    why: 'The map shows what the model uses, not what makes people ill. Probably one hospital had more pneumonia cases, so its name helped to guess. In another hospital this trick does not work.',
  },
  sections: [
    [
      'Why ask for reasons',
      `A model says "82% risk of sepsis". Before you trust it, you want to know what this number rests on. Explanations help to
- find <b>shortcuts</b>, such as a mark on the image that gives the answer away
- check whether the model fits medical knowledge
- talk about a result with patients and colleagues
A <b>global</b> explanation describes the model as a whole: which features matter in general? A <b>local</b> one is about a single case: why this patient?`,
      checkQuestion(
        '"Why did the model give Mrs Lee a high risk?" Which kind of explanation answers this?',
        'A local explanation',
        ['A global explanation', 'A higher accuracy'],
        'The question is about one patient, so we need the reasons for this single prediction. A global explanation says what matters on average over all patients, and that may differ from this case.',
      ),
    ],
    [
      'Shuffle one feature',
      `<b>Permutation importance</b> is a simple test. Measure the score on data the model has not seen. Then shuffle one column, for example age, among the patients. The link between age and outcome is now broken. Measure again.
= importance = score before − score after
> Accuracy 0.85, after shuffling age 0.70: importance 0.15
> After shuffling shoe size 0.85: importance 0
If two features carry the same information, both can look unimportant, because the other one still helps.`,
      checkQuestion(
        'Accuracy is 0.90. After shuffling blood pressure it is still 0.90. What follows?',
        'The model does just as well without blood pressure',
        ['Blood pressure is the most important feature', 'Blood pressure plays no role in the disease'],
        'The importance is 0.90 − 0.90 = 0, so breaking this column costs nothing. That is a statement about the model only. The disease may still depend on blood pressure, for example if another feature carries the same information.',
      ),
    ],
    [
      'Ask the gradient',
      `Training uses the slope of the loss for each weight. For an explanation we take the slope of the <b>score</b> for each <b>input</b>, such as a pixel: how much does the score change if this pixel changes a little? The picture of all slopes is a <b>saliency map</b>.
> Score = 3·x₁ − 0.5·x₂
> Slopes: 3 for x₁ and −0.5 for x₂
> Pixel 1 has 6 times more influence than pixel 2
Usually the size without the sign is drawn. The maps are often noisy.`,
      checkQuestion(
        'The slope of the score for one pixel is 0. What does this mean?',
        'A tiny change of this pixel does not change the score',
        ['This pixel is black', 'This pixel has the largest influence'],
        'The slope says how strongly the score reacts to a small change of the input. A slope of 0 means no reaction at this point. It says nothing about the brightness of the pixel, which is the input itself.',
      ),
    ],
    [
      'Grad-CAM: a heat map',
      `<b>Grad-CAM</b> uses the last feature maps Aₖ of a CNN. They are coarse, but each stands for a whole pattern. Its weight αₖ is the average slope of the class score for map k: does this pattern speak for the class?
= map = ReLU( α₁·A₁ + α₂·A₂ + ... )
> At one place A₁ = 4, A₂ = 2, with α₁ = 0.5, α₂ = −0.5
> 0.5·4 + (−0.5)·2 = 2 − 1 = 1
ReLU keeps only places that speak <b>for</b> the class. The result is enlarged and laid over the image.`,
      checkQuestion(
        'At one place the weighted sum is −3. What does Grad-CAM show there?',
        '0',
        ['−3', '3'],
        'The last step is a ReLU, and ReLU turns every negative number into 0. A negative sum means that this place speaks against the class. Grad-CAM shows only the places that speak for it.',
      ),
    ],
    [
      'Shapley values: fair shares',
      `How much of a prediction belongs to each feature? <b>Shapley values</b> add the features one after another, in every possible order, and take the average gain.
> Risk without features 10%, age only 30%, blood pressure (BP) only 20%, both 60%
> Age first: 30 − 10 = 20. Age after BP: 60 − 20 = 40
> Age: (20 + 40)/2 = 30 points
> BP: (10 + 30)/2 = 20 points
Check: 10 + 30 + 20 = 60. The shares always add up to the prediction. The tool SHAP computes or estimates them.`,
      checkQuestion(
        'The average prediction is 10%. The Shapley values are +25 for age and −5 for exercise. What is the prediction?',
        '30%',
        ['40%', '20%'],
        'Start at the average and add all shares: 10 + 25 − 5 = 30. The minus sign means that exercise lowers the risk for this patient. If you ignore it and add 5, you wrongly get 40%.',
      ),
    ],
    [
      'What explanations cannot do',
      `- <b>No causes.</b> If "takes heart pills" raises the risk, the pills are not to blame. Sick people take them. Stopping them could kill.
- <b>Pretty is not true.</b> A map that lies on the lung does not prove that the reasoning was right.
- <b>Do a sanity check.</b> Replace the trained weights by random ones. If the map hardly changes, it shows edges of the image and not what the model has learned.
An explanation is a hint. Tests on new patients are still needed.`,
      checkQuestion(
        'You replace all trained weights by random ones, and the saliency map looks the same. What do you conclude?',
        'The map does not explain what the model learned',
        ['The model is very stable', 'The map is proven to be correct'],
        'A network with random weights knows nothing. If its map looks the same, the map cannot depend on what was learned. It probably just traces edges in the image, so do not use it as an explanation.',
      ),
    ],
  ],
  problems: [
    () => {
      const before = randInt(80, 95),
        drop = randInt(2, 20),
        name = pick(['age', 'blood pressure', 'heart rate', 'blood sugar']);
      return numberProblem(
        `A model has accuracy ${fmt(before / 100)}. After shuffling ${name} it has ${fmt((before - drop) / 100)}. What is the permutation importance of ${name}?`,
        drop / 100,
        `Importance is the score before minus the score after shuffling: ${fmt(before / 100)} − ${fmt((before - drop) / 100)} = ${fmt(drop / 100)}. The larger the loss, the more the model relies on ${name}. The score after shuffling alone does not show this.`,
        [(before - drop) / 100, -drop / 100, before / 100],
      );
    },
    () => {
      const a = [randInt(1, 6), randInt(1, 6)],
        w = [pick([1, 2, 3]), pick([-2, -1, 1, 2])],
        s = w[0] * a[0] + w[1] * a[1];
      return numberProblem(
        `Grad-CAM at one place: A₁ = ${a[0]}, A₂ = ${a[1]}, with weights α₁ = ${w[0]} and α₂ = ${fmt(w[1])}. What does the map show there?`,
        Math.max(0, s),
        `Add the weighted maps: ${w[0]}·${a[0]} + ${w[1] < 0 ? `(${fmt(w[1])})` : w[1]}·${a[1]} = ${fmt(s)}. Then apply ReLU. ${
          s > 0
            ? `The sum is positive, so it stays ${fmt(s)}: this place speaks for the class.`
            : 'The sum is not positive, so the map shows 0: this place does not speak for the class.'
        }`,
        [s, w[0] * a[0] - w[1] * a[1], a[0] + a[1]],
      );
    },
    () => {
      const base = pick([5, 10, 15]),
        a = randInt(5, 20),
        b = randInt(5, 20),
        c = pick([-4, 0, 4, 10]),
        all = base + a + b + c;
      return numberProblem(
        `Risk without features ${base}%, with age only ${base + a}%, with smoking only ${base + b}%, with both ${all}%. What is the Shapley value of age, in points?`,
        a + c / 2,
        `Age can come first or second. First: ${base + a} − ${base} = ${a}. After smoking: ${all} − ${base + b} = ${a + c}. The average of both orders is (${a} + ${a + c})/2 = ${a + c / 2}. One order alone would not be fair to both features.`,
        [a, a + c, a + b + c],
      );
    },
    () => {
      const base = randInt(15, 30),
        s = [randInt(5, 20), randInt(1, 9), -randInt(2, 12)],
        v = base + s[0] + s[1] + s[2];
      return numberProblem(
        `The average risk is ${base}%. Shapley values of a patient: age +${s[0]}, smoking +${s[1]}, exercise ${fmt(s[2])}. What is the predicted risk?`,
        v,
        `Shapley values share out the difference between the average and this prediction. So start at ${base} and add them all: ${base} + ${s[0]} + ${s[1]} − ${-s[2]} = ${v}. Exercise is subtracted, because it lowers the risk.`,
        [v - 2 * s[2], v - base, base + s[0]],
        0,
        '%',
      );
    },
  ],
});
