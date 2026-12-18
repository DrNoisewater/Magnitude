/* Magnitude: everything drawn in code. Each draw fn gets (c, x, y, pw, ph, t, o)
   with (x,y) the centre on screen and pw/ph the size in CSS pixels.          */
(function(){
const MG=window.MG, TAU=Math.PI*2;
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(7), rnd=(a=0,b=1)=>a+(b-a)*R();
const gauss=()=>{let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v)};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const canvas=n=>{const k=document.createElement('canvas');k.width=k.height=n;return k};
MG.util={rng,clamp,TAU,canvas};

// ---------- shared drawing helpers ----------
function circle(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(r,0.01),0,TAU)}
function glow(c,x,y,r,inner,outer='rgba(0,0,0,0)'){if(r<0.3)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);c.fillStyle=g;circle(c,x,y,r);c.fill()}
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;
  if(f>0){r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}else{r*=1+f;g*=1+f;b*=1+f}return`rgb(${r|0},${g|0},${b|0})`}
// a lit 3D sphere
function ball(c,x,y,r,col,alpha=1){if(r<0.4){c.fillStyle=col;c.globalAlpha*=alpha;c.fillRect(x-.5,y-.5,1,1);c.globalAlpha/=alpha;return}
  const g=c.createRadialGradient(x-r*.38,y-r*.42,r*.05,x,y,r);g.addColorStop(0,shade(col,.75));g.addColorStop(.35,col);g.addColorStop(.85,shade(col,-.45));g.addColorStop(1,shade(col,-.7));
  c.save();c.globalAlpha*=alpha;c.fillStyle=g;circle(c,x,y,r);c.fill();
  if(r>6){const s=c.createRadialGradient(x-r*.35,y-r*.45,0,x-r*.35,y-r*.45,r*.35);s.addColorStop(0,'rgba(255,255,255,.55)');s.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=s;circle(c,x-r*.35,y-r*.45,r*.35);c.fill()}
  c.restore()}
function text(c,t,x,y,size=13,col='rgba(238,241,255,.92)',align='center',weight=600){if(MG.ov&&c===MG.mainCtx){const a=c.globalAlpha;c=MG.ov;c.globalAlpha=a;text(c,t,x,y,size,col,align,weight);c.globalAlpha=1;return}c.font=`${weight} ${size}px Nunito,system-ui,sans-serif`;c.textAlign=align;c.textBaseline='middle';
  c.lineWidth=Math.max(2,size/4);c.strokeStyle='rgba(3,4,12,.75)';c.lineJoin='round';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
function arrow(c,x0,y0,x1,y1,col,w=1.5,head=7){const a=Math.atan2(y1-y0,x1-x0);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1-Math.cos(a)*head*.8,y1-Math.sin(a)*head*.8);c.stroke();
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x1-Math.cos(a-.45)*head,y1-Math.sin(a-.45)*head);c.lineTo(x1-Math.cos(a+.45)*head,y1-Math.sin(a+.45)*head);c.closePath();c.fill()}
MG.draw={circle,glow,ball,text,arrow,shade};

// Draw a (possibly enormous) image centred at x,y with size w×h, only copying the part that is on screen.
function sprite(c,img,x,y,w,h,W,H){if(!img||w<0.5)return;const iw=img.width,ih=img.height,l=x-w/2,t=y-h/2;
  const x0=Math.max(l,-2),y0=Math.max(t,-2),x1=Math.min(l+w,W+2),y1=Math.min(t+h,H+2);if(x1<=x0||y1<=y0)return;
  const sx=(x0-l)/w*iw,sy=(y0-t)/h*ih,sw=(x1-x0)/w*iw,sh=(y1-y0)/h*ih;if(sw<=0||sh<=0)return;
  c.drawImage(img,sx,sy,sw,sh,x0,y0,x1-x0,y1-y0)}
MG.sprite=sprite;

// ---------- pre-rendered textures ----------
const TEX={};
MG.tex=TEX;

TEX.web=(()=>{const n=1400,k=canvas(n),c=k.getContext('2d');c.globalCompositeOperation='lighter';
  const nodes=[];for(let i=0;i<90;i++){const a=rnd(0,TAU),d=Math.sqrt(R())*.47;nodes.push([.5+Math.cos(a)*d,.5+Math.sin(a)*d,rnd(.5,1.4)])}
  const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x*n,y*n,r,0,TAU);c.fill()};
  nodes.forEach((p,i)=>{const ds=nodes.map((q,j)=>[(q[0]-p[0])**2+(q[1]-p[1])**2,j]).sort((a,b)=>a[0]-b[0]);
    for(const[,j]of ds.slice(1,4)){if(j<i)continue;const q=nodes[j],L=Math.hypot(q[0]-p[0],q[1]-p[1]);const m=[(p[0]+q[0])/2+gauss()*L*.12,(p[1]+q[1])/2+gauss()*L*.12];
      for(let s=0;s<L*900;s++){const f=R(),u=1-f;const x=u*u*p[0]+2*u*f*m[0]+f*f*q[0]+gauss()*.0035,y=u*u*p[1]+2*u*f*m[1]+f*f*q[1]+gauss()*.0035;dot(x,y,rnd(.5,1.3),R()<.15?'rgba(255,190,240,.35)':'rgba(130,160,255,.28)')}}});
  for(const p of nodes){for(let s=0;s<160*p[2];s++)dot(p[0]+gauss()*.008*p[2],p[1]+gauss()*.008*p[2],rnd(.6,1.6),R()<.3?'rgba(255,230,190,.5)':'rgba(200,190,255,.4)');
    const g=c.createRadialGradient(p[0]*n,p[1]*n,0,p[0]*n,p[1]*n,n*.03*p[2]);g.addColorStop(0,'rgba(255,220,200,.35)');g.addColorStop(1,'rgba(255,200,255,0)');c.fillStyle=g;c.fillRect(0,0,n,n)}
  for(let i=0;i<5000;i++){const a=rnd(0,TAU),d=Math.sqrt(R())*.49;dot(.5+Math.cos(a)*d,.5+Math.sin(a)*d,rnd(.3,.8),'rgba(160,170,255,.18)')}
  return k})();

