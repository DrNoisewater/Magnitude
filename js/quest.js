/* Magnitude: the reason to be here. Progress (three stars per station), the journey map (#home),
   the size test (#test), the certificate, and which of the three views is showing.
   Loads last. Talks to the lab through MG.hooks (called by lab.js) and MG.go / MG.showTab.
   Saved on this device in localStorage 'magnitude-progress'.                                       */
(function(){
const MG=window.MG,{clamp}=MG.util,{fmt,times}=MG,$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[ch]);
const ic=(n,k='')=>`<svg class="ic ${k}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const thumb=id=>`assets/thumb/${id}.webp`;
const LOOK=4,CERT=24;                                         // labels to tap for the Look star; stars for the certificate

// ---------------------------------------------------------------- progress
const KEY='magnitude-progress',obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
let P={look:{},guess:{},measure:{},tests:[],name:'',last:''};
try{const d=obj(JSON.parse(localStorage.getItem(KEY)||'{}'));P={look:obj(d.look),guess:obj(d.guess),measure:obj(d.measure),tests:Array.isArray(d.tests)?d.tests.filter(t=>t&&isFinite(t.s)):[],name:String(d.name||''),last:String(d.last||'')}}catch(e){}
// guesses already in the notebook from before there were stars still count
for(const e of MG.notes())if(e&&e.station)P.guess[e.station]=1;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
let ST=[];                                                     // the 16 stops, biggest first (the bench is a tool, not a stop)
const looked=id=>Array.isArray(P.look[id])?P.look[id].length:0;
const goals=id=>[!!P.guess[id],looked(id)>=LOOK,!!P.measure[id]],stars=id=>goals(id).filter(Boolean).length;
const total=()=>ST.reduce((n,s)=>n+stars(s.id),0),maxStars=()=>ST.length*3;
const isStop=id=>ST.some(s=>s.id===id);
// the closest stop that still has stars to win, starting from the size of a person
function nextStop(from){const i=Math.max(0,ST.findIndex(s=>s.id===(from||P.last||'whale')));
  return ST.map((s,j)=>[Math.abs(j-i)+(j>i?.5:0),s]).filter(([,s])=>stars(s.id)<3&&s.id!==from).sort((a,b)=>a[0]-b[0]).map(x=>x[1])[0]||null}
const starRow=id=>{const n=stars(id);return`<span class="stars" role="img" aria-label="${n} of 3 stars">${[0,1,2].map(i=>ic('star',i<n?'on':'')).join('')}</span>`};

let toastT=0;
function toast(html){const t=$('toast');t.innerHTML=html;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),4200)}
function won(id,what){save();const n=stars(id),s=ST.find(x=>x.id===id);paintLab(id);
  toast(n===3?`${ic('star','on')}${ic('star','on')}${ic('star','on')} <b>${esc(s.name)}: all three stars!</b>`:`${ic('star','on')} <b>Star ${n} of 3.</b> ${what}`)}

// ---------------------------------------------------------------- hooks called by the lab
let curId=null;
MG.hooks={
  station(s){curId=s.id;if(isStop(s.id)){P.last=s.id;save()}
    document.body.style.setProperty('--z',MG.zoneOf(s.id).hue);jobTries=0;paintJob(s);paintLab(s.id);
    const g=goals(s.id);MG.showTab(!isStop(s.id)||!g[0]?'exp':'learn')},
  label(id,t){if(!isStop(id))return;const l=Array.isArray(P.look[id])?P.look[id]:(P.look[id]=[]),k=key(t);if(l.includes(k))return;l.push(k);save();
    if(l.length===LOOK)won(id,'You know your way around now.');else paintLab(id)},
  seen:(id,t)=>Array.isArray(P.look[id])&&P.look[id].includes(key(t)),
  guess(id){if(!isStop(id)||P.guess[id])return;P.guess[id]=1;won(id,'Guessing first is how you train your size sense.')},
  measured(s,d,a,b,v){const j=MG.JOBS[s.id];if(!j||j.check||P.measure[s.id])return;const[f,t]=j.at?j.at(v):[j.from,j.to],L=Math.hypot(t[0]-f[0],t[1]-f[1]),r=d/L;
    const near=(p,q,k)=>Math.hypot(p[0]-q[0],p[1]-q[1])<L*k,onIt=j.mode==='free'||(j.mode==='from'?near(a,f,.2)||near(b,f,.2):near([(a[0]+b[0])/2,(a[1]+b[1])/2],[(f[0]+t[0])/2,(f[1]+t[1])/2],.25));
    const m=MG.rough(d*s.unit),out=$('jobres');
    if(Math.abs(r-1)<=(j.tol||.12)&&onIt){P.measure[s.id]=1;MG.measure(false);paintJob(s,m);won(s.id,'Nicely measured.');return}
    jobTries++;if(out)out.innerHTML=`You got <b>${m}</b>. ${!onIt?'That isn\'t quite the right place.':r<1?'That\'s a bit short.':'That\'s a bit long.'} ${j.tip}`;
    if(jobTries>=2)MG.measureHint([f,t])},
  tick(s){const j=MG.JOBS[s.id];if(j&&j.check&&!P.measure[s.id]&&j.check(s.st)){P.measure[s.id]=1;paintJob(s);won(s.id,'You went all the way down.')}}
};
const key=t=>t.replace(/[(·:].*/,'').replace(/^\d+ /,'').trim();
let jobTries=0;
function paintJob(s,m){const el=$('job'),j=MG.JOBS[s.id];el.hidden=!j;if(!j)return;
  // where the job is to find this very size, the number under the name stays a mystery until it is measured
  const sz=$('sz');if(j.own&&!P.measure[s.id]){sz.innerHTML='<button class="szq">How big? Measure it to find out</button>';sz.firstChild.onclick=()=>MG.showTab('tools')}else sz.textContent=MG.sizeLine(s);
  if(P.measure[s.id]){el.innerHTML=`<p class="jq">${ic('star','on')} ${m?`You measured <b>${m}</b>.`:'Job done.'}</p><p>${j.done}</p>`;
    if(!j.check)btn(el,'Measure something else','ghost',()=>MG.measure(true));return}
  el.innerHTML=`<p class="jq">${j.q}</p><p id="jobres" class="dim" aria-live="polite">${j.check?'':'Press the button, then drag from one end to the other on the picture. Two taps work too.'}</p>`;
  if(j.check)btn(el,'Open the slider','',()=>MG.showTab('exp'));else btn(el,'Start measuring','',()=>{j.prep&&j.prep(s.st);s.prep&&s.prep(s.st);MG.measure(true);MG.toStage()})}
const btn=(el,t,k,fn)=>{const b=document.createElement('button');b.className='xbtn '+k;b.textContent=t;b.onclick=fn;el.appendChild(b);return b};

// ladder stars, tab stars, the header count and the "what next" card
function paintLab(id){const stop=isStop(id),g=goals(id);
  $('total').textContent=total();$('totalmax').textContent=maxStars();
  ['exp','learn','tools'].forEach((t,i)=>{const b=$('tab-'+t);b.classList.toggle('won',stop&&g[i]);b.classList.toggle('nostar',!stop)});
  $('tab-exp').querySelector('span').textContent=stop?'Guess':'Compare';
  $('labelhint').innerHTML=!stop?'Tap a label on the picture to find out more.':g[1]?'Every label on the picture has a fact behind it. Keep tapping.':`<b>Tap ${LOOK} labels on the picture</b> to win this star. <span class="pips">${Array.from({length:LOOK},(_,i)=>`<i class="${i<looked(id)?'on':''}"></i>`).join('')}</span>`;
  for(const b of document.querySelectorAll('#ladder button')){const el=b.querySelector('.lstars');if(el)el.outerHTML=lstars(b.dataset.id)}
  const box=$('allthree'),nx=stop&&stars(id)===3?nextStop(id):null;box.hidden=!(stop&&stars(id)===3);
  if(!box.hidden)box.innerHTML=`<p><b>All three stars here.</b> ${nx?'':'That was the last stop: you have finished the whole journey!'}</p>`+(nx?`<a class="xbtn" href="#${nx.id}">Next stop: ${esc(nx.short)} ${ic('arrow')}</a>`:`<a class="xbtn" href="#home">Get your certificate</a>`)}
const lstars=id=>{if(!isStop(id))return'<span class="lstars"></span>';const n=stars(id);return`<span class="lstars" role="img" aria-label="${n} of 3 stars">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`};
MG.lstars=lstars;

// ---------------------------------------------------------------- journey map
const LO=-36,HI=28,xp=e=>(e-LO)/(HI-LO)*100,lg=s=>Math.log10(s.o.size);
function paintHome(){const nx=nextStop()||ST[0],n=total(),begun=n>0||P.tests.length;
  $('start').href='#'+nx.id;$('start').innerHTML=(begun?(n===maxStars()?'Visit any stop: ':'Carry on: ')+esc(nx.short):'Start with a blue whale')+' '+ic('arrow');
  const up=[...ST].reverse();                                  // smallest on the left
  $('maprow').innerHTML=up.map(s=>`<a href="#${s.id}" class="stop${s.id===nx.id?' next':''}" style="--z:${MG.zoneOf(s.id).hue}"><img src="${thumb(s.obj)}" alt="" width="64" height="64"><b>${esc(s.short)}</b>${starRow(s.id)}</a>`).join('');
  $('mapaxis').innerHTML=MG.ZONES.map(z=>{const p=z.st.map(id=>lg(ST.find(s=>s.id===id))),a=Math.max(LO,Math.min(...p)<-30?-15.6:Math.min(...p)-.7),b=Math.max(...p)+.7;return`<i class="zb" style="left:${xp(a)}%;width:${xp(b)-xp(a)}%;background:${z.hue}"></i>`}).join('')+
    `<i class="gap" style="left:${xp(-34.4)}%;width:${xp(-19)-xp(-34.4)}%"><span>Nobody has ever looked in here</span></i><i class="zb" style="left:${xp(-35.4)}%;width:${xp(-34.4)-xp(-35.4)}%;background:${MG.ZONES[4].hue}"></i>`+
    [-35,-30,-25,-20,-15,-10,-5,0,5,10,15,20,25].map(e=>`<span class="tick" style="left:${xp(e)}%">${e===0?'1 m':'10'+MG.sup(e)}</span>`).join('')+
    `<span class="you" style="left:${xp(.23)}%">you</span>`;
  // the same journey as a list, for phones: biggest at the top, you in the middle
  const row=s=>`<a href="#${s.id}" class="lrow${s.id===nx.id?' next':''}" style="--z:${MG.zoneOf(s.id).hue}"><img src="${thumb(s.obj)}" alt="" width="52" height="52" loading="lazy"><span><b>${esc(s.short)}</b><small>${sizeText(s)}</small></span>${starRow(s.id)}</a>`;
  $('maplist').innerHTML=MG.ZONES.map(z=>`<h3 style="--z:${z.hue}">${z.name}</h3>`+z.st.map(id=>row(ST.find(s=>s.id===id))+(id==='whale'?'<p class="youline">You are here, 1.7 m tall</p>':'')).join('')).join('');
  requestAnimationFrame(drawLinks);
  // size sense
  const T=P.tests,last=T[T.length-1],best=Math.max(0,...T.map(t=>t.s));
  $('sense').innerHTML=!last?`<p>Ten quick questions about how big things are. Take it now, before you explore, and again later: the difference is what you learned.</p>`
    :`<div class="sensebig"><strong>${last.s}</strong><span>out of 100<br><b>${rank(last.s)}</b></span></div>`+
     `<div class="bars" role="img" aria-label="Your last scores: ${T.slice(-8).map(t=>t.s).join(', ')}">${T.slice(-8).map((t,i,a)=>`<i style="height:${Math.max(6,t.s)}%" class="${i===a.length-1?'on':''}"><em>${t.s}</em></i>`).join('')}</div>`+
     `<p>${T.length===1?'That\'s your starting score. Explore some stops, then see how much it grows.':last.s>T[0].s?`Up ${last.s-T[0].s} points since your first try.${best>last.s?` Your best is ${best}.`:''}`:`Your best so far is ${best}. The stops you got wrong are the ones to visit.`}</p>`;
  $('testbtn2').textContent=last?'Take it again':'Take the size test';
  const ok=n>=CERT;$('certtext').innerHTML=ok?`You have <b>${n} stars</b>. Put your name on it, then save it or print it.`:`Win <b>${CERT} stars</b> to unlock a certificate with your name on it. You have ${n}.`;
  $('certbar').style.width=Math.min(100,n/CERT*100)+'%';$('certbtn').disabled=!ok;$('resetbtn').hidden=!begun;
  $('total').textContent=n;$('totalmax').textContent=maxStars()}
const sizeText=s=>s.o.size<1e-30?'the smallest length there is':MG.rough(s.o.size)+(s.o.note&&s.o.note.length<14?' '+s.o.note:'');
// curved lines from the evenly spaced stops down to where they really belong on the scale
function drawLinks(){const sv=$('maplinks'),box=sv.getBoundingClientRect();if(!box.width)return;const W=box.width,H=box.height;sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
  sv.innerHTML=[...document.querySelectorAll('#maprow .stop')].map((a,i)=>{const s=[...ST].reverse()[i],r=a.getBoundingClientRect(),x0=r.left+r.width/2-box.left,x1=xp(lg(s))/100*W;
    return`<path d="M${x0.toFixed(1)} 0C${x0.toFixed(1)} ${H*.6} ${x1.toFixed(1)} ${H*.4} ${x1.toFixed(1)} ${H}" stroke="${MG.zoneOf(s.id).hue}"/><circle cx="${x1.toFixed(1)}" cy="${H-1}" r="3.5" fill="${MG.zoneOf(s.id).hue}"/>`}).join('')}
addEventListener('resize',()=>{if(view==='home')drawLinks()});

// ---------------------------------------------------------------- the size test
const rank=s=>MG.RANKS.filter(r=>s>=r[0]).pop()[1],cap=s=>s[0].toUpperCase()+s.slice(1);
const T=()=>MG.TEST.map(([id,say,st])=>({id,say,st,m:MG.byId[id].size}));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const MARKS=[[1.7e-15,'a proton'],[1.5e-10,'an atom'],[1.2e-7,'a virus'],[7e-5,'a hair'],[5e-3,'an ant'],[.22,'a football'],[1.7,'you'],[12,'a bus'],[330,'the Eiffel Tower'],[8849,'Mount Everest'],[1e6,'a big country'],[1.27e7,'Earth'],[1.39e9,'the Sun'],[9e12,'the Solar System'],[9.5e20,'the Milky Way']];
function between(m,skip){const k=MARKS.filter(q=>!skip||!skip.includes(q[1].replace(/^(an?|the) /,'')));const lo=[...k].reverse().find(q=>q[0]<=m),hi=k.find(q=>q[0]>m);
  return lo&&hi?`bigger than ${lo[1]}, smaller than ${hi[1]}`:lo?`bigger than ${lo[1]}`:`smaller than ${hi[1]}`}
let run=null;
function makeTest(){const all=T(),third=Math.ceil(all.length/4),bag=shuffle(all.slice()),qs=[];
  for(let k=0;k<4;k++){const part=all.slice(k*third,(k+1)*third).filter(o=>o.id!=='human');qs.push({k:'place',o:part[Math.random()*part.length|0]})}
  for(let k=0;k<3;k++){let five;do{five=shuffle(all.slice()).slice(0,5).sort((a,b)=>b.m-a.m)}while(five.some((o,i)=>i&&five[i-1].m/o.m<1.8));qs.push({k:'sort',five,mix:shuffle(five.slice())})}
  for(let k=0;k<3;k++){let a,b,g=0;do{a=bag[Math.random()*bag.length|0];b=bag[Math.random()*bag.length|0]}while((a.m/b.m<4||a.m/b.m>3e8||qs.some(q=>q.a&&(q.a===a||q.b===b)))&&g++<500);qs.push({k:'times',a,b,r:a.m/b.m})}
  return shuffle(qs)}
function startTest(){run={qs:makeTest(),i:0,pts:0,miss:[]};ask()}
const pic=(o,n=150)=>`<img src="${thumb(o.id)}" alt="" width="${n}" height="${n}">`;
function head(){return`<div class="tdots" role="img" aria-label="Question ${run.i+1} of ${run.qs.length}">${run.qs.map((q,i)=>`<i class="${i<run.i?'done':i===run.i?'now':''}"></i>`).join('')}</div>`}
function ask(){const el=$('testbox'),q=run.qs[run.i];
  if(q.k==='sort'){const pick=[];el.innerHTML=head()+`<h2>Biggest first. Tap them in order.</h2><div class="sort">${q.mix.map((o,i)=>`<button data-i="${i}">${pic(o,96)}<b>${esc(cap(o.say))}</b><em></em></button>`).join('')}</div><div id="tout"></div><button id="lock" class="xbtn big" disabled>Lock it in</button>`;
    const bs=[...el.querySelectorAll('.sort button')],draw=()=>{bs.forEach((b,i)=>{const n=pick.indexOf(i);b.classList.toggle('on',n>=0);b.querySelector('em').textContent=n>=0?n+1:''});$('lock').disabled=pick.length<5};
    bs.forEach((b,i)=>b.onclick=()=>{const n=pick.indexOf(i);if(n>=0)pick.splice(n,1);else pick.push(i);draw()});
    $('lock').onclick=()=>{const got=pick.map(i=>q.mix[i]);let ok=0;for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(got[i].m>got[j].m)ok++;bs.forEach(b=>b.disabled=true);
      const worst=got.map((o,i)=>[Math.abs(i-q.five.indexOf(o)),o]).sort((a,b)=>b[0]-a[0])[0];
      reveal(ok,`<ol class="order">${q.five.map((o,i)=>`<li class="${got[i]===o?'ok':''}">${pic(o,40)}<b>${esc(cap(o.say))}</b><span>${fmt(o.m)}</span></li>`).join('')}</ol>`,worst[0]>1?{o:worst[1],why:'you put it in the wrong place'}:null)};
    return}
  const place=q.k==='place',ans=place?q.o.m:q.r,lo=place?-16:0,hi=place?28:Math.min(10,Math.ceil(Math.log10(q.r))+2);
  const say=v=>place?`<strong>${MG.rough(10**v)}</strong><span>${between(10**v,q.o.say)}</span>`:`<strong>${times(10**v)}</strong><span>times bigger</span>`;
  el.innerHTML=head()+(place?`<div class="tpic">${pic(q.o,170)}</div><h2>How big is ${esc(q.o.say)}?</h2>`:`<div class="tpic two">${pic(q.a,150)}${pic(q.b,150)}</div><h2>How many times bigger is ${esc(q.a.say)} than ${esc(q.b.say)}?</h2>`)+
    `<div class="tread" id="tread"></div><input id="tslide" type="range" min="${lo}" max="${hi}" step=".02" value="${place?.23:Math.min(1,hi/2)}" aria-label="Your answer"><div class="tends"><span>${place?'inside an atom':'same size'}</span>${place?`<span class="ty" style="left:${(.23-lo)/(hi-lo)*100}%">you</span>`:''}<span>${place?'the universe':times(10**hi)+' times'}</span></div><div id="tout"></div><button id="lock" class="xbtn big">Lock it in</button>`;
  const sl=$('tslide'),upd=()=>{$('tread').innerHTML=say(+sl.value);sl.setAttribute('aria-valuetext',$('tread').textContent)};sl.oninput=upd;upd();
  $('lock').onclick=()=>{sl.disabled=true;const g=+sl.value,a=Math.log10(ans),d=Math.abs(g-a),pts=Math.round(10*clamp(1-(d-(place?.35:.2))/(place?4:2.5),0,1)),off=10**d;
    const pc=v=>clamp((v-lo)/(hi-lo)*100,0,100),what=place?fmt(ans):times(ans)+' times';
    reveal(pts,`<div class="gbar"><i class="span" style="left:${pc(Math.min(g,a))}%;width:${Math.abs(pc(g)-pc(a))}%"></i><i class="me" style="left:${pc(g)}%"></i><i class="it" style="left:${pc(a)}%"></i></div><p class="tans"><b>${what}</b> ${place?'is the real answer.':'bigger is the real answer.'} ${off<1.6?'You were spot on.':`Your guess was ${times(off)} times too ${g>a?'big':'small'}.`}</p>`,
      off>30?{o:place?q.o:q.b,why:`you were ${times(off)} times out`,d}:null)}}
function reveal(pts,html,miss){run.pts+=pts;if(miss)run.miss.push(miss);$('tout').innerHTML=`<div class="tres"><span class="tpts">+${pts}</span>${html}</div>`;
  const b=$('lock');b.disabled=false;b.textContent=run.i<run.qs.length-1?'Next question':'See my score';b.onclick=()=>{run.i++;if(run.i<run.qs.length)ask();else finish()};b.focus();b.scrollIntoView({block:'nearest'})}
function finish(){const s=Math.round(run.pts),prev=P.tests[P.tests.length-1];P.tests.push({s,when:Date.now()});P.tests=P.tests.slice(-50);save();
  const seen=new Set(),miss=run.miss.sort((a,b)=>(b.d||1)-(a.d||1)).filter(m=>{const k=MG.TEST.find(t=>t[0]===m.o.id)[2];if(seen.has(k))return false;seen.add(k);m.st=k;return true}).slice(0,3);
  $('testbox').innerHTML=`<div class="final"><div class="ring" style="--p:${s}"><strong>${s}</strong><span>out of 100</span></div><div><h2>${rank(s)}</h2><p>${!prev?'That\'s your starting score. Now go and explore, then come back and beat it.':s>prev.s?`${s-prev.s} points better than last time. Your size sense is growing.`:s===prev.s?'The same as last time. Visit a few more stops and try again.':`Last time you scored ${prev.s}. New questions every time, so have another go.`}</p></div></div>`+
    (miss.length?`<h3>These surprised you. Go and see them.</h3><div class="missed">${miss.map(m=>`<a href="#${m.st}">${pic(m.o,72)}<span><b>${esc(cap(m.o.say))}</b><small>${cap(m.why)}</small></span>${ic('arrow')}</a>`).join('')}</div>`:'<p>Nothing caught you out badly. That is a very good size sense.</p>')+
    `<p class="acts"><button id="again" class="xbtn">Try again</button><a class="xbtn ghost" href="#home">Back to the journey</a></p>`;
  $('again').onclick=startTest;run=null}
function paintTest(){if(run){ask();return}
  $('testbox').innerHTML=`<h1>How good is your size sense?</h1><p class="lead">Ten questions, about two minutes. Being close counts: nobody gets these exactly right.</p><div class="kinds"><div>${pic({id:'earth'},84)}<b>How big?</b><span>Slide to the right size.</span></div><div>${pic({id:'ant'},84)}<b>Which is bigger?</b><span>Put five things in order.</span></div><div>${pic({id:'redcells'},84)}<b>How many times?</b><span>Compare two things.</span></div></div><button id="go" class="xbtn big">Start</button>`;
  $('go').onclick=startTest}

// ---------------------------------------------------------------- certificate (a picture to save or print)
const cd=$('cert'),cc=$('certcv');
function drawCert(){const c=cc.getContext('2d'),W=cc.width,H=cc.height,n=total(),best=Math.max(0,...P.tests.map(t=>t.s)),F=(w,s)=>`${w} ${s}px Fraunces,Georgia,serif`,N=(w,s)=>`${w} ${s}px Nunito,system-ui,sans-serif`;
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1d1733');g.addColorStop(1,'#0d0b16');c.fillStyle=g;c.fillRect(0,0,W,H);
  // a measuring tape all the way round, in the five zone colours
  const hue=f=>MG.ZONES[Math.min(4,f*5|0)].hue,per=2*(W+H)-240;let d=0;const tick=(x,y,dx,dy,i)=>{c.strokeStyle=hue(d/per);c.lineWidth=3;const l=i%10===0?34:i%5===0?24:14;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*l,y+dy*l);c.stroke()};let i=0;
  for(let x=30;x<=W-30;x+=12,i++,d+=12)tick(x,30,0,1,i);for(let y=42;y<=H-30;y+=12,i++,d+=12)tick(W-30,y,-1,0,i);for(let x=W-42;x>=30;x-=12,i++,d+=12)tick(x,H-30,0,-1,i);for(let y=H-42;y>30;y-=12,i++,d+=12)tick(30,y,1,0,i);
  c.textAlign='center';c.textBaseline='alphabetic';const t=(s,y,f,col)=>{c.font=f;c.fillStyle=col;c.fillText(s,W/2,y)};
  t('Magnitude',200,F(600,54),'#ffcf5c');t('This is to say that',290,N(600,34),'#c9c1de');
  const nm=P.name||'Your name';let sz=120;do{c.font=F(600,sz);sz-=4}while(c.measureText(nm).width>W-320&&sz>40);t(nm,430,F(600,sz),'#f6f1ff');
  c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=2;c.beginPath();c.moveTo(W*.24,465);c.lineTo(W*.76,465);c.stroke();
  t('explored the sizes of everything, from the whole universe',545,N(600,36),'#f6f1ff');t('down to the smallest length there is.',595,N(600,36),'#f6f1ff');
  t(`${n} of ${maxStars()} stars`+(best?`   ·   Best size test: ${best} out of 100`:''),690,N(800,38),'#ffcf5c');t(n>=maxStars()?'Master of every size':n>=36?'Scale scientist':'Size explorer',790,F(600,60),'#f6f1ff');
  t(new Date().toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'}),880,N(600,30),'#c9c1de')}
$('certbtn').onclick=()=>{$('certname').value=P.name;cd.showModal();(document.fonts?document.fonts.ready:Promise.resolve()).then(drawCert)};
$('certname').oninput=e=>{P.name=e.target.value.slice(0,40);save();drawCert()};
$('certsave').onclick=()=>cc.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='magnitude-certificate.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/png');
$('certclose').onclick=()=>cd.close();
$('resetbtn').onclick=()=>{if(confirm('Start again? This removes your stars, test scores and notebook from this device.')){P={look:{},guess:{},measure:{},tests:[],name:'',last:''};save();MG.clearNotes();paintHome()}};

// ---------------------------------------------------------------- which view is showing
let view='';
function route(){const h=location.hash.slice(1),v=!h||h==='home'?'home':h==='test'?'test':'lab',was=view;view=MG.view=v;document.body.dataset.view=v;
  for(const a of document.querySelectorAll('#views a'))a.toggleAttribute('aria-current',a.dataset.v===v);
  if(v==='home'){document.body.style.removeProperty('--z');paintHome();document.title='Magnitude: train your size sense'}
  else if(v==='test'){document.body.style.removeProperty('--z');if(was!=='test')paintTest();document.title='Size test · Magnitude'}
  else{MG.go(h);document.body.style.setProperty('--z',MG.zoneOf(curId).hue);paintLab(curId);$('navlab').href='#'+curId}
  if(was!==v){scrollTo(0,0);$('toast').classList.remove('on')}}
addEventListener('hashchange',route);
document.addEventListener('DOMContentLoaded',()=>{ST=MG.STATIONS.filter(s=>MG.JOBS[s.id]);MG.paintLadder();$('navlab').href='#'+(P.last||'whale');$('total').textContent=total();$('totalmax').textContent=maxStars();route()});
})();
