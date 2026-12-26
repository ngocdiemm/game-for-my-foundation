defineLesson({
  id: 'counting',
  label: 'Counting',
  title: 'How many ways are there?',
  icon: '<path d="M20 6v7M20 13 9 22M20 13l11 9M9 22l-5 8M9 22l5 8M31 22l-5 8M31 22l5 8"/>',
  idea: 'Count with three questions: do I <b>multiply</b> choices, does the <b>order</b> matter, may things <b>repeat</b>? Permutations care about order, combinations do not.',
  medical:
    'With 12 drugs there are 66 possible pairs and 220 triples. That is why interactions of many drugs are hard to test.',
  formula: 'n!     n!/(n − k)!     C(n, k) = n!/(k!·(n − k)!)',
  code: `from math import comb, perm, factorial
print(factorial(5), perm(12, 2), comb(12, 2))   # 120 132 66`,
  reading: READ_STAT110,
  exercise: 'In how many ways can 10 patients be split into two groups of 5?',
  quiz: {
    question: '23 people are in a room. How likely do two share a birthday?',
    options: ['About 51%', 'About 6%', 'About 23%'],
    why: 'What counts is pairs, not people. 23 people form 23·22/2 = 253 pairs, and each pair has a chance of 1/365 to match. The estimate 23/365 ≈ 6% only asks whether somebody shares one fixed birthday.',
  },
  sections: [
    [
      'Multiply the choices',
      `If you make one choice after another, multiply the numbers of options.
> 3 scanners, 4 time slots, 2 nurses: 3·4·2 = 24 schedules
> A DNA word of 5 letters: 4·4·4·4·4 = 4⁵ = 1,024`,
      checkQuestion(
        'How many DNA words with 3 letters exist?',
        '64',
        ['12', '81'],
        'DNA has 4 letters (A, C, G, T), and each of the 3 places can take any of them. Multiply the options: 4·4·4 = 64. Adding 4 + 4 + 4 = 12 is wrong, because each choice can be combined with every other.',
      ),
    ],
    [
      'Orderings',
      `n different things can be lined up in n! ways: n options for the first place, n − 1 for the second, and so on.
> 5 patients in a queue: 5·4·3·2·1 = 120
If only k of the n places are filled: n!/(n − k)!.
> First, second and third prize among 10: 10·9·8 = 720`,
      checkQuestion(
        'In how many orders can 4 patients be called?',
        '24',
        ['16', '10'],
        'There are 4 options for the first patient, then 3, then 2, then 1, because nobody is called twice. So 4·3·2·1 = 24. The result 16 = 4·4 does not follow this shrinking choice.',
      ),
    ],
    [
      'Choose without order',
      `A team of 3 has 3! = 6 orders, but it is one team. So divide:
= C(n, k) = n! / ( k!·(n − k)! )
> 3 of 10 people: 720/6 = 120 teams
Choosing 3 to take is the same as choosing 7 to leave: C(10, 3) = C(10, 7).`,
      checkQuestion(
        'How many pairs can be formed from 6 drugs?',
        '15',
        ['30', '12'],
        'The first drug can be any of 6, the second any of the other 5, which gives 30 ordered picks. But A with B is the same pair as B with A, so divide by 2: 30/2 = 15.',
      ),
    ],
    [
      'Repeated letters',
      `The word GATTACA has 7 letters, with A three times and T twice. Swapping equal letters changes nothing, so divide:
> 7!/(3!·2!) = 5,040/12 = 420 different words`,
      checkQuestion(
        'How many different words can be made from AAB?',
        '3',
        ['6', '2'],
        "Three different letters would have 3! = 6 orders. The two A's look the same, so swapping them gives no new word: 6/2 = 3. The words are AAB, ABA and BAA.",
      ),
    ],
    [
      'From counting to probability',
      `If all outcomes are equally likely, divide the counts.
> 20 patients, 4 of them at high risk. You draw 2.
> P(both high risk) = C(4, 2)/C(20, 2) = 6/190 ≈ 0.032`,
      checkQuestion(
        '5 balls, 2 are pink. You draw 2. P(both pink)?',
        '1/10',
        ['2/5', '4/25'],
        'There is C(2, 2) = 1 way to take both pink balls and C(5, 2) = 10 ways to take any two, so 1/10. The answer 4/25 = 2/5·2/5 would be right only if you put the first ball back.',
      ),
    ],
    [
      'The birthday surprise',
      `Count the opposite: all birthdays are different.
> P(no match among 23) = 365/365·364/365·...·343/365 ≈ 0.49
> So P(at least one match) ≈ 0.51
The reason is the number of pairs: 23·22/2 = 253. The same maths tells how soon two patients get the same random ID.`,
      checkQuestion(
        'Why is a match so likely?',
        'There are many pairs',
        ['Birthdays are not random', '23 is close to 365'],
        'Each person can match with every other person, and 23 people already form 253 pairs. The number of pairs grows roughly like n²/2, much faster than the number of people. Birthdays can be completely random for this.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(2, 5),
        b = randInt(2, 6),
        c = randInt(2, 4);
      return numberProblem(
        `${a} drugs, ${b} doses, ${c} schedules. How many treatment plans?`,
        a * b * c,
        `Every drug can be combined with every dose, and each of these with every schedule. So multiply the options: ${a}·${b}·${c} = ${a * b * c} plans. Adding them would only count the items on the list.`,
        [a + b + c, a * b],
      );
    },
    () => {
      const n = randInt(5, 10),
        k = randInt(2, 3);
      return numberProblem(
        `How many ways to choose ${k} of ${n} patients, without order?`,
        choose(n, k),
        `Picking in order gives ${k === 2 ? `${n}·${n - 1}` : `${n}·${n - 1}·${n - 2}`} = ${choose(n, k) * factorial(k)} ways. Each group of ${k} appears ${k}! = ${factorial(k)} times among them, once per order. So divide: ${choose(n, k) * factorial(k)}/${factorial(k)} = ${choose(n, k)}.`,
        [choose(n, k) * factorial(k), n * k],
      );
    },
    () => {
      const n = randInt(5, 9);
      return numberProblem(
        `Rank the best 2 of ${n} models (first and second place). How many results are possible?`,
        n * (n - 1),
        `Any of the ${n} models can be first, and then ${n - 1} are left for second place: ${n}·${n - 1} = ${n * (n - 1)}. Do not divide by 2 here, because "A before B" and "B before A" are different results.`,
        [(n * (n - 1)) / 2, n * n],
      );
    },
    () => {
      const n = randInt(5, 8),
        r = randInt(2, 3);
      return numberProblem(
        `${n} balls, ${r} are pink. You draw 2 at once. What is P(both pink)?`,
        choose(r, 2) / choose(n, 2),
        `Count the pairs. There ${r === 2 ? 'is 1 pink pair' : `are ${choose(r, 2)} pink pairs`} and C(${n}, 2) = ${choose(n, 2)} pairs in total, all equally likely. So P = ${choose(r, 2)}/${choose(n, 2)} = ${fmt(choose(r, 2) / choose(n, 2), 3)}. Using ${r}/${n} twice would assume that the first ball goes back.`,
        [(r * r) / n / n, r / n],
        3,
      );
    },
  ],
});
