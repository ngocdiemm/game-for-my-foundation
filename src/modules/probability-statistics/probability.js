defineLesson({
  id: 'probability',
  label: 'Events',
  title: 'Count the cases',
  icon: '<rect x="5" y="7" width="20" height="20" rx="4"/><circle cx="11" cy="13" r="1.500"/><circle cx="19" cy="21" r="1.500"/><path d="M28 10l6 3v14l-6 3"/>',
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
    why: 'It is easier to find the opposite first: no rain on both days has the chance 0.7·0.7 = 0.49. So rain on at least one day is 1 − 0.49 = 0.51. Adding 0.3 + 0.3 = 0.60 counts the case "rain on both days" twice.',
  },
  sections: [
    [
      'Outcomes and events',
      `Roll a die. The possible results 1, 2, 3, 4, 5, 6 are the <b>outcomes</b>. All of them together are the <b>sample space</b>. An <b>event</b> is a set of outcomes, like "even" = {2, 4, 6}.
If all outcomes are equally likely:
= P(event) = favourable outcomes / all outcomes
> P(even) = 3/6 = 0.5`,
      checkQuestion(
        'You roll a die. What is P(5 or 6)?',
        '1/3',
        ['1/6', '1/2'],
        'A die has 6 equally likely results, and two of them fit: 5 and 6. So P = 2/6 = 1/3. The answer 1/6 would be right for only one of the two numbers.',
      ),
    ],
    [
      'Three basic rules',
      `- A probability is between 0 (impossible) and 1 (certain).
- All outcomes together have probability 1.
- The <b>complement</b>: P(not A) = 1 − P(A).
> P(at least one six in 4 rolls) = 1 − P(no six) = 1 − (5/6)⁴ ≈ 0.52
"At least one" is nearly always easier through the complement.`,
      checkQuestion(
        'P(A) = 0.85. What is P(not A)?',
        '0.15',
        ['0.85', '1.85'],
        'A either happens or it does not, and there is nothing else. So both probabilities add up to 1: 1 − 0.85 = 0.15. A probability of 1.85 is impossible, because 1 already means certain.',
      ),
    ],
    [
      'Or: the union',
      `= P(A or B) = P(A) + P(B) − P(A and B)
You subtract the overlap because you counted it twice.
> 40% of patients have hypertension, 20% diabetes, 10% both
> P(at least one) = 0.4 + 0.2 − 0.1 = 0.5`,
      checkQuestion(
        'P(A) = 0.5, P(B) = 0.3, P(A and B) = 0.1. What is P(A or B)?',
        '0.7',
        ['0.8', '0.15'],
        'Adding gives 0.5 + 0.3 = 0.8, but the cases where both happen are now counted twice. Take them away once: 0.8 − 0.1 = 0.7. Multiplying to 0.15 would be a rule for "and", not for "or".',
      ),
    ],
    [
      'And: independence',
      `Two events are <b>independent</b> if one tells you nothing about the other. Only then you may multiply:
= P(A and B) = P(A)·P(B)
> Two dice: P(both six) = 1/6 · 1/6 = 1/36
In the example above 0.4 · 0.2 = 0.08, not 0.10. So hypertension and diabetes are <b>not</b> independent there.`,
      checkQuestion(
        'P(A) = 0.5, P(B) = 0.4, independent. What is P(A and B)?',
        '0.2',
        ['0.9', '0.1'],
        'B happens in 0.4 of all cases. A happens in half of these, because B does not change its chance: 0.5·0.4 = 0.2. Adding gives 0.9, but "both" can never be more likely than one of them alone.',
      ),
    ],
    [
      'Counting',
      `- Ordered choices multiply: 3 drugs and 4 doses give 12 combinations.
- n different things can be ordered in n! = n·(n − 1)·...·1 ways. 4! = 24.
- Choosing k from n without order:
= C(n, k) = n! / ( k!·(n − k)! )
> Choose 2 of 5 patients: 5!/(2!·3!) = 10 ways`,
      checkQuestion(
        'How many ways are there to choose 2 of 4 people?',
        '6',
        ['8', '12'],
        'You can pick the first person in 4 ways and the second in 3 ways, which makes 12 ordered picks. Anna and Ben is the same choice as Ben and Anna, so halve it: 12/2 = 6.',
      ),
    ],
    [
      'Where do probabilities come from?',
      `<b>Frequentists</b> read P as the long-run share of repeated experiments. <b>Bayesians</b> read P as a degree of belief that is updated by data. The rules of calculation are the same. Medicine and machine learning use both views.`,
      checkQuestion(
        'Who reads a probability as a degree of belief?',
        'Bayesians',
        ['Frequentists', 'Nobody'],
        'For a Bayesian, a probability says how strongly you believe something, and new data change it. A frequentist needs an experiment that can be repeated many times and reads P as the share of times something happens.',
      ),
    ],
  ],
  problems: [
    () => {
      const n = randInt(4, 8),
        k = randInt(2, 3);
      return numberProblem(
        `In how many ways can you choose ${k} of ${n} patients, if order does not matter?`,
        choose(n, k),
        `Use C(n, k) = n!/(k!·(n − k)!): ${n}!/(${k}!·${n - k}!) = ${choose(n, k)}. Picking in order would give ${choose(n, k) * factorial(k)} ways, but each group appears ${factorial(k)} times among them, once for each order.`,
        [n * k, choose(n, k) * factorial(k), n ** k],
      );
    },
    () => {
      const a = randInt(3, 6) / 10,
        b = randInt(2, 4) / 10,
        c = randInt(5, 15) / 100;
      return numberProblem(
        `P(A) = ${a}, P(B) = ${b}, P(A and B) = ${c}. What is P(A or B)?`,
        a + b - c,
        `Add both probabilities: ${a} + ${b} = ${fmt(a + b)}. The cases where both happen are now counted twice, so take ${c} away once: ${fmt(a + b)} − ${c} = ${fmt(a + b - c)}. Leaving this out gives a value that is too large.`,
        [a + b, a * b, a + b + c],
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
        `Independent events must fulfil P(A and B) = P(A)·P(B). Here the product is ${a}·${b} = ${fmt(a * b, 3)}. ${ind ? 'It equals the given value, so knowing one event does not change the chance of the other.' : `The given value is ${fmt(c, 3)}, so both happen together more often than they would by pure chance.`}`,
      );
    },
    () => {
      const p = pick([0.1, 0.2, 0.05]),
        n = randInt(2, 4);
      return numberProblem(
        `Each scan has a false alarm with probability ${p}, independently. What is the chance of at least one false alarm in ${n} scans?`,
        1 - (1 - p) ** n,
        `First find the chance of no false alarm at all. Each scan is fine with probability ${fmt(1 - p)}, so all ${n} are fine with ${fmt(1 - p)}<sup>${n}</sup> = ${fmt((1 - p) ** n, 3)}. The rest is 1 − ${fmt((1 - p) ** n, 3)} = ${fmt(1 - (1 - p) ** n, 3)}. Adding ${p} for each scan counts double alarms twice.`,
        [n * p, p ** n, (1 - p) ** n],
        3,
      );
    },
  ],
});
