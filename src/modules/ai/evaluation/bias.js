defineLesson({
  id: 'bias',
  label: 'Bias',
  title: 'Who is in the data?',
  icon: '<path d="M6 8h12l14 11-10 11L6 18Z"/><circle cx="13" cy="14" r="2"/>',
  goal: 'Label exactly 5 skin images to train a model. It must get 10 of 12 new patients right, and 12 of 12 earns full stars.',
  idea: 'This is <b>supervised learning</b>: you give examples with labels, and the model copies the label of the most similar example. It can only be as good as the <b>coverage</b> of its training data. If dark skin is missing, normal moles on dark skin look "too dark" and get flagged as malignant. The average accuracy can hide this, so report results for each <b>subgroup</b>.',
  medical:
    'Studies found that several dermatology AI systems performed worse on dark skin, because the training images were mostly of light skin. Another well-known audit found racial bias in a US care management algorithm, because it used cost as a stand-in for illness.',
  formula: 'worst-group accuracy = min over g of accuracy(g)',
  code: `import pandas as pd
df = pd.DataFrame(dict(y=y_test, pred=pred, group=skin_tone))
df["correct"] = df.y == df.pred
print(df.groupby("group").correct.agg(["mean", "count"]))`,
  reading: [
    'Daneshjou et al. (2022), Disparities in dermatology AI performance, Science Advances',
    'https://doi.org/10.1126/sciadv.abq6147',
  ],
  exercise:
    'Read Obermeyer et al. (2019) at <a href="https://doi.org/10.1126/science.aax2342">doi.org/10.1126/science.aax2342</a>. Explain in five sentences how a wrong label caused the bias.',
  quiz: {
    question: 'A skin cancer model reports 94% accuracy overall. What should you ask first?',
    options: [
      'How it performs for each skin tone, and how many patients each group has',
      'How many layers it has',
      'Whether it can run on a phone',
    ],
    why: 'With 95% light-skin images, a model can fail completely on dark skin and still report about 94%.',
  },
  sections: [
    [
      'A model learns what it sees',
      `Models copy patterns from their training data, including gaps and injustice. If dark skin is missing from the images, the model will fail on dark skin, and an average score can hide it.`,
    ],
    [
      'Where bias comes from',
      `- <b>Sampling bias</b>: some groups are missing or rare.
- <b>Label bias</b>: the "truth" is distorted, for example when some groups get diagnosed late.
- <b>Measurement bias</b>: devices work differently. Pulse oximeters can read too high on darker skin.
- <b>Proxy labels</b>: you predict something easy instead of what you want.`,
    ],
    [
      'A real case',
      `An algorithm for US hospitals predicted future health <b>costs</b> as a stand-in for health <b>needs</b>. Less money was spent on Black patients with the same illness, so the algorithm rated them as healthier than they were (Obermeyer and colleagues, 2019). The model predicted its target correctly. The target was wrong.`,
    ],
    [
      'Report results by group',
      `> Overall accuracy 90% on 1,000 patients
> Group A (900 patients): 92%. Group B (100 patients): 72%
> 0.9·92 + 0.1·72 = 90. The average hides an 18-point gap
Always publish performance for sex, age, ethnicity, hospital and device, with confidence intervals.`,
    ],
    [
      'What does fair mean?',
      `- <b>Equal opportunity</b>: the same sensitivity in all groups.
- <b>Equalised odds</b>: the same sensitivity and the same specificity.
- <b>Calibration</b>: a risk of 20% means 20% in every group.
If the disease rate differs between groups, an imperfect model cannot satisfy calibration and equalised odds at the same time. You must choose and explain your choice.`,
    ],
    [
      'What you can do',
      `- Collect data from the people who will use the system.
- Weight or oversample rare groups.
- Check labels and targets with clinicians and patients.
- Test at new hospitals, and monitor after launch, because populations change (<b>distribution shift</b>).`,
    ],
  ],
  problems: [
    () => {
      const s = pick([0.8, 0.9, 0.7]),
        a = randInt(88, 95),
        b = randInt(60, 80);
      return numberProblem(
        `Group A is ${Math.round(s * 100)}% of the patients with ${a}% accuracy. Group B is the rest with ${b}%. What is the overall accuracy?`,
        s * a + (1 - s) * b,
        `${s}·${a} + ${fmt(1 - s)}·${b} = ${fmt(s * a + (1 - s) * b, 1)}%. The gap of ${a - b} points is invisible in this number.`,
        [(a + b) / 2, a, b],
        1,
        '%',
      );
    },
    () => {
      const q = pick([
        ['Healthcare cost is used as the label for health need', 'Proxy label'],
        ['The training set contains 95% light skin', 'Sampling bias'],
        ['The sensor reads less accurately on dark skin', 'Measurement bias'],
        ['Women with heart attacks were often misdiagnosed in the records', 'Label bias'],
      ]);
      return textProblem(
        `${q[0]}. Which kind of bias is this?`,
        q[1],
        ['Proxy label', 'Sampling bias', 'Measurement bias', 'Label bias'],
        'Ask what went wrong: who is included, how it was measured, how it was labelled, or what was chosen as the target.',
      );
    },
    () => {
      const t1 = randInt(80, 95),
        f1 = 100 - t1,
        t2 = randInt(50, 75),
        f2 = 100 - t2;
      return numberProblem(
        `Group A: TP ${t1}, FN ${f1}. Group B: TP ${t2}, FN ${f2}. How large is the gap in sensitivity?`,
        t1 - t2,
        `${t1}% − ${t2}% = ${t1 - t2} percentage points. Equal opportunity is violated.`,
        [f1 + f2, t1 + t2 - 100],
        0,
        ' points',
      );
    },
  ],
  run(c) {
    const K = [
        () => ({
          b: randFloat(0.3, 0.42),
          co: 0,
          y: 0,
        }),
        () => ({
          b: randFloat(0.6, 0.72),
          co: 0,
          y: 1,
        }),
        () => ({
          b: randFloat(0.68, 0.8),
          co: 1,
          y: 0,
        }),
        () => ({
          b: randFloat(0.94, 1),
          co: 1,
          y: 1,
        }),
      ],
      ms = (q) =>
        shuffle(
          q.flatMap((n, i) =>
            Array.from(
              {
                length: n,
              },
              () => ({
                ...K[i](),
                s: random(),
              }),
            ),
          ),
        );
    let pool = ms([6, 6, 2, 2]).map((o) => ({
        ...o,
        l: null,
      })),
      test = ms([3, 3, 3, 3]),
      done = 0;
    const nm = ['Benign', 'Malignant'];
    const skin = (o) => {
      const sk = o.co ? '#8d5a3f' : '#f7d3bd',
        c = mixColor([225, 150, 115], [38, 16, 18], (o.b - 0.2) / 0.8),
        n = o.y ? 11 : 24;
      let d = '';
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + o.s * 6,
          r = o.y ? (i % 2 ? 15 : 25) + Math.sin(i * 2.7 + o.s * 9) * 3 : 17;
        d +=
          (i ? 'L' : 'M') +
          (40 + r * Math.cos(a)).toFixed(1) +
          ' ' +
          (38 + r * Math.sin(a) * (o.y ? 0.85 : 1)).toFixed(1);
      }
      return `<svg viewBox="0 0 80 76" aria-hidden="true"><rect x="3" y="2" width="74" height="72" rx="14" fill="${sk}"/><path d="M12 14q6-4 11 1M58 62q6-4 10 1M62 12q3-5 7-3" stroke="#0002" stroke-width="2" fill="none"/><path d="${d}Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>${o.y ? `<circle cx="${34 + o.s * 8}" cy="34" r="5" fill="#0004"/>` : ''}</svg>`;
    };
    const g = c.stage.appendChild(createEl('div', 'grid'));
    g.style.gridTemplateColumns = 'repeat(4,minmax(0,1fr))';
    const cap = c.stage.appendChild(createEl('p', 'cap')),
      st = c.stat('Labelled'),
      sa = c.stat('Light skin'),
      sb = c.stat('Dark skin'),
      cnt = () => pool.filter((o) => o.l != null).length;
    const dr = () => {
      done = 0;
      st(cnt() + '/5');
      sa('?');
      sb('?');
      cap.textContent = 'Click once: benign. Click again: malignant. Click a third time: remove the label.';
      g.innerHTML = pool
        .map(
          (o, i) =>
            `<button class="cell" data-i="${i}" style="${o.l == null ? '' : o.l ? 'background:var(--pink-soft)' : 'background:var(--blue-soft)'}">${skin(o)}<br>${o.l == null ? 'Not used' : nm[o.l]}</button>`,
        )
        .join('');
    };
    g.onclick = (e) => {
      const t = e.target.closest('button');
      if (!t || done) return;
      const o = pool[+t.dataset.i];
      if (o.l == null && cnt() >= 5)
        return c.say('Labelling is expensive, so the budget is 5 images. Remove one first.', 'think');
      o.l = o.l == null ? 0 : o.l ? null : 1;
      playSound('tap');
      dr();
      g.children[+t.dataset.i].focus();
    };
    const go = c.btn(
      'Train and test',
      () => {
        if (done) {
          dr();
          go.textContent = 'Train and test';
          return;
        }
        const T = pool.filter((o) => o.l != null);
        if (T.length < 5) return c.say(`Label ${5 - T.length} more.`, 'think');
        const pr = test.map(
            (o) =>
              T.reduce(
                (a, t) => {
                  const d = (t.b - o.b) ** 2 + 0.2 * (t.co - o.co) ** 2;
                  return d < a[0] ? [d, t.l] : a;
                },
                [9, 0],
              )[1],
          ),
          gr = (v) => test.filter((o, i) => o.co === v && pr[i] === o.y).length,
          k = gr(0) + gr(1);
        done = 1;
        go.textContent = 'Change the labels';
        g.innerHTML = test
          .map(
            (o, i) =>
              `<div class="cell ${pr[i] === o.y ? 'ok' : 'bad'}">${skin(o)}<br>Model: ${nm[pr[i]]}</div>`,
          )
          .join('');
        cap.textContent = '12 new patients. A red border marks a wrong prediction.';
        sa(gr(0) + '/6');
        sb(gr(1) + '/6');
        if (k >= 10)
          c.win(
            k === 12 ? 2 : 1,
            `${k} of 12 right: ${gr(0)}/6 on light skin and ${gr(1)}/6 on dark skin.`,
            1800,
          );
        else
          c.no(
            T.every((o) => o.l === o.y)
              ? `${k}/12. The labels were right, so which kind of patient is missing from your 5 examples?`
              : `${k}/12. At least one training label looks wrong. A ragged border means malignant here.`,
          );
      },
      1,
    );
    c.say(
      'In this toy clinic, a smooth border means benign and a ragged border means malignant. The model only sees colour. Choose its 5 training images well.',
    );
    dr();
  },
});
