/* Magnitude: the voyage. One true-scale flight through every wonder in js/wonders.js.
   Where we are is `t`: 0 is the first wonder, 1 the second, 2.5 is halfway between the third and fourth.
   Between two stops the camera follows the smoothest path that zooms and slides at once (van Wijk & Nuij, 2003).
   Every picture is drawn at its true width, measured from the stop we are nearest to, so no distance ever gets too big for the maths. */
(function(){
const MG=window.MG,WS=MG.WONDERS,N=WS.length,$=id=>document.getElementById(id),cv=$('sky'),c=cv.getContext('2d');
const PART=Object.fromEntries(MG.PARTS.map(p=>[p.id,p])),calm=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,f)=>a+(b-a)*f,ease=f=>{f=clamp(f,0,1);return f*f*(3-2*f)};
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
let W=0,H=0,dpr=1,t=0,vel=0,goal=0,cur=-1,z=1,pan=[0,0],zGoal=1,panGoal=[0,0],settled=0,shape=0,shapeMix=0,playing=false,playAt=0,intro=false,last=0,frame=0,seg=null,hudTop=0,bare=false;

// ---------------------------------------------------------------- pictures
const pics={},hi={id:null,im:null};
function need(i){const w=WS[i];if(!w||w.live||pics[w.id])return;const im=new Image(),p=pics[w.id]={im,ok:false,at:0};im.decoding='async';im.src=w.src||`assets/wonder/${w.id}.webp`;
  im.decode().then(()=>{p.ok=true;p.at=performance.now()},()=>{delete pics[w.id]})}
function sharp(w){if(!w.hi||hi.id===w.id)return;hi.id=w.id;hi.im=null;const im=new Image();im.decoding='async';im.src=`assets/wonder/hi/${w.id}.webp`;im.decode().then(()=>{if(hi.id===w.id)hi.im=im},()=>{})}
function tidy(){for(let i=0;i<N;i++)if(Math.abs(i-t)>6&&Math.abs(i-goal)>6&&pics[WS[i].id]&&pics[WS[i].id].ok)delete pics[WS[i].id]}
const asp=w=>w.px[1]/w.px[0];

// ---------------------------------------------------------------- where the camera rests at each stop
// k = screen px per metre; ax,ay = where on the screen the middle of the picture sits (0..1)
function rest(i){const w=WS[i],a=asp(w),wide=W>820,g=w.grow||1;
  if(w.fit==='fill'){const inner=.9,cover=Math.max(W/(w.w*inner),H/(w.w*a*inner)),whole=Math.min(W/w.w,H/(w.w*a)),most=wide?3:w.part==='gal'?1.9:w.part==='world'?2.3:3.7;return{k:Math.min(cover,whole*most),ax:.5,ay:wide||cover<=whole*most?.5:.38,o:aim(w,Math.min(cover,whole*most))}}
  const room=wide?.8:.56;return{k:Math.min(W*(wide?.62:.94)/w.w,H*room/(w.w*a))*g,ax:wide?.58:.5,ay:wide?.47:.36,o:[0,0]}}
// which part of a cropped picture to look at: w.foc = [across, down] as shares, kept inside the picture's edges
function aim(w,k){const f=w.foc,h=w.w*asp(w);if(!f)return[0,0];const mx=Math.max(0,(w.w*.92-W/k)/2),my=Math.max(0,(h*.92-H/k)/2),low=W>820?0:H*.26/k;   // a phone's lower part is dark behind the words, so the picture may end above it
  return[clamp((f[0]-.5)*w.w,-mx,mx),clamp((f[1]-.5)*h,-my,my+low)]}
// where stop i+1 sits, measured from the middle of stop i, in metres
function step(i){const a=WS[i],b=WS[i+1];if(b.at)return[b.at[0]*a.w,b.at[1]*a.w];const r=b.w/a.w;if(r<.16)return[0,0];
  const gap=.94;return W>H?[(a.w+b.w)/2*gap,0]:[0,(a.w*asp(a)+b.w*asp(b))/2*gap]}
function path(i){const A=rest(i),B=rest(i+1),d0=step(i),d=[d0[0]+B.o[0]-A.o[0],d0[1]+B.o[1]-A.o[1]],w0=W/A.k,w1=W/B.k,rho=1.3,r2=rho*rho,r4=r2*r2,dd=d[0]*d[0]+d[1]*d[1];
  const o={i,A,B,d};
  if(dd<1e-9*w0*w0){const S=Math.log(w1/w0)/rho;o.S=Math.abs(S);o.at=u=>[0,0,w0*Math.exp(rho*u*S)];return o}
  const D=Math.sqrt(dd),b0=(w1*w1-w0*w0+r4*dd)/(2*w0*r2*D),b1=(w1*w1-w0*w0-r4*dd)/(2*w1*r2*D),L=b=>b>0?-Math.log(Math.sqrt(b*b+1)+b):Math.log(Math.sqrt(b*b+1)-b),q0=L(b0),q1=L(b1),S=(q1-q0)/rho,ch=Math.cosh(q0),sh=Math.sinh(q0);
  o.S=Math.abs(S);o.at=u=>{const s=u*S,f=u>=1?1:w0/(r2*D)*(ch*Math.tanh(rho*s+q0)-sh);return[f*d[0],f*d[1],w0*ch/Math.cosh(rho*s+q0)]};return o}
function camera(){const i=clamp(Math.floor(t),0,Math.max(0,N-2)),u=clamp(t-i,0,1);if(!seg||seg.i!==i)seg=path(i);const p=seg.at(u),e=ease(u);
  return{i,u,x:p[0]+seg.A.o[0],y:p[1]+seg.A.o[1],k:W/p[2],ax:mix(seg.A.ax,seg.B.ax,e),ay:mix(seg.A.ay,seg.B.ay,e)}}

// ---------------------------------------------------------------- the dark between: stars above, drifting specks below
const DUST=Array.from({length:190},(_,i)=>{const r=x=>{const s=Math.sin(i*127.1+x*311.7)*43758.5453;return s-Math.floor(s)};return{a:r(1)*6.2832,d:.08+.92*Math.sqrt(r(2)),p:r(3),s:r(4),c:r(5)}});
function dust(lk,px,py){const tiny=ease((t-(iOf('astronaut')+.3))/1.4),R=Math.hypot(W,H)*.75,f=lk*.42;
  for(const s of DUST){let q=s.p+f*(.75+.25*s.s);q-=Math.floor(q);const r=R*s.d*Math.pow(6,q-.62),fade=Math.sin(q*Math.PI),x=W/2+Math.cos(s.a)*r+px*(.02+.05*q),y=H/2+Math.sin(s.a)*r+py*(.02+.05*q);if(x<-30||y<-30||x>W+30||y>H+30)continue;
    const sz=(.45+s.s*1.15)*(1+tiny*(3+s.c*13)*q);c.globalAlpha=fade*(tiny>.5?.05+.09*s.c:.28+.6*s.s*s.s);c.fillStyle=tiny>.5?(s.c>.5?'#ffb7d8':'#a8c4ff'):s.c>.82?'#ffd9b0':s.c>.6?'#b9d0ff':'#fff';c.beginPath();c.arc(x,y,sz,0,6.2832);c.fill()}
  c.globalAlpha=1}
const iOf=id=>WS.findIndex(w=>w.id===id);

// ---------------------------------------------------------------- drawing one wonder at its true size
const ORB=[['Mercury',252.25,4.092339,.387,'#b9a48c'],['Venus',181.98,1.602136,.723,'#f1d9a0'],['Earth',100.46,.985609,1,'#6fb2ff'],['Mars',355.45,.524039,1.524,'#ff7a4d'],['Jupiter',34.4,.083056,5.203,'#e8b98a'],['Saturn',49.94,.033371,9.537,'#f0d79a'],['Uranus',313.23,.011698,19.19,'#9fe6ea'],['Neptune',304.88,.005965,30.07,'#6d8dff']],AU=1.496e11,DAYS=Date.now()/864e5-10957.5;
function solar(x,y,k,al){const gr=Math.max(Math.min(26,k*AU*8),k*AU*.35),g=c.createRadialGradient(x,y,0,x,y,gr);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(.12,'rgba(255,205,110,.75)');g.addColorStop(1,'rgba(255,150,40,0)');
  c.lineWidth=1.3;for(const p of ORB){const r=p[3]*AU*k;if(r<5)continue;const an=-(p[1]+p[2]*DAYS)*Math.PI/180;
    const cg=c.createConicGradient?c.createConicGradient(an,x,y):null;if(cg){cg.addColorStop(0,p[4]);cg.addColorStop(.45,p[4]+'30');cg.addColorStop(1,p[4]+'18');c.strokeStyle=cg}else c.strokeStyle=p[4]+'66';
    c.beginPath();c.arc(x,y,r,0,6.2832);c.stroke()}
  c.fillStyle=g;c.beginPath();c.arc(x,y,gr,0,6.2832);c.fill();
  c.font='700 13px Nunito,system-ui,sans-serif';c.textAlign='left';for(const p of ORB){const r=p[3]*AU*k;if(r<7)continue;const an=-(p[1]+p[2]*DAYS)*Math.PI/180,px=x+Math.cos(an)*r,py=y+Math.sin(an)*r,R=(p[3]>4&&p[3]<12?5.5:p[3]>12?4.5:3.4);
    const h=c.createRadialGradient(px,py,0,px,py,R*4);h.addColorStop(0,p[4]+'88');h.addColorStop(1,p[4]+'00');c.fillStyle=h;c.beginPath();c.arc(px,py,R*4,0,6.2832);c.fill();c.fillStyle=p[4];c.beginPath();c.arc(px,py,R,0,6.2832);c.fill();
    if(r>36){c.globalAlpha=al*clamp((r-36)/30,0,1);c.fillStyle='#fff';c.shadowColor='#000';c.shadowBlur=5;c.fillText(p[0],px+R+7,py+4.5);c.shadowBlur=0;c.globalAlpha=al}}}
function draw(j,x,y,k,now,here,vis){const w=WS[j],dw=w.w*k,dh=dw*asp(w);if(dw<1.2||x+dw/2<-8||y+dh/2<-8||x-dw/2>W+8||y-dh/2>H+8)return false;
  const over=here?1:Math.max(dw/W,dh/H),lim=w.hold||4.5;let al=over>lim?1-ease(Math.log(over/lim)/Math.log(3.2)):1;al*=clamp((dw-1.2)/10,0,1)*vis;if(al<=.004)return false;
  c.globalAlpha=al;
  if(w.live){const[kind,id]=w.live,half=dw/2;
    if(kind==='shade'){if(MG.shade)MG.shade.draw(c,id,x,y,half,id==='hole'?{a:.115+.025*Math.sin(now/9000),b:-.24}:id==='orbital'?{a:shape%5,b:shapeMix}:{});return'busy'}
    if(kind==='planet'){const P=MG.planet;if(P&&P.has(id))P.draw(c,id,x,y,half*.965);return'busy'}
    solar(x,y,k,al);return true}
  const p=pics[w.id];if(!p||!p.ok)return false;const age=clamp((now-p.at)/500,0,1);c.globalAlpha=al*age;
  if(w.glow)c.globalCompositeOperation='screen';   // glowing on black: only the light is added, so no square edge shows
  c.drawImage(here&&hi.id===w.id&&hi.im?hi.im:p.im,x-dw/2,y-dh/2,dw,dh);c.globalCompositeOperation='source-over';return true}

// ---------------------------------------------------------------- something you know, at the same true scale
let ref=null,refA=0,refOn=localGet('magnitude-ref')!=='0';
function localGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function pick(V){const w=WS[Math.round(t)],small=w.fit==='whole'?.15:.24;let best=null,bs=9;for(const r of MG.KNOWN){const f=r[0]/V;if(f<.012||f>(W>820?small:.36)||Math.abs(Math.log(r[0]/w.m))<.06||r[2]===w.id)continue;const s=Math.abs(Math.log(f/.13))+(r[2]==='line'?.35:0);if(s<bs){bs=s;best=r}}return best}
function known(k,on,dt){const V=W/k;if(on&&!ref)ref=pick(V);if(ref){const f=ref[0]/V;if(refA<.02&&!on)ref=null;else if(f<.008||f>.5){if(on)ref=pick(V)}}
  refA+=((on&&ref?1:0)-refA)*Math.min(1,dt*(on?3.5:9));if(!ref||refA<.02)return;
  const s=Math.max(ref[0]*k,1.5),wide=W>820,kind=ref[2],h=kind==='line'?0:kind==='person'?s:s,bx=W-(wide?92:20),by=wide?H-92:hudTop-34;let cx=bx-Math.max(s/2,0),cy=by-h/2;c.globalAlpha=refA;c.save();
  c.shadowColor='rgba(0,0,0,.85)';c.shadowBlur=7;c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=2;c.lineCap='round';
  if(kind==='line'){c.beginPath();c.moveTo(bx-s,by-7);c.lineTo(bx-s,by+7);c.moveTo(bx-s,by);c.lineTo(bx,by);c.moveTo(bx,by-7);c.lineTo(bx,by+7);c.stroke()}
  else if(kind==='person'){const p=s;cx=bx-p*.2;c.beginPath();c.arc(cx,by-p*.925,p*.075,0,6.2832);c.fill();c.lineWidth=p*.085;c.beginPath();c.moveTo(cx-p*.06,by-p*.03);c.lineTo(cx-p*.045,by-p*.46);c.moveTo(cx+p*.06,by-p*.03);c.lineTo(cx+p*.045,by-p*.46);c.stroke();c.lineWidth=p*.15;c.beginPath();c.moveTo(cx,by-p*.5);c.lineTo(cx,by-p*.74);c.stroke();c.lineWidth=p*.055;c.beginPath();c.moveTo(cx-p*.09,by-p*.76);c.lineTo(cx-p*.14,by-p*.44);c.moveTo(cx+p*.09,by-p*.76);c.lineTo(cx+p*.14,by-p*.44);c.stroke()}
  else if(kind==='earth'||kind==='moon'||kind==='sun'){c.shadowBlur=0;const P=MG.planet;if(s>5&&P&&P.has(kind))P.draw(c,kind,cx,cy,s/2);else{c.fillStyle={earth:'#6fb2ff',moon:'#d8d5cc',sun:'#ffcf6b'}[kind];c.beginPath();c.arc(cx,cy,Math.max(s/2,1.5),0,6.2832);c.fill()}}
  else if(kind==='galaxy'){const g=pics.milkyway;if(g&&g.ok){c.globalCompositeOperation='screen';c.drawImage(g.im,cx-s*.62,cy-s*.62,s*1.24,s*1.24);c.globalCompositeOperation='source-over'}else{c.beginPath();c.arc(cx,cy,s/2,0,6.2832);c.stroke()}}
  else{for(const f of kind==='rings'?[1,.64,.32,.17]:[1]){c.beginPath();c.arc(cx,cy,Math.max(s*f/2,1),0,6.2832);c.stroke()}}
  c.shadowBlur=6;c.fillStyle='#fff';c.textAlign='right';c.font='800 14px Nunito,system-ui,sans-serif';c.fillText(ref[1],bx+(wide?2:4),by+24);c.restore();c.globalAlpha=1}

// ---------------------------------------------------------------- words
const sig=x=>{const p=Math.pow(10,Math.floor(Math.log10(x))-1);return Math.round(x/p)*p};
function num(x){x=sig(x);for(const[v,n]of[[1e12,'trillion'],[1e9,'billion'],[1e6,'million']])if(x>=v)return(+(x/v).toPrecision(2)).toLocaleString('en-GB')+' '+n;return(x>=10?Math.round(x):+x.toPrecision(2)).toLocaleString('en-GB')}
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
function len(m){const LY=9.4607e15;if(m>=LY*.095)return num(m/LY)+(sig(m/LY)===1?' light-year':' light-years');if(m>=1e3)return num(m/1e3)+' km';if(m>=1)return num(m)+' m';if(m>=.01)return num(m*100)+' cm';if(m>=1e-3)return num(m*1e3)+' mm';
  for(const[v,n]of[[1e-6,'thousandths'],[1e-9,'millionths'],[1e-12,'billionths'],[1e-15,'trillionths']])if(m>=v)return num(m/v)+' '+n+' of a mm';
  return'10⁻'+String(Math.round(-Math.log10(m))).split('').map(d=>SUP[d]).join('')+' m'}
const REAL={photo:'Real picture',model:'Built from measurements',sim:'Computed from the physics',art:'Best guess, painted'};
function words(i){const w=WS[i],p=PART[w.part];cur=i;document.body.style.setProperty('--z',p.hue);
  $('part').textContent=p.name;$('name').textContent=w.name;$('size').textContent=w.size;$('cap').textContent=w.cap;$('more').textContent=w.more;$('real').textContent=REAL[w.real]+(w.real==='art'&&w.id==='milkyway'?' from star maps':'');
  $('cred').innerHTML=(w.real==='photo'?'Picture: ':'')+(w.url?`<a href="${w.url}" target="_blank" rel="noopener">${esc(w.credit)}</a>`:esc(w.credit))+(w.lic?', '+esc(w.lic):'');
  $('lablink').hidden=!w.lab;if(w.lab)$('lablink').href='lab.html#'+w.lab;$('taphint').hidden=!w.tap;$('taphint').textContent=w.tap||'';
  $('up').disabled=i===0;$('down').disabled=i===N-1;document.title=intro?'Magnitude: the wonders, at true scale':w.name+' · Magnitude';
  for(const a of $('rail').children)if(a.dataset.i!=null)a.classList.toggle('on',+a.dataset.i===i);$('prog').style.transform=`scaleX(${i/(N-1)})`;measureHud()}
function measureHud(){hudTop=$('hud').getBoundingClientRect().top}
let vwText='';
function hud(cam,now){const near=Math.round(t),off=Math.abs(t-near);if(near!==cur){words(near);$('hud').classList.remove('open');$('morebtn').setAttribute('aria-expanded','false');$('morebtn').textContent='Tell me more';ref=null;refA=0}
  $('words').style.opacity=intro?0:clamp(1-(off-.05)/.2,0,1);const s='This view is '+len(W/cam.k)+' wide';if(s!==vwText&&(frame%3===0||off<.01)){vwText=s;$('vw').textContent=s}}

// ---------------------------------------------------------------- the frame
function resize(){W=MG.W=innerWidth;H=MG.H=innerHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);seg=null;measureHud()}
function limits(){const w=WS[Math.round(t)],R=rest(Math.round(t)),dw=w.w*R.k*z,dh=dw*asp(w);return[Math.max(0,(dw*.93-W)/2)+(z>1.02?W*.12:0),Math.max(0,(dh*.93-H)/2)+(z>1.02?H*.12:0)]}
function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000||.016);last=now;frame++;if(document.hidden)return;
  // fly: a spring that starts and stops softly; long hops go faster
  const gapT=goal-t;if(calm.matches&&!drag&&Math.abs(gapT)>1e-4){t=goal;vel=0}
  else{const S=seg?seg.S:2,om=3.1*clamp(Math.sqrt(2.6/S),.62,1.15),far=Math.abs(gapT)>1.6;if(drag&&drag.mode==='fly'){t+=(goal-t)*Math.min(1,dt*16);vel=0}
    else if(far){const vmax=clamp(Math.abs(gapT)*1.25,2.2,9);vel+=(Math.sign(gapT)*vmax-vel)*Math.min(1,dt*3);t+=vel*dt}
    else{vel+=(gapT*om*om-2*om*vel)*dt;t+=vel*dt}}
  if(Math.abs(goal-t)<4e-4&&Math.abs(vel)<.004){t=goal;vel=0;settled+=dt}else settled=0;t=clamp(t,0,N-1);
  const near=Math.round(t),w=WS[near];need(near);need(Math.round(goal));if(settled>.05||Math.abs(goal-t)<1.2){need(near+1);need(near-1)}if(settled>.8)need(near+2);if(frame%240===0)tidy();
  if(settled===0&&zGoal!==1&&Math.abs(goal-t)>.02){zGoal=1;panGoal=[0,0]}
  z+=(zGoal-z)*Math.min(1,dt*7);if(Math.abs(z-zGoal)<.0005)z=zGoal;const lim=limits();for(const a of[0,1]){panGoal[a]=clamp(panGoal[a],-lim[a],lim[a]);pan[a]+=(panGoal[a]-pan[a])*Math.min(1,dt*(drag?22:8))}
  const cam=camera(),still=ease(settled/2.5),breath=calm.matches||z>1.01?0:still;
  const kk=cam.k*z*(1+.03*breath*(1-Math.cos(settled*.11))/2*2),dx=pan[0]+breath*lim[0]*.3*Math.sin(settled*.09),dy=pan[1]+breath*lim[1]*.22*Math.sin(settled*.07);
  c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#04030a';c.fillRect(0,0,W,H);dust(Math.log2(cam.k)%1e4,dx,dy);if(MG.planet)MG.planet.tick();
  const zoomShift=z>1?1:0,CX=mix(W*cam.ax,W/2,0)+dx,CY=H*cam.ay+dy;let busy=false,at=[0,0];const items=[];
  let ox=-cam.x,oy=-cam.y;items.push([cam.i,ox,oy]);let fx=ox,fy=oy;for(let j=cam.i;j<Math.min(N-1,cam.i+2);j++){const d=step(j);fx+=d[0];fy+=d[1];if(j===cam.i&&cam.u>.999){fx=-seg.B.o[0];fy=-seg.B.o[1]}items.push([j+1,fx,fy])}
  fx=ox;fy=oy;for(let j=cam.i-1;j>=Math.max(0,cam.i-2);j--){const d=step(j);fx-=d[0];fy-=d[1];items.unshift([j,fx,fy])}
  const away=ease((Math.abs(t-near)-.012)/.13);   // the neighbours step back once we have arrived
  for(const[j,mx,my]of items){const r=draw(j,CX+mx*kk,CY+my*kk,kk,now,j===near&&settled>0,j===near?1:away);if(r==='busy')busy=true}
  if(MG.shade)MG.shade.tick(now,busy);
  if(settled>.6&&w.hi&&(z>1.25||w.w*kk*dpr>w.px[0]*1.35))sharp(w);if(hi.id&&hi.id!==w.id&&hi.id!==WS[Math.round(goal)].id){hi.id=null;hi.im=null}
  known(kk,refOn&&!intro&&!bare&&settled>.5&&(W>820||!$('hud').classList.contains('open')),dt);
  if(shapeMix>0||shapeGo){shapeMix+=dt/1.4;shapeGo=true;if(shapeMix>=1){shapeMix=0;shapeGo=false;shape=(shape+1)%5}}
  if(playing&&settled>0&&now>playAt){if(near>=N-1)play(false);else{go(near+1);playAt=now+7600}}
  hud({k:kk},now)}
