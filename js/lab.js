/* Magnitude size lab: the shell.
   One station on stage at a time. Left: scale ladder. Centre: stage. Right: lab panel
   (Learn · Tools · Experiment · Notebook). Always-on tools: ruler, measure, "how many of you".

   A station file (js/stations/<id>.js) calls MG.station({...}):
     id     unique id, also the URL hash (#sun)
     obj    id in MG.OBJECTS (js/data.js) for name, size, kid text and "More facts"; optional
     name, icon, pow   shown in the ladder (pow = power of ten of its size in metres)
     unit   metres per drawing unit (default 1). All x,y,lengths below are in units.
     span   how many units fit across the stage at normal zoom
     bg     'space' | 'paper' | 'micro' | 'sky' | a CSS colour     (grid is drawn on top)
     init(st)          optional, fill the station's state object st (kept between visits)
     draw(v)           draw the station. v = {c,W,H,s,ox,oy,t,dt,st,P(x,y)->[px,py],L(len)->px,mpp}
                       (s = px per unit, ox/oy = px of the origin, mpp = metres per px)
     labels            [{at:[x,y], t:'Core', f:'fact', side:'l'|'r'}] or function(v) returning that.
                       Callouts are laid out automatically in a left/right column with leader lines.
     learn             optional extra HTML for the Learn tab
     exp(el, L, st)    build the Experiment tab into el. L = MG.lab helpers (slider, guess, button, note…)
     extra(v)          optional, drawn after labels (e.g. experiment overlays)                    */
