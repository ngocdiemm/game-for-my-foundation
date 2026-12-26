defineLesson({
  id: 'attention',
  label: 'Attention',
  title: 'Where to look',
  icon: '<path d="M6 27h4M18 27h4M30 27h4M32 22C30 4 10 4 8 22M32 22c-1-9-10-9-12 0"/>',
  goal: 'Spend up to 6 attention points per sentence so the right answer reaches 90%. All 4 correct at the first check earns full stars.',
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
    ],
    [
      'The idea of attention',
      `Each token looks at all the others and mixes in information from the relevant ones. Each token makes three vectors by multiplying its embedding with three learned matrices:
- <b>Query</b> q: what am I looking for?
- <b>Key</b> k: what do I offer?
- <b>Value</b> v: what do I pass on?`,
    ],
    [
      'Compute it',
      `= Attention(Q, K, V) = softmax( Q·Kᵀ / √d ) · V
> One query, two keys. Scores q·k = 2 and 0, d = 4, so √d = 2
> Scaled: 1 and 0
> Softmax: e¹/(e¹ + e⁰) = 0.73 and 0.27
> Output = 0.73·v₁ + 0.27·v₂
Dividing by √d keeps the scores small. Large scores would make the softmax almost 0 or 1 and kill its gradient.`,
    ],
    [
      'The whole transformer block',
      `- <b>Multi-head</b> attention: several attentions in parallel, each for another kind of relation
- a small feed-forward network for each token
- <b>residual connections</b> and <b>layer normalisation</b> around both
- <b>position information</b>, because attention alone ignores word order`,
    ],
    [
      'Encoders and decoders',
      `- <b>BERT-like</b> encoders see the whole text and are good for classification and search.
- <b>GPT-like</b> decoders use a <b>causal mask</b>: a token sees only earlier tokens. They learn to predict the next token.
Every token compares itself with every other, so cost and memory grow with n².`,
    ],
    [
      'Large language models in medicine',
      `Pretraining on huge text, then fine-tuning on instructions and human feedback. They can sound certain and be wrong (<b>hallucination</b>). <b>RAG</b> (retrieval-augmented generation) first searches trusted documents and gives them to the model. You still need evaluation by clinicians, privacy protection and a person who is responsible. Attention weights are a hint, not a full explanation.`,
    ],
  ],
  problems: [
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
      const k = pick([2, 3, 4]);
      return numberProblem(
        `The text becomes ${k} times longer. How many times larger is the attention matrix?`,
        k * k,
        `n tokens need n² entries, so ${k}² = ${k * k}.`,
        [k, 2 * k + 1, k ** 3],
      );
    },
    () =>
      textProblem(
        'What does the causal mask do in a GPT-like model?',
        'It hides future tokens',
        ['It hides rare tokens', 'It removes stop words', 'It speeds up the embedding'],
        'The model is trained to predict the next token, so it must not see it.',
      ),
  ],
  run(c) {
    const Q = [
      {
        w: ['The', 'doctor', 'stopped', 'the', 'drug', 'because', 'it', 'caused', 'nausea'],
        q: 6,
        ask: 'What does "it" mean?',
        o: ['doctor', 'drug'],
        v: {
          1: [3, 0],
          4: [0, 3],
        },
        a: 1,
        tip: 'What can cause nausea here?',
      },
      {
        w: ['The', 'scanner', 'missed', 'the', 'tumour', 'because', 'it', 'was', 'tiny'],
        q: 6,
        ask: 'What does "it" mean?',
        o: ['scanner', 'tumour'],
        v: {
          1: [3, 0],
          4: [0, 3],
        },
        a: 1,
        tip: 'What was tiny?',
      },
      {
        w: ['The', 'scanner', 'missed', 'the', 'tumour', 'because', 'it', 'was', 'broken'],
        q: 6,
        ask: 'What does "it" mean?',
        o: ['scanner', 'tumour'],
        v: {
          1: [3, 0],
          4: [0, 3],
        },
        a: 0,
        tip: 'Only the last word changed. What can be broken?',
      },
      {
        w: ['No', 'sign', 'of', 'pneumonia', 'was', 'seen', 'Label:'],
        q: 6,
        ask: 'Which label is right?',
        o: ['Pneumonia absent', 'Pneumonia present', 'Fracture absent'],
        v: {
          0: [3.4, -1.4, 3.4],
          3: [3.4, 3.4, -1.4],
        },
        a: 0,
        tip: 'One word names the disease and another denies it. The label needs both.',
      },
    ];
    let r = 0,
      s,
      miss = 0,
      lock = 0;
    const bx = c.stage.appendChild(createEl('div')),
      st = c.stat('Points left'),
      s2 = c.stat('Sentence'),
      sf = (a) => {
        const e = a.map(Math.exp),
          t = e.reduce((x, y) => x + y);
        return e.map((v) => v / t);
      };
    const calc = () => {
      const q = Q[r],
        ix = q.w.map((_, i) => i).filter((i) => i !== q.q),
        a = sf(ix.map((i) => s[i])),
        at = [];
      ix.forEach((i, j) => (at[i] = a[j]));
      const o = q.o.map((_, j) => ix.reduce((t, i) => t + at[i] * ((q.v[i] || [])[j] || 0), 0));
      return {
        at,
        p: sf(o.map((v) => v * 1.6)),
      };
    };
    const dr = () => {
      const q = Q[r],
        { at, p } = calc();
      bx.innerHTML = `<div class="words">${q.w.map((w, i) => (i === q.q ? `<div><span class="t q">${w}</span></div>` : `<div><button class="t" data-i="${i}" data-d="1" style="background:${mixColor([255, 255, 255], [255, 158, 194], at[i])}" aria-label="${w}, add a point">${w}</button><span>${percent(at[i])}</span><button class="m" data-i="${i}" data-d="-1" ${s[i] ? '' : 'style="visibility:hidden"'} aria-label="${w}, remove a point">−</button></div>`)).join('')}</div><h3 style="margin:18px 0 4px;font-size:21px">${q.ask}</h3>${q.o.map((o, j) => `<div class="hb"><span>${o}</span><i style="width:${p[j] * 100}%"></i><span>${percent(p[j])}</span></div>`).join('')}<p class="cap">Click a word to add a point, click − to remove one. The percentages are the softmax of your points.</p>`;
      st(6 - s.reduce((a, b) => a + b, 0));
      s2(r + 1 + '/4');
    };
    const nw = () => {
      s = Q[r].w.map(() => 0);
      lock = 0;
      dr();
    };
    bx.onclick = (e) => {
      const b = e.target.closest('[data-d]');
      if (!b || lock) return;
      const i = +b.dataset.i,
        d = +b.dataset.d;
      if (d > 0 && s.reduce((a, b) => a + b, 0) >= 6)
        return c.say('No points left. Take one from another word first.', 'think');
      s[i] = Math.max(0, s[i] + d);
      playSound('tap');
      dr();
      bx.querySelector(`[data-i="${i}"][data-d="1"]`)?.focus();
    };
    c.btn(
      'Check',
      () => {
        if (lock) return;
        const q = Q[r],
          p = calc().p[q.a];
        if (p >= 0.9) {
          lock = 1;
          if (r < 3) {
            playSound('good');
            c.say('Right: "' + q.o[q.a] + '" with ' + percent(p) + ' probability.');
            c.after(1500, () => {
              r++;
              nw();
              c.say(Q[r].tip);
            });
          } else
            c.win(
              miss ? 1 : 2,
              'You resolved the pronouns and caught the negation by attending to the right words.',
            );
        } else {
          miss++;
          playSound('bad');
          c.say('The right answer has only ' + percent(p) + ', and it needs 90%. ' + q.tip, 'sad');
        }
      },
      1,
    );
    nw();
    c.say(
      'You are one attention head. Put points on the words that matter until the right answer reaches 90%. ' +
        Q[0].tip,
    );
  },
});
