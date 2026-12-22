/* ---------- tier 1: linear algebra ---------- */
const LAB=['MIT 18.06, Linear Algebra (free course by Gilbert Strang)','https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/'],MLA=['Mathematics for Machine Learning, chapters 2 to 4 (free book)','https://mml-book.github.io'];
const V2=v=>`(${v.map(x=>F(x)).join(', ')})`,MT=(m,on)=>`<span class="mat" style="grid-template-columns:repeat(${m[0].length},auto)">${m.map((r,i)=>r.map((x,j)=>`<span class="${on&&on(i,j)?'on':''}">${typeof x==='number'?F(x):x}</span>`).join('')).join('')}</span>`;
LES.vectors={s:[
['A list of numbers',`A <b>vector</b> is an ordered list of numbers. A patient can be a vector: v = (age, blood pressure, glucose) = (54, 130, 6.1). The count of numbers is the <b>dimension</b>. This patient lives in ℝ³, the space of all vectors with 3 real numbers.
A small greyscale image with 28 × 28 pixels is a vector with 784 numbers. A word in a language model is a vector with hundreds or thousands of numbers.`],
['An arrow',`With 2 numbers you can draw it. v = (3, 2) is an arrow that goes 3 to the right and 2 up. Two arrows with the same length and direction are the same vector, wherever you draw them.`],
['Add and scale',`Work on each position separately.
= (a, b) + (c, d) = (a + c, b + d)     k·(a, b) = (k·a, k·b)
> (1, 2) + (3, −1) = (4, 1)
> 2·(1, 2) = (2, 4), the same direction and twice as long
> −1·(1, 2) = (−1, −2), the opposite direction
To add arrows, put the tail of the second one on the tip of the first.`],
['Length',`Pythagoras gives the length, called the <b>norm</b>:
= ‖v‖ = √( v₁² + v₂² + ... + vₙ² )
> ‖(3, 4)‖ = √(9 + 16) = 5
Divide a vector by its length and you get a <b>unit vector</b> of length 1. The distance between two patients is ‖u − v‖. The L1 norm |v₁| + |v₂| + ... is a common alternative.`],
['Linear combinations',`Take some vectors, scale them, add them up:
= w = a·u + b·v
The set of everything you can reach is the <b>span</b>. In the plane, two arrows that do not lie on one line reach every point. Two arrows on the same line reach only that line.`],
['Basis',`A <b>basis</b> is a smallest set of vectors that reaches everything. The standard basis of the plane is e₁ = (1, 0) and e₂ = (0, 1), because (3, 2) = 3·e₁ + 2·e₂. Other bases describe the same point with other numbers. Finding a <b>better basis</b> for data is the idea behind PCA and learned embeddings.`]],
d:[()=>{const u=[ri(-5,5),ri(-5,5)],v=[ri(-5,5),ri(-5,5)],k=ri(2,3);return TQ(`u = ${V2(u)}, v = ${V2(v)}. What is u + ${k}v?`,V2([u[0]+k*v[0],u[1]+k*v[1]]),[V2([u[0]+v[0],u[1]+v[1]]),V2([k*(u[0]+v[0]),k*(u[1]+v[1])]),V2([u[0]-k*v[0],u[1]-k*v[1]]),V2([u[0]+k*v[0]+1,u[1]+k*v[1]])],`Scale v first: ${V2([k*v[0],k*v[1]])}. Then add position by position.`)},
()=>{const t=pick([[3,4,5],[6,8,10],[5,12,13],[8,6,10]]),s=[pick([-1,1]),pick([-1,1])];return NQ(`What is the length of ${V2([t[0]*s[0],t[1]*s[1]])}?`,t[2],`√(${t[0]**2} + ${t[1]**2}) = √${t[2]**2} = ${t[2]}. Signs vanish when you square.`,[t[0]+t[1],t[2]**2])},
()=>{const a=[ri(0,6),ri(0,6)],p=pick([[3,4],[4,3],[-3,4]]);return NQ(`How far apart are the points ${V2(a)} and ${V2([a[0]+p[0],a[1]+p[1]])}?`,5,`The difference is ${V2(p)}. Its length is √(9 + 16) = 5.`,[7,Math.abs(p[0]+p[1]),25])},
()=>{const k=nz(-3,3),u=[nz(-3,3),nz(-3,3)];const kk=k===1?2:k;return TQ(`Can ${V2(u)} and ${V2([u[0]*kk,u[1]*kk])} together reach every point of the plane?`,'No, they lie on one line',['Yes, two vectors always can','Yes, because neither is zero','No, you always need three'],`The second is ${F(kk)} times the first, so it adds no new direction.`)}]};
LES['dot-product']={s:[
['Multiply and add',`The <b>dot product</b> takes two vectors and returns one number. Multiply matching positions, then add.
= u · v = u₁v₁ + u₂v₂ + ... + uₙvₙ
> (1, 2, 3) · (4, 0, −1) = 4 + 0 − 3 = 1
Both vectors need the same length. This is the most common operation in all of AI: one neuron computes w · x + b.`],
['What it means',`= u · v = ‖u‖ · ‖v‖ · cos θ
θ is the angle between the arrows.
- Positive: they point in a similar direction.
- Zero: they are at a right angle, called <b>orthogonal</b>.
- Negative: they point in opposite directions.`],
['Cosine similarity',`Long vectors give big dot products even if the direction differs. Divide by the lengths to compare direction only:
= cos θ = ( u · v ) / ( ‖u‖·‖v‖ )
It lies between −1 and 1.
> u = (3, 4), v = (4, 3)
> u · v = 12 + 12 = 24, both lengths are 5
> cos θ = 24 / 25 = 0.96, almost the same direction
Search engines and language models compare text embeddings this way.`],
['Projection onto a direction',`If u has length 1, then v · u tells you how far v reaches in the direction of u, like the shadow of v on that line. PCA uses exactly this number.`],
['Weights as a question',`Read w · x as a weighted vote. Each feature xᵢ votes with strength wᵢ.
> w = (0.5, −2), x = (4, 1)
> w · x = 2 − 2 = 0. The two votes cancel
A <b>linear classifier</b> says "yes" when w · x + b > 0. Its boundary is the line where w · x + b = 0, and w is at a right angle to that line.`],
['The square of a length',`v · v = ‖v‖². So the sum of squared errors is a dot product too: if e is the vector of errors, then Σ eᵢ² = e · e. Papers use this shorthand all the time.`]],
d:[()=>{const n=ri(2,3),u=Array.from({length:n},()=>ri(-4,5)),v=Array.from({length:n},()=>ri(-4,5)),r=u.reduce((s,x,i)=>s+x*v[i],0);return NQ(`${V2(u)} · ${V2(v)} = ?`,r,`${u.map((x,i)=>`${F(x)}·${v[i]<0?`(${F(v[i])})`:v[i]}`).join(' + ')} = ${F(r)}.`,[u.reduce((s,x,i)=>s+x+v[i],0),-r])},
()=>{const a=ri(1,5),b=ri(1,5),ok=R()<.5,v=ok?[-b,a]:[b,a];return TQ(`Are ${V2([a,b])} and ${V2(v)} orthogonal?`,ok?'Yes, the dot product is 0':'No, the dot product is not 0',[ok?'No, the dot product is not 0':'Yes, the dot product is 0','Yes, because the lengths are equal'],`${a}·(${F(v[0])}) + ${b}·${v[1]} = ${F(a*v[0]+b*v[1])}.`)},
()=>{const p=pick([[[3,4],[4,3],.96],[[3,4],[5,0],.6],[[3,4],[0,2],.8],[[1,0],[0,3],0],[[2,0],[5,0],1],[[1,2],[-1,-2],-1]]);return NQ(`What is the cosine similarity of ${V2(p[0])} and ${V2(p[1])}?`,p[2],`Dot product divided by both lengths: ${F(p[0][0]*p[1][0]+p[0][1]*p[1][1])} / (${F(Math.hypot(...p[0]))}·${F(Math.hypot(...p[1]))}) = ${F(p[2])}.`,[p[0][0]*p[1][0]+p[0][1]*p[1][1],p[2]?-p[2]:1,.5])},
()=>{const w=[nz(-3,3),nz(-3,3)],b=ri(-3,3),x=[ri(-2,3),ri(-2,3)],z=w[0]*x[0]+w[1]*x[1]+b;return NQ(`A neuron has w = ${V2(w)} and b = ${F(b)}. The input is x = ${V2(x)}. What is w · x + b?`,z,`w · x = ${F(z-b)}, plus b gives ${F(z)}.`,[z-b,z-2*b])}]};
LES.matrices={s:[
['A table of numbers',`A <b>matrix</b> is a table with rows and columns. A 2 × 3 matrix has 2 rows and 3 columns, always rows first. The entry Aᵢⱼ sits in row i and column j. A dataset is a matrix too: one row per patient, one column per feature.`],
['Matrix times vector',`Take the dot product of every row with the vector.
= ( a  b ; c  d ) · (x, y) = (a·x + b·y, c·x + d·y)
> Rows (2, 1) and (0, 3), vector (4, 5)
> First: 2·4 + 1·5 = 13. Second: 0·4 + 3·5 = 15
> The result is (13, 15)
An m × n matrix takes a vector with n numbers and returns one with m numbers.`],
['The second view: mixing columns',`The same result is a combination of the columns: x times the first column plus y times the second column. So the columns tell you <b>where the basis vectors land</b>. The first column is where (1, 0) goes, the second is where (0, 1) goes.`],
['A matrix moves space',`Think of a matrix as an action on the whole plane. Straight lines stay straight, and the origin stays fixed.
- ( 2 0 ; 0 2 ) doubles every length
- ( −1 0 ; 0 1 ) mirrors left and right
- ( 0 −1 ; 1 0 ) turns by 90° to the left
- ( 1 1 ; 0 1 ) shears, like pushing a stack of cards
- ( 1 0 ; 0 1 ) is the <b>identity</b> I. It changes nothing.`],
['Transpose',`Aᵀ swaps rows and columns. A 2 × 3 matrix becomes 3 × 2. A matrix with A = Aᵀ is <b>symmetric</b>. Covariance matrices are symmetric.`],
['A neural network layer',`= h = activation( W·x + b )
W is a matrix with one row for each neuron. A layer from 784 inputs to 100 neurons has a W with 100 rows and 784 columns, so 78,400 weights, plus 100 biases. The matrix turns and stretches the data, the activation bends it.`]],
d:[()=>{const A=[[ri(-3,4),ri(-3,4)],[ri(-3,4),ri(-3,4)]],x=[ri(-3,4),ri(-3,4)],r=A.map(a=>a[0]*x[0]+a[1]*x[1]),t=[A[0][0]*x[0]+A[1][0]*x[1],A[0][1]*x[0]+A[1][1]*x[1]];return TQ(`${MT(A)} times ${V2(x)} = ?`,V2(r),[V2(t),V2([A[0][0]*x[0],A[1][1]*x[1]]),V2([r[1],r[0]]),V2([r[0]+1,r[1]]),V2([r[0],r[1]-1])],`Row 1: ${F(A[0][0])}·(${F(x[0])}) + ${F(A[0][1])}·(${F(x[1])}) = ${F(r[0])}. Row 2 gives ${F(r[1])}.`)},
()=>{const m=ri(2,5),n=ri(2,5);return TQ(`A is a ${m} × ${n} matrix. How many numbers must x have so that A·x works, and how many come out?`,`${n} in, ${m} out`,[`${m} in, ${n} out`,`${m} in, ${m} out`,`${n} in, ${n} out`,`${m*n} in, 1 out`],`Every row has ${n} entries and needs a partner for each. There are ${m} rows, so ${m} results.`)},
()=>{const i=ri(3,20)*10,o=ri(2,9)*10;return NQ(`A layer maps ${i} inputs to ${o} neurons, with biases. How many parameters does it have?`,i*o+o,`Weights: ${i}·${o} = ${i*o}. One bias per neuron: ${o}. Total ${i*o+o}.`,[i*o,i+o,i*o+i])},
()=>{const q=pick([[[[0,-1],[1,0]],'Turns by 90° to the left'],[[[-1,0],[0,1]],'Mirrors left and right'],[[[3,0],[0,3]],'Makes everything 3 times longer'],[[[1,0],[0,0]],'Flattens everything onto the x axis']]);return TQ(`What does ${MT(q[0])} do to the plane?`,q[1],['Turns by 90° to the left','Mirrors left and right','Makes everything 3 times longer','Flattens everything onto the x axis'],'Read the columns: they show where (1, 0) and (0, 1) land.')}]};
LES['matrix-multiply']={s:[
['One action after another',`If B moves space and then A moves space, the combined move is the matrix A·B. Read it from right to left: B acts first. This is why matrix multiplication exists.`],
['The rule',`The entry in row i and column j of A·B is the dot product of <b>row i of A</b> and <b>column j of B</b>.
= (AB)ᵢⱼ = Σₖ Aᵢₖ · Bₖⱼ
> A = ( 1 2 ; 3 4 ), B = ( 5 6 ; 7 8 )
> Row 1 with column 1: 1·5 + 2·7 = 19
> Row 1 with column 2: 1·6 + 2·8 = 22
> Row 2 with column 1: 3·5 + 4·7 = 43
> Row 2 with column 2: 3·6 + 4·8 = 50`],
['Check the shapes first',`= (m × <b>n</b>) · (<b>n</b> × p) → (m × p)
The inner numbers must match and then disappear. The outer numbers give the shape of the result. Shape errors are the most common bug in deep learning code, so write the shapes next to every line.
> (32 × 784) · (784 × 100) → (32 × 100)
> 32 images enter the layer together, and 32 rows of 100 features come out. That is a <b>batch</b>`],
['What is different from normal numbers',`- The order matters: A·B is usually not B·A.
- A·(B·C) = (A·B)·C, so you may group as you like.
- (A·B)ᵀ = Bᵀ·Aᵀ, the order flips.
- A·I = I·A = A`],
['Elementwise product',`The symbol ⊙ means multiplying matching positions of two matrices with the same shape. In NumPy and PyTorch, <code>A * B</code> is elementwise and <code>A @ B</code> is the matrix product. Mixing them up gives wrong results without an error message.`],
['Why GPUs?',`A product of two n × n matrices needs about n³ multiplications, and all of them are independent. A GPU does thousands at the same time. That is a big part of why deep learning became practical.`]],
d:[()=>{const[a,b,d,e]=[ri(2,6),ri(2,6),ri(2,6),ri(2,6)];return TQ(`A is ${a} × ${b} and B is ${b} × ${d}. What is the shape of A·B?`,`${a} × ${d}`,[`${b} × ${b}`,`${d} × ${a}`,`${a} × ${b}`,`${b} × ${d}`,'It is not possible'],`The inner ${b} matches and disappears. The outer numbers remain: ${a} × ${d}.`)},
()=>{const A=[[ri(-2,4),ri(-2,4)],[ri(-2,4),ri(-2,4)]],B=[[ri(-2,4),ri(-2,4)],[ri(-2,4),ri(-2,4)]],i=ri(0,1),j=ri(0,1),v=A[i][0]*B[0][j]+A[i][1]*B[1][j];return NQ(`${MT(A,(r)=>r===i)} · ${MT(B,(r,k)=>k===j)}<br>What is the entry in row ${i+1}, column ${j+1}?`,v,`Row ${i+1} of A with column ${j+1} of B: ${F(A[i][0])}·(${F(B[0][j])}) + ${F(A[i][1])}·(${F(B[1][j])}) = ${F(v)}.`,[A[i][j]*B[i][j],A[0][j]*B[i][0]+A[1][j]*B[i][1]])},
()=>{const b=pick([16,32,64]),i=pick([128,256,784]),o=pick([10,64,100]);return TQ(`X has shape ${b} × ${i} (a batch). You want ${o} outputs per example with X·W. Which shape must W have?`,`${i} × ${o}`,[`${o} × ${i}`,`${b} × ${o}`,`${i} × ${b}`],`(${b} × ${i})·(${i} × ${o}) → (${b} × ${o}).`)},
()=>TQ('In which case is A·B equal to B·A for every A?','When B is the identity matrix',['Always','When A and B have the same shape','When B is symmetric'],'The identity changes nothing on either side. In general the order matters.')]};
LES.systems={s:[
['Several equations at once',`> 2x + y = 7
> x − y = 2
One pair (x, y) must satisfy both. Each equation is a line, and the solution is the point where the lines cross. With matrices the whole system is one line of text:
= A·x = b`],
['Elimination',`Subtract a multiple of one equation from another so that one unknown disappears. This is <b>Gaussian elimination</b>.
> Start: 2x + y = 7 and x − y = 2
> Take equation 2 minus ½ of equation 1: −1.5y = −1.5, so y = 1
> Put it back: 2x + 1 = 7, so x = 3
> Check in equation 2: 3 − 1 = 2 ✓
You may multiply an equation by a number, swap two equations, or add a multiple of one to another. The solution stays the same.`],
['How many solutions?',`- <b>One</b>: the lines cross.
- <b>None</b>: the lines are parallel.
- <b>Infinitely many</b>: both equations describe the same line.
More unknowns than equations usually means infinitely many solutions. A neural network with more weights than data points is in this situation.`],
['The inverse',`A⁻¹ is the matrix that undoes A, so A⁻¹·A = I. Then x = A⁻¹·b. For a 2 × 2 matrix:
= ( a b ; c d )⁻¹ = 1/(ad − bc) · ( d −b ; −c a )
> A = ( 2 1 ; 1 1 ): ad − bc = 1, so A⁻¹ = ( 1 −1 ; −1 2 )
If ad − bc = 0, there is no inverse. The matrix has squashed the plane flat, and nobody can undo that.`],
['Practice in code',`Do not compute the inverse to solve a system. <code>np.linalg.solve(A, b)</code> uses elimination. It is faster and has smaller rounding errors.`],
['When data disagree',`Real data have more equations than unknowns, and measurements contain noise. Then no exact solution exists. We look for the x with the smallest error instead. That is <b>least squares</b>, the topic of the projection lesson.`]],
d:[()=>{const x=ri(-4,5),y=ri(-4,5),a=ri(1,3),b=ri(1,3);return TQ(`Solve: ${pol([a,0])} + ${b===1?'':b}y = ${F(a*x+b*y)} and x − y = ${F(x-y)}`,`x = ${F(x)}, y = ${F(y)}`,[`x = ${F(y)}, y = ${F(x)}`,`x = ${F(x+1)}, y = ${F(y+1)}`,`x = ${F(-x)}, y = ${F(y)}`,`x = ${F(x+2)}, y = ${F(y-1)}`],`From the second equation x = y ${x-y<0?'−':'+'} ${Math.abs(x-y)}. Put this into the first: ${a+b}y = ${F((a+b)*y)}, so y = ${F(y)} and x = ${F(x)}.`)},
()=>{const q=pick([[[1,2],[2,4],4,8,'Infinitely many'],[[1,2],[2,4],4,9,'None'],[[1,2],[3,1],4,5,'Exactly one']]);return TQ(`How many solutions? ${pol([q[0][0],0])} + ${q[0][1]}y = ${q[2]} and ${pol([q[1][0],0])} + ${q[1][1]===1?'':q[1][1]}y = ${q[3]}`,q[4],['Infinitely many','None','Exactly one'],q[4]==='Exactly one'?'The lines have different slopes, so they cross once.':`The left side of equation 2 is twice that of equation 1. The right side is ${q[4]==='None'?'not, so the lines are parallel':'too, so it is the same line'}.`)},
()=>{const a=ri(1,4),d=ri(1,4),b=ri(0,3),e=ri(0,3),D=a*d-b*e;return TQ(`Does ${MT([[a,b],[e,d]])} have an inverse?`,D?'Yes':'No',[D?'No':'Yes','Only if it is symmetric'],`ad − bc = ${a}·${d} − ${b}·${e} = ${F(D)}. ${D?'It is not zero, so the inverse exists.':'Zero means no inverse.'}`)}]};
LES.determinant={s:[
['How much does area grow?',`A matrix moves the unit square, with area 1, to a parallelogram. The <b>determinant</b> is the area of that parallelogram.
= det ( a b ; c d ) = a·d − b·c
> det ( 3 1 ; 0 2 ) = 3·2 − 1·0 = 6. Every area becomes 6 times larger`],
['What the sign says',`A negative determinant means that the plane was flipped over, like a mirror image. The size of the area is the absolute value.`],
['Zero is special',`If the determinant is 0, the parallelogram is flat. The plane was squashed onto a line or a point.
- The matrix has no inverse.
- The columns lie on one line.
- Information is lost: many inputs give the same output.`],
['Linear independence',`Vectors are <b>independent</b> if none of them is a combination of the others. Each one adds a new direction.
> (1, 2) and (2, 4): dependent, the second is twice the first
> (1, 2) and (2, 1): independent
In data, height in cm and height in inches are dependent columns. One of them is useless and makes regression unstable.`],
['Rank',`The <b>rank</b> of a matrix is the number of independent columns. It equals the number of independent rows. It is the dimension of everything the matrix can output.
> ( 1 2 ; 2 4 ) has rank 1
> A dataset with 50 columns and rank 10 really has only 10 different directions
<b>Low-rank</b> matrices need few numbers. LoRA, a popular way to fine-tune language models, adds only a low-rank update to the big weight matrices.`],
['Useful facts',`= det(A·B) = det(A)·det(B)     det(I) = 1     det(A⁻¹) = 1/det(A)
Generative models called normalizing flows use the determinant to track how a transformation stretches probability.`]],
d:[()=>{const m=[[ri(-3,5),ri(-3,5)],[ri(-3,5),ri(-3,5)]],D=m[0][0]*m[1][1]-m[0][1]*m[1][0];return NQ(`det ${MT(m)} = ?`,D,`a·d − b·c = ${F(m[0][0]*m[1][1])} − (${F(m[0][1]*m[1][0])}) = ${F(D)}.`,[m[0][0]*m[1][1]+m[0][1]*m[1][0],-D])},
()=>{const u=[nz(-3,4),nz(-3,4)],k=ri(2,3),dep=R()<.5,v=dep?[u[0]*k,u[1]*k]:[u[0]*k,u[1]*k+1];return TQ(`What is the rank of ${MT([[u[0],v[0]],[u[1],v[1]]])}?`,dep?1:2,[dep?2:1,0,4],dep?`The second column is ${k} times the first, so there is only one direction.`:`det = ${F(u[0]*v[1]-v[0]*u[1])}, not zero, so both columns are independent.`)},
()=>{const a=ri(2,5),b=nz(-4,4);return NQ(`det(A) = ${a} and det(B) = ${F(b)}. What is det(A·B)?`,a*b,`Areas are scaled one after the other: ${a}·(${F(b)}) = ${F(a*b)}.`,[a+b,a-b])},
()=>{const d=pick([-1,1])*ri(2,6);return TQ(`A has determinant ${F(d)}. What happens to a shape with area 2?`,`Its area becomes ${2*Math.abs(d)}${d<0?', and it is mirrored':''}`,[`Its area becomes ${2*Math.abs(d)}${d<0?'':', and it is mirrored'}`,`Its area becomes ${2+Math.abs(d)}`,'Its area stays 2'],'Multiply the area by |det|. A negative sign means a flip.')}]};
LES.projection={s:[
['The closest point on a line',`You have a vector b and a line in the direction a. Which point on the line is closest to b? Drop a straight line from b that meets a at a <b>right angle</b>. The foot is the <b>projection</b> p of b onto a.`],
['Derive the formula',`The point lies on the line, so p = t·a for some number t. The error e = b − t·a must be orthogonal to a.
> a · (b − t·a) = 0
> a · b − t·(a · a) = 0
= t = ( a · b ) / ( a · a )     p = t·a
> a = (2, 1), b = (3, 4): a·b = 10, a·a = 5, so t = 2
> p = (4, 2). Error e = (−1, 2). Check: a · e = −2 + 2 = 0 ✓`],
['Least squares',`In regression every patient gives one equation, and noise makes them disagree. X·w = y has no exact solution. The predictions X·w can only reach the space spanned by the columns of X. The best we can do is to project y onto that space.
The error must be orthogonal to every column of X:
= Xᵀ( y − X·w ) = 0
= w = ( XᵀX )⁻¹ Xᵀ y
These are the <b>normal equations</b>. You get the same result when you set the gradient of ‖y − X·w‖² to zero.`],
['One slope by hand',`> Model ŷ = w·x without intercept. Data: x = (1, 2, 3), y = (2, 3, 7)
> x · y = 2 + 6 + 21 = 29, x · x = 14
> w = 29/14 ≈ 2.07`],
['Orthogonal directions',`If basis vectors have length 1 and are at right angles, they are <b>orthonormal</b>. Then every coefficient is just a dot product, and no system has to be solved. A matrix Q with orthonormal columns has QᵀQ = I. It rotates or mirrors but never stretches.`],
['When XᵀX has no inverse',`If two features are copies of each other, XᵀX has determinant 0 and w is not unique. <b>Ridge regression</b> adds a small value λ to the diagonal: w = (XᵀX + λI)⁻¹Xᵀy. That always works for λ > 0 and keeps the weights small.`]],
d:[()=>{const a=[ri(1,3),ri(0,2)],t=nz(-2,3),e=pick([1,-1]),b=[t*a[0]-e*a[1],t*a[1]+e*a[0]];return TQ(`Project b = ${V2(b)} onto a = ${V2(a)}. What is p?`,V2([t*a[0],t*a[1]]),[V2(b),V2([(t+1)*a[0],(t+1)*a[1]]),V2([-t*a[0],-t*a[1]]),V2([(t-2)*a[0],(t-2)*a[1]])],`t = a·b / a·a = ${F(a[0]*b[0]+a[1]*b[1])} / ${a[0]**2+a[1]**2} = ${F(t)}. Then p = ${F(t)}·a.`)},
()=>{const x=[1,2,ri(1,3)],w=ri(1,3),n=[ri(-1,1),ri(-1,1),ri(-1,1)],y=x.map((v,i)=>v*w+n[i]),xy=x.reduce((s,v,i)=>s+v*y[i],0),xx=x.reduce((s,v)=>s+v*v,0);return NQ(`Fit ŷ = w·x to x = ${V2(x)}, y = ${V2(y)}. What is the best w?`,xy/xx,`w = x·y / x·x = ${F(xy)} / ${xx} = ${F(xy/xx)}.`,[xx/xy,xy,y[0]/x[0]])},
()=>TQ('What is true for the error vector of a least squares fit?','It is orthogonal to every feature column',['It is always zero','It is parallel to the predictions','All its entries are positive'],'If the error had a part along some column, changing that weight would reduce it further.')]};
LES.eigenvectors={s:[
['Directions that do not turn',`A matrix usually turns a vector. Some special vectors keep their direction and only get longer or shorter. These are the <b>eigenvectors</b>. The stretch factor is the <b>eigenvalue</b> λ.
= A·v = λ·v
> A = ( 2 1 ; 1 2 ), v = (1, 1)
> A·v = (3, 3) = 3·v. So v is an eigenvector with λ = 3
> v = (1, −1) gives (1, −1), so λ = 1`],
['Find them for a 2 × 2 matrix',`A·v = λ·v means (A − λI)·v = 0 for a vector that is not zero. So A − λI must squash the plane, and its determinant is 0.
> det ( 2−λ 1 ; 1 2−λ ) = (2 − λ)² − 1 = 0
> 2 − λ = ±1, so λ = 1 or λ = 3
A quick check: the sum of the eigenvalues equals the diagonal sum (<b>trace</b>), here 4. The product equals the determinant, here 3.`],
['Symmetric matrices are friendly',`If A = Aᵀ, all eigenvalues are real numbers and the eigenvectors are at right angles. Then
= A = Q Λ Qᵀ
Q holds the eigenvectors, Λ (capital lambda) holds the eigenvalues on its diagonal. In words: rotate, stretch, rotate back.`],
['PCA: the main directions of data',`<b>Principal component analysis</b> asks: along which direction do the data vary most?
- Centre the data: subtract the mean of each column.
- Compute the covariance matrix C = XᵀX / (n − 1).
- Its eigenvector with the largest eigenvalue is the first principal component.
- The eigenvalue is the variance along that direction.
> Eigenvalues 6, 3 and 1. The first component explains 6/10 = 60% of the variance
Keep the first few components and you compress the data with little loss. Scale features first if their units differ.`],
['SVD: for every matrix',`Not every matrix has eigenvectors, but every matrix has a <b>singular value decomposition</b>:
= A = U Σ Vᵀ
U and V are orthonormal, Σ is diagonal with singular values σ₁ ≥ σ₂ ≥ ... ≥ 0. Keeping only the k largest gives the best possible rank-k approximation of A. PCA is the SVD of centred data.`],
['Repeating a matrix',`Aⁿ·v grows like λⁿ along each eigenvector. If the largest |λ| is above 1, values explode. If it is below 1, they vanish. The same happens to gradients in deep and recurrent networks.
> λ = 1.1 over 100 steps: 1.1¹⁰⁰ ≈ 13,781
> λ = 0.9 over 100 steps: 0.9¹⁰⁰ ≈ 0.00003`]],
d:[()=>{const l=nz(-4,5),v=[nz(-3,3),nz(-3,3)];return NQ(`A·v = ${V2([l*v[0],l*v[1]])} for v = ${V2(v)}. What is the eigenvalue?`,l,`${V2([l*v[0],l*v[1]])} is ${F(l)} times ${V2(v)}.`,[-l,l*v[0]])},
()=>{const a=ri(1,5),b=ri(1,3);return TQ(`What are the eigenvalues of ${MT([[a,b],[b,a]])}?`,`${F(a-b)} and ${a+b}`,[`${a} and ${b}`,`${a} and ${a}`,`${F(-a-b)} and ${F(b-a)}`,`0 and ${2*a+1}`],`(${a} − λ)² = ${b*b}, so λ = ${a} ± ${b}. Check: the sum ${2*a} equals the trace.`)},
()=>{const e=[ri(5,9),ri(2,4),1],s=e.reduce((a,b)=>a+b);return NQ(`The covariance matrix has eigenvalues ${e.join(', ')}. What share of the variance do the first two components explain?`,Math.round((e[0]+e[1])/s*100),`(${e[0]} + ${e[1]}) / ${s} = ${Math.round((e[0]+e[1])/s*100)}%.`,[Math.round(e[0]/s*100),Math.round(e[1]/s*100)],0,'%')},
()=>{const A=[[ri(1,4),0],[0,ri(5,8)]];return TQ(`Which vector is an eigenvector of ${MT(A)}?`,'(0, 1)',['(1, 1)','(1, 2)','(2, −1)'],`A·(0, 1) = (0, ${A[1][1]}), which is ${A[1][1]}·(0, 1). A diagonal matrix stretches along the axes.`)}]};

