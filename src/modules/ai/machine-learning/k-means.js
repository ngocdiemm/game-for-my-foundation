defineLesson({
  id: 'k-means',
  label: 'Cluster',
  title: 'Discover subtypes',
  icon: '<circle cx="13" cy="12" r="8"/><circle cx="28" cy="22" r="8"/><circle cx="13" cy="12" r="1"/><circle cx="28" cy="22" r="1"/>',
  goal: 'Drag the 4 centres to good starting points, then run k-means. Settling within 4 rounds earns full stars.',
  idea: '<b>k-means</b> is <b>unsupervised learning</b>: nobody provides labels. It repeats two steps, assigning each patient to the nearest centre and moving each centre to the mean of its group. The total distance never goes up, but the result can be a poor <b>local optimum</b>, so people run it from many starts (k-means++ picks them well). It always returns k groups, even when the data has none.',
  medical:
    'Researchers have clustered sepsis patients into subtypes that may respond differently to treatment. The hard part is showing that the groups are stable in other hospitals and useful for decisions.',
  formula: 'minimise J = Σᵢ ‖xᵢ − μ_c(i)‖²',
  code: `import numpy as np
C = X[np.random.choice(len(X), 4, replace=False)]
for _ in range(20):
    label = ((X[:, None] - C) ** 2).sum(-1).argmin(1)
    C = np.stack([X[label == j].mean(0) for j in range(4)])`,
  reading: [
    'Seymour et al. (2019), Clinical phenotypes for sepsis, JAMA',
    'https://pubmed.ncbi.nlm.nih.gov/31104070/',
  ],
  exercise:
    'Run k-means on pure random noise. Compare its silhouette score with real clusters. What would convince a reviewer?',
  quiz: {
    question: 'k-means gives you 4 clean-looking groups. What have you shown so far?',
    options: [
      'Only that the algorithm split the data into 4 parts',
      'That the disease has 4 subtypes',
      'That 4 is the best number of groups',
    ],
    why: 'k-means always returns k groups. You still need stability tests, external data and clinical differences.',
  },
  sections: [
    [
      'Learning without labels',
      `<b>Unsupervised learning</b> looks for structure when nobody gives you the answers. <b>Clustering</b> groups similar patients. <b>Dimensionality reduction</b>, like PCA, compresses many features into a few.`,
    ],
    [
      'k-means step by step',
      `- Choose the number of clusters k and place k centres.
- <b>Assign</b> each point to its nearest centre.
- <b>Update</b> each centre to the mean of its points.
- Repeat until nothing changes.
> Points on a line: 1, 2, 9, 10. Centres start at 1 and 2
> Assign: {1} and {2, 9, 10}. New centres 1 and 7
> Assign: {1, 2} and {9, 10}. New centres 1.5 and 9.5
> Nothing changes any more. Done`,
    ],
    [
      'What it minimises',
      `= J = Σ ‖ xᵢ − centre of its cluster ‖²
This is called <b>inertia</b>. Both steps can only lower J, so the algorithm always stops. But it may stop in a poor solution. Run it from several starts and keep the lowest J. The <b>k-means++</b> method spreads the starting centres out.`,
    ],
    [
      'How many clusters?',
      `J always falls when k grows, and with k = n it is 0. So do not just minimise it.
- <b>Elbow</b>: plot J against k and look for the bend.
- <b>Silhouette</b>: compares the distance to the own cluster with the distance to the next one. Near 1 is good.
- Ask whether the clusters mean something and appear again in new data.`,
    ],
    [
      'Limits',
      `k-means expects round clusters of similar size and is sensitive to outliers and scales. Alternatives:
- <b>Gaussian mixtures</b>: soft membership and oval shapes, fitted with the EM algorithm
- <b>Hierarchical clustering</b>: a tree of merges
- <b>DBSCAN</b>: dense regions of any shape, and it marks outliers`,
    ],
    [
      'A warning for medicine',
      `Clustering always returns clusters, even in pure noise. New "disease subtypes" need to be confirmed in an independent dataset and must differ in something that matters, such as survival or treatment response.`,
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 5),
        b = a + randInt(1, 3),
        d = b + randInt(5, 8),
        e = d + randInt(1, 4);
      return numberProblem(
        `One cluster holds the points ${a}, ${b}, ${d}, ${e}. Where does its centre move?`,
        (a + b + d + e) / 4,
        `The mean: ${a + b + d + e}/4 = ${fmt((a + b + d + e) / 4)}.`,
        [(b + d) / 2 + 0.25, (a + e) / 2 + 0.5],
      );
    },
    () => {
      const c = [randInt(0, 4), randInt(8, 12)],
        x = randInt(0, 14),
        t = Math.abs(x - c[0]);
      const X1 = t === Math.abs(x - c[1]) ? x + 1 : x,
        f = Math.abs(X1 - c[0]) < Math.abs(X1 - c[1]);
      return textProblem(
        `Centres at ${c[0]} and ${c[1]}. To which one does the point ${X1} belong?`,
        f ? `The centre at ${c[0]}` : `The centre at ${c[1]}`,
        [f ? `The centre at ${c[1]}` : `The centre at ${c[0]}`, 'Both'],
        `Distances: ${Math.abs(X1 - c[0])} and ${Math.abs(X1 - c[1])}.`,
      );
    },
    () => {
      const c = randInt(3, 6),
        p = [c - randInt(1, 2), c + randInt(1, 3)];
      return numberProblem(
        `A centre at ${c} has the points ${p.join(' and ')}. What does this cluster add to J?`,
        (p[0] - c) ** 2 + (p[1] - c) ** 2,
        `${(p[0] - c) ** 2} + ${(p[1] - c) ** 2} = ${(p[0] - c) ** 2 + (p[1] - c) ** 2}.`,
        [Math.abs(p[0] - c) + Math.abs(p[1] - c), p[0] + p[1]],
      );
    },
    () =>
      textProblem(
        'You increase k and J falls. Does that prove the larger k is better?',
        'No, J always falls when k grows',
        ['Yes, a lower J is always better', 'Yes, but only for even k', 'No, J should rise'],
        'With one cluster per point J is 0, and nothing was learned.',
      ),
  ],
  run(c) {
    const col = ['var(--pink)', 'var(--blue)', 'var(--peach)', 'var(--aqua)'],
      cs = shuffle([
        [0.2, 0.78],
        [0.34, 0.55],
        [0.78, 0.75],
        [0.66, 0.2],
      ]),
      D = cs.flatMap(([x, y]) =>
        Array.from(
          {
            length: 13,
          },
          () => ({
            x: clamp(x + gaussian() * 0.055, 0.03, 0.97),
            y: clamp(y + gaussian() * 0.055, 0.03, 0.97),
            a: -1,
          }),
        ),
      ),
      d2 = (p, q) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
    const asg = (D, C) => D.map((p) => C.reduce((b, q, i) => (d2(p, q) < d2(p, C[b]) ? i : b), 0)),
      mv = (D, C, a) =>
        C.map((q, i) => {
          const m = D.filter((_, j) => a[j] === i);
          return m.length
            ? {
                x: m.reduce((s, p) => s + p.x, 0) / m.length,
                y: m.reduce((s, p) => s + p.y, 0) / m.length,
              }
            : q;
        }),
      J = (C) => D.reduce((s, p) => s + Math.min(...C.map((q) => d2(p, q))), 0);
    let best = 1e9;
    for (let r = 0; r < 60; r++) {
      let C = shuffle(D).slice(0, 4);
      for (let i = 0; i < 25; i++) C = mv(D, C, asg(D, C));
      best = Math.min(best, J(C));
    }
    let C,
      n,
      ph,
      busy = 0;
    const p = createPlot(c, 'Inflammation score', 'Organ stress score'),
      st = c.stat('Rounds'),
      s2 = c.stat('Mean distance to centre');
    const dr = () => {
      p.draw(
        D.map(
          (q) =>
            (q.a < 0
              ? ''
              : `<path d="M${plotX(q.x)} ${plotY(q.y)}L${plotX(C[q.a].x)} ${plotY(C[q.a].y)}" stroke="${col[q.a]}" opacity=".35" stroke-width="1.5"/>`) +
            dot(plotX(q.x), plotY(q.y), 6, q.a < 0 ? '#c9a5b5' : col[q.a]),
        ).join('') +
          C.map(
            (q, i) =>
              `<g data-c="${i}" tabindex="0" role="button" aria-label="Centre ${i + 1}, use the arrow keys to move it" transform="translate(${plotX(q.x)} ${plotY(q.y)})" style="cursor:grab"><circle r="24" fill="transparent"/><path d="M0 17C-22-2-15-20 0-20S22-2 0 17Z" fill="${col[i]}" stroke="#fff" stroke-width="3"/><text y="1" text-anchor="middle" style="fill:#fff;font-size:13px">${i + 1}</text></g>`,
          ).join(''),
      );
      st(n);
      s2(
        Math.round(
          (D.reduce((s, q) => s + Math.sqrt(Math.min(...C.map((k) => d2(q, k)))), 0) / D.length) * 1000,
        ) / 1000,
      );
    };
    const nw = () => {
      c.stop();
      busy = 0;
      C = [0.38, 0.46, 0.54, 0.62].map((x) => ({
        x,
        y: 0.93,
      }));
      n = 0;
      D.forEach((q) => (q.a = -1));
      dr();
    };
    let dg = -1;
    p.svg.style.touchAction = 'none';
    const mvd = () => {
      n = 0;
      D.forEach((q) => (q.a = -1));
      dr();
    };
    p.svg.onpointerdown = (e) => {
      const t = e.target.closest('[data-c]');
      if (t && !busy) {
        dg = +t.dataset.c;
        p.svg.setPointerCapture(e.pointerId);
      }
    };
    p.svg.onpointermove = (e) => {
      if (dg >= 0) {
        const [x, y] = p.at(e);
        C[dg] = {
          x,
          y,
        };
        mvd();
      }
    };
    p.svg.onpointerup = p.svg.onpointercancel = () => (dg = -1);
    p.svg.onkeydown = (e) => {
      const t = e.target.closest('[data-c]'),
        d = {
          ArrowLeft: [-0.03, 0],
          ArrowRight: [0.03, 0],
          ArrowUp: [0, 0.03],
          ArrowDown: [0, -0.03],
        }[e.key];
      if (!t || !d || busy) return;
      e.preventDefault();
      const i = +t.dataset.c;
      C[i] = {
        x: clamp(C[i].x + d[0], 0, 1),
        y: clamp(C[i].y + d[1], 0, 1),
      };
      mvd();
      p.svg.querySelector(`[data-c="${i}"]`).focus();
    };
    c.btn(
      'Run k-means',
      () => {
        if (busy) return;
        busy = 1;
        n = 0;
        ph = 0;
        c.every(480, () => {
          const a = asg(D, C);
          if (!ph) {
            D.forEach((q, i) => (q.a = a[i]));
            n++;
            ph = 1;
            c.say(`Round ${n}: assign every patient to the nearest centre.`, 'think');
            return dr();
          }
          const N = mv(D, C, a),
            mvx = Math.max(...N.map((q, i) => d2(q, C[i])));
          C = N;
          ph = 0;
          c.say(`Round ${n}: move each centre to the mean of its group.`, 'think');
          dr();
          if (mvx < 1e-8) {
            c.stop();
            busy = 0;
            const k = J(C) / best;
            if (k < 1.06) c.win(n <= 4 ? 2 : 1, `Settled after ${n} rounds with four clear groups.`, 1200);
            else {
              playSound('bad');
              c.say(
                'The centres stopped, but this is a poor local optimum: one group is split, or two groups share a centre. Drag the centres and run again.',
                'sad',
              );
            }
          }
        });
      },
      1,
    );
    c.btn('Reset centres', () => nw());
    c.say(
      'These patients share one diagnosis, and nobody has labelled any subtypes. Drag the 4 centres to where you suspect groups.',
    );
    nw();
  },
});
