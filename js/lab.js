/* Magnitude: the lab.
   One station on stage at a time. Left: scale ladder. Centre: stage, with the readouts and zoom in a
   dock under it (nothing covers the picture). Right: panel (Guess · Look · Measure · Notes).
   Stars, measuring jobs and the other views (journey map, size test) live in js/quest.js, which this
   file calls through MG.hooks: station(s), label(id,t), seen(id,t), guess(id), measured(s,d,a,b,v), tick(s).

   A station file (js/stations/<id>.js) calls MG.station({...}):
     id     unique id, also the URL hash (#sun)
     obj    id in MG.OBJECTS (js/data.js) for name, size, kid text and "More facts"; optional
     name, icon, pow   shown in the ladder (pow = power of ten of its size in metres)
     short  short name for the phone ladder (default: the object's short name, then name)
     unit   metres per drawing unit (default 1). All x,y,lengths below are in units.
     span   how many units fit across the stage at normal zoom
     bg     'space' | 'paper' | 'micro' | 'sea' | 'none' (the station paints its own in back(v))   (grid is drawn on top)
     prep(st)  optional, put the station back in the state its measuring job needs
     scaleFree  true when the picture is a diagram, not a true-size view: ruler, grid, measure
                and "how many of you" are switched off
     init(st)          optional, fill the station's state object st (kept between visits)
     draw(v)           draw the station. v = {c,W,H,s,ox,oy,t,dt,st,P(x,y)->[px,py],L(len)->px,mpp}
                       (s = px per unit, ox/oy = px of the origin, mpp = metres per px)
     caption(v)        optional short text shown at the top of the stage (use \n for two lines)
     labels            [{at:[x,y], t:'Core', f:'fact', side:'l'|'r'}] or function(v) returning that.
                       Callouts are laid out automatically in a left/right column with leader lines.
     learn             optional extra HTML for the Learn tab
     exp(el, L, st)    build the Experiment tab into el. L = MG.lab helpers (slider, guess, button, note…)
     extra(v)          optional, drawn after labels (e.g. experiment overlays)                    */
(function(){
const MG=window.MG,{clamp}=MG.util,D=MG.draw;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[ch]);
const byId={};for(const o of MG.OBJECTS){o.w=o.w||o.size;o.h=o.h||o.size;o.fit=Math.max(o.w,o.h);byId[o.id]=o}
MG.byId=byId;

// ---------------------------------------------------------------- numbers in plain words
const SUP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const sup=n=>String(n).split('').map(ch=>SUP[ch]||ch).join('');
const nice=x=>x>=1000?Math.round(x).toLocaleString('en-US'):String(+x.toPrecision(x>=100?3:2));
const LY=9.4607e15;
// display units, biggest first: [smallest length shown in this unit, metres per unit, name]
const UNITS=[[LY*1e9,LY*1e9,' billion light-years'],[LY*1e6,LY*1e6,' million light-years'],[LY*.5,LY,' light-years'],[1e12,1e12,' billion km'],
  [1e9,1e9,' million km'],[1e3,1e3,' km'],[1,1,' m'],[1e-2,1e-2,' cm'],[1e-3,1e-3,' mm'],[1e-6,1e-6,' µm'],[1e-9,1e-9,' nm'],[1e-12,1e-12,' pm'],[1e-16,1e-15,' fm']];
const unitOf=m=>UNITS.find(u=>m>=u[0]);
function fmt(m){m=Math.abs(m);if(!m)return'0';const u=unitOf(m);if(u)return nice(m/u[1])+u[2];
  const e=Math.floor(Math.log10(m)),k=+(m/10**e).toPrecision(2);return(k===1?'':k+' × ')+'10'+sup(e)+' m'}
// the same, but rounded like a person would say it: "140,000 light-years", not "137,411"
function rough(m){m=Math.abs(m);const u=m&&unitOf(m);return u?nice(+(m/u[1]).toPrecision(2))+u[2]:fmt(m)}
function times(n){if(n<1000)return nice(n);const e=Math.round(Math.log10(n));if(e>14)return'10'+sup(e);
  for(const[v,w]of[[1e12,'trillion'],[1e9,'billion'],[1e6,'million'],[1e3,'thousand']])if(n>=v){const k=n/v;return(k<10?+k.toPrecision(2):Math.round(k).toLocaleString('en-US'))+' '+w}}
const zeros=n=>{const e=Math.round(Math.log10(n));return e>14?` (a 1 with ${e} zeros!)`:''};
// a friendly length no longer than m: 1, 2 or 5 of the unit it will be shown in (so rulers read "10 km", not "11 km")
const r125=v=>{const e=10**Math.floor(Math.log10(v));return[5,2,1].map(f=>f*e).find(x=>x<=v*(1+1e-9))||e};
const niceLen=m=>{const u=unitOf(m);return u?r125(m/u[1])*u[1]:r125(m)};
function familiar(m){let best=MG.FAMILIAR[0],bd=1e9;for(const f of MG.FAMILIAR){const q=Math.abs(Math.log10(m/f[0]));if(q<bd){bd=q;best=f}}
  const r=m/best[0];if(r>2.5)return`about ${nice(Math.round(r))} times ${best[1]}`;if(r<0.4)return`about ${r>.05?'a '+(r>.18?'quarter':'tenth'):'a tiny bit'} of ${best[1]}`;return`about the size of ${best[1]}`}
MG.fmt=fmt;MG.rough=rough;MG.times=times;MG.nice=nice;MG.sup=sup;MG.familiar=familiar;

// ---------------------------------------------------------------- photos (loaded only when first asked for: most are only used on the bench)
const PHOTO={};
MG.photo=id=>{let p=PHOTO[id];if(!p){const im=new Image();im.decoding='async';p=PHOTO[id]={im,ok:false};im.onload=()=>{p.ok=true};im.src=`assets/img/${id}.webp`}return p.ok?p.im:null};
const GLOWED={};
MG.glowed=id=>{if(GLOWED[id])return GLOWED[id];const im=MG.photo(id);if(!im)return null;const k=document.createElement('canvas');k.width=im.width;k.height=im.height;const x=k.getContext('2d');x.drawImage(im,0,0);
  x.globalCompositeOperation='destination-in';const r=Math.max(k.width,k.height)/2,g=x.createRadialGradient(k.width/2,k.height/2,r*.62,k.width/2,k.height/2,r*.98);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,k.width,k.height);return GLOWED[id]=k};
