defineLesson({
  id: 'hashing',
  label: 'Hashing',
  title: 'Find anything in one step',
  icon: '<path d="M14 5 10 31M28 5l-4 26M6 13h28M5 23h28"/>',
  idea: 'A <b>hash function</b> turns a key into a place in a table. So a dictionary finds an entry in <b>O(1)</b> on average, however large it is.',
  medical:
    'Finding one patient by ID among ten million takes one step. Hashes also replace names by codes, but simple hashes of names can be guessed.',
  formula: 'place = hash(key) mod m',
  code: `counts = {}
for code in ['I10', 'E11', 'I10']:
    counts[code] = counts.get(code, 0) + 1
print(counts, 'E11' in counts)`,
  reading: ['Open Data Structures (free book)', 'https://opendatastructures.org'],
  exercise: 'Write a function that finds two numbers with a given sum in O(n), using a set.',
  quiz: {
    question: 'You remove duplicates from a million records. Which tool?',
    options: ['A hash set', 'Compare all pairs', 'Binary search without sorting'],
    why: 'Each record is checked in O(1), so the whole job is O(n).',
  },
  sections: [
    [
      'From key to place',
      `A table has m places. The hash function turns any key into a number, and the remainder modulo m is the place.
> Key 1234, m = 10: 1234 mod 10 = 4
> Key 87: place 7
To find a key, compute its place again and look there. No search.`,
      checkQuestion(
        'Table with 10 places, place = key mod 10. Where is key 358?',
        '8',
        ['3', '35'],
        'The remainder of 358 divided by 10.',
      ),
    ],
    [
      'Collisions',
      `Two keys can land on the same place: 14 and 24 both give 4. Two solutions:
- Chaining: each place holds a small list.
- Open addressing: take the next free place.
By the birthday effect, collisions come early: with 365 places, 23 keys are enough for a 50% chance.`,
      checkQuestion(
        'place = key mod 7. Which keys collide?',
        '10 and 17',
        ['10 and 11', '7 and 13'],
        'Both leave remainder 3.',
      ),
    ],
    [
      'Why O(1)?',
      `The load is n/m, the average number of keys per place. If it stays below about 1, each place holds only a few keys. When the table gets too full, it is rebuilt with twice the size. That is expensive but rare, so the average cost per insertion stays constant.`,
      checkQuestion(
        'What happens if all keys land on one place?',
        'Lookup becomes O(n)',
        ['Lookup stays O(1)', 'Keys are lost'],
        'The table is then just one long list.',
      ),
    ],
    [
      'Sets and dictionaries',
      `A set stores keys, a dictionary keys with values. Typical patterns:
- Count: how often does each diagnosis occur?
- Join: match two tables by patient ID.
- Remember results you already computed (memoisation).
A hash table has no order. If you need "all keys between 10 and 20", use a sorted list or a tree.`,
      checkQuestion(
        'Which question suits a hash table badly?',
        'All patients aged 60 to 70',
        ['Is ID 4711 known?', 'How often does code I10 occur?'],
        'Ranges need order.',
      ),
    ],
    [
      'Hashes for safety',
      `Cryptographic hashes such as SHA-256 cannot be run backwards in practice, and a tiny change of the input changes everything. They check that a file is unchanged.
But a hash of a name is no anonymisation: an attacker can hash a list of all names and compare. A secret key or random codes are needed.`,
      checkQuestion(
        'A dataset replaces names by their plain SHA-256 hash. Is it anonymous?',
        'No, names can be guessed and hashed',
        ['Yes, hashes cannot be reversed', 'Yes, if the file is large'],
        'The list of possible names is short.',
      ),
    ],
  ],
  problems: [
    () => {
      const m = randInt(5, 13),
        k = randInt(20, 200);
      return numberProblem(
        `place = key mod ${m}. Where is key ${k}?`,
        k % m,
        `${k} = ${Math.floor(k / m)}·${m} + ${k % m}.`,
        [Math.floor(k / m) === k % m ? m : Math.floor(k / m), k % 10 === k % m ? m - 1 : k % 10, m],
      );
    },
    () => {
      const m = pick([7, 9, 11]),
        a = randInt(1, m - 1),
        b = randInt(1, 3);
      return textProblem(
        `place = key mod ${m}. Which key collides with ${a + m}?`,
        String(a + m * (b + 1)),
        [String(a + m * (b + 1) + 1), String(a + m + m - 1), String(a + m + 2)],
        `Both leave the remainder ${a}.`,
      );
    },
    () => {
      const m = pick([100, 200, 500]),
        n = m * pick([0.5, 2, 3]);
      return numberProblem(`${n} keys in a table with ${m} places. What is the load?`, n / m, `${n}/${m}.`, [
        m / n === n / m ? 4 : m / n,
        n - m,
      ]);
    },
    () => {
      const [q, a, w] = pick([
        ['Is this patient ID already in the database?', 'Hash set', ['Sorted list with ranges', 'Heap']],
        ['Give me the next most urgent patient', 'Heap', ['Hash set', 'Unsorted list']],
        ['All lab values between 5 and 7', 'Sorted list', ['Hash set', 'Stack']],
      ]);
      return textProblem(
        `${q} Which structure fits best?`,
        a,
        w,
        'Exact lookups: hash. Smallest item: heap. Ranges: sorted order.',
      );
    },
  ],
});
