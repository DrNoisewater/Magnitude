/* Magnitude: zoom engine, layout, and interface. */
(function(){
const MG=window.MG,{clamp,TAU}=MG.util,D=MG.draw,ART=MG.art;
const $=id=>document.getElementById(id);
const cv=$('cv'),c=cv.getContext('2d'),ovc=$('ov'),ov=ovc.getContext('2d');MG.ov=ov;MG.mainCtx=c;
const GL=!!MG.fx;if(GL)document.body.classList.add('gl');let vz=0,zPrev=0,titled=null,steadyAt=0,steadyObj=null;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- numbers in plain words ----------
const SUP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const sup=n=>String(n).split('').map(ch=>SUP[ch]||ch).join('');
const nice=x=>x>=1000?Math.round(x).toLocaleString('en-US'):String(+x.toPrecision(x>=100?3:2));
function fmt(m){const ly=9.4607e15;
  if(m>=ly*1e9)return nice(m/ly/1e9)+' billion light-years';if(m>=ly*1e6)return nice(m/ly/1e6)+' million light-years';
  if(m>=ly*0.5)return nice(m/ly)+' light-years';if(m>=1e12)return nice(m/1e12)+' billion km';if(m>=1e9)return nice(m/1e9)+' million km';
  if(m>=1e3)return nice(m/1e3)+' km';if(m>=1)return nice(m)+' m';if(m>=1e-2)return nice(m*100)+' cm';if(m>=1e-3)return nice(m*1e3)+' mm';
  if(m>=1e-6)return nice(m*1e6)+' µm';if(m>=1e-9)return nice(m*1e9)+' nm';if(m>=1e-12)return nice(m*1e12)+' pm';if(m>=1e-15)return nice(m*1e15)+' fm';
  const e=Math.floor(Math.log10(m)),k=+(m/10**e).toPrecision(2);return(k===1?'':k+' × ')+'10'+sup(e)+' m'}
function times(n){if(n<1000)return nice(n);const words=[[1e12,'trillion'],[1e9,'billion'],[1e6,'million'],[1e3,'thousand']];
  const e=Math.round(Math.log10(n));if(e>14)return'a 1 with '+e+' zeros';for(const[v,w]of words)if(n>=v){const k=n/v;return(k<10?+k.toPrecision(2):Math.round(k).toLocaleString('en-US'))+' '+w}}
MG.fmt=fmt;

// names used when counting ("109 Earths")
const NICK={milkyway:['Milky Way','Milky Ways'],solar:['Solar System','Solar Systems'],au:['Earth–Sun trip','Earth–Sun trips'],lightyear:['light-year','light-years'],
 sun:['Sun','Suns'],earth:['Earth','Earths'],moon:['Moon','Moons'],everest:['Everest','Everests'],human:['you','people like you'],ant:['ant','ants'],sand:['sand grain','sand grains'],
 hair:['hair','hairs'],ridges:['ridge','ridges'],redcells:['red blood cell','red blood cells'],bacteria:['bacterium','bacteria'],virus:['virus','viruses'],dna:['DNA strand','DNA strands'],
 water:['water molecule','water molecules'],atom:['atom','atoms'],nucleus:['nucleus','nuclei'],proton:['proton','protons'],quark:['quark','quarks'],planck:['Planck length','Planck lengths']};
const nick=(o,n)=>(NICK[o.id]||[o.name,o.name])[n===1?0:1];

// ---------- objects and layout ----------
const O=MG.OBJECTS.map(o=>({...o,w:o.w||o.size,h:o.h||o.w||o.size}));
O.forEach(o=>{o.fit=Math.max(o.w,o.h)});O.sort((a,b)=>b.fit-a.fit);
const byId={};O.forEach((o,i)=>{byId[o.id]=o;o.i=i});MG.byId=byId;
const FIT=0.62;O.forEach(o=>o.zf=Math.log10(o.fit/FIT));
const N=O.length,ZMAX=O[0].zf+0.35,ZMIN=O[N-1].zf-0.6;
// d[k]: offset (metres) from object k to object k+1. Positions are only ever summed locally, so 60 powers of ten never meet in one number.
const d=[];for(let k=0;k<N-1;k++){const a=O[k],b=O[k+1];
  if(b.in){const ci=byId[b.in].i;let sx=0,sy=0;for(let i=ci;i<k;i++){sx+=d[i][0];sy+=d[i][1]}const w=byId[b.in].w;d.push([b.at[0]*w-sx,b.at[1]*w-sy])}
  else d.push([a.w/2+b.w/2+Math.max(b.w*.35,a.w*.06),0])}

// ---------- images ----------
MG.img={};const CAL={g_milkyway:{d:.9},g_saturn:{d:.94},g_andromeda:{d:1}};
// Find where the round body sits inside a photo (so disk size matches the real size).
function calibrate(id,im){const n=256,k=MG.util.canvas(n),x=k.getContext('2d',{willReadFrequently:true});const s=n/Math.max(im.width,im.height);const w=Math.round(im.width*s),h=Math.round(im.height*s);
  x.drawImage(im,0,0,w,h);const px=x.getImageData(0,0,w,h).data;const col=new Array(w).fill(0),row=new Array(h).fill(0);let rs=0,gs=0,bs=0,cnt=0;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4,l=.3*px[o]+.59*px[o+1]+.11*px[o+2];if(l>38){col[i]++;row[j]++;rs+=px[o];gs+=px[o+1];bs+=px[o+2];cnt++}}
  const need=Math.max(2,w*.02);let x0=col.findIndex(v=>v>=need),x1=w-1-[...col].reverse().findIndex(v=>v>=need),y0=row.findIndex(v=>v>=need),y1=h-1-[...row].reverse().findIndex(v=>v>=need);
  if(x0<0||y0<0){x0=0;x1=w-1;y0=0;y1=h-1}
  const dw=x1-x0+1,dh=y1-y0+1,dd=Math.max(dw,dh);let ccx=(x0+x1+1)/2,ccy=(y0+y1+1)/2;
  if(dh<dd*.97)ccy=y0<=1?y1+1-dd/2:y0+dd/2;if(dw<dd*.97)ccx=x0<=1?x1+1-dd/2:x0+dd/2; // disk cut off at an edge
  CAL[id]={cx:ccx/w,cy:ccy/h,d:dd/w,avg:cnt?`rgb(${rs/cnt|0},${gs/cnt|0},${bs/cnt|0})`:'#888'}}
const GLOWED={};
MG.glowed=id=>{if(GLOWED[id])return GLOWED[id];const im=MG.img[id];if(!im)return null;const k=document.createElement('canvas');k.width=im.width;k.height=im.height;const x=k.getContext('2d');x.drawImage(im,0,0);
  x.globalCompositeOperation='destination-in';const r=Math.max(k.width,k.height)/2,g=x.createRadialGradient(k.width/2,k.height/2,r*.62,k.width/2,k.height/2,r*.98);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,k.width,k.height);return GLOWED[id]=k};
