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
    why: 'At temperature 0 the model always takes the token that it finds most likely. If it learned the wrong dose, it repeats this mistake every time. Temperature and top-p only choose among its beliefs. Better data, a search in trusted sources or a check by a person can help.',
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
        'The last layer gives every token a score that can be any number, also a negative one, and the scores do not add up to 1. So they are not probabilities yet. The softmax turns them into probabilities, and then a token is chosen.',
      ),
    ],
    [
      'Greedy or random?',
      `<b>Greedy</b> decoding always takes the most probable token. It is repeatable but often dull and repetitive. <b>Sampling</b> draws a token at random, according to the probabilities.`,
      checkQuestion(
        'What does greedy decoding do?',
        'It always takes the most probable token',
        ['It draws at random', 'It takes the longest token'],
        'Greedy means: take what looks best right now, without any chance. The same prompt then gives the same text again. Drawing a token at random, according to the probabilities, is called sampling.',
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
        'The scores are divided by T, and a larger T makes the differences between them smaller. So the probabilities move closer together. With logits 2 and 0 the first token has 0.88 at T = 1 but only 0.73 at T = 2.',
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
        'Top-k with k = 2 keeps 0.6 and 0.3 and drops 0.1. The rest adds up to only 0.9, so divide by it to reach a sum of 1 again: 0.6/0.9 ≈ 0.67. The answer 0.6 forgets this last step.',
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
        'Perplexity says among how many equally likely tokens the model seems to choose. Model A is as unsure as with 8 tokens, model B as with 20. So the lower number means less surprise. It does not show which model tells the truth.',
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
        'Entropy measures how hard it is to guess the outcome. With equal chances no guess is better than another, so the uncertainty is largest. A token with probability 1 is certain and has entropy 0, and 0.9 against 0.1 lies in between.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'The temperature goes towards 0. What happens?',
        'The most probable token is always chosen',
        ['All tokens become equally likely', 'The model learns new facts', 'The model stops'],
        'Every logit is divided by T, so a tiny T makes the differences between them huge. After the softmax the top token gets almost the whole probability. The model learns nothing new by this. Equal chances would come from a very high T.',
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
        `Start with the most likely token and add until the sum reaches ${t}: ${p.slice(0, k).join(' + ')} = ${fmt(s)}. That takes ${k} tokens. With one token less the sum would be ${fmt(s - p[k - 1])}, which is still below ${t}.`,
        [k + 1, k - 1, 4],
      );
    },
    () => {
      const eq = (v, digits = 2) => `${Math.abs(v - v.toFixed(digits)) < 1e-9 ? '=' : '≈'} ${fmt(v, digits)}`;

      const p = pick([
        [0.5, 0.3],
        [0.6, 0.2],
        [0.4, 0.4],
        [0.45, 0.15],
      ]);
      return numberProblem(
        `After top-k with k = 2, the tokens with ${p[0]} and ${p[1]} remain. What is the new probability of the first?`,
        p[0] / (p[0] + p[1]),
        `The two remaining probabilities add up to only ${p[0]} + ${p[1]} = ${fmt(p[0] + p[1])}. Divide by this sum, so that the total is 1 again: ${p[0]}/${fmt(p[0] + p[1])} ${eq(p[0] / (p[0] + p[1]), 3)}. Keeping ${p[0]} would forget this step.`,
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
        `Divide both logits by T: ${a}/${T} = ${fmt(a / T)} and 0/${T} = 0. The softmax gives e<sup>${fmt(a / T)}</sup>/(e<sup>${fmt(a / T)}</sup> + 1) ≈ ${fmt(v)}, because e<sup>0</sup> = 1. ${T < 1 ? 'A T below 1 enlarges the difference, so the first token gets more than at T = 1.' : 'A T above 1 shrinks the difference, so the first token gets less than at T = 1.'}`,
        [sigmoid(a), 1 - v, 0.5],
      );
    },
  ],
});