// Draw any MG.OBJECTS entry at true size pw (px across). Used by the bench and by stations.
function thing(c,o,x,y,pw,ph,t){ph=ph||pw*o.h/o.w;t=t||performance.now()/1000;const P=MG.planet;
  if(P&&P.can(o.id)){if(P.has(o.id))P.draw(c,o.id,x,y,pw/2);else D.ball(c,x,y,pw/2,o.col);return}
  if(o.look==='disk'){const im=MG.photo(o.img);if(im){c.save();D.circle(c,x,y,pw/2);c.clip();const s=pw*1.04;c.drawImage(im,x-s/2,y-s/2*im.height/im.width,s,s*im.height/im.width);c.restore()}else D.ball(c,x,y,pw/2,o.col);return}
  if(o.look==='glow'){const g=MG.glowed(o.img);if(g){c.globalCompositeOperation='lighter';c.drawImage(g,x-pw/.9/2,y-pw/.9/2*g.height/g.width,pw/.9,pw/.9*g.height/g.width);c.globalCompositeOperation='source-over'}else D.glow(c,x,y,pw/2,o.col);return}
  const A=MG.art;if(A[o.id])return A[o.id](c,x,y,pw,ph,t,o);D.ball(c,x,y,pw/2,o.col)}
MG.thing=thing;

// ---------------------------------------------------------------- station registry
const ST=[];MG.STATIONS=ST;
MG.station=def=>{def.unit=def.unit||1;def.st={};def.bg=def.bg||'paper';
  const o=def.obj&&byId[def.obj];def.o=o||null;def.name=def.name||(o&&o.name)||def.id;def.short=def.short||(o&&o.short)||def.name;
  if(def.pow==null&&o)def.pow=Math.round(Math.log10(o.size));ST.push(def);return def};

// ---------------------------------------------------------------- notebook (kept in localStorage)
const NB_KEY='magnitude-notebook';
const nb={list:[]};try{const l=JSON.parse(localStorage.getItem(NB_KEY)||'[]');nb.list=Array.isArray(l)?l:[]}catch(e){nb.list=[]}
function nbSave(){try{localStorage.setItem(NB_KEY,JSON.stringify(nb.list.slice(-200)))}catch(e){}}
MG.notes=()=>nb.list;MG.clearNotes=()=>{nb.list=[];nbSave();renderNotebook()};
function nbAdd(e){nb.list.push(Object.assign({when:Date.now(),station:cur&&cur.id},e));nbSave();renderNotebook()}

// ---------------------------------------------------------------- DOM
const cv=$('cv'),c=cv.getContext('2d'),stage=$('stage');
let W=0,H=0,dpr=1,cur=null,z=0,pan=[0,0],selLabel=null,boxes=[],measure={on:false,a:null,b:null,hint:null},ruler={on:true,m:0,x:16,y:null},grid=true,hover=null;
const same=(a,b)=>!!a&&!!b&&a.t===b.t;      // stations hand over fresh label objects every frame, so compare by name
const ZR=1.5;

function resize(){const r=stage.getBoundingClientRect();if(r.width<10)return;W=Math.max(50,r.width);H=Math.max(50,r.height);dpr=Math.min(devicePixelRatio||1,2);
  const cw=Math.round(W*dpr),ch=Math.round(H*dpr);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
  MG.W=W;MG.H=H;if(ruler.y==null||!ruler.moved)ruler.y=H-56}
addEventListener('resize',resize);

