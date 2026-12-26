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
    why: 'Doubling n adds 1 to log₂ n. This is why logarithmic algorithms scale so well.',
  },
  sections: [
    [
      'What is an algorithm?',
      `An <b>algorithm</b> is an exact recipe: a finite list of steps that turns an input into an output. A computer follows it blindly, so every step must be clear. A <b>data structure</b> is a way to store data so that some steps become fast.`,
      checkQuestion(
        'What must an algorithm be?',
        'A finite list of clear steps',
        ['A computer program in Python', 'A formula'],
        'You could follow it by hand too.',
      ),
    ],
    [
      'Arrays and indexes',
      `An <b>array</b> (a list in Python) stores items side by side. Every place has a number, its <b>index</b>, starting at 0. Jumping to index 500 takes the same time as jumping to index 0.
> a = [3, 8, 15, 21]: a[0] is 3, a[3] is 21, and the length is 4`,
      checkQuestion('a = [4, 9, 2, 7]. What is a[2]?', '2', ['9', '7'], 'Indexes start at 0.'),
    ],
    [
      'Linear search',
      `To find a value in an unsorted list you must check items one by one. In the worst case you check all n. For 1,000,000 records that is 1,000,000 checks.`,
      checkQuestion(
        'A list has 5,000 unsorted items. What is the worst case for linear search?',
        '5,000 checks',
        ['12 checks', '2,500 checks'],
        'The item may be last, or missing.',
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
        'Without order, the middle tells you nothing about the halves.',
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
        'Keep the fastest growing term and drop the constant.',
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
        'n rounds with n steps each.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'When does binary search fail?',
        'When the list is not sorted',
        ['When the list is very long', 'When the target is the first item', 'When all numbers are even'],
        'Throwing away half is only safe if the order tells you which half.',
      ),
    () => {
      const n = pick([100, 500, 1000, 5000, 100000]);
      return numberProblem(
        `At most how many checks does binary search need for ${n.toLocaleString('en')} sorted records?`,
        searchSteps(n),
        `2<sup>${searchSteps(n)}</sup> = ${(2 ** searchSteps(n)).toLocaleString('en')} is the first power of two above ${n.toLocaleString('en')}.`,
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
        'Nested loops multiply, loops in sequence add, halving gives a logarithm, and constants are dropped.',
      );
    },
    () => {
      const k = pick([2, 3, 10]);
      return numberProblem(
        `An O(n²) program takes 1 second. How many seconds will it take for ${k} times more data?`,
        k * k,
        `(${k}n)² = ${k * k}·n², so about ${k * k} seconds.`,
        [k, 2 * k, k ** 3],
      );
    },
  ],
});
