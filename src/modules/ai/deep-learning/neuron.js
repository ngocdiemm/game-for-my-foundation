defineLesson({
  id: 'neuron',
  label: 'Neuron',
  title: 'One neuron decides',
  icon: '<path d="M4 8l12 7M4 26l12-7M28 17h8"/><circle cx="22" cy="17" r="6"/>',
  goal: 'Tune the weights until all 16 patients are classified correctly. A loss of 0.20 or lower earns full stars.',
  idea: 'A <b>neuron</b> multiplies each input by a <b>weight</b>, adds a <b>bias</b> and passes the sum z through an <b>activation function</b>. With a sigmoid, the output is a probability, and the whole unit is <b>logistic regression</b>. The sign of a weight says whether the input raises or lowers the risk. <b>Cross-entropy</b> loss punishes confident mistakes most. One neuron can only draw one straight boundary.',
  medical:
    'Many clinical risk scores are logistic regressions. A weight w means that one more unit of the input multiplies the odds by eʷ, which is the odds ratio doctors know.',
  formula: 'p = σ(w₁x₁ + w₂x₂ + b),   σ(z) = 1 / (1 + e⁻ᶻ)\nloss = −[ y·log p + (1 − y)·log(1 − p) ]',
  code: `import torch
model = torch.nn.Linear(2, 1)
loss_fn = torch.nn.BCEWithLogitsLoss()   # sigmoid + cross-entropy
loss = loss_fn(model(x).squeeze(1), y.float())
odds_ratio = model.weight.exp()`,
  reading: ['Rosenblatt (1958), The perceptron, Psychological Review', 'https://doi.org/10.1037/h0042519'],
  exercise:
    'Derive dL/dz for sigmoid with cross-entropy. The result is very simple. Why is that useful for training?',
  quiz: {
    question: 'A logistic risk model has weight 0.7 for "smoker" (0 or 1). What does that mean?',
    options: [
      'The odds are about 2 times higher for smokers, other inputs equal',
      'The risk is 70% for smokers',
      'Smoking causes 70% of the cases',
    ],
    why: 'e^0.7 ≈ 2.0. It is an odds ratio, not a probability, and by itself it does not prove causation.',
  },
  sections: [
    [
      'The smallest network',
      `An artificial <b>neuron</b> does two things.
= z = w₁x₁ + w₂x₂ + ... + b     (a dot product plus a bias)
= output = activation(z)
The weights say how important each input is. The bias shifts the point at which the neuron starts to fire.`,
    ],
    [
      'Logistic regression',
      `Use the sigmoid as activation and you get a probability. This is <b>logistic regression</b>, a neuron with a statistical name.
= p = σ(w · x + b) = 1 / (1 + e⁻ᶻ)
> w = (1, −2), b = 0.5, x = (2, 1)
> z = 2 − 2 + 0.5 = 0.5, p = σ(0.5) ≈ 0.62`,
    ],
    [
      'The decision border',
      `p = 0.5 exactly when w · x + b = 0. In two dimensions this is a straight line. Multiplying all weights by 10 leaves the line in place but makes the model more confident.`,
    ],
    [
      'Cross-entropy loss',
      `= L = −[ y·ln p + (1 − y)·ln(1 − p) ]
> y = 1, p = 0.9: L = −ln 0.9 ≈ 0.105
> y = 1, p = 0.1: L = −ln 0.1 ≈ 2.303
Being confidently wrong is very expensive. The formula comes from maximum likelihood (see the statistics tier).`,
    ],
    [
      'A beautiful gradient',
      `Apply the chain rule, and almost everything cancels:
= ∂L/∂z = p − y     ∂L/∂wⱼ = (p − y)·xⱼ     ∂L/∂b = p − y
> p = 0.62, y = 1, x = (2, 1): the gradient is (−0.76, −0.38), so both weights grow`,
    ],
    [
      'Reading the weights',
      `e^w is an <b>odds ratio</b>. If w = 0.7 for smoking, smokers have e^0.7 ≈ 2 times the odds, with all other features fixed. That is why clinical papers like logistic regression. It says nothing about cause.
For more than two classes, use <b>softmax</b>: pᵢ = e^(zᵢ) / Σ e^(zⱼ).`,
    ],
  ],
  problems: [
    () => {
      const w = [randNonZero(-3, 3), randNonZero(-3, 3)],
        b = randInt(-2, 2),
        x = [randInt(-2, 3), randInt(-2, 3)],
        z = w[0] * x[0] + w[1] * x[1] + b;
      return numberProblem(
        `w = (${w.map((v) => fmt(v)).join(', ')}), b = ${fmt(b)}, x = (${x.map((v) => fmt(v)).join(', ')}). What is z?`,
        z,
        `${fmt(w[0])}·(${fmt(x[0])}) + ${fmt(w[1])}·(${fmt(x[1])}) + ${fmt(b)} = ${fmt(z)}.`,
        [z - b, z - 2 * b],
      );
    },
    () => {
      const z = pick([-3, -2, -1, 0, 1, 2, 3]);
      return numberProblem(
        `z = ${fmt(z)}. What is σ(z)?`,
        sigmoid(z),
        `1/(1 + e<sup>${fmt(-z)}</sup>) = ${sigmoidText(z)}. ${z ? `It is ${z > 0 ? 'above' : 'below'} 0.5 because z is ${z > 0 ? 'positive' : 'negative'}.` : 'z = 0 is exactly the border.'}`,
        [1 - sigmoid(z), Math.exp(z), 0.5 + z / 10],
        3,
      );
    },
    () => {
      const p = pick([0.2, 0.6, 0.7, 0.9]),
        y = randInt(0, 1),
        x = randInt(1, 4);
      return numberProblem(
        `p = ${p}, true label y = ${y}, input x = ${x}. What is ∂L/∂w for cross-entropy?`,
        (p - y) * x,
        `(p − y)·x = (${p} − ${y})·${x} = ${fmt((p - y) * x)}.`,
        [p - y, (y - p) * x, p * x],
      );
    },
    () => {
      const p = pick([0.5, 0.9, 0.1, 0.8]);
      return numberProblem(
        `The true label is 1, and the model says p = ${p}. What is the cross-entropy loss?`,
        -Math.log(p),
        `−ln ${p} = ${fmt(-Math.log(p))}.`,
        [1 - p, -Math.log(1 - p) === -Math.log(p) ? 1 : -Math.log(1 - p), p],
      );
    },
  ],
  run(c) {
    let D, an;
    do {
      an = randFloat(0, 6.28);
    } while (Math.min(Math.abs(Math.cos(an)), Math.abs(Math.sin(an))) < 0.35);
    const u = Math.cos(an),
      v = Math.sin(an),
      o = randFloat(-0.25, 0.25);
    D = [];
    while (D.length < 16) {
      const x = randFloat(-0.95, 0.95),
        y = randFloat(-0.95, 0.95),
        z = u * x + v * y + o,
        l = z > 0 ? 1 : 0;
      if (
        Math.abs(z) > 0.2 &&
        D.filter((q) => q.l === l).length < 8 &&
        D.every((q) => (q.x - x) ** 2 + (q.y - y) ** 2 > 0.03)
      )
        D.push({
          x,
          y,
          l,
        });
    }
    let w = [1, 1],
      b = 0;
    const N = (v) => (v + 1) / 2,
      z = (x, y) => w[0] * x + w[1] * y + b,
      sg = (t) => 1 / (1 + Math.exp(-t)),
      p = createPlot(c, 'Biomarker A (low to high)', 'Biomarker B (low to high)', 1);
    c.stage.append(
      createEl(
        'p',
        'cap',
        'Pink heart: high-risk patient. Blue dot: low-risk patient. A thick dark border marks a wrong prediction.',
      ),
    );
    const s1 = c.stat('Correct'),
      s2 = c.stat('Loss');
    const dg = createEl('div');
    c.ctl.append(dg);
    const cr = () => D.filter((q) => (z(q.x, q.y) > 0 ? 1 : 0) === q.l).length,
      ls = () =>
        -D.reduce((s, q) => {
          const a = clamp(sg(z(q.x, q.y)), 1e-6, 1 - 1e-6);
          return s + Math.log(q.l ? a : 1 - a);
        }, 0) / 16;
    const dr = () => {
      p.fill((x, y) => sg(z(x * 2 - 1, y * 2 - 1)));
      p.draw(
        D.map((q) => {
          const e = (z(q.x, q.y) > 0 ? 1 : 0) !== q.l;
          return marker(q.l, plotX(N(q.x)), plotY(N(q.y)), e ? 10 : 8, e ? '#1d0613' : '#fff', e ? 3.5 : 1.5);
        }).join(''),
      );
      s1(cr() + '/16');
      s2(formatNumber(ls(), 2));
      const ln = (k, x1, y1, x2, y2) =>
        `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${k < 0 ? COLOR_BLUE : COLOR_PINK}" stroke-width="${1 + Math.abs(k) * 0.9}"/>`;
      dg.innerHTML = `<svg viewBox="0 0 340 104" style="display:block;width:100%">${ln(w[0], 78, 20, 190, 52)}${ln(w[1], 78, 52, 190, 52)}${ln(b, 78, 86, 190, 52)}<path d="M214 52H262" stroke="var(--ink)" stroke-width="3"/><circle cx="196" cy="52" r="24" fill="var(--butter)" stroke="var(--ink)" stroke-width="2"/><text x="196" y="57" text-anchor="middle">Σ, σ</text><text x="4" y="25">marker A</text><text x="4" y="57">marker B</text><text x="4" y="91">bias</text><text x="268" y="48">P(high</text><text x="268" y="66">risk)</text></svg>`;
    };
    [
      ['Weight for A', 0],
      ['Weight for B', 1],
    ].forEach(([t, i]) =>
      c.slider(
        t,
        -10,
        10,
        0.5,
        w[i],
        (v) => {
          w[i] = v;
          dr();
        },
        (v) => formatNumber(v),
      ),
    );
    c.slider(
      'Bias',
      -10,
      10,
      0.5,
      b,
      (v) => {
        b = v;
        dr();
      },
      (v) => formatNumber(v),
    );
    c.btn(
      'Check the neuron',
      () => {
        const k = cr();
        if (k === 16)
          c.win(
            ls() <= 0.2 ? 2 : 1,
            `All 16 patients correct with a loss of ${formatNumber(ls(), 2)}. A lower loss means correct and confident.`,
          );
        else {
          playSound('bad');
          c.say(
            `${16 - k} patients are still wrong. The pink side must cover the hearts: change the weights to rotate the boundary, and the bias to shift it.`,
            'think',
          );
        }
      },
      1,
    );
    c.say(
      'This is one artificial neuron. Pink lines are positive weights, blue lines are negative, and thicker means stronger.',
    );
    dr();
  },
});
