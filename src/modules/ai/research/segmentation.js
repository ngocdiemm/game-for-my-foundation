defineLesson({
  id: 'segmentation',
  label: 'Segment',
  title: 'Outline the lesion',
  icon: '<path d="M12 8c8-6 20 0 20 10S20 32 12 27 4 14 12 8Z" stroke-dasharray="4 4"/><path d="M15 14c4-3 10 0 10 5s-6 6-10 4-4-7 0-9Z"/>',
  goal: 'Paint the lesion so that the Dice score reaches 0.85. Reaching 0.92 within 3 checks earns full stars.',
  idea: '<b>Segmentation</b> labels every pixel. Pixel accuracy misleads because most pixels are background, so an empty mask can still score above 80%. <b>Dice</b> and <b>IoU</b> only count the overlap with the lesion. A <b>U-Net</b> shrinks the image to understand context, then expands it again, with <b>skip connections</b> that bring back fine detail. Dice hides boundary errors and small lesions, so add a distance metric and count missed lesions.',
  medical:
    'Radiotherapy planning needs outlines of tumours and healthy organs. Experts disagree with each other too, so compare your model with the agreement between two experts.',
  formula: 'Dice = 2|A ∩ B| / (|A| + |B|)     IoU = |A ∩ B| / |A ∪ B|\nDice = 2·IoU / (1 + IoU)',
  code: `def dice(pred, truth, eps=1e-6):
    inter = (pred * truth).sum()
    return (2 * inter + eps) / (pred.sum() + truth.sum() + eps)

loss = 1 - dice(torch.sigmoid(logits), mask)   # soft Dice loss`,
  reading: ['Ronneberger, Fischer and Brox (2015), U-Net', 'https://arxiv.org/abs/1505.04597'],
  exercise:
    'Read nnU-Net (Isensee et al., 2021) at <a href="https://doi.org/10.1038/s41592-020-01008-z">doi.org/10.1038/s41592-020-01008-z</a>. Why does a well-configured baseline beat many new architectures?',
  quiz: {
    question: 'A model reports 99% pixel accuracy on small brain lesions. What should you ask for?',
    options: [
      'Dice per patient and the number of missed lesions',
      'More decimal places',
      'The training time',
    ],
    why: 'If lesions cover 1% of the pixels, predicting "nothing" already gives 99%.',
  },
  sections: [
    [
      'Classify every pixel',
      `- <b>Classification</b>: is there a tumour?
- <b>Detection</b>: where is it? Draw a box.
- <b>Segmentation</b>: which pixels belong to it? Draw a <b>mask</b>.
Radiotherapy, volume measurement and surgery planning need masks.`,
    ],
    [
      'Dice and IoU',
      `A is your mask, B is the expert's mask.
= Dice = 2·|A ∩ B| / ( |A| + |B| )     IoU = |A ∩ B| / |A ∪ B|
> Your mask 50 pixels, expert 40, overlap 36
> Dice = 72/90 = 0.80. Union = 50 + 40 − 36 = 54, IoU = 36/54 = 0.67
They always rank two masks of one image in the same order: Dice = 2·IoU / (1 + IoU). Dice is the same as F1 on pixels.`,
    ],
    [
      'Why not accuracy?',
      `A lesion covers 1% of the pixels. An empty mask has 99% accuracy and a Dice of 0. Overlap metrics ignore the easy background.`,
    ],
    [
      'Small objects and borders',
      `For a lesion of 10 pixels, 3 wrong pixels hurt a lot. For an organ of 100,000 pixels they do not matter. So report a border measure too, such as the <b>Hausdorff distance</b> (the worst border error, often at the 95th percentile). Look at lesions that were missed completely, not only at the average Dice.`,
    ],
    [
      'U-Net',
      `The most important architecture in this field.
- The left side shrinks the image and learns <b>what</b> is there.
- The right side enlarges it again and learns <b>where</b> it is.
- <b>Skip connections</b> copy fine detail from left to right.
<b>nnU-Net</b> chooses its settings from the dataset automatically and is a very strong baseline. Compare your new method with it.`,
    ],
    [
      'Losses and labels',
      `A common loss is cross-entropy plus (1 − soft Dice), where soft Dice uses probabilities instead of 0 and 1. Experts disagree too. If two radiologists reach a Dice of 0.85 with each other, a model with 0.85 is already at that level. Report this <b>inter-rater</b> agreement.`,
    ],
  ],
  problems: [
    () => {
      const a = randInt(3, 9) * 10,
        b = randInt(3, 9) * 10,
        o = randInt(1, Math.min(a, b) / 10) * 10 - 5;
      return numberProblem(
        `Your mask has ${a} pixels, the expert's ${b}, the overlap ${o}. What is the Dice score?`,
        (2 * o) / (a + b),
        `2·${o}/(${a} + ${b}) = ${fmt((2 * o) / (a + b))}.`,
        [o / (a + b - o), o / (a + b), o / a],
      );
    },
    () => {
      const a = randInt(3, 9) * 10,
        b = randInt(3, 9) * 10,
        o = randInt(1, Math.min(a, b) / 10) * 10 - 5;
      return numberProblem(
        `Your mask has ${a} pixels, the expert's ${b}, the overlap ${o}. What is the IoU?`,
        o / (a + b - o),
        `Union = ${a} + ${b} − ${o} = ${a + b - o}. ${o}/${a + b - o} = ${fmt(o / (a + b - o))}.`,
        [(2 * o) / (a + b), o / (a + b), o / b],
      );
    },
    () => {
      const i = pick([0.25, 0.5, 0.6, 0.8]);
      return numberProblem(
        `IoU = ${i}. What is the Dice score?`,
        (2 * i) / (1 + i),
        `2·${i}/(1 + ${i}) = ${fmt((2 * i) / (1 + i))}.`,
        [i / 2, i / (2 - i), i],
      );
    },
    () =>
      textProblem(
        'A lesion covers 1% of the image, and the model marks nothing. What are pixel accuracy and Dice?',
        '99% and 0',
        ['99% and 0.99', '1% and 0', '50% and 0.5'],
        'Accuracy rewards the background. Dice looks at the overlap only.',
      ),
  ],
  run(c) {
    const S = 12,
      a = randFloat(2.1, 2.9),
      b = randFloat(2, 2.7),
      cx = randFloat(4, 7),
      cy = randFloat(4, 7),
      th = randFloat(0, 3),
      ph = randFloat(0, 6),
      tr = Array.from(
        {
          length: 144,
        },
        (_, i) => {
          const x = (i % S) - cx,
            y = ((i / S) | 0) - cy,
            u = (x * Math.cos(th) + y * Math.sin(th)) / a,
            v = (y * Math.cos(th) - x * Math.sin(th)) / b,
            g = Math.atan2(v, u);
          return Math.hypot(u, v) < 1.12 + 0.16 * Math.sin(3 * g + ph) ? 1 : 0;
        },
      ),
      im = tr.map((t) => clamp((t ? 0.68 : 0.34) + gaussian() * 0.075, 0, 1)),
      m = Array(144).fill(0);
    let n = 0,
      end = 0;
    const g = c.stage.appendChild(createEl('div', 'grid seg12')),
      cap = c.stage.appendChild(
        createEl(
          'p',
          'cap',
          'Click or drag to paint. Start on a painted pixel to erase. The bright region is the lesion, but the scan is noisy.',
        ),
      ),
      s1 = c.stat('Dice'),
      s2 = c.stat('IoU'),
      s3 = c.stat('Pixel accuracy');
    g.innerHTML = im
      .map(
        (v, i) =>
          `<button data-i="${i}" aria-label="Pixel row ${((i / S) | 0) + 1}, column ${(i % S) + 1}"></button>`,
      )
      .join('');
    const B = [...g.children];
    const paint = (i) => {
      const v = Math.round(im[i] * 235),
        o = m[i];
      B[i].style.background =
        end && tr[i] !== o
          ? tr[i]
            ? 'var(--peach)'
            : 'var(--blue)'
          : o
            ? `rgb(${Math.min(255, v + 75)},${(v * 0.55) | 0},${(v * 0.8) | 0})`
            : `rgb(${v},${v},${v + 12})`;
      B[i].setAttribute('aria-pressed', !!o);
    };
    const met = () => {
        let i = 0,
          p = 0,
          t = 0,
          ok = 0;
        m.forEach((v, k) => {
          i += v & tr[k];
          p += v;
          t += tr[k];
          ok += v === tr[k];
        });
        return {
          d: p + t ? (2 * i) / (p + t) : 0,
          j: i / (p + t - i || 1),
          a: ok / 144,
          p: p ? i / p : 0,
          r: i / t,
        };
      },
      show = () => {
        const q = met();
        s1(formatNumber(q.d, 2));
        s2(formatNumber(q.j, 2));
        s3(percent(q.a));
        return q;
      };
    let mode = null,
      last = -1;
    const at = (e) => {
        const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('.seg12 button');
        return b ? +b.dataset.i : -1;
      },
      put = (i) => {
        if (i < 0 || i === last || end) return;
        last = i;
        m[i] = mode;
        paint(i);
      };
    g.onpointerdown = (e) => {
      const i = at(e);
      if (i < 0) return;
      if (e.pointerType === 'touch')
        try {
          e.target.releasePointerCapture(e.pointerId);
        } catch (_) {}
      mode = 1 - m[i];
      last = -1;
      put(i);
    };
    g.onpointermove = (e) => {
      if (mode != null && e.buttons) put(at(e));
    };
    g.onpointerup = g.onpointercancel = () => (mode = null);
    g.onkeydown = (e) => {
      const i = +e.target.dataset.i,
        d = {
          ArrowLeft: -1,
          ArrowRight: 1,
          ArrowUp: -S,
          ArrowDown: S,
        }[e.key];
      if (d && B[i + d]) {
        e.preventDefault();
        B[i + d].focus();
      } else if ((e.key === ' ' || e.key === 'Enter') && !end) {
        e.preventDefault();
        m[i] = 1 - m[i];
        paint(i);
      }
    };
    c.btn(
      'Check the mask',
      () => {
        n++;
        const q = show();
        if (q.d < 0.85)
          return c.no(
            q.r < q.p - 0.05
              ? `Dice ${formatNumber(q.d, 2)}. You missed part of the lesion (recall ${percent(q.r)}).`
              : q.p < q.r - 0.05
                ? `Dice ${formatNumber(q.d, 2)}. You painted healthy tissue (precision ${percent(q.p)}).`
                : `Dice ${formatNumber(q.d, 2)}. Precision ${percent(q.p)}, recall ${percent(q.r)}. Check the edge pixels.`,
            'think',
          );
        end = 1;
        m.forEach((_, i) => paint(i));
        cap.textContent = 'Orange: missed lesion pixels. Blue: healthy pixels you painted.';
        c.win(
          q.d >= 0.92 && n <= 3 ? 2 : 1,
          `Dice ${formatNumber(q.d, 2)}, IoU ${formatNumber(q.j, 2)}. Dice is never lower than IoU, so do not compare a Dice score with an IoU score.`,
          1700,
        );
      },
      1,
    );
    c.btn('Clear', () => {
      if (!end) {
        m.fill(0);
        m.forEach((_, i) => paint(i));
      }
    });
    m.forEach((_, i) => paint(i));
    const q = show();
    c.say(
      `Your mask is still empty, and pixel accuracy already says ${percent(q.a)}. Dice says 0. Which one would you trust?`,
      'think',
    );
  },
});
