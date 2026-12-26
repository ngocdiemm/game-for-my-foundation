defineLesson({
  id: 'transformer',
  label: 'Transformer',
  title: 'Build the block step by step',
  icon: '<path d="M10 4h20v7H10ZM10 15h20v7H10ZM10 26h20v6H10Z"/><path d="M20 11v4M20 22v4M5 8v20"/>',
  idea: 'A <b>transformer block</b> lets tokens talk (attention), then think alone (MLP), each with a residual connection and a norm. Stack many blocks, and you have GPT, BERT or a vision transformer.',
  medical:
    'The same block reads clinical notes, ECGs, proteins and image patches. Only the way of making tokens changes.',
  formula: 'x ← x + Attn(LN(x))     x ← x + MLP(LN(x))',
  code: `from torch import nn
block = nn.TransformerEncoderLayer(d_model=256, nhead=8,
    dim_feedforward=1024, norm_first=True, batch_first=True)
model = nn.TransformerEncoder(block, num_layers=6)
print(sum(p.numel() for p in model.parameters()))`,
  reading: ['Attention Is All You Need (paper)', 'https://arxiv.org/abs/1706.03762'],
  exercise: 'Write a transformer block in PyTorch without using nn.Transformer. Count its weights.',
  quiz: {
    question: 'What does a decoder block have that an encoder block has not?',
    options: ['A causal mask', 'Residual connections', 'An MLP'],
    why: 'It must not look at later tokens.',
  },
  sections: [
    [
      'Tokens in, vectors out',
      `A tokeniser cuts text into pieces and gives each a number. An embedding table turns the number into a vector of length d.
> Vocabulary 50,000, d = 768: the table has 38.4 million weights
Rare words are cut into several pieces, so no word is unknown. Medical words often become many tokens.`,
      checkQuestion(
        'A text has 200 tokens, d = 512. What is the shape of the input matrix?',
        '200 × 512',
        ['512 × 512', '200 × 200'],
        'One row per token.',
      ),
    ],
    [
      'Position',
      `Attention treats its input as a set. So the position must be added:
- Sine and cosine waves of many frequencies
- Learned vectors, one per position
- Rotary embeddings (RoPE): turn queries and keys by an angle that depends on the position. Most new language models use them.`,
      checkQuestion(
        'What would a transformer without positions think of "dog bites man" and "man bites dog"?',
        'They are the same',
        ['The first is longer', 'They are opposite'],
        'The set of words is equal.',
      ),
    ],
    [
      'Many heads',
      `Split d into h parts. Each head has its own small Q, K, V and looks for another relation: one follows grammar, another names. Afterwards the parts are joined and mixed by one more matrix.
> d = 512, h = 8: each head works with 64 numbers`,
      checkQuestion('d = 768 and 12 heads. How many numbers per head?', '64', ['768', '12'], '768/12.'),
    ],
    [
      'The MLP',
      `After the exchange each token is processed alone by two linear layers, usually with 4·d hidden units:
= MLP(x) = W₂·GELU(W₁·x)
About two thirds of all weights sit here. Much of the stored knowledge seems to live in them.
> d = 100: 100·400 + 400·100 = 80,000 weights`,
      checkQuestion(
        'Do tokens exchange information in the MLP?',
        'No, only in attention',
        ['Yes, all of them', 'Only neighbours'],
        'The same MLP runs on every token separately.',
      ),
    ],
    [
      'Residuals and norms',
      `= x ← x + Attn(LN(x))
= x ← x + MLP(LN(x))
Each part adds a correction to a running vector, the residual stream. Norm before the layer (pre-norm) makes deep stacks easier to train than norm after it.`,
      checkQuestion(
        'What does a block do to the stream x?',
        'It adds something to it',
        ['It replaces it', 'It sorts it'],
        'Thanks to the residual connection.',
      ),
      flowFigure({
        label: 'One transformer block',
        steps: ['tokens x', 'norm + attention', 'add to x', 'norm + MLP', 'add to x'],
      }),
    ],
    [
      'Vision transformers and speed',
      `Cut an image into patches of 16 × 16 pixels. Each patch is a token.
> 224 × 224 pixels: 14·14 = 196 tokens
Attention costs n², so halving the patch size makes 4 times more tokens and 16 times more attention work. When writing text, old keys and values are stored (KV cache), so each new token needs only one new row.`,
      checkQuestion(
        'An image of 256 × 256 with patches of 16. How many tokens?',
        '256',
        ['16', '4,096'],
        '16·16.',
      ),
    ],
  ],
  problems: [
    () => {
      const h = pick([4, 8, 12]),
        k = pick([32, 64]);
      return numberProblem(
        `d = ${h * k}, ${h} heads. How many numbers does each head use?`,
        k,
        `${h * k}/${h}.`,
        [h * k, h, k * 2],
      );
    },
    () => {
      const s = pick([128, 224, 256, 384]),
        p = pick([16, 32]);
      return numberProblem(
        `Image ${s} × ${s}, patches ${p} × ${p}. How many tokens?`,
        (s / p) ** 2,
        `${s / p}·${s / p}.`,
        [s / p, (s * s) / p, (2 * s) / p],
      );
    },
    () => {
      const d = pick([64, 100, 128, 256]);
      return numberProblem(
        `d = ${d}, MLP with 4d hidden units, no biases. How many weights?`,
        8 * d * d,
        `${d}·${4 * d}·2.`,
        [4 * d * d, 4 * d, 16 * d * d],
        0,
      );
    },
    () => {
      const k = randInt(2, 5);
      return numberProblem(
        `The text is ${k} times longer. How much larger is the attention matrix?`,
        k * k,
        `It has n² entries: ${k}².`,
        [k, 2 * k + (k === 2 ? 1 : 0), k ** 3],
        0,
        ' times',
      );
    },
  ],
});
