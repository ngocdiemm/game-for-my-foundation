/* ---------- tier 0: calculus. LES[id] = lesson text and practice problems, L.push = the level ---------- */
const MML=['Mathematics for Machine Learning, chapter 5 (free book)','https://mml-book.github.io'],OCW1=['MIT 18.01, Single Variable Calculus (free course)','https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/'];
LES.functions={s:[
['What is a function?',`A function is a machine. You put one number in, and exactly one number comes out. We write y = f(x) and say "f of x". The input is x, the output is y.
= f(x) = 2x + 1
> Example: f(3)
> Replace every x by 3: f(3) = 2·3 + 1 = 7
> Replace every x by −2: f(−2) = 2·(−2) + 1 = −3
The same input always gives the same output. Two different inputs may share an output: for f(x) = x², both 3 and −3 give 9.`],
['The graph',`Put x on the horizontal axis and y on the vertical axis. For every x, draw a point at height f(x). All points together form the graph. If you can read a graph, you can read most figures in a research paper.`],
['Straight lines',`= y = m·x + b
- <b>m</b> is the slope. If x grows by 1, y changes by m.
- <b>b</b> is the intercept. It is the height of the line at x = 0.
> Find the line through (1, 5) and (3, 11)
> m = change in y / change in x = (11 − 5) / (3 − 1) = 3
> Use the point (1, 5): 5 = 3·1 + b, so b = 2
> The line is y = 3x + 2`],
['Powers and polynomials',`xⁿ means x multiplied by itself n times. x² = x·x is a parabola, a U shape. A polynomial adds several powers, like 2x³ − x + 4. Rules you need all the time:
= xᵃ · xᵇ = xᵃ⁺ᵇ     (xᵃ)ᵇ = xᵃᵇ     x⁻ⁿ = 1/xⁿ     x^(1/2) = √x     x⁰ = 1`],
['Move and stretch a graph',`= y = a·f(x − h) + k
- <b>k</b> moves the graph up.
- <b>h</b> moves it to the right. The minus sign surprises everyone: (x − 2) moves it 2 to the right.
- <b>a</b> stretches it vertically. A negative a flips it upside down.`],
['Put functions inside functions',`g(f(x)) means: first apply f, then give the result to g. This is <b>composition</b>. A neural network is a long composition of simple functions, so this small idea carries the whole of deep learning.
> f(x) = x + 1 and g(x) = x²
> g(f(2)) = g(3) = 9, but f(g(2)) = f(4) = 5. The order matters.`],
['The sum sign Σ',`Σ is only a short way to write a long addition.
= Σ xᵢ (i from 1 to 3) = x₁ + x₂ + x₃
> For x = (4, 1, 7): Σ xᵢ = 12, and Σ xᵢ² = 16 + 1 + 49 = 66
The mean of n numbers is (1/n)·Σ xᵢ.`]],
d:[()=>{const a=nz(-5,5),b=ri(-6,6),x=ri(-4,4);return NQ(`f(x) = ${pol([a,b])}. What is f(${F(x)})?`,a*x+b,`Replace x by ${F(x)}: ${F(a)}·(${F(x)}) ${b<0?'−':'+'} ${Math.abs(b)} = ${F(a*x+b)}.`,[a*x-b,a+x+b])},
()=>{const m=nz(-4,5),b=ri(-5,5),x=ri(0,3),g=ri(1,4);return NQ(`A line goes through (${x}, ${F(m*x+b)}) and (${x+g}, ${F(m*(x+g)+b)}). What is its slope?`,m,`Slope = change in y / change in x = ${F(m*g)} / ${g} = ${F(m)}.`,[m*g,-m])},
()=>{const a=ri(1,4),b=ri(1,4),x=ri(1,3);return NQ(`f(x) = x + ${a} and g(x) = ${b===1?'':b}x². What is g(f(${x}))?`,b*(x+a)**2,`First f(${x}) = ${x+a}. Then g(${x+a}) = ${b}·${(x+a)**2} = ${b*(x+a)**2}.`,[b*x*x+a,b*(x*x+a*a)])},
()=>{const h=nz(-4,4),k=nz(-4,4);return TQ(`y = (x ${h>0?'−':'+'} ${Math.abs(h)})² ${k<0?'−':'+'} ${Math.abs(k)}. Where is the lowest point of this parabola?`,`(${F(h)}, ${F(k)})`,[`(${F(-h)}, ${F(k)})`,`(${F(h)}, ${F(-k)})`,`(${F(-h)}, ${F(-k)})`],`The square is smallest (zero) when x = ${F(h)}. Then y = ${F(k)}.`)},
()=>{const v=[ri(1,6),ri(1,6),ri(1,6)];return NQ(`x = (${v.join(', ')}). What is Σ xᵢ²?`,v.reduce((s,a)=>s+a*a,0),`Square first, then add: ${v.map(a=>a*a).join(' + ')} = ${v.reduce((s,a)=>s+a*a,0)}.`,[v.reduce((s,a)=>s+a,0)**2,v.reduce((s,a)=>s+a,0)])}]};
LES['exp-log']={s:[
['Growing by multiplication',`A line adds the same amount in every step. An <b>exponential</b> multiplies by the same factor in every step. A cell culture that doubles every hour has 1, 2, 4, 8, 16... cells.
= N(t) = N₀ · 2ᵗ
N₀ is the amount at the start, because 2⁰ = 1.`],
['The number e',`e ≈ 2.718 is the base that makes calculus simple: the slope of eˣ at any point equals its own height. Every exponential can be written with e.
= y = C · e^(k·x)
- k > 0: growth. k < 0: decay.
- C is the value at x = 0.
- eᵃ · eᵇ = eᵃ⁺ᵇ and e⁰ = 1
- eˣ is always positive, even for very negative x`],
['The logarithm asks the question backwards',`ln(x) answers: "e to which power gives x?" It undoes the exponential.
= ln(eˣ) = x     e^(ln x) = x
> ln(1) = 0 because e⁰ = 1
> ln(e) = 1 because e¹ = e
> ln(0) does not exist: no power of e gives 0
In machine learning and in most code, "log" means the natural logarithm ln.`],
['Three rules of logarithms',`= ln(a·b) = ln a + ln b
= ln(a/b) = ln a − ln b
= ln(aⁿ) = n · ln a
Logs turn multiplication into addition. A model multiplies thousands of small probabilities, and the product would become 0 on a computer. Adding their logs is safe. This is why loss functions contain logs.`],
['Half-life, worked out',`A drug decays as C(t) = C₀·e^(−k·t). When is half of it left?
> We need e^(−k·t) = 1/2
> Take ln on both sides: −k·t = ln(1/2) = −ln 2
> So t = ln 2 / k ≈ 0.693 / k
> For k = 0.1 per hour, the half-life is about 6.9 hours`],
['The sigmoid',`= σ(x) = 1 / (1 + e⁻ˣ)
It squeezes any number into the range from 0 to 1, so we can read the output as a probability. σ(0) = 0.5, large x gives almost 1, very negative x gives almost 0. Its inverse is the <b>logit</b>: ln(p / (1 − p)), the log of the odds.`]],
d:[()=>{const a=ri(2,6),b=ri(2,5);return TQ(`Simplify e<sup>${a}</sup> · e<sup>${b}</sup>`,`e<sup>${a+b}</sup>`,[`e<sup>${a*b}</sup>`,`2e<sup>${a+b}</sup>`,`e<sup>${Math.abs(a-b)}</sup>`],`Same base: add the powers. ${a} + ${b} = ${a+b}.`)},
()=>{const n=ri(2,9);return TQ(`What is ln(e<sup>${n}</sup>)?`,n,[`e<sup>${n}</sup>`,1,`${n}e`],`ln undoes e to the power, so only the exponent ${n} is left.`)},
()=>{const a=ri(2,9),b=ri(2,9);return TQ(`ln ${a} + ln ${b} = ?`,`ln ${a*b}`,[`ln ${a+b}`,`ln ${a} · ln ${b}`,`ln(${a}/${b})`],`Adding logs means multiplying inside: ${a}·${b} = ${a*b}.`)},
()=>{const h=pick([2,3,4,6]),n=ri(2,4),c=pick([80,160,320,400]);return NQ(`A drug has a half-life of ${h} hours. You start with ${c} mg. How much is left after ${h*n} hours?`,c/2**n,`${h*n} hours are ${n} half-lives. ${c} divided by 2 exactly ${n} times gives ${F(c/2**n)} mg.`,[c/n,c/(2*n),c/2**(n+1)],2,' mg')},
()=>{const k=pick([.05,.1,.2,.35]);return NQ(`C(t) = 100·e<sup>−${k}t</sup>. What is the half-life? (ln 2 ≈ 0.693)`,.693/k,`t = ln 2 / k = 0.693 / ${k} = ${F(.693/k,1)}.`,[.693*k,1/k,2/k],1)}]};
LES.derivative={s:[
['How steep is a curve?',`A line has one slope. A curve has a different slope at every point. The <b>derivative</b> f′(x) is the slope of the curve at the point x. It tells you how fast the output changes when you change the input a little.`],
['Limits: getting closer and closer',`A limit asks: which value does an expression approach, even if you cannot plug the number in?
= lim(x→2) (x² − 4) / (x − 2)
> At x = 2 this is 0/0, which has no meaning
> Close to 2: x = 2.1 gives 4.1, x = 2.01 gives 4.01, x = 2.001 gives 4.001
> Algebra agrees: x² − 4 = (x − 2)(x + 2), so the fraction equals x + 2, which approaches 4
A function is <b>continuous</b> if its limit at each point equals its value there. In simple words: no jumps and no holes.`],
['From secant to tangent',`Take two points on the curve, at x and at x + h. The line through them is a <b>secant</b>. Its slope is rise over run:
= ( f(x + h) − f(x) ) / h
Now let h shrink towards 0. The secant turns into the <b>tangent</b>, and its slope becomes the derivative:
= f′(x) = lim(h→0) ( f(x + h) − f(x) ) / h`],
['Do it once by hand',`> f(x) = x²
> f(x + h) = (x + h)² = x² + 2xh + h²
> Subtract f(x): 2xh + h²
> Divide by h: 2x + h
> Let h → 0: f′(x) = 2x
So at x = 3 the parabola has slope 6. At x = 0 it is flat.`],
['How to read a derivative',`- f′(x) > 0: the function is rising there.
- f′(x) < 0: it is falling.
- f′(x) = 0: it is flat, maybe at a top or at a bottom.
Units help. If f is distance in km and x is time in hours, f′ is speed in km per hour. If f is the drug level in mg/L, f′ is mg/L per hour.
We also write dy/dx or df/dx. It reads: "a tiny change in y divided by the tiny change in x that caused it".`],
['Where no derivative exists',`At a sharp corner the left slope and the right slope differ. |x| has a corner at 0. ReLU, the most common activation function in deep learning, also has one. In practice software just picks a value there, usually 0.`]],
d:[()=>{const x=nz(-5,6);return NQ(`f(x) = x², so f′(x) = 2x. What is the slope at x = ${F(x)}?`,2*x,`f′(${F(x)}) = 2·(${F(x)}) = ${F(2*x)}.`,[x*x,x])},
()=>{const a=ri(2,7);return NQ(`What is lim(x→${a}) (x² − ${a*a}) / (x − ${a})?`,2*a,`x² − ${a*a} = (x − ${a})(x + ${a}). The fraction is x + ${a}, which approaches ${2*a}.`,[0,a,a*a])},
()=>{const x=ri(1,4),h=pick([1,.5,.1]);return NQ(`f(x) = x². What is the slope of the secant between x = ${x} and x = ${F(x+h)}?`,2*x+h,`(${F((x+h)**2)} − ${x*x}) / ${h} = ${F(2*x+h)}. The exact derivative is ${2*x}, and a smaller h gets closer to it.`,[2*x,(x+h)**2-x*x===2*x+h?x:(x+h)**2-x*x])},
()=>{const s=pick([[3,'rising'],[-2,'falling'],[0,'flat for a moment']]);return TQ(`f′(5) = ${F(s[0])}. What does the function do at x = 5?`,`It is ${s[1]}`,['It is rising','It is falling','It is flat for a moment','It equals zero'],`The sign of the derivative gives the direction. It says nothing about the height f(5).`)}]};
LES.rules={s:[
['Why rules?',`You will not compute limits by hand every time. A few rules cover almost every function in machine learning. Learn them like multiplication tables.`],
['The power rule',`= ( xⁿ )′ = n · xⁿ⁻¹
Bring the power down as a factor, then lower the power by one.
> (x³)′ = 3x²
> (x)′ = 1
> (5)′ = 0, a constant never changes
> (1/x)′ = (x⁻¹)′ = −x⁻² = −1/x²
> (√x)′ = (x^½)′ = ½·x^(−½) = 1 / (2√x)`],
['Constants and sums',`= ( c·f )′ = c·f′     ( f + g )′ = f′ + g′
> (4x³ − 5x + 7)′ = 4·3x² − 5 + 0 = 12x² − 5`],
['The product rule',`= ( f·g )′ = f′·g + f·g′
Each factor takes a turn at changing while the other one waits. Note that (f·g)′ is not f′·g′.
> (x²·eˣ)′ = 2x·eˣ + x²·eˣ`],
['The quotient rule',`= ( f / g )′ = ( f′·g − f·g′ ) / g²
> (x / (x + 1))′ = (1·(x + 1) − x·1) / (x + 1)² = 1 / (x + 1)²`],
['Derivatives to know by heart',`= ( eˣ )′ = eˣ     ( ln x )′ = 1/x
= ( sin x )′ = cos x     ( cos x )′ = −sin x
= σ′(x) = σ(x)·( 1 − σ(x) )     ( tanh x )′ = 1 − tanh² x
= ReLU′(x) = 1 if x > 0, and 0 if x < 0
The sigmoid slope is at most 0.25, at x = 0. Multiply many of those together and the gradient vanishes. That is one reason why deep networks switched to ReLU.`]],
d:[()=>{const n=ri(2,6),a=nz(-5,6);return TQ(`Differentiate ${pol([a,...Array(n).fill(0)])}`,pol([a*n,...Array(n-1).fill(0)]),[pol([a*n,...Array(n).fill(0)]),pol([a,...Array(n-1).fill(0)]),pol([a*(n-1),...Array(n-1).fill(0)]),pol([-a*n,...Array(n-1).fill(0)])],`Bring the power ${n} down: ${F(a)}·${n} = ${F(a*n)}. Then lower the power to ${n-1}.`)},
()=>{const c=[nz(-4,4),nz(-5,5),nz(-6,6),ri(-9,9)],d=dpol(c);return TQ(`Differentiate ${pol(c)}`,pol(d),[pol([c[0],c[1],c[2]]),pol([d[0],d[1],d[2]+(c[3]||1)]),pol([-d[0],d[1],d[2]]),pol([d[0],c[1],d[2]])],'Take each term alone and add the results. The constant disappears.')},
()=>{const a=ri(2,7);return TQ(`Differentiate ${a}·ln x`,`${a}/x`,[`${a}·ln x`,`1/(${a}x)`,`${a}x`],`(ln x)′ = 1/x, and the constant ${a} stays.`)},
()=>{const n=ri(2,5);return TQ(`Differentiate x<sup>${n}</sup>·eˣ`,`${n}x${n>2?`<sup>${n-1}</sup>`:''}·eˣ + x<sup>${n}</sup>·eˣ`,[`${n}x${n>2?`<sup>${n-1}</sup>`:''}·eˣ`,`x<sup>${n}</sup>·eˣ`,`${n}x${n>2?`<sup>${n-1}</sup>`:''} + eˣ`],'Product rule: f′·g + f·g′. The derivative of eˣ is eˣ itself.')},
()=>{const p=pick([.1,.2,.3,.4,.5,.8,.9]);return NQ(`A sigmoid outputs σ(x) = ${p}. What is its derivative at that point?`,p*(1-p),`σ′ = σ·(1 − σ) = ${p}·${F(1-p)} = ${F(p*(1-p))}.`,[1-p,p*p,p])}]};
LES['chain-rule']={s:[
['Functions inside functions',`Most useful functions are nested, like (3x + 1)² or e^(−x²). The <b>chain rule</b> tells you how a change travels from the inside to the outside.`],
['The idea with gears',`Gear A turns gear B 3 times as fast. Gear B turns gear C 2 times as fast. So C turns 3·2 = 6 times as fast as A. Rates along a chain are <b>multiplied</b>.`],
['The rule',`Call the inner part u. Then y depends on u, and u depends on x.
= dy/dx = dy/du · du/dx
= ( g(f(x)) )′ = g′( f(x) ) · f′(x)
In words: the derivative of the outside, with the inside left untouched, times the derivative of the inside.`],
['Worked examples',`> y = (3x + 1)²
> Inside: u = 3x + 1, so du/dx = 3. Outside: y = u², so dy/du = 2u
> dy/dx = 2(3x + 1)·3 = 6(3x + 1)
A second one:
> y = e^(−x²)
> Inside: u = −x², du/dx = −2x. Outside: eᵘ stays eᵘ
> dy/dx = −2x · e^(−x²)`],
['Longer chains',`With three layers you multiply three derivatives:
= dy/dx = dy/dv · dv/du · du/dx
This is exactly what <b>backpropagation</b> does. A network is a long chain, and training needs the derivative of the loss for every weight in it.`],
['The loss of one neuron',`Take a prediction ŷ = w·x + b and the loss L = (ŷ − y)².
> dL/dŷ = 2(ŷ − y)
> dŷ/dw = x
> dL/dw = 2(ŷ − y)·x
Check the meaning: if the prediction is too high and x is positive, the gradient is positive, so gradient descent lowers w. That is what you would do by hand.`]],
d:[()=>{const a=nz(-4,5),b=nz(-5,5),n=ri(2,4);const i=pol([a,b]),u=n>2?`<sup>${n-1}</sup>`:'';return TQ(`Differentiate (${i})<sup>${n}</sup>`,`${F(n*a)}(${i})${u}`,[`${n}(${i})${u}`===`${F(n*a)}(${i})${u}`?`${n+1}(${i})${u}`:`${n}(${i})${u}`,`${F(n*a)}(${i})<sup>${n}</sup>`,`${F(a)}(${i})${u}`],`Outside: ${n}·( )${u}. Inside derivative: ${F(a)}. Multiply: ${n}·(${F(a)}) = ${F(n*a)}.`)},
()=>{const a=nz(-5,6);const A=a===1?2:a;return TQ(`Differentiate e<sup>${pol([A,0])}</sup>`,`${A===-1?'−':F(A)}e<sup>${pol([A,0])}</sup>`,[`e<sup>${pol([A,0])}</sup>`,`${A===-1?'−':F(A)}e<sup>x</sup>`,`${F(A)}x·e<sup>${pol([A,0])}</sup>`],`The outside eᵘ stays the same. Multiply by the derivative of the inside, ${F(A)}.`)},
()=>{const n=ri(2,4),a=ri(1,6);return TQ(`Differentiate ln(x<sup>${n}</sup> + ${a})`,`${n}x${n>2?`<sup>${n-1}</sup>`:''} / (x<sup>${n}</sup> + ${a})`,[`1 / (x<sup>${n}</sup> + ${a})`,`${n}x${n>2?`<sup>${n-1}</sup>`:''}`,`ln(${n}x${n>2?`<sup>${n-1}</sup>`:''})`],'Outside: 1/u. Inside derivative goes to the top.')},
()=>{const w=ri(1,4),x=nz(-3,4),b=ri(-3,3),y=ri(-4,8),p=w*x+b,g=2*(p-y)*x;return NQ(`ŷ = w·x + b with w = ${w}, x = ${F(x)}, b = ${F(b)}. The true value is y = ${F(y)} and L = (ŷ − y)². What is dL/dw?`,g,`ŷ = ${F(p)}. dL/dŷ = 2·(${F(p)} − ${F(y)}) = ${F(2*(p-y))}. Times x = ${F(x)}: ${F(g)}.`,[2*(p-y),(p-y)**2,(p-y)*x])}]};
LES.optimise={s:[
['Where is the best point?',`Training a model means finding the input that makes a function as small as possible. At the bottom of a valley the curve is flat. So the first clue is:
= f′(x) = 0
Points where this holds are called <b>critical points</b>.`],
['The second derivative',`f″(x) is the derivative of the derivative. It measures how the slope changes, which is the <b>curvature</b>.
- f″ > 0: the curve bends upwards like a cup.
- f″ < 0: it bends downwards like a cap.
At a critical point this decides what you have found:
- f′ = 0 and f″ > 0: local <b>minimum</b>
- f′ = 0 and f″ < 0: local <b>maximum</b>
- f″ = 0: the test gives no answer, look closer`],
['A full example',`> f(x) = x³ − 3x
> f′(x) = 3x² − 3 = 0, so x² = 1, so x = 1 or x = −1
> f″(x) = 6x
> At x = 1: f″ = 6 > 0, a minimum. At x = −1: f″ = −6 < 0, a maximum`],
['Local and global',`A <b>local</b> minimum is the lowest point nearby. The <b>global</b> minimum is the lowest of all. A <b>convex</b> function has f″ ≥ 0 everywhere, a single bowl, so every local minimum is also global. Linear and logistic regression have convex losses. Neural networks do not.`],
['Approximate with a simple curve',`Near a point a, any smooth function looks like a line, and even more like a parabola. This is the <b>Taylor expansion</b>:
= f(x) ≈ f(a) + f′(a)·(x − a) + ½·f″(a)·(x − a)²
> eˣ near 0: f(0) = 1, f′(0) = 1, f″(0) = 1
> So eˣ ≈ 1 + x + x²/2. For x = 0.1 this gives 1.105, and the true value is 1.10517
Gradient descent trusts the line. Newton's method trusts the parabola.`],
['The mean is an optimum',`Which single number c is closest to the data in squared distance?
> f(c) = Σ (xᵢ − c)²
> f′(c) = −2·Σ (xᵢ − c) = 0
> Σ xᵢ = n·c, so c = (1/n)·Σ xᵢ
It is the mean. Many formulas in statistics come from exactly this step: write a loss, differentiate, set it to zero.`]],
d:[()=>{const a=ri(1,4),h=nz(-5,5);return NQ(`f(x) = ${pol([a,-2*a*h,ri(-5,5)])}. Where is its minimum?`,h,`f′(x) = ${pol([2*a,-2*a*h])} = 0 gives x = ${F(h)}. f″ = ${2*a} > 0, so it is a minimum.`,[-h,2*h,-2*a*h])},
()=>{const f=pick([[0,4,'a local minimum'],[0,-3,'a local maximum'],[2,5,'not a critical point'],[-1,-2,'not a critical point']]);return TQ(`At some point f′ = ${F(f[0])} and f″ = ${F(f[1])}. What is this point?`,`It is ${f[2]}`,['It is a local minimum','It is a local maximum','It is not a critical point','It is always the global minimum'],f[0]?'The slope is not zero, so the function is still moving.':`The slope is zero, and f″ ${f[1]>0?'> 0 means a cup: minimum':'< 0 means a cap: maximum'}.`)},
()=>{const a=nz(-3,4),b=nz(-5,5),x=ri(-3,3);return NQ(`f(x) = ${pol([a,b,0,0])}. What is f″(${F(x)})?`,6*a*x+2*b,`f′ = ${pol([3*a,2*b,0])}. f″ = ${pol([6*a,2*b])}. At ${F(x)} this is ${F(6*a*x+2*b)}.`,[3*a*x*x+2*b*x,6*a*x])},
()=>{const x=pick([.1,.2,.3]);return NQ(`Use eˣ ≈ 1 + x + x²/2. What is e<sup>${x}</sup> approximately?`,1+x+x*x/2,`1 + ${x} + ${F(x*x,3)}/2 = ${F(1+x+x*x/2,3)}. The exact value is ${F(Math.exp(x),4)}.`,[1+x,1+x+x*x,x+x*x/2],3)}]};
LES.gradient={s:[
['More than one input',`A loss depends on many weights, not one. Take a function of two inputs, f(x, y). Its graph is a landscape: x and y are the position on the map, f is the height.`],
['Contour lines',`A hiking map joins points of equal height by <b>contour lines</b>. Lines close together mean steep ground. Far apart means flat. We will draw losses this way.`],
['Partial derivatives',`Change only x and keep y fixed, as if y were a plain number. The slope you get is the <b>partial derivative</b> ∂f/∂x.
> f(x, y) = x² + 3xy + y²
> ∂f/∂x = 2x + 3y (y is treated as a constant)
> ∂f/∂y = 3x + 2y (x is treated as a constant)`],
['The gradient',`Put all partial derivatives into one vector:
= ∇f = ( ∂f/∂x , ∂f/∂y )
> At (1, 2): ∇f = (2·1 + 3·2, 3·1 + 2·2) = (8, 7)
Three facts to remember:
- ∇f points in the direction of steepest <b>increase</b>.
- −∇f points in the direction of steepest <b>decrease</b>.
- ∇f is always at a right angle to the contour line.`],
['Gradient descent',`Stand somewhere, compute the gradient, take a small step against it, repeat:
= w ← w − η · ∇L(w)
η (eta) is the learning rate.
> w = (2, 1), ∇L = (4, −2), η = 0.1
> New w = (2 − 0.4, 1 + 0.2) = (1.6, 1.2)
A model with a million weights does the same thing with a gradient of a million numbers.`],
['Saddle points, Jacobian, Hessian',`- A <b>saddle</b> is flat, but rises in one direction and falls in another. In high dimensions saddles are more common than bad local minima.
- The <b>Jacobian</b> is the table of all partial derivatives when a function has several outputs.
- The <b>Hessian</b> is the table of all second derivatives. It describes the curvature in every direction.
You need only the names for now. Backprop multiplies Jacobians for you.`]],
d:[()=>{const a=ri(1,4),b=nz(-4,4),c=ri(1,4),x=ri(-2,3),y=ri(-2,3);return NQ(`f(x, y) = ${a===1?'':a}x² ${b<0?'−':'+'} ${Math.abs(b)}xy + ${c===1?'':c}y². What is ∂f/∂x at (${F(x)}, ${F(y)})?`,2*a*x+b*y,`Treat y as a constant: ∂f/∂x = ${2*a}x ${b<0?'−':'+'} ${Math.abs(b)}y = ${F(2*a*x+b*y)}.`,[2*c*y+b*x,2*a*x,a*x*x+b*x*y+c*y*y])},
()=>{const w=ri(-3,5),g=nz(-6,6),e=pick([.1,.5,.01]);return NQ(`Gradient descent: w = ${F(w)}, dL/dw = ${F(g)}, learning rate ${e}. What is the new w?`,w-e*g,`w − η·gradient = ${F(w)} − ${e}·(${F(g)}) = ${F(w-e*g)}.`,[w+e*g,w-g,-e*g])},
()=>{const g=[nz(-5,5),nz(-5,5)],f=v=>`(${F(v[0])}, ${F(v[1])})`;return TQ(`∇f = ${f(g)} at some point. In which direction does f fall fastest?`,f([-g[0],-g[1]]),[f(g),f([-g[0],g[1]]),f([g[0],-g[1]])],'The gradient points uphill. Flip both signs to go downhill.')},
()=>{const a=ri(2,5),n=ri(2,3);return TQ(`f(x, y) = x<sup>${n}</sup>·y + ${a}y. What is ∂f/∂y?`,`x<sup>${n}</sup> + ${a}`,[`${n}x${n>2?'²':''}·y`,`x<sup>${n}</sup>`,`${n}x${n>2?'²':''} + ${a}`],`x is a constant here, so x${n===2?'²':'³'}·y gives x${n===2?'²':'³'}, and ${a}y gives ${a}.`)}]};
LES.integral={s:[
['Adding up tiny pieces',`A derivative takes a function apart into its slopes. An <b>integral</b> puts pieces back together. It measures the area between a curve and the x axis.
= ∫ₐᵇ f(x) dx
Read it as: from a to b, add up all the thin strips with height f(x) and width dx. Area below the axis counts as negative.`],
['Riemann sums',`Cut the range into n strips and replace each one by a rectangle. The width is Δx = (b − a)/n.
= area ≈ Σ f(xᵢ) · Δx
> f(x) = x² from 0 to 3 with 3 strips, using the middle of each strip
> Heights: 0.5² = 0.25, 1.5² = 2.25, 2.5² = 6.25. Width 1
> Sum = 8.75. The exact area is 9
More strips give a better answer. The limit of infinitely many strips is the integral.`],
['The fundamental theorem of calculus',`Integration undoes differentiation. Find a function F whose derivative is f, an <b>antiderivative</b>. Then
= ∫ₐᵇ f(x) dx = F(b) − F(a)
> f(x) = x², and F(x) = x³/3 because (x³/3)′ = x²
> ∫₀³ x² dx = 27/3 − 0 = 9`],
['Antiderivatives to know',`= ∫ xⁿ dx = xⁿ⁺¹/(n + 1) + C     (n ≠ −1)
= ∫ 1/x dx = ln|x| + C
= ∫ eᵏˣ dx = eᵏˣ/k + C
C is any constant, because constants vanish when you differentiate. In F(b) − F(a) it cancels.`],
['Why you need it in AI',`- For a continuous variable, a <b>probability</b> is the area under its density curve. The whole area is 1.
- The <b>expected value</b> is E[X] = ∫ x·p(x) dx.
- The <b>AUC</b> of a classifier is the area under its ROC curve.
- In pharmacology, the area under the concentration curve measures how much drug the body was exposed to.`],
['When there is no formula',`Many integrals in machine learning have no exact answer. <b>Monte Carlo</b> estimates them with random samples:
= E[f(X)] ≈ (1/n)·Σ f(xᵢ),  with xᵢ drawn from p
The error shrinks like 1/√n. Four times more samples only halve the error. You will meet this again with VAEs and diffusion models.`]],
d:[()=>{const n=ri(1,3),b=ri(1,3),k=(n+1)*ri(1,2);return NQ(`∫ from 0 to ${b} of ${pol([k,...Array(n).fill(0)])} dx = ?`,k/(n+1)*b**(n+1),`Antiderivative: ${pol([k/(n+1),...Array(n+1).fill(0)])}. At ${b}: ${F(k/(n+1)*b**(n+1))}. At 0: 0.`,[k*b**n,k*b**(n+1),k*n*b])},
()=>{const m=ri(1,5),a=ri(0,3),w=ri(1,5);return NQ(`f(x) = ${m} is constant. What is the area under it from ${a} to ${a+w}?`,m*w,`A rectangle: width ${w} times height ${m} = ${m*w}.`,[m*(a+w),m+w])},
()=>{const n=ri(2,5);return TQ(`Which function has the derivative x<sup>${n}</sup>?`,`x<sup>${n+1}</sup>/${n+1}`,[`${n}x<sup>${n-1}</sup>`,`x<sup>${n+1}</sup>`,`x<sup>${n+1}</sup>/${n}`],`Raise the power by one and divide by the new power ${n+1}. Differentiate to check.`)},
()=>{const y=[ri(1,5),ri(4,9),ri(3,8),ri(1,4)],w=pick([1,2]);return NQ(`A drug level is ${y.join(', ')} mg/L in the middle of 4 time intervals of ${w} h each. What is the area under the curve?`,w*y.reduce((a,b)=>a+b),`Add the heights and multiply by the width: ${y.reduce((a,b)=>a+b)}·${w} = ${w*y.reduce((a,b)=>a+b)} mg·h/L.`,[y.reduce((a,b)=>a+b)/4,4*w*Math.max(...y)])}]};