L.push(
{id:'vectors',t:1,n:'Vectors',h:'Reach the target',g:'Combine two vectors to reach 3 targets exactly. At most 2 wrong checks earns full stars.',ic:'<path d="M6 28 30 8M30 8h-9M30 8v9M6 28h12"/>',c:'A <b>vector</b> is a list of numbers and also an arrow. Scaling and adding vectors gives <b>linear combinations</b>, and everything you can reach is the <b>span</b>. A model represents every patient, image or word as a vector.',m:'A gene expression profile is a vector with about 20,000 numbers. Patients with similar disease activity lie close together.',f:'w = a·u + b·v     ‖v‖ = √(Σ vᵢ²)',py:`import numpy as np
u, v = np.array([2, 1]), np.array([-1, 2])
w = 3 * u - 1 * v
np.linalg.norm(w)          # length`,r:LAB,x:'Write 3 patients as vectors with 4 features. Compute all distances. Then change glucose from mmol/L to mg/dL and compute again. What happened?',q:['u = (1, 3) and v = (−2, −6). What is their span?',['A line','The whole plane','A single point'],'v = −2·u, so both arrows lie on the same line.'],
run(c){const B=shuf([[[2,1],[-1,2]],[[1,2],[2,-1]],[[1,-1],[1,2]],[[2,1],[1,-1]]]);let k=0,a=1,b=1,miss=0,T,lk=0;const p=plane(c,8),s1=c.stat('Target'),s2=c.stat('a·u + b·v');const mk=()=>{let q;do q=[nz(-3,3),nz(-3,3)];while(Math.abs(q[0]*B[k][0][0]+q[1]*B[k][1][0])>7||Math.abs(q[0]*B[k][0][1]+q[1]*B[k][1][1])>7||q[0]===1&&q[1]===1);T=[q[0]*B[k][0][0]+q[1]*B[k][1][0],q[0]*B[k][0][1]+q[1]*B[k][1][1]]};
const w=()=>[a*B[k][0][0]+b*B[k][1][0],a*B[k][0][1]+b*B[k][1][1]],dr=()=>{const[u,v]=B[k],q=w();p.draw(`<path d="M${p.sx(T[0])-11} ${p.sy(T[1])}h22M${p.sx(T[0])} ${p.sy(T[1])-11}v22" stroke="#f39c1a" stroke-width="5"/>`+p.arrow(...u,'#ff8db1','u')+p.arrow(...v,'#cdb2f8','v')+p.arrow(a*u[0],a*u[1],'#cf1657')+p.arrow(q[0],q[1],'#7447cc','',a*u[0],a*u[1])+dot(p.sx(q[0]),p.sy(q[1]),6,'#47102f'));s1(`${k+1}/3: ${V2(T)}`);s2(V2(q))};
const sa=c.slider('a (scales u)',-4,4,1,a,v=>{a=v;if(T)dr()}),sb=c.slider('b (scales v)',-4,4,1,b,v=>{b=v;if(T)dr()});c.btn('Check',()=>{if(lk)return;const q=w();if(q[0]!==T[0]||q[1]!==T[1]){miss++;return c.no('The tip of your path must land on the yellow cross. Move a first, then see what is missing.','think')}if(k===2)return c.win(miss<=2?2:1,'Three targets reached. Two independent vectors can reach the whole plane.');lk=1;snd('good');c.say('Reached. New vectors, new target.');c.after(1000,()=>{k++;lk=0;mk();sa(1);sb(1);dr()})},1);mk();c.say('First walk a steps along u, then b steps along v. Reach the yellow cross.');dr()}},
{id:'dot-product',t:1,n:'Dot product',h:'How similar?',g:'Turn the purple vector to the right position in 4 tasks. At most 1 mistake earns full stars.',ic:'<path d="M6 28 32 24M6 28 24 6M18 26c0-4-2-7-4-8"/>',c:'The <b>dot product</b> multiplies matching entries and adds them. It is large when two vectors agree, zero at a right angle and negative when they oppose each other. Neurons, attention and search engines all run on it.',m:'To find similar patients or similar scans, systems embed them as vectors and rank them by cosine similarity.',f:'u · v = Σ uᵢvᵢ = ‖u‖‖v‖ cos θ',py:`import numpy as np
def cosine(u, v):
    return u @ v / (np.linalg.norm(u) * np.linalg.norm(v))
cosine(np.array([3, 4]), np.array([4, 3]))   # 0.96`,r:LAB,x:'Take 5 short sentences and count words to make vectors. Rank them by cosine similarity to the first. Where does it fail?',q:['u · v = 0 for two vectors that are not zero. What do you know?',['They are at a right angle','They are equal','One is twice the other'],'cos 90° = 0.'],
run(c){const u=[4*Math.cos(.5),4*Math.sin(.5)],Q=[['Make v orthogonal to u.',x=>Math.abs(x)<=.03,'Look for a right angle. The cosine must be 0.'],['Make the cosine similarity 0.5.',x=>Math.abs(x-.5)<=.03,'cos 60° = 0.5.'],['Make v as different from u as possible.',x=>x<=-.995,'The most negative cosine is −1: the opposite direction.'],['Make the dot product half of its largest possible value, but with a negative sign.',x=>Math.abs(x+.5)<=.03,'The largest value is ‖u‖·‖v‖. You need a cosine of −0.5.']];let k=0,a=20,miss=0,lk=0;const p=plane(c,5),s1=c.stat('Task'),s2=c.stat('Angle'),q=el('p','qt');c.stage.prepend(q);
const cs=()=>Math.cos(a*Math.PI/180-.5),dr=sh=>{const v=[3*Math.cos(a*Math.PI/180),3*Math.sin(a*Math.PI/180)],t=3*cs()/1;p.draw(`<path d="M${p.sx(v[0])} ${p.sy(v[1])}L${p.sx(t*Math.cos(.5))} ${p.sy(t*Math.sin(.5))}" stroke="#f39c1a" stroke-width="3" stroke-dasharray="6 5"/>`+p.arrow(...u,'#cf1657','u')+p.arrow(...v,'#7447cc','v')+p.arrow(t*Math.cos(.5),t*Math.sin(.5),'#f39c1a','',0,0,7));s1(k+1+'/4');s2(Math.round(Math.acos(cl(cs(),-1,1))*180/Math.PI)+'°');q.textContent=Q[k][0]};c.stage.append(el('p','cap','The orange arrow is the shadow of v on u. Its length, with sign, is the dot product divided by ‖u‖.'));
c.slider('Direction of v',0,359,1,a,v=>{a=v;dr()},v=>v+'°');c.btn('Check',()=>{if(lk)return;if(!Q[k][1](cs())){miss++;return c.no(`Here the cosine is ${F(cs())} and u · v is ${F(12*cs(),1)}. ${Q[k][2]}`,'think')}if(k===3)return c.win(miss<=1?2:1,'You can now see a dot product instead of only computing it.');lk=1;snd('good');c.say(`Yes. u · v = ${F(12*cs(),1)}.`);c.after(1100,()=>{k++;lk=0;dr()})},1);c.say('u has length 4 and v has length 3. Only the angle can change.');dr()}},
{id:'matrices',t:1,n:'Matrices',h:'Move the plane',g:'Find the matrix that turns the pink flag into the dashed one, 3 times. At most 2 wrong checks earns full stars.',ic:'<path d="M10 5H6v24h4M30 5h4v24h-4M14 12h3M23 12h3M14 22h3M23 22h3"/>',c:'A <b>matrix</b> is an action on space. Its columns show where the basis vectors land, and everything else follows. A neural network layer is a matrix followed by a simple bend.',m:'Aligning two brain scans of the same patient uses a matrix that rotates, scales and shears one image onto the other.',f:'A·x = x₁·(column 1) + x₂·(column 2)',py:`import numpy as np
A = np.array([[0, -1],
              [1,  0]])      # turn 90 degrees left
A @ np.array([3, 1])         # [-1, 3]`,r:LAB,x:'Write the matrix that rotates by angle θ. Check that rotating by 30° three times equals rotating by 90° once.',q:['The columns of A are (2, 0) and (0, 3). Where does (1, 1) go?',['(2, 3)','(3, 2)','(5, 5)'],'1·(2, 0) + 1·(0, 3) = (2, 3).'],
run(c){const S=[[0,0],[0,2],[1.3,1.5],[0,1]],Q=[pick([[2,0,0,1],[-1,0,0,1],[1,0,0,-1]]),pick([[0,-1,1,0],[0,1,-1,0]]),pick([[1,1,0,2],[2,-1,0,1],[1,0,1,2]])];let k=0,m=[1,0,0,1],miss=0,lk=0;const p=plane(c,5,'Column 1 (red arrow) is where (1, 0) lands. Column 2 (purple arrow) is where (0, 1) lands.'),s1=c.stat('Round'),bx=el('div');c.ctl.prepend(bx);const mp=(M,q)=>[M[0]*q[0]+M[1]*q[1],M[2]*q[0]+M[3]*q[1]],sh=(M,st)=>`<path d="${S.map((q,i)=>{const r=mp(M,q);return(i?'L':'M')+p.sx(r[0])+' '+p.sy(r[1])}).join('')}" ${st}/>`;
const dr=()=>{p.draw(sh(m,'fill="#ff9dbb" opacity=".7" stroke="#cf1657" stroke-width="4" stroke-linejoin="round"')+sh(Q[k],'fill="none" stroke="#47102f" stroke-width="4" stroke-dasharray="8 6" stroke-linejoin="round"')+p.arrow(m[0],m[2],'#cf1657')+p.arrow(m[1],m[3],'#7447cc'));s1(k+1+'/3');bx.innerHTML='A = '+MT([[m[0],m[1]],[m[2],m[3]]])};const st=['a (column 1, x)','b (column 2, x)','c (column 1, y)','d (column 2, y)'].map((t,i)=>c.slider(t,-2,2,1,m[i],v=>{m[i]=v;dr()}));
c.btn('Check',()=>{if(lk)return;if(m.some((v,i)=>v!==Q[k][i])){miss++;return c.no('The pole of the flag is the vertical direction, so it shows column 2. Set b and d first, then column 1.','think')}if(k===2)return c.win(miss<=2?2:1,'You built three transformations by placing two arrows each time.');lk=1;snd('good');c.say(k?'A rotation needs no stretch at all.':'Correct. Next, a turn.');c.after(1100,()=>{k++;lk=0;m=[1,0,0,1];st.forEach((f,i)=>f([1,0,0,1][i]))})},1);c.say('The pink flag starts where the identity matrix leaves it. Change the four numbers until it covers the dashed flag.');dr()}},
{id:'matrix-multiply',t:1,n:'Multiply',h:'Rows meet columns',g:'Solve 6 problems about shapes and products. At most 1 mistake earns full stars.',ic:'<path d="M4 8h14v6H4ZM24 4h6v24h-6ZM18 11h6"/>',c:'<b>Matrix multiplication</b> chains two actions. Each entry is a dot product of a row and a column. Inner sizes must match. A forward pass through a network is a series of such products with bends in between.',m:'A batch of 32 patients with 40 lab values is a 32 × 40 matrix. One multiplication scores all patients at once.',f:'(AB)ᵢⱼ = Σₖ AᵢₖBₖⱼ     (m×n)(n×p) → (m×p)',py:`import torch
X = torch.randn(32, 40)      # patients x features
W = torch.randn(40, 16)      # features x neurons
H = torch.relu(X @ W)        # 32 x 16
print(H.shape)`,r:LAB,x:'Write matrix multiplication with three for-loops. Compare its speed with <code>A @ B</code> for 200 × 200 matrices.',q:['Two linear layers without activation: W₂·(W₁·x). What is this equal to?',['One linear layer with the matrix W₂·W₁','A deeper and more powerful model','W₁·W₂·x'],'Matrix products group freely, so both layers collapse into one matrix.'],run:drillRun('matrix-multiply',6)},
{id:'systems',t:1,n:'Systems',h:'Solve by elimination',g:'Solve 2 systems step by step. At most 1 mistake earns full stars.',ic:'<path d="M5 28 33 7M7 6l24 22"/><circle cx="19.500" cy="17" r="3"/>',c:'<b>Elimination</b> removes one unknown at a time until the answer can be read off. The same procedure solves systems with thousands of unknowns. A system can have one, none or infinitely many solutions.',m:'Dose planning, image reconstruction in CT and mixed models in genetics all end in large linear systems.',f:'A·x = b  →  x = A⁻¹·b, if det A ≠ 0',py:`import numpy as np
A = np.array([[2., 1.], [1., -1.]])
b = np.array([7., 2.])
np.linalg.solve(A, b)        # [3. 1.]`,r:LAB,x:'Solve a system with 3 equations by hand and check it with NumPy. Then make it unsolvable by changing one number.',q:['You have 100 weights but only 20 training examples. How many weight settings fit a linear model perfectly?',['Usually infinitely many','Exactly one','None'],'There are fewer equations than unknowns. Regularisation or the optimiser decides which solution you get.'],
run(c){let k=0,st=0,miss=0,q,lk=0;const mk=()=>{for(;;){const x=nz(-3,4),y=nz(-3,4),a=ri(1,3),b=nz(-3,3),m=ri(2,3),d=a*m,e=nz(-4,4);if(e!==b*m&&Math.abs(x)<=4&&x!==y)return{x,y,a,b,m,d,e,f:a*x+b*y,g:d*x+e*y}}};const p=plane(c,6),w=c.stage.appendChild(el('div','ex')),s1=c.stat('System'),s2=c.stat('Mistakes'),eq=(a,b,f)=>{const t=b?`${b<0?(a?' − ':'−'):(a?' + ':'')}${Math.abs(b)===1?'':Math.abs(b)}y`:'';return `${a?pol([a,0]):''}${t} = ${F(f)}`};
const dr=()=>{const{x,y,a,b,m,d,e,f,g}=q,E=e-m*b,G=g-m*f;p.draw(p.curve(u=>(f-a*u)/b,'#cf1657')+(st<1?p.curve(u=>(g-d*u)/e,'#7447cc'):p.curve(()=>G/E,'#7447cc'))+(st>2?dot(p.sx(x),p.sy(y),9,'#ffd45e','#47102f',3):''));w.innerHTML=`<p>Equation 1 (pink): ${eq(a,b,f)}</p><p>Equation 2 (purple): ${st<1?eq(d,e,g):eq(0,E,G)}</p>${st>1?`<p>y = ${F(y)}</p>`:''}${st>2?`<p>x = ${F(x)}</p>`:''}`;s1(k+1+'/2');s2(miss);if(st>2)return;
const A=[[`Subtract how many times equation 1 from equation 2 to remove x?`,m,[1/m,m+1,-m],`Equation 2 has ${d}x and equation 1 has ${a}x. How many times does ${a} fit into ${d}?`],[`Equation 2 now has only y. What is y?`,y,[-y,G,y+1],`Divide ${F(G)} by ${F(E)}.`],[`Put y = ${F(y)} into equation 1. What is x?`,x,[-x,x+1,x-2],`${a===1?'':a}x = ${F(f)} − (${F(b*y)}) = ${F(f-b*y)}. Then divide by ${a}.`]][st];const o=NQ('',A[1],'',A[2]);c.ask(A[0],shuf([o.a,...o.w]).map(v=>[v,v]),v=>{if(lk)return;if(v!==o.a){miss++;s2(miss);return c.no(A[3],'think')}st++;snd('good');dr();if(st<3)return c.say(st===1?'The purple line became horizontal, but the crossing point did not move.':'One unknown is known. Go back to equation 1.');lk=1;if(k)return c.win(miss<=1?2:1,'Both systems solved. The lines cross exactly at your answer.');c.say('Solved. The lines cross at your answer.');c.after(1600,()=>{k=1;st=0;lk=0;q=mk();dr()})})};q=mk();c.say('Two lines, one crossing point. Do not guess it from the picture, calculate it.');dr()}},
{id:'determinant',t:1,n:'Rank',h:'Area and collapse',g:'Place column 2 to get the right determinant in 4 tasks. At most 1 mistake earns full stars.',ic:'<path d="M6 28 14 8h20l-8 20Z"/>',c:'The <b>determinant</b> measures how a matrix changes area. Zero means collapse: the columns are dependent, the <b>rank</b> drops and information is lost for good.',m:'If two lab values always move together, the data matrix is nearly rank-deficient. Regression weights then become huge and unstable.',f:`det ${MT([['a','b'],['c','d']])} = a·d − b·c`,py:`import numpy as np
A = np.array([[1, 2], [2, 4]])
np.linalg.det(A)             # 0.0
np.linalg.matrix_rank(A)     # 1`,r:LAB,x:'Create a data matrix where one column is the sum of two others. Compute its rank, then add tiny noise and compute it again.',q:['A 3 × 3 matrix has rank 2. What does it do to space?',['It flattens 3D space onto a plane','It rotates space','It doubles all volumes'],'Two independent output directions remain, so the volume becomes 0.'],
run(c){const u=pick([[3,1],[2,1],[3,-1]]),Q=[['Make the area of the parallelogram exactly 6, without flipping (determinant 6).',6],['Make the columns dependent (determinant 0), but do not use the zero vector.',0],['Flip the plane: determinant −4.',-4],['Determinant 6 again, with a different second column than before.',6]].map(q=>[...q]);let k=0,v=[0,2],miss=0,lk=0,old='';const p=plane(c,5),s1=c.stat('Task'),q=el('p','qt'),bx=el('div');c.stage.prepend(q);c.ctl.prepend(bx);const D=()=>u[0]*v[1]-v[0]*u[1];
const dr=()=>{p.draw(`<path d="M${p.sx(0)} ${p.sy(0)}L${p.sx(u[0])} ${p.sy(u[1])}L${p.sx(u[0]+v[0])} ${p.sy(u[1]+v[1])}L${p.sx(v[0])} ${p.sy(v[1])}Z" fill="${D()<0?'#cdb2f8':'#ffc4d6'}" opacity=".8"/>`+p.arrow(...u,'#cf1657','col 1')+p.arrow(...v,'#7447cc','col 2'));s1(k+1+'/4');q.textContent=Q[k][0];bx.innerHTML='A = '+MT([[u[0],v[0]],[u[1],v[1]]])};c.slider('Column 2, x',-4,4,1,v[0],a=>{v[0]=a;dr()});c.slider('Column 2, y',-4,4,1,v[1],a=>{v[1]=a;dr()});
c.btn('Check',()=>{if(lk)return;const d=D();if(!v[0]&&!v[1])return c.no('The zero vector is not allowed. Find an arrow on the same line as column 1.','think');if(d!==Q[k][1]){miss++;return c.no(`Your determinant is ${u[0]}·(${F(v[1])}) − (${F(v[0])})·(${F(u[1])}) = ${F(d)}. You need ${F(Q[k][1])}.`,'think')}if(k===3&&v.join()===old)return c.no('That is the column you used in task 1. Slide it along the direction of column 1.','think');if(!k)old=v.join();if(k===3)return c.win(miss<=1?2:1,'Many different matrices share one determinant. Shearing never changes the area.');lk=1;snd('good');c.say(['Area 6.','Collapsed. This matrix has no inverse.','Flipped. The colour changed because the orientation did.'][k]);c.after(1100,()=>{k++;lk=0;dr()})},1);c.say('Column 1 is fixed. Calculate a·d − b·c for your choice of column 2.');dr()}},
{id:'projection',t:1,n:'Project',h:'The shortest distance',g:'Find the closest point on the line 3 times, then fit a slope. At most 1 mistake earns full stars.',ic:'<path d="M5 28 35 18M14 5l5 17M15.500 18.500l3-1 1.200 3.500"/>',c:'The <b>projection</b> is the closest point in a line or plane. The error is at a right angle to it. <b>Least squares regression</b> projects the measured outcomes onto the space that your features can reach.',m:'Every adjusted effect in a clinical paper ("adjusted for age and sex") comes from a projection like this.',f:'p = a·(a·b)/(a·a)     w = (XᵀX)⁻¹Xᵀy',py:`import numpy as np
x = np.array([1., 2., 3.]); y = np.array([2., 3., 7.])
w = x @ y / (x @ x)          # 2.07
error = y - w * x
x @ error                    # 0 (up to rounding)`,r:MLA,x:'Derive the normal equations twice: once with geometry (orthogonal error) and once with the gradient.',q:['Why must the least squares error be orthogonal to the features?',['Otherwise you could still reduce it by moving along a feature','Because noise is always orthogonal','Because features are independent'],'A remaining part along a feature means that its weight is not yet optimal.'],
run(c){const mk=()=>{const a=pick([[2,1],[1,2],[3,1],[2,-1]]),t=pick([-1,1.5,1,-1.5]),e=pick([1,-1])*pick([.6,.9]);return{a,t,b:[t*a[0]-e*a[1],t*a[1]+e*a[0]]}};let k=0,t=0,miss=0,q=mk(),lk=0;const p=plane(c,5,'Dark arrow: b. Orange: the error from your point to b.'),s1=c.stat('Round'),s2=c.stat('Error length');const set=c.slider('t (position p = t·a)',-2,2,.05,t,v=>{t=v;dr()},v=>F(v));
const dr=()=>{const{a,b}=q,P=[t*a[0],t*a[1]];p.draw(p.curve(x=>a[1]/a[0]*x,'#ffb0c8',-5,5,3)+p.arrow(...b,'#47102f','b')+p.arrow(...a,'#cf1657','a')+p.arrow(...b,'#f39c1a','',...P,4)+dot(p.sx(P[0]),p.sy(P[1]),8,'#7447cc','#fff',3));s1(k+1+'/4');s2(F(Math.hypot(b[0]-P[0],b[1]-P[1])))};
c.btn('This is the closest',()=>{if(lk||k>2)return;if(Math.abs(t-q.t)>.06){miss++;const e=q.a[0]*(q.b[0]-t*q.a[0])+q.a[1]*(q.b[1]-t*q.a[1]);return c.no(`a · error = ${F(e)}. It must be 0. ${e>0?'Increase':'Decrease'} t.`,'think')}snd('good');lk=1;k++;if(k<3){c.say(`Right: t = a·b / a·a = ${F(q.a[0]*q.b[0]+q.a[1]*q.b[1])} / ${q.a[0]**2+q.a[1]**2} = ${F(q.t)}.`);return c.after(1500,()=>{q=mk();lk=0;set(0)})}s1('4/4');c.say('Now use the formula without the picture.');const x=[1,2,3],w=ri(1,3),y=[w+1,2*w-1,3*w+ri(0,1)],xy=x.reduce((s,v,i)=>s+v*y[i],0),o=NQ('',xy/14,'',[14/xy,xy,y[2]/3+.3]);c.ask(`Three patients: x = (1, 2, 3), y = ${V2(y)}. Which slope w fits ŷ = w·x best?`,shuf([o.a,...o.w]).map(v=>[v,v]),v=>{if(v!==o.a){miss++;return c.no('w = (x · y) / (x · x). Here x · x = 14.','think')}c.win(miss<=1?2:1,`w = ${F(xy)}/14 = ${o.a}. Regression is a projection.`)})},1);c.say('Slide the purple point along the line until it is as close to b as possible. What does the angle look like?','think');dr()}},
{id:'eigenvectors',t:1,n:'Eigen',h:'The arrow that does not turn',g:'Find both eigenvector directions of 2 matrices, within 4 degrees. At most 1 mistake earns full stars.',ic:'<path d="M6 28 34 6M34 6h-8M34 6v8M12 23.500l-1-5M12 23.500l5-.500"/>',c:'An <b>eigenvector</b> keeps its direction under a matrix and is only stretched by its <b>eigenvalue</b>. The eigenvectors of a covariance matrix are the main directions of the data. That is <b>PCA</b>. The <b>SVD</b> extends the idea to every matrix.',m:'PCA of genetic data separates people by ancestry. Studies include the first components in the model, so ancestry does not look like a disease effect.',f:'A·v = λ·v     C = QΛQᵀ     A = UΣVᵀ',py:`import numpy as np
Xc = X - X.mean(0)
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
explained = S**2 / np.sum(S**2)
scores = Xc @ Vt[:2].T       # data in the first two components`,r:MLA,x:'Run PCA on the scikit-learn digits dataset. How many components keep 90% of the variance? Show some rebuilt digits.',q:['The first principal component explains 95% of the variance. Is it the best feature for predicting disease?',['Not necessarily, because PCA never looks at the labels','Yes, always','No, the last one is always better'],'High variance can come from age, scanner type or batch effects.'],
run(c){const Q=[pick([[2,1,1,2],[1,1,1,1]]),pick([[2,0,1,1],[2,1,0,1],[1,2,2,1]])];let k=0,a=10,miss=0,fd=[],lk=0;const mp=(M,x,y)=>[M[0]*x+M[1]*y,M[2]*x+M[3]*y],eig=M=>{const t=(M[0]+M[3])/2,s=Math.sqrt(t*t-(M[0]*M[3]-M[1]*M[2]));return[t+s,t-s].map(l=>{let v=Math.abs(M[1])>1e-9?[M[1],l-M[0]]:Math.abs(M[2])>1e-9?[l-M[3],M[2]]:[1,0];if(Math.hypot(...v)<1e-9)v=[0,1];return{l,a:(Math.atan2(v[1],v[0])*180/Math.PI+180)%180}})};let E=eig(Q[0]);
const p=plane(c,4,'Pink: your vector x, always length 1.2. Purple: A·x.'),s1=c.stat('Matrix'),s2=c.stat('Found'),bx=el('div');c.ctl.prepend(bx);const dr=()=>{const x=[1.2*Math.cos(a*Math.PI/180),1.2*Math.sin(a*Math.PI/180)],y=mp(Q[k],...x);p.draw(fd.map(e=>p.curve(u=>Math.tan(e.a*Math.PI/180)*u,'#ffd45e',e.a>89&&e.a<91?-.05:-4,e.a>89&&e.a<91?.05:4,6)+(Math.abs(e.a-90)<1?`<path d="M${p.sx(0)} 12V356" stroke="#ffd45e" stroke-width="6"/>`:'')).join('')+p.arrow(...y,'#7447cc','Ax',0,0,5)+p.arrow(...x,'#cf1657','x',0,0,5));s1(k+1+'/2');s2(fd.length+'/2');bx.innerHTML='A = '+MT([[Q[k][0],Q[k][1]],[Q[k][2],Q[k][3]]])};
const set=c.slider('Direction of x',0,179,1,a,v=>{a=v;dr()},v=>v+'°');c.btn('This is an eigenvector',()=>{if(lk)return;const e=E.find(e=>Math.min(Math.abs(e.a-a),180-Math.abs(e.a-a))<=4);if(!e){miss++;return c.no('A·x still points in another direction. Both arrows must lie on one line.','think')}if(fd.includes(e))return c.say('You have this direction already. Look for the other one.','think');fd.push(e);snd('good');dr();c.say(`Yes. A stretches this direction by λ = ${F(e.l)}.${Math.abs(e.l)<1e-9?' It is squashed to zero.':''}`);if(fd.length===2){if(k)return c.win(miss<=1?2:1,'Four eigenvectors found. Along these lines, a matrix acts like a simple number.');lk=1;c.after(1700,()=>{k=1;fd=[];lk=0;E=eig(Q[1]);set(10);c.say('A new matrix. Its two directions need not be at a right angle.')})}},1);c.say('Turn x and watch where A sends it. For most directions A·x turns away. For two of them it does not.');dr()}}
);