const scale=()=>Math.min(W<600?W*.72:W,H*1.24)/cur.span*10**z;   // px per unit (on a phone the subject is drawn smaller to leave room for callouts)
function view(t,dt){const st=cur,s=scale(),ox=W/2+pan[0]*s,oy=H/2+pan[1]*s;
  return{c,W,H,s,ox,oy,t,dt,st:st.st,P:(x,y)=>[ox+x*s,oy+y*s],L:l=>l*s,mpp:st.unit/s,unit:st.unit}}

// backgrounds: painted once per size and zone, then just copied. The grid goes on top.
const BGC={k:'',cv:document.createElement('canvas')};
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
function paintBack(kind,h){const k=BGC.cv;k.width=Math.round(W*dpr);k.height=Math.round(H*dpr);const x=k.getContext('2d'),R=MG.util.rng(500);x.scale(dpr,dpr);const M=Math.max(W,H);
  const blob=(px,py,r,col,a)=>{const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));x.fillStyle=g;x.fillRect(0,0,W,H)};
  if(kind==='space'){x.fillStyle='#06050d';x.fillRect(0,0,W,H);blob(W*.12,H*.2,M*.55,h,.13);blob(W*.95,H*.85,M*.6,h,.1);blob(W*.8,H*.1,M*.4,'#3d62d8',.1);
    for(let i=0;i<520;i++){const b=R(),r=.35+b*b*b*1.35;x.fillStyle=`rgba(${b>.7?'255,232,210':'220,228,255'},${(.18+.7*b*R()).toFixed(2)})`;x.beginPath();x.arc(R()*W,R()*H,r,0,7);x.fill()}}
  else if(kind==='sea'){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2f97b8');g.addColorStop(.3,'#13648c');g.addColorStop(.7,'#0a3658');g.addColorStop(1,'#051a30');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const px=W*(R()*1.2-.05),w=W*(.02+R()*.06),l=H*(.5+R()*.45),sg=x.createLinearGradient(0,0,0,l);sg.addColorStop(0,'rgba(190,240,255,.09)');sg.addColorStop(1,'rgba(190,240,255,0)');x.fillStyle=sg;x.beginPath();x.moveTo(px,0);x.lineTo(px+w,0);x.lineTo(px+w*2.6-W*.14,l);x.lineTo(px-W*.2,l);x.fill()}
    x.globalCompositeOperation='source-over';for(let i=0;i<150;i++){x.fillStyle=`rgba(220,245,255,${(.05+R()*.2).toFixed(2)})`;x.beginPath();x.arc(R()*W,R()*H,.5+R()*1.3,0,7);x.fill()}}
  else{x.fillStyle='#0b0a14';x.fillRect(0,0,W,H);blob(W*.5,H*.46,M*.72,h,kind==='micro'?.26:.17);
    if(kind==='micro')for(let i=0;i<26;i++){const r=M*(.012+R()*.05),px=R()*W,py=R()*H;x.fillStyle=rgba(h,.03+R()*.04);x.beginPath();x.arc(px,py,r,0,7);x.fill();x.strokeStyle=rgba(h,.06);x.lineWidth=1;x.stroke()}}
  const v=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.hypot(W,H)*.56);v.addColorStop(0,'rgba(4,3,10,0)');v.addColorStop(1,'rgba(4,3,10,.6)');x.fillStyle=v;x.fillRect(0,0,W,H)}
function background(v){const b=cur.bg;
  if(b!=='none'){const k=[b,hue,W,H,dpr].join();if(BGC.k!==k){BGC.k=k;paintBack(b,hue)}c.drawImage(BGC.cv,0,0,W,H)}else cur.back(v);
  if(cur.scaleFree||!grid){put('grid','');return}
  // grid: squares of a nice size, labelled in the corner
  const gm=niceLen(W/7*v.mpp),gp=gm/v.mpp;put('grid','One square is '+fmt(gm));if(gp<14)return;const x0=v.ox%gp,y0=v.oy%gp;
  c.lineWidth=1;c.strokeStyle=b==='space'?'rgba(255,255,255,.05)':'rgba(255,255,255,.075)';c.beginPath();
  for(let x=x0;x<W;x+=gp){c.moveTo(Math.round(x)+.5,0);c.lineTo(Math.round(x)+.5,H)}for(let y=y0;y<H;y+=gp){c.moveTo(0,Math.round(y)+.5);c.lineTo(W,Math.round(y)+.5)}c.stroke()}

