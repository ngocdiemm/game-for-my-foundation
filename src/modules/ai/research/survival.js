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
    why: 'After 2 years of follow-up you know only that the patient was alive then. The 5-year result is missing, and writing down "alive" would be a guess that makes survival look too good. Survival methods use the 2 known years and leave the rest open.',
  },
  sections: [
    [
      'Time until something happens',
      `How long until relapse, discharge or death? Two facts matter: <b>whether</b> the event happened and <b>when</b>. A plain classifier for "dead after 5 years" throws away the timing.`,
      checkQuestion(
        'Which two facts does survival data hold per patient?',
        'Time and whether the event happened',
        ['Age and sex', 'Mean and SD'],
        'One number is the time. The other fact says whether the event really happened or the observation just ended. Without it, "14 months" could mean a death or a move to another city. Age and sex can be extra inputs, but they are not the outcome.',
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
        'On the last day of contact the patient was alive, so the survival time is at least 14 months. What came later is unknown. This is right censoring. Writing down a death would be false, and "nothing" would waste 14 months of information.',
      ),
    ],
    [
      'The survival function',
      `S(t) = P(T > t) is the chance of being event-free beyond time t. It starts at 1 and can only fall.`,
      checkQuestion(
        'What can S(t) never do?',
        'Rise',
        ['Fall', 'Stay flat'],
        'S(t) is the share of patients who have not had the event up to time t. As time goes on, more of them can have it, but nobody can go back to "event-free". So the curve falls or stays flat.',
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
        'One of 4 patients dies, so the share 1 − 1/4 = 0.75 survives this moment. Multiply it by the survival so far: 0.8·0.75 = 0.6. Subtracting 0.25 from 0.8 gives 0.55, but the loss applies only to those who are still alive.',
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
        'The hazard is the risk of the event right now for someone who has not had it yet. A ratio of 0.5 cuts this risk in half at every moment. It does not say how many patients die in the end, or that they live twice as long.',
      ),
    ],
    [
      'Machine learning versions',
      `<b>DeepSurv</b> replaces w · x with a neural network, random survival forests use trees. Evaluate with the <b>C-index</b>: among pairs that can be compared, how often does the patient with the higher risk have the earlier event? 0.5 is chance, 1 is perfect. Check calibration at fixed times too.`,
      checkQuestion(
        'What does a C-index of 0.5 mean?',
        'Ranking by chance',
        ['Perfect ranking', 'Half of the patients died'],
        'The C-index looks at pairs of patients: did the one with the higher predicted risk have the event earlier? At 0.5 this is right in only half of the pairs, like tossing a coin. A perfect order gives 1. It does not count deaths.',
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
        `The hazard ratio compares the risk of the event at each moment, treated against untreated. ${h} is ${fmt(Math.abs(1 - h))} ${h < 1 ? 'below' : 'above'} 1, so the hazard is ${Math.round(Math.abs(1 - h) * 100)}% ${h < 1 ? 'lower' : 'higher'}. Only a ratio of 1 would mean no effect. It does not say how long patients live.`,
      );
    },
    () => {
      const eq = (v, digits = 2) => `${Math.abs(v - v.toFixed(digits)) < 1e-9 ? '=' : '≈'} ${fmt(v, digits)}`;

      const n = randInt(4, 10),
        s = pick([1, 0.8, 0.75, 0.9]);
      return numberProblem(
        `S = ${s} so far, ${n} patients are at risk, and 1 has an event. What is the new S?`,
        s * (1 - 1 / n),
        `Of ${n} patients at risk, ${n - 1} survive this moment, a share of ${n - 1}/${n} ${eq((n - 1) / n, 3)}. Multiply it by the survival so far: ${s}·${n - 1}/${n} ${eq(s * (1 - 1 / n))}. ${s < 1 ? `Do not subtract 1/${n} from ${s}, because the loss applies only to those who are still alive.` : 'S was still 1, so this first event alone sets the new value.'}`,
        [s, s - 1 / n === s * (1 - 1 / n) ? s / 2 : s - 1 / n, s / n],
      );
    },
    () => {
      const n = randInt(4, 10),
        s = pick([0.8, 0.75, 0.9, 0.6]);
      return numberProblem(
        `S = ${s}, and ${n} patients are at risk. One patient is censored. What is S now?`,
        s,
        `The censored patient left without an event, so nobody is lost to the event at this moment, and S stays at ${s}. Only the group at risk shrinks from ${n} to ${n - 1}. That makes the next event weigh more: 1/${n - 1} instead of 1/${n}.`,
        [s * (1 - 1 / n), s - 1 / n],
      );
    },
    () => {
      const n = randInt(6, 12),
        e = randInt(1, 3),
        c = randInt(1, 2);
      return numberProblem(
        `${n} patients start. ${e} ${e > 1 ? 'have' : 'has'} an event and ${c} ${c > 1 ? 'are' : 'is'} censored in the first month. How many are at risk in month 2?`,
        n - e - c,
        `At risk are only patients who are still being watched and have had no event yet. So take away both groups: ${n} − ${e} − ${c} = ${n - e - c}. Censored patients may be alive and well, but nobody would see a later event.`,
        [n - e, n - c, n],
      );
    },
  ],
});
