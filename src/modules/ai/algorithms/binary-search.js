defineLesson({
  id: 'binary-search',
  label: 'Search',
  title: 'Find the record',
  icon: '<circle cx="16" cy="14" r="9"/><path d="M23 21l9 9"/>',
  goal: 'Find the patient among 600 sorted records. 10 drawers or fewer earns full stars, 13 is the limit.',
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
    ],
    [
      'Arrays and indexes',
      `An <b>array</b> (a list in Python) stores items side by side. Every place has a number, its <b>index</b>, starting at 0. Jumping to index 500 takes the same time as jumping to index 0.
> a = [3, 8, 15, 21]: a[0] is 3, a[3] is 21, and the length is 4`,
    ],
    [
      'Linear search',
      `To find a value in an unsorted list you must check items one by one. In the worst case you check all n. For 1,000,000 records that is 1,000,000 checks.`,
    ],
    [
      'Binary search',
      `If the list is <b>sorted</b>, look at the middle. Too small? The target must be in the right half. Too large? In the left half. Every check removes half of the rest.
> Find 21 in [3, 8, 15, 21, 30, 42, 50]
> Middle is 21 at index 3. Found with 1 check
> Find 42: middle 21 is too small, keep [30, 42, 50]. Middle 42. Found with 2 checks
n can be halved about log₂(n) times. log₂(1,000,000) ≈ 20, so 20 checks are enough.`,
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
    ],
    [
      'Count loops to find Big-O',
      `> for i in range(n): work → O(n)
> for i in range(n): for j in range(n): work → O(n²)
> two loops one after the other → O(n + n) = O(n)
<b>Space</b> matters too. An attention matrix for n words needs n² numbers of memory, which is why long texts are expensive.`,
    ],
  ],
  problems: [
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
    () =>
      textProblem(
        'When does binary search fail?',
        'When the list is not sorted',
        ['When the list is very long', 'When the target is the first item', 'When all numbers are even'],
        'Throwing away half is only safe if the order tells you which half.',
      ),
  ],
  run(c) {
    let lo = 1,
      hi = 600,
      g = 100,
      n = 0;
    const p = c.stage.appendChild(createEl('div')),
      s1 = c.stat('Drawers opened'),
      s2 = c.stat('Records still possible');
    let op = [];
    const dr = () => {
      const x = (v) => 12 + (376 * (v - 1)) / 599;
      p.innerHTML = `<svg viewBox="0 0 400 270"><rect x="6" y="40" width="388" height="150" rx="14" fill="var(--peach)"/><rect x="12" y="48" width="376" height="134" rx="8" fill="var(--butter)"/>${Array.from(
        {
          length: 60,
        },
        (_, i) =>
          `<rect x="${13 + i * 6.26}" y="${56 + ((i * 7) % 5) * 4}" width="5" height="${126 - ((i * 7) % 5) * 4}" rx="1.5" fill="${['var(--pink-mid)', 'var(--blue)', 'var(--cream)', 'var(--blue)'][i % 4]}"/>`,
      ).join(
        '',
      )}<rect x="12" y="48" width="${Math.max(0, x(lo) - 12)}" height="134" fill="var(--ink)" opacity=".72"/><rect x="${x(hi)}" y="48" width="${Math.max(0, 388 - x(hi))}" height="134" fill="var(--ink)" opacity=".72"/>${op.map((v, i) => `<path d="M${x(v)} 48v134" stroke="var(--butter)" stroke-width="2"/>`).join('')}<path d="M${x(g)} 44l-9-16h18Z" fill="var(--pink)"/><path d="M${x(g)} 44v142" stroke="var(--pink)" stroke-width="3"/><text x="${clamp(x(g), 44, 356)}" y="22" text-anchor="middle">Record ${g}</text><text x="12" y="212">1</text><text x="388" y="212" text-anchor="end">600</text><text x="200" y="244" text-anchor="middle" style="font-size:16px">Possible range: ${lo} to ${hi}</text></svg>`;
      s1(n);
      s2(hi - lo + 1);
    };
    const set = c.slider('Drawer to open', 1, 600, 1, g, (v) => {
      g = v;
      dr();
    });
    c.btn(
      'Open drawer',
      () => {
        if (g < lo || g > hi)
          return c.no('That drawer is already ruled out. Stay inside the bright range.', 'think');
        n++;
        op.push(g);
        const a = g - lo,
          b = hi - g;
        if (!a && !b) {
          lo = hi = g;
          dr();
          return c.win(
            n <= 10 ? 2 : 1,
            `Found record ${g} after ${n} drawers. Linear search could have needed 600.`,
          );
        }
        if (a > b) {
          hi = g - 1;
          c.say('The patient comes before this record. ' + a + ' records are left.');
        } else {
          lo = g + 1;
          c.say('The patient comes after this record. ' + b + ' records are left.');
        }
        playSound('tap');
        dr();
        if (n >= 13) {
          c.no(
            'That was drawer 13, so the ward lost patience. A new search starts. Which drawer removes the most records, whatever the answer is?',
          );
          lo = 1;
          hi = 600;
          n = 0;
          op = [];
          dr();
        }
      },
      1,
    );
    c.btn('−1', () => set(Math.max(1, g - 1)));
    c.btn('+1', () => set(Math.min(600, g + 1)));
    c.btn('Start over', () => {
      lo = 1;
      hi = 600;
      n = 0;
      op = [];
      dr();
    });
    c.say(
      'The records are sorted by ID. Each drawer you open tells you whether the patient comes before or after it. Which drawer should you open first?',
      'think',
    );
    dr();
  },
});