(function(){
const MG=window.MG,{clamp,TAU}=MG.util,D=MG.draw;
const $=id=>document.getElementById(id);
const byId={};for(const o of MG.OBJECTS){o.w=o.w||o.size;o.h=o.h||o.size;o.fit=Math.max(o.w,o.h);byId[o.id]=o}
MG.byId=byId;

// ---------------------------------------------------------------- numbers in plain words
const SUP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const sup=n=>String(n).split('').map(ch=>SUP[ch]||ch).join('');
const nice=x=>x>=1000?Math.round(x).toLocaleString('en-US'):String(+x.toPrecision(x>=100?3:2));
function fmt(m){const ly=9.4607e15;m=Math.abs(m);if(!m)return'0';
  if(m>=ly*1e9)return nice(m/ly/1e9)+' billion light-years';if(m>=ly*1e6)return nice(m/ly/1e6)+' million light-years';
  if(m>=ly*0.5)return nice(m/ly)+' light-years';if(m>=1e12)return nice(m/1e12)+' billion km';if(m>=1e9)return nice(m/1e9)+' million km';
  if(m>=1e3)return nice(m/1e3)+' km';if(m>=1)return nice(m)+' m';if(m>=1e-2)return nice(m*100)+' cm';if(m>=1e-3)return nice(m*1e3)+' mm';
  if(m>=1e-6)return nice(m*1e6)+' µm';if(m>=1e-9)return nice(m*1e9)+' nm';if(m>=1e-12)return nice(m*1e12)+' pm';if(m>=1e-15)return nice(m*1e15)+' fm';
  const e=Math.floor(Math.log10(m)),k=+(m/10**e).toPrecision(2);return(k===1?'':k+' × ')+'10'+sup(e)+' m'}
function times(n){if(n<1000)return nice(n);const words=[[1e12,'trillion'],[1e9,'billion'],[1e6,'million'],[1e3,'thousand']];
  const e=Math.round(Math.log10(n));if(e>14)return'a 1 with '+e+' zeros';for(const[v,w]of words)if(n>=v){const k=n/v;return(k<10?+k.toPrecision(2):Math.round(k).toLocaleString('en-US'))+' '+w}}
const niceLen=m=>{const e=10**Math.floor(Math.log10(m));return[5,2,1].map(f=>f*e).find(v=>v<=m)||e};
function familiar(m){let best=MG.FAMILIAR[0],bd=1e9;for(const f of MG.FAMILIAR){const q=Math.abs(Math.log10(m/f[0]));if(q<bd){bd=q;best=f}}
  const r=m/best[0];if(r>2.5)return`about ${nice(Math.round(r))} times ${best[1]}`;if(r<0.4)return`about ${r>.05?'a '+(r>.18?'quarter':'tenth'):'a tiny bit'} of ${best[1]}`;return`about the size of ${best[1]}`}
MG.fmt=fmt;MG.times=times;MG.nice=nice;MG.sup=sup;MG.familiar=familiar;

// ---------------------------------------------------------------- images (photos for the bench and stations)
MG.img={};
for(const id of['deepfield','milkyway','andromeda','sun','earth','moon','mars','jupiter','saturn']){const im=new Image();im.decoding='async';im.onload=()=>{MG.img[id]=im};im.src=`assets/img/${id}.webp`}
const GLOWED={};
MG.glowed=id=>{if(GLOWED[id])return GLOWED[id];const im=MG.img[id];if(!im)return null;const k=document.createElement('canvas');k.width=im.width;k.height=im.height;const x=k.getContext('2d');x.drawImage(im,0,0);
  x.globalCompositeOperation='destination-in';const r=Math.max(k.width,k.height)/2,g=x.createRadialGradient(k.width/2,k.height/2,r*.62,k.width/2,k.height/2,r*.98);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,k.width,k.height);return GLOWED[id]=k};
// Draw any MG.OBJECTS entry at true size pw (px across). Used by the bench and by stations.
function thing(c,o,x,y,pw,ph,t){ph=ph||pw*o.h/o.w;t=t||performance.now()/1000;
  if(MG.planet&&MG.planet.has(o.id)){MG.planet.draw(c,o.id,x,y,pw/2);return}
  if(o.look==='disk'){const im=MG.img[o.img];if(im){c.save();D.circle(c,x,y,pw/2);c.clip();const s=pw*(o.id==='saturn'?1:1.04);c.drawImage(im,x-s/2,y-s/2*im.height/im.width,s,s*im.height/im.width);c.restore()}else D.ball(c,x,y,pw/2,o.col);return}
  if(o.look==='glow'){const g=MG.glowed(o.img);if(g){c.globalCompositeOperation='lighter';c.drawImage(g,x-pw/.9/2,y-pw/.9/2*g.height/g.width,pw/.9,pw/.9*g.height/g.width);c.globalCompositeOperation='source-over'}else D.glow(c,x,y,pw/2,o.col);return}
  const A=MG.art;if(o.look==='span')return A.span(c,x,y,pw,ph,t,o);if(A[o.id])return A[o.id](c,x,y,pw,ph,t,o);D.ball(c,x,y,pw/2,o.col)}
MG.thing=thing;

// ---------------------------------------------------------------- station registry
const ST=[];MG.STATIONS=ST;
MG.station=def=>{def.unit=def.unit||1;def.st={};def.bg=def.bg||'paper';
  const o=def.obj&&byId[def.obj];def.o=o||null;def.name=def.name||(o&&o.name)||def.id;
  if(def.pow==null&&o)def.pow=Math.round(Math.log10(o.size));ST.push(def);return def};

// ---------------------------------------------------------------- notebook (kept in localStorage)
const NB_KEY='magnitude-notebook';
const nb={list:[]};try{nb.list=JSON.parse(localStorage.getItem(NB_KEY)||'[]')||[]}catch(e){nb.list=[]}
function nbSave(){try{localStorage.setItem(NB_KEY,JSON.stringify(nb.list.slice(-200)))}catch(e){}}
function nbAdd(e){nb.list.push(Object.assign({when:Date.now(),station:cur&&cur.id},e));nbSave();renderNotebook()}

// ---------------------------------------------------------------- DOM
const cv=$('cv'),c=cv.getContext('2d'),stage=$('stage');
let W=0,H=0,dpr=1,cur=null,z=0,pan=[0,0],selLabel=null,boxes=[],measure={on:false,a:null,b:null},ruler={on:true,m:0,x:40,y:0},hover=null;
const ZR=1.5;

function resize(){const r=stage.getBoundingClientRect();W=Math.max(50,r.width);H=Math.max(50,r.height);dpr=Math.min(devicePixelRatio||1,2);
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);MG.W=W;MG.H=H;if(!ruler.y)ruler.y=52}
addEventListener('resize',resize);

