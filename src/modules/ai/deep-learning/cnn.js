defineLesson({
  id: 'cnn',
  label: 'CNN',
  title: 'See an edge',
  icon: '<path d="M7 5h26v24H7ZM7 13h26M7 21h26M15.500 5v24M24.500 5v24"/>',
  goal: 'Build a 3×3 kernel whose map matches the target by 95%, in 2 rounds. At most 28 clicks in total earns full stars.',
  idea: 'A <b>convolutional neural network</b> slides small <b>kernels</b> over the image. At every position it multiplies cell by cell and adds up, giving a <b>feature map</b>. One kernel is used everywhere (<b>weight sharing</b>), so it needs few weights and finds a pattern wherever it is. Training learns the numbers. Deeper layers have a larger <b>receptive field</b> and combine edges into textures and organs.',
  medical:
    'CNNs can also learn shortcuts. A pneumonia model learned to recognise the hospital from the scan and did worse on scans from elsewhere. External validation reveals this.',
  formula: '(I ∗ K)[i, j] = Σₘ Σₙ I[i+m, j+n] · K[m, n]\n3×3 kernel: 9 weights + 1 bias, for any image size',
  code: `import torch, torch.nn.functional as F
K = torch.tensor([[-1., 0., 1.]] * 3)[None, None]
fmap = F.relu(F.conv2d(xray[None, None], K))
print(fmap.shape)    # (1, 1, H - 2, W - 2)`,
  reading: [
    'Zech et al. (2018), Variable generalization performance of a deep learning model to detect pneumonia, PLoS Medicine',
    'https://doi.org/10.1371/journal.pmed.1002683',
  ],
  exercise:
    'Fine-tune a pretrained ResNet on a public chest X-ray set. Test it on scans from a different hospital.',
  quiz: {
    question: 'Why does a 3×3 kernel need the same number of weights for a small and a large image?',
    options: [
      'The same kernel is reused at every position',
      'Large images are always shrunk first',
      'It only looks at the centre',
    ],
    why: 'This is weight sharing: 9 weights and 1 bias per channel pair, regardless of image size.',
  },
  sections: [
    [
      'Images are numbers',
      `A greyscale image is a matrix of brightness values. A colour image has 3 channels: red, green, blue. A CT scan is a stack of slices, so it is a 3D block.
A fully connected layer on a 224 × 224 colour image needs 150,528 weights for a <b>single</b> neuron. That is wasteful, and the pixel layout is lost.`,
    ],
    [
      'Convolution',
      `Slide a small window, the <b>kernel</b>, over the image. At each position multiply matching numbers and add. The result is a <b>feature map</b>.
> Patch rows (0 0 9), (0 0 9), (0 0 9). Kernel rows (−1 0 1), (−1 0 1), (−1 0 1)
> Sum = 9 + 9 + 9 = 27: a strong vertical edge
> On a flat area with all 9s: −27 + 27 = 0, no edge
The same kernel is used everywhere (<b>weight sharing</b>), so a tumour is recognised wherever it lies.`,
    ],
    [
      'Size of the output',
      `= out = ⌊ (n + 2p − k) / s ⌋ + 1
n is the input size, k the kernel, p the padding (zeros around the border), s the stride (step size).
> n = 32, k = 3, p = 1, s = 1: (32 + 2 − 3)/1 + 1 = 32, the size stays
> n = 32, k = 3, p = 1, s = 2: ⌊31/2⌋ + 1 = 16, half the size`,
    ],
    [
      'Number of weights',
      `A layer with C input channels and D kernels of size k × k has D·(C·k·k + 1) parameters.
> 3 channels, 64 kernels of 3 × 3: 64·(27 + 1) = 1,792, for an image of any size`,
    ],
    [
      'Building a CNN',
      `Convolution, normalisation, ReLU, repeat. <b>Pooling</b> or stride 2 shrinks the map. Deeper neurons see a larger <b>receptive field</b>: first edges, then textures, then organs. <b>ResNet</b> adds skip connections so that very deep networks can train.`,
    ],
    [
      'In medical imaging',
      `- <b>Transfer learning</b>: start from weights trained on many other images, then <b>fine-tune</b> on your few scans.
- <b>Augmentation</b>: rotate, shift, change contrast. Think first: a mirrored chest X-ray puts the heart on the wrong side.
- <b>Grad-CAM</b> shows which region influenced the result. It helps to find shortcuts but is no proof of correct reasoning.
- <b>Vision transformers</b> cut the image into patches and use attention instead.`,
    ],
  ],
  problems: [
    () => {
      const n = pick([28, 32, 64, 128]),
        k = pick([3, 5, 7]),
        p = pick([0, 1, 2]),
        s = pick([1, 2]),
        v = Math.floor((n + 2 * p - k) / s) + 1;
      return numberProblem(
        `Input ${n} × ${n}, kernel ${k}, padding ${p}, stride ${s}. What is the output width?`,
        v,
        `⌊(${n} + ${2 * p} − ${k})/${s}⌋ + 1 = ${v}.`,
        [v - 1, n - k, Math.floor(n / s)],
      );
    },
    () => {
      const c = pick([1, 3, 16, 32]),
        d = pick([8, 16, 64]),
        k = pick([3, 5]);
      return numberProblem(
        `${c} input channel${c > 1 ? 's' : ''}, ${d} kernels of ${k} × ${k}, with biases. How many parameters?`,
        d * (c * k * k + 1),
        `${d}·(${c}·${k * k} + 1) = ${d * (c * k * k + 1)}.`,
        [d * c * k * k, d * k * k, c * k * k + 1],
      );
    },
    () => {
      const a = [randInt(0, 5), randInt(0, 5), randInt(0, 5)],
        b = [randInt(0, 5), randInt(0, 5), randInt(0, 5)],
        v = b.reduce((s, x) => s + x, 0) - a.reduce((s, x) => s + x, 0);
      return numberProblem(
        `A patch has the left column (${a}), any middle column and the right column (${b}). The kernel is −1 on the left, 0 in the middle, 1 on the right. What is the output?`,
        v,
        `Right minus left: ${b.reduce((s, x) => s + x, 0)} − ${a.reduce((s, x) => s + x, 0)} = ${fmt(v)}.`,
        [b.reduce((s, x) => s + x, 0) + a.reduce((s, x) => s + x, 0), -v],
      );
    },
    () =>
      textProblem(
        'Why does a CNN need fewer weights than a fully connected network?',
        'The same small kernel is reused at every position',
        ['It ignores most pixels', 'It uses no activation functions', 'Images contain no information'],
        'This is weight sharing with local connections.',
      ),
  ],
  run(c) {
    const S = 10,
      im = [
        '0000000000',
        '0001111000',
        '0001111000',
        '0001111000',
        '0111111110',
        '0111111110',
        '0111111110',
        '0111111110',
        '0000000000',
        '0000000000',
      ]
        .join('')
        .split('')
        .map(Number),
      TK = [
        [-1, 0, 1, -1, 0, 1, -1, 0, 1],
        [-1, -1, -1, 0, 0, 0, 1, 1, 1],
      ],
      nm = [
        'left edges (dark to bright, from left to right)',
        'top edges (dark to bright, from top to bottom)',
      ];
    const conv = (k) =>
        Array.from(
          {
            length: 64,
          },
          (_, i) => {
            const x = i % 8,
              y = i >> 3;
            let s = 0;
            for (let a = 0; a < 9; a++) s += k[a] * im[(y + ((a / 3) | 0)) * S + x + (a % 3)];
            return s;
          },
        ),
      re = (m) => m.map((v) => Math.max(0, v)),
      cos = (a, b) => {
        let d = 0,
          p = 0,
          q = 0;
        a.forEach((v, i) => {
          d += v * b[i];
          p += v * v;
          q += b[i] ** 2;
        });
        return p && q ? d / Math.sqrt(p * q) : 0;
      };
    let r = 0,
      k = Array(9).fill(0),
      sel = 17,
      tap = 0,
      lock = 0;
    const wr = c.stage.appendChild(createEl('div', 'grid'));
    wr.style.cssText = 'grid-template-columns:repeat(2,minmax(0,1fr));gap:14px';
    const mk1 = (t) => {
        const d = createEl('div', 0, `<b>${t}</b>`),
          g = createEl('div', 'grid px');
        d.append(g);
        wr.append(d);
        return g;
      },
      gi = mk1('Tiny X-ray'),
      gt = mk1('Target map'),
      go = mk1('Your feature map'),
      dk = createEl('div', 0, '<b>3×3 kernel</b>');
    wr.append(dk);
    const kg = dk.appendChild(createEl('div', 'ker'));
    kg.style.gridTemplateColumns = 'repeat(3,minmax(0,58px))';
    gi.style.gridTemplateColumns = 'repeat(10,1fr)';
    gt.style.gridTemplateColumns = go.style.gridTemplateColumns = 'repeat(8,1fr)';
    const cap = c.stage.appendChild(createEl('p', 'cap')),
      st = c.stat('Match'),
      s2 = c.stat('Round'),
      s3 = c.stat('Clicks'),
      hx = (v) => mixColor([255, 232, 240], [232, 101, 154], clamp(v / 3, 0, 1));
    const dr = () => {
      const o = conv(k),
        x = sel % 8,
        y = sel >> 3,
        inw = (i) => {
          const a = (i % S) - x,
            b = ((i / S) | 0) - y;
          return a >= 0 && a < 3 && b >= 0 && b < 3;
        };
      gi.innerHTML = im
        .map(
          (v, i) =>
            `<i style="background:${v ? 'var(--pink-mid)' : 'var(--ink)'};${inw(i) ? 'box-shadow:0 0 0 2px var(--butter)' : ''}"></i>`,
        )
        .join('');
      gt.innerHTML = re(conv(TK[r]))
        .map((v) => `<i style="background:${hx(v)}"></i>`)
        .join('');
      go.innerHTML = re(o)
        .map(
          (v, i) =>
            `<button data-i="${i}" tabindex="${i === sel ? 0 : -1}" aria-label="Cell ${i + 1}, value ${v}" style="background:${hx(v)};${i === sel ? 'box-shadow:0 0 0 3px var(--butter)' : ''}"></button>`,
        )
        .join('');
      kg.innerHTML = k
        .map(
          (v, i) =>
            `<button data-i="${i}" style="background:${v > 0 ? 'var(--pink-mid)' : v < 0 ? 'var(--ink)' : '#fff'};color:${v < 0 ? '#fff' : 'var(--ink)'}">${v < 0 ? '−1' : v}</button>`,
        )
        .join('');
      const tm = k
        .map((v, a) => (v && im[(y + ((a / 3) | 0)) * S + x + (a % 3)] ? (v < 0 ? '−1' : '+1') : ''))
        .filter(Boolean);
      cap.innerHTML = `Yellow cell = ${tm.length ? tm.join(' ') + ' = ' : ''}${o[sel] < 0 ? '−' + -o[sel] + ', negative, so ReLU makes it 0' : o[sel]}. Bright image cells are 1, dark cells are 0. Click any cell in your feature map to see its sum.`;
      st(percent(cos(re(o), re(conv(TK[r])))));
      s2(r + 1 + '/2');
      s3(tap);
    };
    go.onclick = (e) => {
      const b = e.target.closest('button');
      if (b) {
        sel = +b.dataset.i;
        dr();
      }
    };
    go.onkeydown = (e) => {
      const d = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -8,
        ArrowDown: 8,
      }[e.key];
      if (d) {
        e.preventDefault();
        sel = clamp(sel + d, 0, 63);
        dr();
        go.children[sel].focus();
      }
    };
    kg.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || lock) return;
      const i = +b.dataset.i;
      k[i] = k[i] === 0 ? 1 : k[i] === 1 ? -1 : 0;
      tap++;
      playSound('tap');
      dr();
      kg.children[i].focus();
      if (cos(re(conv(k)), re(conv(TK[r]))) >= 0.95) {
        if (!r) {
          lock = 1;
          playSound('good');
          c.say('Match. Your kernel sees left edges. Round 2 is next.');
          c.after(1500, () => {
            r = 1;
            k = Array(9).fill(0);
            lock = 0;
            dr();
            c.say('Round 2: now build a kernel that finds ' + nm[1] + '.');
          });
        } else {
          lock = 1;
          c.win(
            tap <= 28 ? 2 : 1,
            `Two kernels in ${tap} clicks. Rotating the kernel switches it from left edges to top edges.`,
            1200,
          );
        }
      }
    };
    c.btn('Hint', () =>
      c.say(
        r
          ? 'Set the top row to −1 and the middle row to 0. What should the bottom row be?'
          : 'You want dark on the left (subtract) and bright on the right (add). So the left column should be −1.',
        'think',
      ),
    );
    c.btn('Clear kernel', () => {
      if (!lock) {
        k = Array(9).fill(0);
        dr();
      }
    });
    c.say(
      'A CNN looks through a 3×3 window. Click the kernel cells to switch between 0, 1 and −1. Round 1: find ' +
        nm[0] +
        '.',
    );
    dr();
  },
});
