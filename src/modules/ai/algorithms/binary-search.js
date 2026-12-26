defineLesson({
  id: 'binary-search',
  label: 'Search',
  title: 'Find the record',
  icon: '<circle cx="16" cy="14" r="9"/><path d="M23 21l9 9"/>',
  idea: '<b>Binary search</b> halves the search range at every step, so 600 sorted records need at most 10 checks. Linear search may need all 600. We write this growth as <b>O(log n)</b> against <b>O(n)</b>. Double the data and binary search needs just one more step. In this level the record always hides in the larger half, so luck cannot help you. That is what "worst case" means.',
  medical:
    'Hospital databases hold millions of rows. Indexes keep them sorted in tree structures, so a patient lookup takes milliseconds instead of a full scan.',
  formula: 'steps ≤ ⌈log₂(n + 1)⌉\n600 records → 10     1,000,000 records → 20',
  code: `def find(ids, target):
    lo, hi = 0, len(ids) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if ids[mid] == target: return mid
        if ids[mid] < target: lo = mid + 1
        else: hi = mid - 1
    return -1`,
  reading: [
    'MIT 6.006, Introduction to Algorithms (free course)',
    'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
  ],
  exercise:
    'Time <code>x in list</code> against <code>bisect</code> for 10³ to 10⁷ items and plot both on log axes.',
  quiz: {
    question:
      'The archive grows from 600 to 1,200 records. How many more steps does binary search need in the worst case?',
    options: ['One', 'Ten', 'Six hundred'],
    why: 'The first check halves the 1,200 records to about 600, and from there it needs the same steps as before. So doubling the data costs just one more step. In numbers: 10 steps for 600 records, 11 for 1,200.',
  },
  sections: [
    [
      'What is an algorithm?',
      `An <b>algorithm</b> is an exact recipe: a finite list of steps that turns an input into an output. A computer follows it blindly, so every step must be clear. A <b>data structure</b> is a way to store data so that some steps become fast.`,
      checkQuestion(
        'What must an algorithm be?',
        'A finite list of clear steps',
        ['A computer program in Python', 'A formula'],
        'An algorithm must end, and each step must be so clear that nobody has to guess. The language does not matter: a cooking recipe or a dosing rule on paper can be an algorithm too. Python is just one way to write it down.',
      ),
    ],
    [
      'Arrays and indexes',
      `An <b>array</b> (a list in Python) stores items side by side. Every place has a number, its <b>index</b>, starting at 0. Jumping to index 500 takes the same time as jumping to index 0.
> a = [3, 8, 15, 21]: a[0] is 3, a[3] is 21, and the length is 4`,
      checkQuestion(
        'a = [4, 9, 2, 7]. What is a[2]?',
        '2',
        ['9', '7'],
        'Counting starts at 0, so the places are a[0] = 4, a[1] = 9, a[2] = 2 and a[3] = 7. The answer 9 comes from starting to count at 1.',
      ),
    ],
    [
      'Linear search',
      `To find a value in an unsorted list you must check items one by one. In the worst case you check all n. For 1,000,000 records that is 1,000,000 checks.`,
      checkQuestion(
        'A list has 5,000 unsorted items. What is the worst case for linear search?',
        '5,000 checks',
        ['12 checks', '2,500 checks'],
        'In an unsorted list you have no hint where to look, so you check one item after the other. In the worst case the item is last or missing, and you need all 5,000 checks. 2,500 is the average if it is in the list.',
      ),
    ],
    [
      'Binary search',
      `If the list is <b>sorted</b>, look at the middle. Too small? The target must be in the right half. Too large? In the left half. Every check removes half of the rest.
> Find 21 in [3, 8, 15, 21, 30, 42, 50]
> Middle is 21 at index 3. Found with 1 check
> Find 42: middle 21 is too small, keep [30, 42, 50]. Middle 42. Found with 2 checks
n can be halved about log₂(n) times. log₂(1,000,000) ≈ 20, so 20 checks are enough.`,
      checkQuestion(
        'What does binary search need?',
        'A sorted list',
        ['A list of numbers only', 'A list with a power of 2 items'],
        'You compare with the middle and throw away one half. This is only safe if all smaller values are on one side and all larger ones on the other. Words can be sorted too, and any length of list works.',
      ),
    ],
    [
      'Big-O: how does work grow?',
      `<b>Big-O</b> describes the growth for large n. Drop constants and small terms: 3n + 20 is O(n).
- O(1): constant, like reading a[i] or a dictionary lookup (on average)
- O(log n): binary search
- O(n): one loop over the data
- O(n log n): good sorting algorithms
- O(n²): a loop inside a loop, like comparing all pairs
- O(2ⁿ): trying every subset, hopeless beyond n ≈ 40`,
      checkQuestion(
        'What is O(5n² + 100n)?',
        'O(n²)',
        ['O(n)', 'O(5n²)'],
        'For large n, n² grows much faster than n, so the term 100n soon hardly matters. The constant 5 is dropped as well, because Big-O describes only how the work grows. So O(5n² + 100n) is written as O(n²).',
      ),
    ],
    [
      'Count loops to find Big-O',
      `> for i in range(n): work → O(n)
> for i in range(n): for j in range(n): work → O(n²)
> two loops one after the other → O(n + n) = O(n)
<b>Space</b> matters too. An attention matrix for n words needs n² numbers of memory, which is why long texts are expensive.`,
      checkQuestion(
        'A loop over n patients runs inside a loop over n patients. What is the Big-O?',
        'O(n²)',
        ['O(2n)', 'O(n)'],
        'For each of the n patients in the outer loop, the inner loop does n steps. That makes n·n = n² steps. O(2n) would be two loops one after the other, not one inside the other.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'When does binary search fail?',
        'When the list is not sorted',
        ['When the list is very long', 'When the target is the first item', 'When all numbers are even'],
        'Binary search looks at the middle and throws away half of the list. If the list is not sorted, the target may be in the half you threw away. A long list or a target at the start is no problem.',
      ),
    () => {
      const n = pick([100, 500, 1000, 5000, 100000]);
      return numberProblem(
        `At most how many checks does binary search need for ${n.toLocaleString('en')} sorted records?`,
        searchSteps(n),
        `Each check halves the rest, so ask how often 2 must be multiplied by itself to pass the number of records. 2<sup>${searchSteps(n)}</sup> = ${(2 ** searchSteps(n)).toLocaleString('en')} is the first power of two above ${n.toLocaleString('en')}, so at most ${searchSteps(n)} checks are needed.`,
        [n / 2, Math.round(Math.sqrt(n)), searchSteps(n) + 5],
      );
    },
    () => {
      const q = pick([
        ['one loop over n items, constant work inside', 'O(n)'],
        ['a loop over n inside another loop over n', 'O(n²)'],
        ['n is halved in every step until 1 is left', 'O(log n)'],
        ['read one item by its index', 'O(1)'],
        ['two separate loops over n, one after the other', 'O(n)'],
      ]);
      return textProblem(
        `What is the running time? ${q[0][0].toUpperCase() + q[0].slice(1)}.`,
        q[1],
        ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'],
        q[1] === 'O(n²)'
          ? 'For each of the n rounds of the outer loop, the inner loop runs n times. So there are n·n = n² steps. Loops inside each other multiply, while loops one after the other only add.'
          : q[1] === 'O(log n)'
            ? 'Halving n again and again reaches 1 after about log₂ n steps. For n = 1,024 that is only 10 steps. O(n) would mean that you visit each item.'
            : q[1] === 'O(1)'
              ? 'The computer calculates the address from the index and jumps there directly. This takes the same time for 10 items as for a million, so the work does not grow with n.'
              : q[0].startsWith('two')
                ? 'The first loop takes n steps and the second another n, so 2n in total. Big-O drops the constant 2, which leaves O(n). It would be O(n²) only with one loop inside the other.'
                : 'The loop runs n times, and the work in each round is always the same. So twice as many items take twice as long. A square appears only if a second loop runs inside.',
      );
    },
    () => {
      const k = pick([2, 3, 10]);
      return numberProblem(
        `An O(n²) program takes 1 second. How many seconds will it take for ${k} times more data?`,
        k * k,
        `The work grows with the square of n. With ${k}n items it is (${k}n)² = ${k * k}·n², so ${k * k} times as much, and 1 second becomes ${k * k} seconds. Only an O(n) program would take ${k} seconds.`,
        [k, 2 * k, k ** 3],
      );
    },
  ],
});
