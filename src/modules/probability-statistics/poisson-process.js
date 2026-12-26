defineLesson({
  id: 'poisson-process',
  label: 'Arrivals',
  title: 'Events that come out of the blue',
  icon: '<path d="M4 24h32"/><path d="M8 24v-8M13 24v-8M24 24v-8M27 24v-8M34 24v-8"/>',
  idea: 'If events arrive independently at a constant rate, counts are <b>Poisson</b> and waiting times <b>exponential</b>. The process has no memory.',
  medical:
    'Emergency arrivals during a quiet period fit a Poisson process well. It tells how often two ambulances come within five minutes.',
  formula: 'N(t) ~ Poisson(λt)     P(T > t) = e^(−λt)',
  code: `import numpy as np
gaps = np.random.exponential(1 / 3, 10_000)   # rate 3 per hour
print(gaps.mean(), (gaps > 1).mean())         # 0.33, about 0.05`,
  reading: READ_STAT110,
  exercise: 'A unit gets 2 alarms per hour. What is the chance of 30 quiet minutes?',
  quiz: {
    question:
      'Buses arrive as a Poisson process every 10 minutes on average. You waited 8 minutes already. How long to go, on average?',
    options: ['10 minutes', '2 minutes', '5 minutes'],
    why: 'A Poisson process has no memory: at any moment, the expected wait for the next event is the same 10 minutes. The buses do not follow a timetable, so the 8 minutes you already waited do not count. The answer 2 would be right for buses on a fixed schedule.',
  },
  sections: [
    [
      'The model',
      `Events arrive one by one. Three assumptions:
- The rate λ is constant in time.
- Separate time intervals are independent.
- Two events never happen at exactly the same moment.
Examples: emergency calls, radioactive decay, mutations along a genome.`,
      checkQuestion(
        'Which arrivals fit badly?',
        'Passengers of a tour bus at a clinic',
        ['Emergency calls at night', 'Radioactive decays'],
        'Passengers of one bus arrive together, in one large group. A Poisson process needs events that come one at a time and do not depend on each other. Emergency calls and radioactive decays fulfil this well.',
      ),
    ],
    [
      'Counts',
      `The number of events in a time t is Poisson with mean λ·t.
= P(N = k) = (λt)ᵏ·e^(−λt)/k!
> 3 calls per hour, 2 hours: mean 6
> P(no call in 1 hour) = e⁻³ ≈ 0.05`,
      checkQuestion(
        'Rate 4 per hour. What is the mean number in 15 minutes?',
        '1',
        ['4', '0.25'],
        'The mean number is rate times time, in the same unit. 15 minutes are ¼ of an hour, so 4·¼ = 1 event. The value 4 belongs to a full hour.',
      ),
      barFigure({
        label: 'Poisson probabilities with mean 3',
        bars: [0, 1, 2, 3, 4, 5, 6].map((k) => [String(k), (3 ** k * Math.exp(-3)) / factorial(k)]),
      }),
    ],
    [
      'Waiting times',
      `"No event until t" means N(t) = 0, so
= P(T > t) = e^(−λt)
This is the exponential distribution with mean 1/λ.
> 3 per hour: mean waiting time 20 minutes`,
      checkQuestion(
        'Mean waiting time is 5 minutes. What is the rate per hour?',
        '12',
        ['5', '0.2'],
        'If one event comes every 5 minutes on average, then 60/5 = 12 of them fit into one hour. Rate and mean waiting time are inverses. The value 0.2 is the rate per minute, 1/5.',
      ),
    ],
    [
      'No memory',
      `= P(T > s + t | T > s) = P(T > t)
Having waited does not bring the next event closer. That is right for decays, but wrong for a human life: a 90-year-old does not have the same outlook as a newborn. For ageing we need hazards that rise, for example a Weibull distribution.`,
      checkQuestion(
        'Which lifetime has no memory?',
        'A radioactive atom',
        ['A hip implant', 'A person'],
        'An atom does not age: its chance to decay in the next hour is always the same, however long it has existed. An implant wears out and a person gets older, so for them the past does matter.',
      ),
    ],
    [
      'Merge and split',
      `- Merge: two independent processes with rates 2 and 3 give one with rate 5.
- Split: if each event is of type A with probability p, type A is a process with rate p·λ, independent of the others.
> 10 patients per hour, 20% need surgery: 2 surgeries per hour`,
      checkQuestion(
        'Walk-ins come with 6 per hour, ambulances with 2. What is the rate of all arrivals?',
        '8',
        ['4', '12'],
        'Two independent Poisson processes together form a new one, and the rates add: 6 + 2 = 8 arrivals per hour. Taking the average, 4, would give fewer arrivals than the walk-ins alone.',
      ),
    ],
    [
      'When data are more scattered',
      `In a Poisson distribution the variance equals the mean. Real counts often vary more (overdispersion), because the rate itself differs between days or patients. Then the negative binomial is used. RNA sequencing counts are the classic example.`,
      checkQuestion(
        'Counts have mean 10 and variance 40. What does it suggest?',
        'Overdispersion: not Poisson',
        ['A perfect Poisson', 'An error in the mean'],
        'For a Poisson distribution, variance and mean are equal, so a mean of 10 goes with a variance of 10. Here the variance is 4 times larger. Probably the rate itself changes from day to day or between patients.',
      ),
    ],
  ],
  problems: [
    () => {
      const l = randInt(2, 8),
        t = pick([0.5, 2, 3, 0.25]);
      return numberProblem(
        `${l} events per hour. What is the expected number in ${t} hours?`,
        l * t,
        `The expected number is rate times time: ${l} per hour, for ${t} hours, gives ${l}·${t} = ${fmt(l * t)}. ${t < 1 ? 'The time is shorter than an hour, so you expect fewer than in a full hour.' : 'The time is longer than an hour, so you expect more than in one hour.'}`,
        [l, l / t, l + t],
      );
    },
    () => {
      const l = pick([1, 2, 3]),
        t = pick([0.5, 1]);
      return numberProblem(
        `Rate ${l} per hour. What is the chance of no event in ${t} hour${t === 1 ? '' : 's'}?`,
        Math.exp(-l * t),
        `No event in time t has the probability e^(−λt). Here λt = ${l}·${t} = ${fmt(l * t)}, so e^(−${fmt(l * t)}) = ${fmt(Math.exp(-l * t), 3)}. The value ${fmt(1 - Math.exp(-l * t), 3)} is the opposite: at least one event.`,
        [1 - Math.exp(-l * t), 1 / (l + 1), (l * t) / 10],
        3,
      );
    },
    () => {
      const l = pick([2, 4, 5, 6, 10]);
      return numberProblem(
        `Rate ${l} per hour. What is the mean waiting time in minutes?`,
        60 / l,
        `The mean waiting time is 1/λ, so 1/${l} of an hour. In minutes: 60/${l} = ${fmt(60 / l)}. More events per hour mean a shorter wait. Multiplying 60 by ${l} would turn this around.`,
        [l, 60 * l, (l / 60) * 100],
      );
    },
    () => {
      const l = randInt(2, 8) * 5,
        p = pick([0.1, 0.2, 0.4]);
      return numberProblem(
        `${l} patients per hour, ${p * 100}% need an X-ray. How many X-rays per hour, on average?`,
        l * p,
        `Each patient needs an X-ray with probability ${p}, independently of the others. So the X-rays form a process of their own with the rate ${l}·${p} = ${fmt(l * p)} per hour. The other ${fmt(l - l * p)} patients per hour do not need one.`,
        [l - l * p, l, p * 100],
      );
    },
  ],
});