const want=[...new Set(MG.OBJECTS.map(o=>o.img).filter(Boolean).concat(['andromeda','deepfield']))];
for(const id of want){const im=new Image();im.decoding='async';im.onload=()=>{MG.img[id]=im;if(byId[id]?.look==='disk'||['sun','earth','moon','mars','jupiter'].includes(id))calibrate(id,im);if(shown&&shown.img===id)thumb(shown)};im.src=`assets/img/${id}.webp`}

// ---------- drawing an object by look ----------
function drawDisk(c,o,x,y,dd){if(MG.planet&&MG.planet.has(o.id)){MG.planet.draw(c,o.id,x,y,dd/2);return}const im=MG.img[o.img],r=dd/2;
  if(o.id==='sun'){D.glow(c,x,y,r*1.5,'rgba(255,190,90,.55)','rgba(255,140,40,0)');}
  if(!im||!CAL[o.img]){D.ball(c,x,y,r,o.col);return}
  const k=CAL[o.img],s=dd/k.d;const iw=s,ih=s*im.height/im.width;
  const far=Math.hypot(Math.max(Math.abs(x),Math.abs(MG.W-x)),Math.max(Math.abs(y),Math.abs(MG.H-y)));
  c.save();if(far>r){c.beginPath();c.arc(x,y,r*1.004,0,TAU);c.clip()}
  MG.sprite(c,im,x+(.5-k.cx)*iw,y+(.5-k.cy)*ih,iw,ih,MG.W,MG.H);c.restore();
  if(o.id==='earth'&&r>8){const g=c.createRadialGradient(x,y,r*.96,x,y,r*1.06);g.addColorStop(0,'rgba(120,180,255,.0)');g.addColorStop(.5,'rgba(120,180,255,.35)');g.addColorStop(1,'rgba(120,180,255,0)');c.fillStyle=g;D.circle(c,x,y,r*1.06);c.fill()}}
MG.drawDisk=drawDisk;
function drawGlow(c,o,x,y,pw){const g=MG.glowed(o.img);if(!g){D.glow(c,x,y,pw/2,o.col.replace('#','#'),'rgba(0,0,0,0)');D.glow(c,x,y,pw*.25,'rgba(255,255,255,.6)');return}
  const k=CAL['g_'+o.img]||{d:1},w=pw/k.d;c.globalCompositeOperation='lighter';MG.sprite(c,g,x,y,w,w*g.height/g.width,MG.W,MG.H);c.globalCompositeOperation='source-over'}
