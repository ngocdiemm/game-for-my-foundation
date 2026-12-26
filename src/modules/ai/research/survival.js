defineLesson({
  id: 'survival',
  label: 'Survival',
  title: 'Time to event',
  icon: '<path d="M6 5v24h28M6 8h8v6h7v7h7v4h6"/>',
  goal: 'Update the survival curve after each of 8 patients. At most 1 mistake earns full stars.',
  idea: 'Clinical studies ask <b>when</b> something happens, not only whether. Some patients leave the study or reach its end without the event. They are <b>censored</b>: we only know that they survived until then. The <b>Kaplan-Meier</b> estimator uses them while they are observed. At each event, survival is multiplied by (1 − deaths / patients still at risk). Censoring does not lower the curve, but it reduces the number at risk, so later events weigh more.',
  medical:
    'Deleting censored patients, or counting them as healthy, biases the result. Models such as Cox regression and deep survival networks handle censoring in the loss and are scored with the concordance index.',
  formula: 'S(t) = Π over event times tᵢ ≤ t of ( 1 − dᵢ / nᵢ )',
  code: `from lifelines import KaplanMeierFitter
km = KaplanMeierFitter()
km.fit(durations=months, event_observed=died)
km.plot_survival_function()
print(km.median_survival_time_)`,
  reading: [
    'Bland and Altman (1998), Survival probabilities (the Kaplan-Meier method), BMJ',
    'https://pubmed.ncbi.nlm.nih.gov/9836663/',
  ],
  exercise:
    'Compute a curve by hand for 10 invented patients and check it with lifelines. Then learn what the log-rank test compares.',
  quiz: {
    question:
      'Why can you not train a plain classifier on "died within 5 years" when many patients have only 2 years of follow-up?',
    options: [
      'Their 5-year outcome is unknown, and treating it as "alive" is wrong',
      'Classifiers cannot use time as an input',
      'Two years is too short for any study',
    ],
    why: 'Censored outcomes are partly known. Survival methods use exactly that part.',
  },
  sections: [
    [
      'Time until something happens',
      `How long until relapse, discharge or death? Two facts matter: <b>whether</b> the event happened and <b>when</b>. A plain classifier for "dead after 5 years" throws away the timing.`,
    ],
    [
      'Censoring',
      `The study ends, or a patient moves away. You know that the patient lived at least 14 months, but not more. This is <b>right censoring</b>. Two common mistakes:
- Dropping censored patients
- Treating them as if the event had happened
Both make survival look worse than it is. We assume that censoring has nothing to do with the prognosis. If the sickest patients leave the study, the result is biased.`,
    ],
    [
      'The survival function',
      `S(t) = P(T > t) is the chance of being event-free beyond time t. It starts at 1 and can only fall.`,
    ],
    [
      'Kaplan-Meier by hand',
      `At each event time, multiply by the share that survives this moment:
= S(t) = Π ( 1 − dᵢ / nᵢ )
dᵢ: events at this time, nᵢ: patients still <b>at risk</b> just before it. Π means multiply everything.
> 5 patients: event at 2, censored at 3, event at 5, event at 7, censored at 8
> t = 2: at risk 5. S = 4/5 = 0.80
> t = 3: censored. S stays, the risk set shrinks to 3
> t = 5: S = 0.80·2/3 = 0.53
> t = 7: at risk 2. S = 0.53·1/2 = 0.27`,
    ],
    [
      'Comparing groups: hazards',
      `The <b>hazard</b> is the risk of the event right now, given that it has not happened yet. The <b>log-rank test</b> compares two curves. The <b>Cox model</b> includes features:
= h(t | x) = h₀(t) · e^(w · x)
e^w is a <b>hazard ratio</b>. HR = 0.7 means a 30% lower hazard at any time. The model assumes that this ratio is constant over time, so check it.`,
    ],
    [
      'Machine learning versions',
      `<b>DeepSurv</b> replaces w · x with a neural network, random survival forests use trees. Evaluate with the <b>C-index</b>: among pairs that can be compared, how often does the patient with the higher risk have the earlier event? 0.5 is chance, 1 is perfect. Check calibration at fixed times too.`,
    ],
  ],
  problems: [
    () => {
      const n = randInt(4, 10),
        s = pick([1, 0.8, 0.75, 0.9]);
      return numberProblem(
        `S = ${s} so far, ${n} patients are at risk, and 1 has an event. What is the new S?`,
        s * (1 - 1 / n),
        `${s}·(1 − 1/${n}) = ${s}·${fmt((n - 1) / n, 3)} = ${fmt(s * (1 - 1 / n))}.`,
        [s, s - 1 / n === s * (1 - 1 / n) ? s / 2 : s - 1 / n, s / n],
      );
    },
    () => {
      const n = randInt(4, 10),
        s = pick([0.8, 0.75, 0.9, 0.6]);
      return numberProblem(
        `S = ${s}, and ${n} patients are at risk. One patient is censored. What is S now?`,
        s,
        `Censoring does not lower the curve. Only the number at risk falls to ${n - 1}.`,
        [s * (1 - 1 / n), s - 1 / n],
      );
    },
    () => {
      const h = pick([0.5, 0.7, 0.8, 1.5, 2]);
      return textProblem(
        `A hazard ratio of ${h} for the treated group means...`,
        h < 1
          ? `a ${Math.round((1 - h) * 100)}% lower hazard at any time`
          : `a ${Math.round((h - 1) * 100)}% higher hazard at any time`,
        [
          h < 1
            ? `a ${Math.round((1 - h) * 100)}% higher hazard at any time`
            : `a ${Math.round((h - 1) * 100)}% lower hazard at any time`,
          `that patients live ${h} times as long`,
          'that the treatment has no effect',
        ],
        'It compares the momentary risk, not the length of life.',
      );
    },
    () => {
      const n = randInt(6, 12),
        e = randInt(1, 3),
        c = randInt(1, 2);
      return numberProblem(
        `${n} patients start. ${e} have an event and ${c} ${c > 1 ? 'are' : 'is'} censored in the first month. How many are at risk in month 2?`,
        n - e - c,
        `${n} − ${e} − ${c} = ${n - e - c}. Both groups leave the risk set.`,
        [n - e, n - c, n],
      );
    },
  ],
  run(c) {
    const ev = [1, ...shuffle([1, 0, 1, 0, 1, 0]), 1];
    let t = 0;
    const P8 = ev.map((e) => ({
        t: (t += randInt(2, 6)),
        e,
      })),
      M = t + 4;
    let k = 0,
      s = 1,
      miss = 0,
      lk = 0;
    const cu = [[0, 1]],
      ce = [];
    const bx = c.stage.appendChild(createEl('div')),
      s1 = c.stat('At risk'),
      s2 = c.stat('Survival'),
      s3 = c.stat('Mistakes'),
      x = (v) => 44 + (340 * v) / M,
      y = (v) => 330 - 130 * v;
    const dr = () => {
      let d = `M${x(0)} ${y(1)}`;
      cu.slice(1).forEach((p, i) => (d += `H${x(p[0])}V${y(p[1])}`));
      d += `H${x(k ? P8[k - 1].t : 0)}`;
      bx.innerHTML = `<svg viewBox="0 0 400 372">${P8.map((p, i) => `<g opacity="${i < k ? 0.45 : 1}"><text x="6" y="${22 + i * 20}" style="font-size:13px">#${i + 1}</text><rect x="44" y="${13 + i * 20}" width="${x(p.t) - 44}" height="9" rx="4.5" fill="${i === k ? 'var(--pink)' : 'var(--pink-mid)'}"/>${p.e ? `<path d="M${x(p.t) - 5} ${12 + i * 20}l10 10m0-10l-10 10" stroke="var(--ink)" stroke-width="3"/>` : `<circle cx="${x(p.t)}" cy="${17 + i * 20}" r="5.5" fill="#fff" stroke="var(--blue)" stroke-width="3"/>`}</g>`).join('')}<path d="M44 196V330H388" fill="none" stroke="var(--ink-soft)" stroke-width="2"/>${k < 8 ? `<path d="M${x(P8[k].t)} 12V330" stroke="var(--pink)" stroke-dasharray="4 5"/>` : ''}<path d="${d}" fill="none" stroke="var(--blue)" stroke-width="4"/>${ce.map((p) => `<path d="M${x(p[0])} ${y(p[1]) - 7}v14" stroke="var(--blue)" stroke-width="3"/>`).join('')}${[0, 0.5, 1].map((v) => `<text x="38" y="${y(v) + 4}" text-anchor="end" style="font-size:13px">${v * 100}%</text>`).join('')}<text x="215" y="360" text-anchor="middle">Months since diagnosis</text></svg><p class="cap">✕ is a death. ○ is a censored patient, who left the study alive.</p>`;
      s1(8 - k);
      s2(formatNumber(s * 100) + '%');
      s3(miss);
      if (k < 8) {
        const p = P8[k],
          n = 8 - k,
          r = p.e ? s * (1 - 1 / n) : s,
          o = [];
        [p.e ? s : s * (1 - 1 / n), s - 1 / 8, s * (1 - 1 / (n + 1)), s * 0.5, 0].forEach((v) => {
          if (v >= 0 && o.length < 3 && [r, ...o].every((u) => Math.abs(u - v) > 0.004)) o.push(v);
        });
        c.ask(
          `Month ${p.t}: patient ${k + 1} ${p.e ? 'dies' : 'is censored'}. ${n} were at risk. Survival is now?`,
          [r, ...o].sort((a, b) => b - a).map((v) => [v, formatNumber(v * 100) + '%']),
          (v) => {
            if (lk) return;
            if (v !== r) {
              miss++;
              s3(miss);
              return c.no(
                p.e
                  ? `One of ${n} patients at risk died. Multiply the current ${formatNumber(s * 100)}% by (1 − 1/${n}).`
                  : 'This patient did not die. Censoring changes the number at risk, not the curve.',
                'think',
              );
            }
            s = r;
            p.e ? cu.push([p.t, s]) : ce.push([p.t, s]);
            k++;
            playSound('good');
            dr();
            if (k === 8)
              c.win(
                miss <= 1 ? 2 : 1,
                'Curve complete. It uses all 8 patients, including the 3 who left early.',
                1300,
              );
          },
        );
      } else c.ctl.querySelector('.askb').remove();
    };
    c.say(
      'Eight patients, sorted by follow-up time. Three left the study alive. What does the curve do at each point?',
      'think',
    );
    dr();
  },
});