let shapeGo=false;

// ---------------------------------------------------------------- going places
function go(i,push=true){i=clamp(i,0,N-1);if(intro){intro=false;document.body.classList.remove('intro')}if(Math.abs(i-goal)>5)for(let j=Math.max(0,i-1);j<=Math.min(N-1,i+1);j++)need(j);
  goal=i;zGoal=1;panGoal=[0,0];if(push)history.replaceState(null,'','#'+WS[i].id);$('say').textContent=WS[i].name+'. '+WS[i].size+'. '+WS[i].cap;$('hint').classList.add('gone')}
function play(on){playing=on;playAt=performance.now()+(on?1500:0);$('play').classList.toggle('on',on);$('play').setAttribute('aria-label',on?'Stop flying by itself':'Sit back and fly by itself')}
function nudge(d){play(false);go(Math.round(goal)+d)}
function zoomTo(nz,x,y){const w=WS[Math.round(t)],top=w.deep||Math.max(4,(w.hi?4000:w.px[0])/Math.max(300,w.w*rest(Math.round(t)).k)*2.4);nz=clamp(nz,1,top);const R=rest(Math.round(t)),cx=W*R.ax,cy=H*R.ay,f=nz/zGoal;
  panGoal=[(x-cx)*(1-f)+panGoal[0]*f,(y-cy)*(1-f)+panGoal[1]*f];zGoal=nz;if(nz<=1.001){zGoal=1;panGoal=[0,0]}document.body.classList.toggle('close',zGoal>1.01)}

