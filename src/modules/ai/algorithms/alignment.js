defineLesson({
  id: 'alignment',
  label: 'DNA',
  title: 'Align two genes',
  icon: '<path d="M12 4c0 12 16 14 16 26M28 4c0 12-16 14-16 26M14 9h12M14 25h12M18 17h4"/>',
  idea: '<b>Dynamic programming</b> solves a big problem by storing the answers to small ones. Each cell holds the best score for aligning two prefixes. It depends on just three neighbours: diagonal (pair the letters), up and left (insert a gap). Trying every alignment would take exponential time. The table takes O(m·n). Walking back from the last cell gives the alignment itself.',
  medical:
    'This is the <b>Needleman-Wunsch</b> algorithm. Its relatives compare patient DNA with a reference genome to find variants, and compare proteins across species.',
  formula: 'S[i,j] = max( S[i−1,j−1] ± 1,  S[i−1,j] − 1,  S[i,j−1] − 1 )\nmatch +1, mismatch −1, gap −1',
  code: `import numpy as np
def score(a, b, match=1, mismatch=-1, gap=-1):
    S = np.zeros((len(a) + 1, len(b) + 1), int)
    S[:, 0] = gap * np.arange(len(a) + 1)
    S[0, :] = gap * np.arange(len(b) + 1)
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            d = match if a[i-1] == b[j-1] else mismatch
            S[i, j] = max(S[i-1, j-1] + d, S[i-1, j] + gap, S[i, j-1] + gap)
    return S`,
  reading: ['Needleman and Wunsch (1970), J Mol Biol', 'https://doi.org/10.1016/0022-2836(70)90057-4'],
  exercise:
    'Add the traceback that prints the alignment. Then change it to local alignment (Smith-Waterman) by never letting a score go below 0.',
  quiz: {
    question: 'Why is the table faster than testing every alignment?',
    options: [
      'Each sub-problem is solved once and reused',
      'It skips letters that do not match',
      'It only finds an approximate answer',
    ],
    why: 'Many alignments begin in the same way. The table stores the best score for each beginning once, and all longer alignments use it again. Nothing is left out or guessed, so the result is still the exact best score.',
  },
  sections: [
    [
      'Recursion',
      `A function that calls itself is <b>recursive</b>. It needs a <b>base case</b> that stops and a step that makes the problem smaller.
> factorial(n) = n·factorial(n − 1), with factorial(0) = 1
> factorial(3) = 3·2·1·1 = 6`,
      checkQuestion(
        'What does every recursion need?',
        'A base case',
        ['A loop', 'A sorted list'],
        'A function that calls itself needs a point where it stops, like factorial(0) = 1. Without this base case it would call itself for ever, until the memory is full. A loop is not needed, because the calls do the repeating.',
      ),
    ],
    [
      'The trap: doing the same work again',
      `The Fibonacci numbers are 1, 1, 2, 3, 5, 8... with F(n) = F(n − 1) + F(n − 2). A direct recursion computes F(3) again and again, and the number of calls explodes exponentially. If you <b>store</b> every result, each value is computed once and the work is O(n).`,
      checkQuestion(
        'Why is the direct Fibonacci recursion slow?',
        'It computes the same values again and again',
        ['Additions are slow', 'It uses too much text'],
        'To get F(5) it computes F(4) and F(3), but F(4) computes F(3) again, and so on. The number of calls grows exponentially. If you store each result, every number is computed only once and the work is O(n).',
      ),
    ],
    [
      'Dynamic programming',
      `That is the whole idea of <b>dynamic programming</b> (DP): split a problem into overlapping sub-problems, solve each one once and store it in a table. You need:
- a <b>state</b>: what does one cell mean?
- a <b>transition</b>: how does it follow from earlier cells?
- <b>base cases</b>: the first row and column`,
      checkQuestion(
        'What is a "state" in dynamic programming?',
        'What one cell of the table means',
        ['The final answer', 'The size of the input'],
        'The state says what one cell stands for, for example "best score for the first i and j letters". Only with this meaning can you say how a cell follows from earlier ones. The final answer is just one of the cells.',
      ),
    ],
    [
      'Comparing two sequences',
      `DNA is a text with 4 letters: A, C, G, T. Over generations letters change, vanish or are inserted. To compare two genes, we line them up and may insert gaps:
> G A T T A
> G – T C A
Score each column. Here we use match +1, mismatch −1, gap −1. This gives 1 − 1 + 1 − 1 + 1 = 1.`,
      checkQuestion(
        'Match +1, mismatch −1, gap −1. Three matches and one gap give...',
        '2',
        ['3', '4'],
        'Each match adds 1 and each gap takes 1 away: 3·1 − 1 = 2. The value 3 forgets the gap, and 4 counts the gap as a gain.',
      ),
    ],
    [
      'Needleman-Wunsch',
      `Let S(i, j) be the best score for the first i letters of A and the first j letters of B. The last column has only three options:
= S(i,j) = max of:
=    S(i−1, j−1) ± 1     pair both letters
=    S(i−1, j) − 1     gap in B
=    S(i, j−1) − 1     gap in A
> Diagonal 2, up 1, left 3, and the letters match
> Options: 2 + 1 = 3, 1 − 1 = 0, 3 − 1 = 2. The cell gets 3
The table has m·n cells, so the time is O(m·n). Walk back from the last cell to read the alignment.`,
      checkQuestion(
        'Diagonal 4, up 5, left 2, and the letters do not match. What goes in the cell?',
        '4',
        ['3', '5'],
        'Check the three ways into the cell. Diagonal with a mismatch: 4 − 1 = 3. From above with a gap: 5 − 1 = 4. From the left with a gap: 2 − 1 = 1. The largest is 4. Taking 5 forgets the cost of the gap.',
      ),
    ],
    [
      'Where else?',
      `Word error rate in speech recognition uses the same table (edit distance). So do the Viterbi algorithm for hidden Markov models and value iteration in reinforcement learning. Protein language models are trained on families of aligned sequences or compared with them.`,
      checkQuestion(
        'Which task uses the same table?',
        'Word error rate in speech recognition',
        ['Sorting a list', 'Computing a mean'],
        'To count the errors, you align the recognised words with the correct ones and look for the fewest insertions, deletions and changes. That is the same table as for DNA, with words in place of letters. Sorting and means need no alignment.',
      ),
    ],
  ],
  problems: [
    () => {
      const m = randInt(3, 7),
        x = randInt(0, 3),
        g = randInt(0, 3);
      return numberProblem(
        `An alignment has ${m} matches, ${x} mismatches and ${g} gaps. What is its score (+1, −1, −1)?`,
        m - x - g,
        `Matches add 1, mismatches and gaps each take 1 away: ${m} − ${x} − ${g} = ${fmt(m - x - g)}. Both kinds of errors must be counted, even if one of them is 0.`,
        [m - x, m - g, m],
      );
    },
    () => {
      const d = randInt(-2, 4),
        u = randInt(-2, 4),
        l = randInt(-2, 4),
        m = random() < 0.5,
        v = Math.max(d + (m ? 1 : -1), u - 1, l - 1);
      return numberProblem(
        `Diagonal = ${fmt(d)}, up = ${fmt(u)}, left = ${fmt(l)}. The two letters ${m ? 'match' : 'do not match'}. Scores: match +1, mismatch −1, gap −1. What is the new cell?`,
        v,
        `Work out all three ways. Diagonal: ${fmt(d)} ${m ? '+ 1' : '− 1'} = ${fmt(d + (m ? 1 : -1))}. Up: ${fmt(u)} − 1 = ${fmt(u - 1)}. Left: ${fmt(l)} − 1 = ${fmt(l - 1)}. The cell takes the best score, so the maximum: ${fmt(v)}. Compare only after adding the step, not before.`,
        [Math.max(d, u, l) + 1, Math.min(d + (m ? 1 : -1), u - 1, l - 1)],
      );
    },
    () => {
      const m = pick([100, 200, 1000]),
        n = pick([100, 300, 500]);
      return numberProblem(
        `How many cells must be filled for sequences of length ${m} and ${n} (without the first row and column)?`,
        m * n,
        `The table has one row for each letter of the first sequence and one column for each letter of the second: ${m}·${n} = ${(m * n).toLocaleString('en')} cells. Adding the lengths would only count the edges of the table. Each cell looks at just three neighbours.`,
        [m + n, Math.max(m, n) ** 2 + 1, (m * n) / 2],
      );
    },
    () =>
      textProblem(
        'When does dynamic programming help?',
        'When the same sub-problems appear many times',
        ['When sub-problems never repeat', 'When the input is random', 'Only for DNA'],
        'Dynamic programming stores each result so that it can be used again. This saves work only if the same small problem comes back. If all sub-problems are different, the table helps nothing. DNA is just one of many uses.',
      ),
  ],
});
