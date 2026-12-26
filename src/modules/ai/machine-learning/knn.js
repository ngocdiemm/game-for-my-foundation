defineLesson({
  id: 'knn',
  label: 'Overfit',
  title: 'Ask the neighbours',
  icon: '<circle cx="20" cy="17" r="12" stroke-dasharray="4 4"/><circle cx="20" cy="17" r="2"/><circle cx="14" cy="13" r="2"/><circle cx="26" cy="20" r="2"/>',
  goal: '',
  idea: '<b>k-nearest neighbours</b> predicts from the k most similar patients. With k = 1 it scores 100% on patients it has seen, because it memorises each one with its noise. It does worse on new patients. That is <b>overfitting</b> (high variance). With a very large k it only predicts the majority, which is <b>underfitting</b> (high bias). Choose k on a <b>validation set</b>, then report the result once on a separate <b>test set</b>.',
  medical:
    '"Patients like mine" tools work this way. In high dimensions distances lose meaning, so modern systems compare learned embeddings instead of raw lab values.',
  formula: 'expected error = bias² + variance + noise',
  code: `from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import cross_val_score
for k in range(1, 56, 2):
    acc = cross_val_score(KNeighborsClassifier(k), X, y, cv=5).mean()
    print(k, round(acc, 3))`,
  reading: [
    'Cover and Hart (1967), Nearest neighbor pattern classification',
    'https://doi.org/10.1109/TIT.1967.1053964',
  ],
  exercise:
    'Plot training and validation accuracy against k. Mark where the model overfits and where it underfits.',
  quiz: {
    question:
      'You tried 28 values of k on the validation set and kept the best one. Why is its validation accuracy too optimistic?',
    options: [
      'You picked the maximum of many noisy scores',
      'k-NN has no training step',
      'Validation sets are always too easy',
    ],
    why: 'The winner is partly lucky. This selection bias is why the final number must come from an untouched test set.',
  },
  sections: [
    [
      'Classify by similarity',
      `<b>k-nearest neighbours</b> (kNN) has no training. To classify a new patient, find the k most similar known patients and let them vote.
> k = 5, and the neighbours are ill, ill, healthy, ill, healthy
> 3 of 5 votes: predict "ill", with an estimated probability of 0.6`,
    ],
    [
      'Distance',
      `= Euclidean: d(a, b) = √ Σ (aᵢ − bᵢ)²
> a = (1, 2), b = (4, 6): √(9 + 16) = 5
Manhattan distance adds |aᵢ − bᵢ|, here 7. For text and images, cosine similarity between embeddings is common.`,
    ],
    [
      'Scale your features',
      `Age ranges from 0 to 100, creatinine from 0.5 to 5. Without scaling, age decides everything. Standardise each feature with its mean and SD from the <b>training</b> set:
= z = (x − mean) / SD`,
    ],
    [
      'Choosing k',
      `- Small k: the border is wiggly and follows noise. Low bias, high variance.
- Large k: the border is smooth and may miss real detail. High bias, low variance.
This is the <b>bias-variance trade-off</b>. Bias is error from being too simple. Variance is error from reacting too strongly to the particular training data.`,
    ],
    [
      'Validation and cross-validation',
      `Never choose k on the test set. Split off a <b>validation</b> set, or use <b>5-fold cross-validation</b>: cut the training data into 5 parts, train on 4 and validate on the fifth, rotate, average the 5 scores. Then use the test set once, at the very end.`,
    ],
    [
      'The curse of dimensionality',
      `With hundreds of features, all points are far away from each other and "near" loses its meaning. That is why we use kNN on a few good features, or on <b>embeddings</b> learned by a neural network. Searching such embeddings is the retrieval step of RAG systems.`,
    ],
  ],
  problems: [
    () => {
      const k = pick([3, 5, 7]),
        a = randInt(0, k);
      return numberProblem(
        `k = ${k}. ${a} neighbours are ill, ${k - a} are healthy. What probability of "ill" does kNN report?`,
        a / k,
        `${a}/${k} = ${fmt(a / k)}.`,
        [(k - a) / k, a / (k + 1), 1 / k],
      );
    },
    () => {
      const p = pick([
          [3, 4, 5],
          [6, 8, 10],
          [5, 12, 13],
        ]),
        a = [randInt(0, 5), randInt(0, 5)];
      return numberProblem(
        `What is the Euclidean distance between (${a}) and (${[a[0] + p[0], a[1] + p[1]]})?`,
        p[2],
        `√(${p[0] ** 2} + ${p[1] ** 2}) = ${p[2]}.`,
        [p[0] + p[1], p[2] ** 2],
      );
    },
    () =>
      textProblem(
        'You raise k from 1 to 50. What happens?',
        'The border gets smoother: more bias, less variance',
        ['The border gets more wiggly', 'Training accuracy rises to 100%', 'The model needs fewer data'],
        'More voters average out the noise, and also some real detail.',
      ),
    () => {
      const m = pick([50, 60, 70]),
        s = pick([5, 10]),
        z = randNonZero(-3, 3);
      return numberProblem(
        `Training mean ${m}, SD ${s}. What is the standardised value of ${m + z * s}?`,
        z,
        `(${m + z * s} − ${m})/${s} = ${fmt(z)}.`,
        [z * s, -z],
      );
    },
  ],
  run(c) {
    let T, V, A, mxa;
    const lab = (x, y) => {
        const y0 = 0.42 + 0.24 * Math.sin(x * 6.5);
        return (y > y0 ? 1 : 0) ^ (random() < 0.17 ? 1 : 0);
      },
      mkd = (n) =>
        Array.from(
          {
            length: n,
          },
          () => {
            const x = randFloat(0.03, 0.97),
              y = randFloat(0.03, 0.97);
            return {
              x,
              y,
              l: lab(x, y),
            };
          },
        );
    const vote = (x, y, k, D = T) => {
        const s = D.map((p) => [(p.x - x) ** 2 + (p.y - y) ** 2, p.l]).sort((a, b) => a[0] - b[0]);
        let v = 0;
        for (let i = 0; i < k; i++) v += s[i][1];
        return v / k;
      },
      acc = (D, k) => D.filter((p) => (vote(p.x, p.y, k) > 0.5 ? 1 : 0) === p.l).length / D.length,
      ks = [];
    for (let k = 1; k <= 55; k += 2) ks.push(k);
    let t = 0;
    do {
      T = mkd(70);
      V = mkd(120);
      A = ks.map((k) => acc(V, k));
      mxa = Math.max(...A);
    } while (++t < 60 && (mxa - A[0] < 0.09 || mxa - A.at(-1) < 0.07));
    const goal = Math.ceil(mxa * 100 - 3) / 100;
    c.goal(
      `Choose k so the model is right for at least ${percent(goal)} of new patients. Doing it within 3 tests earns full stars.`,
    );
    let k = 1,
      tries = 0,
      shown = 0;
    const p = createPlot(c, 'Biomarker A', 'Biomarker B', 1),
      s1 = c.stat('Correct on known patients'),
      s2 = c.stat('Correct on new patients');
    c.stage.append(
      createEl(
        'p',
        'cap',
        'Pink heart: responded to the drug. Blue dot: did not respond. The background shows what the model predicts.',
      ),
    );
    const dr = () => {
      p.fill((x, y) => (vote(x, y, k) > 0.5 ? 1 : 0));
      p.draw(
        (shown
          ? V.map((q) => `<g opacity=".5">${marker(q.l, plotX(q.x), plotY(q.y), 4, 'none', 0)}</g>`).join('')
          : '') + T.map((q) => marker(q.l, plotX(q.x), plotY(q.y), 7)).join(''),
      );
      s1(percent(acc(T, k)));
      s2(shown ? percent(acc(V, k)) : '?');
    };
    c.slider('Neighbours k', 1, 55, 2, k, (v) => {
      k = v;
      shown = 0;
      dr();
    });
    c.btn(
      'Test on new patients',
      () => {
        if (shown) return;
        tries++;
        shown = 1;
        dr();
        const a = acc(V, k);
        if (a >= goal)
          c.win(
            tries <= 3 ? 2 : 1,
            `k = ${k} is right for ${percent(a)} of 120 new patients. k = 1 scored 100% on known patients but only ${percent(A[0])} on new ones.`,
            1500,
          );
        else {
          playSound('bad');
          c.say(
            k < 9
              ? 'The map is full of small islands. The model memorises single patients. Ask more neighbours.'
              : k > 31
                ? 'Too many neighbours. The real pattern gets averaged away. Lower k.'
                : 'Very close. Try another k nearby.',
            'think',
          );
        }
      },
      1,
    );
    c.say(
      'Will a new patient respond to the drug? The model asks the k most similar patients and follows the majority. Right now k = 1.',
    );
    dr();
  },
});
