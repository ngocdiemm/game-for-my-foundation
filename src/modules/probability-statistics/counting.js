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
    why: 'There are 253 pairs, and each has a chance to match.',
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
        '4·4·4: four options at each place.',
      ),
    ],
    [
      'Orderings',
      `n different things can be lined up in n! ways: n options for the first place, n − 1 for the second, and so on.
> 5 patients in a queue: 5·4·3·2·1 = 120
If only k of the n places are filled: n!/(n − k)!.
> First, second and third prize among 10: 10·9·8 = 720`,
      checkQuestion('In how many orders can 4 patients be called?', '24', ['16', '10'], '4·3·2·1.'),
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
        '6·5/2, because the order in a pair does not matter.',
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
        '3!/2! = 3: AAB, ABA, BAA.',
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
        'C(2, 2)/C(5, 2) = 1/10.',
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
        'Pairs grow like n²/2.',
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
        `${a}·${b}·${c}.`,
        [a + b + c, a * b],
      );
    },
    () => {
      const n = randInt(5, 10),
        k = randInt(2, 3);
      return numberProblem(
        `How many ways to choose ${k} of ${n} patients, without order?`,
        choose(n, k),
        `C(${n}, ${k}) = ${choose(n, k)}.`,
        [choose(n, k) * factorial(k), n * k],
      );
    },
    () => {
      const n = randInt(5, 9);
      return numberProblem(
        `Rank the best 2 of ${n} models (first and second place). How many results are possible?`,
        n * (n - 1),
        `${n}·${n - 1}: here the order matters.`,
        [(n * (n - 1)) / 2, n * n],
      );
    },
    () => {
      const n = randInt(5, 8),
        r = randInt(2, 3);
      return numberProblem(
        `${n} balls, ${r} are pink. You draw 2 at once. What is P(both pink)?`,
        choose(r, 2) / choose(n, 2),
        `C(${r}, 2)/C(${n}, 2) = ${choose(r, 2)}/${choose(n, 2)}.`,
        [(r * r) / n / n, r / n],
        3,
      );
    },
  ],
});