function view(t,dt){const st=cur;const s=(W<600?W*.72:W)/st.span*10**z;const ox=W/2+pan[0]*s,oy=H/2+pan[1]*s;
  return{c,W,H,s,ox,oy,t,dt,st:st.st,P:(x,y)=>[ox+x*s,oy+y*s],L:l=>l*s,mpp:st.unit/s,unit:st.unit}}

// backgrounds + measuring grid
const STARS=Array.from({length:260},(_,i)=>{const R=MG.util.rng(500+i);return[R(),R(),R()*1.2+.2,R()]});
function background(v){const b=cur.bg;
  if(b==='space'){c.fillStyle='#03040c';c.fillRect(0,0,W,H);for(const[x,y,r,a]of STARS){c.fillStyle=`rgba(220,230,255,${.25+.5*a})`;c.fillRect(x*W,y*H,r,r)}}
  else{const g=c.createLinearGradient(0,0,0,H);const C={paper:['#0d1a33','#081226'],micro:['#0b2a2a','#061717'],sky:['#2c6fb4','#a9d3f2']}[b];
    if(C){g.addColorStop(0,C[0]);g.addColorStop(1,C[1]);c.fillStyle=g}else c.fillStyle=b;c.fillRect(0,0,W,H)}
  // grid: squares of a nice size, labelled in the corner
  const gm=niceLen(W/7*v.mpp),gp=gm/v.mpp;if(gp<14)return;const x0=v.ox%gp,y0=v.oy%gp;
  c.lineWidth=1;c.strokeStyle=b==='sky'?'rgba(255,255,255,.18)':b==='space'?'rgba(140,170,255,.06)':'rgba(150,190,255,.09)';c.beginPath();
  for(let x=x0;x<W;x+=gp){c.moveTo(Math.round(x)+.5,0);c.lineTo(Math.round(x)+.5,H)}for(let y=y0;y<H;y+=gp){c.moveTo(0,Math.round(y)+.5);c.lineTo(W,Math.round(y)+.5)}c.stroke();
  grid.textContent='Grid squares: '+fmt(gm)}
const grid=$('gridnote');

// callouts: left / right columns, leader lines, relaxed so they never overlap
function drawLabels(v){boxes=[];let L=typeof cur.labels==='function'?cur.labels(v):cur.labels;if(!L||!L.length)return;
  const M=W<520?8:16,cols={l:[],r:[]};
  for(const lb of L){const[px,py]=v.P(lb.at[0],lb.at[1]);if(px<-20||px>W+20||py<-20||py>H+20)continue;
    if(lb.show&&!lb.show(v))continue;const side=lb.side||(px<W/2?'l':'r');cols[side].push({lb,px,py,y:py})}
  c.font=`700 ${W<520?11:13}px Nunito,system-ui,sans-serif`;
  for(const side of['l','r']){const col=cols[side].sort((a,b)=>a.y-b.y),gap=W<520?24:28;
    for(let i=0;i<col.length;i++)col[i].y=clamp(Math.max(col[i].y,i?col[i-1].y+gap:24),24,H-24);
    for(let i=col.length-1;i>=0;i--)if(i<col.length-1&&col[i].y>col[i+1].y-gap)col[i].y=col[i+1].y-gap;
    for(const k of col){const t=k.lb.t,tw=c.measureText(t).width+20,sel=selLabel===k.lb,hov=hover===k.lb;
      const bx=side==='l'?M:W-M-tw,by=k.y-12,ex=side==='l'?bx+tw:bx;
      c.strokeStyle=sel?'#ffd27a':'rgba(255,255,255,.65)';c.lineWidth=sel?2:1.2;c.beginPath();c.moveTo(ex,k.y);
      const elbow=side==='l'?Math.min(k.px-14,ex+22):Math.max(k.px+14,ex-22);c.lineTo(elbow,k.y);c.lineTo(k.px,k.py);c.stroke();
      c.strokeStyle=sel?'#ffd27a':'#fff';c.lineWidth=1.5;D.circle(c,k.px,k.py,3);c.stroke();
      c.fillStyle=sel?'rgba(70,52,10,.95)':hov?'rgba(30,45,90,.95)':'rgba(10,16,40,.86)';rr(bx,by,tw,24,12);c.fill();
      c.strokeStyle=sel?'#ffd27a':'rgba(127,224,255,.55)';c.lineWidth=1;c.stroke();
      c.fillStyle=sel?'#ffe7a8':'#eef3ff';c.textAlign='left';c.textBaseline='middle';c.fillText(t,bx+10,k.y+.5);
      boxes.push({x:bx,y:by,w:tw,h:24,lb:k.lb})}}}
