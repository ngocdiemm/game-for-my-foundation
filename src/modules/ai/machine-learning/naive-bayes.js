defineLesson({
  id: 'naive-bayes',
  label: 'Naive Bayes',
  title: 'Sort texts with simple counting',
  icon: '<path d="M6 8h28v20H6Z"/><path d="m6 9 14 11L34 9"/>',
  idea: '<b>Naive Bayes</b> uses Bayes’ theorem and pretends that features are independent within each class. Then the evidence of all features is simply multiplied.',
  medical:
    'It sorts short clinical notes or messages by topic in milliseconds, and needs little training data.',
  formula: 'P(class | x) ∝ P(class)·Π P(xⱼ | class)',
  code: `from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline
model = make_pipeline(CountVectorizer(), MultinomialNB(alpha=1))
model.fit(texts, labels)`,
  reading: READ_ISL,
  exercise: 'Build a spam filter by hand from 4 short messages with add-one smoothing.',
  quiz: {
    question: '"Chest" and "pain" almost always appear together. What does naive Bayes do?',
    options: ['It counts nearly the same evidence twice', 'It ignores both', 'It merges them'],
    why: 'So its probabilities are often too extreme, even if the decision is right.',
  },
  sections: [
    [
      'Describe each class',
      `Logistic regression learns the border between classes. Naive Bayes learns how each class looks, P(x | class), and then uses Bayes' theorem. Such models are called generative classifiers.`,
      checkQuestion(
        'What does a generative classifier learn first?',
        'How the data of each class look',
        ['Only the border', 'Nothing'],
        'Then Bayes turns it around.',
      ),
    ],
    [
      'The naive step',
      `With 1,000 words nobody can estimate the joint probability of all combinations. So assume independence within a class:
= P(x₁, ..., xₙ | class) = P(x₁ | class)·...·P(xₙ | class)
Now 1,000 numbers per class are enough. The assumption is wrong, but the classifier often works well.`,
      checkQuestion(
        'What is "naive"?',
        'Features are treated as independent within a class',
        ['The prior is ignored', 'Only one feature is used'],
        'It makes the estimate possible.',
      ),
    ],
    [
      'An example',
      `Prior: 40% urgent. The word "bleeding" occurs in 30% of urgent and in 5% of other notes.
> Urgent: 0.4·0.30 = 0.12
> Other: 0.6·0.05 = 0.03
> P(urgent | bleeding) = 0.12/(0.12 + 0.03) = 0.8`,
      checkQuestion(
        'Scores: urgent 0.02, other 0.06. What is P(urgent)?',
        '0.25',
        ['0.33', '0.02'],
        '0.02/(0.02 + 0.06).',
      ),
    ],
    [
      'The zero problem',
      `If a word never occurred in class A, its probability is 0 and wipes out all other evidence. So pretend that you saw every word once more (add-one or Laplace smoothing):
= P(word | class) = (count + 1)/(all words in class + size of vocabulary)
> 0 of 90 words, vocabulary 10: 1/100 instead of 0`,
      checkQuestion(
        'Count 4, class total 45, vocabulary 5. What is the smoothed probability?',
        '0.10',
        ['0.089', '0.08'],
        '5/50.',
      ),
    ],
    [
      'Use logs',
      `Products of many small numbers become 0 on a computer. Add logarithms instead:
= score = ln P(class) + Σ ln P(xⱼ | class)
This is a weighted sum of word counts. So naive Bayes is a linear classifier, like logistic regression.`,
      checkQuestion(
        'Why add logs instead of multiplying?',
        'The product would underflow to 0',
        ['Logs are more accurate probabilities', 'It changes the winner'],
        'The logarithm keeps the order.',
      ),
    ],
    [
      'Numbers as features',
      `For continuous features such as temperature, assume a normal curve per class, with its own mean and SD (Gaussian naive Bayes). If each class has a full covariance matrix instead, you get discriminant analysis (LDA, QDA).`,
      checkQuestion(
        'Gaussian naive Bayes, 5 features, 2 classes. How many means are estimated?',
        '10',
        ['5', '2'],
        'One per feature and class.',
      ),
    ],
  ],
  problems: [
    () => {
      const p = pick([0.2, 0.4, 0.5]),
        a = randInt(2, 6) / 10,
        b = randInt(1, 3) / 10;
      const A = p * a,
        B = (1 - p) * b;
      return numberProblem(
        `P(ill) = ${p}, P(sign | ill) = ${a}, P(sign | healthy) = ${b}. What is P(ill | sign)?`,
        A / (A + B),
        `${fmt(A, 3)}/(${fmt(A, 3)} + ${fmt(B, 3)}).`,
        [A, a, a / (a + b) === A / (A + B) ? 0.9 : a / (a + b)],
      );
    },
    () => {
      const c = randInt(0, 5),
        v = pick([10, 20]),
        t = pick([80, 180, 30]);
      return numberProblem(
        `A word occurs ${c} times, the class has ${t} words, the vocabulary ${v}. Smoothed probability?`,
        (c + 1) / (t + v),
        `(${c} + 1)/(${t} + ${v}).`,
        [c / t, (c + 1) / t, c / (t + v)],
        3,
      );
    },
    () => {
      const a = randInt(2, 6) / 10,
        b = randInt(2, 6) / 10,
        p = 0.5;
      return numberProblem(
        `Class score: prior ${p}, two words with probabilities ${a} and ${b}. What is the product?`,
        p * a * b,
        `${p}·${a}·${b}.`,
        [a * b, p + a + b, p * (a + b)],
        3,
      );
    },
  ],
});
