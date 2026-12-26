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
    why: 'The variance of a dot product grows with the dimension. Scaling keeps the softmax in a range where it can still learn.',
  },
  sections: [
    [
      'From words to numbers',
      `A text is cut into <b>tokens</b>: words or pieces of words. Every token gets a vector, its <b>embedding</b>. Similar words get similar vectors. But "cold" means something else in "a cold wind" and "she has a cold". The vector must change with its <b>context</b>.`,
      checkQuestion(
        'Why is one fixed vector per word not enough?',
        'The meaning depends on the context',
        ['Vectors are too slow', 'Words have different lengths'],
        '"Cold" can be weather or an illness.',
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
        'It is compared with the keys of all tokens.',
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
        'Equal scores share the attention equally.',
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
        '"Dog bites man" would equal "man bites dog".',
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
        'The model must not see the answer it has to predict.',
      ),
    ],
    [
      'Large language models in medicine',
      `Pretraining on huge text, then fine-tuning on instructions and human feedback. They can sound certain and be wrong (<b>hallucination</b>). <b>RAG</b> (retrieval-augmented generation) first searches trusted documents and gives them to the model. You still need evaluation by clinicians, privacy protection and a person who is responsible. Attention weights are a hint, not a full explanation.`,
      checkQuestion(
        'What does RAG add to a language model?',
        'Trusted documents found by a search',
        ['More layers', 'A higher temperature'],
        'The answer can then be checked against sources.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'What does the causal mask do in a GPT-like model?',
        'It hides future tokens',
        ['It hides rare tokens', 'It removes stop words', 'It speeds up the embedding'],
        'The model is trained to predict the next token, so it must not see it.',
      ),
    () => {
      const q = [randInt(-2, 3), randInt(-2, 3)],
        k = [randInt(-2, 3), randInt(-2, 3)],
        d = pick([4, 16]);
      return numberProblem(
        `q = (${q.map((v) => fmt(v))}), k = (${k.map((v) => fmt(v))}). The score is divided by √${d}. What is the scaled score?`,
        (q[0] * k[0] + q[1] * k[1]) / Math.sqrt(d),
        `q·k = ${fmt(q[0] * k[0] + q[1] * k[1])}. Divided by ${Math.sqrt(d)}: ${fmt((q[0] * k[0] + q[1] * k[1]) / Math.sqrt(d))}.`,
        [q[0] * k[0] + q[1] * k[1], (q[0] * k[0] + q[1] * k[1]) / d],
      );
    },
    () => {
      const a = randInt(0, 3),
        b = randInt(0, 3),
        e = Math.exp(a) / (Math.exp(a) + Math.exp(b));
      return numberProblem(
        `Two scores after scaling: ${a} and ${b}. What weight does the first token get after softmax?`,
        e,
        `e<sup>${a}</sup>/(e<sup>${a}</sup> + e<sup>${b}</sup>) = ${fmt(e)}.`,
        [a + b ? a / (a + b) : 0.75, 1 - e, e / 2],
      );
    },
    () => {
      const k = pick([2, 3, 4]);
      return numberProblem(
        `The text becomes ${k} times longer. How many times larger is the attention matrix?`,
        k * k,
        `n tokens need n² entries, so ${k}² = ${k * k}.`,
        [k, 2 * k + 1, k ** 3],
      );
    },
  ],
});