const ptr=new Map();let drag=null,pinch=null,tapT=0,wheelT=0,wheelAcc=0,coolT=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(playing)play(false);
  if(ptr.size===1)drag={x:e.clientX,y:e.clientY,t0:goal,p0:[...panGoal],mode:null,at:performance.now(),type:e.pointerType};
  else if(ptr.size===2){if(drag&&drag.mode==='fly')goal=Math.round(goal);const[a,b]=[...ptr.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:zGoal,m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};drag=null}});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&ptr.size>=2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];zoomTo(pinch.z*d/pinch.d,m[0],m[1]);panGoal[0]+=m[0]-pinch.m[0];panGoal[1]+=m[1]-pinch.m[1];pinch.m=m;return}
  if(!drag||intro)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.mode){if(Math.hypot(dx,dy)<9)return;drag.mode=zGoal>1.01||drag.type==='mouse'?'pan':'fly'}
  if(drag.mode==='pan')panGoal=[drag.p0[0]+dx,drag.p0[1]+dy];
  else{const go1=Math.abs(dy)>=Math.abs(dx)?-dy/(H*.5):-dx/(W*.8);drag.v=go1;goal=clamp(drag.t0+clamp(go1,-1.1,1.1),0,N-1)}});
function lift(e){ptr.delete(e.pointerId);if(pinch){if(ptr.size<2)pinch=null;return}if(!drag)return;const d=drag;drag=null;
  if(d.mode==='fly'){const quick=performance.now()-d.at<350,m=d.v||0;go(Math.round(d.t0)+(Math.abs(m)>(quick?.045:.22)?Math.sign(m):0));return}
  if(d.mode||e.type==='pointercancel'||intro)return;const now=performance.now();
  if(now-tapT<300){tapT=0;clearTimeout(lift.h);zoomTo(zGoal>1.3?1:2.6,e.clientX,e.clientY);return}
  tapT=now;lift.h=setTimeout(()=>{if(WS[Math.round(t)].tap){if(!shapeGo)shapeGo=true}else{bare=!bare;document.body.classList.toggle('bare',bare)}},300)}
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
cv.addEventListener('wheel',e=>{e.preventDefault();if(intro)return begin();const now=performance.now(),d=e.deltaMode===1?e.deltaY*32:e.deltaY;if(playing)play(false);
  if(e.ctrlKey||zGoal>1.01){zoomTo(zGoal*Math.exp(-d*(e.ctrlKey?.01:.0018)),e.clientX,e.clientY);coolT=now+450;return}if(now<coolT)return;
  if(now-wheelT>220)wheelAcc=0;wheelT=now;wheelAcc+=d;if(Math.abs(wheelAcc)>=60&&now-(tick.w||0)>360){tick.w=now;const s=Math.sign(wheelAcc);wheelAcc=0;if(Math.abs(goal-t)<1.7)go(Math.round(goal)+s)}},{passive:false});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest('input'))return;const k=e.key;
  if(intro&&(k==='Enter'||k===' ')&&!e.target.closest('button,a')){begin();e.preventDefault();return}if(e.target.closest('button,a')&&(k===' '||k==='Enter'))return;
  if(['ArrowDown','ArrowRight','PageDown',' ','j'].includes(k)){intro?begin():nudge(1);e.preventDefault()}else if(['ArrowUp','ArrowLeft','PageUp','k'].includes(k)){nudge(-1);e.preventDefault()}
  else if(k==='Home'){play(false);go(0)}else if(k==='End'){play(false);go(N-1)}else if(k==='+'||k==='=')zoomTo(zGoal*1.6,W/2,H/2);else if(k==='-')zoomTo(zGoal/1.6,W/2,H/2);else if(k==='Escape')zoomTo(1,W/2,H/2);else if(k==='g')openAll();else if(k==='p')play(!playing)});

