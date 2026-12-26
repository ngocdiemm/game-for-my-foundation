defineLesson({
  id: 'probability',
  label: 'Events',
  title: 'Count the cases',
  icon: '<rect x="5" y="7" width="20" height="20" rx="4"/><circle cx="11" cy="13" r="1.500"/><circle cx="19" cy="21" r="1.500"/><path d="M28 10l6 3v14l-6 3"/>',
  goal: 'Mark exactly the outcomes that belong to 4 events. At most 2 wrong checks earns full stars.',
  idea: 'With equally likely outcomes, <b>probability</b> is counting: favourable cases divided by all cases. "Or" joins sets, "and" takes the overlap, and "at least one" is easiest through the <b>complement</b>.',
  medical:
    'The chance that at least one of 10 independent tests raises a false alarm at 5% each is about 40%. This matters when you order a large lab panel.',
  formula: 'P(A or B) = P(A) + P(B) − P(A and B)     P(not A) = 1 − P(A)',
  code: `import numpy as np
rng = np.random.default_rng(0)
d = rng.integers(1, 7, size=(100_000, 2))
np.mean(d.sum(1) == 7)       # close to 6/36 = 0.167`,
  reading: READ_OPENINTRO,
  exercise:
    'Simulate the birthday problem: how many people do you need until two share a birthday with probability 50%?',
  quiz: {
    question:
      'P(rain) = 0.3 on each of two independent days. What is the chance of rain on at least one day?',
    options: ['0.51', '0.60', '0.09'],
    why: '1 − 0.7·0.7 = 0.51. Adding 0.3 + 0.3 counts the overlap twice.',
  },
  sections: [
    [
      'Outcomes and events',
      `Roll a die. The possible results 1, 2, 3, 4, 5, 6 are the <b>outcomes</b>. All of them together are the <b>sample space</b>. An <b>event</b> is a set of outcomes, like "even" = {2, 4, 6}.
If all outcomes are equally likely:
= P(event) = favourable outcomes / all outcomes
> P(even) = 3/6 = 0.5`,
    ],
    [
      'Three basic rules',
      `- A probability is between 0 (impossible) and 1 (certain).
- All outcomes together have probability 1.
- The <b>complement</b>: P(not A) = 1 − P(A).
> P(at least one six in 4 rolls) = 1 − P(no six) = 1 − (5/6)⁴ ≈ 0.52
"At least one" is nearly always easier through the complement.`,
    ],
    [
      'Or: the union',
      `= P(A or B) = P(A) + P(B) − P(A and B)
You subtract the overlap because you counted it twice.
> 40% of patients have hypertension, 20% diabetes, 10% both
> P(at least one) = 0.4 + 0.2 − 0.1 = 0.5`,
    ],
    [
      'And: independence',
      `Two events are <b>independent</b> if one tells you nothing about the other. Only then you may multiply:
= P(A and B) = P(A)·P(B)
> Two dice: P(both six) = 1/6 · 1/6 = 1/36
In the example above 0.4 · 0.2 = 0.08, not 0.10. So hypertension and diabetes are <b>not</b> independent there.`,
    ],
    [
      'Counting',
      `- Ordered choices multiply: 3 drugs and 4 doses give 12 combinations.
- n different things can be ordered in n! = n·(n − 1)·...·1 ways. 4! = 24.
- Choosing k from n without order:
= C(n, k) = n! / ( k!·(n − k)! )
> Choose 2 of 5 patients: 5!/(2!·3!) = 10 ways`,
    ],
    [
      'Where do probabilities come from?',
      `<b>Frequentists</b> read P as the long-run share of repeated experiments. <b>Bayesians</b> read P as a degree of belief that is updated by data. The rules of calculation are the same. Medicine and machine learning use both views.`,
    ],
  ],
  problems: [
    () => {
      const a = randInt(3, 6) / 10,
        b = randInt(2, 4) / 10,
        c = randInt(5, 15) / 100;
      return numberProblem(
        `P(A) = ${a}, P(B) = ${b}, P(A and B) = ${c}. What is P(A or B)?`,
        a + b - c,
        `${a} + ${b} − ${c} = ${fmt(a + b - c)}. The overlap was counted twice.`,
        [a + b, a * b, a + b + c],
      );
    },
    () => {
      const p = pick([0.1, 0.2, 0.05]),
        n = randInt(2, 4);
      return numberProblem(
        `Each scan has a false alarm with probability ${p}, independently. What is the chance of at least one false alarm in ${n} scans?`,
        1 - (1 - p) ** n,
        `1 − P(none) = 1 − ${fmt(1 - p)}<sup>${n}</sup> = ${fmt(1 - (1 - p) ** n, 3)}.`,
        [n * p, p ** n, (1 - p) ** n],
        3,
      );
    },
    () => {
      const n = randInt(4, 8),
        k = randInt(2, 3);
      return numberProblem(
        `In how many ways can you choose ${k} of ${n} patients, if order does not matter?`,
        choose(n, k),
        `C(${n}, ${k}) = ${n}! / (${k}!·${n - k}!) = ${choose(n, k)}.`,
        [n * k, choose(n, k) * factorial(k), n ** k],
      );
    },
    () => {
      const a = randInt(2, 8) / 10,
        b = randInt(2, 8) / 10,
        ind = random() < 0.5,
        c = ind ? a * b : Math.min(a, b) * 0.9;
      return textProblem(
        `P(A) = ${a}, P(B) = ${b}, P(A and B) = ${fmt(c, 3)}. Are A and B independent?`,
        ind ? 'Yes' : 'No',
        [ind ? 'No' : 'Yes', 'You cannot tell from these numbers'],
        `P(A)·P(B) = ${fmt(a * b, 3)}. ${ind ? 'It equals P(A and B).' : 'It differs from P(A and B).'}`,
      );
    },
  ],
  run(c) {
    const Q = [
      ['The sum is 7', (a, b) => a + b === 7],
      ['Both dice show the same number', (a, b) => a === b],
      ['At least one die shows a 6', (a, b) => a === 6 || b === 6],
      ['The first die is even and the sum is at least 9', (a, b) => a % 2 === 0 && a + b >= 9],
    ];
    let k = 0,
      miss = 0,
      lk = 0,
      S = new Set();
    const q = c.stage.appendChild(createEl('p', 'qt')),
      g = c.stage.appendChild(createEl('div', 'grid dice')),
      s1 = c.stat('Event'),
      s2 = c.stat('Marked');
    c.stage.append(
      createEl('p', 'cap', 'Rows: first die. Columns: second die. All 36 pairs are equally likely.'),
    );
    const dr = () => {
      q.textContent = 'Event: ' + Q[k][0];
      g.innerHTML =
        '<span></span>' +
        [1, 2, 3, 4, 5, 6].map((b) => `<span>${b}</span>`).join('') +
        [1, 2, 3, 4, 5, 6]
          .map(
            (a) =>
              `<span>${a}</span>` +
              [1, 2, 3, 4, 5, 6]
                .map(
                  (b) => `<button data-v="${a}${b}" aria-pressed="${S.has('' + a + b)}">${a},${b}</button>`,
                )
                .join(''),
          )
          .join('');
      s1(k + 1 + '/4');
      s2(S.size + '/36');
    };
    g.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || lk) return;
      const v = b.dataset.v;
      S.has(v) ? S.delete(v) : S.add(v);
      b.setAttribute('aria-pressed', S.has(v));
      s2(S.size + '/36');
      playSound('tap');
    };
    c.btn(
      'Check',
      () => {
        if (lk) return;
        let w = 0,
          m = 0,
          n = 0;
        for (let a = 1; a < 7; a++)
          for (let b = 1; b < 7; b++) {
            const t = Q[k][1](a, b),
              s = S.has('' + a + b);
            n += t;
            if (t && !s) m++;
            if (!t && s) w++;
          }
        if (w || m) {
          miss++;
          return c.no(
            `${m} outcomes are missing and ${w} do not belong. ${k === 2 ? 'Do not count (6,6) twice.' : k === 0 ? 'Remember that (2,5) and (5,2) are different outcomes.' : 'Check both conditions for each pair.'}`,
            'think',
          );
        }
        if (k === 3)
          return c.win(miss <= 2 ? 2 : 1, `P = ${n}/36. You can now solve such problems by counting.`);
        lk = 1;
        playSound('good');
        c.say(`P = ${n}/36 ≈ ${fmt(n / 36)}.`);
        c.after(1500, () => {
          k++;
          lk = 0;
          S = new Set();
          dr();
        });
      },
      1,
    );
    c.say('Two dice, 36 possible pairs. Click every pair that belongs to the event.');
    dr();
  },
});