function rr(x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}

function drawMeasure(v){if(!measure.a)return;const P=a=>v.P(a[0],a[1]);const[ax,ay]=P(measure.a);
  c.fillStyle='#ffd27a';D.circle(c,ax,ay,5);c.fill();if(!measure.b)return;const[bx,by]=P(measure.b);
  c.strokeStyle='#ffd27a';c.lineWidth=2;c.setLineDash([7,5]);c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();c.setLineDash([]);D.circle(c,bx,by,5);c.fill();
  const d=Math.hypot(measure.b[0]-measure.a[0],measure.b[1]-measure.a[1])*cur.unit;const t=fmt(d);c.font='800 14px Nunito,system-ui,sans-serif';
  const tw=c.measureText(t).width+18,mx=(ax+bx)/2,my=(ay+by)/2-20;c.fillStyle='rgba(40,30,5,.92)';rr(mx-tw/2,my-13,tw,26,13);c.fill();c.fillStyle='#ffd27a';c.textAlign='center';c.textBaseline='middle';c.fillText(t,mx,my)}

// ---------------------------------------------------------------- frame loop
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;requestAnimationFrame(frame);if(!cur||document.hidden)return;
  const t=now/1000;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);MG.planet&&MG.planet.tick();
  const v=view(t,dt);background(v);c.save();try{cur.draw(v)}catch(e){console.error(e)}c.restore();
  c.save();drawLabels(v);c.restore();if(cur.extra){c.save();cur.extra(v);c.restore()}c.save();drawMeasure(v);c.restore();hud(v)}

function hud(v){const wm=W*v.mpp,n=wm/1.7;$('vw').textContent='View is '+fmt(wm)+' wide';
  $('you').textContent=n>=1.5?`That's about ${times(n)} of you lying head to toe`:`You are ${times(1/n*1)} times taller than this whole view`;
  // ruler
  const rl=$('ruler');rl.hidden=!ruler.on;if(ruler.on){let px=ruler.m/v.mpp;if(!ruler.m||px<70||px>W*.75){ruler.m=niceLen(W*.3*v.mpp);px=ruler.m/v.mpp}
    ruler.x=clamp(ruler.x,4,Math.max(4,W-px-4));ruler.y=clamp(ruler.y,4,H-50);rl.style.width=px+'px';rl.style.transform=`translate(${ruler.x}px,${ruler.y}px)`;
    $('rulertxt').textContent=fmt(ruler.m)}
  $('zoom').value=z;$('zlabel').textContent=z===0?'normal size':z>0?'×'+nice(10**z)+' closer':'×'+nice(10**-z)+' further';}

// ---------------------------------------------------------------- stage input: pan, zoom, labels, measure
const ptr=new Map();let drag=null,pinch=null,moved=0;
function local(e){const r=stage.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
function hitLabel(x,y){for(const b of boxes)if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b.lb;return null}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,local(e));moved=0;
  if(ptr.size===1)drag={p:local(e),pan:[...pan]};else if(ptr.size===2){const[a,b]=[...ptr.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z};drag=null}});
cv.addEventListener('pointermove',e=>{const p=local(e);if(!ptr.has(e.pointerId)){const h=hitLabel(...p);hover=h;cv.style.cursor=h?'pointer':measure.on?'crosshair':'grab';return}
  ptr.set(e.pointerId,p);if(pinch&&ptr.size===2){const[a,b]=[...ptr.values()];setZ(pinch.z+Math.log10(Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d));moved=99;return}
  if(drag){const dx=p[0]-drag.p[0],dy=p[1]-drag.p[1];moved=Math.max(moved,Math.hypot(dx,dy));if(moved>4){const s=(W<600?W*.72:W)/cur.span*10**z;pan=[drag.pan[0]+dx/s,drag.pan[1]+dy/s];clampPan()}}});