TEX.lani=(()=>{const n=1400,k=canvas(n),c=k.getContext('2d');c.globalCompositeOperation='lighter';const A=[.38,.55];
  for(let i=0;i<260;i++){const a=rnd(0,TAU),d=.12+Math.sqrt(R())*.36;let x=.5+Math.cos(a)*d*1.05,y=.5+Math.sin(a)*d*.9;const pts=[[x,y]];
    for(let s=0;s<80;s++){const dx=A[0]-x,dy=A[1]-y,m=Math.hypot(dx,dy);if(m<.02)break;x+=dx/m*.006-dy/m*.0028+gauss()*.0012;y+=dy/m*.006+dx/m*.0028+gauss()*.0012;pts.push([x,y])}
    c.lineWidth=rnd(.8,2);for(let s=1;s<pts.length;s++){const f=s/pts.length;c.strokeStyle=`rgba(${255},${170+60*f|0},${90+120*f|0},${.05+.22*f})`;c.beginPath();c.moveTo(pts[s-1][0]*n,pts[s-1][1]*n);c.lineTo(pts[s][0]*n,pts[s][1]*n);c.stroke()}}
  for(let i=0;i<4000;i++){const a=rnd(0,TAU),d=Math.sqrt(R())*.48;c.fillStyle=R()<.5?'rgba(255,240,220,.35)':'rgba(170,200,255,.3)';c.beginPath();c.arc((.5+Math.cos(a)*d*1.05)*n,(.5+Math.sin(a)*d*.9)*n,rnd(.4,1.4),0,TAU);c.fill()}
  const g=c.createRadialGradient(A[0]*n,A[1]*n,0,A[0]*n,A[1]*n,n*.08);g.addColorStop(0,'rgba(255,220,160,.5)');g.addColorStop(1,'rgba(255,160,90,0)');c.fillStyle=g;c.fillRect(0,0,n,n);
  c.globalCompositeOperation='destination-in';const m=c.createRadialGradient(n/2,n/2,n*.3,n/2,n/2,n*.5);m.addColorStop(0,'#000');m.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=m;c.fillRect(0,0,n,n);
  return k})();

TEX.atom=(()=>{const n=1024,k=canvas(n),c=k.getContext('2d'),im=c.createImageData(n,n),d=im.data;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i-n/2)/(n/2),y=(j-n/2)/(n/2),r=Math.hypot(x,y),ct=r?y/r:0;
    let v=Math.exp(-r/.05)*1.2+ r*r*Math.exp(-r/.11)*48*(.35+.65*ct*ct)+ r*r*Math.exp(-r/.13)*22*(1-ct*ct*.6);
    v*=1-clamp((r-.82)/.18,0,1);v=v*(0.78+0.44*R());const a=clamp(v,0,1);
    const o=(j*n+i)*4;d[o]=clamp(90+250*a,0,255);d[o+1]=clamp(170+120*a,0,255);d[o+2]=255;d[o+3]=clamp(a*255*1.05,0,255)}
  c.putImageData(im,0,0);return k})();

TEX.betel=(()=>{const n=1024,k=canvas(n),c=k.getContext('2d'),h=n/2;
  let g=c.createRadialGradient(h,h,0,h,h,h);g.addColorStop(0,'#ffb067');g.addColorStop(.6,'#f06a2a');g.addColorStop(.92,'#a8301a');g.addColorStop(1,'#5a1408');c.fillStyle=g;circle(c,h,h,h);c.fill();
  c.save();circle(c,h,h,h);c.clip();
  for(let i=0;i<900;i++){const a=rnd(0,TAU),d=Math.sqrt(R())*h,x=h+Math.cos(a)*d,y=h+Math.sin(a)*d,r=rnd(10,70)*(i<60?2.6:1);const hot=R()<.5;
    const s=c.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,hot?'rgba(255,210,140,.16)':'rgba(90,15,5,.18)');s.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=s;circle(c,x,y,r);c.fill()}
  g=c.createRadialGradient(h,h,h*.55,h,h,h);g.addColorStop(0,'rgba(40,0,0,0)');g.addColorStop(1,'rgba(40,0,0,.6)');c.fillStyle=g;c.fillRect(0,0,n,n);c.restore();return k})();

TEX.foam=(()=>{const n=512,k=canvas(n),c=k.getContext('2d');c.globalCompositeOperation='lighter';
  for(let i=0;i<220;i++){const x=rnd(0,n),y=rnd(0,n),r=rnd(6,70);for(const dx of[-n,0,n])for(const dy of[-n,0,n]){const s=c.createRadialGradient(x+dx,y+dy,r*.6,x+dx,y+dy,r);s.addColorStop(0,'rgba(170,130,255,0)');s.addColorStop(.85,`rgba(${R()<.5?'190,150,255':'120,210,255'},.18)`);s.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=s;circle(c,x+dx,y+dy,r);c.fill()}}
  return k})();

// fixed random layouts
const DWARF=Array.from({length:70},()=>{const a=rnd(0,TAU),d=Math.pow(R(),.7)*.46;return[Math.cos(a)*d,Math.sin(a)*d*.85,rnd(.002,.006)]});
const NUC=(()=>{const p=Array.from({length:12},(_,i)=>({x:rnd(-.3,.3),y:rnd(-.3,.3),z:rnd(-.3,.3),pr:i%2===0}));
  for(let it=0;it<200;it++){for(const a of p){a.x*=.97;a.y*=.97;a.z*=.97}for(let i=0;i<12;i++)for(let j=i+1;j<12;j++){const a=p[i],b=p[j];let dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,dd=Math.hypot(dx,dy,dz)||.01;if(dd<.34){const f=(.34-dd)/2/dd;a.x-=dx*f;a.y-=dy*f;a.z-=dz*f;b.x+=dx*f;b.y+=dy*f;b.z+=dz*f}}}
  return p})();
const SEA=Array.from({length:40},()=>[rnd(-.4,.4),rnd(-.4,.4),rnd(0,TAU),rnd(1.5,4)]);
const KUIPER=Array.from({length:500},()=>{const a=rnd(0,TAU),d=rnd(30,50)+gauss()*2;return[Math.cos(a)*d,Math.sin(a)*d]});
const PLANETS=[['Mercury',.387,'#b9b2a8',4879e3],['Venus',.723,'#e8cf9a',12104e3],['Earth',1,'#4f8fe0',12742e3],['Mars',1.524,'#d0704a',6779e3],
  ['Jupiter',5.2,'#d9b08c',139820e3],['Saturn',9.54,'#e8cf98',116460e3],['Uranus',19.2,'#9fe3ea',50724e3],['Neptune',30.07,'#5b7cf0',49244e3]];
const AU=1.496e11;

// ---------- draw functions ----------
const A={};MG.art=A;

A.universe=(c,x,y,pw,ph,t,o)=>{const r=pw/2,img=MG.img.deepfield;
  glow(c,x,y,r*1.08,'rgba(120,140,255,.22)','rgba(120,140,255,0)');
  c.save();circle(c,x,y,r);c.clip();c.fillStyle='#02030a';c.fillRect(x-r,y-r,pw,pw);
  if(img){c.globalAlpha=.9;const s=pw*1.02;MG.sprite(c,img,x,y,s,s,MG.W,MG.H);c.globalAlpha=1}
  c.globalCompositeOperation='lighter';c.globalAlpha=.6;MG.sprite(c,TEX.web,x,y,pw,pw,MG.W,MG.H);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const e=c.createRadialGradient(x,y,r*.75,x,y,r);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(150,120,255,.35)');c.fillStyle=e;c.fillRect(x-r,y-r,pw,pw);c.restore();
  if(pw>120&&pw<MG.W*4){c.strokeStyle='rgba(200,190,255,.45)';c.lineWidth=1.2;circle(c,x,y,r);c.stroke();
    if(pw>260){text(c,'edge of what we can see',x,y-r-12,12,'rgba(210,200,255,.85)');ball(c,x,y,3,'#ffffff');text(c,'you are in the very middle',x,y+16,11,'rgba(255,255,255,.75)',undefined,500)}}};

