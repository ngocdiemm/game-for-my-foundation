/* ---------- levels: computer science, machine learning ----------
   Level fields: t tier, n short name, h title, g goal, c idea, m medical use, f formula, py code, r paper [title, url], x exercise, q [question, [right, wrong, wrong], why], ic icon, run(c) builds the level. */
L.push(
{id:'binary-search',t:3,n:'Search',h:'Find the record',g:'Find the patient among 600 sorted records. 10 drawers or fewer earns full stars, 13 is the limit.',ic:'<circle cx="16" cy="14" r="9"/><path d="M23 21l9 9"/>',
c:'<b>Binary search</b> halves the search range at every step, so 600 sorted records need at most 10 checks. Linear search may need all 600. We write this growth as <b>O(log n)</b> against <b>O(n)</b>. Double the data and binary search needs just one more step. In this level the record always hides in the larger half, so luck cannot help you. That is what "worst case" means.',
m:'Hospital databases hold millions of rows. Indexes keep them sorted in tree structures, so a patient lookup takes milliseconds instead of a full scan.',
f:'steps ≤ ⌈log₂(n + 1)⌉\n600 records → 10     1,000,000 records → 20',
py:`def find(ids, target):
    lo, hi = 0, len(ids) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if ids[mid] == target: return mid
        if ids[mid] < target: lo = mid + 1
        else: hi = mid - 1
    return -1`,
r:['MIT 6.006, Introduction to Algorithms (free course)','https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/'],x:'Time <code>x in list</code> against <code>bisect</code> for 10³ to 10⁷ items and plot both on log axes.',
q:['The archive grows from 600 to 1,200 records. How many more steps does binary search need in the worst case?',['One','Ten','Six hundred'],'Doubling n adds 1 to log₂ n. This is why logarithmic algorithms scale so well.'],
run(c){let lo=1,hi=600,g=100,n=0;const p=c.stage.appendChild(el('div')),s1=c.stat('Drawers opened'),s2=c.stat('Records still possible');let op=[];
const dr=()=>{const x=v=>12+376*(v-1)/599;p.innerHTML=`<svg viewBox="0 0 400 270"><rect x="6" y="40" width="388" height="150" rx="14" fill="#f39c1a"/><rect x="12" y="48" width="376" height="134" rx="8" fill="#ffdc8f"/>${Array.from({length:60},(_,i)=>`<rect x="${13+i*6.26}" y="${56+(i*7%5)*4}" width="5" height="${126-(i*7%5)*4}" rx="1.5" fill="${['#ff8db1','#8a5ce0','#fff7f0','#3d8fd6'][i%4]}"/>`).join('')}<rect x="12" y="48" width="${Math.max(0,x(lo)-12)}" height="134" fill="#47102f" opacity=".72"/><rect x="${x(hi)}" y="48" width="${Math.max(0,388-x(hi))}" height="134" fill="#47102f" opacity=".72"/>${op.map((v,i)=>`<path d="M${x(v)} 48v134" stroke="#ffd45e" stroke-width="2"/>`).join('')}<path d="M${x(g)} 44l-9-16h18Z" fill="#cf1657"/><path d="M${x(g)} 44v142" stroke="#cf1657" stroke-width="3"/><text x="${cl(x(g),44,356)}" y="22" text-anchor="middle">Record ${g}</text><text x="12" y="212">1</text><text x="388" y="212" text-anchor="end">600</text><text x="200" y="244" text-anchor="middle" style="font-size:16px">Possible range: ${lo} to ${hi}</text></svg>`;s1(n);s2(hi-lo+1)};
const set=c.slider('Drawer to open',1,600,1,g,v=>{g=v;dr()});
c.btn('Open drawer',()=>{if(g<lo||g>hi)return c.no('That drawer is already ruled out. Stay inside the bright range.','think');n++;op.push(g);const a=g-lo,b=hi-g;if(!a&&!b){lo=hi=g;dr();return c.win(n<=10?2:1,`Found record ${g} after ${n} drawers. Linear search could have needed 600.`)}
if(a>b){hi=g-1;c.say('The patient comes before this record. '+a+' records are left.')}else{lo=g+1;c.say('The patient comes after this record. '+b+' records are left.')}snd('tap');dr();if(n>=13){c.no('That was drawer 13, so the ward lost patience. A new search starts. Which drawer removes the most records, whatever the answer is?');lo=1;hi=600;n=0;op=[];dr()}},1);
c.btn('−1',()=>set(Math.max(1,g-1)));c.btn('+1',()=>set(Math.min(600,g+1)));c.btn('Start over',()=>{lo=1;hi=600;n=0;op=[];dr()});
c.say('The records are sorted by ID. Each drawer you open tells you whether the patient comes before or after it. Which drawer should you open first?','think');dr()}},

{id:'dijkstra',t:3,n:'Routes',h:'Ambulance route',g:'Drive from the crash to the hospital. A normal block costs 1 minute, traffic costs 3. The fastest route earns full stars.',ic:'<path d="M6 28h12V16h10V6"/><circle cx="6" cy="28" r="2"/><circle cx="28" cy="6" r="3"/>',
c:'A city is a <b>graph</b>: blocks are nodes, streets are weighted edges. <b>Dijkstra\'s algorithm</b> always expands the cheapest node it has not finished yet. Once it takes the hospital out of the queue, no cheaper route can exist. <b>A*</b> adds an estimate of the remaining distance, so it expands fewer nodes. Nothing is learned here. The guarantee comes from systematic search with non-negative costs.',
m:'The same idea appears in ambulance dispatch, in tracing vessels through a scan as a cheapest path, and in finding links between drugs and diseases in knowledge graphs.',
f:'dist[v] = min over neighbours u of ( dist[u] + w(u, v) )\nWith a binary heap: O((V + E) log V)',
py:`import heapq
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
r:['Dijkstra (1959), A note on two problems in connexion with graphs','https://doi.org/10.1007/BF01386390'],x:'Add a Manhattan-distance heuristic to turn the code into A*. Count how many nodes each version expands.',
q:['When does Dijkstra\'s guarantee break?',['When some edges have negative cost','When the graph has loops','When two routes have equal cost'],'The algorithm assumes that a longer path never gets cheaper. Negative edges violate this. Bellman-Ford handles them.'],
run(c){const W=8,H=7;let m,best,path,dist,ord,lock=0;const S=0,G=W*H-1,nb=i=>[i%W?i-1:-1,i%W<W-1?i+1:-1,i-W,i+W].filter(j=>j>=0&&j<W*H&&m[j]!==9);
const dij=()=>{dist=Array(W*H).fill(1e9);const pr=[],done=new Set;ord=[];dist[S]=0;for(;;){let u=-1;for(let i=0;i<W*H;i++)if(!done.has(i)&&dist[i]<1e9&&(u<0||dist[i]<dist[u]))u=i;if(u<0)break;done.add(u);ord.push(u);if(u===G)break;for(const v of nb(u))if(dist[u]+m[v]<dist[v]){dist[v]=dist[u]+m[v];pr[v]=u}}if(dist[G]>=1e9)return null;const r=[G];while(r[0]!==S)r.unshift(pr[r[0]]);return r};
do{m=Array.from({length:W*H},()=>R()<.24?9:R()<.27?3:1);m[S]=m[G]=1;best=dij()}while(!best||dist[G]<15);
path=[S];const g=c.stage.appendChild(el('div','grid map'));g.style.gridTemplateColumns=`repeat(${W},minmax(0,1fr))`;g.setAttribute('role','group');g.tabIndex=0;g.setAttribute('aria-label','City map, use the arrow keys to drive');
const shopI='<svg viewBox="0 0 40 40"><path d="M3 12h22v17H3Z" fill="#fff"/><path d="M25 17h7l6 7v5H25Z" fill="#fff"/><path d="M3 21h35v3H3Z" fill="#cf1657"/><path d="M27 19h4l4 5h-8Z" fill="#a9d3f5"/><path d="M12 13h4v3h3v4h-3v3h-4v-3H9v-4h3Z" fill="#cf1657"/><path d="M16 8h6v4h-6Z" fill="#3d8fd6"/><circle cx="11" cy="30" r="4" fill="#47102f"/><circle cx="30" cy="30" r="4" fill="#47102f"/></svg>',homeI='<svg viewBox="0 0 40 40"><path d="M6 8h28v28H6Z" fill="#e0cffa"/><path d="M4 5h32v5H4Z" fill="#7447cc"/><path d="M17 13h6v4h4v6h-4v4h-6v-4h-4v-6h4Z" fill="#cf1657"/><path d="M16 29h8v7h-8Z" fill="#a9d3f5"/></svg>',fl='<svg viewBox="0 0 40 40"><path d="M6 14h13v22H6Z" fill="#fff"/><path d="M21 5h13v31H21Z" fill="#ffe3ec"/><path d="M9 18h3v4H9ZM14 18h3v4h-3ZM9 26h3v4H9ZM14 26h3v4h-3ZM24 10h3v4h-3ZM29 10h3v4h-3ZM24 18h3v4h-3ZM29 18h3v4h-3ZM24 26h3v4h-3ZM29 26h3v4h-3Z" fill="#b83a68"/></svg>';
g.innerHTML=m.map((v,i)=>`<button tabindex="-1" data-i="${i}" class="${v===9?'w':v===3?'c':''}" aria-label="${v===9?'building':v===3?'traffic, 3 minutes':'street, 1 minute'}">${i===S?shopI:i===G?homeI:v===9?fl:v===3?3:''}</button>`).join('');
c.stage.append(el('p','cap','Click or drag across neighbouring blocks, or use the arrow keys. Yellow blocks marked 3 are traffic. Buildings block the way.'));
const B=[...g.children],st=c.stat('Minutes'),cost=()=>path.slice(1).reduce((s,i)=>s+m[i],0),dr=()=>{B.forEach((b,i)=>b.classList.toggle('p',path.includes(i)&&i!==G&&i!==S));st(cost())};
const step=i=>{if(lock||m[i]===9)return;const k=path.indexOf(i);if(k>=0)path.length=k+1;else if(nb(path.at(-1)).includes(i)){path.push(i);snd('tap')}else return;dr();if(i===G)fin()};
const fin=()=>{lock=1;const mine=cost();c.say('You arrived in '+mine+' minutes. Now watch Dijkstra: it always expands the cheapest block next.','think');let k=0;c.every(55,()=>{if(k<ord.length){const i=ord[k++];B[i].classList.add('s');if(i!==S&&i!==G)B[i].textContent=dist[i];return}best.forEach(i=>B[i].classList.add('best'));c.stop();const p=dist[G]===mine;c.win(p?2:1,p?`Your ${mine}-minute route is optimal. Dijkstra expanded ${ord.length} blocks to prove it.`:`You took ${mine} minutes. The fastest route takes ${dist[G]} (thick purple border).`,1500)})};
let dn=0;const hit=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.map button');if(b)step(+b.dataset.i)};
g.onpointerdown=e=>{dn=1;hit(e)};let last=null;g.onpointermove=e=>{if(!dn||!e.buttons)return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.map button');if(b&&b!==last){last=b;step(+b.dataset.i)}};g.onpointerup=g.onpointercancel=()=>{dn=0;last=null};
g.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-W,ArrowDown:W}[e.key];if(!d)return;e.preventDefault();const u=path.at(-1),v=u+d;if(v>=0&&v<W*H&&!(Math.abs(d)===1&&(u/W|0)!==(v/W|0)))step(v)};
c.say('The patient is waiting. Is a detour around the traffic worth it? Add up the minutes.');c.btn('Undo one block',()=>{if(!lock&&path.length>1){path.pop();dr()}});c.btn('Start over',()=>{if(!lock){path=[S];dr()}});dr()}},

{id:'alignment',t:3,n:'DNA',h:'Align two genes',g:'Fill 12 cells with the best move each time. At most 2 mistakes earns full stars.',ic:'<path d="M12 4c0 12 16 14 16 26M28 4c0 12-16 14-16 26M14 9h12M14 25h12M18 17h4"/>',
c:'<b>Dynamic programming</b> solves a big problem by storing the answers to small ones. Each cell holds the best score for aligning two prefixes. It depends on just three neighbours: diagonal (pair the letters), up and left (insert a gap). Trying every alignment would take exponential time. The table takes O(m·n). Walking back from the last cell gives the alignment itself.',
m:'This is the <b>Needleman-Wunsch</b> algorithm. Its relatives compare patient DNA with a reference genome to find variants, and compare proteins across species.',
f:'S[i,j] = max( S[i−1,j−1] ± 1,  S[i−1,j] − 1,  S[i,j−1] − 1 )\nmatch +1, mismatch −1, gap −1',
py:`import numpy as np
def score(a, b, match=1, mismatch=-1, gap=-1):
    S = np.zeros((len(a) + 1, len(b) + 1), int)
    S[:, 0] = gap * np.arange(len(a) + 1)
    S[0, :] = gap * np.arange(len(b) + 1)
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            d = match if a[i-1] == b[j-1] else mismatch
            S[i, j] = max(S[i-1, j-1] + d, S[i-1, j] + gap, S[i, j-1] + gap)
    return S`,
r:['Needleman and Wunsch (1970), J Mol Biol','https://doi.org/10.1016/0022-2836(70)90057-4'],x:'Add the traceback that prints the alignment. Then change it to local alignment (Smith-Waterman) by never letting a score go below 0.',
q:['Why is the table faster than testing every alignment?',['Each sub-problem is solved once and reused','It skips letters that do not match','It only finds an approximate answer'],'Many alignments share the same prefixes. Storing the prefix scores removes the repeated work and stays exact.'],
run(c){const [A,B]=shuf([['GATC','GTTAC'],['ACGT','AGGTT'],['TCAG','TGCAG'],['CATG','CTTAG']])[0],m=A.length,n=B.length,S=Array.from({length:m+1},(_,i)=>Array.from({length:n+1},(_,j)=>i&&j?null:-(i+j)));let i=1,j=1,k=0,miss=0,tr={};
const g=c.stage.appendChild(el('div','grid dp'));g.style.setProperty('--n',n+2);const cap=c.stage.appendChild(el('p','cap')),s1=c.stat('Cells filled'),s2=c.stat('Mistakes');
const cand=()=>{const s=A[i-1]===B[j-1]?1:-1;return{s,d:S[i-1][j-1]+s,u:S[i-1][j]-1,l:S[i][j-1]-1}},f=v=>v==null?'':String(v).replace('-','−');
const dr=()=>{const on=i<=m;let h='<span class="h"></span><span class="h">–</span>'+[...B].map(x=>`<span class="h">${x}</span>`).join('');for(let a=0;a<=m;a++){h+=`<span class="h">${a?A[a-1]:'–'}</span>`;for(let b=0;b<=n;b++)h+=`<span class="${tr[a+','+b]?'tr':on&&a===i&&b===j?'on':on&&(a===i-1&&(b===j-1||b===j)||a===i&&b===j-1)?'src':''}">${on&&a===i&&b===j?'?':f(S[a][b])}</span>`}g.innerHTML=h;
s1(k+'/12');s2(miss);if(on)cap.innerHTML=`Pair <b>${A[i-1]}</b> with <b>${B[j-1]}</b>: ${A[i-1]===B[j-1]?'match, diagonal + 1':'mismatch, diagonal − 1'}. Up − 1 or left − 1 adds a gap. Pick the move with the highest result.`};
const adv=()=>{const q=cand();S[i][j]=Math.max(q.d,q.u,q.l);if(++j>n){j=1;i++}};
const pick=t=>{if(i>m||k>=12)return;const q=cand(),b=Math.max(q.d,q.u,q.l);if(q[t]!==b){miss++;c.no(`That move gives ${f(q[t])}, but another one gives more. Compare all three yellow cells.`,'think');return dr()}adv();k++;snd('tap');dr();if(k===12){c.say('You have the pattern. Mochi fills the rest and walks back along the best path.');c.every(180,()=>{if(i<=m){adv();return dr()}c.stop();let a=m,b=n,x='',y='';tr[a+','+b]=1;while(a||b){const s=a&&b&&(A[a-1]===B[b-1]?1:-1);if(a&&b&&S[a][b]===S[a-1][b-1]+s){a--;b--;x=A[a]+x;y=B[b]+y}else if(a&&S[a][b]===S[a-1][b]-1){a--;x=A[a]+x;y='–'+y}else{b--;x='–'+x;y=B[b]+y}tr[a+','+b]=1}dr();cap.innerHTML='Best alignment, read along the purple path:';c.stage.append(el('pre','',x.split('').join(' ')+'\n'+y.split('').join(' ')));c.win(miss<=2?2:1,`Best score ${f(S[m][n])}: ${x} aligned with ${y}.`,1900)})}};
c.btn('Diagonal ↖',()=>pick('d'),1);c.btn('Up ↑',()=>pick('u'),1);c.btn('Left ←',()=>pick('l'),1);
c.say('Two versions of a gene differ a little. Fill the table cell by cell, and the best alignment appears by itself.');dr()}},

{id:'triage',t:3,n:'Rules',h:'If-then triage',g:'Shift 1: sort all 12 patients correctly. Shift 2: reach the best score this rule can get.',ic:'<path d="M20 5v8M20 13 9 24M20 13l11 11"/><circle cx="9" cy="27" r="3"/><circle cx="31" cy="27" r="3"/>',
c:'Early medical AI used <b>expert systems</b>: rules written by people. They are easy to read and work while the world matches their assumptions. In shift 2, some patients have sepsis without fever, so no pair of thresholds can catch them all. The numbers are not the problem. The rule\'s <b>assumptions</b> are. Machine learning moves that work from writing rules to choosing data and features.',
m:'MYCIN, built in the 1970s, advised on infections with hand-written rules. Simple scores are still used at the bedside because staff can check them. Older patients with sepsis may have no fever at all, so a fever rule fails them.',
f:'alert = (temperature ≥ T) AND (heart rate ≥ H)',
py:`def alert(temp, hr, T=38.0, H=100):
    return temp >= T and hr >= H

best = max(((T, H) for T in temps for H in rates),
           key=lambda th: sum(alert(t, h, *th) == y
                              for t, h, y in patients))`,
r:['Shortliffe et al. (1975), Computer-based consultations in clinical therapeutics (MYCIN)','https://pubmed.ncbi.nlm.nih.gov/1157471/'],x:'Write a third condition that rescues shift 2. Then invent a patient who breaks your new rule.',
q:['Why could no threshold fix shift 2?',['Some septic patients have no fever, which the rule treats as required','The computer was too slow','There were too few patients'],'With AND, a normal temperature always blocks the alert. Only a new feature or a new structure can help.'],
run(c){let ph=0,a=1,b=1,it,best;const T=r=>36+r*.4,H=z=>60+z*8,ok=(o,A,B)=>o.r>=A&&o.z>=B,score=(A,B)=>it.filter(o=>ok(o,A,B)===o.y).length;
const mk=()=>{const o=[{r:6,z:5,y:true}];for(let i=0;i<(ph?3:5);i++)o.push({r:ri(6,10),z:ri(5,10),y:true});if(!ph){for(let i=0;i<3;i++)o.push({r:ri(6,9),z:ri(1,3),y:false});for(let i=0;i<2;i++)o.push({r:ri(1,3),z:ri(5,9),y:false});o.push({r:4,z:4,y:false})}else{for(let i=0;i<3;i++)o.push({r:ri(0,1),z:ri(7,10),y:true,old:1});for(let i=0;i<5;i++)o.push({r:ri(1,4),z:ri(5,9),y:false})}it=shuf(o);best=0;for(let A=0;A<=10;A++)for(let B=0;B<=10;B++)best=Math.max(best,score(A,B))};mk();
const face=o=>{const f=mix([255,226,204],[255,120,120],o.r/10);return `<svg viewBox="0 0 80 72" aria-hidden="true"><path d="M12 72q0-18 28-18t28 18Z" fill="#a9d3f5"/><circle cx="40" cy="34" r="21" fill="${f}"/><path d="M18 32C14 4 66 4 62 32 56 20 26 20 18 32Z" fill="${o.old?'#d9d3dd':'#6b3a2a'}"/><path d="M29 38q4 3 8 0M43 38q4 3 8 0M35 47q5-4 10 0" fill="none" stroke="#47102f" stroke-width="2.4" stroke-linecap="round"/>${o.r>5?'<path d="M59 20c5 7 4 11 0 11s-5-4 0-11Z" fill="#3d8fd6"/>':''}</svg>`};
const g=c.stage.appendChild(el('div','grid'));g.style.gridTemplateColumns='repeat(4,minmax(0,1fr))';c.stage.append(el('p','cap','The first line under each face is the true diagnosis. Purple border: the rule is right. Red border: the rule is wrong.'));
const st=c.stat('Correct'),dr=()=>{g.innerHTML=it.map(o=>{const k=ok(o,a,b);return `<div class="cell ${k===o.y?'ok':'bad'}">${face(o)}<br>${o.y?'Sepsis':'No sepsis'}<br>${nf(T(o.r))} °C, ${H(o.z)} bpm<br>${k?'Alert':'No alert'}</div>`}).join('');st(score(a,b)+'/12')};
c.slider('Alert if temperature is at least',0,10,1,a,v=>{a=v;dr()},v=>nf(T(v))+' °C');c.slider('and heart rate is at least',0,10,1,b,v=>{b=v;dr()},v=>H(v)+' bpm');
c.btn('Use this rule',()=>{const s=score(a,b);if(!ph){if(s<12)return c.no(`${12-s} patients are still wrong. Is it their temperature or their heart rate?`,'think');ph=1;mk();dr();snd('good');return c.say('A perfect shift. Now the night shift: some older patients have sepsis but no fever. How far can you push the same rule?','think')}if(s<best)return c.no(`${s}/12. A better pair of thresholds exists. Keep looking.`,'think');c.win(2,`${s}/12 is the ceiling. No thresholds can catch sepsis without fever.`)},1);
c.say('You write the rule, Mochi follows it exactly. When should the sepsis alarm ring?');dr()}},

{id:'regression',t:4,n:'Fit',h:'Fit the line',g:'Drag the line to the lowest error. Within 15% of the best possible passes, within 4% earns full stars.',ic:'<path d="M5 28 34 7"/><circle cx="12" cy="17" r="2"/><circle cx="20" cy="24" r="2"/><circle cx="28" cy="16" r="2"/>',
c:'<b>Linear regression</b> predicts ŷ = w·x + b. Each square has the vertical error as its side. The mean area is the <b>MSE</b>, a <b>loss function</b>. Training means finding the w and b that make it smallest. For this model the answer has a closed form. Squaring the errors matches the assumption of Gaussian noise, and it also makes outliers very influential.',
m:'Regression is still the standard baseline in clinical research. The slope is readable: the average change in risk score per unit of BMI. It describes an association in these patients, and it does not prove a cause.',
f:'MSE = (1/n) Σ (yᵢ − w·xᵢ − b)²\nBest weights: w* = (XᵀX)⁻¹ Xᵀy',
py:`import numpy as np
X = np.c_[bmi, np.ones(len(bmi))]
w, b = np.linalg.lstsq(X, score, rcond=None)[0]
mse = np.mean((X @ [w, b] - score) ** 2)`,
r:['An Introduction to Statistical Learning (free book), chapter 3','https://www.statlearning.com'],x:'Derive w* by setting the gradient of the MSE to zero. Then add an L2 penalty and derive ridge regression.',
q:['One patient has an error of 4 and another has an error of 2. How do their penalties compare under MSE?',['4 times larger','2 times larger','The same'],'4² = 16 and 2² = 4. Large errors dominate, which is why one wrong lab value can tilt the whole line.'],
run(c){const tw=rf(2.2,3.4),tb=rf(-34,-18),D=[18,20,22,24,26,28,30,32,34].map(t=>[t+rf(-.7,.7),cl(tw*t+tb+gs()*7,3,97)]),n=D.length,mx=D.reduce((s,p)=>s+p[0],0)/n,my=D.reduce((s,p)=>s+p[1],0)/n,bw=D.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0)/D.reduce((s,p)=>s+(p[0]-mx)**2,0),bb=my-bw*mx;
let l=70,r=30;const px=t=>X((t-15)/22),py=v=>Y(v/100),f=t=>l+(r-l)*(t-15)/22,mse=q=>D.reduce((s,p)=>s+(q(p[0])-p[1])**2,0)/n,B=mse(t=>bw*t+bb),p=plot(c,'BMI (kg/m²)','Metabolic risk score');let done=0;
const st=c.stat('Error (MSE)'),eq=c.stat('Model'),dr=()=>{const sq=D.map(q=>{const a=py(q[1]),b=py(f(q[0])),h=Math.abs(a-b),x=px(q[0]);return `<rect x="${x+h>388?x-h:x}" y="${Math.min(a,b)}" width="${h}" height="${h}" fill="#ff8db1" opacity=".33" stroke="#cf1657"/>`}).join('');
p.draw(`<svg x="40" y="12" width="350" height="308" viewBox="40 12 350 308">${sq}</svg>`+[20,25,30,35].map(t=>`<text x="${px(t)}" y="333" text-anchor="middle" style="font-size:13px">${t}</text>`).join('')+(done?`<path d="M${px(15)} ${py(bw*15+bb)}L${px(37)} ${py(bw*37+bb)}" stroke="#7447cc" stroke-width="3" stroke-dasharray="7 6"/>`:'')+`<path d="M${px(15)} ${py(l)}L${px(37)} ${py(r)}" stroke="#cf1657" stroke-width="4"/>`+D.map(q=>dot(px(q[0]),py(q[1]),6,'#47102f')).join('')+dot(px(15)+9,py(l+(r-l)*.026),11,'#cf1657','#fff',4)+dot(px(37)-9,py(r-(r-l)*.026),11,'#cf1657','#fff',4));
const w=(r-l)/22,b=l-15*w;st(nf(mse(f)));eq(`ŷ = ${nf(w)}x ${b<0?'−':'+'} ${nf(Math.abs(b))}`)};
const s1=c.slider('Left end (BMI 15)',0,100,1,l,v=>{l=v;dr()}),s2=c.slider('Right end (BMI 37)',0,100,1,r,v=>{r=v;dr()});
let dg=0;p.svg.style.touchAction='none';p.svg.onpointerdown=e=>{dg=p.at(e)[0]<.5?1:2;p.svg.setPointerCapture(e.pointerId);p.svg.onpointermove(e)};p.svg.onpointermove=e=>{if(dg){const v=Math.round(p.at(e)[1]*100);(dg===1?s1:s2)(v)}};p.svg.onpointerup=p.svg.onpointercancel=()=>dg=0;
c.say('Each dot is one patient. Drag the two ends of the line until the pink squares are as small as possible.');
c.btn('Fit this line',()=>{const k=mse(f)/B;if(k<=1.15){done=1;dr();c.win(k<=1.04?2:1,`Your MSE is ${nf(mse(f))}, the best possible is ${nf(B)} (dashed purple line). For BMI 32 your model predicts a score of about ${Math.round(f(32))}.`,1400)}else{snd('bad');c.say(k>4?'The line is far off. Do the dots rise or fall from left to right?':'Close. Find the largest square and move the line a little towards it.','think')}},1);dr()}},

{id:'descent',t:4,n:'Descent',h:'Down the foggy hill',g:'Reach the lowest valley within 15 steps. 8 steps or fewer earns full stars.',ic:'<path d="M5 6c4 30 26 30 30 0"/><circle cx="11" cy="15" r="3"/>',
c:'<b>Gradient descent</b> trains almost every modern model. Measure the slope of the loss, then step against it. The <b>learning rate</b> sets the step size. Too small is slow and can stop in a <b>local minimum</b>. Too large jumps over the valley or diverges. Large steps first and small steps later often work, which is the idea behind <b>learning rate schedules</b>. Real training estimates the gradient from small batches (SGD), and Adam adapts the step for each weight.',
m:'Medical datasets are often small, so models are commonly <b>fine-tuned</b> from pretrained weights with a small learning rate, to keep what they already know.',
f:'w ← w − η · dL/dw',
py:`w, lr = 2.1, 0.6
for step in range(15):
    grad = w**3 - 2*w + 0.3
    w -= lr * grad
    if step == 0: lr = 0.3   # a very simple schedule`,
r:['Kingma and Ba (2014), Adam: A Method for Stochastic Optimization','https://arxiv.org/abs/1412.6980'],x:'Add momentum to the code. Find a start point where momentum escapes the local minimum and plain descent does not.',
q:['The training loss keeps jumping up and down around a value. What should you try first?',['Lower the learning rate','Raise the learning rate','Add more layers'],'The steps are longer than the valley is wide. Shorter steps can settle into it.'],
run(c){const F=w=>.25*w**4-w*w+.3*w+1.75,G=w=>w**3-2*w+.3,W=2.35;let ws=-1;for(let w=-2;w<2;w+=.001)if(F(w)<F(ws))ws=w;const px=w=>X((w+W)/(2*W)),py=v=>Y(.1+v/4.4);let w,n,seen,tr,lr=.05,over;
const p=plot(c,'Weight w','Loss'),st=c.stat('Steps'),s2=c.stat('Loss'),s3=c.stat('Gradient');
const dr=()=>{let d='';for(let i=0;i<=94;i++){const x=-W+i*2*W/94;d+=(i?'L':'M')+px(x)+' '+py(F(x))}const fog=Array.from({length:47},(_,i)=>{const x=-W+(i+.5)*2*W/47;return over||seen.some(s=>Math.abs(s-x)<.3)?'':`<rect x="${px(x)-3.9}" y="14" width="7.9" height="304" fill="#ecdcff"/>`}).join('');const g=G(w),k=.34/Math.hypot(1,g*.8);
p.draw(`<path d="${d}L390 319H40Z" fill="#ffd98a"/><path d="${d}" fill="none" stroke="#47102f" stroke-width="3"/>${fog}<path d="M${px(w-k)} ${py(F(w)-g*k)}L${px(w+k)} ${py(F(w)+g*k)}" stroke="#7447cc" stroke-width="4" stroke-linecap="round"/>${tr.map((t,i)=>dot(px(t),py(F(t)),4,'#ff8db1')+(i?'':`<text x="${px(t)}" y="${py(F(t))+(n?4:-20)}" dx="${n?-12:-6}" text-anchor="end">start</text>`)).join('')}${dot(px(w),py(F(w))-11,11,'#cf1657','#fff',3)}`);st(n+'/15');s2(nf(F(w),2));s3(nf(g,2))};
const nw=()=>{w=rf(1.95,2.2);n=0;seen=[w];tr=[w];over=0;c.stop();dr()};
c.slider('Learning rate',.01,.8,.01,lr,v=>lr=v,v=>nf(v,2));
c.btn('Step',()=>{if(over)return;n++;const a=w;let nx=w-lr*G(w);const out=Math.abs(nx)>W;nx=cl(nx,-W,W);tr.push(w);for(let i=0;i<=10;i++)seen.push(a+(nx-a)*i/10);w=nx;snd('tap');
if(Math.abs(w-ws)<.09){over=1;dr();return c.win(n<=8?2:1,`Lowest valley reached in ${n} steps. The fog is gone: on the right is a local minimum where small steps get stuck.`,1500)}
if(n>=15){over=1;dr();snd('bad');return c.say('15 steps used. The fog lifts so you can see the whole hill. Press Restart and try larger first steps.','sad')}
dr();c.say(out?'That step was too long and the ball flew to the edge.':Math.abs(G(w))<.12?'The slope is almost zero, but this is only a local minimum. Restart with a larger step.':G(w)>0?'The slope rises to the right, so the next step goes left.':'The slope rises to the left, so the next step goes right.',out?'sad':'think')},1);
c.btn('Restart',()=>{nw();c.say('You can change the learning rate at any time, even halfway down.')});
c.say('In the fog you only see the slope under your feet (purple line). Choose a step size and go down.');nw()}},

{id:'knn',t:4,n:'Overfit',h:'Ask the neighbours',g:'',ic:'<circle cx="20" cy="17" r="12" stroke-dasharray="4 4"/><circle cx="20" cy="17" r="2"/><circle cx="14" cy="13" r="2"/><circle cx="26" cy="20" r="2"/>',
c:'<b>k-nearest neighbours</b> predicts from the k most similar patients. With k = 1 it scores 100% on patients it has seen, because it memorises each one with its noise. It does worse on new patients. That is <b>overfitting</b> (high variance). With a very large k it only predicts the majority, which is <b>underfitting</b> (high bias). Choose k on a <b>validation set</b>, then report the result once on a separate <b>test set</b>.',
m:'"Patients like mine" tools work this way. In high dimensions distances lose meaning, so modern systems compare learned embeddings instead of raw lab values.',
f:'expected error = bias² + variance + noise',
py:`from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import cross_val_score
for k in range(1, 56, 2):
    acc = cross_val_score(KNeighborsClassifier(k), X, y, cv=5).mean()
    print(k, round(acc, 3))`,
r:['Cover and Hart (1967), Nearest neighbor pattern classification','https://doi.org/10.1109/TIT.1967.1053964'],x:'Plot training and validation accuracy against k. Mark where the model overfits and where it underfits.',
q:['You tried 28 values of k on the validation set and kept the best one. Why is its validation accuracy too optimistic?',['You picked the maximum of many noisy scores','k-NN has no training step','Validation sets are always too easy'],'The winner is partly lucky. This selection bias is why the final number must come from an untouched test set.'],
run(c){let T,V,A,mxa;const lab=(x,y)=>{const y0=.42+.24*Math.sin(x*6.5);return(y>y0?1:0)^(R()<.17?1:0)},mkd=n=>Array.from({length:n},()=>{const x=rf(.03,.97),y=rf(.03,.97);return{x,y,l:lab(x,y)}});
const vote=(x,y,k,D=T)=>{const s=D.map(p=>[(p.x-x)**2+(p.y-y)**2,p.l]).sort((a,b)=>a[0]-b[0]);let v=0;for(let i=0;i<k;i++)v+=s[i][1];return v/k},acc=(D,k)=>D.filter(p=>(vote(p.x,p.y,k)>.5?1:0)===p.l).length/D.length,ks=[];for(let k=1;k<=55;k+=2)ks.push(k);let t=0;
do{T=mkd(70);V=mkd(120);A=ks.map(k=>acc(V,k));mxa=Math.max(...A)}while(++t<60&&(mxa-A[0]<.09||mxa-A.at(-1)<.07));
const goal=Math.ceil(mxa*100-3)/100;c.goal(`Choose k so the model is right for at least ${pc(goal)} of new patients. Doing it within 3 tests earns full stars.`);
let k=1,tries=0,shown=0;const p=plot(c,'Biomarker A','Biomarker B',1),s1=c.stat('Correct on known patients'),s2=c.stat('Correct on new patients');c.stage.append(el('p','cap','Pink heart: responded to the drug. Purple dot: did not respond. The background shows what the model predicts.'));
const dr=()=>{p.fill((x,y)=>vote(x,y,k)>.5?1:0);p.draw((shown?V.map(q=>`<g opacity=".5">${mk(q.l,X(q.x),Y(q.y),4,'none',0)}</g>`).join(''):'')+T.map(q=>mk(q.l,X(q.x),Y(q.y),7)).join(''));s1(pc(acc(T,k)));s2(shown?pc(acc(V,k)):'?')};
c.slider('Neighbours k',1,55,2,k,v=>{k=v;shown=0;dr()});
c.btn('Test on new patients',()=>{if(shown)return;tries++;shown=1;dr();const a=acc(V,k);if(a>=goal)c.win(tries<=3?2:1,`k = ${k} is right for ${pc(a)} of 120 new patients. k = 1 scored 100% on known patients but only ${pc(A[0])} on new ones.`,1500);else{snd('bad');c.say(k<9?'The map is full of small islands. The model memorises single patients. Ask more neighbours.':k>31?'Too many neighbours. The real pattern gets averaged away. Lower k.':'Very close. Try another k nearby.','think')}},1);
c.say('Will a new patient respond to the drug? The model asks the k most similar patients and follows the majority. Right now k = 1.');dr()}},

{id:'k-means',t:4,n:'Cluster',h:'Discover subtypes',g:'Drag the 4 centres to good starting points, then run k-means. Settling within 4 rounds earns full stars.',ic:'<circle cx="13" cy="12" r="8"/><circle cx="28" cy="22" r="8"/><circle cx="13" cy="12" r="1"/><circle cx="28" cy="22" r="1"/>',
c:'<b>k-means</b> is <b>unsupervised learning</b>: nobody provides labels. It repeats two steps, assigning each patient to the nearest centre and moving each centre to the mean of its group. The total distance never goes up, but the result can be a poor <b>local optimum</b>, so people run it from many starts (k-means++ picks them well). It always returns k groups, even when the data has none.',
m:'Researchers have clustered sepsis patients into subtypes that may respond differently to treatment. The hard part is showing that the groups are stable in other hospitals and useful for decisions.',
f:'minimise J = Σᵢ ‖xᵢ − μ_c(i)‖²',
py:`import numpy as np
C = X[np.random.choice(len(X), 4, replace=False)]
for _ in range(20):
    label = ((X[:, None] - C) ** 2).sum(-1).argmin(1)
    C = np.stack([X[label == j].mean(0) for j in range(4)])`,
r:['Seymour et al. (2019), Clinical phenotypes for sepsis, JAMA','https://pubmed.ncbi.nlm.nih.gov/31104070/'],x:'Run k-means on pure random noise. Compare its silhouette score with real clusters. What would convince a reviewer?',
q:['k-means gives you 4 clean-looking groups. What have you shown so far?',['Only that the algorithm split the data into 4 parts','That the disease has 4 subtypes','That 4 is the best number of groups'],'k-means always returns k groups. You still need stability tests, external data and clinical differences.'],
run(c){const col=['#e0205f','#6b3fc4','#c26a00','#0d7f8f'],cs=shuf([[.2,.78],[.34,.55],[.78,.75],[.66,.2]]),D=cs.flatMap(([x,y])=>Array.from({length:13},()=>({x:cl(x+gs()*.055,.03,.97),y:cl(y+gs()*.055,.03,.97),a:-1}))),d2=(p,q)=>(p.x-q.x)**2+(p.y-q.y)**2;
const asg=(D,C)=>D.map(p=>C.reduce((b,q,i)=>d2(p,q)<d2(p,C[b])?i:b,0)),mv=(D,C,a)=>C.map((q,i)=>{const m=D.filter((_,j)=>a[j]===i);return m.length?{x:m.reduce((s,p)=>s+p.x,0)/m.length,y:m.reduce((s,p)=>s+p.y,0)/m.length}:q}),J=(C)=>D.reduce((s,p)=>s+Math.min(...C.map(q=>d2(p,q))),0);
let best=1e9;for(let r=0;r<60;r++){let C=shuf(D).slice(0,4);for(let i=0;i<25;i++)C=mv(D,C,asg(D,C));best=Math.min(best,J(C))}
let C,n,ph,busy=0;const p=plot(c,'Inflammation score','Organ stress score'),st=c.stat('Rounds'),s2=c.stat('Mean distance to centre');
const dr=()=>{p.draw(D.map(q=>(q.a<0?'':`<path d="M${X(q.x)} ${Y(q.y)}L${X(C[q.a].x)} ${Y(C[q.a].y)}" stroke="${col[q.a]}" opacity=".35" stroke-width="1.5"/>`)+dot(X(q.x),Y(q.y),6,q.a<0?'#c9a5b5':col[q.a])).join('')+C.map((q,i)=>`<g data-c="${i}" tabindex="0" role="button" aria-label="Centre ${i+1}, use the arrow keys to move it" transform="translate(${X(q.x)} ${Y(q.y)})" style="cursor:grab"><circle r="24" fill="transparent"/><path d="M0 17C-22-2-15-20 0-20S22-2 0 17Z" fill="${col[i]}" stroke="#fff" stroke-width="3"/><text y="1" text-anchor="middle" style="fill:#fff;font-size:13px">${i+1}</text></g>`).join(''));st(n);s2(Math.round(D.reduce((s,q)=>s+Math.sqrt(Math.min(...C.map(k=>d2(q,k)))),0)/D.length*1000)/1000)};
const nw=()=>{c.stop();busy=0;C=[.38,.46,.54,.62].map(x=>({x,y:.93}));n=0;D.forEach(q=>q.a=-1);dr()};
let dg=-1;p.svg.style.touchAction='none';const mvd=()=>{n=0;D.forEach(q=>q.a=-1);dr()};p.svg.onpointerdown=e=>{const t=e.target.closest('[data-c]');if(t&&!busy){dg=+t.dataset.c;p.svg.setPointerCapture(e.pointerId)}};p.svg.onpointermove=e=>{if(dg>=0){const[x,y]=p.at(e);C[dg]={x,y};mvd()}};p.svg.onpointerup=p.svg.onpointercancel=()=>dg=-1;
p.svg.onkeydown=e=>{const t=e.target.closest('[data-c]'),d={ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,.03],ArrowDown:[0,-.03]}[e.key];if(!t||!d||busy)return;e.preventDefault();const i=+t.dataset.c;C[i]={x:cl(C[i].x+d[0],0,1),y:cl(C[i].y+d[1],0,1)};mvd();p.svg.querySelector(`[data-c="${i}"]`).focus()};
c.btn('Run k-means',()=>{if(busy)return;busy=1;n=0;ph=0;c.every(480,()=>{const a=asg(D,C);if(!ph){D.forEach((q,i)=>q.a=a[i]);n++;ph=1;c.say(`Round ${n}: assign every patient to the nearest centre.`,'think');return dr()}const N=mv(D,C,a),mvx=Math.max(...N.map((q,i)=>d2(q,C[i])));C=N;ph=0;c.say(`Round ${n}: move each centre to the mean of its group.`,'think');dr();if(mvx<1e-8){c.stop();busy=0;const k=J(C)/best;if(k<1.06)c.win(n<=4?2:1,`Settled after ${n} rounds with four clear groups.`,1200);else{snd('bad');c.say('The centres stopped, but this is a poor local optimum: one group is split, or two groups share a centre. Drag the centres and run again.','sad')}}})},1);
c.btn('Reset centres',()=>nw());c.say('These patients share one diagnosis, and nobody has labelled any subtypes. Drag the 4 centres to where you suspect groups.');nw()}}
);
