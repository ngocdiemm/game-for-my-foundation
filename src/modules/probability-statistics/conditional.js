defineLesson({
  id: 'conditional',
  label: 'Conditional',
  title: 'Given that...',
  icon: '<circle cx="14" cy="17" r="10"/><circle cx="26" cy="17" r="10"/><path d="M20 9v16"/>',
  goal: 'Answer 5 questions about one table. At most 1 mistake earns full stars.',
  idea: "<b>Conditional probability</b> restricts the world to the cases where the condition holds. P(A | B) and P(B | A) share the numerator but not the denominator. Bayes' theorem converts one into the other.",
  medical:
    'Sensitivity is P(positive | ill). The patient wants P(ill | positive). Confusing them can make a mostly harmless result sound like a verdict.',
  formula: 'P(A | B) = P(A and B)/P(B) = P(B | A)·P(A)/P(B)',
  code: `import pandas as pd
t = pd.crosstab(df.smoker, df.cough)
t.div(t.sum(axis=1), axis=0)    # P(cough | smoker group)
t.div(t.sum(axis=0), axis=1)    # P(smoker group | cough)`,
  reading: READ_OPENINTRO,
  exercise: 'Take a 2 × 2 table from any medical paper. Write all 4 conditional probabilities in words.',
  quiz: {
    question: 'P(fever | flu) = 0.9. Does it follow that P(flu | fever) = 0.9?',
    options: [
      'No, it also depends on how common flu and fever are',
      'Yes, they are the same',
      'Yes, if both events are independent',
    ],
    why: 'Many other illnesses cause fever, so P(flu | fever) can be much smaller.',
  },
  sections: [
    [
      'New information changes the question',
      `P(A | B) is the probability of A <b>given that</b> B is true. The bar | means "given". You keep only the cases where B is true and look at the share of A among them.
= P(A | B) = P(A and B) / P(B)`,
    ],
    [
      'Read it from a table',
      `100 people. 30 smoke, 12 of the smokers cough, and 7 of the 70 non-smokers cough.
> P(cough) = 19/100 = 0.19
> P(cough | smoker) = 12/30 = 0.40
> P(smoker | cough) = 12/19 ≈ 0.63
The number on top is the same 12, but the group you divide by changes. <b>P(A | B) and P(B | A) are different questions.</b> Mixing them up is one of the most common errors in medicine and in court.`,
    ],
    [
      'The multiplication rule',
      `Rearrange the definition:
= P(A and B) = P(A | B)·P(B)
> 1% have a disease, and 90% of those test positive
> P(ill and positive) = 0.90 · 0.01 = 0.009`,
    ],
    [
      'Total probability',
      `Split the world into cases that cover everything and do not overlap, then add them up:
= P(B) = P(B | A)·P(A) + P(B | not A)·P(not A)
> 9% of healthy people also test positive
> P(positive) = 0.90·0.01 + 0.09·0.99 = 0.009 + 0.0891 = 0.0981`,
    ],
    [
      "Bayes' theorem",
      `Both ways of writing P(A and B) must be equal, so
= P(A | B) = P(B | A)·P(A) / P(B)
> P(ill | positive) = 0.009 / 0.0981 ≈ 0.092
- P(A) is the <b>prior</b>, what you believed before.
- P(B | A) is the <b>likelihood</b>, how well A explains the evidence.
- P(A | B) is the <b>posterior</b>, what you should believe now.`,
    ],
    [
      'Independence again',
      `A and B are independent exactly when P(A | B) = P(A). Learning B changes nothing. <b>Conditional independence</b> means the same inside a group. Example: shoe size and reading skill of children are related, but among children of the same age they are not.`,
    ],
  ],
  problems: [
    () => {
      const a = randInt(5, 20),
        b = randInt(5, 30),
        c = randInt(5, 30),
        d = randInt(20, 60);
      return numberProblem(
        `${a} smokers cough, ${b} smokers do not. ${c} non-smokers cough, ${d} do not. What is P(cough | smoker)?`,
        a / (a + b),
        `Only smokers count: ${a} / (${a} + ${b}) = ${fmt(a / (a + b))}.`,
        [a / (a + c), a / (a + b + c + d), (a + c) / (a + b + c + d)],
      );
    },
    () => {
      const a = randInt(5, 20),
        b = randInt(5, 30),
        c = randInt(5, 30),
        d = randInt(20, 60);
      return numberProblem(
        `${a} smokers cough, ${b} smokers do not. ${c} non-smokers cough, ${d} do not. What is P(smoker | cough)?`,
        a / (a + c),
        `Only coughing people count: ${a} / (${a} + ${c}) = ${fmt(a / (a + c))}.`,
        [a / (a + b), a / (a + b + c + d), c / (a + c)],
      );
    },
    () => {
      const p = pick([0.1, 0.2, 0.3]),
        s = pick([0.8, 0.9]),
        f = pick([0.1, 0.2]);
      return numberProblem(
        `P(ill) = ${p}, P(positive | ill) = ${s}, P(positive | healthy) = ${f}. What is P(positive)?`,
        s * p + f * (1 - p),
        `${s}·${p} + ${f}·${fmt(1 - p)} = ${fmt(s * p + f * (1 - p), 3)}.`,
        [s * p, s + f, (s * p) / (s * p + f * (1 - p))],
        3,
      );
    },
    () => {
      const p = pick([0.1, 0.2, 0.3]),
        s = pick([0.8, 0.9]),
        f = pick([0.1, 0.2]),
        t = s * p + f * (1 - p);
      return numberProblem(
        `P(ill) = ${p}, P(positive | ill) = ${s}, P(positive | healthy) = ${f}. What is P(ill | positive)?`,
        (s * p) / t,
        `${fmt(s * p, 3)} / ${fmt(t, 3)} = ${fmt((s * p) / t)}.`,
        [s, t, s * p],
      );
    },
  ],
  run(c) {
    let a, b, d, e;
    do {
      a = randInt(12, 40);
      b = randInt(10, 40);
      d = randInt(5, 30);
      e = randInt(60, 140);
    } while (a === b || a === d || Math.abs(a / (a + b) - (a + d) / (a + b + d + e)) < 0.1);
    const N = a + b + d + e;
    let k = 0,
      miss = 0,
      lk = 0;
    const Q = [
      [
        'What is P(disease)?',
        a + d,
        N,
        [a / N, (a + d) / (b + e)],
        'All people count. Use the total of the disease column.',
        (r, q) => q === 0,
      ],
      [
        'What is P(disease | exposed)?',
        a,
        a + b,
        [a / (a + d), a / N],
        'Only the exposed row counts.',
        (r) => r === 0,
      ],
      [
        'What is P(exposed | disease)?',
        a,
        a + d,
        [a / (a + b), a / N],
        'Only the disease column counts.',
        (r, q) => q === 0,
      ],
      [
        'What is P(disease | not exposed)?',
        d,
        d + e,
        [d / (a + d), d / N],
        'Only the second row counts.',
        (r) => r === 1,
      ],
    ];
    const w = c.stage.appendChild(createEl('div')),
      s1 = c.stat('Question'),
      s2 = c.stat('Mistakes');
    const dr = () => {
      const q = Q[k],
        hl = (r, j) => (q && lk && q[5](r, j) ? 'on' : ''),
        cell = (v, r, j) =>
          `<div class="cell" style="padding:16px 4px;font-size:20px;${hl(r, j) ? 'background:var(--butter)' : ''}">${v}</div>`;
      w.innerHTML = `<div class="grid" style="grid-template-columns:1.300fr 1fr 1fr 1fr;align-items:center;font-weight:700;text-align:center"><span></span><span>Disease</span><span>Healthy</span><span>Total</span><span>Exposed</span>${cell(a, 0, 0)}${cell(b, 0, 1)}${cell(a + b, 0, 2)}<span>Not exposed</span>${cell(d, 1, 0)}${cell(e, 1, 1)}${cell(d + e, 1, 2)}<span>Total</span>${cell(a + d, 2, 0)}${cell(b + e, 2, 1)}${cell(N, 2, 2)}</div>`;
      s1(Math.min(k + 1, 5) + '/5');
      s2(miss);
      if (k < 4) {
        const o = numberProblem('', q[1] / q[2], '', q[3]);
        c.ask(
          q[0],
          shuffle([o.a, ...o.w]).map((v) => [v, v]),
          (v) => {
            if (lk) return;
            if (v !== o.a) {
              miss++;
              s2(miss);
              return c.no(q[4] + ' Which number belongs under the fraction?', 'think');
            }
            lk = 1;
            playSound('good');
            dr0();
            c.say(`Yes: ${q[1]}/${q[2]} = ${o.a}. The yellow cells are the group you divide by.`);
            c.after(1700, () => {
              k++;
              lk = 0;
              dr();
            });
          },
        );
      } else
        c.ask(
          'Are disease and exposure independent?',
          [
            ['n', 'No'],
            ['y', 'Yes'],
          ],
          (v) => {
            if (v === 'y') {
              miss++;
              s2(miss);
              return c.no('Compare P(disease | exposed) with P(disease). Are they equal?', 'think');
            }
            c.win(
              miss <= 1 ? 2 : 1,
              `Not independent: ${fmt(a / (a + b))} among exposed people against ${fmt((a + d) / N)} overall.`,
            );
          },
        );
    };
    const dr0 = () => {
      const ks = c.ctl.querySelector('.askb');
      const h = ks.innerHTML;
      dr();
      ks.querySelectorAll('button').forEach((x) => (x.disabled = true));
    };
    c.say(
      'A small study counted exposure to a chemical and a lung disease. Read each question slowly: what comes after the bar?',
    );
    dr();
  },
});
