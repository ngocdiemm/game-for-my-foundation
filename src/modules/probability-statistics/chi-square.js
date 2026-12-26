defineLesson({
  id: 'chi-square',
  label: 'Chi-square',
  title: 'Tests for tables of counts',
  icon: '<path d="M8 8h24v20H8ZM20 8v20M8 18h24"/><path d="M12 13h4M24 23h4"/>',
  idea: 'The <b>chi-square test</b> compares observed counts with those expected if nothing were going on. Risk ratio, risk difference and odds ratio say how large the effect is.',
  medical: 'Did side effects occur more often with the drug than with placebo? That is a 2 × 2 table.',
  formula: 'χ² = Σ (observed − expected)²/expected',
  code: `from scipy.stats import chi2_contingency
chi2, p, dof, expected = chi2_contingency([[30, 70], [15, 85]])
print(chi2, p, expected)`,
  reading: READ_OPENINTRO,
  exercise:
    'Compute the expected counts and χ² of the table in the code by hand (without continuity correction).',
  quiz: {
    question: 'A drug lowers a risk from 2 in 10,000 to 1 in 10,000. How should you report it?',
    options: ['With the absolute risks too', 'As "risk halved" only', 'As not worth mentioning'],
    why: 'A relative effect alone hides that 10,000 people must be treated to spare one.',
  },
  sections: [
    [
      'Expected counts',
      `Two groups with 100 patients each. Side effects: 30 with the drug, 10 with placebo. If the drug made no difference, both groups would share the overall rate of 40/200 = 20%.
= expected = row total · column total / all
> 100·40/200 = 20 in each group`,
      checkQuestion(
        'Row total 50, column total 20, 100 patients. What is the expected count?',
        '10',
        ['20', '70'],
        '50·20/100.',
      ),
    ],
    [
      'The statistic',
      `Compare each cell and add up:
> Observed 30, 70, 10, 90. Expected 20, 80, 20, 80
> χ² = 100/20 + 100/80 + 100/20 + 100/80 = 12.5
For a 2 × 2 table, values above 3.84 mean p < 0.05. So 12.5 is a clear difference.`,
      checkQuestion(
        'Observed equals expected in all cells. What is χ²?',
        '0',
        ['1', '3.84'],
        'No difference at all.',
      ),
    ],
    [
      'Degrees of freedom',
      `= df = (rows − 1)·(columns − 1)
If the margins are fixed, that many cells can be chosen freely. More cells mean more chance differences, so the limit grows: 3.84 for 1, 5.99 for 2, 9.49 for 4.
The test needs expected counts of about 5 or more. For smaller ones use Fisher's exact test.`,
      checkQuestion(
        'A table with 3 rows and 4 columns. How many degrees of freedom?',
        '6',
        ['12', '7'],
        '2·3.',
      ),
    ],
    [
      'Risk ratio and risk difference',
      `> Risk with the drug 30%, with placebo 10%
> Risk ratio 3, risk difference 20 percentage points
> Number needed to harm: 1/0.20 = 5
For a benefit the same number is called number needed to treat (NNT).`,
      checkQuestion(
        'A therapy lowers the risk from 10% to 6%. What is the NNT?',
        '25',
        ['4', '60'],
        '1/0.04.',
      ),
    ],
    [
      'Odds ratio',
      `= OR = (a·d)/(b·c)
> 30 with, 70 without against 10 with, 90 without
> OR = (30·90)/(70·10) = 3.86
Odds ratios come from logistic regression and case-control studies. For rare events they are close to the risk ratio. For common ones they look more dramatic: here 3.86 against 3.`,
      checkQuestion(
        'When are odds ratio and risk ratio almost equal?',
        'When the event is rare',
        ['When the event is common', 'Always'],
        'Then odds and risk are nearly the same number.',
      ),
    ],
    [
      'Does a distribution fit?',
      `The same formula checks one row of counts against a theory.
> 60 rolls of a die, expected 10 each
> Observed 8, 9, 12, 11, 6, 14
> χ² = (4 + 1 + 4 + 1 + 16 + 16)/10 = 4.2, limit for df = 5: 11.07
No reason to doubt the die.`,
      checkQuestion(
        'A die is rolled 120 times. What is the expected count per face?',
        '20',
        ['6', '12'],
        '120/6.',
      ),
    ],
  ],
  problems: [
    () => {
      const r = randInt(2, 8) * 10,
        c = randInt(2, 8) * 10;
      return numberProblem(
        `Row total ${r}, column total ${c}, 100 patients. Expected count?`,
        (r * c) / 100,
        `${r}·${c}/100.`,
        [(r + c) / 2, (r * c) / 1000, Math.min(r, c)],
      );
    },
    () => {
      const o = randInt(10, 30),
        e = pick([10, 20, 25]);
      return numberProblem(
        `Observed ${o}, expected ${e}. What does this cell add to χ²?`,
        (o - e) ** 2 / e,
        `(${o} − ${e})²/${e}.`,
        [(o - e) ** 2 + (o === e ? 1 : 0), Math.abs(o - e) / e, (o - e) ** 2 / o],
      );
    },
    () => {
      const a = pick([20, 30, 40]),
        b = pick([10, 15]);
      return numberProblem(
        `Risk ${a}% without and ${b}% with treatment. What is the NNT?`,
        100 / (a - b),
        `1/(0.${a} − 0.${b}).`,
        [a - b, a / b],
        1,
      );
    },
    () => {
      const a = randInt(2, 6) * 10,
        b = randInt(1, 4) * 10;
      return numberProblem(
        `Drug: ${a} ill, ${100 - a} healthy. Placebo: ${b} ill, ${100 - b} healthy. What is the odds ratio?`,
        (a * (100 - b)) / ((100 - a) * b),
        `(${a}·${100 - b})/(${100 - a}·${b}).`,
        [a / b, a / (100 - a)],
      );
    },
  ],
});
