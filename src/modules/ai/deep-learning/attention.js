defineLesson({
  id: 'attention',
  label: 'Attention',
  title: 'Where to look',
  icon: '<path d="M6 27h4M18 27h4M30 27h4M32 22C30 4 10 4 8 22M32 22c-1-9-10-9-12 0"/>',
  idea: '<b>Attention</b> lets every token look at the others and decide which ones matter. Each token makes a <b>query</b>, a <b>key</b> and a <b>value</b>. Query-key similarities go through a <b>softmax</b>, which turns them into weights that sum to 100%, and the values are mixed with those weights. A <b>Transformer</b> stacks many such layers with several heads each. Real models learn the scores. In this level you set them by hand, and the votes behind the answers are illustrative.',
  medical:
    'Negation matters in clinical text. "No sign of pneumonia" and "pneumonia" share the key word but mean the opposite. Always test a clinical language model on negated and uncertain findings.',
  formula: 'Attention(Q, K, V) = softmax( Q Kᵀ / √d_k ) V',
  code: `import torch
def attention(Q, K, V, mask=None):
    s = Q @ K.transpose(-2, -1) / K.shape[-1] ** 0.5
    if mask is not None:                 # GPT-style models hide the future
        s = s.masked_fill(mask == 0, float("-inf"))
    return s.softmax(-1) @ V`,
  reading: ['Vaswani et al. (2017), Attention Is All You Need', 'https://arxiv.org/abs/1706.03762'],
  exercise:
    'Implement multi-head attention from scratch and check it against <code>torch.nn.functional.scaled_dot_product_attention</code>.',
  quiz: {
    question: 'Why are the scores divided by √d_k?',
    options: [
      'Large dot products push softmax towards 0 and 1, where gradients vanish',
      'To make the matrix symmetric',
      'To save memory',
    ],
    why: 'A dot product adds up d_k products, so its typical size grows with the dimension. Very large scores push the softmax to almost 0 or 1, where its slope is nearly 0 and learning stops. Dividing by √d_k brings the scores back to a normal size.',
  },
  sections: [
    [
      'From words to numbers',
      `A text is cut into <b>tokens</b>: words or pieces of words. Every token gets a vector, its <b>embedding</b>. Similar words get similar vectors. But "cold" means something else in "a cold wind" and "she has a cold". The vector must change with its <b>context</b>.`,
      checkQuestion(
        'Why is one fixed vector per word not enough?',
        'The meaning depends on the context',
        ['Vectors are too slow', 'Words have different lengths'],
        'With one fixed vector, "cold" would mean the same in a weather report and in a patient note. But the words around it decide what is meant. So each vector must be adjusted with information from its neighbours, which is the job of attention.',
      ),
    ],
    [
      'The idea of attention',
      `Each token looks at all the others and mixes in information from the relevant ones. Each token makes three vectors by multiplying its embedding with three learned matrices:
- <b>Query</b> q: what am I looking for?
- <b>Key</b> k: what do I offer?
- <b>Value</b> v: what do I pass on?`,
      checkQuestion(
        'Which vector says "what am I looking for"?',
        'Query',
        ['Key', 'Value'],
        'The query is the question that a token asks. It is compared with the keys, which say what each token has to offer. The value is the information that is handed over when query and key match well.',
      ),
    ],
    [
      'Compute it',
      `= Attention(Q, K, V) = softmax( Q·Kᵀ / √d ) · V
> One query, two keys. Scores q·k = 2 and 0, d = 4, so √d = 2
> Scaled: 1 and 0
> Softmax: e¹/(e¹ + e⁰) = 0.73 and 0.27
> Output = 0.73·v₁ + 0.27·v₂
Dividing by √d keeps the scores small. Large scores would make the softmax almost 0 or 1 and kill its gradient.`,
      checkQuestion(
        'Two scaled scores are equal. What does the softmax give?',
        '0.5 and 0.5',
        ['1 and 0', '1 and 1'],
        'The softmax divides e to the power of each score by the sum of all of them. Equal scores give x/(x + x) = 0.5 for each. The weights must add up to 1, so "1 and 1" is impossible, and "1 and 0" would need one score to be far larger.',
      ),
    ],
    [
      'The whole transformer block',
      `- <b>Multi-head</b> attention: several attentions in parallel, each for another kind of relation
- a small feed-forward network for each token
- <b>residual connections</b> and <b>layer normalisation</b> around both
- <b>position information</b>, because attention alone ignores word order`,
      checkQuestion(
        'What happens to attention without position information?',
        'Word order is ignored',
        ['It becomes slower', 'It sees only one word'],
        'Attention compares tokens by their content and adds up the results. A sum does not depend on the order, so "dog bites man" would equal "man bites dog". Position information tells the model where each token stands.',
      ),
    ],
    [
      'Encoders and decoders',
      `- <b>BERT-like</b> encoders see the whole text and are good for classification and search.
- <b>GPT-like</b> decoders use a <b>causal mask</b>: a token sees only earlier tokens. They learn to predict the next token.
Every token compares itself with every other, so cost and memory grow with n².`,
      checkQuestion(
        'What does a causal mask do?',
        'It hides later tokens',
        ['It hides rare tokens', 'It hides the query'],
        'A GPT-like model learns by predicting the next token. If it could see later tokens, it would copy the answer instead of learning. The mask sets their scores to minus infinity, so their weight after the softmax is 0.',
      ),
    ],
    [
      'Large language models in medicine',
      `Pretraining on huge text, then fine-tuning on instructions and human feedback. They can sound certain and be wrong (<b>hallucination</b>). <b>RAG</b> (retrieval-augmented generation) first searches trusted documents and gives them to the model. You still need evaluation by clinicians, privacy protection and a person who is responsible. Attention weights are a hint, not a full explanation.`,
      checkQuestion(
        'What does RAG add to a language model?',
        'Trusted documents found by a search',
        ['More layers', 'A higher temperature'],
        'RAG first searches trusted documents and adds the passages it finds to the question. The model can then use current facts, and you can check the answer against the source. The layers stay the same, and a higher temperature would only add randomness.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'What does the causal mask do in a GPT-like model?',
        'It hides future tokens',
        ['It hides rare tokens', 'It removes stop words', 'It speeds up the embedding'],
        'During training the whole text is available, including the words that the model should predict. Without the mask it could simply copy the next token and would learn nothing useful. Rare words are not affected, only tokens that come later.',
      ),
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const q = [randInt(-2, 3), randInt(-2, 3)],
        k = [randInt(-2, 3), randInt(-2, 3)],
        d = pick([4, 16]);
      return numberProblem(
        `q = (${q.map((v) => fmt(v))}), k = (${k.map((v) => fmt(v))}). The score is divided by √${d}. What is the scaled score?`,
        (q[0] * k[0] + q[1] * k[1]) / Math.sqrt(d),
        `Multiply matching entries and add: ${fmt(q[0])}·${br(k[0])} + ${fmt(q[1])}·${br(k[1])} = ${fmt(q[0] * k[0] + q[1] * k[1])}. Then divide by √${d} = ${Math.sqrt(d)}: ${fmt(q[0] * k[0] + q[1] * k[1])}/${Math.sqrt(d)} = ${fmt((q[0] * k[0] + q[1] * k[1]) / Math.sqrt(d))}. Use the root, not ${d} itself.`,
        [q[0] * k[0] + q[1] * k[1], (q[0] * k[0] + q[1] * k[1]) / d],
      );
    },
    () => {
      const eq = (v, digits = 2) => `${Math.abs(v - v.toFixed(digits)) < 1e-9 ? '=' : '≈'} ${fmt(v, digits)}`;

      const a = randInt(0, 3),
        b = randInt(0, 3),
        e = Math.exp(a) / (Math.exp(a) + Math.exp(b));
      return numberProblem(
        `Two scores after scaling: ${a} and ${b}. What weight does the first token get after softmax?`,
        e,
        `The softmax turns scores into shares. e<sup>${a}</sup> ${eq(Math.exp(a))} and e<sup>${b}</sup> ${eq(Math.exp(b))}, so the first share is ${fmt(Math.exp(a))}/(${fmt(Math.exp(a))} + ${fmt(Math.exp(b))}) ${eq(e)}. ${a === b ? 'Equal scores get equal shares.' : a > b ? 'The higher score gets more than half, but the other token still counts.' : 'Its score is the lower one, so it gets less than half.'}`,
        [a + b ? a / (a + b) : 0.75, 1 - e, e / 2],
      );
    },
    () => {
      const k = pick([2, 3, 4]);
      return numberProblem(
        `The text becomes ${k} times longer. How many times larger is the attention matrix?`,
        k * k,
        `Every token is compared with every token, so n tokens give n·n scores. If the text is ${k} times longer, the matrix has ${k} times more rows and ${k} times more columns: ${k}·${k} = ${k * k}. Counting only one side would give ${k}.`,
        [k, 2 * k + 1, k ** 3],
      );
    },
  ],
});