A.laniakea=(c,x,y,pw)=>{c.globalCompositeOperation='lighter';MG.sprite(c,TEX.lani,x,y,pw,pw,MG.W,MG.H);c.globalCompositeOperation='source-over';
  if(pw>240&&pw<MG.W*3){const lx=x+pw*.1,ly=y-pw*.06;circle(c,lx,ly,Math.max(3,pw*.0194/2));c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1;c.stroke();text(c,'our galaxy group',lx+10,ly-12,11,'rgba(255,255,255,.85)','left',500)}};

A.localgroup=(c,x,y,pw,ph,t)=>{const W=MG.W,H=MG.H;
  for(const[dx,dy,s]of DWARF){const r=Math.max(.8,s*pw);glow(c,x+dx*pw,y+dy*pw,r*2.2,'rgba(220,210,255,.5)')}
  const m31=MG.img.andromeda,mx=x+pw*.125,my=y;const aw=pw*2.1e21/9.5e22;
  glow(c,mx,my,Math.max(12,aw*.8),'rgba(255,225,190,.85)');const mwx0=x-pw*.125,mww=pw*9.5e20/9.5e22;glow(c,mwx0,y,Math.max(11,mww*.8),'rgba(200,215,255,.85)');
  if(MG.img.milkyway&&mww>2){c.globalCompositeOperation='lighter';MG.sprite(c,MG.glowed('milkyway'),mwx0,y,mww/.9,mww/.9,W,H);c.globalCompositeOperation='source-over'}
  if(m31&&aw>2){c.globalCompositeOperation='lighter';MG.sprite(c,MG.glowed('andromeda'),mx,my,aw,aw*m31.height/m31.width,W,H);c.globalCompositeOperation='source-over'}else glow(c,mx,my,Math.max(2,aw*.5),'rgba(255,230,200,.9)');
  if(pw>300&&pw<W*6){text(c,'Andromeda',mx,my+Math.max(14,aw*.3)+6,12);const mwx=x-pw*.125;text(c,'Milky Way (us)',mwx,y+Math.max(14,pw*.0055)+6,12)}};

A.solar=(c,x,y,pw,ph,t)=>{const s=pw/(2*30.07);c.lineWidth=1;
  for(let i=0;i<KUIPER.length;i++){const k=KUIPER[i];const px=x+k[0]*s,py=y+k[1]*s;c.fillStyle='rgba(180,200,230,.35)';c.fillRect(px,py,1,1)}
  for(const[n,a,col,d]of PLANETS){const rr=a*s;if(rr<2)continue;c.strokeStyle='rgba(170,190,255,.28)';circle(c,x,y,rr);c.stroke();
    const ang=-0.6+a*1.7+t*0.05/Math.pow(a,1.5);const px=x+Math.cos(ang)*rr,py=y+Math.sin(ang)*rr;const pr=Math.max(1.6,d/2*pw/9e12);
    ball(c,px,py,pr,col);if(rr>34&&(rr<MG.W*1.5))text(c,n,px,py-pr-9,11,'rgba(230,235,255,.85)',undefined,500)}
  glow(c,x,y,Math.max(4,pw*1.39e9/9e12*3),'rgba(255,220,140,.95)','rgba(255,180,60,0)')};

A.betel=(c,x,y,pw,ph,t,o)=>{const r=pw/2;glow(c,x,y,r*1.35,'rgba(255,110,50,.35)','rgba(255,80,30,0)');MG.sprite(c,TEX.betel,x,y,pw,pw,MG.W,MG.H);
  // the orbits it would swallow
  if(pw>140){c.save();c.setLineDash([4,4]);c.lineWidth=1.2;for(const[n,a]of[['Mercury',.387],['Venus',.723],['Earth',1],['Mars',1.524]]){const rr=a*AU/1.06e12*pw;if(rr<8)continue;
    c.strokeStyle='rgba(255,255,255,.55)';circle(c,x,y,rr);c.stroke();if(rr>26)text(c,n+'\'s orbit',x,y-rr-8,11,'#fff',undefined,600)}c.restore();
    glow(c,x,y,Math.max(2.5,1.39e9/1.06e12*pw*3),'rgba(255,240,200,1)','rgba(255,220,150,0)');if(pw>380)text(c,'our Sun, for comparison',x,y+14,11,'#fff')}};

A.pitch=(c,x,y,pw,ph)=>{const l=x-pw/2,t=y-ph/2;if(pw<3){c.fillStyle='#3fa45a';c.fillRect(l,t,Math.max(pw,1),Math.max(ph,1));return}
  for(let i=0;i<14;i++){c.fillStyle=i%2?'#3b9a52':'#44ad5c';c.fillRect(l+pw*i/14,t,pw/14+.5,ph)}
  const L=Math.max(1,pw/260);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=L;c.strokeRect(l,t,pw,ph);c.beginPath();c.moveTo(x,t);c.lineTo(x,t+ph);c.stroke();
  circle(c,x,y,pw*9.15/105);c.stroke();const bw=pw*16.5/105,bh=ph*40.3/68,gw=pw*5.5/105,gh=ph*18.3/68;
  c.strokeRect(l,y-bh/2,bw,bh);c.strokeRect(l+pw-bw,y-bh/2,bw,bh);c.strokeRect(l,y-gh/2,gw,gh);c.strokeRect(l+pw-gw,y-gh/2,gw,gh);
  const v=c.createLinearGradient(0,t,0,t+ph);v.addColorStop(0,'rgba(255,255,255,.08)');v.addColorStop(1,'rgba(0,0,0,.18)');c.fillStyle=v;c.fillRect(l,t,pw,ph)};

A.whale=(c,x,y,pw,ph)=>{const L=pw;c.save();c.translate(x,y);c.scale(L,L);
  const P=new Path2D();P.moveTo(-.5,.005);P.bezierCurveTo(-.49,-.05,-.4,-.085,-.22,-.085);P.bezierCurveTo(0,-.085,.2,-.06,.34,-.03);P.bezierCurveTo(.4,-.018,.43,-.012,.44,-.012);
  P.bezierCurveTo(.47,-.03,.49,-.07,.505,-.095);P.bezierCurveTo(.51,-.05,.49,-.01,.468,.002);P.bezierCurveTo(.49,.015,.51,.06,.505,.09);P.bezierCurveTo(.48,.06,.46,.02,.44,.012);
  P.bezierCurveTo(.36,.03,.2,.055,0,.07);P.bezierCurveTo(-.2,.085,-.38,.075,-.46,.045);P.bezierCurveTo(-.49,.035,-.5,.02,-.5,.005);P.closePath();
  const g=c.createLinearGradient(0,-.09,0,.08);g.addColorStop(0,'#3f5f80');g.addColorStop(.55,'#7ea2c2');g.addColorStop(1,'#c9d9e6');c.fillStyle=g;c.fill(P);
  c.save();c.clip(P);c.strokeStyle='rgba(40,60,90,.35)';c.lineWidth=.0025;for(let i=0;i<7;i++){c.beginPath();c.moveTo(-.46,.03+i*.006);c.quadraticCurveTo(-.3,.05+i*.006,-.12,.06+i*.004);c.stroke()}
  for(let i=0;i<40;i++){c.fillStyle='rgba(220,235,245,.12)';c.beginPath();c.arc(-.4+((i*37)%80)/100,-.07+((i*53)%60)/1000,.004,0,TAU);c.fill()}c.restore();
  c.fillStyle='#4a6d8f';c.beginPath();c.moveTo(-.22,.06);c.quadraticCurveTo(-.15,.12,-.08,.135);c.quadraticCurveTo(-.13,.09,-.15,.065);c.closePath();c.fill();
  c.fillStyle='#1b2a3a';c.beginPath();c.arc(-.37,.022,.006,0,TAU);c.fill();c.restore()};

