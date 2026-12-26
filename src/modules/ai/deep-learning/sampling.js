defineLesson({
  id: 'sampling',
  label: 'Sampling',
  title: 'The next word',
  icon: '<path d="M6 28V6M6 28h28M12 28V9M18 28V15M24 28v-8M30 28v-4" />',
  goal: 'Tune temperature and top-p for 3 tasks. No failed checks earns full stars.',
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
    ],
    [
      'Greedy or random?',
      `<b>Greedy</b> decoding always takes the most probable token. It is repeatable but often dull and repetitive. <b>Sampling</b> draws a token at random, according to the probabilities.`,
    ],
    [
      'Temperature',
      `= pᵢ = e^(zᵢ/T) / Σ e^(zⱼ/T)
> Logits 2 and 0
> T = 1: e² / (e² + 1) = 0.88
> T = 0.5: e⁴ / (e⁴ + 1) = 0.98, sharper
> T = 2: e¹ / (e¹ + 1) = 0.73, flatter
T near 0 becomes greedy. High T makes unlikely words more common. Temperature adds no knowledge.`,
    ],
    [
      'Top-k and top-p',
      `- <b>Top-k</b>: keep the k most probable tokens.
- <b>Top-p</b> (nucleus): keep the smallest set whose probabilities add up to at least p.
Then rescale so that the rest adds up to 1.
> 0.5, 0.3, 0.15, 0.05 with p = 0.8: keep 0.5 and 0.3
> New probabilities: 0.625 and 0.375`,
    ],
    [
      'How good is a language model?',
      `= perplexity = e^(average cross-entropy per token)
A perplexity of 10 means that the model is as unsure as if it had to choose among 10 equally likely tokens. Lower is better. It says nothing about truth.`,
    ],
    [
      'Entropy',
      `= H = −Σ pᵢ·ln pᵢ
<b>Entropy</b> measures uncertainty. A certain outcome has 0, a uniform choice among n has ln n, the maximum. High entropy of answers over many samples is one warning sign for hallucination. For clinical text, use low temperature, sources and human review.`,
    ],
  ],
  problems: [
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
    () =>
      textProblem(
        'The temperature goes towards 0. What happens?',
        'The most probable token is always chosen',
        ['All tokens become equally likely', 'The model learns new facts', 'The model stops'],
        'Dividing by a tiny T makes the largest logit dominate.',
      ),
  ],
  run(c) {
    const W = [
        ['pneumonia', 3.4],
        ['bronchitis', 2.5],
        ['asthma', 2],
        ['influenza', 1.7],
        ['tuberculosis', 1.3],
        ['heart failure', 1],
        ['sunburn', -0.9],
        ['banana', -2.2],
      ],
      Q = [
        {
          t: 'Coding a discharge letter. The answer must be reproducible: the top token needs at least 95%.',
          ok: (p) => p[0] >= 0.95,
          h: 'The model still gambles. Which setting sharpens the distribution?',
        },
        {
          t: 'Brainstorming a differential. At least 5 options, none above 45%, and nonsense (sunburn, banana) at exactly 0%.',
          ok: (p) => p.filter((v) => v > 0).length >= 5 && p[0] <= 0.45 && !p[6] && !p[7],
          h: 'Raise the temperature for variety, then use top-p to cut the nonsense tail.',
        },
        {
          t: 'Writing varied test cases. Exactly 3 options remain, and the least likely of them has at least 22%.',
          ok: (p) => p.filter((v) => v > 0).length === 3 && Math.min(...p.filter((v) => v > 0)) >= 0.22,
          h: 'Flatten the distribution first, then lower top-p until 3 tokens survive.',
        },
      ];
    let k = 0,
      T = 1,
      tp = 1,
      miss = 0,
      lk = 0,
      out = '';
    const pr = () => {
      const e = W.map((w) => Math.exp(w[1] / T)),
        s = e.reduce((a, b) => a + b);
      let u = 0;
      const q = e.map((v) => {
          const p = v / s,
            r = u < tp - 1e-9 ? p : 0;
          u += p;
          return r;
        }),
        z = q.reduce((a, b) => a + b);
      return q.map((v) => v / z);
    };
    const b = c.stage.appendChild(createEl('div')),
      s1 = c.stat('Task'),
      s2 = c.stat('Options left');
    const dr = () => {
      const p = pr();
      b.innerHTML = `<p style="font-weight:700;margin-bottom:10px">${Q[k].t}</p><p style="background:#fff;border-radius:12px;padding:10px 14px">Cough and fever for three days. The most likely diagnosis is <b>___</b></p>${W.map((w, i) => `<div class="hb" style="${p[i] ? '' : 'opacity:.45'}"><span>${w[0]}</span><i style="width:${p[i] * 100}%"></i><span>${p[i] && p[i] < 0.01 ? '<1%' : percent(p[i])}</span></div>`).join('')}<p class="cap">${out || 'Press Sample 10 to let the model speak.'}</p>`;
      s1(k + 1 + '/3');
      s2(p.filter((v) => v > 0).length);
    };
    c.slider(
      'Temperature',
      0.1,
      2.5,
      0.1,
      T,
      (v) => {
        T = v;
        out = '';
        dr();
      },
      (v) => formatNumber(v),
    );
    c.slider(
      'Top-p',
      0.1,
      1,
      0.02,
      tp,
      (v) => {
        tp = v;
        out = '';
        dr();
      },
      (v) => formatNumber(v, 2),
    );
    c.btn(
      'Check',
      () => {
        if (lk) return;
        if (!Q[k].ok(pr())) {
          miss++;
          return c.no(Q[k].h, 'think');
        }
        if (k === 2)
          return c.win(
            miss ? 1 : 2,
            'Same model, three behaviours. Decoding settings are part of your method, so report them in your paper.',
          );
        lk = 1;
        playSound('good');
        c.say('That fits the task. Next one.');
        c.after(1200, () => {
          k++;
          lk = 0;
          out = '';
          dr();
          c.say('New task. Do the old settings still make sense?', 'think');
        });
      },
      1,
    );
    c.btn('Sample 10', () => {
      const p = pr();
      out =
        'Samples: ' +
        Array.from(
          {
            length: 10,
          },
          () => {
            let r = random(),
              i = 0;
            while (i < 7 && (r -= p[i]) > 0) i++;
            while (!p[i] && i) i--;
            return W[i][0];
          },
        ).join(', ') +
        '.';
      playSound('tap');
      dr();
    });
    c.say('The model has finished thinking: it holds 8 scores. Now you decide how to pick the next word.');
    dr();
  },
});
