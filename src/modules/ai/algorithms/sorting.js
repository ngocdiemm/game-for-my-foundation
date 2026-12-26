defineLesson({
  id: 'sorting',
  label: 'Sorting',
  title: 'Put things in order',
  icon: '<path d="M8 30V22M15 30V17M22 30V12M29 30V6"/>',
  idea: 'Simple sorting compares all pairs and needs <b>O(n²)</b>. <b>Merge sort</b> splits the list, sorts the halves and merges them, with <b>O(n log n)</b>. This is divide and conquer.',
  medical: 'A waiting list by urgency, a ranking of genes by effect, the ROC curve: all start by sorting.',
  formula: 'T(n) = 2·T(n/2) + n   ⇒   O(n log n)',
  code: `def merge_sort(a):
    if len(a) < 2: return a
    m = len(a) // 2
    x, y, out = merge_sort(a[:m]), merge_sort(a[m:]), []
    while x and y: out.append(x.pop(0) if x[0] <= y[0] else y.pop(0))
    return out + x + y`,
  reading: ['Open Data Structures (free book)', 'https://opendatastructures.org'],
  exercise: 'Sort [5, 2, 8, 1] with merge sort on paper and count the comparisons.',
  quiz: {
    question: 'You want to look up 5 values in an unsorted list of a million. Sort first?',
    options: ['No, 5 linear searches cost less', 'Yes, always', 'It makes no difference'],
    why: 'One linear search needs at most a million steps, so 5 searches need at most 5 million. Sorting alone costs about n·log₂(n) ≈ 20 million steps. Sorting pays off only when you search many times in the same list.',
  },
  sections: [
    [
      'Insertion sort',
      `Take the items one by one and slide each into its place among the earlier ones, like cards in your hand.
> [5, 2, 8, 1] → [2, 5, 8, 1] → [2, 5, 8, 1] → [1, 2, 5, 8]
In the worst case each item moves past all earlier ones: about n²/2 steps, O(n²). On a list that is almost sorted it is very quick.`,
      checkQuestion(
        'Which list is easiest for insertion sort?',
        'One that is almost sorted',
        ['One in reverse order', 'A random one'],
        'Insertion sort moves each item left until it fits. In a nearly sorted list, each item moves only a place or two, so there is little work. In reverse order, every item must pass all earlier ones, which is the worst case.',
      ),
    ],
    [
      'Merging',
      `Two sorted lists become one with a single pass: compare the first items, take the smaller one, repeat.
> [2, 5] and [1, 8]: take 1, then 2, then 5, then 8
For n items in total this needs fewer than n comparisons.`,
      checkQuestion(
        'Merge [1, 6] and [2, 3]. Which item comes third?',
        '3',
        ['6', '2'],
        'Always take the smaller of the two first items. That gives 1, then 2, then 3, then 6. So the third item is 3. The 2 comes second, and the 6 is left for last.',
      ),
    ],
    [
      'Merge sort',
      `- Cut the list into two halves.
- Sort each half in the same way.
- Merge the halves.
There are log₂(n) levels of cutting, and each level merges n items. So the work is n·log₂(n).
> n = 1,000,000: 20 million steps instead of 500 billion`,
      checkQuestion(
        'How many levels does merge sort need for 1,024 items?',
        '10',
        ['1,024', '32'],
        'Each level cuts the parts in half, until they hold a single item: 1,024, 512, 256, and so on down to 1. That takes 10 cuts, because 2¹⁰ = 1,024. The number of items is not the number of levels.',
      ),
    ],
    [
      'Quicksort',
      `Pick a pivot. Put smaller items to its left and larger ones to its right, then sort both sides. On average O(n log n) and quick in practice. With bad pivots, for example always the smallest item, it falls back to O(n²). A random pivot makes that very unlikely.`,
      checkQuestion(
        'What is the worst pivot?',
        'The smallest item',
        ['The middle value', 'A random item'],
        'A pivot should split the list into two halves of similar size. With the smallest item as pivot, one side is empty and the other still holds nearly everything. If this happens each time, the work grows to O(n²).',
      ),
    ],
    [
      'Can it be faster?',
      `n items have n! orders. Each comparison halves the possibilities at best, so at least log₂(n!) ≈ n·log₂(n) comparisons are needed. No comparison sort can beat that.
Whole numbers in a small range can be sorted by counting in O(n): no comparisons at all.`,
      checkQuestion(
        'You sort a million ages between 0 and 120. What is quickest?',
        'Count how often each age occurs',
        ['Insertion sort', 'Quicksort with a bad pivot'],
        'There are only 121 possible ages, from 0 to 120. Go through the list once, count each age, and write the ages out again in order. This takes about n steps, and no two patients are ever compared.',
      ),
    ],
    [
      'Stable sorting',
      `A stable sort keeps the order of equal items. So you can sort by name first, then by urgency, and patients with the same urgency stay in alphabetical order. Python's sorted() is stable.`,
      checkQuestion(
        'You need urgency first, and names in order within each urgency. How with a stable sort?',
        'Sort by name, then by urgency',
        ['Sort by urgency, then by name', 'One sort by name only'],
        'A stable sort keeps the earlier order when two items are equal. So sort by name first. The second sort, by urgency, then leaves equal urgencies in name order. The other way round, the names would decide and the urgencies would be scattered.',
      ),
    ],
  ],
  problems: [
    () => {
      const k = randInt(5, 12);
      return numberProblem(
        `How many levels does merge sort need for ${2 ** k} items?`,
        k,
        `Each level cuts the parts in half until single items are left. ${2 ** k} is 2 multiplied by itself ${k} times, so log₂(${2 ** k}) = ${k} levels are needed. The number of items itself tells how much work is done on each level.`,
        [2 ** k, k * 2, k * k === k ? k + 3 : k * k],
      );
    },
    () => {
      const k = randInt(3, 8);
      return numberProblem(
        `About how many steps are n·log₂(n) for n = ${2 ** k}?`,
        2 ** k * k,
        `First find the logarithm: 2 to the power ${k} is ${2 ** k}, so log₂(${2 ** k}) = ${k}. Then multiply: ${2 ** k}·${k} = ${2 ** k * k}. In merge sort this means ${k} levels with ${2 ** k} steps each.`,
        [4 ** k, 2 ** k, 2 ** k + k],
      );
    },
    () => {
      const a = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
      const s = [a[0], a[1]].sort((x, y) => x - y);
      return textProblem(
        `Insertion sort on [${a.join(', ')}]. What is the list after the second item is placed?`,
        `[${[...s, a[2], a[3]].join(', ')}]`,
        [
          `[${[...a].sort((x, y) => x - y).join(', ')}]`,
          `[${[s[1], s[0], a[2], a[3]].join(', ')}]`,
          `[${[...s, a[3], a[2]].join(', ')}]`,
        ],
        `Insertion sort puts the second item, ${a[1]}, into its place next to ${a[0]}. ${a[0] < a[1] ? 'It is larger, so nothing moves.' : 'It is smaller, so it slides to the front.'} The items ${a[2]} and ${a[3]} have not been touched yet, so they stay as they are. The full order comes only after all steps.`,
      );
    },
    () => {
      const n = pick([10, 20, 100]);
      return numberProblem(
        `How many pairs must a "compare all pairs" method look at for ${n} items?`,
        (n * (n - 1)) / 2,
        `Each of the ${n} items can be compared with ${n - 1} others, which makes ${n}·${n - 1} = ${n * (n - 1)}. This counts each pair twice, so divide by 2: ${(n * (n - 1)) / 2}. For large n this grows like n².`,
        [n * n, 2 * n],
      );
    },
  ],
});
