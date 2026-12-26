defineLesson({
  id: 'conditional',
  label: 'Conditional',
  title: 'Given that...',
  icon: '<circle cx="14" cy="17" r="10"/><circle cx="26" cy="17" r="10"/><path d="M20 9v16"/>',
  idea: "<b>Conditional probability</b> restricts the world to the cases where the condition holds. P(A | B) and P(B | A) share the numerator but not the denominator. Bayes' theorem converts one into the other.",
  medical:
    'Sensitivity is P(positive | ill). The patient wants P(ill | positive). Confusing them can make a mostly harmless result sound like a verdict.',
  formula: 'P(A | B) = P(A and B)/P(B) = P(B | A)·P(A)/P(B)',
  code: `import pandas as pd
t = pd.crosstab(df.smoker, df.cough)
t.div(t.sum(axis=1), axis=0)    # P(cough | smoker group)
t.div(t.sum(axis=0), axis=1)    # P(smoker group | cough)`,
  reading: READ_OPENINTRO,
  exercise: 'Take a 2 × 2 table from any medical paper. Write all 4 conditional probabilities in words.',
  quiz: {
    question: 'P(fever | flu) = 0.9. Does it follow that P(flu | fever) = 0.9?',
    options: [
      'No, it also depends on how common flu and fever are',
      'Yes, they are the same',
      'Yes, if both events are independent',
    ],
    why: 'Many other illnesses cause fever, so P(flu | fever) can be much smaller.',
  },
  sections: [
    [
      'New information changes the question',
      `P(A | B) is the probability of A <b>given that</b> B is true. The bar | means "given". You keep only the cases where B is true and look at the share of A among them.
= P(A | B) = P(A and B) / P(B)`,
      checkQuestion(
        'What does P(A | B) look at?',
        'Only the cases where B is true',
        ['All cases', 'Only the cases where A is true'],
        'The condition shrinks the group you count in.',
      ),
    ],
    [
      'Read it from a table',
      `100 people. 30 smoke, 12 of the smokers cough, and 7 of the 70 non-smokers cough.
> P(cough) = 19/100 = 0.19
> P(cough | smoker) = 12/30 = 0.40
> P(smoker | cough) = 12/19 ≈ 0.63
The number on top is the same 12, but the group you divide by changes. <b>P(A | B) and P(B | A) are different questions.</b> Mixing them up is one of the most common errors in medicine and in court.`,
      checkQuestion(
        '20 people are ill, 15 of them have fever. What is P(fever | ill)?',
        '0.75',
        ['0.15', '0.20'],
        '15 of the 20 ill people.',
      ),
    ],
    [
      'The multiplication rule',
      `Rearrange the definition:
= P(A and B) = P(A | B)·P(B)
> 1% have a disease, and 90% of those test positive
> P(ill and positive) = 0.90 · 0.01 = 0.009`,
      checkQuestion(
        'P(A | B) = 0.5 and P(B) = 0.2. What is P(A and B)?',
        '0.1',
        ['0.7', '0.4'],
        'Multiply the two.',
      ),
    ],
    [
      'Total probability',
      `Split the world into cases that cover everything and do not overlap, then add them up:
= P(B) = P(B | A)·P(A) + P(B | not A)·P(not A)
> 9% of healthy people also test positive
> P(positive) = 0.90·0.01 + 0.09·0.99 = 0.009 + 0.0891 = 0.0981`,
      checkQuestion(
        'Total probability needs cases that...',
        'cover everything and do not overlap',
        ['are equally likely', 'are independent'],
        'Then each outcome is counted exactly once.',
      ),
    ],
    [
      "Bayes' theorem",
      `Both ways of writing P(A and B) must be equal, so
= P(A | B) = P(B | A)·P(A) / P(B)
> P(ill | positive) = 0.009 / 0.0981 ≈ 0.092
- P(A) is the <b>prior</b>, what you believed before.
- P(B | A) is the <b>likelihood</b>, how well A explains the evidence.
- P(A | B) is the <b>posterior</b>, what you should believe now.`,
      checkQuestion(
        'In P(ill | positive), what is the prior?',
        'P(ill)',
        ['P(positive | ill)', 'P(positive)'],
        'It is what you believed before the test.',
      ),
    ],
    [
      'Independence again',
      `A and B are independent exactly when P(A | B) = P(A). Learning B changes nothing. <b>Conditional independence</b> means the same inside a group. Example: shoe size and reading skill of children are related, but among children of the same age they are not.`,
      checkQuestion(
        'P(A) = 0.3 and P(A | B) = 0.3. What follows?',
        'A and B are independent',
        ['A and B never happen together', 'B causes A'],
        'Learning B changed nothing.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(5, 20),
        b = randInt(5, 30),
        c = randInt(5, 30),
        d = randInt(20, 60);
      return numberProblem(
        `${a} smokers cough, ${b} smokers do not. ${c} non-smokers cough, ${d} do not. What is P(cough | smoker)?`,
        a / (a + b),
        `Only smokers count: ${a} / (${a} + ${b}) = ${fmt(a / (a + b))}.`,
        [a / (a + c), a / (a + b + c + d), (a + c) / (a + b + c + d)],
      );
    },
    () => {
      const a = randInt(5, 20),
        b = randInt(5, 30),
        c = randInt(5, 30),
        d = randInt(20, 60);
      return numberProblem(
        `${a} smokers cough, ${b} smokers do not. ${c} non-smokers cough, ${d} do not. What is P(smoker | cough)?`,
        a / (a + c),
        `Only coughing people count: ${a} / (${a} + ${c}) = ${fmt(a / (a + c))}.`,
        [a / (a + b), a / (a + b + c + d), c / (a + c)],
      );
    },
    () => {
      const p = pick([0.1, 0.2, 0.3]),
        s = pick([0.8, 0.9]),
        f = pick([0.1, 0.2]);
      return numberProblem(
        `P(ill) = ${p}, P(positive | ill) = ${s}, P(positive | healthy) = ${f}. What is P(positive)?`,
        s * p + f * (1 - p),
        `${s}·${p} + ${f}·${fmt(1 - p)} = ${fmt(s * p + f * (1 - p), 3)}.`,
        [s * p, s + f, (s * p) / (s * p + f * (1 - p))],
        3,
      );
    },
    () => {
      const p = pick([0.1, 0.2, 0.3]),
        s = pick([0.8, 0.9]),
        f = pick([0.1, 0.2]),
        t = s * p + f * (1 - p);
      return numberProblem(
        `P(ill) = ${p}, P(positive | ill) = ${s}, P(positive | healthy) = ${f}. What is P(ill | positive)?`,
        (s * p) / t,
        `${fmt(s * p, 3)} / ${fmt(t, 3)} = ${fmt((s * p) / t)}.`,
        [s, t, s * p],
      );
    },
  ],
});
