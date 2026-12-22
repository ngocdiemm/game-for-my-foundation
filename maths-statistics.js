/* ---------- tier 2: probability and statistics ---------- */
const OIS=['OpenIntro Statistics (free book)','https://www.openintro.org/book/os/'],MLP=['Mathematics for Machine Learning, chapter 6 (free book)','https://mml-book.github.io'];
const ncdf=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.39894228*Math.exp(-z*z/2),p=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-p:p},fact=n=>n<2?1:n*fact(n-1),choose=(n,k)=>Math.round(fact(n)/fact(k)/fact(n-k)),mean=a=>a.reduce((s,v)=>s+v,0)/a.length,sd=a=>{const m=mean(a);return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1))};
LES.probability={s:[
['Outcomes and events',`Roll a die. The possible results 1, 2, 3, 4, 5, 6 are the <b>outcomes</b>. All of them together are the <b>sample space</b>. An <b>event</b> is a set of outcomes, like "even" = {2, 4, 6}.
If all outcomes are equally likely:
= P(event) = favourable outcomes / all outcomes
> P(even) = 3/6 = 0.5`],
['Three basic rules',`- A probability is between 0 (impossible) and 1 (certain).
- All outcomes together have probability 1.
- The <b>complement</b>: P(not A) = 1 − P(A).
> P(at least one six in 4 rolls) = 1 − P(no six) = 1 − (5/6)⁴ ≈ 0.52
"At least one" is nearly always easier through the complement.`],
['Or: the union',`= P(A or B) = P(A) + P(B) − P(A and B)
You subtract the overlap because you counted it twice.
> 40% of patients have hypertension, 20% diabetes, 10% both
> P(at least one) = 0.4 + 0.2 − 0.1 = 0.5`],
['And: independence',`Two events are <b>independent</b> if one tells you nothing about the other. Only then you may multiply:
= P(A and B) = P(A)·P(B)
> Two dice: P(both six) = 1/6 · 1/6 = 1/36
In the example above 0.4 · 0.2 = 0.08, not 0.10. So hypertension and diabetes are <b>not</b> independent there.`],
['Counting',`- Ordered choices multiply: 3 drugs and 4 doses give 12 combinations.
- n different things can be ordered in n! = n·(n − 1)·...·1 ways. 4! = 24.
- Choosing k from n without order:
= C(n, k) = n! / ( k!·(n − k)! )
> Choose 2 of 5 patients: 5!/(2!·3!) = 10 ways`],
['Where do probabilities come from?',`<b>Frequentists</b> read P as the long-run share of repeated experiments. <b>Bayesians</b> read P as a degree of belief that is updated by data. The rules of calculation are the same. Medicine and machine learning use both views.`]],
d:[()=>{const a=ri(3,6)/10,b=ri(2,4)/10,c=ri(5,15)/100;return NQ(`P(A) = ${a}, P(B) = ${b}, P(A and B) = ${c}. What is P(A or B)?`,a+b-c,`${a} + ${b} − ${c} = ${F(a+b-c)}. The overlap was counted twice.`,[a+b,a*b,a+b+c])},
()=>{const p=pick([.1,.2,.05]),n=ri(2,4);return NQ(`Each scan has a false alarm with probability ${p}, independently. What is the chance of at least one false alarm in ${n} scans?`,1-(1-p)**n,`1 − P(none) = 1 − ${F(1-p)}<sup>${n}</sup> = ${F(1-(1-p)**n,3)}.`,[n*p,p**n,(1-p)**n],3)},
()=>{const n=ri(4,8),k=ri(2,3);return NQ(`In how many ways can you choose ${k} of ${n} patients, if order does not matter?`,choose(n,k),`C(${n}, ${k}) = ${n}! / (${k}!·${n-k}!) = ${choose(n,k)}.`,[n*k,choose(n,k)*fact(k),n**k])},
()=>{const a=ri(2,8)/10,b=ri(2,8)/10,ind=R()<.5,c=ind?a*b:Math.min(a,b)*.9;return TQ(`P(A) = ${a}, P(B) = ${b}, P(A and B) = ${F(c,3)}. Are A and B independent?`,ind?'Yes':'No',[ind?'No':'Yes','You cannot tell from these numbers'],`P(A)·P(B) = ${F(a*b,3)}. ${ind?'It equals P(A and B).':'It differs from P(A and B).'}`)}]};
LES.conditional={s:[
['New information changes the question',`P(A | B) is the probability of A <b>given that</b> B is true. The bar | means "given". You keep only the cases where B is true and look at the share of A among them.
= P(A | B) = P(A and B) / P(B)`],
['Read it from a table',`100 people. 30 smoke, 12 of the smokers cough, and 7 of the 70 non-smokers cough.
> P(cough) = 19/100 = 0.19
> P(cough | smoker) = 12/30 = 0.40
> P(smoker | cough) = 12/19 ≈ 0.63
The number on top is the same 12, but the group you divide by changes. <b>P(A | B) and P(B | A) are different questions.</b> Mixing them up is one of the most common errors in medicine and in court.`],
['The multiplication rule',`Rearrange the definition:
= P(A and B) = P(A | B)·P(B)
> 1% have a disease, and 90% of those test positive
> P(ill and positive) = 0.90 · 0.01 = 0.009`],
['Total probability',`Split the world into cases that cover everything and do not overlap, then add them up:
= P(B) = P(B | A)·P(A) + P(B | not A)·P(not A)
> 9% of healthy people also test positive
> P(positive) = 0.90·0.01 + 0.09·0.99 = 0.009 + 0.0891 = 0.0981`],
['Bayes\' theorem',`Both ways of writing P(A and B) must be equal, so
= P(A | B) = P(B | A)·P(A) / P(B)
> P(ill | positive) = 0.009 / 0.0981 ≈ 0.092
- P(A) is the <b>prior</b>, what you believed before.
- P(B | A) is the <b>likelihood</b>, how well A explains the evidence.
- P(A | B) is the <b>posterior</b>, what you should believe now.`],
['Independence again',`A and B are independent exactly when P(A | B) = P(A). Learning B changes nothing. <b>Conditional independence</b> means the same inside a group. Example: shoe size and reading skill of children are related, but among children of the same age they are not.`]],
d:[()=>{const a=ri(5,20),b=ri(5,30),c=ri(5,30),d=ri(20,60);return NQ(`${a} smokers cough, ${b} smokers do not. ${c} non-smokers cough, ${d} do not. What is P(cough | smoker)?`,a/(a+b),`Only smokers count: ${a} / (${a} + ${b}) = ${F(a/(a+b))}.`,[a/(a+c),a/(a+b+c+d),(a+c)/(a+b+c+d)])},
()=>{const a=ri(5,20),b=ri(5,30),c=ri(5,30),d=ri(20,60);return NQ(`${a} smokers cough, ${b} smokers do not. ${c} non-smokers cough, ${d} do not. What is P(smoker | cough)?`,a/(a+c),`Only coughing people count: ${a} / (${a} + ${c}) = ${F(a/(a+c))}.`,[a/(a+b),a/(a+b+c+d),c/(a+c)])},
()=>{const p=pick([.1,.2,.3]),s=pick([.8,.9]),f=pick([.1,.2]);return NQ(`P(ill) = ${p}, P(positive | ill) = ${s}, P(positive | healthy) = ${f}. What is P(positive)?`,s*p+f*(1-p),`${s}·${p} + ${f}·${F(1-p)} = ${F(s*p+f*(1-p),3)}.`,[s*p,s+f,s*p/(s*p+f*(1-p))],3)},
()=>{const p=pick([.1,.2,.3]),s=pick([.8,.9]),f=pick([.1,.2]),t=s*p+f*(1-p);return NQ(`P(ill) = ${p}, P(positive | ill) = ${s}, P(positive | healthy) = ${f}. What is P(ill | positive)?`,s*p/t,`${F(s*p,3)} / ${F(t,3)} = ${F(s*p/t)}.`,[s,t,s*p])}]};
LES.expectation={s:[
['Random variables',`A <b>random variable</b> X is a number that depends on chance: the result of a die, the blood pressure of the next patient. <b>Discrete</b> variables take separate values. <b>Continuous</b> variables can take any value in a range.`],
['Expected value',`The <b>expected value</b> E[X] is the long-run average. Weight each value by its probability and add.
= E[X] = Σ x · P(X = x)
> A fair die: (1 + 2 + 3 + 4 + 5 + 6)/6 = 3.5
It need not be a possible value. Think of it as the balance point of the distribution. We often write μ (mu).`],
['Rules for E',`= E[a·X + b] = a·E[X] + b
= E[X + Y] = E[X] + E[Y]
The second rule holds always, even when X and Y depend on each other.`],
['Variance and standard deviation',`How far do values lie from the mean? Square the distances so that they do not cancel, then average:
= Var(X) = E[(X − μ)²] = E[X²] − μ²
= SD = σ = √Var(X)
> Values 2 and 6 with probability ½ each: μ = 4
> Var = ½·(−2)² + ½·2² = 4, so σ = 2
The standard deviation has the same unit as X, which makes it easier to read.
= Var(a·X + b) = a²·Var(X)
Adding b moves everything together and changes no distance.`],
['From a sample',`= x̄ = (1/n)·Σ xᵢ     s² = Σ (xᵢ − x̄)² / (n − 1)
We divide by n − 1 because x̄ was computed from the same data and lies a bit too close to them.
> Data 2, 4, 9: x̄ = 5, squared distances 9, 1, 16. s² = 26/2 = 13, s ≈ 3.6
The <b>median</b> is the middle value, here 4. Outliers hardly move it, but they pull the mean.`],
['Covariance and correlation',`Do two variables move together?
= Cov(X, Y) = E[ (X − μₓ)·(Y − μᵧ) ]
= ρ = Cov(X, Y) / ( σₓ·σᵧ ),  always between −1 and 1
- ρ near 1: high X goes with high Y.
- ρ near 0: no <b>linear</b> relation. A U shape can also give 0.
- Correlation does not prove that one causes the other.
If X and Y are independent, Var(X + Y) = Var(X) + Var(Y).`]],
d:[()=>{const v=[ri(0,3),ri(4,7),ri(8,12)],p=pick([[.2,.5,.3],[.5,.3,.2],[.25,.5,.25]]),m=v.reduce((s,x,i)=>s+x*p[i],0);return NQ(`X is ${v.join(', ')} with probabilities ${p.join(', ')}. What is E[X]?`,m,`${v.map((x,i)=>`${x}·${p[i]}`).join(' + ')} = ${F(m)}.`,[mean(v),v[1]])},
()=>{const a=ri(1,6),d=ri(1,4);return NQ(`X is ${a} or ${a+2*d}, each with probability ½. What is Var(X)?`,d*d,`The mean is ${a+d}. Both values are ${d} away, so the variance is ${d}² = ${d*d}.`,[d,2*d,4*d*d])},
()=>{const m=ri(2,9),s=ri(1,4),a=nz(-3,3),b=ri(1,9),k=a===1?2:a;return NQ(`E[X] = ${m} and Var(X) = ${s}. What is Var(${F(k)}X + ${b})?`,k*k*s,`Var(aX + b) = a²·Var(X) = ${k*k}·${s} = ${k*k*s}. The shift ${b} has no effect.`,[k*s+b,k*k*s+b,Math.abs(k)*s])},
()=>{const x=[ri(1,5),ri(4,8),ri(6,12),ri(1,9)],m=mean(x);return NQ(`Data: ${x.join(', ')}. What is the sample mean?`,m,`The sum is ${x.reduce((a,b)=>a+b)}. Divide by 4: ${F(m)}.`,[x.reduce((a,b)=>a+b)/3,[...x].sort((a,b)=>a-b)[1]])},
()=>{const q=pick([[.9,'Strong positive linear relation'],[-.85,'Strong negative linear relation'],[.02,'Almost no linear relation']]);return TQ(`Two lab values have correlation ${F(q[0])}. What does this mean?`,q[1],['Strong positive linear relation','Strong negative linear relation','Almost no linear relation','One value causes the other'],'The sign gives the direction, the size gives the strength. Causation is a separate question.')}]};
LES.distributions={s:[
['What is a distribution?',`A <b>distribution</b> says how probable each value is. For discrete variables, bars show P(X = x). For continuous variables, a <b>density</b> curve p(x) is used, and probability is the <b>area</b> under it. The probability of one exact value is 0.
The <b>CDF</b> F(x) = P(X ≤ x) adds up everything on the left of x.`],
['Bernoulli and binomial',`<b>Bernoulli</b>(p): one yes/no trial, 1 with probability p. Mean p, variance p·(1 − p). Every label "ill / healthy" is Bernoulli.
<b>Binomial</b>(n, p): the number of successes in n independent trials.
= P(X = k) = C(n, k)·pᵏ·(1 − p)ⁿ⁻ᵏ     mean n·p, variance n·p·(1 − p)
> 5 patients, each responds with p = 0.6. P(exactly 3) = 10·0.6³·0.4² ≈ 0.346`],
['Poisson and exponential',`<b>Poisson</b>(λ): the number of rare events in a fixed time, like admissions per hour. Mean and variance are both λ.
= P(X = k) = λᵏ·e^(−λ) / k!
<b>Exponential</b>(λ): the waiting time until the next event. Mean 1/λ.`],
['The normal distribution',`= p(x) = 1/(σ√(2π)) · e^( −(x − μ)² / (2σ²) )
The bell curve. μ is the centre, σ the width. Learn these shares by heart:
- about 68% lies within 1σ of the mean
- about 95% lies within 2σ (exactly 1.96σ)
- about 99.7% lies within 3σ`],
['z-scores',`= z = (x − μ) / σ
A z-score counts how many standard deviations x lies from the mean. It turns any normal variable into the <b>standard normal</b> N(0, 1).
> Blood pressure with μ = 120, σ = 10. x = 140 gives z = 2
> About 95% lie between 100 and 140, so about 2.5% lie above 140
Machine learning uses the same formula to standardise features before training.`],
['Categorical and multivariate',`A <b>categorical</b> distribution gives one probability to each of K classes, like the softmax output of a classifier. A <b>multivariate normal</b> describes several variables at once with a mean vector and a covariance matrix. Many variables are not normal: income, survival time and hospital stay are <b>skewed</b> to the right. Always plot your data first.`]],
d:[()=>{const m=pick([100,120,50]),s=pick([5,10,15]),z=nz(-3,3);return NQ(`μ = ${m}, σ = ${s}. What is the z-score of x = ${m+z*s}?`,z,`(${m+z*s} − ${m}) / ${s} = ${F(z)}.`,[-z,z*s])},
()=>{const n=ri(3,5),k=ri(1,2),p=pick([.2,.5,.6]),v=choose(n,k)*p**k*(1-p)**(n-k);return NQ(`X ~ Binomial(n = ${n}, p = ${p}). What is P(X = ${k})?`,v,`C(${n}, ${k})·${p}<sup>${k}</sup>·${F(1-p)}<sup>${n-k}</sup> = ${choose(n,k)}·${F(p**k,3)}·${F((1-p)**(n-k),4)} = ${F(v,3)}.`,[p**k*(1-p)**(n-k),p**k,k/n],3)},
()=>{const m=pick([120,70,100]),s=pick([5,8,10]),k=ri(1,3);return TQ(`X ~ N(${m}, ${s}²). Between which values lie about ${[68,95,99.7][k-1]}% of all values?`,`${m-k*s} and ${m+k*s}`,[1,2,3,4].filter(j=>j!==k).map(j=>`${m-j*s} and ${m+j*s}`),`That is μ ± ${k}σ = ${m} ± ${k*s}.`)},
()=>{const n=pick([50,100,200]),p=pick([.1,.2,.5]);return NQ(`X ~ Binomial(n = ${n}, p = ${p}). What is the variance?`,n*p*(1-p),`Mean n·p = ${F(n*p)}. Variance n·p·(1 − p) = ${F(n*p*(1-p))}.`,[n*p,Math.sqrt(n*p*(1-p)),p*(1-p)])}]};
LES['central-limit']={s:[
['Population and sample',`You want to know the mean blood pressure of all adults: the <b>population</b> mean μ. You can only measure some people: the <b>sample</b>. Its mean x̄ is an <b>estimate</b>. Another sample would give another x̄. So x̄ is itself a random variable.`],
['The sampling distribution',`Imagine that 1,000 teams each measure 25 people and report their mean. The histogram of those 1,000 means is the <b>sampling distribution</b>. It is narrower than the histogram of single people, because high and low values cancel within each sample.`],
['The standard error',`= SE = σ / √n
This is the standard deviation of the sample mean.
> σ = 12, n = 36: SE = 12/6 = 2
> To halve the error you need 4 times as many patients: n = 144 gives SE = 1
Do not confuse SD and SE. SD describes how much <b>patients</b> differ. SE describes how uncertain the <b>mean</b> is.`],
['The central limit theorem',`Take the mean of many independent values with finite variance. Its distribution approaches a <b>normal</b> curve, whatever the original distribution looks like.
= x̄ ≈ N( μ, σ²/n )
Even waiting times with a long tail give bell-shaped means when n is large. This is why the normal curve is everywhere in statistics.`],
['The law of large numbers',`As n grows, x̄ gets closer and closer to μ. This justifies training on samples: the average loss over a large dataset is near the expected loss. A <b>mini-batch</b> gradient is a sample mean too, and its noise shrinks like 1/√(batch size).`],
['When it fails',`- Measurements from the same patient are not independent. 100 scans of 5 people are closer to n = 5 than to n = 100.
- A larger sample does not repair a <b>biased</b> sample. Asking a million gym members does not tell you the fitness of the country.`]],
d:[()=>{const r=pick([4,5,6,8,10]),s=r*ri(1,4);return NQ(`σ = ${s}, n = ${r*r}. What is the standard error of the mean?`,s/r,`σ/√n = ${s}/${r} = ${F(s/r)}.`,[s/(r*r),s*r,s])},
()=>{const k=pick([2,3,5]);return NQ(`You want the standard error to be ${k} times smaller. How many times more patients do you need?`,k*k,`SE falls with √n, so n must grow by ${k}² = ${k*k}.`,[k,2*k,k**3])},
()=>{const s=pick([10,15,20]),t=pick([1,2,5]);return NQ(`σ = ${s}. How many patients do you need for a standard error of ${t}?`,(s/t)**2,`√n = σ/SE = ${F(s/t)}, so n = ${F((s/t)**2)}.`,[s/t,s*t,s*s],2)}]};
LES.likelihood={s:[
['Turn the question around',`Probability: the parameter is known, how likely are the data? <b>Likelihood</b>: the data are known, which parameter explains them best?
You treat 10 patients and 7 recover. What is the true recovery rate p?`],
['The likelihood function',`If the patients are independent, multiply their probabilities:
= L(p) = p⁷·(1 − p)³
> L(0.5) = 0.00098
> L(0.7) = 0.00222
> L(0.9) = 0.00048
p = 0.7 makes the observed data most probable. That is the <b>maximum likelihood estimate</b> (MLE). L(p) is not a probability of p, and its area need not be 1.`],
['Use the log',`Products of many small numbers become 0 on a computer. The logarithm turns them into sums and does not move the maximum:
= ℓ(p) = 7·ln p + 3·ln(1 − p)
> Set the derivative to zero: 7/p − 3/(1 − p) = 0
> 7·(1 − p) = 3p, so p = 7/10
In general the MLE of a rate is successes divided by trials. It matches your intuition, and now you know why.`],
['Normal data',`For values from N(μ, σ²) the log-likelihood is
= ℓ = −n·ln σ − Σ (xᵢ − μ)² / (2σ²) + constant
Maximising over μ means <b>minimising the squared errors</b>. The MLE of μ is the sample mean. So the MSE loss is maximum likelihood with normal noise.`],
['Loss functions are likelihoods',`- Regression with normal noise → <b>mean squared error</b>
- Yes/no labels → <b>binary cross-entropy</b>
- Several classes, or the next word → <b>cross-entropy</b>
Training a classifier or a language model is maximum likelihood estimation.
= loss = −(1/n)·Σ ln p(yᵢ | xᵢ)`],
['Add prior knowledge',`With 2 patients and 2 recoveries, the MLE says p = 1. That is overconfident. A Bayesian adds a <b>prior</b> and maximises likelihood times prior, called <b>MAP</b>. A normal prior centred at 0 on the weights gives exactly the L2 penalty (weight decay). Regularisation is a prior in disguise.`]],
d:[()=>{const n=pick([10,20,40,50]),k=ri(2,n-2);return NQ(`${k} of ${n} patients respond. What is the maximum likelihood estimate of the response rate?`,k/n,`Successes divided by trials: ${k}/${n} = ${F(k/n,3)}.`,[k/(n-k),1-k/n,.5],3)},
()=>{const p=pick([.5,.8,.9,.25]);return NQ(`The model gives the correct class a probability of ${p}. What is the cross-entropy loss −ln p for this example?`,-Math.log(p),`−ln(${p}) = ${F(-Math.log(p),3)}. A confident right answer costs little.`,[1-p,p,(1-p)**2],3)},
()=>TQ('Your model assumes y = f(x) + normal noise with constant variance. Which loss is maximum likelihood?','Mean squared error',['Cross-entropy','Mean absolute error','Accuracy'],'The log of the normal density contains −(y − f(x))²/(2σ²).'),
()=>{const x=[ri(2,9),ri(2,9),ri(2,9)];return NQ(`Data ${x.join(', ')} come from N(μ, 1). What is the maximum likelihood estimate of μ?`,mean(x),`It is the sample mean: ${x.reduce((a,b)=>a+b)}/3 = ${F(mean(x))}.`,[[...x].sort((a,b)=>a-b)[1]+.5,Math.max(...x)+1])}]};
LES.confidence={s:[
['A number without uncertainty is half an answer',`"The drug lowers blood pressure by 5 mmHg" means little if the true effect could be anything from −3 to 13. A <b>confidence interval</b> (CI) reports a range of plausible values.`],
['The formula',`For a mean with a reasonably large sample:
= 95% CI = x̄ ± 1.96·SE     SE = s/√n
1.96 is the point that cuts off 2.5% on each side of the standard normal curve. For 90% use 1.645, for 99% use 2.576. For small samples replace 1.96 by a slightly larger value from the t distribution.
> x̄ = 128, s = 15, n = 100: SE = 1.5
> CI = 128 ± 2.94 = (125.1, 130.9)`],
['What does 95% mean?',`Imagine repeating the whole study many times. Each repetition gives another interval. About 95% of those intervals contain the true value. The 95% describes the <b>method</b>.
It does not say "the true value is in this interval with 95% probability". For that statement you need a Bayesian <b>credible interval</b>.`],
['What makes it wide or narrow?',`- More patients: narrower, like 1/√n.
- More variable patients: wider.
- Higher confidence: wider. A 100% interval would contain every number.`],
['Intervals for accuracy',`Accuracy is a rate p, so
= SE = √( p·(1 − p) / n )
> 90% accuracy on 100 test patients: SE = √(0.09/100) = 0.03
> CI = 0.90 ± 0.06 = (0.84, 0.96)
Another model with 92% on the same small test set is not clearly better. Look at this whenever you read a leaderboard.`],
['The bootstrap',`No formula for your metric, like AUC or Dice? <b>Bootstrap</b> it:
- Draw n patients from your test set <b>with replacement</b>.
- Compute the metric. Repeat 1,000 times.
- Take the 2.5% and 97.5% points of the results.
Resample <b>patients</b>, not images, if a patient has several images.`]],
d:[()=>{const m=ri(50,140),se=pick([1,2,3,5]);return TQ(`x̄ = ${m}, SE = ${se}. What is the 95% confidence interval?`,`(${F(m-1.96*se,1)}, ${F(m+1.96*se,1)})`,[`(${m-se}, ${m+se})`,`(${F(m-2.576*se,1)}, ${F(m+2.576*se,1)})`,`(${F(m-1.96,1)}, ${F(m+1.96*2*se,1)})`],`${m} ± 1.96·${se} = ${m} ± ${F(1.96*se)}.`)},
()=>{const p=pick([.8,.9,.5]),n=pick([100,400,900]);return NQ(`Accuracy ${p} on ${n} test patients. What is the standard error?`,Math.sqrt(p*(1-p)/n),`√(${p}·${F(1-p)}/${n}) = ${F(Math.sqrt(p*(1-p)/n),3)}.`,[p*(1-p)/n,Math.sqrt(p*(1-p)),1/n],3)},
()=>TQ('You raise the sample size from 100 to 400. What happens to the width of the confidence interval?','It becomes half as wide',['It becomes a quarter as wide','It stays the same','It becomes twice as wide'],'The width follows 1/√n, and √4 = 2.'),
()=>TQ('A 95% confidence interval for a difference between two drugs is (−1.2, 4.8). What can you say?','The data are compatible with no difference',['The first drug is better','There is no difference','The probability of no difference is 5%'],'0 lies inside the interval. That is not proof of "no difference", because 4.8 is compatible too.')]};
LES['hypothesis-test']={s:[
['Could it be luck?',`Patients on a new drug recover 2 days faster on average. Is that the drug, or just chance in who landed in which group? A <b>hypothesis test</b> measures how surprising the data would be if only chance were at work.`],
['The steps',`- State the <b>null hypothesis</b> H₀: no difference.
- Choose a <b>test statistic</b>, like the difference in means.
- Find its distribution under H₀.
- The <b>p-value</b> is the probability, under H₀, of a result at least as extreme as yours.
- If p is below a level α set in advance, often 0.05, reject H₀.`],
['A test without formulas',`If the drug does nothing, the group labels are meaningless. So shuffle the labels, compute the difference again and repeat many times. The share of shuffles with a difference at least as large as yours is the p-value. This is the <b>permutation test</b>, and you will run it in this level.`],
['The t-test',`= t = ( x̄₁ − x̄₂ ) / SE(difference)
It counts how many standard errors apart the means are. For large samples, |t| > 1.96 corresponds to p < 0.05.
> Difference 3, SE 1.2: t = 2.5, so p ≈ 0.01`],
['What p is not',`- p is <b>not</b> the probability that H₀ is true.
- p > 0.05 does <b>not</b> prove "no effect". The study may be too small.
- A tiny p does not mean a large or important effect. With a million patients, a useless difference becomes significant.
Always report the effect size and its confidence interval too.`],
['Errors and power',`- <b>Type I error</b>: you claim an effect that does not exist. Its rate is α.
- <b>Type II error</b>: you miss a real effect. Its rate is β.
- <b>Power</b> = 1 − β. Studies are usually planned for 80% or more.
Power grows with sample size and with effect size. Compute it before collecting data.`],
['Many tests, many false alarms',`Test 20 useless genes at α = 0.05 and you expect one "discovery". The chance of at least one is 1 − 0.95²⁰ ≈ 64%.
- <b>Bonferroni</b>: use α divided by the number of tests.
- <b>Benjamini-Hochberg</b>: controls the share of false discoveries, common in genomics.
Trying 20 models on one test set is the same problem.`]],
d:[()=>{const d=ri(1,6),s=pick([.5,1,2]);return TQ(`Difference in means ${d}, standard error ${s}, large samples. Is it significant at α = 0.05?`,d/s>1.96?'Yes':'No',[d/s>1.96?'No':'Yes','You need the p-value of another study'],`t = ${d}/${s} = ${F(d/s)}. ${d/s>1.96?'Above':'Below'} 1.96.`)},
()=>{const m=pick([5,10,20,50]);return NQ(`You run ${m} tests and use Bonferroni with α = 0.05. Which level do you use for each test?`,.05/m,`0.05/${m} = ${F(.05/m,4)}.`,[.05,.05*m>1?1:.05*m,1/m],4)},
()=>TQ('p = 0.03. Which statement is correct?','If there were no effect, a result this extreme would occur about 3% of the time',['The probability that there is no effect is 3%','The effect is large','The result will be repeated 97% of the time'],'The p-value assumes H₀. It cannot be the probability of H₀.'),
()=>{const m=pick([5,10,14]);return NQ(`${m} independent tests of useless drugs at α = 0.05. What is the chance of at least one false positive?`,1-.95**m,`1 − 0.95<sup>${m}</sup> = ${F(1-.95**m)}.`,[.05,.05*m,.95**m])}]};