function up(e){if(!ptr.has(e.pointerId))return;const p=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(ptr.size<2)pinch=null;
  if(drag&&moved<=4&&ptr.size===0)tap(...p);if(ptr.size===0)drag=null}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();setZ(z-e.deltaY*(e.deltaMode?0.05:0.0015))},{passive:false});
cv.addEventListener('dblclick',()=>{z=0;pan=[0,0]});
function clampPan(){const m=cur.span*.6;pan=[clamp(pan[0],-m,m),clamp(pan[1],-m,m)]}
function setZ(v){z=clamp(v,-ZR,ZR);clampPan()}
function toUnits(x,y){const v=view(0,0);return[(x-v.ox)/v.s,(y-v.oy)/v.s]}
function tap(x,y){const lb=hitLabel(x,y);if(lb){selectLabel(lb===selLabel?null:lb);return}
  if(measure.on){const p=toUnits(x,y);if(!measure.a||measure.b){measure.a=p;measure.b=null}else measure.b=p;return}
  if(cur.tap&&cur.tap(toUnits(x,y),cur.st))return;selectLabel(null)}
function selectLabel(lb){selLabel=lb;const box=$('labelfact');if(!lb){box.hidden=true;return}
  box.hidden=false;box.innerHTML=`<b>${lb.t}</b> ${lb.f||''}`;if(innerWidth<800)showTab('learn')}

// zoom slider
const zs=$('zoom');zs.min=-ZR;zs.max=ZR;zs.step=.01;zs.oninput=()=>setZ(+zs.value);
$('zin').onclick=()=>setZ(z+.5);$('zout').onclick=()=>setZ(z-.5);

// ruler drag + resize (snaps to a friendly length on release)
(()=>{const rl=$('ruler'),hd=$('rulerend');let d=null;
  rl.addEventListener('pointerdown',e=>{e.stopPropagation();rl.setPointerCapture(e.pointerId);d={mode:e.target===hd?'size':'move',x:e.clientX,y:e.clientY,rx:ruler.x,ry:ruler.y,w:rl.offsetWidth,m:ruler.m}});
  rl.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(d.mode==='move'){ruler.x=d.rx+dx;ruler.y=d.ry+dy}else{const w=clamp(d.w+dx,40,W-ruler.x-4);ruler.m=d.m*w/d.w}});
  rl.addEventListener('pointerup',()=>{if(d&&d.mode==='size'){const v=view(0,0);ruler.m=niceLen(ruler.m);if(ruler.m/v.mpp<70)ruler.m*=2}d=null})})();

// ---------------------------------------------------------------- lab panel
const tabs=['learn','tools','exp','notebook'];
function showTab(k){for(const t of tabs){$('tab-'+t).setAttribute('aria-selected',t===k);$('p-'+t).hidden=t!==k}}
for(const t of tabs)$('tab-'+t).onclick=()=>showTab(t);
$('morebtn').onclick=()=>{const f=$('fact');f.hidden=!f.hidden;$('morebtn').setAttribute('aria-expanded',!f.hidden);$('morebtn').textContent=f.hidden?'More facts':'Fewer facts'};
$('t-ruler').onchange=e=>{ruler.on=e.target.checked};
$('t-measure').onchange=e=>{measure.on=e.target.checked;measure.a=measure.b=null;cv.style.cursor=measure.on?'crosshair':'grab'};
$('nbclear').onclick=()=>{if(confirm('Clear every guess in your notebook?')){nb.list=[];nbSave();renderNotebook()}};