// callouts: left / right columns, leader lines, relaxed so they never overlap,
// and kept clear of the readouts (bottom left) and the zoom bar (bottom centre)
const TW=new Map();let hue='#ffd27a';
const textW=t=>{const k=c.font+t;let w=TW.get(k);if(w==null){w=c.measureText(t).width;TW.set(k,w)}return w};
if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>TW.clear());
function drawLabels(v){boxes=[];let L=typeof cur.labels==='function'?cur.labels(v):cur.labels;if(!L||!L.length)return;
  const M=W<520?8:16,cols={l:[],r:[]},seen=MG.hooks&&MG.hooks.seen;if(measure.on)c.globalAlpha=.28;c.font=`700 ${W<520?11:13}px Nunito,system-ui,sans-serif`;
  for(const lb of L){const[px,py]=v.P(lb.at[0],lb.at[1]);if(px<-20||px>W+20||py<-20||py>H+20)continue;
    if(lb.show&&!lb.show(v))continue;const side=lb.side||(px<W/2?'l':'r');cols[side].push({lb,px,py,y:py,tw:textW(lb.t)+20})}
  for(const side of['l','r']){const col=cols[side].sort((a,b)=>a.y-b.y),gap=W<520?24:28;if(!col.length)continue;
    const lo=side==='l'&&ruler.on&&!cur.scaleFree?H-78:H-24,top=W<800?52:24;   // the ruler rests bottom left; the phone has the name on top
    for(let i=0;i<col.length;i++)col[i].y=clamp(Math.max(col[i].y,i?col[i-1].y+gap:top),top,lo);
    for(let i=col.length-1;i>=0;i--)if(i<col.length-1&&col[i].y>col[i+1].y-gap)col[i].y=col[i+1].y-gap;
    for(const k of col){const t=k.lb.t,tw=k.tw,sel=same(selLabel,k.lb),hov=same(hover,k.lb),old=seen&&seen(cur.id,t);
      const bx=side==='l'?M:W-M-tw,by=k.y-12,ex=side==='l'?bx+tw:bx;
      c.strokeStyle=sel?hue:'rgba(255,255,255,.6)';c.lineWidth=sel?2:1.2;c.beginPath();c.moveTo(ex,k.y);
      const elbow=side==='l'?Math.min(k.px-14,ex+22):Math.max(k.px+14,ex-22);c.lineTo(elbow,k.y);c.lineTo(k.px,k.py);c.stroke();
      c.strokeStyle=sel?hue:'#fff';c.lineWidth=1.5;D.circle(c,k.px,k.py,3);c.stroke();
      c.fillStyle=sel?hue:hov?'rgba(62,54,88,.97)':'rgba(17,14,28,.88)';rr(bx,by,tw,24,12);c.fill();
      c.strokeStyle=sel||old?hue:'rgba(255,255,255,.28)';c.lineWidth=old?1.5:1;c.stroke();   // a coloured edge = you have read this one
      c.fillStyle=sel?'#14101f':'#f6f1ff';c.textAlign='left';c.textBaseline='middle';c.fillText(t,bx+10,k.y+.5);
      boxes.push({x:bx,y:by,w:tw,h:24,lb:k.lb})}}}
function rr(x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}

function drawMeasure(v){if(cur.scaleFree)return;const P=a=>v.P(a[0],a[1]);
  if(measure.on&&measure.hint)for(const p of measure.hint){const[x,y]=P(p),k=(v.t*1.2)%1;c.strokeStyle=`rgba(255,207,92,${1-k})`;c.lineWidth=3;D.circle(c,x,y,6+k*22);c.stroke();c.strokeStyle='#ffcf5c';c.lineWidth=2;D.circle(c,x,y,6);c.stroke()}
  if(!measure.a)return;const[ax,ay]=P(measure.a);
  c.fillStyle='#ffd27a';D.circle(c,ax,ay,5);c.fill();if(!measure.b)return;const[bx,by]=P(measure.b);
  c.strokeStyle='#ffd27a';c.lineWidth=2;c.setLineDash([7,5]);c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();c.setLineDash([]);D.circle(c,bx,by,5);c.fill();
  const d=Math.hypot(measure.b[0]-measure.a[0],measure.b[1]-measure.a[1])*cur.unit;const t=rough(d);c.font='800 14px Nunito,system-ui,sans-serif';
  const tw=c.measureText(t).width+18,mx=(ax+bx)/2,my=(ay+by)/2-20;c.fillStyle='rgba(40,30,5,.92)';rr(mx-tw/2,my-13,tw,26,13);c.fill();c.fillStyle='#ffd27a';c.textAlign='center';c.textBaseline='middle';c.fillText(t,mx,my)}

// ---------------------------------------------------------------- frame loop
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;requestAnimationFrame(frame);if(!cur||!W||document.hidden||MG.view!=='lab')return;
  const t=now/1000;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);MG.planet&&MG.planet.tick();
  const v=view(t,dt);background(v);c.save();try{cur.draw(v)}catch(e){console.error(e)}c.restore();
  c.save();drawLabels(v);c.restore();if(cur.extra){c.save();cur.extra(v);c.restore()}c.save();drawMeasure(v);c.restore();hud(v);MG.hooks&&MG.hooks.tick(cur)}

