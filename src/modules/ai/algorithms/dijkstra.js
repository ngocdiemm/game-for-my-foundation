defineLesson({
  id: 'dijkstra',
  label: 'Routes',
  title: 'Ambulance route',
  icon: '<path d="M6 28h12V16h10V6"/><circle cx="6" cy="28" r="2"/><circle cx="28" cy="6" r="3"/>',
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
      checkQuestion(
        'How many edges touch a node with degree 3?',
        '3',
        ['6', '2'],
        'The degree counts the edges at a node.',
      ),
    ],
    [
      'Storing a graph',
      `An <b>adjacency list</b> stores the neighbours of every node, which is good for sparse graphs. An <b>adjacency matrix</b> A has Aᵢⱼ = weight of the edge from i to j, and needs n² cells.`,
      checkQuestion(
        'A road map has a million crossings with about 4 roads each. How do you store it?',
        'Adjacency list',
        ['Adjacency matrix', 'A sorted array'],
        'A matrix would need 10¹² cells, almost all empty.',
      ),
    ],
    [
      'Two ways to explore',
      `- <b>BFS</b> (breadth first) visits everything 1 step away, then 2 steps, and so on. It uses a <b>queue</b>: first in, first out. It finds the path with the fewest edges.
- <b>DFS</b> (depth first) goes as deep as possible, then backs up. It uses a <b>stack</b>: last in, first out.`,
      checkQuestion(
        'Which search finds the path with the fewest edges?',
        'BFS',
        ['DFS', 'Both always'],
        'BFS visits everything at distance 1, then 2, and so on.',
      ),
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
      checkQuestion(
        'Which node does Dijkstra finish next?',
        'The open node with the smallest distance',
        ['The nearest neighbour of the start', 'A random open node'],
        'Its distance can no longer improve.',
      ),
    ],
    [
      'Why it works',
      `When you take the node with the smallest distance, no detour can be shorter, because every other route already costs at least as much. This needs weights that are <b>not negative</b>.`,
      checkQuestion(
        'Which weights break Dijkstra?',
        'Negative ones',
        ['Decimal ones', 'Very large ones'],
        'A later detour could then still make a finished node cheaper.',
      ),
    ],
    [
      'The priority queue',
      `Finding the smallest distance quickly needs a <b>heap</b>. It returns the minimum and accepts new items in O(log n). With a heap Dijkstra takes about O((V + E)·log V) for V nodes and E edges. If you add an estimate of the remaining distance, you get <b>A*</b>, the algorithm in many navigation systems.`,
      checkQuestion(
        'What does a heap return quickly?',
        'The smallest item',
        ['The middle item', 'The newest item'],
        'Taking the minimum costs O(log n).',
      ),
    ],
  ],
  problems: [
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
    () =>
      textProblem(
        'Which condition does Dijkstra need to be correct?',
        'No edge has a negative weight',
        ['The graph has no cycles', 'All weights are equal', 'The graph is drawn on a grid'],
        'With a negative edge, a detour could later become cheaper than a node that is already final.',
      ),
    () => {
      const n = randInt(4, 9);
      return numberProblem(
        `An undirected graph has ${n} nodes, and every pair is connected. How many edges are there?`,
        (n * (n - 1)) / 2,
        `Each of ${n} nodes has ${n - 1} neighbours. Every edge was counted twice: ${n}·${n - 1}/2 = ${(n * (n - 1)) / 2}.`,
        [n * (n - 1), n * n, n],
      );
    },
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
  ],
});
