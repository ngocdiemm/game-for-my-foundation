defineLesson({
  id: 'dijkstra',
  label: 'Routes',
  title: 'Ambulance route',
  icon: '<path d="M6 28h12V16h10V6"/><circle cx="6" cy="28" r="2"/><circle cx="28" cy="6" r="3"/>',
  goal: 'Drive from the crash to the hospital. A normal block costs 1 minute, traffic costs 3. The fastest route earns full stars.',
  idea: "A city is a <b>graph</b>: blocks are nodes, streets are weighted edges. <b>Dijkstra's algorithm</b> always expands the cheapest node it has not finished yet. Once it takes the hospital out of the queue, no cheaper route can exist. <b>A*</b> adds an estimate of the remaining distance, so it expands fewer nodes. Nothing is learned here. The guarantee comes from systematic search with non-negative costs.",
  medical:
    'The same idea appears in ambulance dispatch, in tracing vessels through a scan as a cheapest path, and in finding links between drugs and diseases in knowledge graphs.',
  formula: 'dist[v] = min over neighbours u of ( dist[u] + w(u, v) )\nWith a binary heap: O((V + E) log V)',
  code: `import heapq
def dijkstra(graph, start):
    dist, heap = {start: 0}, [(0, start)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]: continue
        for v, w in graph[u]:
            if d + w < dist.get(v, float("inf")):
                dist[v] = d + w
                heapq.heappush(heap, (d + w, v))
    return dist`,
  reading: [
    'Dijkstra (1959), A note on two problems in connexion with graphs',
    'https://doi.org/10.1007/BF01386390',
  ],
  exercise:
    'Add a Manhattan-distance heuristic to turn the code into A*. Count how many nodes each version expands.',
  quiz: {
    question: "When does Dijkstra's guarantee break?",
    options: [
      'When some edges have negative cost',
      'When the graph has loops',
      'When two routes have equal cost',
    ],
    why: 'The algorithm assumes that a longer path never gets cheaper. Negative edges violate this. Bellman-Ford handles them.',
  },
  sections: [
    [
      'Graphs',
      `A <b>graph</b> has <b>nodes</b> (things) and <b>edges</b> (connections). Streets, blood vessels, molecules and social contacts are all graphs. Edges may have a direction and a <b>weight</b>, such as minutes.
- <b>Path</b>: a chain of edges from one node to another
- <b>Neighbour</b>: a node one edge away
- <b>Degree</b>: the number of edges at a node`,
    ],
    [
      'Storing a graph',
      `An <b>adjacency list</b> stores the neighbours of every node, which is good for sparse graphs. An <b>adjacency matrix</b> A has Aᵢⱼ = weight of the edge from i to j, and needs n² cells.`,
    ],
    [
      'Two ways to explore',
      `- <b>BFS</b> (breadth first) visits everything 1 step away, then 2 steps, and so on. It uses a <b>queue</b>: first in, first out. It finds the path with the fewest edges.
- <b>DFS</b> (depth first) goes as deep as possible, then backs up. It uses a <b>stack</b>: last in, first out.`,
    ],
    [
      'Dijkstra: shortest paths with weights',
      `- Set the distance of the start to 0 and all others to ∞.
- Take the unfinished node with the smallest distance. It is now final.
- For every neighbour: if going through this node is shorter, update its distance.
- Repeat until the target is final.
> Edges: S–A 4, S–B 1, B–A 2, A–T 5
> S = 0. Update A = 4, B = 1
> Take B (1): A = min(4, 1 + 2) = 3
> Take A (3): T = 3 + 5 = 8. Take T. The shortest path S–B–A–T costs 8`,
    ],
    [
      'Why it works',
      `When you take the node with the smallest distance, no detour can be shorter, because every other route already costs at least as much. This needs weights that are <b>not negative</b>.`,
    ],
    [
      'The priority queue',
      `Finding the smallest distance quickly needs a <b>heap</b>. It returns the minimum and accepts new items in O(log n). With a heap Dijkstra takes about O((V + E)·log V) for V nodes and E edges. If you add an estimate of the remaining distance, you get <b>A*</b>, the algorithm in many navigation systems.`,
    ],
  ],
  problems: [
    () => {
      const a = randInt(3, 9),
        b = randInt(1, 4),
        e = randInt(1, 4),
        t = randInt(1, 6),
        v = Math.min(a, b + e) + t;
      return numberProblem(
        `Edges: S–A ${a}, S–B ${b}, B–A ${e}, A–T ${t}. What is the shortest distance from S to T?`,
        v,
        `To A: min(${a}, ${b} + ${e}) = ${Math.min(a, b + e)}. Then + ${t} = ${v}.`,
        [Math.max(a, b + e) + t, a + b + e + t],
      );
    },
    () => {
      const q = pick([
        ['the path with the fewest edges in an unweighted graph', 'BFS'],
        ['the shortest path with positive weights', 'Dijkstra'],
        ['a path that goes as deep as possible first', 'DFS'],
      ]);
      return textProblem(
        `Which algorithm gives you ${q[1] === 'DFS' ? 'an exploration: ' + q[0] : q[0]}?`,
        q[1],
        ['BFS', 'Dijkstra', 'DFS', 'Binary search'],
        'BFS goes layer by layer, DFS goes deep, Dijkstra always takes the cheapest open node.',
      );
    },
    () => {
      const n = randInt(4, 9);
      return numberProblem(
        `An undirected graph has ${n} nodes, and every pair is connected. How many edges are there?`,
        (n * (n - 1)) / 2,
        `Each of ${n} nodes has ${n - 1} neighbours. Every edge was counted twice: ${n}·${n - 1}/2 = ${(n * (n - 1)) / 2}.`,
        [n * (n - 1), n * n, n],
      );
    },
    () =>
      textProblem(
        'Which condition does Dijkstra need to be correct?',
        'No edge has a negative weight',
        ['The graph has no cycles', 'All weights are equal', 'The graph is drawn on a grid'],
        'With a negative edge, a detour could later become cheaper than a node that is already final.',
      ),
  ],
  run(c) {
    const W = 8,
      H = 7;
    let m,
      best,
      path,
      dist,
      ord,
      lock = 0;
    const S = 0,
      G = W * H - 1,
      nb = (i) =>
        [i % W ? i - 1 : -1, i % W < W - 1 ? i + 1 : -1, i - W, i + W].filter(
          (j) => j >= 0 && j < W * H && m[j] !== 9,
        );
    const dij = () => {
      dist = Array(W * H).fill(1e9);
      const pr = [],
        done = new Set();
      ord = [];
      dist[S] = 0;
      for (;;) {
        let u = -1;
        for (let i = 0; i < W * H; i++)
          if (!done.has(i) && dist[i] < 1e9 && (u < 0 || dist[i] < dist[u])) u = i;
        if (u < 0) break;
        done.add(u);
        ord.push(u);
        if (u === G) break;
        for (const v of nb(u))
          if (dist[u] + m[v] < dist[v]) {
            dist[v] = dist[u] + m[v];
            pr[v] = u;
          }
      }
      if (dist[G] >= 1e9) return null;
      const r = [G];
      while (r[0] !== S) r.unshift(pr[r[0]]);
      return r;
    };
    do {
      m = Array.from(
        {
          length: W * H,
        },
        () => (random() < 0.24 ? 9 : random() < 0.27 ? 3 : 1),
      );
      m[S] = m[G] = 1;
      best = dij();
    } while (!best || dist[G] < 15);
    path = [S];
    const g = c.stage.appendChild(createEl('div', 'grid map'));
    g.style.gridTemplateColumns = `repeat(${W},minmax(0,1fr))`;
    g.setAttribute('role', 'group');
    g.tabIndex = 0;
    g.setAttribute('aria-label', 'City map, use the arrow keys to drive');
    const shopI =
        '<svg viewBox="0 0 40 40"><path d="M3 12h22v17H3Z" fill="#fff"/><path d="M25 17h7l6 7v5H25Z" fill="#fff"/><path d="M3 21h35v3H3Z" fill="var(--pink)"/><path d="M27 19h4l4 5h-8Z" fill="var(--blue-mid)"/><path d="M12 13h4v3h3v4h-3v3h-4v-3H9v-4h3Z" fill="var(--pink)"/><path d="M16 8h6v4h-6Z" fill="var(--blue)"/><circle cx="11" cy="30" r="4" fill="var(--ink)"/><circle cx="30" cy="30" r="4" fill="var(--ink)"/></svg>',
      homeI =
        '<svg viewBox="0 0 40 40"><path d="M6 8h28v28H6Z" fill="var(--blue-soft)"/><path d="M4 5h32v5H4Z" fill="var(--blue)"/><path d="M17 13h6v4h4v6h-4v4h-6v-4h-4v-6h4Z" fill="var(--pink)"/><path d="M16 29h8v7h-8Z" fill="var(--blue-mid)"/></svg>',
      fl =
        '<svg viewBox="0 0 40 40"><path d="M6 14h13v22H6Z" fill="#fff"/><path d="M21 5h13v31H21Z" fill="var(--pink-pale)"/><path d="M9 18h3v4H9ZM14 18h3v4h-3ZM9 26h3v4H9ZM14 26h3v4h-3ZM24 10h3v4h-3ZM29 10h3v4h-3ZM24 18h3v4h-3ZM29 18h3v4h-3ZM24 26h3v4h-3ZM29 26h3v4h-3Z" fill="#b83a68"/></svg>';
    g.innerHTML = m
      .map(
        (v, i) =>
          `<button tabindex="-1" data-i="${i}" class="${v === 9 ? 'w' : v === 3 ? 'c' : ''}" aria-label="${v === 9 ? 'building' : v === 3 ? 'traffic, 3 minutes' : 'street, 1 minute'}">${i === S ? shopI : i === G ? homeI : v === 9 ? fl : v === 3 ? 3 : ''}</button>`,
      )
      .join('');
    c.stage.append(
      createEl(
        'p',
        'cap',
        'Click or drag across neighbouring blocks, or use the arrow keys. Yellow blocks marked 3 are traffic. Buildings block the way.',
      ),
    );
    const B = [...g.children],
      st = c.stat('Minutes'),
      cost = () => path.slice(1).reduce((s, i) => s + m[i], 0),
      dr = () => {
        B.forEach((b, i) => b.classList.toggle('p', path.includes(i) && i !== G && i !== S));
        st(cost());
      };
    const step = (i) => {
      if (lock || m[i] === 9) return;
      const k = path.indexOf(i);
      if (k >= 0) path.length = k + 1;
      else if (nb(path.at(-1)).includes(i)) {
        path.push(i);
        playSound('tap');
      } else return;
      dr();
      if (i === G) fin();
    };
    const fin = () => {
      lock = 1;
      const mine = cost();
      c.say(
        'You arrived in ' + mine + ' minutes. Now watch Dijkstra: it always expands the cheapest block next.',
        'think',
      );
      let k = 0;
      c.every(55, () => {
        if (k < ord.length) {
          const i = ord[k++];
          B[i].classList.add('s');
          if (i !== S && i !== G) B[i].textContent = dist[i];
          return;
        }
        best.forEach((i) => B[i].classList.add('best'));
        c.stop();
        const p = dist[G] === mine;
        c.win(
          p ? 2 : 1,
          p
            ? `Your ${mine}-minute route is optimal. Dijkstra expanded ${ord.length} blocks to prove it.`
            : `You took ${mine} minutes. The fastest route takes ${dist[G]} (thick blue border).`,
          1500,
        );
      });
    };
    let dn = 0;
    const hit = (e) => {
      const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('.map button');
      if (b) step(+b.dataset.i);
    };
    g.onpointerdown = (e) => {
      dn = 1;
      hit(e);
    };
    let last = null;
    g.onpointermove = (e) => {
      if (!dn || !e.buttons) return;
      const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('.map button');
      if (b && b !== last) {
        last = b;
        step(+b.dataset.i);
      }
    };
    g.onpointerup = g.onpointercancel = () => {
      dn = 0;
      last = null;
    };
    g.onkeydown = (e) => {
      const d = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -W,
        ArrowDown: W,
      }[e.key];
      if (!d) return;
      e.preventDefault();
      const u = path.at(-1),
        v = u + d;
      if (v >= 0 && v < W * H && !(Math.abs(d) === 1 && ((u / W) | 0) !== ((v / W) | 0))) step(v);
    };
    c.say('The patient is waiting. Is a detour around the traffic worth it? Add up the minutes.');
    c.btn('Undo one block', () => {
      if (!lock && path.length > 1) {
        path.pop();
        dr();
      }
    });
    c.btn('Start over', () => {
      if (!lock) {
        path = [S];
        dr();
      }
    });
    dr();
  },
});
