defineLesson({
  id: 'survival',
  label: 'Survival',
  title: 'Time to event',
  icon: '<path d="M6 5v24h28M6 8h8v6h7v7h7v4h6"/>',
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
      checkQuestion(
        'Which two facts does survival data hold per patient?',
        'Time and whether the event happened',
        ['Age and sex', 'Mean and SD'],
        'A time without an event is censored.',
      ),
    ],
    [
      'Censoring',
      `The study ends, or a patient moves away. You know that the patient lived at least 14 months, but not more. This is <b>right censoring</b>. Two common mistakes:
- Dropping censored patients
- Treating them as if the event had happened
Both make survival look worse than it is. We assume that censoring has nothing to do with the prognosis. If the sickest patients leave the study, the result is biased.`,
      checkQuestion(
        'A patient moves away after 14 months. What do you know?',
        'The patient lived at least 14 months',
        ['The patient died at 14 months', 'Nothing'],
        'This is right censoring.',
      ),
    ],
    [
      'The survival function',
      `S(t) = P(T > t) is the chance of being event-free beyond time t. It starts at 1 and can only fall.`,
      checkQuestion(
        'What can S(t) never do?',
        'Rise',
        ['Fall', 'Stay flat'],
        'Nobody becomes event-free again.',
      ),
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
      checkQuestion(
        'S was 0.8. At the next event time 1 of 4 patients at risk dies. What is S now?',
        '0.6',
        ['0.55', '0.25'],
        '0.8·(1 − 1/4).',
      ),
    ],
    [
      'Comparing groups: hazards',
      `The <b>hazard</b> is the risk of the event right now, given that it has not happened yet. The <b>log-rank test</b> compares two curves. The <b>Cox model</b> includes features:
= h(t | x) = h₀(t) · e^(w · x)
e^w is a <b>hazard ratio</b>. HR = 0.7 means a 30% lower hazard at any time. The model assumes that this ratio is constant over time, so check it.`,
      checkQuestion(
        'HR = 0.5 for a new drug. What does it mean?',
        'Half the hazard at any time',
        ['Half of the patients die', 'Patients live exactly twice as long'],
        'The Cox model compares the risk right now.',
      ),
    ],
    [
      'Machine learning versions',
      `<b>DeepSurv</b> replaces w · x with a neural network, random survival forests use trees. Evaluate with the <b>C-index</b>: among pairs that can be compared, how often does the patient with the higher risk have the earlier event? 0.5 is chance, 1 is perfect. Check calibration at fixed times too.`,
      checkQuestion(
        'What does a C-index of 0.5 mean?',
        'Ranking by chance',
        ['Perfect ranking', 'Half of the patients died'],
        'It works like an AUROC for times.',
      ),
    ],
  ],
  problems: [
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
});