function drawLens(c,o,x,y,pw){const r=pw/2,im=MG.img[o.img];if(pw<3){D.ball(c,x,y,Math.max(1,r),o.col);return}
  c.save();D.circle(c,x,y,r);c.clip();c.fillStyle='#0a1422';c.fillRect(x-r,y-r,pw,pw);
  if(im){const s=pw/Math.min(im.width,im.height);MG.sprite(c,im,x,y,im.width*s,im.height*s,MG.W,MG.H)}else if(ART[o.id])ART[o.id](c,x,y,pw,pw,performance.now()/1000,o);else{D.glow(c,x,y,r,o.col)}
  const v=c.createRadialGradient(x,y,r*.7,x,y,r);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,10,25,.55)');c.fillStyle=v;c.fillRect(x-r,y-r,pw,pw);c.restore();
  c.strokeStyle='rgba(170,225,255,.55)';c.lineWidth=Math.min(3,1+pw/400);D.circle(c,x,y,r);c.stroke();
  if(pw>150&&pw<MG.W*3){const m=o.w*.28,e=10**Math.floor(Math.log10(m)),L=[5,2,1].map(f=>f*e).find(v=>v<=m),lp=L/o.w*pw;const bx=x-lp/2,by=y+r*.78;
    c.fillStyle='rgba(0,0,0,.5)';c.fillRect(bx-6,by-15,lp+12,24);c.fillStyle='#fff';c.fillRect(bx,by,lp,2.5);D.text(c,fmt(L),x,by-7,11,'#fff',undefined,700)}}
function drawThing(c,o,x,y,pw,ph,t){switch(o.look){case'disk':return drawDisk(c,o,x,y,pw);case'glow':return drawGlow(c,o,x,y,pw);case'lens':return drawLens(c,o,x,y,pw);
  case'span':return ART.span(c,x,y,pw,ph,t,o);case'mark':return(ART[o.id]||ART.mark)(c,x,y,pw,ph,t,o);default:return ART[o.id]&&ART[o.id](c,x,y,pw,ph,t,o)}}
MG.drawThing=drawThing;

// ---------- state ----------
let z=byId.human.zf,tz=null,W=0,H=0,M=0,cx=0,cy=0,dpr=1,last=performance.now(),shown=null,focusAt=0,drawn=[];
const tour={on:false,key:null,i:0,auto:false,hold:0};

// ---------- background ----------
const BG=[[28,[3,3,10],[1,1,4]],[7,[3,5,16],[1,2,7]],[5,[10,22,48],[3,7,18]],[0,[16,34,66],[5,11,26]],[-2.5,[8,34,46],[2,12,18]],[-6,[18,18,50],[5,5,18]],
  [-9.5,[28,12,46],[8,3,16]],[-14,[34,8,32],[8,2,10]],[-19,[8,5,18],[2,1,5]],[-36,[0,0,0],[0,0,0]]];
