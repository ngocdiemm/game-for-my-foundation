defineLesson({
  id: 'backprop',
  label: 'Backprop',
  title: 'Send the error back',
  icon: '<path d="M34 10H8M14 4 8 10l6 6M6 25h26M26 19l6 6-6 6"/>',
  goal: 'Compute the gradients from right to left for 3 examples. At most 1 mistake earns full stars.',
  idea: '<b>Backpropagation</b> is the chain rule applied from the loss back to the inputs. Every node multiplies the gradient that arrives by its own <b>local derivative</b>. One forward and one backward pass give the gradients of all weights, even for billions of them. Watch the <b>ReLU</b>: when its input is negative, the local derivative is 0, and nothing before it learns from that example.',
  medical:
    'The same gradients, taken with respect to the image instead of the weights, give saliency maps that hint at which pixels moved a prediction. They are useful for debugging, but they do not prove what the model "looked at".',
  formula: 'dL/dw = dL/da · da/dz · dz/dw',
  code: `import torch
w = torch.tensor(2., requires_grad=True)
b = torch.tensor(1., requires_grad=True)
a = torch.relu(w * 3. + b)
loss = (a - 5.) ** 2
loss.backward()
print(w.grad, b.grad)    # tensor(12.) tensor(4.)`,
  reading: [
    'Rumelhart, Hinton and Williams (1986), Learning representations by back-propagating errors, Nature',
    'https://doi.org/10.1038/323533a0',
  ],
  exercise:
    'Write a tiny autograd engine: a Value class with +, ×, relu and backward(). About 60 lines of Python are enough.',
  quiz: {
    question: 'Why do residual connections, y = x + f(x), help very deep networks train?',
    options: [
      'The gradient has a direct path with local derivative 1',
      'They remove the need for a loss',
      'They halve the number of weights',
    ],
    why: "The derivative of x + f(x) is 1 + f'(x). The 1 keeps the signal alive through many layers.",
  },
  sections: [
    [
      'The question',
      `A network has millions of weights. For each one we need ∂L/∂w: how does the loss change if I change only this weight? <b>Backpropagation</b> computes all of them in one sweep, at about the cost of one or two forward passes.`,
    ],
    [
      'Computation graph',
      `Break the calculation into tiny steps and draw them as a graph: multiply, add, activate. Each step has an easy <b>local derivative</b>.
- add: a + b passes the gradient on unchanged
- multiply: for a·b, the gradient to a is multiplied by b, and to b by a
- square: u² multiplies by 2u
- ReLU: passes the gradient if the input is positive, otherwise 0`,
    ],
    [
      'Forward, then backward',
      `> f = (x·w + b − y)² with x = 2, w = 3, b = 1, y = 5
> Forward: x·w = 6, + b = 7, − y = 2, squared = 4
> Backward: start with 1. Square: 2·2 = 4. Subtract and add: still 4
> ∂f/∂b = 4. Multiply: ∂f/∂w = 4·x = 8 and ∂f/∂x = 4·w = 12`,
    ],
    [
      'When paths join',
      `If a value is used in two places, <b>add</b> the gradients that come back. This is the chain rule for several paths. It also explains why frameworks add gradients up, and why you must call <code>optimizer.zero_grad()</code> before each step.`,
    ],
    [
      'In matrix form',
      `For a layer z = W·x + b, h = act(z), with the incoming gradient g = ∂L/∂h:
= δ = g ⊙ act′(z)     ∂L/∂W = δ·xᵀ     ∂L/∂b = δ     ∂L/∂x = Wᵀ·δ
Check the shapes: ∂L/∂W always has the shape of W.`,
    ],
    [
      'Vanishing and exploding',
      `Many layers multiply many factors. Factors below 1 make the gradient <b>vanish</b>, factors above 1 make it <b>explode</b>. Remedies:
- ReLU-like activations and careful initial weights
- <b>Residual connections</b>: h = x + f(x), so the gradient has a direct road back
- <b>Normalisation</b> layers and gradient clipping
Test your own gradients with (L(w + ε) − L(w − ε)) / 2ε.`,
    ],
  ],
  problems: [
    () => {
      const x = randNonZero(-3, 4),
        w = randNonZero(-3, 4),
        b = randInt(-3, 3),
        y = randInt(-4, 6),
        e = x * w + b - y;
      return numberProblem(
        `f = (x·w + b − y)² with x = ${fmt(x)}, w = ${fmt(w)}, b = ${fmt(b)}, y = ${fmt(y)}. What is ∂f/∂w?`,
        2 * e * x,
        `The bracket is ${fmt(e)}. 2·(${fmt(e)}) = ${fmt(2 * e)}. Times x: ${fmt(2 * e * x)}.`,
        [2 * e, e * x, 2 * e * w],
      );
    },
    () => {
      const a = randNonZero(-5, 5),
        b = randNonZero(-5, 5),
        g = randNonZero(-4, 4);
      return numberProblem(
        `u = a·b with a = ${fmt(a)}, b = ${fmt(b)}. The gradient ∂L/∂u is ${fmt(g)}. What is ∂L/∂a?`,
        g * b,
        `Multiplication hands over the other factor: ${fmt(g)}·(${fmt(b)}) = ${fmt(g * b)}.`,
        [g * a, g, a * b],
      );
    },
    () => {
      const z = randNonZero(-4, 4),
        g = randNonZero(-5, 5);
      return numberProblem(
        `h = ReLU(z), z = ${fmt(z)}, ∂L/∂h = ${fmt(g)}. What is ∂L/∂z?`,
        z > 0 ? g : 0,
        z > 0
          ? 'z is positive, so the gradient passes unchanged.'
          : 'z is negative, so ReLU is flat here and nothing passes.',
        [z > 0 ? 0 : g, g * z],
      );
    },
    () => {
      const p = pick([0.5, 0.25, 0.9]),
        n = pick([5, 10]);
      return numberProblem(
        `Each layer multiplies the gradient by ${p}. What is left after ${n} layers?`,
        p ** n,
        `${p}<sup>${n}</sup> = ${fmt(p ** n, 6)}. ${p < 0.9 ? 'This is the vanishing gradient problem.' : 'Even 0.9 costs a lot over many layers.'}`,
        [p * n, p / n, 1 - p ** n],
        6,
      );
    },
  ],
  run(c) {
    let r = 0,
      s,
      miss = 0,
      q,
      lk = 0;
    const mk = () => {
      for (;;) {
        const x = randInt(2, 4),
          w = randInt(1, 3) * (r === 2 ? -1 : 1),
          b = randInt(-2, 2),
          z = w * x + b,
          a = Math.max(0, z),
          y = randInt(1, 9);
        if (b && (r === 2 ? z < 0 : z > 0) && a !== y && Math.abs(a - y) <= 5)
          return {
            x,
            w,
            b,
            z,
            a,
            y,
            L: (a - y) ** 2,
          };
      }
    };
    const box = c.stage.appendChild(createEl('div')),
      s1 = c.stat('Example'),
      s2 = c.stat('Mistakes'),
      f = (v) => String(v).replace('-', '−');
    const an = () => {
      const da = 2 * (q.a - q.y),
        dz = q.z > 0 ? da : 0;
      return [
        ['dL/da', 'Loss L = (a − y)². What is dL/da?', da, [-da, q.a - q.y, q.L, da + 2]],
        ['dL/dz', 'a = ReLU(z). What is dL/dz?', dz, [q.z > 0 ? 0 : da, dz + q.z, -da, 1, 2]],
        [
          'dL/dw',
          'z = w·x + b. What is dL/dw?',
          dz * q.x,
          [dz * q.w, dz + q.x, da * q.x, -da * q.x, q.x, q.w],
        ],
        ['dL/db', 'z = w·x + b. What is dL/db?', dz, [dz * q.b, 0, da, 1, -da, q.b]],
      ];
    };
    const dr = () => {
      const A = an(),
        G = (i) =>
          s > i
            ? `<text x="${[0, 300, 182, 60, 60][i + 1]}" y="${[0, 196, 196, 84, 268][i + 1]}" text-anchor="middle" style="fill:var(--blue);font-size:15px">${A[i][0]} = ${f(A[i][2])}</text>`
            : '',
        nd = (x, y, t, v, o) =>
          `<circle cx="${x}" cy="${y}" r="27" fill="${o ? 'var(--butter)' : 'var(--pink-pale)'}" stroke="var(--pink)" stroke-width="2.5"/><text x="${x}" y="${y - 2}" text-anchor="middle">${t}</text><text x="${x}" y="${y + 15}" text-anchor="middle" style="font-size:15px;fill:var(--ink-soft)">${f(v)}</text>`;
      box.innerHTML = `<svg viewBox="0 0 400 300"><g stroke="var(--ink)" stroke-width="3" fill="none"><path d="M60 40 150 130M60 145H150M60 230 150 158M208 145h38M302 145h38M275 230v-55"/></g>${nd(60, 40, 'w', q.w, s === 2)}${nd(60, 145, 'x', q.x)}${nd(60, 230, 'b', q.b, s === 3)}${nd(181, 145, 'z', q.z, s === 1)}${nd(275, 145, 'a', q.a, s === 0)}${nd(368, 145, 'L', q.L)}${nd(275, 245, 'y', q.y)}<text x="181" y="108" text-anchor="middle">w·x + b</text><text x="275" y="108" text-anchor="middle">ReLU(z)</text><text x="352" y="108" text-anchor="middle">(a − y)²</text>${G(0)}${G(1)}${G(2)}${G(3)}</svg><p class="cap">Numbers in the circles come from the forward pass. Blue numbers are gradients you have computed.</p>`;
      s1(r + 1 + '/3');
      s2(miss);
      if (s < 4) {
        const [, t, v, w] = A[s];
        const o = [...new Set(w.filter((d) => d !== v).map((d) => d + 0))].slice(0, 3);
        while (o.length < 3) {
          const d = v + o.length * 3 + 3;
          if (!o.includes(d)) o.push(d);
        }
        c.ask(
          t,
          shuffle([v + 0, ...o]).map((d) => [d, f(d)]),
          (d) => {
            if (lk) return;
            if (d !== v) {
              miss++;
              s2(miss);
              return c.no(
                [
                  'Differentiate the square: 2 times (a − y).',
                  'ReLU passes the gradient when z is positive and blocks it when z is negative.',
                  'Multiply dL/dz by the local derivative of w·x, which is x.',
                  'The local derivative of + b is 1.',
                ][s],
                'think',
              );
            }
            s++;
            playSound('good');
            dr();
            if (s === 4) {
              lk = 1;
              if (r === 2)
                return c.win(
                  miss <= 1 ? 2 : 1,
                  'All 12 gradients done. In the last example the ReLU was off, so w and b did not learn.',
                  1300,
                );
              c.say('That is one full backward pass. Next example.');
              c.after(1500, () => {
                r++;
                s = 0;
                q = mk();
                lk = 0;
                dr();
                c.say(r === 2 ? 'Look at the sign of z this time.' : 'New numbers, same rules.', 'think');
              });
            }
          },
        );
      }
    };
    q = mk();
    s = 0;
    c.say(
      'The forward pass is done. Now tell every weight how much it contributed to the error, starting at the loss.',
    );
    dr();
  },
});