L.push(
{id:'probability',t:2,n:'Events',h:'Count the cases',g:'Mark exactly the outcomes that belong to 4 events. At most 2 wrong checks earns full stars.',ic:'<rect x="5" y="7" width="20" height="20" rx="4"/><circle cx="11" cy="13" r="1.500"/><circle cx="19" cy="21" r="1.500"/><path d="M28 10l6 3v14l-6 3"/>',c:'With equally likely outcomes, <b>probability</b> is counting: favourable cases divided by all cases. "Or" joins sets, "and" takes the overlap, and "at least one" is easiest through the <b>complement</b>.',m:'The chance that at least one of 10 independent tests raises a false alarm at 5% each is about 40%. This matters when you order a large lab panel.',f:'P(A or B) = P(A) + P(B) − P(A and B)     P(not A) = 1 − P(A)',py:`import numpy as np
rng = np.random.default_rng(0)
d = rng.integers(1, 7, size=(100_000, 2))
np.mean(d.sum(1) == 7)       # close to 6/36 = 0.167`,r:OIS,x:'Simulate the birthday problem: how many people do you need until two share a birthday with probability 50%?',q:['P(rain) = 0.3 on each of two independent days. What is the chance of rain on at least one day?',['0.51','0.60','0.09'],'1 − 0.7·0.7 = 0.51. Adding 0.3 + 0.3 counts the overlap twice.'],
run(c){const Q=[['The sum is 7',(a,b)=>a+b===7],['Both dice show the same number',(a,b)=>a===b],['At least one die shows a 6',(a,b)=>a===6||b===6],['The first die is even and the sum is at least 9',(a,b)=>a%2===0&&a+b>=9]];let k=0,miss=0,lk=0,S=new Set;const q=c.stage.appendChild(el('p','qt')),g=c.stage.appendChild(el('div','grid dice')),s1=c.stat('Event'),s2=c.stat('Marked');c.stage.append(el('p','cap','Rows: first die. Columns: second die. All 36 pairs are equally likely.'));
const dr=()=>{q.textContent='Event: '+Q[k][0];g.innerHTML='<span></span>'+[1,2,3,4,5,6].map(b=>`<span>${b}</span>`).join('')+[1,2,3,4,5,6].map(a=>`<span>${a}</span>`+[1,2,3,4,5,6].map(b=>`<button data-v="${a}${b}" aria-pressed="${S.has(''+a+b)}">${a},${b}</button>`).join('')).join('');s1(k+1+'/4');s2(S.size+'/36')};g.onclick=e=>{const b=e.target.closest('button');if(!b||lk)return;const v=b.dataset.v;S.has(v)?S.delete(v):S.add(v);b.setAttribute('aria-pressed',S.has(v));s2(S.size+'/36');snd('tap')};
c.btn('Check',()=>{if(lk)return;let w=0,m=0,n=0;for(let a=1;a<7;a++)for(let b=1;b<7;b++){const t=Q[k][1](a,b),s=S.has(''+a+b);n+=t;if(t&&!s)m++;if(!t&&s)w++}if(w||m){miss++;return c.no(`${m} outcomes are missing and ${w} do not belong. ${k===2?'Do not count (6,6) twice.':k===0?'Remember that (2,5) and (5,2) are different outcomes.':'Check both conditions for each pair.'}`,'think')}if(k===3)return c.win(miss<=2?2:1,`P = ${n}/36. You can now solve such problems by counting.`);lk=1;snd('good');c.say(`P = ${n}/36 ≈ ${F(n/36)}.`);c.after(1500,()=>{k++;lk=0;S=new Set;dr()})},1);c.say('Two dice, 36 possible pairs. Click every pair that belongs to the event.');dr()}},
{id:'conditional',t:2,n:'Conditional',h:'Given that...',g:'Answer 5 questions about one table. At most 1 mistake earns full stars.',ic:'<circle cx="14" cy="17" r="10"/><circle cx="26" cy="17" r="10"/><path d="M20 9v16"/>',c:'<b>Conditional probability</b> restricts the world to the cases where the condition holds. P(A | B) and P(B | A) share the numerator but not the denominator. Bayes\' theorem converts one into the other.',m:'Sensitivity is P(positive | ill). The patient wants P(ill | positive). Confusing them can make a mostly harmless result sound like a verdict.',f:'P(A | B) = P(A and B)/P(B) = P(B | A)·P(A)/P(B)',py:`import pandas as pd
t = pd.crosstab(df.smoker, df.cough)
t.div(t.sum(axis=1), axis=0)    # P(cough | smoker group)
t.div(t.sum(axis=0), axis=1)    # P(smoker group | cough)`,r:OIS,x:'Take a 2 × 2 table from any medical paper. Write all 4 conditional probabilities in words.',q:['P(fever | flu) = 0.9. Does it follow that P(flu | fever) = 0.9?',['No, it also depends on how common flu and fever are','Yes, they are the same','Yes, if both events are independent'],'Many other illnesses cause fever, so P(flu | fever) can be much smaller.'],
run(c){let a,b,d,e;do{a=ri(12,40);b=ri(10,40);d=ri(5,30);e=ri(60,140)}while(a===b||a===d||Math.abs(a/(a+b)-(a+d)/(a+b+d+e))<.1);const N=a+b+d+e;let k=0,miss=0,lk=0;const Q=[['What is P(disease)?',a+d,N,[a/N,(a+d)/(b+e)],'All people count. Use the total of the disease column.',(r,q)=>q===0],['What is P(disease | exposed)?',a,a+b,[a/(a+d),a/N],'Only the exposed row counts.',r=>r===0],['What is P(exposed | disease)?',a,a+d,[a/(a+b),a/N],'Only the disease column counts.',(r,q)=>q===0],['What is P(disease | not exposed)?',d,d+e,[d/(a+d),d/N],'Only the second row counts.',r=>r===1]];const w=c.stage.appendChild(el('div')),s1=c.stat('Question'),s2=c.stat('Mistakes');
const dr=()=>{const q=Q[k],hl=(r,j)=>q&&lk&&q[5](r,j)?'on':'',cell=(v,r,j)=>`<div class="cell" style="padding:16px 4px;font-size:20px;${hl(r,j)?'background:#ffe08a':''}">${v}</div>`;w.innerHTML=`<div class="grid" style="grid-template-columns:1.300fr 1fr 1fr 1fr;align-items:center;font-weight:700;text-align:center"><span></span><span>Disease</span><span>Healthy</span><span>Total</span><span>Exposed</span>${cell(a,0,0)}${cell(b,0,1)}${cell(a+b,0,2)}<span>Not exposed</span>${cell(d,1,0)}${cell(e,1,1)}${cell(d+e,1,2)}<span>Total</span>${cell(a+d,2,0)}${cell(b+e,2,1)}${cell(N,2,2)}</div>`;s1(Math.min(k+1,5)+'/5');s2(miss);
if(k<4){const o=NQ('',q[1]/q[2],'',q[3]);c.ask(q[0],shuf([o.a,...o.w]).map(v=>[v,v]),v=>{if(lk)return;if(v!==o.a){miss++;s2(miss);return c.no(q[4]+' Which number belongs under the fraction?','think')}lk=1;snd('good');dr0();c.say(`Yes: ${q[1]}/${q[2]} = ${o.a}. The yellow cells are the group you divide by.`);c.after(1700,()=>{k++;lk=0;dr()})})}else c.ask('Are disease and exposure independent?',[['n','No'],['y','Yes']],v=>{if(v==='y'){miss++;s2(miss);return c.no('Compare P(disease | exposed) with P(disease). Are they equal?','think')}c.win(miss<=1?2:1,`Not independent: ${F(a/(a+b))} among exposed people against ${F((a+d)/N)} overall.`)})};
const dr0=()=>{const ks=c.ctl.querySelector('.askb');const h=ks.innerHTML;dr();ks.querySelectorAll('button').forEach(x=>x.disabled=true)};c.say('A small study counted exposure to a chemical and a lung disease. Read each question slowly: what comes after the bar?');dr()}},
{id:'expectation',t:2,n:'Mean, SD',h:'Find the balance',g:'Balance 3 distributions at their mean, then judge their spread. At most 1 mistake earns full stars.',ic:'<path d="M20 12v14M6 12h28M20 26l-6 4h12ZM10 12V6M26 12V8M31 12V9"/>',c:'The <b>expected value</b> is the balance point of a distribution. The <b>variance</b> is the average squared distance from it, and the <b>standard deviation</b> brings it back to the original unit.',m:'Length of hospital stay has a long right tail. A few very long stays pull the mean far above the median, so report both.',f:'E[X] = Σ x·P(x)     Var(X) = E[X²] − E[X]²',py:`import numpy as np
x = np.array([0, 1, 2, 3])
p = np.array([.1, .4, .3, .2])
mu = np.sum(x * p)                 # 1.6
var = np.sum((x - mu)**2 * p)      # 0.84`,r:MLP,x:'Prove Var(X) = E[X²] − E[X]² by expanding the square.',q:['A dataset has mean 50 and median 30. What does it look like?',['It has a long tail of large values','It is symmetric','It has a long tail of small values'],'Large values pull the mean up but hardly move the median.'],
run(c){const mk=()=>{for(;;){const w=Array.from({length:9},()=>R()<.45?0:ri(1,6)),s=w.reduce((a,b)=>a+b);if(w.filter(Boolean).length<3)continue;const p=w.map(v=>v/s),m=p.reduce((a,v,i)=>a+v*i,0),v=p.reduce((a,q,i)=>a+q*(i-m)**2,0);if(Math.abs(m-4)>.4)return{p,m,s:Math.sqrt(v)}}};let k=0,x=4,miss=0,lk=0,D=[mk(),mk(),mk()],sh=0;const w=c.stage.appendChild(el('div')),s1=c.stat('Round');const set=c.slider('Balance point',0,8,.1,x,v=>{x=v;sh=0;dr()},v=>F(v));
const dr=()=>{const{p,m}=D[k],t=sh?cl((m-x)*9,-14,14):0,M=Math.max(...p),px=i=>40+i*40;w.innerHTML=`<svg viewBox="0 0 400 290"><g transform="rotate(${t} ${px(x)} 220)">${p.map((v,i)=>`<rect x="${px(i)-15}" y="${214-v/M*170}" width="30" height="${v/M*170}" rx="4" fill="#1d8f97" opacity=".85"/>${v?`<text x="${px(i)}" y="${207-v/M*170}" text-anchor="middle">${F(v)}</text>`:''}<text x="${px(i)}" y="238" text-anchor="middle">${i}</text>`).join('')}<path d="M14 217H386" stroke="#47102f" stroke-width="6" stroke-linecap="round"/></g><path d="M${px(x)} 244l-20 34h40Z" fill="#cf1657"/></svg><p class="cap">Bars: the probability of each value. The red triangle is your balance point.</p>`;s1(Math.min(k+1,4)+'/4')};
c.btn('Balance it',()=>{if(lk)return;const{m}=D[k];sh=1;dr();if(Math.abs(x-m)>.15){miss++;return c.no(`It tips to the ${m>x?'right':'left'}. Weight each value by its probability and add.`,'think')}snd('good');lk=1;c.say(`Balanced. E[X] = ${F(m)}.`);if(k<2)return c.after(1200,()=>{k++;lk=0;sh=0;set(4)});s1('4/4');const o=shuf([0,1,2]),big=[0,1,2].sort((i,j)=>D[j].s-D[i].s)[0];w.innerHTML=D.map((q,i)=>`<div style="display:grid;grid-template-columns:7em minmax(0,1fr);align-items:end;margin-bottom:10px"><b>Distribution ${i+1}</b><svg viewBox="0 0 280 74">${q.p.map((v,j)=>`<rect x="${10+j*30}" y="${70-v/Math.max(...q.p)*64}" width="24" height="${v/Math.max(...q.p)*64}" fill="#1d8f97"/>`).join('')}</svg></div>`).join('');c.ask('Which one has the largest standard deviation?',[0,1,2].map(i=>[i,`Distribution ${i+1}`]),i=>{if(D[big].s-D[i].s>.05){miss++;return c.no('Look for the one with the most probability far from its balance point.','think')}c.win(miss<=1?2:1,`Standard deviations: ${D.map(q=>F(q.s)).join(', ')}.`)})},1);c.say('Put the triangle where the bars balance. That point is the expected value.');dr()}},
{id:'distributions',t:2,n:'Shapes',h:'Name the distribution',g:'Match 6 situations with the right distribution. At most 1 mistake earns full stars.',ic:'<path d="M4 28c9 0 9-21 16-21s7 21 16 21M4 29h32"/>',c:'A <b>distribution</b> is a model of how data arise. Yes/no trials give Bernoulli and binomial, counts of rare events give Poisson, waiting times give exponential, sums of many small effects give normal. Choosing the right one decides which loss and which test are valid.',m:'Counts of seizures per week are not normal. A Poisson or negative binomial model fits them better than linear regression.',f:'N(μ, σ²): 68% within σ, 95% within 1.96σ, 99.7% within 3σ',py:`from scipy import stats
stats.norm(120, 10).sf(140)      # P(X > 140) = 0.023
stats.binom(5, 0.6).pmf(3)       # 0.346
stats.poisson(4).pmf(0)          # 0.018`,r:OIS,x:'Take one real variable, for example your daily step counts. Plot a histogram. Which distribution is close, and where does it fail?',q:['Why does cross-entropy fit a yes/no label better than squared error?',['It is the log-likelihood of a Bernoulli variable','It is always smaller','Labels follow a normal distribution'],'The loss should match the distribution of the target.'],
run(c){const T={B:['Binomial',k=>choose(12,k)*.4**k*.6**(12-k),13],P:['Poisson',k=>3**k*Math.exp(-3)/fact(k),13],E:['Exponential',x=>.5*Math.exp(-.5*x)],N:['Normal',x=>Math.exp(-((x-6)**2)/4.5)/3.76],C:['Categorical',k=>[.15,.4,.25,.2][k]||0,4],U:['Uniform',x=>x>1&&x<11?.1:0]},Q=shuf([['Number of patients out of 20 who respond to a drug','B','A fixed number of yes/no trials'],['Number of emergency calls in one hour','P','A count of events in a fixed time, without an upper limit'],['Minutes until the next emergency call','E','A waiting time: short waits are common, long waits rare'],['Height of adult women in one country','N','The sum of many small influences'],['Which of 4 tumour types a biopsy shows','C','One of several classes without order'],['Measurement error of a good blood pressure device','N','Many small independent errors around zero'],['Number of heads in 10 coin flips','B','A fixed number of independent trials'],['A random number generator that picks any value from 0 to 1 equally','U','All values are equally likely'],['Next word predicted by a language model','C','One of many classes, each with a probability']]).slice(0,6);let k=0,miss=0,lk=0;const q=c.stage.appendChild(el('p','big')),m=c.stage.appendChild(el('div','mini')),s1=c.stat('Matched'),s2=c.stat('Mistakes');
const pic=t=>{const[n,f,N]=T[t];let h='';if(N){const v=Array.from({length:N},(_,i)=>f(i)),M=Math.max(...v),w=180/N;h=v.map((y,i)=>`<rect x="${10+i*w+1}" y="${84-y/M*70}" width="${w-2}" height="${y/M*70}" fill="#1d8f97"/>`).join('')}else{const v=Array.from({length:121},(_,i)=>f(i/10)),M=Math.max(...v);h=`<path d="M10 84${v.map((y,i)=>`L${10+i*1.5} ${84-y/M*70}`).join('')}L190 84Z" fill="#1d8f97"/>`}return `<svg viewBox="0 0 200 88">${h}<path d="M8 84H192" stroke="#47102f" stroke-width="2"/></svg><b>${n}</b>`};
const nw=()=>{lk=0;q.textContent=Q[k][0];m.innerHTML='';Object.keys(T).forEach(t=>{const b=el('button','',pic(t));b.onclick=()=>{if(lk)return;if(t!==Q[k][1]){miss++;s2(miss);b.style.background='#ffd3de';return c.no('Ask: is it a count, a class, a waiting time or a measurement? Is there a fixed number of trials?','think')}lk=1;b.style.background='#e6d9ff';c.say(Q[k][2]+'.');k++;s1(k+'/6');if(k===6)return c.win(miss<=1?2:1,'Six situations matched to their distributions.');snd('good');c.after(1500,nw)};m.append(b)});s1(k+'/6');s2(miss)};c.say('What kind of randomness creates this variable?');nw()}},
{id:'central-limit',t:2,n:'CLT',h:'The power of averages',g:'Find the smallest sample size that is precise enough, 3 times. At most 1 mistake earns full stars.',ic:'<path d="M6 28h28M8 28v-4h5v4M13 28V16h5v12M18 28V6h5v22M23 28V15h5v13M28 28v-5h4v5"/>',c:'Averages of independent values become <b>normal</b>, and their spread is the <b>standard error</b> σ/√n. This is the <b>central limit theorem</b>. To halve the uncertainty you need four times the data.',m:'Rare disease studies have few patients, so their estimates swing widely. Hospitals pool data or train together with federated learning to increase n.',f:'x̄ ≈ N(μ, σ²/n)     SE = σ/√n',py:`import numpy as np
rng = np.random.default_rng(0)
x = rng.exponential(12, size=(10_000, 36))   # very skewed
means = x.mean(axis=1)
means.std()                   # close to 12 / 6 = 2`,r:OIS,x:'Repeat the simulation with a Cauchy distribution. The averages never calm down. Which assumption is violated?',q:['A dataset has 5,000 scans from 50 patients. What is the effective sample size for a claim about patients?',['Close to 50','5,000','2,500'],'Scans of one patient are strongly dependent. They add little information about other patients.'],
run(c){const Q=shuf([[12,2],[12,3],[20,4],[15,3],[12,1.5],[10,2]]).slice(0,3);let k=0,n=1,miss=0,lk=0;const p=c.stage.appendChild(el('div')),s1=c.stat('Round'),s2=c.stat('Spread you see'),qq=el('p','qt');c.stage.prepend(qq);const set=c.slider('Patients per study, n',1,100,1,n,v=>{n=v;dr()});
const dr=()=>{const[s]=Q[k],M=Array.from({length:700},()=>{let t=0;for(let i=0;i<n;i++)t-=Math.log(1-R())*s;return t/n}),W=s*4/50,b=Array(50).fill(0);M.forEach(v=>{const i=v/W|0;if(i<50)b[i]++});const mx=Math.max(...b);p.innerHTML=`<svg viewBox="0 0 400 270">${b.map((v,i)=>`<rect x="${20+i*7.2}" y="${232-v/mx*200}" width="6.400" height="${v/mx*200}" fill="#1d8f97"/>`).join('')}<path d="M16 233H384" stroke="#47102f" stroke-width="2"/><path d="M${20+s/W*7.2} 24V233" stroke="#cf1657" stroke-width="3" stroke-dasharray="6 5"/><text x="${20+s/W*7.2}" y="18" text-anchor="middle">true mean ${s}</text><text x="200" y="256" text-anchor="middle">Mean waiting time reported by each of 700 studies (minutes)</text></svg>`;s1(k+1+'/3');s2(F(sd(M)));qq.textContent=`Waiting times have σ = ${s}. Choose the smallest n with a standard error of at most ${Q[k][1]}.`};
c.btn('Use this n',()=>{if(lk)return;const[s,t]=Q[k],N=Math.ceil((s/t)**2-1e-9);if(n!==N){miss++;return c.no(n<N?`SE = ${s}/√${n} = ${F(s/Math.sqrt(n))}. That is still too large.`:`SE = ${F(s/Math.sqrt(n))} is fine, but fewer patients would also do. Solve ${s}/√n = ${t}.`,'think')}if(k===2)return c.win(miss<=1?2:1,'You planned three studies. Notice how the skewed shape turned into a bell.');lk=1;snd('good');c.say(`Right: √n = ${s}/${t}, so n = ${N}.`);c.after(1500,()=>{k++;lk=0;set(1)})},1);c.say('Each study measures n patients and reports one mean. Look at 700 such studies. With n = 1 you see single patients.');dr()}},
{id:'likelihood',t:2,n:'Likelihood',h:'What explains the data?',g:'Find the best parameter for a rate and for a normal curve. At most 1 wrong check earns full stars.',ic:'<path d="M4 28c10 0 10-20 16-20s6 20 16 20M20 8V3M20 28V14"/>',c:'<b>Maximum likelihood</b> picks the parameters that make the observed data most probable. With logs, products become sums. Mean squared error and cross-entropy are both negative log-likelihoods, so this one idea explains most training losses.',m:'Logistic regression, Cox models and language models are all fitted by maximising some form of likelihood.',f:'θ̂ = argmax_θ Σ ln p(xᵢ | θ)',py:`import numpy as np
from scipy.optimize import minimize
x = np.array([4.1, 5.0, 5.6, 6.3, 7.2])
nll = lambda t: np.sum((x - t[0])**2 / (2*t[1]**2) + np.log(t[1]))
minimize(nll, [4, 1], bounds=[(None, None), (0.1, None)]).x
# mean, and SD computed with n`,r:MLP,x:'Show that maximising the likelihood of a Bernoulli model is the same as minimising binary cross-entropy.',q:['2 of 2 patients recover. The MLE for the recovery rate is 100%. What is the problem?',['Two patients are too few, and the MLE ignores prior knowledge','The formula is wrong','The MLE must be 50%'],'The MLE has no doubt built in. Add a confidence interval or a prior.'],
run(c){let ph=0,miss=0,lk=0,p=.3,m=3,s=2.5;const n=12,k=pick([4,5,8,9]),x=Array.from({length:8},()=>rf(4.4,8)).map(v=>Math.round(v*10)/10).sort((a,b)=>a-b),mx=mean(x),sx=Math.sqrt(mean(x.map(v=>(v-mx)**2)));const w=c.stage.appendChild(el('div')),s1=c.stat('Task'),s2=c.stat('Log-likelihood'),l1=q=>k*Math.log(q)+(n-k)*Math.log(1-q),l2=(a,b)=>x.reduce((t,v)=>t-Math.log(b)-.919-(v-a)**2/2/b/b,0);
const dr=()=>{s1(ph+1+'/2');if(!ph){s2(F(l1(p)));const X2=q=>44+q*330,top=l1(k/n),Y2=q=>250-170*Math.exp(l1(q)-top);let d='';for(let i=1;i<=99;i++)d+=(i>1?'L':'M')+X2(i/100)+' '+Y2(i/100);w.innerHTML=`<p class="qt">${n} patients, ${k} recovered. Which recovery rate p explains this best?</p><svg viewBox="0 0 400 300">${Array.from({length:n},(_,i)=>`<circle cx="${40+i*29}" cy="26" r="11" fill="${i<k?'#1d8f97':'#e6d3db'}"/>`).join('')}<path d="M44 250H376" stroke="#47102f" stroke-width="2"/>${lk?`<path d="${d}" fill="none" stroke="#7447cc" stroke-width="4"/>`:''}<path d="M${X2(p)} 60V250" stroke="#cf1657" stroke-width="2" stroke-dasharray="5 5"/>${dot(X2(p),Y2(p),8,'#cf1657','#fff',3)}<text x="210" y="286" text-anchor="middle">p</text>${[0,.5,1].map(v=>`<text x="${X2(v)}" y="268" text-anchor="middle">${v}</text>`).join('')}</svg>`}else{s2(F(l2(m,s)));w.innerHTML='<p class="qt">Eight measurements. Fit a normal curve: set its mean μ and standard deviation σ.</p>';const X3=v=>30+v*29,f=v=>Math.exp(-((v-m)**2)/2/s/s)/s/2.507;let d='';for(let i=0;i<=120;i++)d+=(i?'L':'M')+X3(i/10)+' '+(250-f(i/10)*280);w.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 400 290">${x.map(v=>`<path d="M${X3(v)} 250V${250-f(v)*280}" stroke="#cf1657" stroke-width="3"/>`).join('')}<path d="${d}" fill="none" stroke="#7447cc" stroke-width="4"/><path d="M30 250H380" stroke="#47102f" stroke-width="2"/>${x.map(v=>dot(X3(v),250,7,'#47102f')).join('')}${[0,3,6,9,12].map(v=>`<text x="${X3(v)}" y="276" text-anchor="middle">${v}</text>`).join('')}</svg><p class="cap">Each red line is the density of one data point. Likelihood multiplies all of them, so none may be tiny.</p>`)}};
c.slider('p',.01,.99,.01,p,v=>{p=v;dr()},v=>F(v));c.btn('This is the best fit',()=>{if(lk&&!ph)return;if(!ph){if(Math.abs(p-k/n)>.025){miss++;return c.no('Watch the log-likelihood. Move p while it still increases.','think')}lk=1;dr();snd('good');c.say(`Yes. The peak is at ${k}/${n} = ${F(k/n)}, the plain success rate.`);return c.after(1900,()=>{ph=1;c.clear();c.slider('Mean μ',0,12,.1,m,v=>{m=v;dr()},v=>F(v));c.slider('Standard deviation σ',.3,5,.1,s,v=>{s=v;dr()},v=>F(v));dr();c.say('Two parameters now. Climb with μ first, then with σ.')})}if(l2(mx,sx)-l2(m,s)>.12){miss++;return c.no(Math.abs(m-mx)>.3?'The centre is not right yet. Where is the middle of the data?':s>sx?'The curve is too wide. It wastes probability where no data are.':'The curve is too narrow. The outer points get almost no density.','think')}c.win(miss<=1?2:1,`Best fit: μ = ${F(mx)} (the sample mean) and σ = ${F(sx)}.`)},1);c.say('Slide p and watch the log-likelihood. Higher means that the data are less surprising.');dr()}},
{id:'confidence',t:2,n:'Intervals',h:'Catch the true value',g:'Tune the interval so that it catches the truth about 95% of the time, then make it precise. At most 1 wrong check earns full stars.',ic:'<path d="M6 9h16M6 6v6M22 6v6M14 17h18M14 14v6M32 14v6M9 25h14M9 22v6M23 22v6"/>',c:'A <b>95% confidence interval</b> comes from a method that catches the true value in 95% of repeated studies. Its width shrinks with √n. For metrics without a formula, use the <b>bootstrap</b>.',m:'Read the interval before the headline. "Risk reduced by 30%, CI 2% to 50%" allows an almost useless effect and also a very large one.',f:'x̄ ± 1.96·s/√n     accuracy: p ± 1.96·√(p(1 − p)/n)',py:`import numpy as np
rng = np.random.default_rng(0)
idx = rng.integers(0, n, size=(1000, n))      # bootstrap patients
acc = (y[idx] == pred[idx]).mean(axis=1)
np.percentile(acc, [2.5, 97.5])`,r:OIS,x:'Take a test set of 80 patients and an accuracy of 85%. Compute the interval. How many patients do you need for ± 3 points?',q:['Your 95% CI for the effect is (0.4, 3.1). Which statement is correct?',['The method that produced it catches the truth in 95% of studies','The true effect lies in it with probability 95%','95% of patients have an effect in this range'],'The confidence belongs to the procedure. The last answer mixes up patients and the mean.'],
run(c){let ph=0,z=.5,n=25,miss=0,lk=0,hit=null,B=[];const w=c.stage.appendChild(el('div')),s1=c.stat('Task'),s2=c.stat('Caught the truth'),s3=c.stat('Width');const run=()=>{B=Array.from({length:40},()=>gs());const big=Array.from({length:4000},()=>Math.abs(gs())<=z).filter(Boolean).length/4000;hit=big};
const dr=()=>{const se=15/Math.sqrt(n),sc=5.6,x=v=>200+(v-120)*sc;w.innerHTML=`<svg viewBox="0 0 400 340">${B.map((g,i)=>{const m=120+g*se,h=z*se,ok=Math.abs(g)<=z,y=14+i*7.4;return `<path d="M${x(m-h)} ${y}H${x(m+h)}" stroke="${ok?'#1d8f97':'#cf1657'}" stroke-width="${ok?3:4}"/><circle cx="${x(m)}" cy="${y}" r="2.500" fill="#47102f"/>`}).join('')}<path d="M200 4V312" stroke="#47102f" stroke-width="2" stroke-dasharray="5 5"/><text x="200" y="332" text-anchor="middle">true mean 120 mmHg</text></svg><p class="cap">40 of the repeated studies. Red intervals miss the truth. The percentage comes from 4,000 studies. σ = 15.</p>`;s1(ph+1+'/2');s2(hit==null?'?':F(hit*100,1)+'%');s3(F(2*z*se,1)+' mmHg')};
c.slider('Multiplier (x̄ ± multiplier · SE)',.1,4,.01,z,v=>{z=v;hit=null;B=[];dr()},v=>F(v));c.btn('Repeat the study 4,000 times',()=>{if(lk)return;run();dr();snd('tap');c.say(`${F(hit*100,1)}% of the intervals caught the true mean.`,'think')});
c.btn('Accept',()=>{if(lk)return;if(!ph){if(Math.abs(z-1.96)>.09){miss++;return c.no(z<1.96?'These intervals are too short and miss the truth too often. You need 95%.':'These intervals are wider than needed for 95%.','think')}lk=1;run();dr();snd('good');c.say('Yes, about 1.96 standard errors. Now the interval should be at most 4 mmHg wide.');return c.after(1700,()=>{ph=1;lk=0;c.clear();z=1.96;c.slider('Patients per study, n',10,400,1,n,v=>{n=v;hit=null;B=[];dr()});run();dr();c.goal('Choose the smallest n that gives a 95% interval with a width of at most 4.0 mmHg.')})}const W=2*1.96*15/Math.sqrt(n);if(W>4.001||n>225){miss++;return c.no(W>4?`The width is ${F(W)}. You need more patients.`:`${n} patients are enough, but fewer would do. Solve 2·1.96·15/√n = 4.`,'think')}c.win(miss<=1?2:1,`n = ${n}. The confidence stayed at 95%, only the precision changed.`)},1);
c.say('The same study is repeated again and again. How many standard errors to each side do you need to catch the truth 95% of the time?');dr()}},
{id:'hypothesis-test',t:2,n:'p-values',h:'Is it just luck?',g:'Judge 3 studies with a permutation test. At most 1 mistake earns full stars.',ic:'<path d="M6 10h20l-5-5M34 24H14l5 5"/>',c:'A <b>p-value</b> says how often pure chance would give a result at least as extreme as yours. The <b>permutation test</b> shows this directly by shuffling the labels. A small p is evidence against "no effect". It is neither the size of the effect nor the probability that you are wrong.',m:'Drug trials fix one primary outcome and the analysis plan before they start. Otherwise somebody could test 20 outcomes and report the lucky one.',f:'p = P( |T| ≥ |t observed|  given H₀ )     power = 1 − β',py:`import numpy as np
rng = np.random.default_rng(0)
obs = drug.mean() - placebo.mean()
both = np.r_[drug, placebo]; n = len(drug)
null = []
for _ in range(5000):
    s = rng.permutation(both)
    null.append(s[:n].mean() - s[n:].mean())
p = np.mean(np.abs(null) >= abs(obs))`,r:OIS,x:'Simulate 1,000 studies without any effect and compute p for each. Plot the p-values. What shape do you get, and why?',q:['A study with 8 patients per group reports p = 0.20. What should you conclude?',['The study cannot tell; it may be too small to see a real effect','The drug does not work','The drug works with 80% probability'],'Absence of evidence is not evidence of absence. Look at the confidence interval and the power.'],
run(c){const N=12,G=(e)=>{for(;;){const a=Array.from({length:N},()=>10+gs()*2),b=Array.from({length:N},()=>10+e+gs()*2),d=mean(b)-mean(a),t=Math.abs(d)/Math.sqrt((sd(a)**2+sd(b)**2)/N);if(e?t>2.9:t<1.3&&t>.4)return{a,b,d}}};const Q=shuf([{...G(3),k:1},{...G(0),k:0}]);let k=0,D=[],miss=0,lk=0;const w=c.stage.appendChild(el('div')),s1=c.stat('Study'),s2=c.stat('Shuffles'),s3=c.stat('p-value');const pv=()=>D.filter(v=>Math.abs(v)>=Math.abs(Q[k].d)-1e-9).length/D.length;
const dr=()=>{const q=Q[k],x=v=>200+v*36,b=Array(41).fill(0);D.forEach(v=>{const i=Math.round(v*4)+20;if(b[i]!=null)b[i]++});const M=Math.max(8,...b),px=v=>20+(v-3)*24;w.innerHTML=`<svg viewBox="0 0 400 330"><text x="8" y="22">Placebo</text><text x="8" y="62">Drug</text>${q.a.map(v=>dot(cl(px(v),70,392),34,6,'#8fa3a8')).join('')}${q.b.map(v=>dot(cl(px(v),70,392),74,6,'#1d8f97')).join('')}<text x="200" y="108" text-anchor="middle">Observed difference: ${F(q.d)} points</text>${b.map((v,i)=>{const d=(i-20)/4;return `<rect x="${x(d)-4}" y="${290-v/M*160}" width="8" height="${v/M*160}" fill="${Math.abs(d)>=Math.abs(q.d)?'#cf1657':'#cdb2f8'}"/>`}).join('')}<path d="M16 291H384" stroke="#47102f" stroke-width="2"/>${[-1,1].map(s=>`<path d="M${x(s*Math.abs(q.d))} 122V291" stroke="#cf1657" stroke-width="2" stroke-dasharray="5 5"/>`).join('')}${[-4,-2,0,2,4].map(v=>`<text x="${x(v)}" y="308" text-anchor="middle">${F(v)}</text>`).join('')}<text x="200" y="326" text-anchor="middle">Difference after shuffling the labels</text></svg>`;s1(k+1+'/3');s2(D.length);s3(D.length?(pv()?F(pv(),3):'< '+F(1/D.length,3)):'?')};
const sh=m=>{const q=Q[k],a=[...q.a,...q.b];for(let i=0;i<m;i++){const s=shuf(a);D.push(mean(s.slice(N))-mean(s.slice(0,N)))}dr()};const b1=c.btn('Shuffle once',()=>{if(k<2){sh(1);snd('tap')}}),b2=c.btn('Shuffle 1,000 times',()=>{if(k<2){sh(1000);snd('tap')}},1);
const q3=()=>{b1.remove();b2.remove();s1('3/3');s2('');s3('');w.innerHTML=`<p class="qt">A team compares 20 blood markers between patients and controls. They write: "Marker 14 is significantly linked to the disease (p = 0.04)."</p><div class="grid" style="grid-template-columns:repeat(5,1fr)">${Array.from({length:20},(_,i)=>`<div class="cell" style="padding:10px 2px;${i===13?'background:#ffc4d6':''}">Marker ${i+1}<br>p = ${i===13?'0.04':F(.07+((i*37)%91)/100)}</div>`).join('')}</div>`;c.ask('What is your verdict?',shuf([['a','Expected by chance: with 20 tests, one p below 0.05 is normal'],['b','A solid discovery, because p < 0.05'],['c','Marker 14 causes the disease']]),v=>{if(v!=='a'){miss++;return c.no('Count the tests. How many false alarms do you expect among 20 at a level of 5%?','think')}c.win(miss<=1?2:1,'Bonferroni would require p < 0.0025 here. You protected science from a false discovery.')})};
const ask=()=>c.ask('Could chance alone explain this difference?',[['y','Yes, easily'],['n','No, that is unlikely (p < 0.05)']],v=>{if(lk)return;if(D.length<500)return c.say('Shuffle at least 500 times first, so that you see what chance can do.','think');if((v==='n')!==(pv()<.05)){miss++;return c.no(`p is about ${F(pv(),3)}. Compare it with 0.05.`,'think')}lk=1;snd('good');c.say(v==='n'?'Right. Shuffled labels almost never give such a large difference.':'Right. Shuffling gives such differences all the time. That does not prove that the drug is useless.');c.after(1900,()=>{k++;D=[];lk=0;if(k===2)return q3();dr();ask()})});
c.say('If the drug did nothing, the group labels would be meaningless. So shuffle them and see which differences chance produces.');dr();ask()}}
);