A.human=(c,x,y,pw,ph,t)=>{const H=ph;if(H<4){c.fillStyle='#ffb38a';c.fillRect(x-.6,y-H/2,1.2,H);return}c.save();c.translate(x,y);c.scale(H,H);
  const g=c.createLinearGradient(-.15,-.5,.15,.5);g.addColorStop(0,'#ffcf9e');g.addColorStop(1,'#ff8a6a');c.fillStyle=g;c.strokeStyle=g;c.lineCap='round';
  const limb=(x0,y0,x1,y1,w)=>{c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()};
  limb(-.05,.03,-.065,.47,.085);limb(.05,.03,.065,.47,.085);limb(-.125,-.29,-.17,.02,.062);limb(.125,-.29,.17,.02,.062);
  c.beginPath();c.moveTo(-.13,-.31);c.quadraticCurveTo(0,-.34,.13,-.31);c.lineTo(.1,.06);c.quadraticCurveTo(0,.08,-.1,.06);c.closePath();c.fill();
  c.fillStyle='#5b8cff';c.beginPath();c.moveTo(-.135,-.3);c.quadraticCurveTo(0,-.335,.135,-.3);c.lineTo(.11,-.02);c.quadraticCurveTo(0,.0,-.11,-.02);c.closePath();c.fill();
  c.fillStyle=g;circle(c,0,-.405,.078);c.fill();
  if(H>90){c.fillStyle='#2a1a22';circle(c,-.026,-.41,.009);c.fill();circle(c,.026,-.41,.009);c.fill();c.strokeStyle='#2a1a22';c.lineWidth=.008;c.beginPath();c.arc(0,-.395,.03,.4,Math.PI-.4);c.stroke()}
  c.restore()};

// fingertip seen from the side, tip pointing +x, width 1 (≈16 mm). y down.
const FINGER=(()=>{const P=new Path2D();P.moveTo(-7.5,-.6);P.bezierCurveTo(-5,-.58,-3,-.55,-2.05,-.5);P.quadraticCurveTo(-1.74,-.57,-1.42,-.49);
  P.bezierCurveTo(-1.0,-.45,-.55,-.43,-.25,-.37);P.bezierCurveTo(-.03,-.31,.07,-.14,.06,.02);P.bezierCurveTo(.05,.28,-.2,.47,-.56,.51);
  P.bezierCurveTo(-.95,.56,-1.3,.52,-1.5,.47);P.quadraticCurveTo(-1.6,.43,-1.7,.47);P.bezierCurveTo(-2.6,.57,-4.5,.6,-7.5,.64);P.closePath();
  // nail seen a little from above: a broad, curved plate on the upper half
  const N=new Path2D();N.moveTo(-1.12,-.44);N.bezierCurveTo(-1.2,-.3,-1.15,-.13,-1.02,-.08);N.bezierCurveTo(-.7,-.04,-.3,-.07,-.06,-.14);
  N.bezierCurveTo(.02,-.2,.0,-.32,-.12,-.37);N.bezierCurveTo(-.4,-.44,-.8,-.47,-1.12,-.44);N.closePath();
  const L=new Path2D();L.moveTo(-1.12,-.42);L.bezierCurveTo(-1.18,-.3,-1.12,-.14,-1.02,-.1);L.bezierCurveTo(-.92,-.2,-.9,-.34,-1.12,-.42);L.closePath();
  const E=new Path2D();E.moveTo(-.2,-.1);E.bezierCurveTo(-.1,-.12,-.03,-.15,-.06,-.14);E.bezierCurveTo(.02,-.2,.0,-.32,-.12,-.37);E.bezierCurveTo(-.2,-.32,-.24,-.18,-.2,-.1);E.closePath();
  return{P,N,L,E}})();
TEX.pores=(()=>{const n=256,k=canvas(n),c=k.getContext('2d');c.fillStyle='rgb(128,128,128)';c.fillRect(0,0,n,n);
  for(let i=0;i<2600;i++){const v=R()<.5?90:170;c.fillStyle=`rgba(${v},${v},${v},${rnd(.05,.18)})`;c.beginPath();c.arc(rnd(0,n),rnd(0,n),rnd(.4,1.4),0,TAU);c.fill()}return k})();
