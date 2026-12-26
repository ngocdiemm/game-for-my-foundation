defineLesson({
  id: 'graph-networks',
  label: 'Graph nets',
  title: 'Learn from the neighbours',
  icon: '<path d="M9 9l12 9M31 8 21 18M21 18 11 29M21 18l11 9"/><circle cx="8" cy="8" r="3"/><circle cx="32" cy="7" r="3"/><circle cx="21" cy="18" r="3.500"/><circle cx="10" cy="30" r="3"/><circle cx="33" cy="28" r="3"/>',
  idea: 'Molecules, social contacts and brain regions are not tables or images. They are <b>graphs</b>: things (<b>nodes</b>) with links (<b>edges</b>) between them. A <b>graph neural network</b> lets each node collect messages from its neighbours, again and again, so that its vector also describes its surroundings.',
  medical:
    'Graph networks can predict from the structure of a molecule whether it may work against a bacterium or be toxic. Such a prediction only chooses what to test next. The experiment decides.',
  formula: 'hᵥ ← ReLU( W₁·hᵥ + W₂·mean of hᵤ over all neighbours u )',
  code: `import torch
def layer(H, A, W1, W2):        # A[i, j] = 1 if i and j are linked
    count = A.sum(1, keepdim=True).clamp(min=1)
    message = A @ H / count     # mean of the neighbours
    return torch.relu(H @ W1 + message @ W2)`,
  reading: [
    'Kipf and Welling (2016), Semi-Supervised Classification with Graph Convolutional Networks (paper)',
    'https://arxiv.org/abs/1609.02907',
  ],
  exercise:
    'Write down a chain of 6 nodes with the values 10, 0, 0, 0, 0, 0. Replace each value by the mean of itself and its neighbours, 1, 2 and 20 times. What do you see?',
  quiz: {
    question: 'A graph network with 30 layers gives almost the same vector for every node. What happened?',
    options: [
      'Over-smoothing: repeated averaging removed the differences',
      'Overfitting: it has memorised every node',
      'The nodes were listed in the wrong order',
    ],
    why: 'Every layer mixes a node with its neighbours. After many layers all nodes have mixed with almost the whole graph and look alike. Two to four layers are often enough. The order of the nodes has no effect in such a network.',
  },
  sections: [
    [
      'Data with links',
      `A <b>graph</b> has <b>nodes</b> (things) and <b>edges</b> (links between them).
- Molecule: atoms are nodes, bonds are edges.
- Infection: people are nodes, contacts are edges.
- Similar patients: patients are nodes, and an edge links two with similar records.
> Water, H–O–H: 3 nodes and 2 edges
> O has two neighbours, each H has one
An image has a fixed grid. In a graph each node can have a different number of neighbours, so a normal CNN does not fit.`,
      checkQuestion(
        'You describe a molecule as a graph. What are the edges?',
        'The bonds between atoms',
        ['The atoms', 'The weights of the atoms'],
        'Edges are links between things. In a molecule the things are atoms, so atoms are the nodes, and the bonds that hold them together are the edges. The weight of an atom is a property of a node.',
      ),
    ],
    [
      'Each node has features',
      `Links alone are not enough. Each node also carries a vector h with its <b>features</b>.
> Atom: type, charge, number of bonds
> Patient: age, blood pressure, lab values
All vectors together form a table with one row per node. A second table, the <b>adjacency matrix</b> A, holds the links: Aᵢⱼ = 1 if nodes i and j are linked, else 0.
The numbering of the nodes is arbitrary. Atom 1 could just as well be atom 7, and the result must not change.`,
      checkQuestion(
        'You number the atoms of the same molecule in another order. What should happen to the predicted toxicity?',
        'It stays the same',
        ['It changes a little', 'It is lower if carbon comes first'],
        'The numbers are only names that we give to the atoms. The molecule itself, its atoms and its bonds, is still the same. So a good graph network must give the same prediction for every numbering.',
      ),
    ],
    [
      'Pass messages',
      `One layer of a graph network has two steps for each node:
- <b>Collect</b>: take the vectors of all neighbours and combine them, for example by their mean.
- <b>Update</b>: mix this message with the node's own vector, using learned weights.
> Own value 2, neighbours 4 and 6, both weights 0.5
> Message: mean = 5
> New value: 0.5·2 + 0.5·5 = 3.5
All nodes do this at the same time and with the same weights. This is <b>message passing</b>.`,
      checkQuestion(
        'A node has the value 4, its neighbours 0 and 2. New value = 0.5·own + 0.5·mean of the neighbours. What is it?',
        '2.5',
        ['1', '3'],
        'The mean of the neighbours is (0 + 2)/2 = 1. Then mix: 0.5·4 + 0.5·1 = 2 + 0.5 = 2.5. The answer 1 forgets the own value, and 3 uses the sum of the neighbours, not their mean.',
      ),
      flowFigure({
        label: 'One layer of message passing',
        steps: [
          'vectors of the neighbours',
          'combine: sum, mean or max',
          'mix with the own vector',
          'new vector of the node',
        ],
      }),
    ],
    [
      'The order must not matter',
      `Neighbours have no first and last. So the combining step must give the same result in any order. <b>Sum</b>, <b>mean</b> and <b>max</b> do this.
> Neighbours 1, 5, 6 or 6, 1, 5: sum 12, mean 4, max 6
Each keeps something else. The sum notices how many neighbours there are. The mean does not:
> Neighbours 3, 3: mean 3, sum 6
> Neighbours 3, 3, 3: mean 3, sum 9
Writing the neighbours one after the other in a long vector would depend on the order.`,
      checkQuestion(
        'Node A has the neighbours 2, 2. Node B has 2, 2, 2, 2. Which way of combining sees a difference?',
        'Sum',
        ['Mean', 'Max'],
        'The sums are 4 and 8, so they differ. The mean is 2 for both nodes, and the largest value is also 2 for both. Only the sum shows that B has more neighbours.',
      ),
    ],
    [
      'More layers, longer reach',
      `After one layer a node knows its neighbours. After two it also knows their neighbours, because they passed on what they had heard. With k layers information travels k steps (<b>k hops</b>).
But each layer also averages. With too many layers all nodes become alike: <b>over-smoothing</b>.
> Two linked nodes: 0 and 10. Each keeps 3/4 of its value and takes 1/4 of the other
> After 1 layer: 2.5 and 7.5. After 2: 3.75 and 6.25
> After many layers: 5 and 5`,
      checkQuestion(
        'A chain of nodes: A–B–C–D. How many layers are needed before A knows something about D?',
        '3',
        ['1', '4'],
        'Information moves one edge per layer. From D it goes to C, then to B, then to A, which are 3 steps. The answer 4 counts the nodes, but only the edges between them matter.',
      ),
      graphFigure({
        label: 'Over-smoothing: the values of two linked nodes over 8 layers',
        x: [0, 8],
        y: [0, 10],
        curves: [[(t) => 5 + 5 * 0.5 ** t], [(t) => 5 - 5 * 0.5 ** t, 'var(--blue)']],
      }),
    ],
    [
      'Three kinds of questions',
      `At the end each node has a rich vector. What you do with it depends on the question.
- <b>Node task</b>: a label for each node. Which person in the contact network is infected?
- <b>Edge task</b>: a pair of nodes. Will these two drugs interact?
- <b>Graph task</b>: one answer for the whole graph. Is this molecule toxic? First combine all node vectors, for example by their mean. This is called <b>readout</b> or pooling.`,
      checkQuestion(
        'You want to predict whether a whole molecule dissolves in water. What do you do after the last layer?',
        'Combine the vectors of all atoms into one',
        ['Use the vector of the first atom', 'Predict one answer for each bond'],
        'The question is about the whole graph, so one vector must describe all atoms. Their mean or sum does this. There is no real first atom, because the numbering is arbitrary, and single bonds do not answer the question.',
      ),
    ],
  ],
  problems: [
    () => {
      const h = randInt(0, 9),
        nb = [randInt(0, 9), randInt(0, 9)],
        sum = nb[0] + nb[1],
        v = 0.5 * h + 0.25 * sum;
      return numberProblem(
        `A node has the value ${h}, its neighbours ${nb[0]} and ${nb[1]}. New value = 0.5·own + 0.5·mean of the neighbours. What is it?`,
        v,
        `First the message, the mean of the neighbours: (${nb[0]} + ${nb[1]})/2 = ${fmt(sum / 2)}. Then mix it with the own value: 0.5·${h} + 0.5·${fmt(sum / 2)} = ${fmt(v)}. Both the node itself and its neighbours count.`,
        [sum / 2, 0.5 * h + 0.5 * sum, h + sum / 2],
      );
    },
    () => {
      const nb = [randInt(1, 9), randInt(1, 9), randInt(1, 9)],
        sum = nb[0] + nb[1] + nb[2],
        [how, v, work] = pick([
          ['sum', sum, `add all three: ${nb.join(' + ')} = ${sum}`],
          ['mean', sum / 3, `add all three and divide by 3: ${sum}/3 = ${fmt(sum / 3)}`],
          ['maximum', Math.max(...nb), `take the largest of ${nb.join(', ')}, which is ${Math.max(...nb)}`],
        ]);
      return numberProblem(
        `The neighbours of a node have the values ${nb.join(', ')}. They are combined by their ${how}. What is the message?`,
        v,
        `For the ${how} we ${work}. The order of the neighbours makes no difference to this result, and that is what a graph needs, because its neighbours have no natural order.`,
        [sum, sum / 3, Math.max(...nb)],
      );
    },
    () => {
      const n = randInt(4, 9);
      return numberProblem(
        `${n} nodes form a chain. How many layers does a graph network need until the first node knows something about the last one?`,
        n - 1,
        `Information moves along one edge per layer. A chain of ${n} nodes has ${n - 1} edges between its ends, so ${n - 1} layers are needed. If you count the nodes, you get one too many.`,
        [n, 1, n - 2],
      );
    },
    () => {
      const [what, answer, why] = pick([
        [
          'whether a molecule is toxic',
          'Graph task',
          'The answer belongs to the whole molecule, so all node vectors are combined into one first.',
        ],
        [
          'which people in a contact network are infected',
          'Node task',
          'Each person is a node, and each person gets a separate answer.',
        ],
        [
          'whether two drugs in a drug network interact',
          'Edge task',
          'The answer belongs to a pair of nodes, so the vectors of both drugs are used together.',
        ],
        [
          'the function of each protein in a protein network',
          'Node task',
          'Each protein is a node, and each protein gets a separate answer.',
        ],
      ]);
      return textProblem(
        `A graph network predicts ${what}. What kind of task is this?`,
        answer,
        ['Node task', 'Edge task', 'Graph task'],
        `Ask what gets the label: a single thing, a pair, or everything together. ${why}`,
      );
    },
  ],
});
