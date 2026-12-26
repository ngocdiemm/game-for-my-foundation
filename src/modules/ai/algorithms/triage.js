defineLesson({
  id: 'triage',
  label: 'Rules',
  title: 'If-then triage',
  icon: '<path d="M20 5v8M20 13 9 24M20 13l11 11"/><circle cx="9" cy="27" r="3"/><circle cx="31" cy="27" r="3"/>',
  goal: 'Shift 1: sort all 12 patients correctly. Shift 2: reach the best score this rule can get.',
  idea: "Early medical AI used <b>expert systems</b>: rules written by people. They are easy to read and work while the world matches their assumptions. In shift 2, some patients have sepsis without fever, so no pair of thresholds can catch them all. The numbers are not the problem. The rule's <b>assumptions</b> are. Machine learning moves that work from writing rules to choosing data and features.",
  medical:
    'MYCIN, built in the 1970s, advised on infections with hand-written rules. Simple scores are still used at the bedside because staff can check them. Older patients with sepsis may have no fever at all, so a fever rule fails them.',
  formula: 'alert = (temperature ≥ T) AND (heart rate ≥ H)',
  code: `def alert(temp, hr, T=38.0, H=100):
    return temp >= T and hr >= H

best = max(((T, H) for T in temps for H in rates),
           key=lambda th: sum(alert(t, h, *th) == y
                              for t, h, y in patients))`,
  reading: [
    'Shortliffe et al. (1975), Computer-based consultations in clinical therapeutics (MYCIN)',
    'https://pubmed.ncbi.nlm.nih.gov/1157471/',
  ],
  exercise: 'Write a third condition that rescues shift 2. Then invent a patient who breaks your new rule.',
  quiz: {
    question: 'Why could no threshold fix shift 2?',
    options: [
      'Some septic patients have no fever, which the rule treats as required',
      'The computer was too slow',
      'There were too few patients',
    ],
    why: 'With AND, a normal temperature always blocks the alert. Only a new feature or a new structure can help.',
  },
  sections: [
    [
      'What is artificial intelligence?',
      `<b>AI</b> is the broad goal of making machines do tasks that seem to need intelligence. <b>Machine learning</b> is one way: learn from data instead of written rules. <b>Deep learning</b> is machine learning with many-layered neural networks. Each is a part of the one before.`,
    ],
    [
      'Rule-based systems',
      `Early medical AI consisted of <b>if-then rules</b> written by experts.
> IF oxygen saturation is below 90% THEN red
> ELSE IF heart rate is above 130 THEN red
> ELSE IF pain is above 7 THEN yellow
> ELSE green
The order matters: the first rule that fires decides. MYCIN used hundreds of such rules for infections in the 1970s.`,
    ],
    [
      'Logic you need',
      `- <b>AND</b>: true only if both parts are true
- <b>OR</b>: true if at least one part is true
- <b>NOT</b>: flips true and false
- NOT (A AND B) = (NOT A) OR (NOT B). This is De Morgan's law.
> Fever = true, cough = false: fever AND cough = false, fever OR cough = true`,
    ],
    [
      'Strengths and weaknesses',
      `- Rules are easy to read, check and explain.
- They need no training data.
- But the world has too many exceptions, and rules start to contradict each other.
- Nobody can write rules for the pixels of an X-ray.`,
    ],
    [
      'From rules to learning',
      `Which threshold is best, 90% or 92%? You can try many values on past patients and keep the best one. At that moment you are doing <b>machine learning</b>. A <b>decision tree</b> learns a whole set of if-then questions this way. A <b>random forest</b> lets hundreds of trees vote. <b>Gradient boosting</b> adds small trees that fix earlier errors. On tables of clinical data, boosted trees are still very hard to beat.`,
    ],
    [
      'Purity: how a tree chooses',
      `A good question splits patients into groups that are as pure as possible. One measure is the Gini impurity of a group with a share p of sick patients:
= Gini = 2·p·(1 − p)
> p = 0.5 gives 0.5, the worst mix. p = 0 or 1 gives 0, a pure group`,
    ],
  ],
  problems: [
    () => {
      const o = randInt(85, 98),
        h = randInt(80, 150),
        p = randInt(0, 10),
        a = o < 90 || h > 130 ? 'Red' : p > 7 ? 'Yellow' : 'Green';
      return textProblem(
        `Rules: IF oxygen < 90 OR heart rate > 130 THEN red. ELSE IF pain > 7 THEN yellow. ELSE green.<br>Patient: oxygen ${o}, heart rate ${h}, pain ${p}. Which colour?`,
        a,
        ['Red', 'Yellow', 'Green'],
        'Go through the rules from top to bottom and stop at the first one that is true.',
      );
    },
    () => {
      const a = random() < 0.5,
        b = random() < 0.5,
        q = pick([
          ['A AND B', a && b],
          ['A OR B', a || b],
          ['A AND NOT B', a && !b],
          ['NOT (A OR B)', !(a || b)],
        ]);
      return textProblem(
        `A is ${a}, B is ${b}. What is ${q[0]}?`,
        q[1],
        [!q[1], 'It depends'],
        'AND needs both, OR needs at least one, NOT flips the value.',
      );
    },
    () => {
      const p = randInt(0, 10) / 10;
      return numberProblem(
        `A group has ${Math.round(p * 100)}% sick patients. What is its Gini impurity 2p(1 − p)?`,
        2 * p * (1 - p),
        `2·${p}·${fmt(1 - p)} = ${fmt(2 * p * (1 - p))}.`,
        [p, p * (1 - p) || 0.25, 1 - p],
      );
    },
    () =>
      textProblem(
        'Which statement is right?',
        'Deep learning is a part of machine learning, which is a part of AI',
        [
          'AI is a part of deep learning',
          'Machine learning and AI are the same',
          'Rule-based systems are a kind of deep learning',
        ],
        'Think of three circles inside each other.',
      ),
  ],
  run(c) {
    let ph = 0,
      a = 1,
      b = 1,
      it,
      best;
    const T = (r) => 36 + r * 0.4,
      H = (z) => 60 + z * 8,
      ok = (o, A, B) => o.r >= A && o.z >= B,
      score = (A, B) => it.filter((o) => ok(o, A, B) === o.y).length;
    const mk = () => {
      const o = [
        {
          r: 6,
          z: 5,
          y: true,
        },
      ];
      for (let i = 0; i < (ph ? 3 : 5); i++)
        o.push({
          r: randInt(6, 10),
          z: randInt(5, 10),
          y: true,
        });
      if (!ph) {
        for (let i = 0; i < 3; i++)
          o.push({
            r: randInt(6, 9),
            z: randInt(1, 3),
            y: false,
          });
        for (let i = 0; i < 2; i++)
          o.push({
            r: randInt(1, 3),
            z: randInt(5, 9),
            y: false,
          });
        o.push({
          r: 4,
          z: 4,
          y: false,
        });
      } else {
        for (let i = 0; i < 3; i++)
          o.push({
            r: randInt(0, 1),
            z: randInt(7, 10),
            y: true,
            old: 1,
          });
        for (let i = 0; i < 5; i++)
          o.push({
            r: randInt(1, 4),
            z: randInt(5, 9),
            y: false,
          });
      }
      it = shuffle(o);
      best = 0;
      for (let A = 0; A <= 10; A++) for (let B = 0; B <= 10; B++) best = Math.max(best, score(A, B));
    };
    mk();
    const face = (o) => {
      const f = mixColor([255, 226, 204], [255, 120, 120], o.r / 10);
      return `<svg viewBox="0 0 80 72" aria-hidden="true"><path d="M12 72q0-18 28-18t28 18Z" fill="var(--blue-mid)"/><circle cx="40" cy="34" r="21" fill="${f}"/><path d="M18 32C14 4 66 4 62 32 56 20 26 20 18 32Z" fill="${o.old ? '#d9d3dd' : '#6b3a2a'}"/><path d="M29 38q4 3 8 0M43 38q4 3 8 0M35 47q5-4 10 0" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/>${o.r > 5 ? '<path d="M59 20c5 7 4 11 0 11s-5-4 0-11Z" fill="var(--blue)"/>' : ''}</svg>`;
    };
    const g = c.stage.appendChild(createEl('div', 'grid'));
    g.style.gridTemplateColumns = 'repeat(4,minmax(0,1fr))';
    c.stage.append(
      createEl(
        'p',
        'cap',
        'The first line under each face is the true diagnosis. Blue border: the rule is right. Red border: the rule is wrong.',
      ),
    );
    const st = c.stat('Correct'),
      dr = () => {
        g.innerHTML = it
          .map((o) => {
            const k = ok(o, a, b);
            return `<div class="cell ${k === o.y ? 'ok' : 'bad'}">${face(o)}<br>${o.y ? 'Sepsis' : 'No sepsis'}<br>${formatNumber(T(o.r))} °C, ${H(o.z)} bpm<br>${k ? 'Alert' : 'No alert'}</div>`;
          })
          .join('');
        st(score(a, b) + '/12');
      };
    c.slider(
      'Alert if temperature is at least',
      0,
      10,
      1,
      a,
      (v) => {
        a = v;
        dr();
      },
      (v) => formatNumber(T(v)) + ' °C',
    );
    c.slider(
      'and heart rate is at least',
      0,
      10,
      1,
      b,
      (v) => {
        b = v;
        dr();
      },
      (v) => H(v) + ' bpm',
    );
    c.btn(
      'Use this rule',
      () => {
        const s = score(a, b);
        if (!ph) {
          if (s < 12)
            return c.no(
              `${12 - s} patients are still wrong. Is it their temperature or their heart rate?`,
              'think',
            );
          ph = 1;
          mk();
          dr();
          playSound('good');
          return c.say(
            'A perfect shift. Now the night shift: some older patients have sepsis but no fever. How far can you push the same rule?',
            'think',
          );
        }
        if (s < best) return c.no(`${s}/12. A better pair of thresholds exists. Keep looking.`, 'think');
        c.win(2, `${s}/12 is the ceiling. No thresholds can catch sepsis without fever.`);
      },
      1,
    );
    c.say('You write the rule, Mochi follows it exactly. When should the sepsis alarm ring?');
    dr();
  },
});
