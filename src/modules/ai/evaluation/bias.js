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
    why: 'With 95% light-skin images, a model can fail completely on dark skin and still report about 94%.',
  },
  sections: [
    [
      'A model learns what it sees',
      `Models copy patterns from their training data, including gaps and injustice. If dark skin is missing from the images, the model will fail on dark skin, and an average score can hide it.`,
      checkQuestion(
        'The training set has almost no children. What do you expect?',
        'The model may fail on children',
        ['The model works equally for all', 'The model refuses children'],
        'A model learns what it sees.',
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
        'The device itself works differently.',
      ),
    ],
    [
      'A real case',
      `An algorithm for US hospitals predicted future health <b>costs</b> as a stand-in for health <b>needs</b>. Less money was spent on Black patients with the same illness, so the algorithm rated them as healthier than they were (Obermeyer and colleagues, 2019). The model predicted its target correctly. The target was wrong.`,
      checkQuestion(
        'In the US hospital case, what was wrong?',
        'The target: costs instead of needs',
        ['The accuracy', 'The amount of data'],
        'The model predicted its target correctly, but the target was unfair.',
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
        '0.9·95 + 0.1·65 = 92. The average hides the gap.',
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
        'Ill people should be found equally often in each group.',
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
        'This change is called distribution shift.',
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
        'Ask what went wrong: who is included, how it was measured, how it was labelled, or what was chosen as the target.',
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
        `${t1}% − ${t2}% = ${t1 - t2} percentage points. Equal opportunity is violated.`,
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
        `${s}·${a} + ${fmt(1 - s)}·${b} = ${fmt(s * a + (1 - s) * b, 1)}%. The gap of ${a - b} points is invisible in this number.`,
        [(a + b) / 2, a, b],
        1,
        '%',
      );
    },
  ],
});