function finger(c,sx,sy,s,sd){c.save();c.translate(sx,sy);c.scale(sd*s,s);const{P,N}=FINGER;
  c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=s*.35;c.shadowOffsetY=s*.12;c.fillStyle='#c98a6c';c.fill(P);c.restore();
  c.save();c.clip(P);
  let g=c.createLinearGradient(0,-.5,0,.56);g.addColorStop(0,'#f2c3a6');g.addColorStop(.22,'#e8ad8c');g.addColorStop(.6,'#d38f70');g.addColorStop(.88,'#b86a52');g.addColorStop(1,'#93493a');c.fillStyle=g;c.fillRect(-8,-1,8.6,2);
  // blood under thin skin at the tip: warmer, redder
  g=c.createRadialGradient(-.15,.1,0,-.15,.1,.75);g.addColorStop(0,'rgba(225,95,80,.32)');g.addColorStop(1,'rgba(225,95,80,0)');c.fillStyle=g;c.fillRect(-1.2,-.6,1.4,1.3);
  // soft sheen along the top and on the pad
  g=c.createLinearGradient(0,-.5,0,-.2);g.addColorStop(0,'rgba(255,236,222,.45)');g.addColorStop(1,'rgba(255,236,222,0)');c.fillStyle=g;c.fillRect(-8,-.7,8.6,.55);
  g=c.createRadialGradient(-.45,.36,0,-.45,.36,.3);g.addColorStop(0,'rgba(255,225,210,.28)');g.addColorStop(1,'rgba(255,225,210,0)');c.fillStyle=g;c.fillRect(-1,0,1,.6);
  // skin texture
  if(s>60){c.globalAlpha=.22;c.globalCompositeOperation='overlay';const pt=c.createPattern(TEX.pores,'repeat');pt.setTransform(new DOMMatrix().scale(.004));c.fillStyle=pt;c.fillRect(-8,-1,8.6,2);c.globalCompositeOperation='source-over';c.globalAlpha=1}
  // knuckle folds on top, crease underneath
  c.lineCap='round';c.strokeStyle='rgba(120,60,45,.45)';c.lineWidth=.012;
  for(let k=0;k<5;k++){const x0=-1.92+k*.07;c.beginPath();c.moveTo(x0,-.5);c.quadraticCurveTo(x0+.04,-.36,x0-.01,-.24+k%2*.03);c.stroke()}
  c.lineWidth=.02;c.strokeStyle='rgba(110,50,40,.55)';c.beginPath();c.moveTo(-1.62,.49);c.quadraticCurveTo(-1.6,.36,-1.66,.26);c.stroke();
  c.lineWidth=.01;c.strokeStyle='rgba(110,50,40,.3)';c.beginPath();c.moveTo(-1.72,.5);c.quadraticCurveTo(-1.7,.4,-1.75,.32);c.stroke();
  // fingerprint ridges where the pad curves round
  c.strokeStyle='rgba(120,55,42,.18)';c.lineWidth=.008;for(let k=1;k<11;k++){c.beginPath();c.ellipse(-.38,.18,.14+k*.045,.1+k*.04,.25,-.3,1.9);c.stroke()}
  // edge darkening (subsurface rim)
  c.strokeStyle='rgba(140,55,45,.35)';c.lineWidth=.07;c.stroke(P);
  c.restore();
  // the nail: pink nail bed, pale half-moon, white free edge, glossy streak, cuticle and side fold
  const{L,E}=FINGER;c.save();c.shadowColor='rgba(90,30,20,.35)';c.shadowBlur=s*.04;
  g=c.createLinearGradient(0,-.46,0,-.06);g.addColorStop(0,'#f3c9bf');g.addColorStop(.5,'#eab4a8');g.addColorStop(1,'#d9978a');c.fillStyle=g;c.fill(N);c.restore();
  c.save();c.clip(N);c.fillStyle='rgba(255,240,232,.55)';c.fill(L);c.fillStyle='rgba(255,250,242,.92)';c.fill(E);
  g=c.createLinearGradient(0,-.44,0,-.26);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.45,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=g;c.beginPath();c.ellipse(-.55,-.33,.42,.05,-.06,0,TAU);c.fill();
  g=c.createLinearGradient(0,-.3,0,-.06);g.addColorStop(0,'rgba(120,40,30,0)');g.addColorStop(1,'rgba(120,40,30,.22)');c.fillStyle=g;c.fillRect(-1.3,-.5,1.4,.5);c.restore();
  c.strokeStyle='rgba(150,70,58,.55)';c.lineWidth=.012;c.stroke(N);
  c.strokeStyle='rgba(150,75,60,.45)';c.lineWidth=.025;c.beginPath();c.moveTo(-1.18,-.46);c.bezierCurveTo(-1.26,-.3,-1.2,-.12,-1.06,-.05);c.stroke();
  c.strokeStyle='rgba(150,75,60,.25)';c.lineWidth=.02;c.beginPath();c.moveTo(-1.02,-.04);c.bezierCurveTo(-.7,0,-.3,-.03,-.04,-.1);c.stroke();
  c.restore()}
A.fingers=(c,x,y,pw,ph)=>{const s=0.015*pw/0.04;if(pw<4)return;finger(c,x-s*.05-0.00003*pw/0.04,y,s,1);finger(c,x+s*.05+0.00003*pw/0.04,y,s,-1);
  if(pw>160)text(c,'they meet here',x,y-s*.62-14,12)};

A.dna=(c,x,y,pw,ph,t)=>{const Rr=pw*.4,pitch=ph/3.25,N=Math.max(24,Math.min(220,ph/3|0)),items=[];
  const pairs=['#ff6b6b','#ffd93d','#6bcb77','#4d96ff'];
  for(let i=0;i<=N;i++){const yy=y-ph/2+ph*i/N,a=(yy-y)/pitch*TAU+t*.5;
    for(const[off,col]of[[0,'#9fd8ff'],[2.3,'#ffb0d0']]){const zz=Math.sin(a+off);items.push([zz,'b',x+Math.cos(a+off)*Rr,yy,col])}
    if(i%2===0){const z1=Math.sin(a),z2=Math.sin(a+2.3);items.push([(z1+z2)/2-.01,'r',x+Math.cos(a)*Rr,yy,x+Math.cos(a+2.3)*Rr,i%8<4?0:2])}}
  items.sort((p,q)=>p[0]-q[0]);
  for(const it of items){const dep=.55+.45*(it[0]+1)/2;if(it[1]==='b'){ball(c,it[2],it[3],Math.max(.6,pw*.075),it[4],dep)}
    else{c.globalAlpha=dep;c.lineWidth=Math.max(1,pw*.05);c.lineCap='round';const mx=(it[2]+it[4])/2;c.strokeStyle=pairs[it[5]];c.beginPath();c.moveTo(it[2],it[3]);c.lineTo(mx,it[3]);c.stroke();c.strokeStyle=pairs[it[5]+1];c.beginPath();c.moveTo(mx,it[3]);c.lineTo(it[4],it[3]);c.stroke();c.globalAlpha=1}}};

function cloud(c,x,y,d,a=1){c.globalAlpha=a;c.globalCompositeOperation='lighter';MG.sprite(c,TEX.atom,x,y,d,d,MG.W,MG.H);c.globalCompositeOperation='source-over';c.globalAlpha=1}
A.touch=(c,x,y,pw,ph,t)=>{const u=pw/8e-10,D=2.6e-10*u,gap=1.45e-10*u;
  for(const sd of[-1,1])for(let k=-2;k<=2;k++)cloud(c,x+sd*(gap+(k%2?D*.35:0)),y+k*D*.8,D,k?.55:1),cloud(c,x+sd*(gap+D*.9),y+k*D*.8+D*.4,D,.35);
  if(pw>150){const p=.5+.5*Math.sin(t*3);const L=gap*.55;arrow(c,x-4,y,x-L-p*4,y,'#ffd27a',2,8);arrow(c,x+4,y,x+L+p*4,y,'#ffd27a',2,8);
    text(c,'push!',x,y-16,13,'#ffd27a',undefined,800);if(pw>300){text(c,'your finger',x-gap-D*.5,y-D*2.1,12);text(c,'other finger',x+gap+D*.5,y-D*2.1,12)}}};

A.water=(c,x,y,pw)=>{const u=pw/2.8e-10;glow(c,x,y+.02e-10*u,pw*.62,'rgba(90,170,255,.25)','rgba(90,170,255,0)');
  const ox=x,oy=y-.18e-10*u,bl=.96e-10*u,ang=104.5/2*Math.PI/180;const h1=[ox-Math.sin(ang)*bl,oy+Math.cos(ang)*bl],h2=[ox+Math.sin(ang)*bl,oy+Math.cos(ang)*bl];
  ball(c,h1[0],h1[1],.42e-10*u,'#eef2ff');ball(c,h2[0],h2[1],.42e-10*u,'#eef2ff');ball(c,ox,oy,.66e-10*u,'#ff4d5e');
  if(pw>200){text(c,'O',ox,oy,Math.min(20,pw*.06),'#fff',undefined,800);text(c,'H',h1[0],h1[1],Math.min(16,pw*.045),'#334',undefined,800);text(c,'H',h2[0],h2[1],Math.min(16,pw*.045),'#334',undefined,800)}};

