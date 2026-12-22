/* ---------- written lessons and practice problems for the 24 CS, AI and research levels ---------- */
const lg=n=>Math.ceil(Math.log2(n+1)),sgz=z=>F(sgm(z),3);
LES['binary-search']={s:[
['What is an algorithm?',`An <b>algorithm</b> is an exact recipe: a finite list of steps that turns an input into an output. A computer follows it blindly, so every step must be clear. A <b>data structure</b> is a way to store data so that some steps become fast.`],
['Arrays and indexes',`An <b>array</b> (a list in Python) stores items side by side. Every place has a number, its <b>index</b>, starting at 0. Jumping to index 500 takes the same time as jumping to index 0.
> a = [3, 8, 15, 21]: a[0] is 3, a[3] is 21, and the length is 4`],
['Linear search',`To find a value in an unsorted list you must check items one by one. In the worst case you check all n. For 1,000,000 records that is 1,000,000 checks.`],
['Binary search',`If the list is <b>sorted</b>, look at the middle. Too small? The target must be in the right half. Too large? In the left half. Every check removes half of the rest.
> Find 21 in [3, 8, 15, 21, 30, 42, 50]
> Middle is 21 at index 3. Found with 1 check
> Find 42: middle 21 is too small, keep [30, 42, 50]. Middle 42. Found with 2 checks
n can be halved about log₂(n) times. log₂(1,000,000) ≈ 20, so 20 checks are enough.`],
['Big-O: how does work grow?',`<b>Big-O</b> describes the growth for large n. Drop constants and small terms: 3n + 20 is O(n).
- O(1): constant, like reading a[i] or a dictionary lookup (on average)
- O(log n): binary search
- O(n): one loop over the data
- O(n log n): good sorting algorithms
- O(n²): a loop inside a loop, like comparing all pairs
- O(2ⁿ): trying every subset, hopeless beyond n ≈ 40`],
['Count loops to find Big-O',`> for i in range(n): work → O(n)
> for i in range(n): for j in range(n): work → O(n²)
> two loops one after the other → O(n + n) = O(n)
<b>Space</b> matters too. An attention matrix for n words needs n² numbers of memory, which is why long texts are expensive.`]],
d:[()=>{const n=pick([100,500,1000,5000,100000]);return NQ(`At most how many checks does binary search need for ${n.toLocaleString('en')} sorted records?`,lg(n),`2<sup>${lg(n)}</sup> = ${(2**lg(n)).toLocaleString('en')} is the first power of two above ${n.toLocaleString('en')}.`,[n/2,Math.round(Math.sqrt(n)),lg(n)+5])},
()=>{const q=pick([['one loop over n items, constant work inside','O(n)'],['a loop over n inside another loop over n','O(n²)'],['n is halved in every step until 1 is left','O(log n)'],['read one item by its index','O(1)'],['two separate loops over n, one after the other','O(n)']]);return TQ(`What is the running time? ${q[0][0].toUpperCase()+q[0].slice(1)}.`,q[1],['O(n)','O(n²)','O(log n)','O(1)'],'Nested loops multiply, loops in sequence add, halving gives a logarithm, and constants are dropped.')},
()=>{const k=pick([2,3,10]);return NQ(`An O(n²) program takes 1 second. How many seconds will it take for ${k} times more data?`,k*k,`(${k}n)² = ${k*k}·n², so about ${k*k} seconds.`,[k,2*k,k**3])},
()=>TQ('When does binary search fail?','When the list is not sorted',['When the list is very long','When the target is the first item','When all numbers are even'],'Throwing away half is only safe if the order tells you which half.')]};
LES.dijkstra={s:[
['Graphs',`A <b>graph</b> has <b>nodes</b> (things) and <b>edges</b> (connections). Streets, blood vessels, molecules and social contacts are all graphs. Edges may have a direction and a <b>weight</b>, such as minutes.
- <b>Path</b>: a chain of edges from one node to another
- <b>Neighbour</b>: a node one edge away
- <b>Degree</b>: the number of edges at a node`],
['Storing a graph',`An <b>adjacency list</b> stores the neighbours of every node, which is good for sparse graphs. An <b>adjacency matrix</b> A has Aᵢⱼ = weight of the edge from i to j, and needs n² cells.`],
['Two ways to explore',`- <b>BFS</b> (breadth first) visits everything 1 step away, then 2 steps, and so on. It uses a <b>queue</b>: first in, first out. It finds the path with the fewest edges.
- <b>DFS</b> (depth first) goes as deep as possible, then backs up. It uses a <b>stack</b>: last in, first out.`],
['Dijkstra: shortest paths with weights',`- Set the distance of the start to 0 and all others to ∞.
- Take the unfinished node with the smallest distance. It is now final.
- For every neighbour: if going through this node is shorter, update its distance.
- Repeat until the target is final.
> Edges: S–A 4, S–B 1, B–A 2, A–T 5
> S = 0. Update A = 4, B = 1
> Take B (1): A = min(4, 1 + 2) = 3
> Take A (3): T = 3 + 5 = 8. Take T. The shortest path S–B–A–T costs 8`],
['Why it works',`When you take the node with the smallest distance, no detour can be shorter, because every other route already costs at least as much. This needs weights that are <b>not negative</b>.`],
['The priority queue',`Finding the smallest distance quickly needs a <b>heap</b>. It returns the minimum and accepts new items in O(log n). With a heap Dijkstra takes about O((V + E)·log V) for V nodes and E edges. If you add an estimate of the remaining distance, you get <b>A*</b>, the algorithm in many navigation systems.`]],
d:[()=>{const a=ri(3,9),b=ri(1,4),e=ri(1,4),t=ri(1,6),v=Math.min(a,b+e)+t;return NQ(`Edges: S–A ${a}, S–B ${b}, B–A ${e}, A–T ${t}. What is the shortest distance from S to T?`,v,`To A: min(${a}, ${b} + ${e}) = ${Math.min(a,b+e)}. Then + ${t} = ${v}.`,[Math.max(a,b+e)+t,a+b+e+t])},
()=>{const q=pick([['the path with the fewest edges in an unweighted graph','BFS'],['the shortest path with positive weights','Dijkstra'],['a path that goes as deep as possible first','DFS']]);return TQ(`Which algorithm gives you ${q[1]==='DFS'?'an exploration: '+q[0]:q[0]}?`,q[1],['BFS','Dijkstra','DFS','Binary search'],'BFS goes layer by layer, DFS goes deep, Dijkstra always takes the cheapest open node.')},
()=>{const n=ri(4,9);return NQ(`An undirected graph has ${n} nodes, and every pair is connected. How many edges are there?`,n*(n-1)/2,`Each of ${n} nodes has ${n-1} neighbours. Every edge was counted twice: ${n}·${n-1}/2 = ${n*(n-1)/2}.`,[n*(n-1),n*n,n])},
()=>TQ('Which condition does Dijkstra need to be correct?','No edge has a negative weight',['The graph has no cycles','All weights are equal','The graph is drawn on a grid'],'With a negative edge, a detour could later become cheaper than a node that is already final.')]};
LES.alignment={s:[
['Recursion',`A function that calls itself is <b>recursive</b>. It needs a <b>base case</b> that stops and a step that makes the problem smaller.
> factorial(n) = n·factorial(n − 1), with factorial(0) = 1
> factorial(3) = 3·2·1·1 = 6`],
['The trap: doing the same work again',`The Fibonacci numbers are 1, 1, 2, 3, 5, 8... with F(n) = F(n − 1) + F(n − 2). A direct recursion computes F(3) again and again, and the number of calls explodes exponentially. If you <b>store</b> every result, each value is computed once and the work is O(n).`],
['Dynamic programming',`That is the whole idea of <b>dynamic programming</b> (DP): split a problem into overlapping sub-problems, solve each one once and store it in a table. You need:
- a <b>state</b>: what does one cell mean?
- a <b>transition</b>: how does it follow from earlier cells?
- <b>base cases</b>: the first row and column`],
['Comparing two sequences',`DNA is a text with 4 letters: A, C, G, T. Over generations letters change, vanish or are inserted. To compare two genes, we line them up and may insert gaps:
> G A T T A
> G – T C A
Score each column. In our level: match +1, mismatch −1, gap −1. Here: 1 − 1 + 1 − 1 + 1 = 1.`],
['Needleman-Wunsch',`Let S(i, j) be the best score for the first i letters of A and the first j letters of B. The last column has only three options:
= S(i,j) = max of:
=    S(i−1, j−1) ± 1     pair both letters
=    S(i−1, j) − 1     gap in B
=    S(i, j−1) − 1     gap in A
> Diagonal 2, up 1, left 3, and the letters match
> Options: 2 + 1 = 3, 1 − 1 = 0, 3 − 1 = 2. The cell gets 3
The table has m·n cells, so the time is O(m·n). Walk back from the last cell to read the alignment.`],
['Where else?',`Word error rate in speech recognition uses the same table (edit distance). So do the Viterbi algorithm for hidden Markov models and value iteration in reinforcement learning. Protein language models are trained on families of aligned sequences or compared with them.`]],
d:[()=>{const d=ri(-2,4),u=ri(-2,4),l=ri(-2,4),m=R()<.5,v=Math.max(d+(m?1:-1),u-1,l-1);return NQ(`Diagonal = ${F(d)}, up = ${F(u)}, left = ${F(l)}. The two letters ${m?'match':'do not match'}. Scores: match +1, mismatch −1, gap −1. What is the new cell?`,v,`Diagonal: ${F(d+(m?1:-1))}. Up: ${F(u-1)}. Left: ${F(l-1)}. The maximum is ${F(v)}.`,[Math.max(d,u,l)+1,Math.min(d+(m?1:-1),u-1,l-1)])},
()=>{const m=ri(3,7),x=ri(0,3),g=ri(0,3);return NQ(`An alignment has ${m} matches, ${x} mismatches and ${g} gaps. What is its score (+1, −1, −1)?`,m-x-g,`${m} − ${x} − ${g} = ${F(m-x-g)}.`,[m-x,m-g,m])},
()=>{const m=pick([100,200,1000]),n=pick([100,300,500]);return NQ(`How many cells must be filled for sequences of length ${m} and ${n} (without the first row and column)?`,m*n,`${m}·${n} = ${(m*n).toLocaleString('en')}. Each cell needs only three comparisons.`,[m+n,Math.max(m,n)**2+1,m*n/2])},
()=>TQ('When does dynamic programming help?','When the same sub-problems appear many times',['When sub-problems never repeat','When the input is random','Only for DNA'],'Storing results only saves work if you need them again.')]};
LES.triage={s:[
['What is artificial intelligence?',`<b>AI</b> is the broad goal of making machines do tasks that seem to need intelligence. <b>Machine learning</b> is one way: learn from data instead of written rules. <b>Deep learning</b> is machine learning with many-layered neural networks. Each is a part of the one before.`],
['Rule-based systems',`Early medical AI consisted of <b>if-then rules</b> written by experts.
> IF oxygen saturation is below 90% THEN red
> ELSE IF heart rate is above 130 THEN red
> ELSE IF pain is above 7 THEN yellow
> ELSE green
The order matters: the first rule that fires decides. MYCIN used hundreds of such rules for infections in the 1970s.`],
['Logic you need',`- <b>AND</b>: true only if both parts are true
- <b>OR</b>: true if at least one part is true
- <b>NOT</b>: flips true and false
- NOT (A AND B) = (NOT A) OR (NOT B). This is De Morgan's law.
> Fever = true, cough = false: fever AND cough = false, fever OR cough = true`],
['Strengths and weaknesses',`- Rules are easy to read, check and explain.
- They need no training data.
- But the world has too many exceptions, and rules start to contradict each other.
- Nobody can write rules for the pixels of an X-ray.`],
['From rules to learning',`Which threshold is best, 90% or 92%? You can try many values on past patients and keep the best one. At that moment you are doing <b>machine learning</b>. A <b>decision tree</b> learns a whole set of if-then questions this way. A <b>random forest</b> lets hundreds of trees vote. <b>Gradient boosting</b> adds small trees that fix earlier errors. On tables of clinical data, boosted trees are still very hard to beat.`],
['Purity: how a tree chooses',`A good question splits patients into groups that are as pure as possible. One measure is the Gini impurity of a group with a share p of sick patients:
= Gini = 2·p·(1 − p)
> p = 0.5 gives 0.5, the worst mix. p = 0 or 1 gives 0, a pure group`]],
d:[()=>{const o=ri(85,98),h=ri(80,150),p=ri(0,10),a=o<90||h>130?'Red':p>7?'Yellow':'Green';return TQ(`Rules: IF oxygen < 90 OR heart rate > 130 THEN red. ELSE IF pain > 7 THEN yellow. ELSE green.<br>Patient: oxygen ${o}, heart rate ${h}, pain ${p}. Which colour?`,a,['Red','Yellow','Green'],'Go through the rules from top to bottom and stop at the first one that is true.')},
()=>{const a=R()<.5,b=R()<.5,q=pick([['A AND B',a&&b],['A OR B',a||b],['A AND NOT B',a&&!b],['NOT (A OR B)',!(a||b)]]);return TQ(`A is ${a}, B is ${b}. What is ${q[0]}?`,q[1],[!q[1],'It depends'],'AND needs both, OR needs at least one, NOT flips the value.')},
()=>{const p=ri(0,10)/10;return NQ(`A group has ${Math.round(p*100)}% sick patients. What is its Gini impurity 2p(1 − p)?`,2*p*(1-p),`2·${p}·${F(1-p)} = ${F(2*p*(1-p))}.`,[p,p*(1-p)||.25,1-p])},
()=>TQ('Which statement is right?','Deep learning is a part of machine learning, which is a part of AI',['AI is a part of deep learning','Machine learning and AI are the same','Rule-based systems are a kind of deep learning'],'Think of three circles inside each other.')]};
LES.regression={s:[
['Learning from examples',`In <b>supervised learning</b> you have examples with known answers. x is the input (the <b>features</b>), y is the answer (the <b>label</b> or target). The model learns a function ŷ = f(x). The hat means "predicted".
- y is a number: <b>regression</b>
- y is a class: <b>classification</b>`],
['The linear model',`= ŷ = w₁x₁ + w₂x₂ + ... + b = w · x + b
> Blood pressure = 0.5·age + 95. For age 60: 30 + 95 = 125
w tells how much ŷ changes when that feature grows by 1 and all others stay fixed.`],
['Measure the error',`The <b>residual</b> is y − ŷ, one for each patient. Square and average:
= MSE = (1/n)·Σ (yᵢ − ŷᵢ)²
> Residuals 2, −1, 3: MSE = (4 + 1 + 9)/3 ≈ 4.67
Squaring removes signs and punishes large errors strongly. RMSE = √MSE has the unit of y. MAE averages |y − ŷ| and is less sensitive to outliers.`],
['How good is it?',`= R² = 1 − Σ(yᵢ − ŷᵢ)² / Σ(yᵢ − ȳ)²
R² compares your model with always predicting the mean. 1 is perfect, 0 is no better than the mean, and it can be negative on new data.`],
['Fit it',`The best line has the lowest MSE. You can solve it exactly with the normal equations (see "Projection"), or walk down with gradient descent (next level).
> For one feature: w = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)², b = ȳ − w·x̄`],
['Overfitting and regularisation',`A flexible model can pass through every training point and still fail on new patients. That is <b>overfitting</b>. A model that is too simple <b>underfits</b>. Penalise large weights to keep the model calm:
= Ridge (L2): MSE + λ·Σ wⱼ²     Lasso (L1): MSE + λ·Σ |wⱼ|
Lasso sets some weights exactly to 0 and so selects features. Choose λ on validation data, never on the test set.`]],
d:[()=>{const w=pick([.5,.8,1.2,2]),b=pick([60,80,95]),x=ri(2,7)*10;return NQ(`ŷ = ${w}·x + ${b}. What is the prediction for x = ${x}?`,w*x+b,`${w}·${x} + ${b} = ${F(w*x+b)}.`,[w*(x+b),w*x])},
()=>{const r=[nz(-4,4),nz(-4,4),nz(-4,4)],s=r.reduce((a,b)=>a+b*b,0);return NQ(`The residuals are ${r.map(v=>F(v)).join(', ')}. What is the MSE?`,s/3,`(${r.map(v=>v*v).join(' + ')})/3 = ${F(s/3)}.`,[s,Math.abs(r.reduce((a,b)=>a+b))/3,Math.sqrt(s/3)])},
()=>{const t=pick([100,200,50]),e=t*pick([.1,.25,.4]);return NQ(`Σ(y − ŷ)² = ${e} and Σ(y − ȳ)² = ${t}. What is R²?`,1-e/t,`1 − ${e}/${t} = ${F(1-e/t)}.`,[e/t,t/e])},
()=>TQ('Training error is tiny, but validation error is large. What is this?','Overfitting',['Underfitting','A good model','Too much regularisation'],'The model memorised the training data. Use more data, a simpler model or more regularisation.')]};
LES.descent={s:[
['The goal of training',`The <b>loss</b> L(w) says how bad the model is with weights w. Training searches for the w with the lowest loss. For most models no formula gives the answer, so we walk.`],
['One step',`The gradient points uphill. Go the other way:
= w ← w − η · L′(w)
η is the <b>learning rate</b>, the size of the step.
> L(w) = w², so L′(w) = 2w. Start at w = 4 with η = 0.1
> Step 1: 4 − 0.1·8 = 3.2
> Step 2: 3.2 − 0.1·6.4 = 2.56
> Every step multiplies w by 0.8, so it approaches 0`],
['Choose the learning rate',`- Too small: training takes forever.
- Good: the loss falls quickly and settles.
- Too large: it jumps over the valley. For w², η = 1 jumps from 4 to −4 and back, and anything larger explodes.
Try values like 0.1, 0.01, 0.001 and look at the loss curve. A <b>schedule</b> starts with larger steps and lowers them later.`],
['Stochastic gradient descent',`Computing the gradient on a million patients for one step is wasteful. Take a random <b>mini-batch</b>, for example 32 patients. The gradient becomes noisy but cheap. One pass over all the data is an <b>epoch</b>.
> 6,400 patients, batch size 64: 100 steps per epoch`],
['Momentum and Adam',`<b>Momentum</b> keeps a running average of past gradients, like a heavy ball that rolls through small bumps. <b>Adam</b> also gives each weight its own step size, based on how large its gradients usually are. <b>AdamW</b>, a version with cleaner weight decay, is the usual choice for transformers.`],
['Local minima and starting points',`A curved loss can have several valleys, and the start decides where you end. Large networks have so many directions that bad local minima are rarely the main problem. Saddles and flat areas slow training more often. Normalised inputs make the valley rounder and the walk faster.`]],
d:[()=>{const w=nz(-5,5),e=pick([.1,.2,.25]);return NQ(`L(w) = w², w = ${F(w)}, η = ${e}. What is w after one step?`,w-e*2*w,`L′ = 2w = ${F(2*w)}. ${F(w)} − ${e}·(${F(2*w)}) = ${F(w-e*2*w)}.`,[w+e*2*w,w-e*w,w-2*w])},
()=>{const b=pick([32,50,64,100]),k=ri(5,40);return NQ(`${b*k} patients, batch size ${b}. How many steps does one epoch have?`,k,`${b*k}/${b} = ${k}.`,[b,b*k])},
()=>{const q=pick([['The loss jumps up and down and then becomes "nan"','The learning rate is too high'],['The loss falls very slowly but steadily','The learning rate is too low']]);return TQ(`${q[0]}. What is the most likely reason?`,q[1],['The learning rate is too high','The learning rate is too low','The model is finished','The labels are perfect'],'Large steps overshoot the valley, small steps crawl.')},
()=>TQ('Why use mini-batches instead of the whole dataset for each step?','Many cheap, slightly noisy steps make faster progress',['The gradient becomes exact','They remove overfitting completely','The loss becomes convex'],'A mini-batch gradient is a sample mean. It is right on average and much cheaper.')]};
LES.knn={s:[
['Classify by similarity',`<b>k-nearest neighbours</b> (kNN) has no training. To classify a new patient, find the k most similar known patients and let them vote.
> k = 5, and the neighbours are ill, ill, healthy, ill, healthy
> 3 of 5 votes: predict "ill", with an estimated probability of 0.6`],
['Distance',`= Euclidean: d(a, b) = √ Σ (aᵢ − bᵢ)²
> a = (1, 2), b = (4, 6): √(9 + 16) = 5
Manhattan distance adds |aᵢ − bᵢ|, here 7. For text and images, cosine similarity between embeddings is common.`],
['Scale your features',`Age ranges from 0 to 100, creatinine from 0.5 to 5. Without scaling, age decides everything. Standardise each feature with its mean and SD from the <b>training</b> set:
= z = (x − mean) / SD`],
['Choosing k',`- Small k: the border is wiggly and follows noise. Low bias, high variance.
- Large k: the border is smooth and may miss real detail. High bias, low variance.
This is the <b>bias-variance trade-off</b>. Bias is error from being too simple. Variance is error from reacting too strongly to the particular training data.`],
['Validation and cross-validation',`Never choose k on the test set. Split off a <b>validation</b> set, or use <b>5-fold cross-validation</b>: cut the training data into 5 parts, train on 4 and validate on the fifth, rotate, average the 5 scores. Then use the test set once, at the very end.`],
['The curse of dimensionality',`With hundreds of features, all points are far away from each other and "near" loses its meaning. That is why we use kNN on a few good features, or on <b>embeddings</b> learned by a neural network. Searching such embeddings is the retrieval step of RAG systems.`]],
d:[()=>{const k=pick([3,5,7]),a=ri(0,k);return NQ(`k = ${k}. ${a} neighbours are ill, ${k-a} are healthy. What probability of "ill" does kNN report?`,a/k,`${a}/${k} = ${F(a/k)}.`,[(k-a)/k,a/(k+1),1/k])},
()=>{const p=pick([[3,4,5],[6,8,10],[5,12,13]]),a=[ri(0,5),ri(0,5)];return NQ(`What is the Euclidean distance between (${a}) and (${[a[0]+p[0],a[1]+p[1]]})?`,p[2],`√(${p[0]**2} + ${p[1]**2}) = ${p[2]}.`,[p[0]+p[1],p[2]**2])},
()=>TQ('You raise k from 1 to 50. What happens?','The border gets smoother: more bias, less variance',['The border gets more wiggly','Training accuracy rises to 100%','The model needs fewer data'],'More voters average out the noise, and also some real detail.'),
()=>{const m=pick([50,60,70]),s=pick([5,10]),z=nz(-3,3);return NQ(`Training mean ${m}, SD ${s}. What is the standardised value of ${m+z*s}?`,z,`(${m+z*s} − ${m})/${s} = ${F(z)}.`,[z*s,-z])}]};
LES['k-means']={s:[
['Learning without labels',`<b>Unsupervised learning</b> looks for structure when nobody gives you the answers. <b>Clustering</b> groups similar patients. <b>Dimensionality reduction</b>, like PCA, compresses many features into a few.`],
['k-means step by step',`- Choose the number of clusters k and place k centres.
- <b>Assign</b> each point to its nearest centre.
- <b>Update</b> each centre to the mean of its points.
- Repeat until nothing changes.
> Points on a line: 1, 2, 9, 10. Centres start at 1 and 2
> Assign: {1} and {2, 9, 10}. New centres 1 and 7
> Assign: {1, 2} and {9, 10}. New centres 1.5 and 9.5
> Nothing changes any more. Done`],
['What it minimises',`= J = Σ ‖ xᵢ − centre of its cluster ‖²
This is called <b>inertia</b>. Both steps can only lower J, so the algorithm always stops. But it may stop in a poor solution. Run it from several starts and keep the lowest J. The <b>k-means++</b> method spreads the starting centres out.`],
['How many clusters?',`J always falls when k grows, and with k = n it is 0. So do not just minimise it.
- <b>Elbow</b>: plot J against k and look for the bend.
- <b>Silhouette</b>: compares the distance to the own cluster with the distance to the next one. Near 1 is good.
- Ask whether the clusters mean something and appear again in new data.`],
['Limits',`k-means expects round clusters of similar size and is sensitive to outliers and scales. Alternatives:
- <b>Gaussian mixtures</b>: soft membership and oval shapes, fitted with the EM algorithm
- <b>Hierarchical clustering</b>: a tree of merges
- <b>DBSCAN</b>: dense regions of any shape, and it marks outliers`],
['A warning for medicine',`Clustering always returns clusters, even in pure noise. New "disease subtypes" need to be confirmed in an independent dataset and must differ in something that matters, such as survival or treatment response.`]],
d:[()=>{const a=ri(1,5),b=a+ri(1,3),d=b+ri(5,8),e=d+ri(1,4);return NQ(`One cluster holds the points ${a}, ${b}, ${d}, ${e}. Where does its centre move?`,(a+b+d+e)/4,`The mean: ${a+b+d+e}/4 = ${F((a+b+d+e)/4)}.`,[(b+d)/2+.25,(a+e)/2+.5])},
()=>{const c=[ri(0,4),ri(8,12)],x=ri(0,14),t=Math.abs(x-c[0]);const X1=t===Math.abs(x-c[1])?x+1:x,f=Math.abs(X1-c[0])<Math.abs(X1-c[1]);return TQ(`Centres at ${c[0]} and ${c[1]}. To which one does the point ${X1} belong?`,f?`The centre at ${c[0]}`:`The centre at ${c[1]}`,[f?`The centre at ${c[1]}`:`The centre at ${c[0]}`,'Both'],`Distances: ${Math.abs(X1-c[0])} and ${Math.abs(X1-c[1])}.`)},
()=>{const c=ri(3,6),p=[c-ri(1,2),c+ri(1,3)];return NQ(`A centre at ${c} has the points ${p.join(' and ')}. What does this cluster add to J?`,(p[0]-c)**2+(p[1]-c)**2,`${(p[0]-c)**2} + ${(p[1]-c)**2} = ${(p[0]-c)**2+(p[1]-c)**2}.`,[Math.abs(p[0]-c)+Math.abs(p[1]-c),p[0]+p[1]])},
()=>TQ('You increase k and J falls. Does that prove the larger k is better?','No, J always falls when k grows',['Yes, a lower J is always better','Yes, but only for even k','No, J should rise'],'With one cluster per point J is 0, and nothing was learned.')]};
LES.bayes={s:[
['Four kinds of result',`A test says positive or negative, and the patient is ill or healthy.
- <b>TP</b> true positive: ill and positive
- <b>FN</b> false negative: ill but missed
- <b>FP</b> false positive: healthy but alarmed
- <b>TN</b> true negative: healthy and negative
Together they form the <b>confusion matrix</b>.`],
['What the test can do',`= Sensitivity (recall) = TP / (TP + FN)
= Specificity = TN / (TN + FP)
Sensitivity looks only at ill people, specificity only at healthy people.`],
['What the patient wants to know',`= PPV (precision) = TP / (TP + FP)
= NPV = TN / (TN + FN)
"I tested positive. Am I ill?" is a question about the PPV. It depends on how common the disease is, the <b>prevalence</b>.`],
['Think in 1,000 people',`> Prevalence 1%, sensitivity 90%, specificity 91%
> 1,000 people: 10 are ill and 990 are healthy
> TP = 9 of the 10. FP = 9% of 990 ≈ 89
> PPV = 9 / (9 + 89) ≈ 9%
Most positives are healthy, simply because there are so many healthy people. Ignoring this is the <b>base rate fallacy</b>.`],
['The formula behind it',`= P(ill | +) = sens·prev / ( sens·prev + (1 − spec)·(1 − prev) )
This is Bayes' theorem. A shorter version uses odds:
= posterior odds = prior odds × sens / (1 − spec)
> Prior odds 10 : 990. Likelihood ratio 0.90/0.09 = 10. Posterior odds 100 : 990, so about 9%`],
['Why it matters for AI',`A model trained on a dataset with 50% ill patients will raise many false alarms in a clinic where 1% are ill. Always report PPV at a realistic prevalence, and recalibrate the model for its new setting. A second independent test multiplies the odds again, so repeated evidence adds up.`]],
d:[()=>{const p=pick([1,2,5,10,20]),s=pick([80,90,95]),q=pick([80,90,95]),tp=p*s/1e4,fp=(100-p)*(100-q)/1e4;return NQ(`Prevalence ${p}%, sensitivity ${s}%, specificity ${q}%. What is the PPV?`,Math.round(tp/(tp+fp)*100),`Of 1,000 people: TP = ${F(tp*1000,1)}, FP = ${F(fp*1000,1)}. PPV = ${F(tp*1000,1)}/${F((tp+fp)*1000,1)} ≈ ${Math.round(tp/(tp+fp)*100)}%.`,[s,q===s?100-q:q,p],0,'%')},
()=>{const a=ri(20,90),b=ri(5,30),c=ri(5,60),d=ri(100,300),q=pick([['sensitivity',a/(a+b),'TP/(TP + FN)'],['specificity',d/(d+c),'TN/(TN + FP)'],['precision (PPV)',a/(a+c),'TP/(TP + FP)']]);return NQ(`TP = ${a}, FN = ${b}, FP = ${c}, TN = ${d}. What is the ${q[0]}?`,q[1],`${q[2]} = ${F(q[1])}.`,[a/(a+b),d/(d+c),a/(a+c),(a+d)/(a+b+c+d)].filter(v=>F(v)!==F(q[1])))},
()=>TQ('The same test moves from a specialist clinic to general screening. What changes most?','The PPV falls, because the disease is rarer',['The sensitivity falls to 0','The PPV rises','Nothing changes'],'In general screening most people are healthy, so false positives dominate.')]};
LES.roc={s:[
['From score to decision',`A classifier gives a score, like 0.73. You need a <b>threshold</b> to turn it into yes or no. Lower the threshold and you catch more ill patients, but you alarm more healthy ones. The model stays the same. Only the decision changes.`],
['The ROC curve',`Try every threshold and plot
- the <b>true positive rate</b> TPR = sensitivity on the vertical axis
- the <b>false positive rate</b> FPR = 1 − specificity on the horizontal axis
The top left corner is perfect. The diagonal is guessing.`],
['AUROC',`The area under the ROC curve has a simple meaning: take one random ill and one random healthy patient. The <b>AUROC</b> is the chance that the ill one has the higher score.
> Ill: 0.9, 0.4. Healthy: 0.5, 0.2
> Pairs: 0.9 beats both, 0.4 beats 0.2 but not 0.5. AUROC = 3/4 = 0.75
0.5 is chance level, 1.0 is perfect ranking.`],
['When disease is rare: precision and recall',`With 1% prevalence, an FPR of 5% looks small but creates 5 times more false alarms than there are patients. The <b>precision-recall curve</b> shows this honestly. Its area (AUPRC) has the prevalence as its baseline, not 0.5.
= F1 = 2·precision·recall / (precision + recall)`],
['Why accuracy misleads',`> 1% are ill. A model that always says "healthy" has 99% accuracy and finds nobody
Report sensitivity and specificity, or balanced accuracy = (TPR + TNR)/2.`],
['Calibration and cost',`A model is <b>calibrated</b> if, among patients with a predicted risk of 20%, about 20% become ill. A high AUROC does not guarantee this. Check a calibration plot and the Brier score, the mean of (p − y)².
The best threshold depends on cost. If missing a patient is 9 times worse than a false alarm, act from a risk of 10%:
= threshold = cost(FP) / ( cost(FP) + cost(FN) )`]],
d:[()=>{const a=[ri(5,9)/10,ri(3,8)/10],b=[ri(1,5)/10+.05,ri(2,6)/10+.05];let s=0;a.forEach(x=>b.forEach(y=>s+=x>y));return NQ(`Scores of ill patients: ${a.join(', ')}. Healthy: ${b.map(v=>F(v)).join(', ')}. What is the AUROC?`,s/4,`Compare all 4 pairs. The ill patient scores higher in ${s} of them: ${s}/4 = ${F(s/4)}.`,[.5,1-s/4,.75,.25,1])},
()=>{const p=pick([.5,.6,.8,.9]),r=pick([.4,.5,.75,.9]);return NQ(`Precision ${p}, recall ${r}. What is F1?`,2*p*r/(p+r),`2·${p}·${r}/(${p} + ${r}) = ${F(2*p*r/(p+r))}.`,[(p+r)/2+.001>2*p*r/(p+r)+.006?(p+r)/2:p*r,p*r,p+r])},
()=>{const f=ri(1,9);return NQ(`Missing a patient costs ${f} times as much as a false alarm. From which predicted risk should you act?`,1/(1+f),`1/(1 + ${f}) = ${F(1/(1+f))}.`,[f/(1+f),.5+f/100,1/f*.9])},
()=>TQ('You lower the threshold. What happens?','Sensitivity rises or stays, specificity falls or stays',['Both rise','Sensitivity falls, specificity rises','The AUROC rises'],'More patients are called positive, among both the ill and the healthy.')]};
LES.bias={s:[
['A model learns what it sees',`Models copy patterns from their training data, including gaps and injustice. If dark skin is missing from the images, the model will fail on dark skin, and an average score can hide it.`],
['Where bias comes from',`- <b>Sampling bias</b>: some groups are missing or rare.
- <b>Label bias</b>: the "truth" is distorted, for example when some groups get diagnosed late.
- <b>Measurement bias</b>: devices work differently. Pulse oximeters can read too high on darker skin.
- <b>Proxy labels</b>: you predict something easy instead of what you want.`],
['A real case',`An algorithm for US hospitals predicted future health <b>costs</b> as a stand-in for health <b>needs</b>. Less money was spent on Black patients with the same illness, so the algorithm rated them as healthier than they were (Obermeyer and colleagues, 2019). The model predicted its target correctly. The target was wrong.`],
['Report results by group',`> Overall accuracy 90% on 1,000 patients
> Group A (900 patients): 92%. Group B (100 patients): 72%
> 0.9·92 + 0.1·72 = 90. The average hides an 18-point gap
Always publish performance for sex, age, ethnicity, hospital and device, with confidence intervals.`],
['What does fair mean?',`- <b>Equal opportunity</b>: the same sensitivity in all groups.
- <b>Equalised odds</b>: the same sensitivity and the same specificity.
- <b>Calibration</b>: a risk of 20% means 20% in every group.
If the disease rate differs between groups, an imperfect model cannot satisfy calibration and equalised odds at the same time. You must choose and explain your choice.`],
['What you can do',`- Collect data from the people who will use the system.
- Weight or oversample rare groups.
- Check labels and targets with clinicians and patients.
- Test at new hospitals, and monitor after launch, because populations change (<b>distribution shift</b>).`]],
d:[()=>{const s=pick([.8,.9,.7]),a=ri(88,95),b=ri(60,80);return NQ(`Group A is ${Math.round(s*100)}% of the patients with ${a}% accuracy. Group B is the rest with ${b}%. What is the overall accuracy?`,s*a+(1-s)*b,`${s}·${a} + ${F(1-s)}·${b} = ${F(s*a+(1-s)*b,1)}%. The gap of ${a-b} points is invisible in this number.`,[(a+b)/2,a,b],1,'%')},
()=>{const q=pick([['Healthcare cost is used as the label for health need','Proxy label'],['The training set contains 95% light skin','Sampling bias'],['The sensor reads less accurately on dark skin','Measurement bias'],['Women with heart attacks were often misdiagnosed in the records','Label bias']]);return TQ(`${q[0]}. Which kind of bias is this?`,q[1],['Proxy label','Sampling bias','Measurement bias','Label bias'],'Ask what went wrong: who is included, how it was measured, how it was labelled, or what was chosen as the target.')},
()=>{const t1=ri(80,95),f1=100-t1,t2=ri(50,75),f2=100-t2;return NQ(`Group A: TP ${t1}, FN ${f1}. Group B: TP ${t2}, FN ${f2}. How large is the gap in sensitivity?`,t1-t2,`${t1}% − ${t2}% = ${t1-t2} percentage points. Equal opportunity is violated.`,[f1+f2,t1+t2-100],0,' points')}]};
LES.leakage={s:[
['Why we split data',`A model must work on patients it has never seen. So we hide some data.
- <b>Training set</b>: the model learns its weights here.
- <b>Validation set</b>: you choose settings here (learning rate, architecture, when to stop).
- <b>Test set</b>: touched once, at the end, for the honest number.
Common shares are 70/15/15 or 80/10/10.`],
['What is leakage?',`<b>Leakage</b> means that information which will not be available in real use sneaks into training. Results look great and collapse in the clinic. A survey by Kapoor and Narayanan found leakage in papers from 17 fields.`],
['Leak 1: the same patient on both sides',`Two scans of one person look alike. If one is in training and the other in the test set, the model can recognise the <b>person</b>. Always split by patient, not by image.`],
['Leak 2: preprocessing before the split',`> Wrong: standardise all data, then split
> Right: split, compute mean and SD on the training set only, then apply them to all sets
The same holds for feature selection, filling in missing values, oversampling and PCA.`],
['Leak 3: features from the future',`Predicting pneumonia with "antibiotic given" as a feature is cheating, because doctors give it after the diagnosis. For each feature ask: would I know this at the moment of the prediction? For data over time, train on the past and test on the future.`],
['Shortcuts and external validation',`A model for pneumonia learned to recognise the <b>hospital</b> from marks on the X-ray, because one hospital had more sick patients (Zech and colleagues, 2018). Its results dropped at other hospitals. The best protection is <b>external validation</b>: test at a hospital that provided no training data.`]],
d:[()=>{const q=pick([['Standardise all data, then split','Yes'],['Split by patient, then compute the mean on the training set','No'],['Select the best 50 genes with all labels, then cross-validate','Yes'],['Use the discharge diagnosis to predict the risk at admission','Yes'],['Train on 2015 to 2020, test on 2021 with new patients','No'],['Split images at random, with 5 images per patient','Yes']]);return TQ(`Is there leakage? ${q[0]}.`,q[1],['Yes','No'],'Ask: did anything from the test patients, or from the future, reach the training?')},
()=>{const p=pick([200,400,1000]),i=ri(2,6);return NQ(`${p} patients with ${i} scans each. 20% of the patients go to the test set. How many scans are in the test set?`,p*.2*i,`${p*.2} patients · ${i} scans = ${p*.2*i}. Split the patients, then take all of their scans.`,[p*.2,p*.8*i])},
()=>TQ('You tried 40 models and report the best score on the test set. What is wrong?','The test set was used for choosing, so the score is too optimistic',['Nothing, more models are better','40 models are too few','The training set is too small'],'Choose on the validation set. Use the test set once.')]};
LES.neuron={s:[
['The smallest network',`An artificial <b>neuron</b> does two things.
= z = w₁x₁ + w₂x₂ + ... + b     (a dot product plus a bias)
= output = activation(z)
The weights say how important each input is. The bias shifts the point at which the neuron starts to fire.`],
['Logistic regression',`Use the sigmoid as activation and you get a probability. This is <b>logistic regression</b>, a neuron with a statistical name.
= p = σ(w · x + b) = 1 / (1 + e⁻ᶻ)
> w = (1, −2), b = 0.5, x = (2, 1)
> z = 2 − 2 + 0.5 = 0.5, p = σ(0.5) ≈ 0.62`],
['The decision border',`p = 0.5 exactly when w · x + b = 0. In two dimensions this is a straight line. Multiplying all weights by 10 leaves the line in place but makes the model more confident.`],
['Cross-entropy loss',`= L = −[ y·ln p + (1 − y)·ln(1 − p) ]
> y = 1, p = 0.9: L = −ln 0.9 ≈ 0.105
> y = 1, p = 0.1: L = −ln 0.1 ≈ 2.303
Being confidently wrong is very expensive. The formula comes from maximum likelihood (see the statistics tier).`],
['A beautiful gradient',`Apply the chain rule, and almost everything cancels:
= ∂L/∂z = p − y     ∂L/∂wⱼ = (p − y)·xⱼ     ∂L/∂b = p − y
> p = 0.62, y = 1, x = (2, 1): the gradient is (−0.76, −0.38), so both weights grow`],
['Reading the weights',`e^w is an <b>odds ratio</b>. If w = 0.7 for smoking, smokers have e^0.7 ≈ 2 times the odds, with all other features fixed. That is why clinical papers like logistic regression. It says nothing about cause.
For more than two classes, use <b>softmax</b>: pᵢ = e^(zᵢ) / Σ e^(zⱼ).`]],
d:[()=>{const w=[nz(-3,3),nz(-3,3)],b=ri(-2,2),x=[ri(-2,3),ri(-2,3)],z=w[0]*x[0]+w[1]*x[1]+b;return NQ(`w = (${w.map(v=>F(v)).join(', ')}), b = ${F(b)}, x = (${x.map(v=>F(v)).join(', ')}). What is z?`,z,`${F(w[0])}·(${F(x[0])}) + ${F(w[1])}·(${F(x[1])}) + ${F(b)} = ${F(z)}.`,[z-b,z-2*b])},
()=>{const z=pick([-3,-2,-1,0,1,2,3]);return NQ(`z = ${F(z)}. What is σ(z)?`,sgm(z),`1/(1 + e<sup>${F(-z)}</sup>) = ${sgz(z)}. ${z?`It is ${z>0?'above':'below'} 0.5 because z is ${z>0?'positive':'negative'}.`:'z = 0 is exactly the border.'}`,[1-sgm(z),Math.exp(z),.5+z/10],3)},
()=>{const p=pick([.2,.6,.7,.9]),y=ri(0,1),x=ri(1,4);return NQ(`p = ${p}, true label y = ${y}, input x = ${x}. What is ∂L/∂w for cross-entropy?`,(p-y)*x,`(p − y)·x = (${p} − ${y})·${x} = ${F((p-y)*x)}.`,[p-y,(y-p)*x,p*x])},
()=>{const p=pick([.5,.9,.1,.8]);return NQ(`The true label is 1, and the model says p = ${p}. What is the cross-entropy loss?`,-Math.log(p),`−ln ${p} = ${F(-Math.log(p))}.`,[1-p,-Math.log(1-p)===-Math.log(p)?1:-Math.log(1-p),p])}]};
LES.backprop={s:[
['The question',`A network has millions of weights. For each one we need ∂L/∂w: how does the loss change if I change only this weight? <b>Backpropagation</b> computes all of them in one sweep, at about the cost of one or two forward passes.`],
['Computation graph',`Break the calculation into tiny steps and draw them as a graph: multiply, add, activate. Each step has an easy <b>local derivative</b>.
- add: a + b passes the gradient on unchanged
- multiply: for a·b, the gradient to a is multiplied by b, and to b by a
- square: u² multiplies by 2u
- ReLU: passes the gradient if the input is positive, otherwise 0`],
['Forward, then backward',`> f = (x·w + b − y)² with x = 2, w = 3, b = 1, y = 5
> Forward: x·w = 6, + b = 7, − y = 2, squared = 4
> Backward: start with 1. Square: 2·2 = 4. Subtract and add: still 4
> ∂f/∂b = 4. Multiply: ∂f/∂w = 4·x = 8 and ∂f/∂x = 4·w = 12`],
['When paths join',`If a value is used in two places, <b>add</b> the gradients that come back. This is the chain rule for several paths. It also explains why frameworks add gradients up, and why you must call <code>optimizer.zero_grad()</code> before each step.`],
['In matrix form',`For a layer z = W·x + b, h = act(z), with the incoming gradient g = ∂L/∂h:
= δ = g ⊙ act′(z)     ∂L/∂W = δ·xᵀ     ∂L/∂b = δ     ∂L/∂x = Wᵀ·δ
Check the shapes: ∂L/∂W always has the shape of W.`],
['Vanishing and exploding',`Many layers multiply many factors. Factors below 1 make the gradient <b>vanish</b>, factors above 1 make it <b>explode</b>. Remedies:
- ReLU-like activations and careful initial weights
- <b>Residual connections</b>: h = x + f(x), so the gradient has a direct road back
- <b>Normalisation</b> layers and gradient clipping
Test your own gradients with (L(w + ε) − L(w − ε)) / 2ε.`]],
d:[()=>{const x=nz(-3,4),w=nz(-3,4),b=ri(-3,3),y=ri(-4,6),e=x*w+b-y;return NQ(`f = (x·w + b − y)² with x = ${F(x)}, w = ${F(w)}, b = ${F(b)}, y = ${F(y)}. What is ∂f/∂w?`,2*e*x,`The bracket is ${F(e)}. 2·(${F(e)}) = ${F(2*e)}. Times x: ${F(2*e*x)}.`,[2*e,e*x,2*e*w])},
()=>{const a=nz(-5,5),b=nz(-5,5),g=nz(-4,4);return NQ(`u = a·b with a = ${F(a)}, b = ${F(b)}. The gradient ∂L/∂u is ${F(g)}. What is ∂L/∂a?`,g*b,`Multiplication hands over the other factor: ${F(g)}·(${F(b)}) = ${F(g*b)}.`,[g*a,g,a*b])},
()=>{const z=nz(-4,4),g=nz(-5,5);return NQ(`h = ReLU(z), z = ${F(z)}, ∂L/∂h = ${F(g)}. What is ∂L/∂z?`,z>0?g:0,z>0?'z is positive, so the gradient passes unchanged.':'z is negative, so ReLU is flat here and nothing passes.',[z>0?0:g,g*z])},
()=>{const p=pick([.5,.25,.9]),n=pick([5,10]);return NQ(`Each layer multiplies the gradient by ${p}. What is left after ${n} layers?`,p**n,`${p}<sup>${n}</sup> = ${F(p**n,6)}. ${p<.9?'This is the vanishing gradient problem.':'Even 0.9 costs a lot over many layers.'}`,[p*n,p/n,1-p**n],6)}]};
LES.network={s:[
['Why one neuron is not enough',`One neuron can only draw a straight line. The XOR problem (positive if exactly one of two inputs is on) cannot be separated by any line. Add a layer of neurons and it becomes easy.`],
['Layers',`= h = ReLU( W₁·x + b₁ )     ŷ = σ( W₂·h + b₂ )
- The <b>hidden layer</b> computes new features h.
- The last layer is a simple linear model on these features.
Each hidden neuron draws one line. Together they can enclose a region, like the heart in this level.`],
['Why the activation must bend',`Without it, W₂·(W₁·x) = (W₂W₁)·x is just one linear layer. The bend is what makes depth useful.
- <b>ReLU</b>: max(0, z), fast and the usual default
- <b>GELU</b>: a smooth version, common in transformers
- <b>tanh</b> and <b>sigmoid</b>: flat at the ends, so gradients become small`],
['Count the parameters',`> 2 inputs, 8 hidden neurons, 1 output
> First layer: 2·8 weights + 8 biases = 24
> Second layer: 8·1 + 1 = 9. Total 33`],
['What it can represent',`The <b>universal approximation theorem</b> says that one hidden layer with enough neurons can approximate any continuous function on a bounded region. It does not say how many neurons you need or that training will find them. Depth often needs far fewer.`],
['Training well',`- Start with small random weights. If all are equal, all neurons learn the same thing.
- Standardise the inputs.
- Stop when the validation loss stops falling (<b>early stopping</b>).
- <b>Dropout</b> switches off random neurons during training.
- <b>Weight decay</b> keeps weights small.
- First check that your network can overfit 10 examples. If not, you have a bug.`]],
d:[()=>{const i=ri(2,20),h=ri(4,32),o=ri(1,5);return NQ(`${i} inputs, ${h} hidden neurons, ${o} output${o>1?'s':''}, with biases. How many parameters?`,i*h+h+h*o+o,`${i}·${h} + ${h} = ${i*h+h}, and ${h}·${o} + ${o} = ${h*o+o}. Together ${i*h+h+h*o+o}.`,[i*h+h*o,i*h*o,i+h+o])},
()=>{const z=[nz(-4,5),nz(-4,5)],v=[nz(-3,3),nz(-3,3)],b=ri(-2,2),r=Math.max(0,z[0])*v[0]+Math.max(0,z[1])*v[1]+b;return NQ(`Hidden values before ReLU: ${F(z[0])} and ${F(z[1])}. Output weights ${F(v[0])} and ${F(v[1])}, bias ${F(b)}. What is the output before the sigmoid?`,r,`ReLU gives ${Math.max(0,z[0])} and ${Math.max(0,z[1])}. Then ${Math.max(0,z[0])}·(${F(v[0])}) + ${Math.max(0,z[1])}·(${F(v[1])}) + ${F(b)} = ${F(r)}.`,[z[0]*v[0]+z[1]*v[1]+b,r-b])},
()=>TQ('What happens if you remove all activation functions from a 10-layer network?','It becomes one linear layer',['It becomes more powerful','It trains 10 times better','It can still learn XOR'],'A product of matrices is one matrix.'),
()=>TQ('Training loss falls, but validation loss has been rising for 10 epochs. What should you do?','Stop and keep the weights from the best validation epoch',['Train much longer','Double the network size','Remove the validation set'],'The network has started to memorise. This is early stopping.')]};
LES.cnn={s:[
['Images are numbers',`A greyscale image is a matrix of brightness values. A colour image has 3 channels: red, green, blue. A CT scan is a stack of slices, so it is a 3D block.
A fully connected layer on a 224 × 224 colour image needs 150,528 weights for a <b>single</b> neuron. That is wasteful, and the pixel layout is lost.`],
['Convolution',`Slide a small window, the <b>kernel</b>, over the image. At each position multiply matching numbers and add. The result is a <b>feature map</b>.
> Patch rows (0 0 9), (0 0 9), (0 0 9). Kernel rows (−1 0 1), (−1 0 1), (−1 0 1)
> Sum = 9 + 9 + 9 = 27: a strong vertical edge
> On a flat area with all 9s: −27 + 27 = 0, no edge
The same kernel is used everywhere (<b>weight sharing</b>), so a tumour is recognised wherever it lies.`],
['Size of the output',`= out = ⌊ (n + 2p − k) / s ⌋ + 1
n is the input size, k the kernel, p the padding (zeros around the border), s the stride (step size).
> n = 32, k = 3, p = 1, s = 1: (32 + 2 − 3)/1 + 1 = 32, the size stays
> n = 32, k = 3, p = 1, s = 2: ⌊31/2⌋ + 1 = 16, half the size`],
['Number of weights',`A layer with C input channels and D kernels of size k × k has D·(C·k·k + 1) parameters.
> 3 channels, 64 kernels of 3 × 3: 64·(27 + 1) = 1,792, for an image of any size`],
['Building a CNN',`Convolution, normalisation, ReLU, repeat. <b>Pooling</b> or stride 2 shrinks the map. Deeper neurons see a larger <b>receptive field</b>: first edges, then textures, then organs. <b>ResNet</b> adds skip connections so that very deep networks can train.`],
['In medical imaging',`- <b>Transfer learning</b>: start from weights trained on many other images, then <b>fine-tune</b> on your few scans.
- <b>Augmentation</b>: rotate, shift, change contrast. Think first: a mirrored chest X-ray puts the heart on the wrong side.
- <b>Grad-CAM</b> shows which region influenced the result. It helps to find shortcuts but is no proof of correct reasoning.
- <b>Vision transformers</b> cut the image into patches and use attention instead.`]],
d:[()=>{const n=pick([28,32,64,128]),k=pick([3,5,7]),p=pick([0,1,2]),s=pick([1,2]),v=Math.floor((n+2*p-k)/s)+1;return NQ(`Input ${n} × ${n}, kernel ${k}, padding ${p}, stride ${s}. What is the output width?`,v,`⌊(${n} + ${2*p} − ${k})/${s}⌋ + 1 = ${v}.`,[v-1,n-k,Math.floor(n/s)])},
()=>{const c=pick([1,3,16,32]),d=pick([8,16,64]),k=pick([3,5]);return NQ(`${c} input channel${c>1?'s':''}, ${d} kernels of ${k} × ${k}, with biases. How many parameters?`,d*(c*k*k+1),`${d}·(${c}·${k*k} + 1) = ${d*(c*k*k+1)}.`,[d*c*k*k,d*k*k,c*k*k+1])},
()=>{const a=[ri(0,5),ri(0,5),ri(0,5)],b=[ri(0,5),ri(0,5),ri(0,5)],v=b.reduce((s,x)=>s+x,0)-a.reduce((s,x)=>s+x,0);return NQ(`A patch has the left column (${a}), any middle column and the right column (${b}). The kernel is −1 on the left, 0 in the middle, 1 on the right. What is the output?`,v,`Right minus left: ${b.reduce((s,x)=>s+x,0)} − ${a.reduce((s,x)=>s+x,0)} = ${F(v)}.`,[b.reduce((s,x)=>s+x,0)+a.reduce((s,x)=>s+x,0),-v])},
()=>TQ('Why does a CNN need fewer weights than a fully connected network?','The same small kernel is reused at every position',['It ignores most pixels','It uses no activation functions','Images contain no information'],'This is weight sharing with local connections.')]};
LES.attention={s:[
['From words to numbers',`A text is cut into <b>tokens</b>: words or pieces of words. Every token gets a vector, its <b>embedding</b>. Similar words get similar vectors. But "cold" means something else in "a cold wind" and "she has a cold". The vector must change with its <b>context</b>.`],
['The idea of attention',`Each token looks at all the others and mixes in information from the relevant ones. Each token makes three vectors by multiplying its embedding with three learned matrices:
- <b>Query</b> q: what am I looking for?
- <b>Key</b> k: what do I offer?
- <b>Value</b> v: what do I pass on?`],
['Compute it',`= Attention(Q, K, V) = softmax( Q·Kᵀ / √d ) · V
> One query, two keys. Scores q·k = 2 and 0, d = 4, so √d = 2
> Scaled: 1 and 0
> Softmax: e¹/(e¹ + e⁰) = 0.73 and 0.27
> Output = 0.73·v₁ + 0.27·v₂
Dividing by √d keeps the scores small. Large scores would make the softmax almost 0 or 1 and kill its gradient.`],
['The whole transformer block',`- <b>Multi-head</b> attention: several attentions in parallel, each for another kind of relation
- a small feed-forward network for each token
- <b>residual connections</b> and <b>layer normalisation</b> around both
- <b>position information</b>, because attention alone ignores word order`],
['Encoders and decoders',`- <b>BERT-like</b> encoders see the whole text and are good for classification and search.
- <b>GPT-like</b> decoders use a <b>causal mask</b>: a token sees only earlier tokens. They learn to predict the next token.
Every token compares itself with every other, so cost and memory grow with n².`],
['Large language models in medicine',`Pretraining on huge text, then fine-tuning on instructions and human feedback. They can sound certain and be wrong (<b>hallucination</b>). <b>RAG</b> (retrieval-augmented generation) first searches trusted documents and gives them to the model. You still need evaluation by clinicians, privacy protection and a person who is responsible. Attention weights are a hint, not a full explanation.`]],
d:[()=>{const a=ri(0,3),b=ri(0,3),e=Math.exp(a)/(Math.exp(a)+Math.exp(b));return NQ(`Two scores after scaling: ${a} and ${b}. What weight does the first token get after softmax?`,e,`e<sup>${a}</sup>/(e<sup>${a}</sup> + e<sup>${b}</sup>) = ${F(e)}.`,[a+b?a/(a+b):.75,1-e,e/2])},
()=>{const q=[ri(-2,3),ri(-2,3)],k=[ri(-2,3),ri(-2,3)],d=pick([4,16]);return NQ(`q = (${q.map(v=>F(v))}), k = (${k.map(v=>F(v))}). The score is divided by √${d}. What is the scaled score?`,(q[0]*k[0]+q[1]*k[1])/Math.sqrt(d),`q·k = ${F(q[0]*k[0]+q[1]*k[1])}. Divided by ${Math.sqrt(d)}: ${F((q[0]*k[0]+q[1]*k[1])/Math.sqrt(d))}.`,[q[0]*k[0]+q[1]*k[1],(q[0]*k[0]+q[1]*k[1])/d])},
()=>{const k=pick([2,3,4]);return NQ(`The text becomes ${k} times longer. How many times larger is the attention matrix?`,k*k,`n tokens need n² entries, so ${k}² = ${k*k}.`,[k,2*k+1,k**3])},
()=>TQ('What does the causal mask do in a GPT-like model?','It hides future tokens',['It hides rare tokens','It removes stop words','It speeds up the embedding'],'The model is trained to predict the next token, so it must not see it.')]};
LES.sampling={s:[
['One token at a time',`A language model outputs a score, a <b>logit</b>, for every token in its vocabulary. Softmax turns the logits into probabilities. We pick one token, append it, and run the model again.
= P(x₁, ..., xₙ) = P(x₁)·P(x₂ | x₁)·P(x₃ | x₁, x₂)·...
This is the chain rule of probability. Such models are called <b>autoregressive</b>.`],
['Greedy or random?',`<b>Greedy</b> decoding always takes the most probable token. It is repeatable but often dull and repetitive. <b>Sampling</b> draws a token at random, according to the probabilities.`],
['Temperature',`= pᵢ = e^(zᵢ/T) / Σ e^(zⱼ/T)
> Logits 2 and 0
> T = 1: e² / (e² + 1) = 0.88
> T = 0.5: e⁴ / (e⁴ + 1) = 0.98, sharper
> T = 2: e¹ / (e¹ + 1) = 0.73, flatter
T near 0 becomes greedy. High T makes unlikely words more common. Temperature adds no knowledge.`],
['Top-k and top-p',`- <b>Top-k</b>: keep the k most probable tokens.
- <b>Top-p</b> (nucleus): keep the smallest set whose probabilities add up to at least p.
Then rescale so that the rest adds up to 1.
> 0.5, 0.3, 0.15, 0.05 with p = 0.8: keep 0.5 and 0.3
> New probabilities: 0.625 and 0.375`],
['How good is a language model?',`= perplexity = e^(average cross-entropy per token)
A perplexity of 10 means that the model is as unsure as if it had to choose among 10 equally likely tokens. Lower is better. It says nothing about truth.`],
['Entropy',`= H = −Σ pᵢ·ln pᵢ
<b>Entropy</b> measures uncertainty. A certain outcome has 0, a uniform choice among n has ln n, the maximum. High entropy of answers over many samples is one warning sign for hallucination. For clinical text, use low temperature, sources and human review.`]],
d:[()=>{const p=pick([[.5,.25,.15,.1],[.4,.3,.2,.1],[.6,.2,.15,.05]]),t=pick([.65,.85]);let s=0,k=0;while(s<t-1e-9)s+=p[k++];return NQ(`Token probabilities ${p.join(', ')}. How many tokens does top-p = ${t} keep?`,k,`Add from the top until you reach ${t}: ${p.slice(0,k).join(' + ')} = ${F(s)}. That is ${k}.`,[k+1,k-1,4])},
()=>{const a=ri(1,4),T=pick([.5,2]),v=1/(1+Math.exp(-a/T));return NQ(`Two tokens have logits ${a} and 0. T = ${T}. What is the probability of the first?`,v,`Divide by T: ${F(a/T)}. Then e<sup>${F(a/T)}</sup>/(e<sup>${F(a/T)}</sup> + 1) = ${F(v)}.`,[sgm(a),1-v,.5])},
()=>{const p=pick([[.5,.3],[.6,.2],[.4,.4],[.45,.15]]);return NQ(`After top-k with k = 2, the tokens with ${p[0]} and ${p[1]} remain. What is the new probability of the first?`,p[0]/(p[0]+p[1]),`${p[0]}/(${p[0]} + ${p[1]}) = ${F(p[0]/(p[0]+p[1]))}.`,[p[0],p[1]/(p[0]+p[1])===p[0]/(p[0]+p[1])?.8:p[1]/(p[0]+p[1])],3)},
()=>TQ('The temperature goes towards 0. What happens?','The most probable token is always chosen',['All tokens become equally likely','The model learns new facts','The model stops'],'Dividing by a tiny T makes the largest logit dominate.')]};
LES.vae={s:[
['Generative models',`A classifier learns P(label | image). A <b>generative model</b> learns what images look like, so it can create new ones. In medicine it can create training data for rare diseases, fill in missing scans or suggest molecules.`],
['Autoencoders',`An <b>encoder</b> squeezes an image into a short code z. A <b>decoder</b> rebuilds the image from z. The network must keep what matters. The space of all codes is the <b>latent space</b>.
A plain autoencoder leaves holes in this space. A random z between two known codes may decode into nonsense.`],
['The variational idea',`A <b>VAE</b> encodes each image as a small cloud, a normal distribution with mean μ and SD σ, and draws z from it. A second force pulls all clouds towards N(0, 1). So the space is filled without holes, and random points decode into sensible images.`],
['The loss has two parts',`= L = reconstruction error + β · KL( q(z|x) ‖ N(0, 1) )
= KL = ½·( μ² + σ² − 1 − ln σ² )     for each latent dimension
> μ = 0, σ = 1: KL = 0, a perfect match with the prior
> μ = 2, σ = 1: KL = ½·4 = 2
- β too small: good copies, but holes in the space.
- β too large: a smooth space, but all images look the same (<b>posterior collapse</b>).`],
['KL divergence',`= KL(q ‖ p) = E_q[ ln q(z) − ln p(z) ]
It measures how different two distributions are. It is never negative, and 0 only if they are equal. It is not symmetric: KL(q ‖ p) ≠ KL(p ‖ q) in general.`],
['The reparameterisation trick',`You cannot send a gradient through "draw a random number". So write
= z = μ + σ·ε,  with ε from N(0, 1)
The randomness is now outside, and gradients reach μ and σ. The full loss is the negative <b>ELBO</b>, a lower bound on the log-likelihood. <b>GANs</b> use another idea: a generator tries to fool a discriminator. Images are sharp, but training is unstable.`]],
d:[()=>{const m=ri(-3,3);return NQ(`μ = ${F(m)}, σ = 1. What is KL = ½(μ² + σ² − 1 − ln σ²)?`,m*m/2,`½·(${m*m} + 1 − 1 − 0) = ${F(m*m/2)}.`,[m*m||1,Math.abs(m)||.5])},
()=>{const m=ri(-3,3),s=pick([.5,1,2]),e=pick([-1,.5,1,-.5]);return NQ(`μ = ${F(m)}, σ = ${s}, ε = ${F(e)}. What is z?`,m+s*e,`${F(m)} + ${s}·(${F(e)}) = ${F(m+s*e)}.`,[m+e,(m+s)*e,m-s*e])},
()=>{const q=pick([['very small','Good copies, but random points decode into nonsense'],['very large','All outputs look alike, because z is ignored']]);return TQ(`β is ${q[0]}. What do you expect?`,q[1],['Good copies, but random points decode into nonsense','All outputs look alike, because z is ignored','The decoder disappears'],'β balances faithful copies against a well-filled latent space.')},
()=>TQ('Which statement about KL divergence is true?','It is 0 only when both distributions are equal',['It can be negative','It is symmetric','It is always below 1'],'It is not a distance in the strict sense, because direction matters.')]};
LES.diffusion={s:[
['Destroy, then learn to repair',`Take an image and add a little noise again and again until only noise is left. That is easy. Then train a network to undo one small step. Start from pure noise, repair many times, and a new image appears. This is a <b>diffusion model</b>.`],
['The forward process',`= xₜ = √ᾱₜ · x₀ + √(1 − ᾱₜ) · ε,  with ε from N(0, 1)
ᾱₜ (alpha bar) falls from 1 to almost 0. It says how much of the signal's variance is left. You can jump to any step t directly.
> ᾱ = 0.64: xₜ = 0.8·x₀ + 0.6·ε
> The squares add up to 1 (0.64 + 0.36), so the total variance stays constant`],
['Training is simple',`- Take an image x₀, a random step t and random noise ε.
- Make xₜ with the formula above.
- The network guesses the noise: ε̂ = net(xₜ, t).
= loss = ‖ ε − ε̂ ‖²
It is only a mean squared error. That is why training is much more stable than for GANs.`],
['Sampling',`Start with noise. In each step, estimate the noise, remove a part of it, and usually add a little fresh noise. The first models needed 1,000 steps. Better samplers such as DDIM need 20 to 50, and distilled models only a few.`],
['Guidance and latent diffusion',`To follow a text prompt, compute the noise with and without the prompt and go further in that direction (<b>classifier-free guidance</b>). A large guidance scale follows the prompt closely but reduces variety. <b>Latent diffusion</b> (Stable Diffusion) works on the small code of an autoencoder instead of on pixels, which is much cheaper.`],
['Use in health research',`- Synthetic scans for rare diseases, better image quality with less radiation, protein and molecule design
- Risks: the model may <b>memorise</b> and reveal a real patient, invent a lesion that does not exist, or repeat bias
- Check: do synthetic data improve a model on <b>real</b> test data? FID alone does not answer this.`]],
d:[()=>{const a=pick([[.64,.8,.6],[.36,.6,.8],[.25,.5,.866]]),x=ri(1,5),e=nz(-2,2);return NQ(`ᾱ = ${a[0]}, x₀ = ${x}, ε = ${F(e)}. What is xₜ?`,a[1]*x+a[2]*e,`√${a[0]} = ${a[1]} and √${F(1-a[0])} = ${a[2]}. ${a[1]}·${x} + ${a[2]}·(${F(e)}) = ${F(a[1]*x+a[2]*e)}.`,[a[0]*x+(1-a[0])*e,x+e])},
()=>{const p=[.9,.8,.5],n=ri(2,3),v=p.slice(0,n).reduce((s,x)=>s*x,1);return NQ(`α₁ to α₃ are 0.9, 0.8, 0.5. ᾱₜ is the product of the first t values. What is ᾱ${n===2?'₂':'₃'}?`,v,`${p.slice(0,n).join('·')} = ${F(v)}.`,[p[n-1],p.slice(0,n).reduce((s,x)=>s+x,0)/n,1-v])},
()=>TQ('What does the network in a standard diffusion model predict during training?','The noise that was added',['The label of the image','The next word','Whether an image is fake'],'Knowing the noise is enough to compute the cleaner image.'),
()=>TQ('How do you best test whether synthetic scans are useful?','Train with them and measure on real test patients',['Look at five nice examples','Measure on synthetic test data','Count how many you made'],'Only real patients show whether something useful was learned.')]};
LES.segmentation={s:[
['Classify every pixel',`- <b>Classification</b>: is there a tumour?
- <b>Detection</b>: where is it? Draw a box.
- <b>Segmentation</b>: which pixels belong to it? Draw a <b>mask</b>.
Radiotherapy, volume measurement and surgery planning need masks.`],
['Dice and IoU',`A is your mask, B is the expert's mask.
= Dice = 2·|A ∩ B| / ( |A| + |B| )     IoU = |A ∩ B| / |A ∪ B|
> Your mask 50 pixels, expert 40, overlap 36
> Dice = 72/90 = 0.80. Union = 50 + 40 − 36 = 54, IoU = 36/54 = 0.67
They always rank two masks of one image in the same order: Dice = 2·IoU / (1 + IoU). Dice is the same as F1 on pixels.`],
['Why not accuracy?',`A lesion covers 1% of the pixels. An empty mask has 99% accuracy and a Dice of 0. Overlap metrics ignore the easy background.`],
['Small objects and borders',`For a lesion of 10 pixels, 3 wrong pixels hurt a lot. For an organ of 100,000 pixels they do not matter. So report a border measure too, such as the <b>Hausdorff distance</b> (the worst border error, often at the 95th percentile). Look at lesions that were missed completely, not only at the average Dice.`],
['U-Net',`The most important architecture in this field.
- The left side shrinks the image and learns <b>what</b> is there.
- The right side enlarges it again and learns <b>where</b> it is.
- <b>Skip connections</b> copy fine detail from left to right.
<b>nnU-Net</b> chooses its settings from the dataset automatically and is a very strong baseline. Compare your new method with it.`],
['Losses and labels',`A common loss is cross-entropy plus (1 − soft Dice), where soft Dice uses probabilities instead of 0 and 1. Experts disagree too. If two radiologists reach a Dice of 0.85 with each other, a model with 0.85 is already at that level. Report this <b>inter-rater</b> agreement.`]],
d:[()=>{const a=ri(3,9)*10,b=ri(3,9)*10,o=ri(1,Math.min(a,b)/10)*10-5;return NQ(`Your mask has ${a} pixels, the expert's ${b}, the overlap ${o}. What is the Dice score?`,2*o/(a+b),`2·${o}/(${a} + ${b}) = ${F(2*o/(a+b))}.`,[o/(a+b-o),o/(a+b),o/a])},
()=>{const a=ri(3,9)*10,b=ri(3,9)*10,o=ri(1,Math.min(a,b)/10)*10-5;return NQ(`Your mask has ${a} pixels, the expert's ${b}, the overlap ${o}. What is the IoU?`,o/(a+b-o),`Union = ${a} + ${b} − ${o} = ${a+b-o}. ${o}/${a+b-o} = ${F(o/(a+b-o))}.`,[2*o/(a+b),o/(a+b),o/b])},
()=>{const i=pick([.25,.5,.6,.8]);return NQ(`IoU = ${i}. What is the Dice score?`,2*i/(1+i),`2·${i}/(1 + ${i}) = ${F(2*i/(1+i))}.`,[i/2,i/(2-i),i])},
()=>TQ('A lesion covers 1% of the image, and the model marks nothing. What are pixel accuracy and Dice?','99% and 0',['99% and 0.99','1% and 0','50% and 0.5'],'Accuracy rewards the background. Dice looks at the overlap only.')]};
LES.survival={s:[
['Time until something happens',`How long until relapse, discharge or death? Two facts matter: <b>whether</b> the event happened and <b>when</b>. A plain classifier for "dead after 5 years" throws away the timing.`],
['Censoring',`The study ends, or a patient moves away. You know that the patient lived at least 14 months, but not more. This is <b>right censoring</b>. Two common mistakes:
- Dropping censored patients
- Treating them as if the event had happened
Both make survival look worse than it is. We assume that censoring has nothing to do with the prognosis. If the sickest patients leave the study, the result is biased.`],
['The survival function',`S(t) = P(T > t) is the chance of being event-free beyond time t. It starts at 1 and can only fall.`],
['Kaplan-Meier by hand',`At each event time, multiply by the share that survives this moment:
= S(t) = Π ( 1 − dᵢ / nᵢ )
dᵢ: events at this time, nᵢ: patients still <b>at risk</b> just before it. Π means multiply everything.
> 5 patients: event at 2, censored at 3, event at 5, event at 7, censored at 8
> t = 2: at risk 5. S = 4/5 = 0.80
> t = 3: censored. S stays, the risk set shrinks to 3
> t = 5: S = 0.80·2/3 = 0.53
> t = 7: at risk 2. S = 0.53·1/2 = 0.27`],
['Comparing groups: hazards',`The <b>hazard</b> is the risk of the event right now, given that it has not happened yet. The <b>log-rank test</b> compares two curves. The <b>Cox model</b> includes features:
= h(t | x) = h₀(t) · e^(w · x)
e^w is a <b>hazard ratio</b>. HR = 0.7 means a 30% lower hazard at any time. The model assumes that this ratio is constant over time, so check it.`],
['Machine learning versions',`<b>DeepSurv</b> replaces w · x with a neural network, random survival forests use trees. Evaluate with the <b>C-index</b>: among pairs that can be compared, how often does the patient with the higher risk have the earlier event? 0.5 is chance, 1 is perfect. Check calibration at fixed times too.`]],
d:[()=>{const n=ri(4,10),s=pick([1,.8,.75,.9]);return NQ(`S = ${s} so far, ${n} patients are at risk, and 1 has an event. What is the new S?`,s*(1-1/n),`${s}·(1 − 1/${n}) = ${s}·${F((n-1)/n,3)} = ${F(s*(1-1/n))}.`,[s,s-1/n===s*(1-1/n)?s/2:s-1/n,s/n])},
()=>{const n=ri(4,10),s=pick([.8,.75,.9,.6]);return NQ(`S = ${s}, and ${n} patients are at risk. One patient is censored. What is S now?`,s,`Censoring does not lower the curve. Only the number at risk falls to ${n-1}.`,[s*(1-1/n),s-1/n])},
()=>{const h=pick([.5,.7,.8,1.5,2]);return TQ(`A hazard ratio of ${h} for the treated group means...`,h<1?`a ${Math.round((1-h)*100)}% lower hazard at any time`:`a ${Math.round((h-1)*100)}% higher hazard at any time`,[h<1?`a ${Math.round((1-h)*100)}% higher hazard at any time`:`a ${Math.round((h-1)*100)}% lower hazard at any time`,`that patients live ${h} times as long`,'that the treatment has no effect'],'It compares the momentary risk, not the length of life.')},
()=>{const n=ri(6,12),e=ri(1,3),c=ri(1,2);return NQ(`${n} patients start. ${e} have an event and ${c} ${c>1?'are':'is'} censored in the first month. How many are at risk in month 2?`,n-e-c,`${n} − ${e} − ${c} = ${n-e-c}. Both groups leave the risk set.`,[n-e,n-c,n])}]};
LES.confounding={s:[
['Correlation is not causation',`Ice cream sales and drownings rise together. Neither causes the other. Summer causes both. A common cause like this is a <b>confounder</b>.`],
['The confounder in medicine',`Doctors give the stronger drug to the sicker patients. Compare the groups, and the stronger drug seems to kill. This is <b>confounding by indication</b>. Severity influences both the treatment and the outcome.`],
['Simpson\'s paradox',`A trend inside every group can turn around when you pool the groups.
> Small stones: treatment A cures 93%, B 87%. A is better
> Large stones: A cures 73%, B 69%. A is better
> All stones: A 78%, B 83%. B looks better
A was used mostly for large stones, which are harder to cure. These are the real numbers from Charig and colleagues (1986). In this level you will discover it yourself.`],
['Draw the causal graph',`An arrow A → B means "A influences B". Such a drawing without loops is a <b>DAG</b>.
- <b>Confounder</b>: X ← C → Y. Adjust for C.
- <b>Mediator</b>: X → M → Y. Do not adjust if you want the total effect.
- <b>Collider</b>: X → K ← Y. Do <b>not</b> adjust. That would create a false link.
More adjustment is not always better.`],
['How to adjust',`- <b>Stratify</b>: compare within groups, then average over the groups. This is standardisation:
= effect = Σ P(group)·[ rate(A, group) − rate(B, group) ]
- <b>Regression</b> with the confounder as a feature
- <b>Matching</b> or weighting with a <b>propensity score</b>, the probability of getting the treatment given the features
None of them helps against a confounder that you did not measure.`],
['The randomised trial',`Toss a coin to decide who gets the drug. The coin has no causes, so all confounders, known and unknown, are balanced on average. That is why randomised trials are the strongest evidence. A prediction model with a high AUROC does <b>not</b> tell you what happens if you change a feature.`]],
d:[()=>{const s=pick([.5,.6,.7]),a=[ri(85,95),ri(60,75)],b=[a[0]-ri(2,8),a[1]-ri(2,8)],v=s*(a[0]-b[0])+(1-s)*(a[1]-b[1]);return NQ(`${Math.round(s*100)}% of patients are mild. Cure rates of A: ${a[0]}% mild, ${a[1]}% severe. B: ${b[0]}% mild, ${b[1]}% severe. What is the adjusted advantage of A?`,v,`${s}·${a[0]-b[0]} + ${F(1-s)}·${a[1]-b[1]} = ${F(v,1)} points.`,[a[0]-b[0]+a[1]-b[1],-v],1,' points')},
()=>{const q=pick([['Age influences both exercise and heart disease','Confounder'],['Smoking causes tar in the lungs, and tar causes cancer. Tar is a...','Mediator'],['Both talent and good looks make a person famous. Fame is a...','Collider']]);return TQ(`${q[0]}${q[1]==='Confounder'?'. Age is a...':''}`,q[1],['Confounder','Mediator','Collider'],'Common cause: confounder. In the middle of a chain: mediator. Common effect: collider.')},
()=>TQ('Why does randomisation solve confounding?','Nothing but chance decides who gets the treatment',['It makes both groups larger','It removes all measurement errors','It makes the outcome certain'],'So the groups differ systematically only in the treatment.'),
()=>{const a=ri(20,80),n=ri(100,200),b=ri(20,80),m=ri(100,200);return NQ(`Treatment A cured ${a} of ${n}, B cured ${b} of ${m}. What is the crude difference in cure rate (A minus B)?`,a/n*100-b/m*100,`${F(a/n*100,1)}% − ${F(b/m*100,1)}% = ${F(a/n*100-b/m*100,1)} points. Crude means: not adjusted for anything.`,[a-b],1,' points')}]};
LES.review={s:[
['What a research paper contains',`- <b>Abstract</b>: the whole story in about 250 words
- <b>Introduction</b>: the problem, what is known, the gap, your contribution
- <b>Methods</b>: everything needed to repeat the work
- <b>Results</b>: numbers and figures, without opinion
- <b>Discussion</b>: meaning, limits, next steps`],
['How to read one',`First pass, 10 minutes: title, abstract, figures, conclusion. Second pass: methods and main results. Third pass: try to rebuild the idea yourself. After each paper write three lines: the question, the answer, the weakest point. After 50 papers you know a field.`],
['A checklist for clinical AI papers',`- Who are the patients, and are they like those in the clinic?
- Was the split made <b>by patient</b>? Any leakage?
- Is there <b>external validation</b>?
- Is there a fair <b>baseline</b>, like logistic regression or nnU-Net?
- Are there confidence intervals?
- Is accuracy used although the classes are unbalanced?
- Are results shown for subgroups?
- Does the conclusion claim more than the data show?`],
['Reporting guidelines',`<b>TRIPOD+AI</b> is for prediction models, <b>CONSORT-AI</b> for randomised trials with AI, <b>SPIRIT-AI</b> for trial protocols, <b>STARD</b> for diagnostic accuracy. Use the right one <b>before</b> you start. It is the cheapest way to a better study.`],
['Doing your own research',`- Write a question that data can answer: population, input, comparison, outcome (PICO).
- Reproduce a published result first.
- Change <b>one</b> thing at a time. An <b>ablation</b> study removes parts to show what each one contributes.
- Fix random seeds, and report mean and SD over several seeds.
- Share code. Keep a lab notebook, also for failures.`],
['Ethics and applying for a PhD',`Patient data need approval by an ethics board, a legal basis, and removal of identifying details. Disclose funding and conflicts of interest. Check every reference yourself, also when AI tools helped you.
For applications you need: one or two finished projects with public code, a clear statement of the question that interests you, a supervisor whose recent papers you have read, and people who can write about your work.`]],
d:[()=>{const q=pick([['"The model has 99% accuracy." 1% of patients are ill.','Accuracy is misleading with unbalanced classes'],['"We split the 5,000 images of 300 patients at random."','The same patient can be on both sides'],['"The model, tested at our own hospital, is ready for worldwide use."','There is no external validation'],['"AUROC 0.86 against 0.85 on 90 patients shows that we are superior."','The difference is within the uncertainty'],['"We tuned the threshold on the test set."','The test set was used for choosing']]);return TQ(`What is the main flaw? ${q[0]}`,q[1],['Accuracy is misleading with unbalanced classes','The same patient can be on both sides','There is no external validation','The difference is within the uncertainty','The test set was used for choosing'].sort(()=>R()-.5),'Go through the checklist: patients, split, validation, baseline, uncertainty, metric, claim.')},
()=>{const q=pick([['a prediction model','TRIPOD+AI'],['a randomised trial of an AI system','CONSORT-AI'],['a study of diagnostic accuracy','STARD']]);return TQ(`Which reporting guideline fits ${q[0]}?`,q[1],['TRIPOD+AI','CONSORT-AI','STARD','PRISMA'],'PRISMA is for systematic reviews.')},
()=>{const v=[ri(80,84),ri(83,87),ri(85,90)];return NQ(`Three random seeds give an AUROC of ${v.join(', ')} (in %). Which mean do you report?`,mean(v),`(${v.join(' + ')})/3 = ${F(mean(v),1)}. Add the standard deviation: ${F(sd(v),1)}. Do not report only the best run.`,[Math.max(...v),v[1]+.5],1)},
()=>TQ('What is an ablation study?','Removing parts of a method to see what each one contributes',['Testing on a second hospital','Collecting more patients','Comparing two drugs'],'It shows whether your new component really causes the improvement.')]};
