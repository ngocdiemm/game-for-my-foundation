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
    why: 'Dijkstra calls a node final as soon as it is the cheapest open one. This is safe only if going further can never make a path cheaper. A negative edge can do that. Loops and equal costs are no problem.',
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
        'The degree is defined as the number of edges at a node, so degree 3 means three edges. The value 6 would come up only if you counted both ends of each edge.',
      ),
    ],
    [
      'Storing a graph',
      `An <b>adjacency list</b> stores the neighbours of every node, which is good for sparse graphs. An <b>adjacency matrix</b> A has Aᵢⱼ = weight of the edge from i to j, and needs n² cells.`,
      checkQuestion(
        'A road map has a million crossings with about 4 roads each. How do you store it?',
        'Adjacency list',
        ['Adjacency matrix', 'A sorted array'],
        'Each crossing has only about 4 neighbours, so a list stores about 4 million entries. A matrix needs a cell for every pair of crossings: 10⁶·10⁶ = 10¹² cells, almost all empty. A sorted array does not show the connections.',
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
        'BFS first visits all nodes that are 1 edge away, then all that are 2 edges away, and so on. So it reaches the target for the first time with the fewest edges. DFS may run along a long path first.',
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
        'Every other open node already costs at least as much, and further edges cannot make a path cheaper. So this smallest distance is final. The nearest neighbour of the start is chosen only in the first round. Later choices may lie anywhere.',
      ),
    ],
    [
      'Why it works',
      `When you take the node with the smallest distance, no detour can be shorter, because every other route already costs at least as much. This needs weights that are <b>not negative</b>.`,
      checkQuestion(
        'Which weights break Dijkstra?',
        'Negative ones',
        ['Decimal ones', 'Very large ones'],
        'A finished node is never opened again, because Dijkstra assumes that a longer path cannot be cheaper. A negative weight breaks this: a later detour could still lower the cost. Large or decimal weights only change the numbers.',
      ),
    ],
    [
      'The priority queue',
      `Finding the smallest distance quickly needs a <b>heap</b>. It returns the minimum and accepts new items in O(log n). With a heap Dijkstra takes about O((V + E)·log V) for V nodes and E edges. If you add an estimate of the remaining distance, you get <b>A*</b>, the algorithm in many navigation systems.`,
      checkQuestion(
        'What does a heap return quickly?',
        'The smallest item',
        ['The middle item', 'The newest item'],
        'Dijkstra asks again and again for the open node with the smallest distance. A heap keeps the smallest item at the top, so reading it is immediate and removing it costs only O(log n). It does not keep track of the middle or the newest item.',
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
        q[1] === 'BFS'
          ? 'BFS visits all nodes 1 edge away, then 2, and so on. So the first time it reaches the target, it has used the fewest edges. DFS could find a much longer path first.'
          : q[1] === 'DFS'
            ? 'DFS follows one path as far as it goes and only then turns back to try another. BFS does the opposite and explores layer by layer. Dijkstra always continues with the cheapest open node.'
            : 'With weights, fewer edges are not always cheaper, so BFS is not enough. Dijkstra always takes the open node with the smallest total cost. This is safe because the weights are positive.',
      );
    },
    () =>
      textProblem(
        'Which condition does Dijkstra need to be correct?',
        'No edge has a negative weight',
        ['The graph has no cycles', 'All weights are equal', 'The graph is drawn on a grid'],
        'When a node is final, Dijkstra never looks at it again. With a negative edge, a later detour could still make it cheaper, and the result would be wrong. Cycles and different weights are allowed, and the graph need not be a grid.',
      ),
    () => {
      const n = randInt(4, 9);
      return numberProblem(
        `An undirected graph has ${n} nodes, and every pair is connected. How many edges are there?`,
        (n * (n - 1)) / 2,
        `Each of the ${n} nodes is connected to the ${n - 1} others, which gives ${n}·${n - 1} = ${n * (n - 1)} edge ends. Every edge has two ends and was counted twice. So divide by 2: ${(n * (n - 1)) / 2} edges.`,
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
        `There are two ways to A: directly for ${a}, or through B for ${b} + ${e} = ${b + e}. ${a < b + e ? 'The direct way is cheaper.' : a > b + e ? 'The detour through B is cheaper.' : 'Both cost the same.'} From A it is ${t} more to T: ${Math.min(a, b + e)} + ${t} = ${v}.`,
        [Math.max(a, b + e) + t, a + b + e + t],
      );
    },
  ],
});