A.atom=(c,x,y,pw,ph,t)=>{cloud(c,x,y,pw,1);
  const nr=pw*5.5e-15/1.5e-10;if(nr<1.5){glow(c,x,y,3,'rgba(255,220,180,1)','rgba(255,160,100,0)');
    if(pw>220&&pw<MG.W*40){c.strokeStyle='rgba(255,210,150,.85)';c.lineWidth=1.2;circle(c,x,y,9);c.stroke();arrow(c,x+70,y-46,x+10,y-7,'rgba(255,210,150,.9)',1.4,7);
      text(c,'the nucleus is in here —',x+74,y-62,12,'#ffd9b0','left',700);text(c,'too small to see!',x+74,y-46,12,'#ffd9b0','left',700)}}};

A.nucleus=(c,x,y,pw,ph,t)=>{const u=pw;glow(c,x,y,u*.85,'rgba(255,150,90,.35)','rgba(255,120,80,0)');const ca=Math.cos(t*.25),sa=Math.sin(t*.25);
  const P=NUC.map(p=>({x:p.x*ca+p.z*sa,y:p.y,z:-p.x*sa+p.z*ca,pr:p.pr})).sort((a,b)=>a.z-b.z);
  for(const p of P)ball(c,x+p.x*u,y+p.y*u,u*.19,p.pr?'#ff5f5f':'#7f9cff');
  if(u>220&&u<MG.W*3){text(c,'proton',x-u*.45,y-u*.52,12,'#ff9a9a');text(c,'neutron',x+u*.45,y-u*.52,12,'#aabaff')}};

A.proton=(c,x,y,pw,ph,t)=>{const r=pw/2;glow(c,x,y,r*1.1,'rgba(255,110,160,.45)','rgba(255,110,160,0)');
  if(pw<6)return;c.save();circle(c,x,y,r);c.clip();
  for(const s of SEA){const f=.5+.5*Math.sin(t*s[3]+s[2]);glow(c,x+s[0]*pw,y+s[1]*pw,r*.08*f+.5,`rgba(255,240,255,${.5*f})`)}c.restore();
  const Q=[[0,-.22,'#ff5a5a','up'],[-.2,.14,'#4dd07a','up'],[.2,.14,'#4d8dff','down']].map(q=>[x+(q[0]+.02*Math.sin(t*1.7+q[1]*9))*pw,y+(q[1]+.02*Math.cos(t*1.3+q[0]*9))*pw,q[2],q[3]]);
  c.lineWidth=Math.max(1,pw*.012);c.strokeStyle='rgba(255,230,140,.85)';
  for(let i=0;i<3;i++){const a=Q[i],b=Q[(i+1)%3];c.beginPath();const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;
    for(let s=0;s<=60;s++){const f=s/60,w=Math.sin(f*TAU*7+t*6)*pw*.022;const px=a[0]+(b[0]-a[0])*f+nx*w,py=a[1]+(b[1]-a[1])*f+ny*w;s?c.lineTo(px,py):c.moveTo(px,py)}c.stroke()}
  for(const q of Q){ball(c,q[0],q[1],pw*.07,q[2]);if(pw>260)text(c,q[3],q[0],q[1]+pw*.11,12,'#fff')}
  if(pw>260)text(c,'gluons (the "glue")',x,y+pw*.36,12,'#ffe58c')};

A.quark=(c,x,y,pw,ph,t,o)=>{const p=.75+.25*Math.sin(t*2);glow(c,x,y,10+6*p,'rgba(255,235,170,.95)','rgba(255,200,90,0)');ball(c,x,y,3,'#fff6d8');
  if(pw>14){c.save();c.setLineDash([5,6]);c.strokeStyle='rgba(255,220,140,.6)';c.lineWidth=1.2;circle(c,x,y,pw/2);c.stroke();c.restore();
    if(pw>180)text(c,'it is smaller than this circle… maybe a point',x,y-pw/2-12,12,'#ffe0a0')}};

A.mark=(c,x,y,pw,ph,t,o)=>{if(pw<10||pw>MG.W*5)return;c.save();c.setLineDash([3,7]);c.strokeStyle=o.col;c.globalAlpha=.7;c.lineWidth=1.3;circle(c,x,y,pw/2);c.stroke();c.restore();
  if(pw>140)text(c,o.name,x,y-pw/2-12,12,o.col)};
A.lhc=A.mark;
A.desert=(c,x,y,pw,ph,t,o)=>{A.mark(c,x,y,pw,ph,t,o);if(pw>160&&pw<MG.W*5){c.globalAlpha=.25+.15*Math.sin(t);text(c,'?',x+pw*.18,y-pw*.12,Math.min(60,pw*.15),'#b9a8ff',undefined,800);text(c,'?',x-pw*.22,y+pw*.1,Math.min(44,pw*.1),'#b9a8ff',undefined,800);c.globalAlpha=1}};

A.planck=(c,x,y,pw,ph,t)=>{if(pw<2)return;const s=pw*6;c.save();circle(c,x,y,s/2);c.clip();c.globalCompositeOperation='lighter';
  for(let k=0;k<3;k++){const off=(t*.03*(k+1))%1,sz=s*(.6+.25*k);c.globalAlpha=.55;
    for(const dx of[-1,0])for(const dy of[-1,0])MG.sprite(c,TEX.foam,x-sz/2+(dx+off)*sz+sz/2,y-sz/2+(dy+off*.7)*sz+sz/2,sz,sz,MG.W,MG.H)}
  c.restore();c.globalAlpha=1;const e=c.createRadialGradient(x,y,s*.3,x,y,s/2);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=e;circle(c,x,y,s/2+1);c.fill();
  if(pw>12){c.save();c.setLineDash([2,4]);c.strokeStyle='rgba(220,200,255,.8)';circle(c,x,y,pw/2);c.stroke();c.restore();if(pw>40)text(c,'one Planck length',x,y-pw/2-12,12,'#e2d4ff')}};


// ---------- microscope scenes (drawn inside a round lens; u = pixels per metre) ----------
TEX.skin=(()=>{const n=512,k=canvas(n),c=k.getContext('2d'),im=c.createImageData(n,n),d=im.data;const P=Array.from({length:22},()=>[rnd(0,n),rnd(0,n),rnd(-.08,.08)]);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=1e9,b=1e9,ai=0;for(let q=0;q<P.length;q++)for(const dx of[-n,0,n])for(const dy of[-n,0,n]){const dd=(i-P[q][0]-dx)**2+(j-P[q][1]-dy)**2;if(dd<a){b=a;a=dd;ai=q}else if(dd<b)b=dd}
    const edge=Math.sqrt(b)-Math.sqrt(a),e=clamp(edge/9,0,1),sh=P[ai][2];const o=(j*n+i)*4;
    d[o]=(236+sh*200)*(.55+.45*e);d[o+1]=(176+sh*150)*(.5+.5*e);d[o+2]=(180+sh*120)*(.55+.45*e);d[o+3]=255}
  c.putImageData(im,0,0);return k})();