function bgAt(z){for(let i=0;i<BG.length-1;i++){const[z0,a0,b0]=BG[i],[z1,a1,b1]=BG[i+1];if(z<=z0&&z>=z1){const f=(z0-z)/(z0-z1),m=(p,q)=>p.map((v,k)=>Math.round(v+(q[k]-v)*f));return[m(a0,a1),m(b0,b1)]}}return[[0,0,0],[0,0,0]]}
const DUST=Array.from({length:180},(_,i)=>{const R=MG.util.rng(100+i);const a=R()*TAU,dd=.08+R()*1.1;return[Math.cos(a)*dd,Math.sin(a)*dd,R()*2,R()]});
const STARS=Array.from({length:420},(_,i)=>{const R=MG.util.rng(900+i);return[R(),R(),R()*1.3+.3,R()*TAU]});
function background(t){const[top,bot]=bgAt(z);c.clearRect(0,0,W,H);const sky=GL?clamp((z-5.3)/1.7,0,1):0;const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgb(${top})`);g.addColorStop(1,`rgb(${bot})`);c.globalAlpha=1-sky;c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=1;
  const sa=GL?0:clamp((z-5.5)/2,0,1);if(sa>0)for(const[x,y,s,ph]of STARS){c.fillStyle=`rgba(225,232,255,${sa*(.3+.3*Math.sin(t*1.3+ph))*s/1.6})`;c.fillRect(x*W,y*H,s,s)}
  // dust that streams past as you zoom: the feeling of moving through ×10 steps
  const tint=z>5?'220,230,255':z>-1?'180,220,255':z>-8?'140,240,220':z>-19?'255,160,220':'190,160,255';
  for(const[ux,uy,ph,sz]of DUST){const e=((ph-z*0.9)%2+2)%2-1,s=10**e;const px=cx+ux*M*s,py=cy+uy*M*s;if(px<-20||px>W+20||py<-20||py>H+20)continue;
    const a=Math.sin((e+1)/2*Math.PI)*.33;c.fillStyle=`rgba(${tint},${a})`;const r=(.5+sz*1.6)*(0.6+s*.5);c.beginPath();c.arc(px,py,r,0,TAU);c.fill()}}

// ---------- layout per frame ----------
function bracket(){if(z>=O[0].zf)return[0,0];if(z<=O[N-1].zf)return[N-1,0];let k=0;while(k<N-1&&O[k+1].zf>z)k++;const t=(O[k].zf-z)/(O[k].zf-O[k+1].zf);return[k,t]}
const ease=t=>t*t*t*(t*(t*6-15)+10);
function frameLayout(){const[k,t]=bracket();const P=new Array(N);P[k]=[0,0];
  for(let j=k+1;j<Math.min(N,k+9);j++)P[j]=[P[j-1][0]+d[j-1][0],P[j-1][1]+d[j-1][1]];
  for(let j=k-1;j>=Math.max(0,k-7);j--)P[j]=[P[j+1][0]-d[j][0],P[j+1][1]-d[j][1]];
  const e=ease(t),cam=k<N-1?[d[k][0]*e,d[k][1]*e]:[0,0];return{k,P,cam}}

// ---------- main loop ----------
function resize(){dpr=Math.min(devicePixelRatio||1,GL?2:3);W=innerWidth;H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ovc.width=cv.width;ovc.height=cv.height;MG.W=W;MG.H=H}
addEventListener('resize',resize);resize();
function viewport(){const head=$('top').getBoundingClientRect().bottom+8;let bottom=H;
  if(W<900){bottom=Math.min(H-120,$('dock').getBoundingClientRect().top-6)}const right=W<900?W-56:W-90,left=W<900?8:440;
  const avH=Math.max(160,bottom-head);if(W<900){cx=W/2-16;cy=head+avH/2;M=Math.max(150,Math.min(right-left,avH))}else{cx=(left+right)/2;cy=H/2;M=Math.min(right-left,H-170)}}

function frame(now){const dt=Math.min(.05,(now-last)/1000),t=now/1000;last=now;
  if(tz!==null){const dz=tz-z;if(reduce||Math.abs(dz)<1e-3){z=tz;tz=null}else{const rate=clamp(Math.abs(dz)*2.2,.5,14);z+=Math.sign(dz)*Math.min(Math.abs(dz),rate*dt)}}
  tourTick(dt);viewport();if(MG.planet)MG.planet.tick();vz+=((z-zPrev)/Math.max(dt,1e-3)-vz)*.25;zPrev=z;
  ov.setTransform(dpr,0,0,dpr,0,0);ov.clearRect(0,0,W,H);
  c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';background(t);
  const{k,P,cam}=frameLayout(),scale=M/10**z,diag=Math.hypot(W,H);drawn=[];const labels=[];
  // focus: the thing whose best-fit zoom is closest
  let f=O[0],bd=1e9;for(const o of O){const q=Math.abs(o.zf-z);if(q<bd){bd=q;f=o}}
  if(!tour.on&&f!==shown)showCard(f);
  for(let j=Math.max(0,k-7);j<Math.min(N,k+9);j++){const o=O[j],p=P[j];if(!p)continue;
    const x=cx+(p[0]-cam[0])*scale,y=cy+(p[1]-cam[1])*scale,pw=o.w*scale,ph=o.h*scale,fp=o.fit*scale;
    if(fp<1.2){if(j<=k+3&&x>-5&&x<W+5&&y>-5&&y<H+5){c.fillStyle=o.col;c.globalAlpha=.7;c.beginPath();c.arc(x,y,1.3,0,TAU);c.fill();c.globalAlpha=1}continue}
    if(x+fp<-50||x-fp>W+50||y+fp<-50||y-fp>H+50)continue;
    let a=1;const inside=Math.abs(cx-x)<pw/2&&Math.abs(cy-y)<ph/2,fd=o.fade||[3,9];if((inside||o.look==='span')&&fp>fd[0]*diag)a=1-clamp((fp/diag-fd[0])/(fd[1]-fd[0]),0,1);
    if((o.in||o.fadein)&&o.look!=='mark')a*=o.look==='lens'?clamp((fp-130)/90,0,1):clamp((fp-24)/50,0,1);
    if(o.id==='betel'&&shown&&shown.id!=='betel'&&shown.id!=='solar')a*=.55;
    if(a<=.01)continue;c.globalAlpha=a;drawThing(c,o,x,y,pw,ph,t);c.globalAlpha=1;
    drawn.push([o,x,y,fp/2]);
    if(fp>22&&fp<M*1.7&&a>.5&&o.look!=='mark')labels.push([o,x,y,pw,ph]);
    else if(fp>=M*1.7&&a>.5&&!inside&&o.look!=='span'&&o.look!=='mark'){const ex=x+pw/2;if(x<0&&ex>30&&ex<W*.62)D.text(c,'← '+o.name+' ('+fmt(o.size)+')',ex+10,Math.max(cy-M*.36,150),13,'rgba(235,240,255,.85)','left',700)}}
  countRow(t,P,cam,scale);
  drawLabels(labels);
  if(GL)MG.fx.render(cv,z,reduce?0:vz,t,{sky:1,cx:cx/W,cy:cy/H,bloom:.6});
  titleCard(f,now);hud();requestAnimationFrame(frame)}
function titleCard(f,now){if(f!==steadyObj){steadyObj=f;steadyAt=now}const settled=tz===null&&now-steadyAt>650&&Math.abs(f.zf-z)<.3;
  if(settled&&f!==titled&&W>=900){titled=f;const el=$('title');el.querySelector('.t1').textContent=f.name.replace(/^(The|A|An) /,'');el.querySelector('.t2').textContent=(f.less?'less than ':'')+fmt(f.size)+(f.note?' '+f.note:'');
    const nm=el.querySelector('.t1').textContent,avail=W>=900?W-90-450:W-70;el.querySelector('.t1').style.fontSize=clamp(avail/(nm.length*.98+.4),22,68)+'px';el.style.left=cx+'px';el.classList.remove('go');void el.offsetWidth;el.classList.add('go')}}

// "109 Earths fit across": draw the smaller thing over and over, at true size, across the bigger one
function countRow(t,P,cam,scale,c0){const F=shown;if(!F||!F.vs||F.norow)return;const V=byId[F.vs];if(!V)return;const n=F.size/V.size;if(n<1.6||n>160)return;const p=P[F.i];if(!p)return;
  const x=cx+(p[0]-cam[0])*scale,y=cy+(p[1]-cam[1])*scale,L=F.size*scale;if(L<90||L>M*2.2)return;
  const vs=V.size*scale,count=Math.ceil(n-0.05),prog=reduce?1:clamp((performance.now()-focusAt-500)/1600,0,1);const show=Math.ceil(count*prog);if(!show)return;
  const x0=x-L/2;c.save();
  c.beginPath();c.rect(x0-1,-1e4,L+2,2e4);c.clip();
  for(let i=0;i<show;i++){const ix=x0+vs*(i+.5);if(ix<-vs||ix>W+vs)continue;
    if(V.look==='span'){c.fillStyle=i%2?'rgba(255,230,140,.95)':'rgba(255,160,90,.95)';c.fillRect(ix-vs/2,y-2,vs,4)}
    else if(V.look==='disk'&&vs>=3)drawDisk(c,V,ix,y,vs);
    else if(vs>=10&&V.look==='art'){drawThing(c,V,ix,y,V.w*scale,V.h*scale,t)}
    else{D.ball(c,ix,y,Math.max(1,vs/2),V.col)}}
  const nn=n<10?+n.toFixed(1):Math.round(n);const msg=`${nn} ${nick(V,nn)} ${F.look==='span'?'fit in the gap':'fit across'}`;
  c.font='800 14px Nunito,system-ui,sans-serif';const tw=c.measureText(msg).width+22,ty=W<900?Math.max(14,y-Math.max(vs,F.h*scale/2)-26):Math.min(H-24,y+Math.max(vs,F.h*scale/2)+46);const bx=clamp(x,tw/2+6,W-tw/2-6);
  c.restore();{const c=ov;c.save();c.globalAlpha=prog;c.fillStyle='rgba(255,210,110,.95)';c.beginPath();c.roundRect(bx-tw/2,ty-13,tw,26,13);c.fill();c.fillStyle='#231400';c.textAlign='center';c.textBaseline='middle';c.fillText(msg,bx,ty+1);c.restore()}}

function drawLabels(list){const c=ov;const boxes=[];list.sort((a,b)=>(b[0]===shown)-(a[0]===shown));
  for(const[o,x,y,pw,ph]of list){const isF=o===shown;const ly=o.look==='span'?y-18:y+Math.max(ph,o.look==='disk'||o.look==='lens'?pw:0)/2+16;if(ly<0||ly>H)continue;
    const t1=isF?`${o.name} · ${fmt(o.size)}`:o.name;c.font=`${isF?800:600} ${isF?14:12}px Nunito,system-ui,sans-serif`;const w=c.measureText(t1).width;const bx=[x-w/2-4,ly-9,w+8,18];
    if(boxes.some(b=>b[0]<bx[0]+bx[2]&&bx[0]<b[0]+b[2]&&b[1]<bx[1]+bx[3]&&bx[1]<b[1]+b[3]))continue;boxes.push(bx);
    D.text(c,t1,x,ly,isF?14:12,isF?'#fff':'rgba(225,232,255,.78)',undefined,isF?800:600)}}

// ---------- heads-up display ----------
let lastStep=null;const HUMANZ=()=>byId.human.zf;
function hud(){const view=10**z*(W/M);const e=Math.floor(z+Math.log10(W/M));
  $('pow').innerHTML='10'+sup(e)+' <small>m</small>';$('sw').textContent='Screen is about '+fmt(view)+' wide';
  const steps=Math.round(HUMANZ()-z);$('steps').innerHTML=steps===0?'Same size as <b>you</b>':steps>0?`<b>${steps}</b> zoom step${steps>1?'s':''} smaller than you`:`<b>${-steps}</b> zoom step${steps<-1?'s':''} bigger than you`;
  if(lastStep!==null&&steps!==lastStep&&!reduce){const el=$('stepflash');el.textContent=steps<lastStep?'×10 bigger':'×10 smaller';el.classList.remove('go');void el.offsetWidth;el.classList.add('go')}lastStep=steps;
  $('thumb').style.top=((ZMAX-z)/(ZMAX-ZMIN)*100)+'%';
  // scale bar: a round length about a fifth of the screen
  const mpp=10**z/M,target=mpp*Math.min(W*.22,160),ex=10**Math.floor(Math.log10(target)),L=[5,2,1].map(f=>f*ex).find(v=>v<=target);$('rulerbar').style.width=(L/mpp)+'px';$('rulertxt').textContent=fmt(L)}

// ---------- card ----------
function vsLine(o){const V=o.vs&&byId[o.vs];if(!V)return'';const n=o.size/V.size;const name=nick(V,2);
  if(o.look==='span'&&n<160)return`<b>${nice(Math.round(n))}</b> ${name} would fit in the gap`;
  if(n<160)return`<b>${n<10?+n.toFixed(1):Math.round(n)}</b> ${name} fit across`;
  return`<b>${times(n)}</b> times bigger than ${V.id==='human'?'you':(['a','an','the'].some(w=>nick(V,1).startsWith(w+' '))?'':(/^[aeiou]/i.test(nick(V,1))?'an ':'a '))+nick(V,1)}`.replace(' a Sun',' the Sun').replace(' a Milky Way',' the Milky Way').replace(' a Solar System',' the Solar System').replace(' a Earth–Sun',' the Earth–Sun').replace(' a Planck length',' the Planck length')}
function thumb(o){const im=MG.img[o.img];const el=$('thumbimg');if(im&&o.look!=='glow'||im&&o.id==='saturn'||im&&o.id==='milkyway'){el.src=im.src;el.hidden=false;el.alt=o.name}else el.hidden=true}
function showCard(o,stopText){shown=o;focusAt=performance.now();
  $('nm').textContent=o.name;$('sz').innerHTML=(o.less?'less than ':'')+'<b>'+fmt(o.size)+'</b>'+(o.note?' '+o.note:'');
  $('kid').textContent=stopText||o.kid;$('vs').innerHTML=vsLine(o);$('vs').hidden=!o.vs;$('fact').textContent=o.fact;thumb(o);
  $('tag').textContent=tour.on?MG.TOURS[tour.key].icon+' '+MG.TOURS[tour.key].name:'';$('step').textContent=tour.on?`${tour.i+1} / ${MG.TOURS[tour.key].stops.length}`:''}

// ---------- tours ----------
function tourGo(i){const T=MG.TOURS[tour.key];tour.i=clamp(i,0,T.stops.length-1);tour.hold=0;const[id,txt]=T.stops[tour.i];tz=byId[id].zf;showCard(byId[id],txt);tourUI()}
function tourStart(key){document.body.classList.add('tour');tour.on=true;tour.key=key;tour.auto=true;tourGo(0)}
function tourStop(){document.body.classList.remove('tour');tour.on=false;tour.auto=false;shown=null;tourUI()}
function tourUI(){$('tctl').hidden=!tour.on;$('bar').hidden=!tour.on;if(!tour.on){$('tag').textContent='';$('step').textContent='';return}
  const T=MG.TOURS[tour.key];$('tplay').textContent=tour.auto?'❚❚ Pause':'▶ Play';$('tprev').disabled=tour.i===0;$('tnext').disabled=tour.i===T.stops.length-1}
function tourTick(dt){if(!tour.on)return;const T=MG.TOURS[tour.key];const txt=T.stops[tour.i][1];const need=Math.max(6,txt.length/16);
  if(tour.auto&&tz===null){tour.hold+=dt;$('bari').style.width=Math.min(100,tour.hold/need*100)+'%';if(tour.hold>=need){if(tour.i<T.stops.length-1)tourGo(tour.i+1);else{tour.auto=false;tourUI()}}}
  else if(!tour.auto)$('bari').style.width='0%'}
$('tprev').onclick=()=>{tour.auto=false;tourGo(tour.i-1)};$('tnext').onclick=()=>{tourGo(tour.i+1)};
$('tplay').onclick=()=>{tour.auto=!tour.auto;tour.hold=0;tourUI()};$('texit').onclick=tourStop;

// ---------- chips and rail ----------
const chips=$('chips');
chips.innerHTML=Object.entries(MG.TOURS).map(([k,T])=>`<button class="go" data-tour="${k}">${T.icon} ${T.name}</button>`).join('')+O.filter(o=>o.chip).map(o=>`<button data-id="${o.id}">${o.chip}</button>`).join('');
chips.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tour){tourStart(b.dataset.tour);return}const o=byId[b.dataset.id];if(o){tourStop();tz=o.zf}});
const track=$('track');
track.insertAdjacentHTML('beforeend',O.filter(o=>o.chip).map(o=>`<button class="tick" data-id="${o.id}" style="top:${((ZMAX-o.zf)/(ZMAX-ZMIN)*100).toFixed(2)}%" tabindex="-1"><span>${o.chip}</span></button>`).join(''));
function railLabels(){let lastY=-99;for(const tk of track.querySelectorAll('.tick')){const y=tk.offsetTop;tk.querySelector('span').style.visibility=y-lastY<15?'hidden':'visible';if(y-lastY>=15)lastY=y}}
railLabels();addEventListener('resize',railLabels);
let railDrag=false;const railSet=e=>{const b=track.getBoundingClientRect();z=ZMAX-clamp((e.clientY-b.top)/b.height,0,1)*(ZMAX-ZMIN);tz=null};
track.addEventListener('pointerdown',e=>{const tk=e.target.closest('.tick');if(tk){tourStop();tz=byId[tk.dataset.id].zf;return}railDrag=true;track.setPointerCapture(e.pointerId);userAct();railSet(e)});
track.addEventListener('pointermove',e=>{if(railDrag)railSet(e)});track.addEventListener('pointerup',()=>railDrag=false);track.addEventListener('pointercancel',()=>railDrag=false);
$('zin').onclick=()=>{userAct();tz=clamp((tz??z)-1,ZMIN,ZMAX)};$('zout').onclick=()=>{userAct();tz=clamp((tz??z)+1,ZMIN,ZMAX)};

// ---------- gestures ----------
function userAct(){$('hint').hidden=true;if(tour.on&&tour.auto){tour.auto=false;tourUI()}}
function setZ(v){z=clamp(v,ZMIN,ZMAX);tz=null}
cv.addEventListener('wheel',e=>{e.preventDefault();userAct();const k=e.deltaMode===1?0.05:e.deltaMode===2?1:0.0016;setZ((tz??z)+e.deltaY*k*(e.ctrlKey?2.5:1))},{passive:false});
const pts=new Map();let pinch=null,drag=null,moved=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;
  if(pts.size===2){const[a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z};drag=null}else drag={y:e.clientY,z}});
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)){hover(e);return}pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&pts.size>=2){const[a,b]=[...pts.values()];const dd=Math.hypot(a[0]-b[0],a[1]-b[1]);userAct();setZ(pinch.z-Math.log10(dd/pinch.d));moved=99}
  else if(drag){const dy=e.clientY-drag.y;moved=Math.max(moved,Math.abs(dy));if(moved>6){userAct();setZ(drag.z+dy/(H*.35))}}});
const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(!pts.size){if(drag&&moved<6&&e.type==='pointerup')tap(e.clientX,e.clientY);drag=null}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function hit(x,y){let best=null;for(const[o,ox,oy,r]of drawn){const dd=Math.hypot(x-ox,y-oy);if(r>6&&dd<Math.max(r,14)&&r<M*.9&&(!best||r<best[1]))best=[o,r]}return best&&best[0]}
function tap(x,y){const o=hit(x,y);if(o){tourStop();tz=o.zf}}
function hover(e){cv.style.cursor=hit(e.clientX,e.clientY)?'pointer':'grab'}
addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea')||$('cmp').open)return;const k=e.key;
  if(k==='ArrowUp'||k==='+'||k==='='){userAct();tz=clamp((tz??z)-.5,ZMIN,ZMAX)}else if(k==='ArrowDown'||k==='-'||k==='_'){userAct();tz=clamp((tz??z)+.5,ZMIN,ZMAX)}
  else if(tour.on&&k==='ArrowRight')$('tnext').click();else if(tour.on&&k==='ArrowLeft')$('tprev').click();else if(tour.on&&k===' '){e.preventDefault();$('tplay').click()}});

// ---------- grown-up facts, credits ----------
$('more').onclick=()=>{const f=$('fact'),open=f.hidden;f.hidden=!open;$('more').setAttribute('aria-expanded',open);$('more').textContent=open?'Fewer facts':'More facts'};
$('creditsbtn').onclick=()=>{$('credlist').innerHTML=(MG.CREDITS.length?MG.CREDITS:[]).map(cr=>`<li><b>${cr.title}</b> — ${cr.credit} · ${cr.license} · <a href="${cr.source_url}" target="_blank" rel="noopener">source</a></li>`).join('')||'<li>Drawn in code.</li>';$('credits').showModal()};
$('credclose').onclick=()=>$('credits').close();

// ---------- compare tool ----------
const sa=$('ca'),sb=$('cb');const opts=O.filter(o=>o.look!=='mark').map(o=>`<option value="${o.id}">${o.name}</option>`).join('');sa.innerHTML=opts;sb.innerHTML=opts;
function familiar(m){let best=MG.FAMILIAR[0],bd=1e9;for(const f of MG.FAMILIAR){const q=Math.abs(Math.log10(m/f[0]));if(q<bd){bd=q;best=f}}
  const r=m/best[0];if(r>2.5)return`about ${nice(Math.round(r))} times ${best[1]}`;if(r<0.4)return`about ${r>.05?'a '+(r>.18?'quarter':'tenth'):'a tiny bit'} of ${best[1]}`;return`about the size of ${best[1]}`}
const art=s=>/^(the |a |an |your |you$)/i.test(s)?s:(s==='Earth'||s==='Mars'||s==='Jupiter'||s==='Saturn'||s==='Betelgeuse'?s:'the '+s.replace(/^The /,'').replace(/^A /,'').replace(/^An /,''));
const PROPER=/^(Earth|Mars|Jupiter|Saturn|Betelgeuse|Mount Everest|Laniakea|You$|DNA)/;
function lower(s){if(s==='You')return'you';return PROPER.test(s)?s:s[0].toLowerCase()+s.slice(1)}
const cap=s=>s[0].toUpperCase()+s.slice(1);const PLURAL=new Set(['fingers','ridges','skincells','redcells','bacteria']);
function compare(){const a=byId[sa.value],b=byId[sb.value];if(!a||!b)return;const[big,small]=a.size>=b.size?[a,b]:[b,a];const n=big.size/small.size;
  const bn=lower(big.name),snm=lower(small.name);
  let h;const is=PLURAL.has(big.id)?'are':big.id==='human'?'are':'is';if(n<1.15)h=`${big.name} and ${snm} are about the same size.`;else h=`${cap(bn)} ${is} <b>${times(n)}</b> times bigger than ${snm}.`;
  const steps=Math.log10(n);const st=steps>=.5?`That's ${Math.round(steps)} zoom step${Math.round(steps)>1?'s':''} apart (each step is ×10).`:'';
  const marb=`If ${snm} ${PLURAL.has(small.id)?'were each':'were'} shrunk to the size of <b>a marble</b>, ${bn} would ${PLURAL.has(big.id)?'be':'be'} <b>${fmt(0.015*n)}</b> — ${familiar(0.015*n)}.`;
  $('cout').innerHTML=`<p class="big">${h}</p><p>${marb}</p><p class="dim">${st}</p>`;drawCompare(big,small,n)}
