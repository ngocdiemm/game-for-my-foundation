defineLesson({
  id: 'sampling',
  label: 'Sampling',
  title: 'The next word',
  icon: '<path d="M6 28V6M6 28h28M12 28V9M18 28V15M24 28v-8M30 28v-4" />',
  idea: 'A language model outputs a probability for every possible next token. <b>Temperature</b> divides the logits: below 1 sharpens the distribution, above 1 flattens it. <b>Top-p</b> (nucleus sampling) keeps the smallest set of tokens whose probabilities reach p, and cuts the tail. Neither adds knowledge. A <b>hallucination</b> can be the most likely token, so low temperature gives consistent answers, not true ones.',
  medical:
    'For extracting facts from notes, use low temperature, ask for quoted evidence and check it against the source. For brainstorming a differential diagnosis, variety helps, but a clinician must review the list.',
  formula: 'pᵢ = exp(zᵢ / T) / Σⱼ exp(zⱼ / T)',
  code: `import torch
def sample(logits, T=0.7, top_p=0.9):
    p, idx = (logits / T).softmax(-1).sort(descending=True)
    keep = p.cumsum(-1) - p < top_p      # smallest set reaching top_p
    p = p * keep
    return idx[torch.multinomial(p / p.sum(), 1)]`,
  reading: [
    'Holtzman et al. (2019), The Curious Case of Neural Text Degeneration',
    'https://arxiv.org/abs/1904.09751',
  ],
  exercise:
    'Read Singhal et al. (2023) at <a href="https://doi.org/10.1038/s41586-023-06291-2">doi.org/10.1038/s41586-023-06291-2</a>. List how the authors evaluated medical answers beyond multiple-choice accuracy.',
  quiz: {
    question: 'At temperature 0 a medical chatbot gives the same wrong dose every time. Why?',
    options: [
      'The wrong token has the highest probability, and decoding cannot add knowledge',
      'Temperature 0 makes models forget',
      'Top-p was too small',
    ],
    why: "Decoding only chooses from the model's beliefs. Fixing facts needs better data, retrieval or verification.",
  },
  sections: [
    [
      'One token at a time',
      `A language model outputs a score, a <b>logit</b>, for every token in its vocabulary. Softmax turns the logits into probabilities. We pick one token, append it, and run the model again.
= P(x₁, ..., xₙ) = P(x₁)·P(x₂ | x₁)·P(x₃ | x₁, x₂)·...
This is the chain rule of probability. Such models are called <b>autoregressive</b>.`,
      checkQuestion(
        'What are logits?',
        'Raw scores before the softmax',
        ['Probabilities', 'Tokens'],
        'Softmax turns them into probabilities.',
      ),
    ],
    [
      'Greedy or random?',
      `<b>Greedy</b> decoding always takes the most probable token. It is repeatable but often dull and repetitive. <b>Sampling</b> draws a token at random, according to the probabilities.`,
      checkQuestion(
        'What does greedy decoding do?',
        'It always takes the most probable token',
        ['It draws at random', 'It takes the longest token'],
        'The same prompt then gives the same text.',
      ),
    ],
    [
      'Temperature',
      `= pᵢ = e^(zᵢ/T) / Σ e^(zⱼ/T)
> Logits 2 and 0
> T = 1: e² / (e² + 1) = 0.88
> T = 0.5: e⁴ / (e⁴ + 1) = 0.98, sharper
> T = 2: e¹ / (e¹ + 1) = 0.73, flatter
T near 0 becomes greedy. High T makes unlikely words more common. Temperature adds no knowledge.`,
      checkQuestion(
        'You raise the temperature. What happens to the distribution?',
        'It becomes flatter',
        ['It becomes sharper', 'Nothing'],
        'Dividing by a larger T makes the scores more alike.',
      ),
    ],
    [
      'Top-k and top-p',
      `- <b>Top-k</b>: keep the k most probable tokens.
- <b>Top-p</b> (nucleus): keep the smallest set whose probabilities add up to at least p.
Then rescale so that the rest adds up to 1.
> 0.5, 0.3, 0.15, 0.05 with p = 0.8: keep 0.5 and 0.3
> New probabilities: 0.625 and 0.375`,
      checkQuestion(
        'Probabilities 0.6, 0.3, 0.1 and top-k with k = 2. What is left for the first token?',
        '0.67',
        ['0.6', '0.9'],
        '0.6/(0.6 + 0.3).',
      ),
    ],
    [
      'How good is a language model?',
      `= perplexity = e^(average cross-entropy per token)
A perplexity of 10 means that the model is as unsure as if it had to choose among 10 equally likely tokens. Lower is better. It says nothing about truth.`,
      checkQuestion(
        'Model A has perplexity 8, model B 20. Which is less surprised by the text?',
        'A',
        ['B', 'They are equal'],
        'Lower is better.',
      ),
    ],
    [
      'Entropy',
      `= H = −Σ pᵢ·ln pᵢ
<b>Entropy</b> measures uncertainty. A certain outcome has 0, a uniform choice among n has ln n, the maximum. High entropy of answers over many samples is one warning sign for hallucination. For clinical text, use low temperature, sources and human review.`,
      checkQuestion(
        'Which distribution has the highest entropy?',
        'Uniform',
        ['One token with probability 1', '0.9 and 0.1'],
        'Nothing is more uncertain than equal chances.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'The temperature goes towards 0. What happens?',
        'The most probable token is always chosen',
        ['All tokens become equally likely', 'The model learns new facts', 'The model stops'],
        'Dividing by a tiny T makes the largest logit dominate.',
      ),
    () => {
      const p = pick([
          [0.5, 0.25, 0.15, 0.1],
          [0.4, 0.3, 0.2, 0.1],
          [0.6, 0.2, 0.15, 0.05],
        ]),
        t = pick([0.65, 0.85]);
      let s = 0,
        k = 0;
      while (s < t - 1e-9) s += p[k++];
      return numberProblem(
        `Token probabilities ${p.join(', ')}. How many tokens does top-p = ${t} keep?`,
        k,
        `Add from the top until you reach ${t}: ${p.slice(0, k).join(' + ')} = ${fmt(s)}. That is ${k}.`,
        [k + 1, k - 1, 4],
      );
    },
    () => {
      const p = pick([
        [0.5, 0.3],
        [0.6, 0.2],
        [0.4, 0.4],
        [0.45, 0.15],
      ]);
      return numberProblem(
        `After top-k with k = 2, the tokens with ${p[0]} and ${p[1]} remain. What is the new probability of the first?`,
        p[0] / (p[0] + p[1]),
        `${p[0]}/(${p[0]} + ${p[1]}) = ${fmt(p[0] / (p[0] + p[1]))}.`,
        [p[0], p[1] / (p[0] + p[1]) === p[0] / (p[0] + p[1]) ? 0.8 : p[1] / (p[0] + p[1])],
        3,
      );
    },
    () => {
      const a = randInt(1, 4),
        T = pick([0.5, 2]),
        v = 1 / (1 + Math.exp(-a / T));
      return numberProblem(
        `Two tokens have logits ${a} and 0. T = ${T}. What is the probability of the first?`,
        v,
        `Divide by T: ${fmt(a / T)}. Then e<sup>${fmt(a / T)}</sup>/(e<sup>${fmt(a / T)}</sup> + 1) = ${fmt(v)}.`,
        [sigmoid(a), 1 - v, 0.5],
      );
    },
  ],
});