const GRAINS=Array.from({length:9},(_,i)=>{const R2=rng(40+i);const pts=Array.from({length:11},(_,k)=>{const a=k/11*TAU;return[Math.cos(a)*(.75+.35*R2()),Math.sin(a)*(.75+.35*R2())]});
  return{x:(R2()-.5)*1.5,y:(R2()-.5)*1.5,r:.18+.22*R2(),rot:R2()*TAU,col:['#d9b77c','#c99a5b','#e8d3a8','#b07a4a','#f0e6d0','#9e8a6e'][i%6],pts}});
const CELLS=Array.from({length:9},(_,i)=>{const R2=rng(70+i);return{x:(R2()-.5)*2.6,y:(R2()-.5)*2.6,tilt:.35+.65*R2(),rot:R2()*TAU}});
const RODS=Array.from({length:7},(_,i)=>{const R2=rng(90+i);return{x:(R2()-.5)*.8,y:(R2()-.5)*.8,a:R2()*TAU,l:.26+.1*R2(),ph:R2()*TAU}});
A.ridges=(c,x,y,pw,ph,t,o)=>{const u=pw/o.w,sp=5e-4*u;c.fillStyle='#e9b396';c.fillRect(x-pw/2,y-pw/2,pw,pw);if(sp<1.2)return;
  c.strokeStyle='#b8735d';c.lineWidth=sp*.48;c.lineCap='round';const cx2=x+pw*.08,cy2=y+pw*.12;
  for(let i=1;i<40;i++){const r=i*sp;if(r>pw*1.1)break;c.beginPath();for(let s=0;s<=64;s++){const a=s/64*TAU,w=1+.08*Math.sin(a*3+i*.4);const px=cx2+Math.cos(a)*r*1.25*w,py=cy2+Math.sin(a)*r*w;s?c.lineTo(px,py):c.moveTo(px,py)}c.stroke()}
  if(sp>8){c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<120;i++){const a=i*2.4,r=(3+i%30)*sp;c.beginPath();c.arc(cx2+Math.cos(a)*r*1.25,cy2+Math.sin(a)*r,sp*.08,0,TAU);c.fill()}}
  const v=c.createLinearGradient(x,y-pw/2,x,y+pw/2);v.addColorStop(0,'rgba(255,255,255,.15)');v.addColorStop(1,'rgba(90,30,20,.25)');c.fillStyle=v;c.fillRect(x-pw/2,y-pw/2,pw,pw)};
A.ant=(c,x,y,pw,ph,t,o)=>{const u=pw/o.w;c.fillStyle='#6b4a2e';c.fillRect(x-pw/2,y-pw/2,pw,pw);for(let i=0;i<60;i++){const R2=rng(i);glow(c,x+(R2()-.5)*pw,y+(R2()-.5)*pw,pw*(.03+.06*R2()),R2()<.5?'rgba(140,105,70,.5)':'rgba(60,40,25,.5)')}
  const L=5e-3*u;c.save();c.translate(x,y);c.rotate(-.5);c.scale(L,L);c.strokeStyle='#1d120c';c.lineCap='round';c.lineWidth=.025;
  for(const sd of[-1,1])for(const[k,a]of[[-.06,.7],[.02,1.57],[.1,2.4]]){c.beginPath();c.moveTo(k,0);const ex=k+Math.cos(a)*.28,ey=sd*Math.sin(a)*.2;c.quadraticCurveTo(k+Math.cos(a)*.1,sd*.2,ex-.05,ey+sd*.12);c.stroke()}
  for(const sd of[-1,1]){c.beginPath();c.moveTo(-.33,sd*.03);c.quadraticCurveTo(-.45,sd*.08,-.5,sd*.18);c.stroke()}
  const seg=(px,rx,ry)=>{const g=c.createRadialGradient(px-rx*.3,-ry*.4,0,px,0,rx);g.addColorStop(0,'#7a4a2c');g.addColorStop(.5,'#3a2216');g.addColorStop(1,'#140a06');c.fillStyle=g;c.beginPath();c.ellipse(px,0,rx,ry,0,0,TAU);c.fill()};
  seg(.27,.2,.13);seg(.05,.035,.03);seg(-.07,.12,.06);seg(-.28,.08,.075);c.restore()};
A.sand=(c,x,y,pw,ph,t,o)=>{const u=pw/o.w;c.fillStyle='#2a2318';c.fillRect(x-pw/2,y-pw/2,pw,pw);const S=1e-3*u;
  for(const g of GRAINS){const gx=x+g.x*pw*.5,gy=y+g.y*pw*.5,r=(g.id==='main'?1:1)*g.r*S*1.6;c.save();c.translate(gx,gy);c.rotate(g.rot);c.beginPath();g.pts.forEach((p,i)=>i?c.lineTo(p[0]*r,p[1]*r):c.moveTo(p[0]*r,p[1]*r));c.closePath();
    const gr=c.createRadialGradient(-r*.3,-r*.35,r*.05,0,0,r*1.1);gr.addColorStop(0,shade(g.col,.55));gr.addColorStop(.5,g.col);gr.addColorStop(1,shade(g.col,-.55));c.fillStyle=gr;c.fill();c.restore()}
  const g=GRAINS[0];c.save();c.translate(x,y);const r=.5e-3*u/2*1.15;c.beginPath();g.pts.forEach((p,i)=>i?c.lineTo(p[0]*r,p[1]*r):c.moveTo(p[0]*r,p[1]*r));c.closePath();const gr=c.createRadialGradient(-r*.3,-r*.35,r*.05,0,0,r*1.1);gr.addColorStop(0,'#fff6dc');gr.addColorStop(.5,'#e3c48a');gr.addColorStop(1,'#7a5a30');c.fillStyle=gr;c.fill();c.restore()};
A.hair=(c,x,y,pw,ph,t,o)=>{const u=pw/o.w,hw=7e-5*u;c.fillStyle='#161a20';c.fillRect(x-pw/2,y-pw/2,pw,pw);c.save();c.translate(x,y);c.rotate(-.55);
  const g=c.createLinearGradient(0,-hw/2,0,hw/2);g.addColorStop(0,'#4d535c');g.addColorStop(.3,'#cfd5dd');g.addColorStop(.6,'#9aa2ad');g.addColorStop(1,'#30353c');c.fillStyle=g;c.fillRect(-pw,-hw/2,pw*2,hw);
  c.strokeStyle='rgba(40,45,52,.65)';c.lineWidth=Math.max(.6,hw*.02);const st=hw*.11;for(let s=-pw;s<pw;s+=st){c.beginPath();c.moveTo(s,-hw/2);c.bezierCurveTo(s+st*.9,-hw*.2,s+st*.9,hw*.2,s,hw/2);c.stroke()}c.restore()};