function renderNotebook(){const el=$('nblist');if(!nb.list.length){el.innerHTML='<p class="dim">Nothing yet. Make a guess in any Experiment tab and it lands here.</p>';return}
  el.innerHTML=nb.list.slice().reverse().map(e=>{const s=ST.find(x=>x.id===e.station);const g=e.score==null?'':e.score>=.9?'🎯':e.score>=.5?'👍':'🤔';
    return`<li><span class="nbst">${s?s.icon+' '+s.name:''}</span><b>${e.q}</b><br>You guessed <b>${e.guess}</b>. Answer: <b>${e.answer}</b> ${g}</li>`}).join('');
  $('nbcount').textContent=nb.list.length?`(${nb.list.length})`:''}

// helpers handed to station experiments
const L={fmt,times,nice,familiar,niceLen,
  note(el,html){const p=document.createElement('p');p.className='xnote';p.innerHTML=html;el.appendChild(p);return p},
  h(el,txt){const h=document.createElement('h3');h.textContent=txt;el.appendChild(h);return h},
  button(el,txt,fn){const b=document.createElement('button');b.className='xbtn';b.textContent=txt;b.onclick=fn;el.appendChild(b);return b},
  // slider({label,min,max,step,value,fmt(v)->text,oninput(v)})
  slider(el,o){const w=document.createElement('label');w.className='xs';const s=document.createElement('input');s.type='range';s.min=o.min;s.max=o.max;s.step=o.step||'any';s.value=o.value;
    const out=document.createElement('output');const top=document.createElement('span');top.className='xsl';top.innerHTML=`<span>${o.label}</span>`;top.appendChild(out);
    const upd=quiet=>{const v=+s.value;out.textContent=o.fmt?o.fmt(v):v;if(quiet!==true&&o.oninput)o.oninput(v)};s.oninput=upd;w.appendChild(top);w.appendChild(s);el.appendChild(w);upd(true);
    return{el:s,set(v){s.value=v;upd()},get value(){return+s.value}}},
  // guess first, then test: guess({q, min,max,step, value, log, fmt(v), answer, answerText, unitWord, onReveal(), explain})
  guess(el,o){const box=document.createElement('div');box.className='guess';el.appendChild(box);
    const q=document.createElement('p');q.className='gq';q.innerHTML='🤔 '+o.q;box.appendChild(q);
    const map=v=>o.log?10**v:v,un=v=>o.log?Math.log10(v):v;let done=false;
    const sl=L.slider(box,{label:'My guess',min:un(o.min),max:un(o.max),step:o.step||(o.log?.01:1),value:un(o.value!=null?o.value:o.min),fmt:v=>o.fmt?o.fmt(map(v)):nice(map(v))});
    const res=document.createElement('p');res.className='gres';res.hidden=true;
    const b=L.button(box,'Test it!',()=>{const g=map(sl.value),a=o.answer;const r=Math.abs(Math.log10(Math.max(g,1e-300)/a));const score=clamp(1-r/(o.log?1.5:.6),0,1);
      const word=r<.05?'Spot on!':r<.2?'Really close!':r<.45?'Not bad!':g<a?'Bigger than you thought!':'Smaller than you thought!';
      const at=o.answerText||(o.fmt?o.fmt(a):nice(a));res.hidden=false;res.innerHTML=`<b>${word}</b> The answer is <b>${at}</b>. ${o.explain||''}`;
      if(!done){nbAdd({q:o.q.replace(/<[^>]+>/g,''),guess:o.fmt?o.fmt(g):nice(g),answer:at,score});done=true}b.textContent='Test again';o.onReveal&&o.onReveal(g,a)});
    box.appendChild(res);return{box,slider:sl}},
  toggle(el,txt,on,fn){const w=document.createElement('label');w.className='xt';const i=document.createElement('input');i.type='checkbox';i.checked=on;i.onchange=()=>fn(i.checked);w.appendChild(i);w.append(' '+txt);el.appendChild(w);fn(on);return i},
  select(el,label,opts,val,fn){const w=document.createElement('label');w.className='xsel';w.innerHTML=`<span>${label}</span>`;const s=document.createElement('select');
    s.innerHTML=opts.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');s.value=val;s.onchange=()=>fn(s.value);w.appendChild(s);el.appendChild(w);fn(val);return s},
  record:e=>nbAdd(e),
  stageSize:()=>[W,H]};
MG.lab=L;

// ---------------------------------------------------------------- switching stations (clean cut, no bleed)
function go(id,push){const s=ST.find(x=>x.id===id)||ST.find(x=>x.id==='earth')||ST[0];if(s===cur)return;
  stage.classList.add('cut');setTimeout(()=>stage.classList.remove('cut'),180);
  cur=s;z=0;pan=[0,0];MG.lightDir=null;selLabel=null;measure.a=measure.b=null;ruler.m=0;
  if(!s.inited){s.inited=true;s.init&&s.init(s.st)}
  for(const b of document.querySelectorAll('#ladder button'))b.setAttribute('aria-current',b.dataset.id===s.id?'true':'false');
  const cb=document.querySelector(`#ladder button[data-id="${s.id}"]`);cb&&cb.scrollIntoView({block:'nearest',inline:'nearest'});
  const o=s.o;$('sname').textContent=s.icon+' '+s.name;$('nm').textContent=s.name;
  $('sz').textContent=o?`${fmt(o.size)} ${o.note||''} · 10${sup(Math.round(Math.log10(o.size)))} m`:(s.sizeText||'');
  $('kid').innerHTML=(s.kid||(o&&o.kid)||'');$('fact').textContent=(s.fact||(o&&o.fact)||'');$('fact').hidden=true;$('morebtn').hidden=!$('fact').textContent;
  $('morebtn').textContent='More facts';$('learnx').innerHTML=s.learn||'';$('labelfact').hidden=true;
  $('labelhint').hidden=!(s.labels);
  const ex=$('p-exp');ex.innerHTML='';if(s.exp){try{s.exp(ex,L,s.st)}catch(e){console.error(e);ex.textContent='This experiment could not start.'}}else ex.innerHTML='<p class="dim">No experiment here yet.</p>';
  $('tab-exp').hidden=!s.exp;if(!s.exp&&!$('p-exp').hidden)showTab('learn');
  const i=ST.indexOf(s);$('prev').disabled=i===0;$('next').disabled=i===ST.length-1;
  $('prev').textContent=i>0?'▲ '+ST[i-1].name:'▲';$('next').textContent=i<ST.length-1?'▼ '+ST[i+1].name:'▼';
  if(push!==false)history.replaceState(null,'','#'+s.id);document.title=s.name+' · Magnitude size lab'}
MG.go=go;
$('prev').onclick=()=>go(ST[ST.indexOf(cur)-1].id);$('next').onclick=()=>go(ST[ST.indexOf(cur)+1].id);
addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea'))return;const i=ST.indexOf(cur);
  if(e.key==='PageDown'||e.key==='j')go(ST[Math.min(ST.length-1,i+1)].id);else if(e.key==='PageUp'||e.key==='k')go(ST[Math.max(0,i-1)].id);
  else if(e.key==='+'||e.key==='=')setZ(z+.25);else if(e.key==='-')setZ(z-.25);else if(e.key==='0'){z=0;pan=[0,0]}});
addEventListener('hashchange',()=>go(location.hash.slice(1),false));

// credits
$('creditsbtn').onclick=()=>$('credits').showModal();$('credclose').onclick=()=>$('credits').close();
$('credlist').innerHTML=MG.CREDITS.map(cr=>`<li><a href="${cr.source_url}" target="_blank" rel="noopener">${cr.title}</a> — ${cr.credit} (${cr.license})</li>`).join('');

// ---------------------------------------------------------------- start
document.addEventListener('DOMContentLoaded',()=>{
  // ladder: biggest at the top. Stations with order:'end' (the bench) go last.
  ST.sort((a,b)=>(a.order==='end')-(b.order==='end')||b.pow-a.pow);
  $('ladder').innerHTML=ST.map(s=>`<button data-id="${s.id}"><span class="li">${s.icon||'•'}</span><span class="ln">${s.name}</span><span class="lp">${s.order==='end'?'any':'10'+sup(s.pow)+' m'}</span></button>`).join('');
  for(const b of document.querySelectorAll('#ladder button'))b.onclick=()=>go(b.dataset.id);
  resize();new ResizeObserver(resize).observe(stage);renderNotebook();go(location.hash.slice(1)||'earth');requestAnimationFrame(frame)});
})();
