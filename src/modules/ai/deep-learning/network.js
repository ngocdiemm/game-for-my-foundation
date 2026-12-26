defineLesson({
  id: 'network',
  label: 'Network',
  title: 'Learn a heart',
  icon: '<path d="M8 9l12-2 12 10M8 9l12 18 12-10M8 25 20 7M8 25l12 2"/><circle cx="8" cy="9" r="2"/><circle cx="8" cy="25" r="2"/><circle cx="20" cy="7" r="2"/><circle cx="20" cy="27" r="2"/><circle cx="32" cy="17" r="2"/>',
  goal: '',
  idea: 'Each hidden neuron draws a soft line. The <b>activation function</b> bends it, and the next layer combines the pieces into a shape. Without activations, many layers collapse into one linear map. The <b>universal approximation theorem</b> says one hidden layer can approximate any continuous function if it is wide enough. It does not say that training will find the weights, or that the model generalises. This network really trains in your browser with Adam and backprop.',
  medical:
    'On tables such as lab values, boosted trees often match or beat deep networks. Always include that baseline before you claim that deep learning was needed.',
  formula: 'h = tanh(W₁x + b₁),   p = σ(W₂h + b₂)',
  code: `import torch, torch.nn as nn
net = nn.Sequential(nn.Linear(2, 8), nn.Tanh(), nn.Linear(8, 1))
opt = torch.optim.Adam(net.parameters(), lr=0.05)
for epoch in range(600):
    loss = nn.functional.binary_cross_entropy_with_logits(
        net(X).squeeze(1), y)
    opt.zero_grad(); loss.backward(); opt.step()`,
  reading: [
    'Cybenko (1989), Approximation by superpositions of a sigmoidal function',
    'https://doi.org/10.1007/BF02551274',
  ],
  exercise: 'Train this network with 5 random seeds. Report mean and standard deviation, as a paper should.',
  quiz: {
    question: 'You remove all activation functions and add 10 layers. What can the network draw?',
    options: ['Only one straight boundary', 'A sharper heart', 'Any shape'],
    why: 'A product of matrices is just another matrix. Curves need nonlinearity.',
  },
  sections: [
    [
      'Why one neuron is not enough',
      `One neuron can only draw a straight line. The XOR problem (positive if exactly one of two inputs is on) cannot be separated by any line. Add a layer of neurons and it becomes easy.`,
    ],
    [
      'Layers',
      `= h = ReLU( W₁·x + b₁ )     ŷ = σ( W₂·h + b₂ )
- The <b>hidden layer</b> computes new features h.
- The last layer is a simple linear model on these features.
Each hidden neuron draws one line. Together they can enclose a region, like the heart in this level.`,
    ],
    [
      'Why the activation must bend',
      `Without it, W₂·(W₁·x) = (W₂W₁)·x is just one linear layer. The bend is what makes depth useful.
- <b>ReLU</b>: max(0, z), fast and the usual default
- <b>GELU</b>: a smooth version, common in transformers
- <b>tanh</b> and <b>sigmoid</b>: flat at the ends, so gradients become small`,
    ],
    [
      'Count the parameters',
      `> 2 inputs, 8 hidden neurons, 1 output
> First layer: 2·8 weights + 8 biases = 24
> Second layer: 8·1 + 1 = 9. Total 33`,
    ],
    [
      'What it can represent',
      `The <b>universal approximation theorem</b> says that one hidden layer with enough neurons can approximate any continuous function on a bounded region. It does not say how many neurons you need or that training will find them. Depth often needs far fewer.`,
    ],
    [
      'Training well',
      `- Start with small random weights. If all are equal, all neurons learn the same thing.
- Standardise the inputs.
- Stop when the validation loss stops falling (<b>early stopping</b>).
- <b>Dropout</b> switches off random neurons during training.
- <b>Weight decay</b> keeps weights small.
- First check that your network can overfit 10 examples. If not, you have a bug.`,
    ],
  ],
  problems: [
    () => {
      const i = randInt(2, 20),
        h = randInt(4, 32),
        o = randInt(1, 5);
      return numberProblem(
        `${i} inputs, ${h} hidden neurons, ${o} output${o > 1 ? 's' : ''}, with biases. How many parameters?`,
        i * h + h + h * o + o,
        `${i}·${h} + ${h} = ${i * h + h}, and ${h}·${o} + ${o} = ${h * o + o}. Together ${i * h + h + h * o + o}.`,
        [i * h + h * o, i * h * o, i + h + o],
      );
    },
    () => {
      const z = [randNonZero(-4, 5), randNonZero(-4, 5)],
        v = [randNonZero(-3, 3), randNonZero(-3, 3)],
        b = randInt(-2, 2),
        r = Math.max(0, z[0]) * v[0] + Math.max(0, z[1]) * v[1] + b;
      return numberProblem(
        `Hidden values before ReLU: ${fmt(z[0])} and ${fmt(z[1])}. Output weights ${fmt(v[0])} and ${fmt(v[1])}, bias ${fmt(b)}. What is the output before the sigmoid?`,
        r,
        `ReLU gives ${Math.max(0, z[0])} and ${Math.max(0, z[1])}. Then ${Math.max(0, z[0])}·(${fmt(v[0])}) + ${Math.max(0, z[1])}·(${fmt(v[1])}) + ${fmt(b)} = ${fmt(r)}.`,
        [z[0] * v[0] + z[1] * v[1] + b, r - b],
      );
    },
    () =>
      textProblem(
        'What happens if you remove all activation functions from a 10-layer network?',
        'It becomes one linear layer',
        ['It becomes more powerful', 'It trains 10 times better', 'It can still learn XOR'],
        'A product of matrices is one matrix.',
      ),
    () =>
      textProblem(
        'Training loss falls, but validation loss has been rising for 10 epochs. What should you do?',
        'Stop and keep the weights from the best validation epoch',
        ['Train much longer', 'Double the network size', 'Remove the validation set'],
        'The network has started to memorise. This is early stopping.',
      ),
  ],
  run(c) {
    const IN = (x, y) => {
        const a = x * 1.5,
          b = y * 1.5 + 0.12,
          q = a * a + b * b - 1;
        return q ** 3 - a * a * b ** 3;
      },
      D = [];
    while (D.length < 150) {
      const x = randFloat(-1, 1),
        y = randFloat(-1, 1),
        f = IN(x, y),
        l = f < 0 ? 1 : 0;
      if (Math.abs(f) > 0.02 && D.filter((q) => q.l === l).length < 75)
        D.push({
          x,
          y,
          l,
        });
    }
    let ly = 1,
      ne = 2,
      act = 'tanh',
      lr = 0.05,
      net = null,
      run = 0,
      ep = 0,
      hist = [],
      lim = 600;
    c.goal('Choose a network and train it to 95% accuracy. Using at most 8 hidden neurons earns full stars.');
    const A = {
      tanh: [Math.tanh, (a) => 1 - a * a],
      relu: [(z) => (z > 0 ? z : 0), (a) => (a > 0 ? 1 : 0)],
      lin: [(z) => z, () => 1],
    };
    const mkn = () => {
      const s = [2, ...Array(ly).fill(ne), 1];
      net = {
        s,
        act,
        t: 0,
        W: s.slice(1).map((n, i) =>
          Array.from(
            {
              length: n,
            },
            () =>
              Array.from(
                {
                  length: s[i] + 1,
                },
                (_, j) =>
                  j === s[i]
                    ? gaussian() * 0.3
                    : gaussian() * Math.sqrt((act === 'relu' ? 2 : 1) / s[i]) * (i ? 1 : 1.6),
              ),
          ),
        ),
      };
      net.m = net.W.map((l) => l.map((r) => r.map(() => 0)));
      net.v = net.W.map((l) => l.map((r) => r.map(() => 0)));
      ep = 0;
      hist = [];
    };
    const fw = (x, y) => {
      const o = [[x, y]];
      net.W.forEach((l, i) => {
        const p = o[i],
          last = i === net.W.length - 1;
        o.push(
          l.map((r) => {
            let z = r[p.length];
            for (let j = 0; j < p.length; j++) z += r[j] * p[j];
            return last ? 1 / (1 + Math.exp(-z)) : A[net.act][0](z);
          }),
        );
      });
      return o;
    };
    const step = () => {
      const g = net.W.map((l) => l.map((r) => r.map(() => 0)));
      let L = 0;
      for (const q of D) {
        const o = fw(q.x, q.y),
          a = clamp(o.at(-1)[0], 1e-7, 1 - 1e-7);
        L -= Math.log(q.l ? a : 1 - a);
        let d = [a - q.l];
        for (let i = net.W.length - 1; i >= 0; i--) {
          const p = o[i];
          d.forEach((e, k) => {
            for (let j = 0; j < p.length; j++) g[i][k][j] += e * p[j];
            g[i][k][p.length] += e;
          });
          if (i) d = p.map((v, j) => net.W[i].reduce((s, r, k) => s + r[j] * d[k], 0) * A[net.act][1](v));
        }
      }
      net.t++;
      const c1 = 1 - 0.9 ** net.t,
        c2 = 1 - 0.999 ** net.t;
      net.W.forEach((l, i) =>
        l.forEach((r, k) =>
          r.forEach((_, j) => {
            const e = g[i][k][j] / D.length;
            const m = net.m[i][k],
              v = net.v[i][k];
            m[j] = 0.9 * m[j] + 0.1 * e;
            v[j] = 0.999 * v[j] + 0.001 * e * e;
            r[j] -= (lr * (m[j] / c1)) / (Math.sqrt(v[j] / c2) + 1e-8);
          }),
        ),
      );
      ep++;
      return L / D.length;
    };
    const acc = () => D.filter((q) => (fw(q.x, q.y).at(-1)[0] > 0.5 ? 1 : 0) === q.l).length / D.length,
      p = createPlot(c, 'Feature 1', 'Feature 2', 1);
    c.stage.append(
      createEl(
        'p',
        'cap',
        'Pink hearts: tissue inside the heart region. Blue dots: outside. The background shows what the network predicts.',
      ),
    );
    const s1 = c.stat('Accuracy'),
      s2 = c.stat('Loss'),
      s3 = c.stat('Epochs'),
      cv = createEl('div');
    const dr = () => {
      p.fill((x, y) => fw(x * 2 - 1, y * 2 - 1).at(-1)[0]);
      p.draw(D.map((q) => marker(q.l, plotX((q.x + 1) / 2), plotY((q.y + 1) / 2), 6)).join(''));
      s1(percent(acc()));
      s2(hist.length ? formatNumber(hist.at(-1), 2) : '?');
      s3(ep);
      const s = net.s,
        h = 112,
        ps = s.map((n, i) =>
          Array.from(
            {
              length: n,
            },
            (_, j) => [22 + i * (150 / (s.length - 1)), h / 2 + (j - (n - 1) / 2) * Math.min(26, 96 / n)],
          ),
        );
      cv.innerHTML = `<svg viewBox="0 0 340 ${h}" style="display:block;width:100%">${net.W.map((l, i) => l.map((r, k) => ps[i].map((a, j) => `<path d="M${a}L${ps[i + 1][k]}" stroke="${r[j] < 0 ? COLOR_BLUE : COLOR_PINK}" stroke-width="${clamp(Math.abs(r[j]) * 0.7, 0.3, 5)}" opacity=".7"/>`).join('')).join('')).join('')}${ps
        .flat()
        .map((a) => dot(a[0], a[1], 6, 'var(--butter)', 'var(--ink)', 2))
        .join(
          '',
        )}<path d="M200 6V88H334" fill="none" stroke="var(--pink-mid)" stroke-width="2"/><text x="267" y="106" text-anchor="middle" style="font-size:13px">loss over time</text>${hist.length > 1 ? `<polyline fill="none" stroke="var(--pink)" stroke-width="3" points="${hist.map((v, i) => [202 + (132 * i) / (lim / 10), 86 - 78 * Math.min(1, v / 0.8)]).join(' ')}"/>` : ''}</svg>`;
    };
    const rs = () => {
      c.stop();
      run = 0;
      tb.textContent = 'Train';
      mkn();
      dr();
    };
    c.slider('Hidden layers', 1, 3, 1, ly, (v) => {
      ly = v;
      rs();
    });
    c.slider('Neurons per layer', 1, 8, 1, ne, (v) => {
      ne = v;
      rs();
    });
    c.seg(
      'Activation',
      [
        ['tanh', 'tanh'],
        ['relu', 'ReLU'],
        ['lin', 'None'],
      ],
      act,
      (v) => {
        act = v;
        rs();
      },
    );
    c.seg(
      'Learning rate',
      [
        [0.005, '0.005'],
        [0.05, '0.05'],
        [1, '1'],
      ],
      lr,
      (v) => {
        lr = v;
        rs();
      },
    );
    const tb = c.btn(
      'Train',
      () => {
        if (run) return rs();
        if (ep) mkn();
        run = 1;
        tb.textContent = 'Stop';
        c.say(
          'Training. Each epoch: predict, measure the loss, run backprop, adjust every weight a little.',
          'think',
        );
        c.every(33, () => {
          let l;
          for (let i = 0; i < 10; i++) l = step();
          hist.push(l);
          dr();
          const a = acc();
          if (a >= 0.95) {
            c.stop();
            run = 0;
            tb.textContent = 'Train again';
            const n = ly * ne;
            c.win(
              n <= 8 ? 2 : 1,
              `${percent(a)} accuracy after ${ep} epochs with ${n} hidden neurons.`,
              1400,
            );
          } else if (ep >= lim) {
            c.stop();
            run = 0;
            tb.textContent = 'Train again';
            playSound('bad');
            c.say(
              act === 'lin'
                ? 'It stays a straight line. Without an activation function the boundary cannot bend.'
                : lr >= 1
                  ? 'The loss jumps around because the learning rate is too large.'
                  : lr < 0.01
                    ? 'The loss falls too slowly. The learning rate is too small.'
                    : ly * ne < 5
                      ? 'Too few neurons to draw a heart.'
                      : 'Almost. Some random starts are unlucky. Train again or add neurons.',
              'sad',
            );
          }
        });
      },
      1,
    );
    c.ctl.append(cv);
    c.say(
      'One neuron can only draw a straight line, but this region is heart-shaped. Combine several neurons.',
    );
    rs();
  },
});
