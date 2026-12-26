defineLesson({
  id: 'triage',
  label: 'Rules',
  title: 'If-then triage',
  icon: '<path d="M20 5v8M20 13 9 24M20 13l11 11"/><circle cx="9" cy="27" r="3"/><circle cx="31" cy="27" r="3"/>',
  idea: "Early medical AI used <b>expert systems</b>: rules written by people. They are easy to read and work while the world matches their assumptions. In shift 2, some patients have sepsis without fever, so no pair of thresholds can catch them all. The numbers are not the problem. The rule's <b>assumptions</b> are. Machine learning moves that work from writing rules to choosing data and features.",
  medical:
    'MYCIN, built in the 1970s, advised on infections with hand-written rules. Simple scores are still used at the bedside because staff can check them. Older patients with sepsis may have no fever at all, so a fever rule fails them.',
  formula: 'alert = (temperature ≥ T) AND (heart rate ≥ H)',
  code: `def alert(temp, hr, T=38.0, H=100):
    return temp >= T and hr >= H

best = max(((T, H) for T in temps for H in rates),
           key=lambda th: sum(alert(t, h, *th) == y
                              for t, h, y in patients))`,
  reading: [
    'Shortliffe et al. (1975), Computer-based consultations in clinical therapeutics (MYCIN)',
    'https://pubmed.ncbi.nlm.nih.gov/1157471/',
  ],
  exercise: 'Write a third condition that rescues shift 2. Then invent a patient who breaks your new rule.',
  quiz: {
    question: 'Why could no threshold fix shift 2?',
    options: [
      'Some septic patients have no fever, which the rule treats as required',
      'The computer was too slow',
      'There were too few patients',
    ],
    why: 'The rule says fever AND fast heart rate, so both must be true. A septic patient without fever can never set it off, whatever the heart rate is. Lowering the fever limit to normal values would also alarm for many people without sepsis.',
  },
  sections: [
    [
      'What is artificial intelligence?',
      `<b>AI</b> is the broad goal of making machines do tasks that seem to need intelligence. <b>Machine learning</b> is one way: learn from data instead of written rules. <b>Deep learning</b> is machine learning with many-layered neural networks. Each is a part of the one before.`,
      checkQuestion(
        'How do AI, machine learning and deep learning relate?',
        'Deep learning is part of ML, ML is part of AI',
        ['They are three names for one thing', 'AI is part of deep learning'],
        'Think of circles inside each other. AI is the large goal, machine learning is one way to reach it, and deep learning is one kind of machine learning. Rule-based systems are AI too, but they do not learn from data.',
      ),
    ],
    [
      'Rule-based systems',
      `Early medical AI consisted of <b>if-then rules</b> written by experts.
> IF oxygen saturation is below 90% THEN red
> ELSE IF heart rate is above 130 THEN red
> ELSE IF pain is above 7 THEN yellow
> ELSE green
The order matters: the first rule that fires decides. MYCIN used hundreds of such rules for infections in the 1970s.`,
      checkQuestion(
        'Rules: 1. oxygen below 90% → red. 2. pain above 7 → yellow. Oxygen 85%, pain 9. What colour?',
        'Red',
        ['Yellow', 'Green'],
        'The rules are read from top to bottom, and the first one that fits decides. Oxygen 85% is below 90%, so the result is red. The pain rule is never reached, although it would fit as well.',
      ),
    ],
    [
      'Logic you need',
      `- <b>AND</b>: true only if both parts are true
- <b>OR</b>: true if at least one part is true
- <b>NOT</b>: flips true and false
- NOT (A AND B) = (NOT A) OR (NOT B). This is De Morgan's law.
> Fever = true, cough = false: fever AND cough = false, fever OR cough = true`,
      checkQuestion(
        'What is NOT (fever AND cough)?',
        'No fever OR no cough',
        ['No fever AND no cough', 'Fever OR cough'],
        '"Both fever and cough" is already false if one of them is missing. So the opposite is "no fever or no cough". Asking for both to be missing is too strict: a patient with fever but no cough also fits.',
      ),
    ],
    [
      'Strengths and weaknesses',
      `- Rules are easy to read, check and explain.
- They need no training data.
- But the world has too many exceptions, and rules start to contradict each other.
- Nobody can write rules for the pixels of an X-ray.`,
      checkQuestion(
        'Where do hand-written rules fail?',
        'Finding a tumour in pixels',
        ['Checking an age limit', 'Adding up a bill'],
        'A tumour can have many shapes, sizes and shades, and nobody can describe them pixel by pixel. An age limit or a bill follows a clear rule that fits into one line. For images it works better to learn from examples.',
      ),
    ],
    [
      'From rules to learning',
      `Which threshold is best, 90% or 92%? You can try many values on past patients and keep the best one. At that moment you are doing <b>machine learning</b>. A <b>decision tree</b> learns a whole set of if-then questions this way. A <b>random forest</b> lets hundreds of trees vote. <b>Gradient boosting</b> adds small trees that fix earlier errors. On tables of clinical data, boosted trees are still very hard to beat.`,
      checkQuestion(
        'Trying many thresholds on past patients and keeping the best is...',
        'learning from data',
        ['a rule-based system', 'cheating'],
        'The threshold was not written down by an expert, it was chosen because it worked best on data. That is learning, even if only one number is learned. The finished rule may still look like a simple if-then rule.',
      ),
    ],
    [
      'Purity: how a tree chooses',
      `A good question splits patients into groups that are as pure as possible. One measure is the Gini impurity of a group with a share p of sick patients:
= Gini = 2·p·(1 − p)
> p = 0.5 gives 0.5, the worst mix. p = 0 or 1 gives 0, a pure group`,
      checkQuestion(
        'Which group is purest?',
        '10 sick, 0 healthy',
        ['5 sick, 5 healthy', '8 sick, 2 healthy'],
        'A group is pure if all members are alike. With 10 sick and 0 healthy, p = 1 and the Gini impurity is 2·1·0 = 0. The group with 8 and 2 has 2·0.8·0.2 = 0.32, and the even mix has the worst value, 0.5.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'Which statement is right?',
        'Deep learning is a part of machine learning, which is a part of AI',
        [
          'AI is a part of deep learning',
          'Machine learning and AI are the same',
          'Rule-based systems are a kind of deep learning',
        ],
        'Imagine circles inside each other: AI is the largest, machine learning lies inside it, and deep learning inside that. Rule-based systems belong to AI but learn nothing from data, so they are not deep learning.',
      ),
    () => {
      const a = random() < 0.5,
        b = random() < 0.5,
        q = pick([
          ['A AND B', a && b],
          ['A OR B', a || b],
          ['A AND NOT B', a && !b],
          ['NOT (A OR B)', !(a || b)],
        ]);
      return textProblem(
        `A is ${a}, B is ${b}. What is ${q[0]}?`,
        q[1],
        [!q[1], 'It depends'],
        `${q[0] === 'A AND B' ? 'AND is true only if both parts are true.' : q[0] === 'A OR B' ? 'OR is true if at least one part is true.' : q[0] === 'A AND NOT B' ? `NOT flips B, so NOT B is ${!b}. AND then needs both A and NOT B to be true.` : `Start inside the brackets: A OR B is ${a || b}. NOT then flips this value.`} Here A is ${a} and B is ${b}, so the result is ${q[1]}. Both values are known, so nothing is left open.`,
      );
    },
    () => {
      const o = randInt(85, 98),
        h = randInt(80, 150),
        p = randInt(0, 10),
        a = o < 90 || h > 130 ? 'Red' : p > 7 ? 'Yellow' : 'Green';
      return textProblem(
        `Rules: IF oxygen < 90 OR heart rate > 130 THEN red. ELSE IF pain > 7 THEN yellow. ELSE green.<br>Patient: oxygen ${o}, heart rate ${h}, pain ${p}. Which colour?`,
        a,
        ['Red', 'Yellow', 'Green'],
        o < 90 || h > 130
          ? `Start with the first rule. Oxygen is ${o} and heart rate is ${h}, so ${o < 90 && h > 130 ? 'both parts of the OR are true' : o < 90 ? 'the oxygen part is true, and with OR one part is enough' : 'the heart rate part is true, and with OR one part is enough'}. The answer is red, and the pain rule is not read any more.`
          : `The first rule needs oxygen below 90 or a heart rate above 130. With ${o} and ${h}, neither is true, so go on. Pain ${p} is ${p > 7 ? 'above 7, so the second rule decides: yellow' : 'not above 7, so only the last line is left: green'}.`,
      );
    },
    () => {
      const p = randInt(0, 10) / 10;
      return numberProblem(
        `A group has ${Math.round(p * 100)}% sick patients. What is its Gini impurity 2p(1 − p)?`,
        2 * p * (1 - p),
        `With p = ${p}, the healthy share is 1 − p = ${fmt(1 - p)}. So 2·${p}·${fmt(1 - p)} = ${fmt(2 * p * (1 - p))}. ${p === 0 || p === 1 ? 'All patients are alike, so the group is pure and the impurity is 0.' : p === 0.5 ? 'This is the highest possible value, because the mix is even.' : 'The value is 0 for a pure group and at most 0.5 for an even mix.'}`,
        [p, p * (1 - p) || 0.25, 1 - p],
      );
    },
  ],
});