// stage readouts: the DOM is only touched when a text or position really changes (not 60 times a second)
const HUD={vw:$('vw'),you:$('you'),grid:$('gridnote'),cap:$('scap'),rt:$('rulertxt'),zl:$('zlabel')},shown={};
let rulerCss={},shownZ=null,hudKey='';
function put(k,txt){if(shown[k]===txt)return;shown[k]=txt;HUD[k].textContent=txt;HUD[k].hidden=!txt}
function hud(v){const free=cur.scaleFree,wm=W*v.mpp,n=wm/1.7;
  put('cap',cur.caption?cur.caption(v)||'':'');
  const key=free?'free':wm;if(hudKey!==key){hudKey=key;
    put('vw',free?'':'This picture is '+rough(wm)+' wide');
    put('you',free?'':n>=1.5?`That's ${times(n)} of you, head to toe${zeros(n)}`:n>.67?'About as wide as you are tall':`You are ${times(1/n)} times taller than all of it${zeros(1/n)}`)}
  // ruler
  const rl=$('ruler'),on=ruler.on&&!free;if(rl.hidden===on)rl.hidden=!on;
  if(on){let px=ruler.m/v.mpp;if(!ruler.m||px<70||px>W*.75){ruler.m=niceLen(W*(W<600?.3:.22)*v.mpp);px=ruler.m/v.mpp}
    ruler.x=clamp(ruler.x,4,Math.max(4,W-px-4));ruler.y=clamp(ruler.y,4,H-50);
    const w=Math.round(px)+'px',tr=`translate(${Math.round(ruler.x)}px,${Math.round(ruler.y)}px)`;
    if(rulerCss.w!==w)rl.style.width=rulerCss.w=w;if(rulerCss.tr!==tr)rl.style.transform=rulerCss.tr=tr;put('rt',fmt(ruler.m))}
  if(shownZ!==z){shownZ=z;$('zoom').value=z;put('zl',Math.abs(z)<.005?'normal size':z>0?'×'+nice(10**z)+' closer':'×'+nice(10**-z)+' further')}}

// ---------------------------------------------------------------- stage input: pan, zoom (around the pointer), labels, measure
const ptr=new Map();let drag=null,pinch=null,moved=0,lastTap=null;
function local(e){const r=stage.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
function hitLabel(x,y){for(const b of boxes)if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b.lb;return null}
const two=()=>{const[a,b]=[...ptr.values()];return{d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,m:[(a[0]+b[0])/2,(a[1]+b[1])/2]}};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const p=local(e);ptr.set(e.pointerId,p);
  if(ptr.size===1){moved=0;drag={p,pan:[...pan],tape:measure.on&&!cur.scaleFree}}else if(ptr.size===2){const q=two();pinch={d:q.d,m:q.m,z};if(drag&&drag.tape&&moved>6)measure.a=measure.b=null;drag=null;moved=99}});
cv.addEventListener('pointermove',e=>{const p=local(e);if(!ptr.has(e.pointerId)){const h=measure.on?null:hitLabel(...p);hover=h;cv.style.cursor=h?'pointer':measure.on&&!cur.scaleFree?'crosshair':'grab';return}
  ptr.set(e.pointerId,p);
  if(pinch&&ptr.size===2){const q=two(),s=scale();pan=[pan[0]+(q.m[0]-pinch.m[0])/s,pan[1]+(q.m[1]-pinch.m[1])/s];pinch.m=q.m;zoomAt(pinch.z+Math.log10(q.d/pinch.d),q.m[0],q.m[1]);return}
  if(drag){const dx=p[0]-drag.p[0],dy=p[1]-drag.p[1];moved=Math.max(moved,Math.hypot(dx,dy));
    if(drag.tape){if(moved>6){measure.a=toUnits(...drag.p);measure.b=toUnits(...p)}return}
    if(moved>4){const s=scale();pan=[drag.pan[0]+dx/s,drag.pan[1]+dy/s];clampPan()}}});
function up(e){if(!ptr.has(e.pointerId))return;const p=ptr.get(e.pointerId);ptr.delete(e.pointerId);
  if(pinch){if(ptr.size===1){pinch=null;drag={p:[...ptr.values()][0],pan:[...pan]}}return}  // one finger left: keep panning with it
  if(ptr.size)return;const taped=drag&&drag.tape&&moved>6&&e.type==='pointerup',isTap=drag&&moved<=(drag.tape?6:4)&&e.type==='pointerup';drag=null;if(taped){measured();return}if(!isTap)return;
  // double-tap on a touch screen resets the view (a mouse gets dblclick)
  if(e.pointerType!=='mouse'&&!hitLabel(...p)&&!(measure.on&&!cur.scaleFree)){const now=performance.now();
    if(lastTap&&now-lastTap.t<350&&Math.hypot(p[0]-lastTap.p[0],p[1]-lastTap.p[1])<30){lastTap=null;resetView();return}lastTap={t:now,p}}
  tap(...p)}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();const[x,y]=local(e);zoomAt(z-e.deltaY*(e.deltaMode?0.05:0.0015),x,y)},{passive:false});
