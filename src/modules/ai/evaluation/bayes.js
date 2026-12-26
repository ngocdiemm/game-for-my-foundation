defineLesson({
  id: 'bayes',
  label: 'Bayes',
  title: 'The positive test',
  icon: '<path d="M14 4h12M16 4v9L7 28h26L24 13V4M11 22h18"/>',
  idea: "A test with 90% sensitivity and 91% specificity sounds strong. If only 1% of people are ill, about 9 out of 10 positive results are still false. The reason is the <b>base rate</b>: the healthy group is so large that its few errors outnumber the true cases. <b>Bayes' theorem</b> combines the prior (prevalence) with the evidence (the test). The result is the <b>positive predictive value</b> (PPV).",
  medical:
    'A model built in a specialist clinic often looks worse in general practice, where the disease is rarer. Sensitivity may stay the same while the PPV collapses, so always report the prevalence.',
  formula: 'PPV = sens · prev / ( sens · prev + (1 − spec) · (1 − prev) )',
  code: `def ppv(prev, sens, spec):
    tp = sens * prev
    fp = (1 - spec) * (1 - prev)
    return tp / (tp + fp)

ppv(0.01, 0.90, 0.91)   # 0.092`,
  reading: [
    'OpenIntro Statistics (free book), section on conditional probability',
    'https://www.openintro.org/book/os/',
  ],
  exercise:
    'Plot PPV against prevalence from 0.1% to 50% for a test you know. Find the prevalence where PPV passes 50%.',
  quiz: {
    question:
      'A hospital moves its AI from the cancer clinic (20% prevalence) to general screening (0.5%). Sensitivity and specificity stay the same. What happens?',
    options: ['PPV falls, so more alarms are false', 'PPV stays the same', 'Sensitivity falls to 0.5%'],
    why: 'In 1,000 people, the clinic has 200 ill patients, but screening has only 5. The false alarms come from the healthy people, and there are now far more of them. So most positive results are false, although the test itself is as good as before.',
  },
  sections: [
    [
      'Four kinds of result',
      `A test says positive or negative, and the patient is ill or healthy.
- <b>TP</b> true positive: ill and positive
- <b>FN</b> false negative: ill but missed
- <b>FP</b> false positive: healthy but alarmed
- <b>TN</b> true negative: healthy and negative
Together they form the <b>confusion matrix</b>.`,
      checkQuestion(
        'A patient is ill and the test is negative. What is it?',
        'False negative',
        ['False positive', 'True negative'],
        'Read the second word first: the test said "negative". The patient is ill, so this result is false. Together that is a false negative, a missed patient. A false positive would be a healthy person with an alarm.',
      ),
    ],
    [
      'What the test can do',
      `= Sensitivity (recall) = TP / (TP + FN)
= Specificity = TN / (TN + FP)
Sensitivity looks only at ill people, specificity only at healthy people.`,
      checkQuestion(
        '50 people are ill, 45 test positive. What is the sensitivity?',
        '90%',
        ['45%', '50%'],
        'Sensitivity asks which share of the ill people the test finds: 45/50 = 0.9 = 90%. Healthy people play no role here. The 45 is a number of people, not a percentage.',
      ),
    ],
    [
      'What the patient wants to know',
      `= PPV (precision) = TP / (TP + FP)
= NPV = TN / (TN + FN)
"I tested positive. Am I ill?" is a question about the PPV. It depends on how common the disease is, the <b>prevalence</b>.`,
      checkQuestion(
        '"My test is positive. Am I ill?" Which number answers this?',
        'PPV',
        ['Sensitivity', 'Specificity'],
        'The patient already knows that the test is positive. So look at all positive people and ask how many of them are ill, and that is the PPV. Sensitivity starts from people who are known to be ill, which is the reverse question.',
      ),
    ],
    [
      'Think in 1,000 people',
      `> Prevalence 1%, sensitivity 90%, specificity 91%
> 1,000 people: 10 are ill and 990 are healthy
> TP = 9 of the 10. FP = 9% of 990 ≈ 89
> PPV = 9 / (9 + 89) ≈ 9%
Most positives are healthy, simply because there are so many healthy people. Ignoring this is the <b>base rate fallacy</b>.`,
      checkQuestion(
        'A disease becomes rarer, the test stays the same. What happens to the PPV?',
        'It falls',
        ['It rises', 'It stays the same'],
        'With a rarer disease there are fewer ill people, so fewer true positives. The healthy group grows, and with it the number of false alarms. So the share of ill people among the positives gets smaller, although the test has not changed.',
      ),
    ],
    [
      'The formula behind it',
      `= P(ill | +) = sens·prev / ( sens·prev + (1 − spec)·(1 − prev) )
This is Bayes' theorem. A shorter version uses odds:
= posterior odds = prior odds × sens / (1 − spec)
> Prior odds 10 : 990. Likelihood ratio 0.90/0.09 = 10. Posterior odds 100 : 990, so about 9%`,
      checkQuestion(
        'Prior odds 1 : 99, likelihood ratio 20. What are the posterior odds?',
        '20 : 99',
        ['1 : 1980', '21 : 99'],
        'With odds, Bayes\' theorem is a simple multiplication: the odds for "ill" are 1·20 = 20, and the 99 on the other side stays. So the odds are 20 : 99, a probability of 20/119 ≈ 17%. Adding 20 to get 21 : 99 is not the rule.',
      ),
    ],
    [
      'Why it matters for AI',
      `A model trained on a dataset with 50% ill patients will raise many false alarms in a clinic where 1% are ill. Always report PPV at a realistic prevalence, and recalibrate the model for its new setting. A second independent test multiplies the odds again, so repeated evidence adds up.`,
      checkQuestion(
        'Trained with 50% ill patients, used where 1% are ill. What should you expect?',
        'Many false alarms',
        ['Many missed patients only', 'The same PPV'],
        'In training, every second patient was ill, so the model expects illness far too often. In the clinic, 99 of 100 people are healthy, and many of them get an alarm. The model should be recalibrated to the real prevalence.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(20, 90),
        b = randInt(5, 30),
        c = randInt(5, 60),
        d = randInt(100, 300),
        q = pick([
          ['sensitivity', a / (a + b), 'TP/(TP + FN)'],
          ['specificity', d / (d + c), 'TN/(TN + FP)'],
          ['precision (PPV)', a / (a + c), 'TP/(TP + FP)'],
        ]);
      return numberProblem(
        `TP = ${a}, FN = ${b}, FP = ${c}, TN = ${d}. What is the ${q[0]}?`,
        q[1],
        `The formula is ${q[2]}, here ${q[0] === 'sensitivity' ? `${a}/(${a} + ${b})` : q[0] === 'specificity' ? `${d}/(${d} + ${c})` : `${a}/(${a} + ${c})`} = ${fmt(q[1])}. ${q[0] === 'sensitivity' ? 'It looks only at ill people, so TP and FN stand below the line.' : q[0] === 'specificity' ? 'It looks only at healthy people, so TN and FP stand below the line.' : 'It looks only at people with a positive test, so TP and FP stand below the line.'}`,
        [a / (a + b), d / (d + c), a / (a + c), (a + d) / (a + b + c + d)].filter(
          (v) => fmt(v) !== fmt(q[1]),
        ),
      );
    },
    () =>
      textProblem(
        'The same test moves from a specialist clinic to general screening. What changes most?',
        'The PPV falls, because the disease is rarer',
        ['The sensitivity falls to 0', 'The PPV rises', 'Nothing changes'],
        'Among the patients of a specialist many are ill, but in general screening nearly everybody is healthy. So the false alarms from this large group outnumber the few true cases, and the PPV falls. Sensitivity depends only on ill people and stays about the same.',
      ),
    () => {
      const p = pick([1, 2, 5, 10, 20]),
        s = pick([80, 90, 95]),
        q = pick([80, 90, 95]),
        tp = (p * s) / 1e4,
        fp = ((100 - p) * (100 - q)) / 1e4;
      return numberProblem(
        `Prevalence ${p}%, sensitivity ${s}%, specificity ${q}%. What is the PPV?`,
        Math.round((tp / (tp + fp)) * 100),
        `Imagine 1,000 people. ${p * 10} are ill, and ${s}% of them are found: ${fmt(tp * 1000, 1)}. ${1000 - p * 10} are healthy, and ${100 - q}% of them get a false alarm: ${fmt(fp * 1000, 1)}. So PPV = ${fmt(tp * 1000, 1)}/${fmt((tp + fp) * 1000, 1)} ≈ ${Math.round((tp / (tp + fp)) * 100)}%.`,
        [s, q === s ? 100 - q : q, p],
        0,
        '%',
      );
    },
  ],
});