function drawCompare(big,small,n){const k=$('cc'),x=k.getContext('2d'),r=Math.min(devicePixelRatio||1,3),w=k.clientWidth,h=k.clientHeight;k.width=w*r;k.height=h*r;x.setTransform(r,0,0,r,0,0);
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b1230');g.addColorStop(1,'#050818');x.fillStyle=g;x.fillRect(0,0,w,h);
  const saveW=MG.W,saveH=MG.H;MG.W=w;MG.H=h;const t=performance.now()/1000;
  const bigPx=Math.min(h*.72,w*.55)/(big.fit/big.size),sc=bigPx/big.size;const bx=w*.36,by=h*.5;
  drawThing(x,big,bx,by,big.w*sc,big.h*sc,t);
  const sp=small.size*sc,sx=Math.min(w-30,bx+big.w*sc/2+Math.max(sp*.8,26)),sy=by;
  if(sp>=4){drawThing(x,small,sx,sy,small.w*sc,small.h*sc,t);D.text(x,lower(small.name),sx,sy+Math.max(sp,small.h*sc)/2+14,12)}
  else{x.fillStyle='#fff';x.beginPath();x.arc(sx,sy,1.4,0,TAU);x.fill();const lx=w-62,ly=56,lr=44;
    x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1;x.beginPath();x.moveTo(sx,sy);x.lineTo(lx-lr*.7,ly+lr*.7);x.stroke();
    x.save();x.beginPath();x.arc(lx,ly,lr,0,TAU);x.fillStyle='#0a1430';x.fill();x.clip();const ss=lr*1.5/small.fit;drawThing(x,small,lx,ly,small.w*ss,small.h*ss,t);x.restore();
    x.strokeStyle='rgba(170,225,255,.8)';x.lineWidth=2;x.beginPath();x.arc(lx,ly,lr,0,TAU);x.stroke();
    D.text(x,'magnified '+times(ss/sc)+'×',lx,ly+lr+14,11,'#bfe6ff');D.text(x,'← '+lower(small.name)+' is this dot',Math.min(sx+8,w-120),sy+18,12,'#fff','left')}
  D.text(x,big.name,bx,Math.min(h-12,by+big.h*sc/2+16),13);MG.W=saveW;MG.H=saveH}
sa.onchange=sb.onchange=compare;$('cswap').onclick=()=>{[sa.value,sb.value]=[sb.value,sa.value];compare()};
$('cmpbtn').onclick=()=>{const f=shown||byId.earth;sa.value=f.id;sb.value=f.vs&&byId[f.vs]?f.vs:(f.id==='human'?'earth':'human');$('cmp').showModal();compare()};
$('cmpclose').onclick=()=>$('cmp').close();

MG.jump=id=>{const o=byId[id];z=typeof id==='number'?id:o.zf;tz=null};
showCard(byId.human);tourUI();requestAnimationFrame(frame);
if(document.fonts)document.fonts.ready.then(()=>{});
})();