cv.addEventListener('dblclick',()=>resetView());
function resetView(){z=0;pan=[0,0]}
function clampPan(){const m=cur.span*.6;pan=[clamp(pan[0],-m,m),clamp(pan[1],-m,m)]}
function setZ(v){z=clamp(v,-ZR,ZR);clampPan()}
// zoom so that the spot under (px,py) stays put
function zoomAt(nz,px,py){const s0=scale(),ux=(px-W/2)/s0-pan[0],uy=(py-H/2)/s0-pan[1];z=clamp(nz,-ZR,ZR);const s1=scale();pan=[(px-W/2)/s1-ux,(py-H/2)/s1-uy];clampPan()}
function toUnits(x,y){const v=view(0,0);return[(x-v.ox)/v.s,(y-v.oy)/v.s]}
function measured(){const a=measure.a,b=measure.b;MG.hooks&&MG.hooks.measured(cur,Math.hypot(b[0]-a[0],b[1]-a[1]),a,b,view(0,0))}
function tap(x,y){
  if(measure.on&&!cur.scaleFree){const p=toUnits(x,y);if(!measure.a||measure.b){measure.a=p;measure.b=null}else{measure.b=p;measured()}return}
  const lb=hitLabel(x,y);if(lb){selectLabel(same(lb,selLabel)?null:lb);return}
  if(cur.tap&&cur.tap(toUnits(x,y),cur.st))return;selectLabel(null)}
function selectLabel(lb){selLabel=lb;const box=$('labelfact');if(!lb){box.hidden=true;return}
  box.hidden=false;box.innerHTML=`<b>${lb.t}</b> ${lb.f||''}`;showTab('learn');MG.hooks&&MG.hooks.label(cur.id,lb.t);
  // phone: the panel sits under the stage, so bring the answer into view
  if(innerWidth<800){const r=box.getBoundingClientRect();if(r.bottom>innerHeight)box.scrollIntoView({block:'nearest',behavior:'smooth'})}}

// zoom slider
const zs=$('zoom');zs.min=-ZR;zs.max=ZR;zs.step=.01;zs.oninput=()=>setZ(+zs.value);
$('zin').onclick=()=>setZ(z+.5);$('zout').onclick=()=>setZ(z-.5);

// ruler drag + resize (snaps to a friendly length on release)
(()=>{const rl=$('ruler'),hd=$('rulerend');let d=null;
  rl.addEventListener('pointerdown',e=>{e.stopPropagation();rl.setPointerCapture(e.pointerId);d={mode:e.target===hd?'size':'move',x:e.clientX,y:e.clientY,rx:ruler.x,ry:ruler.y,w:rl.offsetWidth,m:ruler.m}});
  rl.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(d.mode==='move'){ruler.moved=true;ruler.x=d.rx+dx;ruler.y=d.ry+dy}else{const w=clamp(d.w+dx,40,W-ruler.x-4);ruler.m=d.m*w/d.w}});
  const end=()=>{if(d&&d.mode==='size'){const v=view(0,0);ruler.m=niceLen(ruler.m);if(ruler.m/v.mpp<70)ruler.m*=2}d=null};
  rl.addEventListener('pointerup',end);rl.addEventListener('pointercancel',end)})();

// ---------------------------------------------------------------- lab panel
const tabs=['exp','learn','tools','notebook'];
function showTab(k){if(k!=='tools')setMeasure(false);for(const t of tabs){const b=$('tab-'+t),on=t===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$('p-'+t).hidden=!on}}
for(const t of tabs)$('tab-'+t).onclick=()=>showTab(t);
// arrow keys move between tabs (the usual tab-list keyboard pattern)
document.querySelector('.tabs').addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;
  const vis=tabs.filter(t=>!$('tab-'+t).hidden),i=vis.findIndex(t=>$('tab-'+t)===document.activeElement);if(i<0)return;
  const k=vis[(i+d+vis.length)%vis.length];showTab(k);$('tab-'+k).focus();e.preventDefault()});