// ---------------------------------------------------------------- buttons, menu, start
function begin(){go(0)}
function openAll(){$('all').showModal();const a=$('all').querySelector(`[data-i="${Math.round(goal)}"]`);if(a)a.scrollIntoView({block:'center'})}
function build(){$('rail').innerHTML=WS.map((w,i)=>`${i===0||WS[i-1].part!==w.part?`<i style="--h:${PART[w.part].hue}"></i>`:''}<button data-i="${i}" style="--h:${PART[w.part].hue}" aria-label="${esc(w.name)}"><span>${esc(w.name)}</span></button>`).join('');
  $('rail').onclick=e=>{const b=e.target.closest('button');if(b){play(false);go(+b.dataset.i)}};
  const runs=[];WS.forEach((w,i)=>{const r=runs[runs.length-1];if(r&&r.p===w.part)r.l.push(i);else runs.push({p:w.part,l:[i]})});
  const seen=[];for(const p of MG.PARTS){const l=WS.map((w,i)=>i).filter(i=>WS[i].part===p.id);if(l.length)seen.push([p,l])}
  $('tiles').innerHTML=seen.map(([p,l])=>`<h3 style="--h:${p.hue}">${esc(p.name)}</h3><div class="grid">${l.map(i=>`<button data-i="${i}" class="tile"><img src="assets/wonder/t/${WS[i].id}.webp" alt="" loading="lazy" width="360" height="240"><b>${esc(WS[i].name)}</b><small>${esc(WS[i].size)}</small></button>`).join('')}</div>`).join('');
  $('tiles').onclick=e=>{const b=e.target.closest('.tile');if(b){$('all').close();play(false);go(+b.dataset.i)}};
  $('credlist').innerHTML=WS.map(w=>`<li><b>${esc(w.name)}</b> ${w.url?`<a href="${w.url}" target="_blank" rel="noopener">${esc(w.credit)}</a>`:esc(w.credit)}${w.lic?'. '+esc(w.lic):''}</li>`).join('')}
