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
    why: 'A decoder writes a text token by token, so during training it must not look at later tokens. The causal mask hides them. Residual connections and an MLP are found in both kinds of block, so they do not make the difference.',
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
        'Every token becomes one row with d numbers. 200 tokens and d = 512 give 200 rows and 512 columns. A shape of 200 × 200 belongs to the attention matrix, which compares tokens with tokens.',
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
        'Attention only sees which tokens are there, not in which order, like words in a bag. Both sentences contain the same three words, so they would look the same. Position information is needed to know who bites whom.',
      ),
    ],
    [
      'Many heads',
      `Split d into h parts. Each head has its own small Q, K, V and looks for another relation: one follows grammar, another names. Afterwards the parts are joined and mixed by one more matrix.
> d = 512, h = 8: each head works with 64 numbers`,
      checkQuestion(
        'd = 768 and 12 heads. How many numbers per head?',
        '64',
        ['768', '12'],
        'The heads share the vector equally, so each gets 768/12 = 64 numbers. Afterwards the 12 results are joined again: 12·64 = 768. The answer 12 is the number of heads, not the size of one head.',
      ),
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
        'The MLP takes one token vector at a time and never sees the others. The same weights are used for every token, but each token is worked on alone. Mixing information between tokens is the job of attention.',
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
        'The formula is x ← x + a correction. The old vector stays, and each part of the block adds something to it. This keeps earlier information and gives the gradient a direct way back. Replacing x would lose both.',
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
        'Each side is cut into 256/16 = 16 pieces. So the patches form a grid of 16 rows and 16 columns: 16·16 = 256 tokens. The answer 16 counts only one row, and 4,096 divides only one of the two sides.',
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
        `The ${h} heads share the ${h * k} numbers equally: ${h * k}/${h} = ${k}. Afterwards the results of all heads are joined to ${h * k} numbers again. So one head never works with the full vector.`,
        [h * k, h, k * 2],
      );
    },
    () => {
      const s = pick([128, 224, 256, 384]),
        p = pick([16, 32]);
      return numberProblem(
        `Image ${s} × ${s}, patches ${p} × ${p}. How many tokens?`,
        (s / p) ** 2,
        `Along one side there is room for ${s}/${p} = ${s / p} patches. The image has rows and columns, so ${s / p}·${s / p} = ${(s / p) ** 2} tokens. Stopping at ${s / p} would count only one row of patches.`,
        [s / p, (s * s) / p, (2 * s) / p],
      );
    },
    () => {
      const d = pick([64, 100, 128, 256]);
      return numberProblem(
        `d = ${d}, MLP with 4d hidden units, no biases. How many weights?`,
        8 * d * d,
        `The first layer goes from ${d} to 4·${d} = ${4 * d} numbers and needs ${d}·${4 * d} = ${4 * d * d} weights. The second layer goes back to ${d} and needs the same number again. Together 2·${4 * d * d} = ${8 * d * d}.`,
        [4 * d * d, 4 * d, 16 * d * d],
        0,
      );
    },
    () => {
      const k = randInt(2, 5);
      return numberProblem(
        `The text is ${k} times longer. How much larger is the attention matrix?`,
        k * k,
        `The matrix has one row and one column for every token. If the text is ${k} times longer, both the rows and the columns grow ${k} times: ${k}·${k} = ${k * k}. That is why long texts quickly become expensive.`,
        [k, 2 * k + (k === 2 ? 1 : 0), k ** 3],
        0,
        ' times',
      );
    },
  ],
});