L.push(
{id:'functions',t:0,n:'Functions',h:'Shape a function',g:'Cover 3 target curves with your own. At most 1 wrong check earns full stars.',ic:'<path d="M6 4v25h28M8 8c4 22 18 22 22 0"/>',c:'A <b>function</b> gives one output for every input. Its <b>parameters</b> (here a, h and k) control its shape. In machine learning the model is a function with many parameters, and training moves them until the curve fits the data. You just did this by hand.',m:'A dose-response curve is a function: the dose goes in, the expected effect comes out.',f:'y = a·f(x − h) + k',py:`import numpy as np
def f(x, a, h, k):
    return a * (x - h)**2 + k
x = np.linspace(-5, 5, 101)
y = f(x, a=0.5, h=1, k=-2)`,r:OCW1,x:'Draw y = x², y = (x − 2)² and y = −x² + 3 on paper without a computer. Then check with Python.',q:['How does the graph of f(x − 3) differ from f(x)?',['It is moved 3 to the right','It is moved 3 to the left','It is moved 3 down'],'The new graph reaches the same height only when x is 3 larger.'],
run:matchCurve([{t:'A line: y = m·x + b',s:p=>`y = ${pol(p)}`,f:(x,p)=>p[0]*x+p[1],ps:[['Slope m',-3,3,.5,0],['Intercept b',-4,4,1,0]],x:[-5,5],y:[-8,8],tg:()=>[pick([-2,-1,1.5,2]),nz(-3,3)],h:'The slope sets how steep the line is. The intercept is its height at x = 0.'},{t:'A parabola: y = a(x − h)² + k',s:p=>`y = ${F(p[0])}(x − ${F(p[1])})² + ${F(p[2])}`,f:(x,p)=>p[0]*(x-p[1])**2+p[2],ps:[['Stretch a',-2,2,.5,1],['Shift right h',-4,4,1,0],['Shift up k',-5,5,1,0]],x:[-5,5],y:[-8,8],tg:()=>[pick([-1,-.5,.5,2]),nz(-3,3),nz(-4,4)],h:'Find the turning point first: it sits at (h, k). Then set the width with a.'},{t:'A wave: y = a·sin(w·x) + k, like a breathing signal',s:p=>`y = ${F(p[0])}·sin(${F(p[1])}x) + ${F(p[2])}`,f:(x,p)=>p[0]*Math.sin(p[1]*x)+p[2],ps:[['Height a',0,5,.5,1],['Speed w',.5,4,.5,1],['Shift up k',-3,3,1,0]],x:[0,6.3],y:[-8,8],tg:()=>[pick([2,3,4]),pick([1.5,2,3]),nz(-2,2)],h:'Count the waves to find w. Half the distance from top to bottom is a.'}])},
{id:'exp-log',t:0,n:'Exp, log',h:'Growth and decay',g:'Match a growth curve, a drug curve and a sigmoid. At most 1 wrong check earns full stars.',ic:'<path d="M6 4v25h28M8 27c14 0 20-6 22-22"/>',c:'<b>Exponentials</b> multiply in every step, <b>logarithms</b> turn multiplication into addition, and the <b>sigmoid</b> turns any number into a probability. Together they appear in almost every loss function.',m:'Many drugs leave the body at a rate proportional to their level, which gives C(t) = C₀·e⁻ᵏᵗ and a constant half-life.',f:'t½ = ln 2 / k     σ(x) = 1/(1 + e⁻ˣ)',py:`import numpy as np
C0, k = 80, 0.3
t = np.linspace(0, 12, 100)
C = C0 * np.exp(-k * t)
half_life = np.log(2) / k      # np.log is the natural log`,r:OCW1,x:'Multiply 1,000 probabilities of 0.5 in Python, then 2,000. What happens? Do the same with a sum of logs.',q:['Why do we add log-probabilities instead of multiplying probabilities?',['The product of many small numbers becomes 0 on a computer','Logs make the model more accurate','Probabilities cannot be multiplied'],'This is called underflow. ln is increasing, so the best parameters stay the same.'],
run:matchCurve([{t:'Bacteria: N(t) = N₀ · e^(k·t)',s:p=>`N = ${F(p[0])}·e^(${F(p[1])}t)`,f:(x,p)=>p[0]*Math.exp(p[1]*x),ps:[['Start N₀',1,20,1,1],['Growth rate k',0,.8,.05,0]],x:[0,6],y:[0,100],xl:'Hours',yl:'Cells (thousand)',tg:()=>[ri(4,9),pick([.3,.35,.4])],h:'The start value is the height at time 0. Then bend the curve with k.'},{t:'A drug after injection: C(t) = C₀ · e^(−k·t)',s:p=>`C = ${F(p[0])}·e^(−${F(p[1])}t), half-life ${p[1]?F(.693/p[1],1)+' h':'∞'}`,f:(x,p)=>p[0]*Math.exp(-p[1]*x),ps:[['Start C₀',10,100,5,40],['Decay rate k',0,1,.05,0]],x:[0,12],y:[0,110],xl:'Hours',yl:'Level (mg/L)',tg:()=>[pick([60,75,90]),pick([.15,.25,.4])],h:'Set the height at time 0 first. Then look when the target has lost half of it.'},{t:'A risk curve: p(x) = σ(w·x + b)',s:p=>`p = σ(${F(p[0])}x + ${F(p[1])})`,f:(x,p)=>sgm(p[0]*x+p[1]),ps:[['Steepness w',-3,3,.5,.5],['Shift b',-6,6,1,0]],x:[-6,6],y:[0,1],xl:'Biomarker',yl:'Probability',tg:()=>[pick([-1.5,1,2]),nz(-3,3)],h:'The curve crosses 0.5 where w·x + b = 0. A negative w makes it fall.'}])},
{id:'derivative',t:0,n:'Slope',h:'Zoom in on the slope',g:'Shrink h, watch the secant become the tangent, and name the exact slope 3 times. At most 1 mistake earns full stars.',ic:'<path d="M5 28c12 0 18-8 24-24M8 26 34 10"/>',c:'The <b>derivative</b> is the limit of secant slopes as the two points move together. It is the best straight-line description of the curve at one point. All of deep learning rests on this number: it says in which direction to change a weight.',m:'A glucose monitor reports the value and its trend arrow. The arrow is a derivative, and it can matter more than the value.',f:'f′(x) = lim(h→0) ( f(x + h) − f(x) ) / h',py:`def slope(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)   # central difference

slope(lambda x: x**2, 3)     # 6.0`,r:OCW1,x:'Compute the secant slope of x³ at x = 2 for h = 1, 0.1, 0.01, ... 1e-15 in Python. Why does it get worse at the end?',q:['The secant slopes of f at x = 1 are 3.5, 3.05, 3.005 as h shrinks. What is f′(1)?',['3','3.5','0'],'The values approach 3. The derivative is the limit, not one of the steps.'],
run(c){const Q=shuf([[x=>x*x/2,x=>x,'f(x) = x²/2',pick([1,2,3])],[x=>x*x-3,x=>2*x,'f(x) = x² − 3',pick([-1,1])],[x=>x**3/4,x=>.75*x*x,'f(x) = x³/4',2],[x=>4-x*x/2,x=>-x,'f(x) = 4 − x²/2',pick([1,2])]]).slice(0,3);let k=0,h=1.5,miss=0,lk=0;const p=plane(c,5,'Yellow line: secant through two points. The slope is rise divided by run.'),s1=c.stat('Round'),s2=c.stat('h'),s3=c.stat('Secant slope');const set=c.slider('Distance h',.01,1.5,.01,h,v=>{h=v;dr()},v=>F(v));
const dr=()=>{const[f,d,t,x]=Q[k],m=(f(x+h)-f(x))/h;p.draw(p.curve(f,'#cf1657')+p.curve(u=>f(x)+m*(u-x),'#f39c1a')+dot(p.sx(x),p.sy(f(x)),7,'#47102f')+dot(p.sx(x+h),p.sy(f(x+h)),6,'#7447cc')+`<text x="20" y="28">${t}, point x = ${F(x)}</text>`);s1(k+1+'/3');s2(F(h));s3(F(m,3));const v=d(x),o=[...new Set([v,-v,v+1,v+.5,f(x)].map(a=>F(a)))].slice(0,4);c.ask(`What is the exact derivative at x = ${F(x)}?`,shuf(o).map(a=>[a,a]),a=>{if(lk)return;if(h>.1)return c.say('Shrink h to 0.1 or less first, and watch where the slope is heading.','think');if(a!==F(v)){miss++;return c.no('Look at the secant slope while h goes to 0. Which round number does it approach?','think')}if(k===2)return c.win(miss<=1?2:1,'Three limits found by eye. The rules in the next lesson make this quick.');lk=1;snd('good');c.say('Exactly. The tangent has slope '+F(v)+'.');c.after(1100,()=>{k++;lk=0;h=1.5;set(1.5)})})};
c.say('Two points define a line. Move the purple point towards the dark one by shrinking h.');dr()}},
{id:'rules',t:0,n:'Rules',h:'Match the derivative',g:'For 5 functions, pick the graph of the derivative. At most 1 mistake earns full stars.',ic:'<path d="M6 28C10 4 16 4 20 17s10 13 14-11M6 17h28"/>',c:'The derivative of a function is again a function. Where f rises, f′ is positive. Where f is flat, f′ crosses zero. The <b>power, sum, product and quotient rules</b> give the formula without limits.',m:'If f is the number of infections, f′ is new infections per day. The peak of the daily curve is where the total grows fastest.',f:'(xⁿ)′ = n·xⁿ⁻¹     (f·g)′ = f′g + f·g′     (f/g)′ = (f′g − f·g′)/g²',py:`import sympy as sp
x = sp.symbols("x")
sp.diff(x**2 * sp.exp(x), x)   # x**2*exp(x) + 2*x*exp(x)`,r:OCW1,x:'Differentiate 10 functions by hand and check each one with SymPy.',q:['f has a maximum at x = 2. What does the graph of f′ do there?',['It crosses zero from positive to negative','It has a maximum too','It crosses zero from negative to positive'],'f rises before the maximum (f′ > 0) and falls after it (f′ < 0).'],
run(c){const E=Math.exp,Q=shuf([['x²/2 − 2',x=>x*x/2-2,x=>x],['x³/6 − x',x=>x**3/6-x,x=>x*x/2-1],['2·sin x',x=>2*Math.sin(x),x=>2*Math.cos(x)],['eˣ/4',x=>E(x)/4,x=>E(x)/4],['4·σ(2x) − 2',x=>4*sgm(2*x)-2,x=>8*sgm(2*x)*(1-sgm(2*x))],['3 − x²/3',x=>3-x*x/3,x=>-2*x/3],['x⁴/16 − x²/2',x=>x**4/16-x*x/2,x=>x**3/4-x]]).slice(0,5);let k=0,miss=0,lk=0;const p=plane(c,4),m=c.stage.appendChild(el('div','mini')),s1=c.stat('Matched'),s2=c.stat('Mistakes');
const mini=(f)=>{let d='';for(let i=0;i<=80;i++){const x=-4+i/10;d+=(i?'L':'M')+(10+i*2.25)+' '+cl(60-f(x)*13,-40,160).toFixed(1)}return `<svg viewBox="0 0 200 120"><path d="M10 60H190M100 6V114" stroke="#f3b3c8" stroke-width="1.5"/><path d="${d}" fill="none" stroke="#7447cc" stroke-width="3.5"/></svg>`};
const nw=()=>{const[t,f,d]=Q[k];lk=0;p.draw(p.curve(f,'#cf1657')+`<text x="20" y="28">f(x) = ${t}</text>`);const w=t==='eˣ/4'?[x=>-d(x),x=>x,x=>E(-x)/4]:[x=>-d(x),t==='2·sin x'?x=>2*Math.sin(x+3):x=>f(x),x=>d(x)+2];m.innerHTML='';shuf([[d,1],...w.map(g=>[g,0])]).forEach(([g,ok])=>{const b=el('button','',mini(g));b.dataset.ok=ok||'';b.setAttribute('aria-label','Candidate graph');b.onclick=()=>{if(lk)return;if(!ok){miss++;s2(miss);b.style.background='#ffd3de';return c.no('Find where f is flat: the derivative must be 0 there. Then check if f rises or falls next to it.','think')}lk=1;b.style.background='#e6d9ff';k++;s1(k+'/5');if(k===5)return c.win(miss<=1?2:1,'Five derivatives recognised by their shape.');snd('good');c.say(t==='eˣ/4'?'Yes. The exponential is its own derivative.':'Yes. Zero where f is flat, positive where f rises.');c.after(1100,nw)};m.append(b)});s1(k+'/5');s2(miss)};
c.say('The pink curve is f. Which purple graph shows its slope at every x?');nw()}},
{id:'chain-rule',t:0,n:'Chain rule',h:'Peel the layers',g:'Solve 6 chain rule problems. At most 1 mistake earns full stars.',ic:'<circle cx="12" cy="17" r="7"/><circle cx="20" cy="17" r="7"/><circle cx="28" cy="17" r="7"/>',c:'The <b>chain rule</b> multiplies the rates of nested functions: outside derivative times inside derivative. Backpropagation is this rule, applied to a function with millions of layers and weights.',m:'Dose changes blood level, blood level changes blood pressure. The effect of dose on pressure is the product of both sensitivities.',f:'dy/dx = dy/du · du/dx',py:`import torch
x = torch.tensor(2.0, requires_grad=True)
y = torch.exp(-x**2)
y.backward()
print(x.grad, -2 * x * torch.exp(-x**2))   # the same number`,r:MML,x:'Differentiate L = (σ(w·x + b) − y)² with respect to w by hand. Name every link of the chain.',q:['dy/du = 4 and du/dx = −3. What is dy/dx?',['−12','1','−4/3'],'Rates along a chain are multiplied.'],run:drillRun('chain-rule',6)},
{id:'optimise',t:0,n:'Optimise',h:'Tops and valleys',g:'Find every flat point on 3 curves and classify it. At most 1 mistake earns full stars.',ic:'<path d="M4 20c6-20 12-12 16 0s10 14 16-8"/><circle cx="25" cy="25" r="2"/>',c:'At an <b>optimum</b> the slope is zero. The <b>second derivative</b> tells a valley from a top. Setting a derivative to zero gives exact solutions for simple models. For the rest, gradient descent walks there step by step.',m:'A dose that is too low does not work and one that is too high harms. The best dose is a maximum of benefit minus harm.',f:'f′(x) = 0 and f″(x) > 0  →  local minimum',py:`from scipy.optimize import minimize_scalar
f = lambda x: x**3 - 3*x
minimize_scalar(f, bounds=(-2, 3), method="bounded").x   # about 1.0`,r:MML,x:'Show that the c which minimises Σ|xᵢ − c| is the median. Try it with 5 numbers first.',q:['Why is a convex loss pleasant to train?',['Every local minimum is also the global minimum','It has no minimum','Its gradient is never zero'],'You cannot get stuck in a bad valley, because there is only one valley.'],
run(c){const mk=()=>{const a=ri(-3,-1),b=ri(1,3),s=pick([-1,1])*.12*(27/(b-a)**2);return{f:x=>s*(x**3/3-(a+b)*x*x/2+a*b*x)*2.2,d:x=>s*(x-a)*(x-b)*2.2,e:x=>s*(2*x-a-b)*2.2,z:[a,b]}},Q=[{f:x=>.5*(x-1)**2-3,d:x=>x-1,e:()=>1,z:[1]},mk(),mk()];let k=0,x=-3.5,miss=0,fd=[],lk=0;const p=plane(c,5,'The yellow line is the tangent at your point.'),s1=c.stat('Curve'),s2=c.stat("Slope f′(x)"),s3=c.stat("Curvature f″(x)"),s4=c.stat('Found');
const set=c.slider('Position x',-4,4,.1,x,v=>{x=v;dr()},v=>F(v));const dr=()=>{const q=Q[k],m=q.d(x);p.draw(p.curve(q.f,'#cf1657')+p.curve(u=>q.f(x)+m*(u-x),'#f39c1a',x-1.6,x+1.6)+fd.map(z=>`<path d="M${p.sx(z)} ${p.sy(q.f(z))-12}l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#ffd45e" stroke="#47102f"/>`).join('')+dot(p.sx(x),p.sy(q.f(x)),8,'#7447cc','#fff',3));s1(k+1+'/3');s2(F(m));s3(F(q.e(x)));s4(fd.length+'/'+q.z.length)};
const cls=t=>{if(lk)return;const q=Q[k],z=q.z.find(v=>Math.abs(v-x)<.16);if(z==null){miss++;return c.no(`The slope here is ${F(q.d(x))}, not 0. Move until the tangent is flat.`,'think')}if(fd.includes(z))return c.say('You already found this one. There is another flat point.','think');if((q.e(z)>0?'min':'max')!==t){miss++;return c.no('Check the curvature. Positive means a cup, negative means a cap.','think')}fd.push(z);snd('good');dr();if(fd.length<q.z.length)return c.say('Correct. This curve has another flat point.');if(k===2)return c.win(miss<=1?2:1,'All flat points found and classified.');lk=1;c.say('Curve complete.');c.after(1000,()=>{k++;fd=[];lk=0;x=-3.5;set(-3.5);c.say('A new curve. This one has two flat points.')})};
c.btn('This is a minimum',()=>cls('min'),1);c.btn('This is a maximum',()=>cls('max'),1);c.say('Slide the point along the curve. Stop where the tangent is flat, then decide what you found.');dr()}},
{id:'gradient',t:0,n:'Gradient',h:'Which way is down?',g:'Point the arrow in the direction of steepest descent, within 12 degrees, 4 times. At most 1 mistake earns full stars.',ic:'<ellipse cx="20" cy="17" rx="15" ry="11"/><ellipse cx="20" cy="17" rx="8" ry="5.500"/><path d="M31 6 23 14M23 9v5h5"/>',c:'The <b>gradient</b> collects all partial derivatives. It points uphill and crosses contour lines at a right angle. Gradient descent walks the other way. In a narrow valley, steepest descent does not point at the minimum, which is why training zigzags and why momentum and Adam help.',m:'To see which inputs move a risk score most for one patient, look at the partial derivatives at that patient.',f:'∇f = (∂f/∂x₁, ..., ∂f/∂xₙ)     w ← w − η·∇L(w)',py:`import torch
w = torch.tensor([2.0, 1.0], requires_grad=True)
loss = w[0]**2 + 4 * w[1]**2
loss.backward()
with torch.no_grad():
    w -= 0.1 * w.grad       # one gradient descent step`,r:MML,x:'Run gradient descent on x² + 10y² from (5, 1) with learning rates 0.05, 0.09 and 0.11. Plot the paths.',q:['The gradient of the loss is 0 in all directions. What do you know?',['It is a flat point: a minimum, a maximum or a saddle','It is the global minimum','The learning rate is 0'],'A zero gradient only says "flat here". You need the curvature to know more.'],
run(c){let k=0,miss=0,lk=0,an=90,q;const p=plane(c,5,'Each ring joins points of equal loss. The minimum is the centre.'),s1=c.stat('Round'),s2=c.stat('∂L/∂x'),s3=c.stat('∂L/∂y');const mk=()=>{const a=[1,1,1,.5][k],b=[1,3,2,2][k],m=[0,0,pick([0,.6]),pick([-.6,.6])][k];let x,y;do{x=rf(-3.6,3.6);y=rf(-3,3)}while(Math.hypot(x,y)<2.4||Math.abs(x)<.8||Math.abs(y)<.8);return{a,b,m,x:Math.round(x*2)/2,y:Math.round(y*2)/2,g:[2*a*x+m*y,2*b*y+m*x]}};
const nw=()=>{q=mk();q.g=[2*q.a*q.x+q.m*q.y,2*q.b*q.y+q.m*q.x];an=90;set(90);dr()};const dr=(sol)=>{const L0=(x,y)=>q.a*x*x+q.m*x*y+q.b*y*y,at=L0(q.x,q.y);const ring=v=>{let d='';for(let i=0;i<=72;i++){const t=i*Math.PI/36,u=Math.sqrt(v/L0(Math.cos(t),Math.sin(t)));d+=(i?'L':'M')+p.sx(u*Math.cos(t))+' '+p.sy(u*Math.sin(t))}return d+'Z'};p.draw([3,2.2,1.55,1,.55,.2].map((s,i)=>`<path d="${ring(at*s)}" fill="${['#e8dbff','#dccbff','#cdb2f8','#ffc4d6','#ff9dbb','#ff6f9b'][i]}" stroke="#fff" stroke-width="2"/>`).join('')+(sol?p.arrow(q.x-1.7*q.g[0]/Math.hypot(...q.g),q.y-1.7*q.g[1]/Math.hypot(...q.g),'#7447cc','',q.x,q.y,5):'')+p.arrow(q.x+1.5*Math.cos(an*Math.PI/180),q.y+1.5*Math.sin(an*Math.PI/180),'#47102f','',q.x,q.y)+dot(p.sx(q.x),p.sy(q.y),7,'#cf1657','#fff',3));s1(k+1+'/4');s2(F(q.g[0]));s3(F(q.g[1]))};
const set=c.slider('Direction',0,359,1,an,v=>{an=v;if(q)dr()},v=>v+'°');c.btn('Go this way',()=>{if(lk)return;const t=(Math.atan2(-q.g[1],-q.g[0])*180/Math.PI+360)%360,e=Math.abs((an-t+540)%360-180);if(e>12){miss++;return c.no(e>168?'That is steepest ascent. The gradient points uphill, so turn around.':`You are ${Math.round(e)}° off. The downhill direction is (${F(-q.g[0])}, ${F(-q.g[1])}), at a right angle to the ring.`,'think')}dr(1);if(k===3)return c.win(miss<=1?2:1,'You can read a gradient. A model does this with millions of directions at once.');lk=1;snd('good');c.say(k?'Right. Notice that the arrow does not point exactly at the centre.':'Right. On round contours it points at the centre.');c.after(1400,()=>{k++;lk=0;nw()})},1);
c.say('You stand on a loss landscape. The two numbers are the partial derivatives where you are. Which way is steepest down? 0° is right, 90° is up.');nw()}},
{id:'integral',t:0,n:'Integral',h:'Drug exposure',g:'Estimate 2 areas under a curve with an error of 1% or less. Using at most 12 strips each time earns full stars.',ic:'<path d="M6 4v25h28M10 29V20h5v9M15 29V12h5v17M20 29V10h5v19M25 29V18h5v11"/>',c:'An <b>integral</b> is a sum of very thin strips. Taking the height in the <b>middle</b> of each strip cancels most of the error, so few strips are enough. Computers integrate this way when no formula exists.',m:'The area under the concentration curve (also called AUC in pharmacology) measures total exposure to a drug. Do not confuse it with the ROC AUC, although both are areas.',f:'∫ₐᵇ f(x) dx = lim(n→∞) Σ f(xᵢ)·Δx = F(b) − F(a)',py:`import numpy as np
f = lambda t: 20 * t * np.exp(-0.5 * t)
n = 12
dt = 10 / n
mid = (np.arange(n) + 0.5) * dt
area = np.sum(f(mid) * dt)`,r:OCW1,x:'Estimate π with Monte Carlo: throw random points into a square and count those inside the circle. How does the error fall with n?',q:['A probability density p(x) has ∫ p(x) dx = 1 over all x. What does the area between 120 and 140 mean?',['The probability that X lies between 120 and 140','The mean of X','The value of p at 130'],'For continuous variables, probability is area, not height.'],
run(c){const Q=[[t=>20*t*Math.exp(-.5*t),[0,10],[0,16],80*(1-6*Math.exp(-5)),'One tablet: the level rises, then falls.'],[t=>70*Math.exp(-.35*t),[0,10],[0,75],200*(1-Math.exp(-3.5)),'An injection: the level starts high.']];let k=0,n=3,md='left',bad=0,lk=0,A;const s1=c.stat('Curve'),s2=c.stat('Your area'),s3=c.stat('Error');const S=()=>{const[f,[a,b]]=Q[k],w=(b-a)/n;let s=0;for(let i=0;i<n;i++)s+=w*f(a+(i+({left:0,mid:.5,right:1})[md])*w);return s};
const nw=()=>{c.stage.innerHTML='';c.stage.append(el('p','qt',Q[k][4]));A=axes(c,Q[k][1],Q[k][2],'Hours','Level (mg/L)');dr()};const dr=()=>{const[f,[a,b],,T]=Q[k],w=(b-a)/n;let h='';for(let i=0;i<n;i++){const v=f(a+(i+({left:0,mid:.5,right:1})[md])*w),x=a+i*w;h+=`<rect x="${A.sx(x)}" y="${A.sy(v)}" width="${A.sx(x+w)-A.sx(x)}" height="${A.sy(0)-A.sy(v)}" fill="#cdb2f8" stroke="#7447cc" opacity=".8"/>`}A.draw(h+A.curve(f,'#cf1657'));const s=S();s1(k+1+'/2');s2(F(s,1));s3(F(Math.abs(s-T)/T*100,1)+'%')};
c.slider('Number of strips n',1,60,1,n,v=>{n=v;dr()});c.seg('Height taken at the',[['left','Left edge'],['mid','Middle'],['right','Right edge']],md,v=>{md=v;dr()});c.btn('Use this estimate',()=>{if(lk)return;const T=Q[k][3];if(Math.abs(S()-T)/T>.01)return c.no('The error is still above 1%. Use more strips, or think about which height is fairest.','think');if(n>12)bad=1;if(k)return c.win(bad?1:2,bad?'Accurate, but with many strips. Try the middle height with fewer.':'Accurate with few strips. The middle rule is worth remembering.');lk=1;snd('good');c.say('Within 1%. Now a different curve.');c.after(1100,()=>{k=1;lk=0;nw()})},1);c.say('How much drug was the body exposed to? Cover the area under the curve with strips.');nw()}}
);