$('morebtn').onclick=()=>{const f=$('fact');f.hidden=!f.hidden;$('morebtn').setAttribute('aria-expanded',!f.hidden);$('morebtn').textContent=f.hidden?'More facts':'Fewer facts'};
$('t-ruler').onchange=e=>{ruler.on=e.target.checked};
$('t-grid').onchange=e=>{grid=e.target.checked};
function setMeasure(on){if(!on&&!measure.on)return;measure.on=on;if(on)measure.a=measure.b=null;if(!on)measure.hint=null;$('t-measure').checked=on;$('mtip').hidden=!on;cv.style.cursor=on?'crosshair':'grab';$('scap').style.visibility=on?'hidden':''}
$('t-measure').onchange=e=>{setMeasure(e.target.checked);if(!e.target.checked)measure.a=measure.b=null};$('mstop').onclick=()=>{setMeasure(false);measure.a=measure.b=null};
MG.measure=on=>{if(on&&cur&&!cur.scaleFree){resetView();showTab('tools')}setMeasure(on)};MG.measureHint=h=>{measure.hint=h};MG.showTab=showTab;
// on a phone the picture can be scrolled out of sight
MG.toStage=()=>{if(innerWidth<800)$('main').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('nbclear').onclick=()=>{if(confirm('Clear every guess in your notebook?')){nb.list=[];nbSave();renderNotebook()}};

function renderNotebook(){const el=$('nblist');$('nbcount').textContent=nb.list.length>1?`${nb.list.length} so far.`:'';$('nbclear').hidden=!nb.list.length;
  if(!nb.list.length){el.innerHTML='<li class="nbempty">Nothing yet. Make a guess at any stop and it lands here.</li>';return}
  el.innerHTML=nb.list.slice().reverse().map(e=>{const s=ST.find(x=>x.id===e.station);const g=e.score==null?'':e.score>=.9?'Spot on.':e.score>=.5?'Close.':'A surprise!';
    return`<li><span class="nbst">${s?esc(s.name):''}</span><b>${esc(e.q)}</b><br>You guessed <b>${esc(e.guess)}</b>. Answer: <b>${esc(e.answer)}</b> ${g}</li>`}).join('')}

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
    const q=document.createElement('p');q.className='gq';q.innerHTML=o.q;box.appendChild(q);
    const map=v=>o.log?10**v:v,un=v=>o.log?Math.log10(v):v;let done=false;
    const sl=L.slider(box,{label:'My guess',min:un(o.min),max:un(o.max),step:o.step||(o.log?.01:1),value:un(o.value!=null?o.value:o.min),fmt:v=>o.fmt?o.fmt(map(v)):nice(map(v))});
    const res=document.createElement('p');res.className='gres';res.hidden=true;res.setAttribute('aria-live','polite');
    const b=L.button(box,'Test it!',()=>{const g=map(sl.value),a=o.answer;const r=Math.abs(Math.log10(Math.max(g,1e-300)/a));const score=clamp(1-r/(o.log?1.5:.6),0,1);
      const word=r<.05?'Spot on!':r<.2?'Really close!':r<.45?'Not bad!':g<a?'Bigger than you thought!':'Smaller than you thought!';
      const at=o.answerText||(o.fmt?o.fmt(a):nice(a));res.hidden=false;const lo=un(o.min),hi=un(o.max),pc=v=>clamp((un(v)-lo)/(hi-lo)*100,0,100),pg=pc(g),pa=pc(a);
      res.innerHTML=`<span class="gbar" style="display:block"><i class="span" style="left:${Math.min(pg,pa)}%;width:${Math.abs(pg-pa)}%"></i><i class="me" style="left:${pg}%"></i><i class="it" style="left:${pa}%"></i></span><span style="display:block;margin-top:34px"><b>${word}</b> The answer is <b>${at}</b>. ${o.explain||''}</span>`;
      if(!done){nbAdd({q:o.q.replace(/<[^>]+>/g,''),guess:o.fmt?o.fmt(g):nice(g),answer:at,score});done=true}b.textContent='Try another guess';b.className='xbtn ghost';o.onReveal&&o.onReveal(g,a);MG.hooks&&MG.hooks.guess(cur.id);
      if(cur.id!=='bench'&&!box.querySelector('.golook')){const k=L.button(box,'Now look around',()=>{showTab('learn');MG.toStage()});k.classList.add('golook')}});
    box.insertBefore(res,b);return{box,slider:sl}},
  toggle(el,txt,on,fn){const w=document.createElement('label');w.className='xt';const i=document.createElement('input');i.type='checkbox';i.checked=on;i.onchange=()=>fn(i.checked);w.appendChild(i);w.append(' '+txt);el.appendChild(w);fn(on);return i},
  select(el,label,opts,val,fn){const w=document.createElement('label');w.className='xsel';w.innerHTML=`<span>${label}</span>`;const s=document.createElement('select');
    s.innerHTML=opts.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');s.value=val;s.onchange=()=>fn(s.value);w.appendChild(s);el.appendChild(w);fn(val);return s}};
MG.lab=L;

// ---------------------------------------------------------------- switching stations (clean cut, no bleed)
// keep the current station visible in the ladder without scrolling the whole page (on a phone the page itself scrolls)
function showInLadder(b){const ld=$('ladder');
  if(ld.scrollWidth>ld.clientWidth+1){const x=b.offsetLeft-(ld.clientWidth-b.offsetWidth)/2;ld.scrollTo({left:x,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  else{const t=b.offsetTop,bt=t+b.offsetHeight;if(t<ld.scrollTop)ld.scrollTop=t-8;else if(bt>ld.scrollTop+ld.clientHeight)ld.scrollTop=bt-ld.clientHeight+8}}
function go(id,push){const s=ST.find(x=>x.id===id)||ST.find(x=>x.id==='earth')||ST[0];if(s===cur)return;resize();
  stage.classList.add('cut');setTimeout(()=>stage.classList.remove('cut'),180);
  cur=s;z=0;pan=[0,0];MG.lightDir=null;selLabel=null;setMeasure(false);measure.a=measure.b=null;measure.hint=null;ruler.m=0;hue=MG.zoneOf(s.id).hue;
  if(!s.inited){s.inited=true;s.init&&s.init(s.st)}
  for(const b of document.querySelectorAll('#ladder button')){const on=b.dataset.id===s.id;b.setAttribute('aria-current',on?'true':'false');if(on)showInLadder(b)}
  const o=s.o;$('sname').textContent=s.name;$('nm').textContent=s.name;
  $('sz').textContent=MG.sizeLine(s);
  $('kid').innerHTML=(s.kid||(o&&o.kid)||'');$('fact').textContent=(s.fact||(o&&o.fact)||'');$('fact').hidden=true;$('morebtn').hidden=!$('fact').textContent;
  $('morebtn').textContent='More facts';$('morebtn').setAttribute('aria-expanded','false');$('learnx').innerHTML=s.learn||'';$('labelfact').hidden=true;
  $('toolset').hidden=!!s.scaleFree;$('freenote').hidden=!s.scaleFree;
  const ex=$('p-exp');ex.innerHTML='';if(s.exp){try{s.exp(ex,L,s.st)}catch(e){console.error(e);ex.textContent='This experiment could not start.'}}
  // guess first: the station's first question always comes before the things to play with
  const g1=s.id!=='bench'&&ex.querySelector(':scope>.guess');if(g1){const h=g1.previousElementSibling;ex.prepend(g1);if(h&&h.tagName==='H3')h.remove();const n=g1.nextElementSibling;if(n&&n.tagName!=='H3'){const h3=document.createElement('h3');h3.textContent='Play with it';g1.after(h3)}}
  const i=ST.indexOf(s);$('prev').disabled=i===0;$('next').disabled=i===ST.length-1;
  const go1=(n,t)=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg><span>${t}</span>`,bench=s.order==='end';
  $('prev').innerHTML=i>0?go1('up',(bench?'Back to: ':'Bigger: ')+esc(ST[i-1].short)):'';$('next').innerHTML=i<ST.length-1?go1('down',ST[i+1].order==='end'?'Compare any two things':'Smaller: '+esc(ST[i+1].short)):'';
  if(push!==false)history.replaceState(null,'','#'+s.id);document.title=s.name+' · Magnitude';MG.hooks&&MG.hooks.station(s)}
MG.go=go;
MG.sizeLine=s=>s.o?`${fmt(s.o.size)} ${s.o.note||''} · 10${sup(Math.round(Math.log10(s.o.size)))} m`:(s.sizeText||'');
$('prev').onclick=()=>go(ST[ST.indexOf(cur)-1].id);$('next').onclick=()=>go(ST[ST.indexOf(cur)+1].id);
addEventListener('keydown',e=>{if(MG.view!=='lab'||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea,dialog'))return;const i=ST.indexOf(cur);
  if(e.key==='PageDown'||e.key==='j')go(ST[Math.min(ST.length-1,i+1)].id);else if(e.key==='PageUp'||e.key==='k')go(ST[Math.max(0,i-1)].id);
  else if(e.key==='+'||e.key==='=')setZ(z+.25);else if(e.key==='-')setZ(z-.25);else if(e.key==='0')resetView();else return;e.preventDefault()});

// credits (click outside the box to close)
const dlg=$('credits');
$('creditsbtn').onclick=()=>dlg.showModal();$('credclose').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target!==dlg)return;const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()});
$('credlist').innerHTML=MG.CREDITS.map(cr=>`<li><a href="${cr.source_url}" target="_blank" rel="noopener">${cr.title}</a> — ${cr.credit} (${cr.license})</li>`).join('');

// ---------------------------------------------------------------- start
document.addEventListener('DOMContentLoaded',()=>{
  // ladder: biggest at the top. Stations with order:'end' (the bench) go last.
  ST.sort((a,b)=>(a.order==='end')-(b.order==='end')||b.pow-a.pow);
  MG.paintLadder=()=>{$('ladder').innerHTML=ST.map(s=>{const z=MG.zoneOf(s.id),k=z.st.indexOf(s.id);
      return`<button data-id="${s.id}" class="${k<=0?'zs':''} ${k===z.st.length-1?'ze':''}" style="--h:${z.hue}">${s.order==='end'?'<span class="lb" aria-hidden="true">A:B</span>':`<img src="assets/thumb/${s.obj}.webp" alt="" width="30" height="30">`}<span class="ln">${s.short}</span><span class="lr"><span class="lp">${s.order==='end'?'':'10'+sup(s.pow)}</span>${MG.lstars(s.id)}</span></button>`}).join('');
    for(const b of document.querySelectorAll('#ladder button'))b.onclick=()=>go(b.dataset.id)};
  resize();new ResizeObserver(resize).observe(stage);renderNotebook();requestAnimationFrame(frame);
  // planet maps for the other stations download quietly once the first picture is up
  setTimeout(()=>MG.planet&&MG.planet.preload(),2500)});
})();
