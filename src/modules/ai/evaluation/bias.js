defineLesson({
  id: 'bias',
  label: 'Bias',
  title: 'Who is in the data?',
  icon: '<path d="M6 8h12l14 11-10 11L6 18Z"/><circle cx="13" cy="14" r="2"/>',
  idea: 'This is <b>supervised learning</b>: you give examples with labels, and the model copies the label of the most similar example. It can only be as good as the <b>coverage</b> of its training data. If dark skin is missing, normal moles on dark skin look "too dark" and get flagged as malignant. The average accuracy can hide this, so report results for each <b>subgroup</b>.',
  medical:
    'Studies found that several dermatology AI systems performed worse on dark skin, because the training images were mostly of light skin. Another well-known audit found racial bias in a US care management algorithm, because it used cost as a stand-in for illness.',
  formula: 'worst-group accuracy = min over g of accuracy(g)',
  code: `import pandas as pd
df = pd.DataFrame(dict(y=y_test, pred=pred, group=skin_tone))
df["correct"] = df.y == df.pred
print(df.groupby("group").correct.agg(["mean", "count"]))`,
  reading: [
    'Daneshjou et al. (2022), Disparities in dermatology AI performance, Science Advances',
    'https://doi.org/10.1126/sciadv.abq6147',
  ],
  exercise:
    'Read Obermeyer et al. (2019) at <a href="https://doi.org/10.1126/science.aax2342">doi.org/10.1126/science.aax2342</a>. Explain in five sentences how a wrong label caused the bias.',
  quiz: {
    question: 'A skin cancer model reports 94% accuracy overall. What should you ask first?',
    options: [
      'How it performs for each skin tone, and how many patients each group has',
      'How many layers it has',
      'Whether it can run on a phone',
    ],
    why: 'An average can hide a small group. If 95% of the images show light skin, the model could be right on nearly all of these, fail on every dark-skin image, and still reach about 94%. So ask for the result and the size of each group.',
  },
  sections: [
    [
      'A model learns what it sees',
      `Models copy patterns from their training data, including gaps and injustice. If dark skin is missing from the images, the model will fail on dark skin, and an average score can hide it.`,
      checkQuestion(
        'The training set has almost no children. What do you expect?',
        'The model may fail on children',
        ['The model works equally for all', 'The model refuses children'],
        'A model copies patterns from its examples, and children are nearly missing there. Their normal values differ from those of adults, for example a faster heart rate. So its predictions for them can be wrong, and it will not warn you.',
      ),
    ],
    [
      'Where bias comes from',
      `- <b>Sampling bias</b>: some groups are missing or rare.
- <b>Label bias</b>: the "truth" is distorted, for example when some groups get diagnosed late.
- <b>Measurement bias</b>: devices work differently. Pulse oximeters can read too high on darker skin.
- <b>Proxy labels</b>: you predict something easy instead of what you want.`,
      checkQuestion(
        'Pulse oximeters read too high on darker skin. Which bias is this?',
        'Measurement bias',
        ['Sampling bias', 'Proxy labels'],
        'The people are in the data, but the device gives them a wrong value. So the error happens while measuring. Sampling bias would mean that people with darker skin are missing. A proxy label would mean that the wrong target was chosen.',
      ),
    ],
    [
      'A real case',
      `An algorithm for US hospitals predicted future health <b>costs</b> as a stand-in for health <b>needs</b>. Less money was spent on Black patients with the same illness, so the algorithm rated them as healthier than they were (Obermeyer and colleagues, 2019). The model predicted its target correctly. The target was wrong.`,
      checkQuestion(
        'In the US hospital case, what was wrong?',
        'The target: costs instead of needs',
        ['The accuracy', 'The amount of data'],
        'Less money was spent on Black patients with the same illness. An algorithm that predicts costs therefore rates them as healthier than they are. The accuracy for costs was fine, and there were plenty of data. The target itself was the mistake.',
      ),
    ],
    [
      'Report results by group',
      `> Overall accuracy 90% on 1,000 patients
> Group A (900 patients): 92%. Group B (100 patients): 72%
> 0.9·92 + 0.1·72 = 90. The average hides an 18-point gap
Always publish performance for sex, age, ethnicity, hospital and device, with confidence intervals.`,
      checkQuestion(
        '90% of patients are in group A (accuracy 95%), 10% in B (accuracy 65%). Overall?',
        '92%',
        ['80%', '95%'],
        'Weight each accuracy by the size of its group: 0.9·95 + 0.1·65 = 85.5 + 6.5 = 92. The plain average, 80, would need equal groups. The value 92% looks good, although group B is 30 points worse.',
      ),
    ],
    [
      'What does fair mean?',
      `- <b>Equal opportunity</b>: the same sensitivity in all groups.
- <b>Equalised odds</b>: the same sensitivity and the same specificity.
- <b>Calibration</b>: a risk of 20% means 20% in every group.
If the disease rate differs between groups, an imperfect model cannot satisfy calibration and equalised odds at the same time. You must choose and explain your choice.`,
      checkQuestion(
        'Which rule asks for the same sensitivity in all groups?',
        'Equal opportunity',
        ['Calibration', 'Random assignment'],
        'Sensitivity is the share of ill people who are found. If it is equal in all groups, every ill person has the same opportunity to be found and treated. Calibration is a different rule: a predicted 20% should mean 20% in each group.',
      ),
    ],
    [
      'What you can do',
      `- Collect data from the people who will use the system.
- Weight or oversample rare groups.
- Check labels and targets with clinicians and patients.
- Test at new hospitals, and monitor after launch, because populations change (<b>distribution shift</b>).`,
      checkQuestion(
        'The model is launched. What still has to be done?',
        'Monitor it, because populations change',
        ['Nothing', 'Delete the training data'],
        'Patients, devices and treatments change over time, so new data slowly differ from the training data. This is called distribution shift. A model that was good at the start can get worse without any error message, so its results must be checked regularly.',
      ),
    ],
  ],
  problems: [
    () => {
      const q = pick([
        ['Healthcare cost is used as the label for health need', 'Proxy label'],
        ['The training set contains 95% light skin', 'Sampling bias'],
        ['The sensor reads less accurately on dark skin', 'Measurement bias'],
        ['Women with heart attacks were often misdiagnosed in the records', 'Label bias'],
      ]);
      return textProblem(
        `${q[0]}. Which kind of bias is this?`,
        q[1],
        ['Proxy label', 'Sampling bias', 'Measurement bias', 'Label bias'],
        q[1] === 'Proxy label'
          ? 'You want to know the need, but the model learns the cost, which is only a stand-in. Someone who needs care but has little access to it causes low costs. The model then rates this person as healthy.'
          : q[1] === 'Sampling bias'
            ? 'The problem is who is in the data: people with darker skin are almost missing. So the model has seen too few examples of them. The images and their labels could still be perfectly right.'
            : q[1] === 'Measurement bias'
              ? 'The people are in the data, but the device gives them less exact values. So the mistake happens while measuring. It would not disappear by adding more people measured with the same sensor.'
              : 'The records contain a wrong diagnosis for many women, and the model takes it as the truth. So the label is distorted. Even if enough women are in the data, the model learns the old mistakes.',
      );
    },
    () => {
      const t1 = randInt(80, 95),
        f1 = 100 - t1,
        t2 = randInt(50, 75),
        f2 = 100 - t2;
      return numberProblem(
        `Group A: TP ${t1}, FN ${f1}. Group B: TP ${t2}, FN ${f2}. How large is the gap in sensitivity?`,
        t1 - t2,
        `Sensitivity is TP/(TP + FN). For group A this is ${t1}/100 = ${t1}%, for group B ${t2}/100 = ${t2}%. The gap is ${t1} − ${t2} = ${t1 - t2} points. Ill people in group B are missed more often, so equal opportunity is violated.`,
        [f1 + f2, t1 + t2 - 100],
        0,
        ' points',
      );
    },
    () => {
      const s = pick([0.8, 0.9, 0.7]),
        a = randInt(88, 95),
        b = randInt(60, 80);
      return numberProblem(
        `Group A is ${Math.round(s * 100)}% of the patients with ${a}% accuracy. Group B is the rest with ${b}%. What is the overall accuracy?`,
        s * a + (1 - s) * b,
        `Weight each accuracy by the share of its group: ${s}·${a} + ${fmt(1 - s)}·${b} = ${fmt(s * a + (1 - s) * b, 1)}%. The plain average ${fmt((a + b) / 2, 1)}% would need equal groups. The gap of ${a - b} points between the groups cannot be seen in the overall number.`,
        [(a + b) / 2, a, b],
        1,
        '%',
      );
    },
  ],
});
