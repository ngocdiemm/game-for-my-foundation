defineLesson({
  id: 'embeddings',
  label: 'Embeddings',
  title: 'Turn words into vectors',
  icon: '<path d="M6 4v26h30"/><circle cx="14" cy="13" r="2.500"/><circle cx="20" cy="10" r="2.500"/><circle cx="29" cy="23" r="2.500"/><path d="M6 30 14 13M6 30l23-7"/>',
  idea: 'A network needs numbers, not words. An <b>embedding</b> gives each word, or piece of a word, a short vector that is learned in training. Words that are used in similar ways get similar vectors, so distance begins to mean something.',
  medical:
    'Diagnosis codes, drugs and lab tests can be embedded like words. Two codes that often appear in similar patients then lie close together, even if their names have nothing in common.',
  formula: 'vector = row of E     cos(u, v) = (u·v)/(‖u‖·‖v‖)',
  code: `import torch
from torch import nn
emb = nn.Embedding(30000, 128)       # 30,000 tokens, 128 numbers each
ids = torch.tensor([17, 4, 256])     # a text with 3 tokens
v = emb(ids)                         # shape (3, 128)
print(torch.cosine_similarity(v[0], v[1], dim=0))`,
  reading: [
    'Mikolov et al. (2013), Efficient Estimation of Word Representations in Vector Space (paper)',
    'https://arxiv.org/abs/1301.3781',
  ],
  exercise:
    'Load pretrained word vectors and list the 10 nearest neighbours of "fever", "cold" and "nurse". Which neighbours are useful, and which show a bias?',
  quiz: {
    question: 'Why do "flu" and "influenza" get similar vectors, although their letters differ?',
    options: [
      'They appear in similar contexts',
      'Somebody typed in that they are synonyms',
      'They have a similar number of letters',
    ],
    why: 'Training looks at the words around a word. Both appear next to words such as fever, virus and vaccine, so both vectors are pushed in the same direction. Nobody has to give a list of synonyms, and spelling plays no role.',
  },
  sections: [
    [
      'Words as one-hot vectors',
      `A network can only compute with numbers. The simplest way: list all known words, the <b>vocabulary</b>, and give each word a vector with a single 1 at its place. This is a <b>one-hot</b> vector.
> Vocabulary: fever, flu, bill
> fever = (1, 0, 0), flu = (0, 1, 0), bill = (0, 0, 1)
There are two problems. With 50,000 words each vector has 50,000 numbers. And all words are equally different: fever is as far from flu as from bill.`,
      checkQuestion(
        'What does a one-hot vector say about the meaning of a word?',
        'Nothing, it only says which word it is',
        ['Similar words get similar vectors', 'Frequent words get larger numbers'],
        'The single 1 only marks the place of the word in the list. Any two different words have the same distance and a dot product of 0. So the network cannot see that fever and flu are related.',
      ),
    ],
    [
      'The embedding table',
      `Better: give each word a short vector of learned numbers, its <b>embedding</b>. All vectors are the rows of one table E. The word gets a number, its <b>ID</b>, and the ID picks the row. We count from 0.
> Row 0, fever: (0.9, 0.2)
> Row 1, flu: (0.8, 0.3)
> Row 2, bill: (−0.7, 0.6)
> ID 1 gives (0.8, 0.3)
This lookup equals one-hot vector times E, only faster. The numbers start random and are trained like other weights.`,
      checkQuestion(
        'A vocabulary has 10,000 words and each embedding has 100 numbers. How many weights has the table?',
        '1,000,000',
        ['10,100', '10,000'],
        'Each word owns one row, and each row has 100 numbers. So there are 10,000·100 = 1,000,000 weights. Adding the two numbers to get 10,100 would be wrong, because every word needs its own 100 numbers.',
      ),
    ],
    [
      'Tokens and word pieces',
      `New or rare words would have no row. So texts are cut into <b>tokens</b>, which can be pieces of words. <b>Byte pair encoding</b> (BPE) finds the pieces: start with single letters, find the most frequent pair of neighbours, merge it, repeat.
> Text: hot hot hop
> Pairs: h+o 3 times, o+t 2 times, o+p once
> Merge h+o into "ho", then "ho"+t into "hot"
Frequent words become one token, rare ones like "nephrectomy" several.`,
      checkQuestion(
        'Text: "pain pain pan". Which pair does BPE merge first?',
        'p + a',
        ['a + i', 'a + n'],
        'Count the neighbours. p+a appears in all three words, so 3 times. a+i appears only in the two words "pain", so 2 times. a+n appears once, in "pan". BPE always merges the most frequent pair.',
      ),
    ],
    [
      'How similar are two vectors?',
      `Similar words should point in a similar direction. The <b>cosine similarity</b> measures this: the dot product divided by both lengths.
= cos(u, v) = u·v/(‖u‖·‖v‖)
It is 1 for the same direction, 0 for a right angle, −1 for opposite directions.
> fever = (3, 4), flu = (4, 3), both have length 5
> cos = (3·4 + 4·3)/(5·5) = 24/25 = 0.96
> bill = (4, −3): cos(fever, bill) = (12 − 12)/25 = 0`,
      checkQuestion(
        'u = (1, 0) and v = (0, 3). What is their cosine similarity?',
        '0',
        ['3', '1'],
        'The dot product is 1·0 + 0·3 = 0. Dividing 0 by the lengths 1 and 3 still gives 0. The two arrows stand at a right angle, so these vectors have nothing in common. The length 3 plays no role.',
      ),
      planeFigure({
        label: 'Fever and flu point in a similar direction, bill does not',
        range: 5.5,
        arrows: [
          [3, 4, 'fever'],
          [4, 3, 'flu'],
          [4, -3, 'bill', 'var(--blue)'],
        ],
      }),
    ],
    [
      'Learning from the neighbours',
      `Where do good vectors come from? From plain text, without labels. <b>word2vec</b> plays a guessing game: take a word and predict the words near it.
> "the patient has high fever and cough"
> Middle word: fever. Neighbours to predict: high, and
If the guess is poor, the vectors are changed a little. Words with similar neighbours end up with similar vectors. Such vectors also pick up <b>prejudices</b> in the text, for example about jobs and gender.`,
      checkQuestion(
        'What does word2vec use as the right answer in training?',
        'The words that stand nearby in the text',
        ['Labels written by experts', 'The definitions in a dictionary'],
        'The text itself holds the answers: hide the neighbours of a word and let the model guess them. That is why millions of sentences can be used without any labelling work. No dictionary is needed.',
      ),
    ],
    [
      'Context and medical codes',
      `A table gives each token one fixed vector. But "discharge" can mean leaving hospital or fluid from a wound. A transformer starts with the table and then lets the vector change with the sentence. The result is a <b>contextual embedding</b>.
The idea also works beyond text. See a patient's history as a sentence and each code as a word:
> diabetes, metformin, eye check, ...
Codes that occur in similar histories get similar vectors.`,
      checkQuestion(
        '"Discharge" appears in two sentences with different meanings. Which embedding can tell them apart?',
        'A contextual embedding',
        ['A row of a fixed embedding table', 'A one-hot vector'],
        'A contextual embedding is computed from the whole sentence, so the neighbours change the vector. A table and a one-hot vector depend only on the word itself. They give the same numbers in both sentences.',
      ),
    ],
  ],
  problems: [
    () => {
      const v = pick([1000, 2000, 5000, 30000]),
        d = pick([50, 100, 300]);
      return numberProblem(
        `A vocabulary has ${v} tokens and each embedding has ${d} numbers. How many weights has the embedding table?`,
        v * d,
        `The table has one row per token and ${d} numbers in each row. That makes ${v}·${d} = ${v * d} weights. All of them are learned in training, just like the weights of other layers.`,
        [v + d, v, d * d],
      );
    },
    () => {
      const [u, v] = shuffle([
          [3, 4],
          [4, 3],
          [4, -3],
          [-3, 4],
          [6, 8],
          [5, 0],
        ]),
        p = u[0] * v[0] + u[1] * v[1],
        a = Math.hypot(...u),
        b = Math.hypot(...v),
        c = p / (a * b),
        n = (x) => (x < 0 ? `(${fmt(x)})` : x),
        note =
          c > 0.99
            ? 'Both point in the same direction, although their lengths differ.'
            : c === 0
              ? 'The two arrows stand at a right angle.'
              : c < 0
                ? 'It is negative, so the arrows point in rather different directions.'
                : 'The dot product alone would also grow with the lengths, so we must divide.';
      return numberProblem(
        `u = ${vectorText(u)} and v = ${vectorText(v)}. What is their cosine similarity?`,
        c,
        `The dot product is ${n(u[0])}·${n(v[0])} + ${n(u[1])}·${n(v[1])} = ${fmt(p)}. The lengths are ${a} and ${b}. So the cosine is ${fmt(p)}/(${a}·${b}) = ${fmt(c)}. ${note}`,
        [p, p / a, -c],
      );
    },
    () => {
      const a = randInt(1, 6),
        [b, c] = shuffle([1, 2, 3, 4, 5]),
        pairs = [
          ['h + o', a + b],
          ['o + t', a + c],
          ['o + p', b],
          ['p + o', c],
        ].sort((x, y) => y[1] - x[1]);
      return textProblem(
        `A text contains "hot" ${a}×, "hop" ${b}× and "pot" ${c}×. Which pair of letters does BPE merge first?`,
        pairs[0][0],
        pairs.slice(1).map(([name]) => name),
        `Add up the words that contain each pair. h + o is in "hot" and "hop": ${a} + ${b} = ${a + b}. o + t is in "hot" and "pot": ${a} + ${c} = ${a + c}. The other pairs are in one word only. BPE merges the most frequent pair, ${pairs[0][0]}.`,
      );
    },
    () => {
      const firsts = shuffle([-3, -1, 0, 2, 4]).slice(0, 3),
        rows = firsts.map((x) => [x, randInt(-4, 5)]),
        id = randInt(0, 2);
      return textProblem(
        `Embedding table: row 0 = ${vectorText(rows[0])}, row 1 = ${vectorText(rows[1])}, row 2 = ${vectorText(rows[2])}. A token has the ID ${id}. What is its vector?`,
        vectorText(rows[id]),
        rows.filter((_, i) => i !== id).map(vectorText),
        `The ID says which row to take, and nothing else is computed. We count from 0, so ID ${id} means the ${['first', 'second', 'third'][id]} row: ${vectorText(rows[id])}. Counting from 1 would lead to the wrong row.`,
      );
    },
  ],
});