A.skincells=(c,x,y,pw,ph,t,o)=>{const u=pw/o.w,ts=120e-6*u;c.save();c.translate(x,y);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(Math.abs(i*ts)<pw&&Math.abs(j*ts)<pw)c.drawImage(TEX.skin,i*ts-ts/2,j*ts-ts/2,ts,ts);c.restore()};
A.redcells=(c,x,y,pw,ph,t,o)=>{const u=pw/o.w,r=3.75e-6*u;const bg=c.createRadialGradient(x,y,0,x,y,pw*.7);bg.addColorStop(0,'#3a1418');bg.addColorStop(1,'#1a0609');c.fillStyle=bg;c.fillRect(x-pw/2,y-pw/2,pw,pw);
  for(const k of CELLS){const cx2=x+k.x*r*2.2,cy2=y+k.y*r*2.2;c.save();c.translate(cx2,cy2);c.rotate(k.rot);c.scale(1,k.tilt);const g=c.createRadialGradient(-r*.2,-r*.25,r*.05,0,0,r);
    g.addColorStop(0,'#a3202c');g.addColorStop(.35,'#c22a36');g.addColorStop(.72,'#ea4b55');g.addColorStop(.9,'#b51f2c');g.addColorStop(1,'#5e0b14');c.fillStyle=g;circle(c,0,0,r);c.fill();c.restore()}
  const g=c.createRadialGradient(x-r*.2,y-r*.25,r*.05,x,y,r);g.addColorStop(0,'#a3202c');g.addColorStop(.35,'#c22a36');g.addColorStop(.72,'#f05862');g.addColorStop(.9,'#b51f2c');g.addColorStop(1,'#5e0b14');c.fillStyle=g;circle(c,x,y,r);c.fill()};
A.bacteria=(c,x,y,pw,ph,t,o)=>{const u=pw/o.w,L=2e-6*u,w=.55e-6*u;c.fillStyle='#0d1c1a';c.fillRect(x-pw/2,y-pw/2,pw,pw);
  const rod=(bx,by,a,l)=>{c.save();c.translate(bx,by);c.rotate(a);c.strokeStyle='rgba(160,230,200,.45)';c.lineWidth=Math.max(.5,w*.05);
    for(let f=0;f<4;f++){c.beginPath();for(let s=0;s<=30;s++){const px=l/2+s/30*l*1.4,py=(f-1.5)*w*.25+Math.sin(s*.6+t*4+f)*w*.18;s?c.lineTo(px,py):c.moveTo(l/2,py)}c.stroke()}
    const g=c.createLinearGradient(0,-w/2,0,w/2);g.addColorStop(0,'#c9f2d8');g.addColorStop(.4,'#7fd0a0');g.addColorStop(1,'#2e6b4c');c.fillStyle=g;c.beginPath();c.roundRect(-l/2,-w/2,l,w,w/2);c.fill();c.restore()};
  for(const b of RODS)rod(x+b.x*pw,y+b.y*pw,b.a,L*b.l/.3);rod(x,y,-.3,L)};
A.virus=(c,x,y,pw,ph,t,o)=>{const u=pw/o.w,r=.45e-7*u;const bg=c.createRadialGradient(x,y,0,x,y,pw*.6);bg.addColorStop(0,'#1e2230');bg.addColorStop(1,'#0b0d14');c.fillStyle=bg;c.fillRect(x-pw/2,y-pw/2,pw,pw);
  const sp=[];for(let i=0;i<70;i++){const yy=1-2*(i+.5)/70,rr=Math.sqrt(1-yy*yy),a=i*2.39996+t*.15;sp.push([Math.cos(a)*rr,yy,Math.sin(a)*rr])}sp.sort((p,q)=>p[2]-q[2]);
  const spike=(p)=>{const L=r*.32,bx=x+p[0]*r,by=y+p[1]*r,ex=x+p[0]*(r+L),ey=y+p[1]*(r+L);c.strokeStyle='#b8323c';c.lineWidth=Math.max(.6,r*.05);c.beginPath();c.moveTo(bx,by);c.lineTo(ex,ey);c.stroke();ball(c,ex,ey,Math.max(.6,r*.09),'#e0505a',.6+.4*(p[2]+1)/2)};
  for(const p of sp)if(p[2]<0)spike(p);ball(c,x,y,r,'#a9adb8');for(let i=0;i<14;i++){const R2=rng(300+i);ball(c,x+(R2()-.5)*r*1.3,y+(R2()-.5)*r*1.3,r*.07,'#e8a33d',.9)}for(const p of sp)if(p[2]>=0)spike(p)};
A.everest=(c,x,y,pw,ph,t,o)=>{const u=pw/o.w,base=y+ph/2,H=8849*u;if(pw<3)return;
  const P=[[-.5,0],[-.36,.18],[-.28,.12],[-.17,.42],[-.1,.36],[0,1],[.07,.78],[.14,.82],[.24,.5],[.33,.56],[.42,.2],[.5,0]];
  c.beginPath();P.forEach((p,i)=>{const px=x+p[0]*pw,py=base-p[1]*H;i?c.lineTo(px,py):c.moveTo(px,py)});c.closePath();
  const g=c.createLinearGradient(0,base-H,0,base);g.addColorStop(0,'#f4f8ff');g.addColorStop(.28,'#dfe8f4');g.addColorStop(.42,'#8a93a3');g.addColorStop(1,'#3d4452');c.fillStyle=g;c.fill();
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1;c.stroke();
  if(pw>140){const jy=base-10700*u;c.setLineDash([4,5]);c.strokeStyle='rgba(255,255,255,.4)';c.beginPath();c.moveTo(x-pw*.5,jy);c.lineTo(x+pw*.5,jy);c.stroke();c.setLineDash([]);
    text(c,'✈ planes fly here (11 km)',x-pw*.48,jy-10,11,'#dfe8ff','left',600);text(c,'8,849 m',x,base-H-12,12,'#fff',undefined,800)}};

// a distance: a line between two things, each drawn to scale
A.span=(c,x,y,pw,ph,t,o)=>{const x0=x-pw/2,x1=x+pw/2;if(pw<3)return;const col=o.col;
  c.strokeStyle=col;c.globalAlpha=.85;c.lineWidth=1.5;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();
  c.beginPath();c.moveTo(x0,y-7);c.lineTo(x0,y+7);c.moveTo(x1,y-7);c.lineTo(x1,y+7);c.stroke();c.globalAlpha=1;
  const ends=o.ends||[];const BODY={sun:[1.39e9,'#ffc04a'],earth:[1.2742e7,'#4f8fe0'],moon:[3.474e6,'#cfd2d8'],proxima:[2e8,'#ff7a5a']};
  ends.forEach((id,i)=>{const b=BODY[id];if(!b)return;const ex=i?x1:x0,er=b[0]/o.size*pw/2;
    const big=MG.byId[id];if(big&&er>3&&MG.drawDisk&&MG.img[big.img])MG.drawDisk(c,big,ex,y,er*2);else{glow(c,ex,y,Math.max(5,er*2.5),'rgba(255,230,180,.45)');ball(c,ex,y,Math.max(2.2,er),b[1])}
    if(pw>120)text(c,{sun:'Sun',earth:'Earth',moon:'Moon',proxima:'Proxima Centauri'}[id],ex,y+Math.max(er,4)+14,12)})};
A.nearby=A.span;A.lightyear=A.span;A.au=A.span;A.moondist=A.span;
})();
