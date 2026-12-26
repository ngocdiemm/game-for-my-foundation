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
    why: 'For each record, the set tells you in about one step whether you have seen it before. So a million records need about a million steps. Comparing all pairs would need about 500 billion comparisons.',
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
        '358 mod 10 is what is left after dividing by 10: 358 = 35·10 + 8, so the place is 8. The value 35 is the result of the division, not the remainder.',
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
        'Keys collide when they have the same remainder. 10 = 1·7 + 3 and 17 = 2·7 + 3, so both go to place 3. The remainders of 10 and 11 are 3 and 4, those of 7 and 13 are 0 and 6.',
      ),
    ],
    [
      'Why O(1)?',
      `The load is n/m, the average number of keys per place. If it stays below about 1, each place holds only a few keys. When the table gets too full, it is rebuilt with twice the size. That is expensive but rare, so the average cost per insertion stays constant.`,
      checkQuestion(
        'What happens if all keys land on one place?',
        'Lookup becomes O(n)',
        ['Lookup stays O(1)', 'Keys are lost'],
        'All keys then stand in one long list, and to find one you may have to check all n of them. The advantage of the table is gone. The keys are not lost, since a place can hold a list of them.',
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
        'A hash function spreads neighbouring values all over the table, so ages 60 and 61 may lie far apart. For a range you would have to check everything. Asking for one exact key is what a hash table does best.',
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
        'A hash cannot be calculated backwards, but that is not needed. An attacker hashes a list of common names and compares the results with the dataset. Equal hashes reveal the name. The number of records does not change this.',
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
        `Divide by ${m} and keep the remainder: ${k} = ${Math.floor(k / m)}·${m} + ${k % m}, so the place is ${k % m}. The places run from 0 to ${m - 1}. The number ${Math.floor(k / m)} only says how often ${m} fits into the key.`,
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
        `${a + m} leaves the remainder ${a} when divided by ${m}. Another key collides if it leaves the same remainder. ${a + m * (b + 1)} = ${b + 1}·${m} + ${a} does. In other words, the two keys differ by a multiple of ${m}.`,
      );
    },
    () => {
      const m = pick([100, 200, 500]),
        n = m * pick([0.5, 2, 3]);
      return numberProblem(
        `${n} keys in a table with ${m} places. What is the load?`,
        n / m,
        `The load is the average number of keys per place, so keys divided by places: ${n}/${m} = ${fmt(n / m)}. ${n / m < 1 ? 'Below about 1, lookups stay fast.' : 'Above about 1, several keys share a place and lookups get slower, so the table should grow.'}`,
        [m / n === n / m ? 4 : m / n, n - m],
      );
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
        a === 'Hash set'
          ? 'You ask for one exact key, and a hash set finds it in about one step, however large the database is. Order does not help here. A heap only gives quick access to its top item.'
          : a === 'Heap'
            ? 'A heap always keeps the most urgent item at the top and takes in new ones quickly. A hash set has no order, and in an unsorted list you would have to check every patient.'
            : 'In sorted order, all values from 5 to 7 stand side by side. You find the first one with binary search and read on. A hash set scatters neighbours, so you would have to check everything.',
      );
    },
  ],
});