$('begin').onclick=begin;$('browse').onclick=openAll;$('allbtn').onclick=openAll;$('up').onclick=()=>nudge(-1);$('down').onclick=()=>nudge(1);
$('surprise').onclick=()=>{let i;do i=Math.floor(Math.random()*N);while(i===Math.round(goal));go(i)};
$('play').onclick=()=>{const on=!playing;play(on);if(on&&intro)begin()};$('near').onclick=()=>zoomTo(zGoal>1.01?1:2.6,W/2,H*.45);
$('morebtn').onclick=()=>{const o=$('hud').classList.toggle('open');$('morebtn').setAttribute('aria-expanded',o);$('morebtn').textContent=o?'Less':'Tell me more';setTimeout(measureHud,20)};
$('refbtn').onclick=()=>{refOn=!refOn;$('refbtn').setAttribute('aria-pressed',refOn);try{localStorage.setItem('magnitude-ref',refOn?'1':'0')}catch(e){}};$('refbtn').setAttribute('aria-pressed',refOn);
$('credbtn').onclick=()=>$('credits').showModal();for(const d of document.querySelectorAll('dialog')){d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.shut'))d.close()})}
addEventListener('resize',resize);if(document.fonts)document.fonts.ready.then(()=>setTimeout(measureHud,50));
addEventListener('hashchange',()=>{const i=iOf(location.hash.slice(1));if(i>=0&&i!==Math.round(goal))go(i,false)});
MG.lightDir=[-.7,.3,.65];build();resize();
const h=location.hash.slice(1),i0=iOf(h);if(i0>=0){t=goal=i0;go(i0,false)}else{intro=true;document.body.classList.add('intro');t=goal=iOf('cliffs')}
MG.voyage={go:id=>go(typeof id==='number'?id:iOf(id)),jump:id=>{if(intro)go(0);t=goal=typeof id==='number'?id:iOf(id);vel=0;seg=null},set:x=>{t=goal=x;vel=0},state:()=>({t,goal,settled,z,cur:WS[cur]&&WS[cur].id,hi:hi.id&&!!hi.im}),len,rest,path};
document.body.classList.add('ready');requestAnimationFrame(tick);
})();
