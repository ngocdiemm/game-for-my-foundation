const $=s=>document.querySelector(s),R=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),rf=(a,b)=>a+R()*(b-a);
const nf=(v,d=1)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−'),pc=v=>Math.round(v*100)+'%';
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const gs=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.2832*R());
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const mix=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t))+')';

/* ---------- drawing helpers ---------- */
const may=(m='happy')=>{const eye={happy:'<path d="M66 100q8-10 16 0M118 100q8-10 16 0" fill="none" stroke="#47102f" stroke-width="5" stroke-linecap="round"/>',think:'<circle cx="76" cy="97" r="6.5" fill="#47102f"/><circle cx="126" cy="97" r="6.5" fill="#47102f"/><circle cx="78" cy="94" r="2.2" fill="#fff"/><circle cx="128" cy="94" r="2.2" fill="#fff"/>',sad:'<path d="M66 95q8 9 16 0M118 95q8 9 16 0" fill="none" stroke="#47102f" stroke-width="5" stroke-linecap="round"/>'}[m];
const mo={happy:'<path d="M90 109q10 14 20 0Z" fill="#cf1657"/>',think:'<path d="M95 114h11" stroke="#47102f" stroke-width="4" stroke-linecap="round"/>',sad:'<path d="M92 118q8-9 16 0" fill="none" stroke="#47102f" stroke-width="4" stroke-linecap="round"/>'}[m];
return `<svg viewBox="0 0 200 200" role="img" aria-label="Mochi"><ellipse cx="100" cy="191" rx="56" ry="7" fill="#a3134a" opacity=".22"/>
<path d="M58 188v-38q0-20 20-20h44q20 0 20 20v38Z" fill="#fff"/><path d="M122 130q20 0 20 20v38h-16v-58Z" fill="#ead7f5"/><path d="M84 130h32l-10 58H94Z" fill="#ff8db1"/><path d="M84 130 94 188l-20-30ZM116 130l-10 58 20-30Z" fill="#f6e6fa"/>
<path d="M76 132c-4 30 14 32 14 40M124 132c2 16-2 22-6 28" fill="none" stroke="#7447cc" stroke-width="4" stroke-linecap="round"/><circle cx="90" cy="175" r="6" fill="#7447cc" stroke="#fff" stroke-width="2"/>
<path d="M126 164h12v9h-12Z" fill="#cf1657"/>
<path d="M100 52c42 0 60 22 60 48s-24 40-60 40-60-14-60-40 18-48 60-48Z" fill="#fff"/><path d="M156 82c10 34-20 48-56 48-26 0-46-6-56-18 6 20 28 28 56 28 36 0 60-14 60-40 0-6-1-12-4-18Z" fill="#ead7f5"/>
<path d="M62 48v20q38 15 76 0V48Z" fill="#8f0b39"/><path d="M100 14 172 42 100 70 28 42Z" fill="#cf1657"/><path d="M100 14 172 42 100 70Z" fill="#b50f49"/><path d="M100 42 160 48v24" fill="none" stroke="#ffd45e" stroke-width="4" stroke-linejoin="round"/><path d="M154 70h12l3 18h-18Z" fill="#ffd45e"/>
<ellipse cx="58" cy="111" rx="9" ry="6" fill="#ffb0c8"/><ellipse cx="142" cy="111" rx="9" ry="6" fill="#ffb0c8"/>${eye}${mo}</svg>`};
const heart=(x,y,r,f,s='#fff',w=1.5)=>`<path d="M0 .9C-1.7-.3-.95-1.15-.45-.95-.15-.9 0-.55 0-.55s.15-.35.45-.4C.95-1.15 1.7-.3 0 .9Z" transform="translate(${x} ${y}) scale(${r*1.1})" fill="${f}" stroke="${s}" stroke-width="${w/r}"/>`;
const dot=(x,y,r,f,s='#fff',w=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const CA='#e0205f',CB='#6b3fc4';
const mk=(c,x,y,r=7,s,w)=>c?heart(x,y,r+1,CA,s,w):dot(x,y,r-1,CB,s,w);
const star=on=>`<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.2 6.9 7.5.9-5.5 5.1 1.4 7.4L12 18.1l-6.6 3.7 1.4-7.4L1.3 9.3l7.5-.9Z" fill="${on?'#ffe14d':'#ffffff8c'}" stroke="#8f0b39" stroke-width="1.6"/></svg>`;
/* ---------- sound and saved progress ---------- */
const KEY='tiem-banh-may-1';let P={s:{},snd:1,k:{},l:{}};
const OLD={luat:'triage','tim-duong':'dijkstra','duong-thang':'regression','xuong-doc':'descent','hang-xom':'knn','gom-nhom':'k-means','no-ron':'neuron','mang-sau':'network','bo-loc':'cnn','chu-y':'attention'}; // ids used by the first version of the game
const load=d=>{try{Object.assign(P,d?.P||JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}P.k=P.k||{};P.l=P.l||{};for(const o in OLD)if(P.s[o]){P.s[OLD[o]]=Math.max(P.s[OLD[o]]||0,P.s[o]);delete P.s[o]}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
let ac;const snd=k=>{if(!P.snd)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();({tap:[[660,0]],good:[[659,0],[880,.09]],bad:[[260,0],[220,.12]],win:[[523,0],[659,.1],[784,.2],[1047,.32]]})[k].forEach(([f,t])=>{const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.09,n);g.gain.exponentialRampToValueAtTime(.001,n+.22);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+.24)})}catch(e){}};

/* ---------- plot frame ---------- */
const X=v=>40+350*v,Y=v=>320-308*v; // v in 0..1
const plot=(c,xl,yl,bg)=>{const w=el('div','plot',(bg?'<canvas width="70" height="62"></canvas>':'')+`<svg viewBox="0 0 400 360"><rect x="40" y="12" width="350" height="308" rx="10" fill="${bg?'none':'#fff'}" stroke="#f3b3c8" stroke-width="2"/><text x="215" y="346" text-anchor="middle">${xl}</text><text transform="translate(24 166) rotate(-90)" text-anchor="middle">${yl}</text><g></g></svg>`);c.stage.append(w);const svg=w.querySelector('svg'),g=w.querySelector('g'),cv=w.querySelector('canvas');
return{svg,draw:h=>g.innerHTML=h,at:e=>{const r=svg.getBoundingClientRect();return[cl(((e.clientX-r.left)/r.width*400-40)/350,0,1),cl((320-(e.clientY-r.top)/r.height*360)/308,0,1)]},
fill:f=>{const x=cv.getContext('2d'),W=70,H=62,d=x.createImageData(W,H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=f((i+.5)/W,1-(j+.5)/H),k=(j*W+i)*4;[[217,198,255],[255,176,201]].forEach((a,t)=>a.forEach((v,q)=>d.data[k+q]+=v*(t?p:1-p)));d.data[k+3]=255}x.putImageData(d,0,0)}}};

const L=[]; // every levels-*.js file pushes its levels here, in cake order
const sgm=t=>1/(1+Math.exp(-t));
