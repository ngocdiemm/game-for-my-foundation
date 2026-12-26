defineLesson({
  id: 'alignment',
  label: 'DNA',
  title: 'Align two genes',
  icon: '<path d="M12 4c0 12 16 14 16 26M28 4c0 12-16 14-16 26M14 9h12M14 25h12M18 17h4"/>',
  goal: 'Fill 12 cells with the best move each time. At most 2 mistakes earns full stars.',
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
    why: 'Many alignments share the same prefixes. Storing the prefix scores removes the repeated work and stays exact.',
  },
  sections: [
    [
      'Recursion',
      `A function that calls itself is <b>recursive</b>. It needs a <b>base case</b> that stops and a step that makes the problem smaller.
> factorial(n) = n·factorial(n − 1), with factorial(0) = 1
> factorial(3) = 3·2·1·1 = 6`,
    ],
    [
      'The trap: doing the same work again',
      `The Fibonacci numbers are 1, 1, 2, 3, 5, 8... with F(n) = F(n − 1) + F(n − 2). A direct recursion computes F(3) again and again, and the number of calls explodes exponentially. If you <b>store</b> every result, each value is computed once and the work is O(n).`,
    ],
    [
      'Dynamic programming',
      `That is the whole idea of <b>dynamic programming</b> (DP): split a problem into overlapping sub-problems, solve each one once and store it in a table. You need:
- a <b>state</b>: what does one cell mean?
- a <b>transition</b>: how does it follow from earlier cells?
- <b>base cases</b>: the first row and column`,
    ],
    [
      'Comparing two sequences',
      `DNA is a text with 4 letters: A, C, G, T. Over generations letters change, vanish or are inserted. To compare two genes, we line them up and may insert gaps:
> G A T T A
> G – T C A
Score each column. In our level: match +1, mismatch −1, gap −1. Here: 1 − 1 + 1 − 1 + 1 = 1.`,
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
    ],
    [
      'Where else?',
      `Word error rate in speech recognition uses the same table (edit distance). So do the Viterbi algorithm for hidden Markov models and value iteration in reinforcement learning. Protein language models are trained on families of aligned sequences or compared with them.`,
    ],
  ],
  problems: [
    () => {
      const d = randInt(-2, 4),
        u = randInt(-2, 4),
        l = randInt(-2, 4),
        m = random() < 0.5,
        v = Math.max(d + (m ? 1 : -1), u - 1, l - 1);
      return numberProblem(
        `Diagonal = ${fmt(d)}, up = ${fmt(u)}, left = ${fmt(l)}. The two letters ${m ? 'match' : 'do not match'}. Scores: match +1, mismatch −1, gap −1. What is the new cell?`,
        v,
        `Diagonal: ${fmt(d + (m ? 1 : -1))}. Up: ${fmt(u - 1)}. Left: ${fmt(l - 1)}. The maximum is ${fmt(v)}.`,
        [Math.max(d, u, l) + 1, Math.min(d + (m ? 1 : -1), u - 1, l - 1)],
      );
    },
    () => {
      const m = randInt(3, 7),
        x = randInt(0, 3),
        g = randInt(0, 3);
      return numberProblem(
        `An alignment has ${m} matches, ${x} mismatches and ${g} gaps. What is its score (+1, −1, −1)?`,
        m - x - g,
        `${m} − ${x} − ${g} = ${fmt(m - x - g)}.`,
        [m - x, m - g, m],
      );
    },
    () => {
      const m = pick([100, 200, 1000]),
        n = pick([100, 300, 500]);
      return numberProblem(
        `How many cells must be filled for sequences of length ${m} and ${n} (without the first row and column)?`,
        m * n,
        `${m}·${n} = ${(m * n).toLocaleString('en')}. Each cell needs only three comparisons.`,
        [m + n, Math.max(m, n) ** 2 + 1, (m * n) / 2],
      );
    },
    () =>
      textProblem(
        'When does dynamic programming help?',
        'When the same sub-problems appear many times',
        ['When sub-problems never repeat', 'When the input is random', 'Only for DNA'],
        'Storing results only saves work if you need them again.',
      ),
  ],
  run(c) {
    const [A, B] = shuffle([
        ['GATC', 'GTTAC'],
        ['ACGT', 'AGGTT'],
        ['TCAG', 'TGCAG'],
        ['CATG', 'CTTAG'],
      ])[0],
      m = A.length,
      n = B.length,
      S = Array.from(
        {
          length: m + 1,
        },
        (_, i) =>
          Array.from(
            {
              length: n + 1,
            },
            (_, j) => (i && j ? null : -(i + j)),
          ),
      );
    let i = 1,
      j = 1,
      k = 0,
      miss = 0,
      tr = {};
    const g = c.stage.appendChild(createEl('div', 'grid dp'));
    g.style.setProperty('--n', n + 2);
    const cap = c.stage.appendChild(createEl('p', 'cap')),
      s1 = c.stat('Cells filled'),
      s2 = c.stat('Mistakes');
    const cand = () => {
        const s = A[i - 1] === B[j - 1] ? 1 : -1;
        return {
          s,
          d: S[i - 1][j - 1] + s,
          u: S[i - 1][j] - 1,
          l: S[i][j - 1] - 1,
        };
      },
      f = (v) => (v == null ? '' : String(v).replace('-', '−'));
    const dr = () => {
      const on = i <= m;
      let h =
        '<span class="h"></span><span class="h">–</span>' +
        [...B].map((x) => `<span class="h">${x}</span>`).join('');
      for (let a = 0; a <= m; a++) {
        h += `<span class="h">${a ? A[a - 1] : '–'}</span>`;
        for (let b = 0; b <= n; b++)
          h += `<span class="${tr[a + ',' + b] ? 'tr' : on && a === i && b === j ? 'on' : on && ((a === i - 1 && (b === j - 1 || b === j)) || (a === i && b === j - 1)) ? 'src' : ''}">${on && a === i && b === j ? '?' : f(S[a][b])}</span>`;
      }
      g.innerHTML = h;
      s1(k + '/12');
      s2(miss);
      if (on)
        cap.innerHTML = `Pair <b>${A[i - 1]}</b> with <b>${B[j - 1]}</b>: ${A[i - 1] === B[j - 1] ? 'match, diagonal + 1' : 'mismatch, diagonal − 1'}. Up − 1 or left − 1 adds a gap. Pick the move with the highest result.`;
    };
    const adv = () => {
      const q = cand();
      S[i][j] = Math.max(q.d, q.u, q.l);
      if (++j > n) {
        j = 1;
        i++;
      }
    };
    const pick = (t) => {
      if (i > m || k >= 12) return;
      const q = cand(),
        b = Math.max(q.d, q.u, q.l);
      if (q[t] !== b) {
        miss++;
        c.no(
          `That move gives ${f(q[t])}, but another one gives more. Compare all three yellow cells.`,
          'think',
        );
        return dr();
      }
      adv();
      k++;
      playSound('tap');
      dr();
      if (k === 12) {
        c.say('You have the pattern. Mochi fills the rest and walks back along the best path.');
        c.every(180, () => {
          if (i <= m) {
            adv();
            return dr();
          }
          c.stop();
          let a = m,
            b = n,
            x = '',
            y = '';
          tr[a + ',' + b] = 1;
          while (a || b) {
            const s = a && b && (A[a - 1] === B[b - 1] ? 1 : -1);
            if (a && b && S[a][b] === S[a - 1][b - 1] + s) {
              a--;
              b--;
              x = A[a] + x;
              y = B[b] + y;
            } else if (a && S[a][b] === S[a - 1][b] - 1) {
              a--;
              x = A[a] + x;
              y = '–' + y;
            } else {
              b--;
              x = '–' + x;
              y = B[b] + y;
            }
            tr[a + ',' + b] = 1;
          }
          dr();
          cap.innerHTML = 'Best alignment, read along the blue path:';
          c.stage.append(createEl('pre', '', x.split('').join(' ') + '\n' + y.split('').join(' ')));
          c.win(miss <= 2 ? 2 : 1, `Best score ${f(S[m][n])}: ${x} aligned with ${y}.`, 1900);
        });
      }
    };
    c.btn('Diagonal ↖', () => pick('d'), 1);
    c.btn('Up ↑', () => pick('u'), 1);
    c.btn('Left ←', () => pick('l'), 1);
    c.say(
      'Two versions of a gene differ a little. Fill the table cell by cell, and the best alignment appears by itself.',
    );
    dr();
  },
});
