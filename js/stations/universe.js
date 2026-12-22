/* Station: the observable universe. Units: one billion light-years. A cosmic web drawn in code. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,EDGE=46.5;
const R=MG.util.rng(77),VOIDS=[[-22,-12,10],[16,-24,9],[24,14,11],[-8,26,9],[-34,18,6]],N=[];
while(N.length<70){const a=R()*TAU,r=Math.sqrt(R())*44,x=Math.cos(a)*r,y=Math.sin(a)*r;
  if(r<3||VOIDS.some(([vx,vy,vr])=>Math.hypot(x-vx,y-vy)<vr))continue;if(N.every(n=>Math.hypot(n[0]-x,n[1]-y)>4))N.push([x,y,R()])}
const LINKS=[];N.forEach((n,i)=>{N.map((m,j)=>[Math.hypot(n[0]-m[0],n[1]-m[1]),j]).filter(p=>p[1]!==i).sort((a,b)=>a[0]-b[0]).slice(0,2).forEach(([d,j])=>{if(d<13)LINKS.push([i,j,(R()-.5)*3])})});
// The web is painted once: thousands of faint galaxies strung along each thread, brighter where threads meet.
let WEB=null;const PX=1500;
function web(){if(WEB)return WEB;const k=MG.util.canvas(PX),c=k.getContext('2d'),q=MG.util.rng(5),f=PX/(2*EDGE*1.02),X=a=>PX/2+a*f,g=()=>q()+q()+q()-1.5;c.globalCompositeOperation='lighter';
  c.save();D.circle(c,PX/2,PX/2,EDGE*f);c.clip();
  const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(X(x),X(y),r,0,TAU);c.fill()},out=(x,y)=>VOIDS.some(([vx,vy,vr])=>Math.hypot(x-vx,y-vy)<vr*.92);
  // stray galaxies everywhere except in the voids
  for(let i=0;i<5200;i++){const a=q()*TAU,r=Math.sqrt(q())*EDGE,x=Math.cos(a)*r,y=Math.sin(a)*r;if(!out(x,y))dot(x,y,.4+q()*.7,`rgba(190,180,255,${.06+q()*.24})`)}
  // links between neighbours, plus one more from each knot, so the web closes up around the voids
  const all=LINKS.slice();N.forEach((n,i)=>{const o=N.map((m,j)=>[Math.hypot(n[0]-m[0],n[1]-m[1]),j]).sort((a,b)=>a[0]-b[0])[3];if(o[0]<13&&i%2&&!out((n[0]+N[o[1]][0])/2,(n[1]+N[o[1]][1])/2))all.push([i,o[1],(q()-.5)*4])});
  for(const[i,j,b0]of all){const a=N[i],m=N[j],b=b0*1.7,dx=m[0]-a[0],dy=m[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,ph=q()*TAU,wv=.35+q()*.5,
      at=u=>{const s=Math.sin(u*Math.PI),o=s*b+Math.sin(u*9+ph)*wv*s;return[a[0]+dx*u+nx*o,a[1]+dy*u+ny*o]},str=.45+q()*.55;
    for(let p=0;p<d*3;p++){const[x,y]=at(q());D.glow(c,X(x),X(y),f*(1.1+q()*1.3),`rgba(112,92,230,${.075*str})`,'rgba(90,70,220,0)')}
    for(let p=0;p<d*62*str;p++){const u=q(),e=Math.abs(u-.5)*2,[x,y]=at(u),w=1.05-.35*e,g1=g()*w,g2=g()*w*.6,warm=q()<.18+.5*e*e;
      dot(x+nx*g1+g2*.3,y+ny*g1+g2*.3,.4+q()*q()*1.5,warm?`rgba(255,206,150,${.14+q()*.5})`:`rgba(184,172,255,${.1+q()*.42})`)}
    // small groups of galaxies along the way
    for(let p=0;p<2;p++){const[x,y]=at(.2+q()*.6);D.glow(c,X(x),X(y),f*(.5+q()*.7),'rgba(255,214,170,.5)','rgba(255,170,130,0)')}}
  for(const[a,b,s]of N){D.glow(c,X(a),X(b),f*(1.3+s*2.4),'rgba(255,190,130,.42)','rgba(255,130,110,0)');D.glow(c,X(a),X(b),f*(.28+s*.55),'rgba(255,248,230,.95)','rgba(255,215,160,0)');
    for(let i=0;i<40+s*70;i++){const r=g()*(.8+s*1.2),t=q()*TAU;dot(a+Math.cos(t)*r,b+Math.sin(t)*r,.4+q()*1.1,`rgba(255,226,190,${.2+q()*.6})`)}}
  c.restore();return WEB=k}
const dl=g=>g<1?Math.round(g*1000)+' million years':g.toFixed(1)+' billion years';
MG.station({id:'universe',obj:'universe',icon:'🌌',unit:9.46e24,span:130,bg:'space',
  init(st){st.gly=0},
  draw(v){const{c,st,t}=v,[x,y]=v.P(0,0),r=v.L(EDGE);
    D.glow(c,x,y,r*1.05,'rgba(120,150,255,.16)','rgba(60,80,200,0)');
    const w=v.L(2*EDGE*1.02);c.globalCompositeOperation='lighter';c.drawImage(web(),x-w/2,y-w/2,w,w);c.globalCompositeOperation='source-over';
    c.setLineDash([8,6]);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.5;D.circle(c,x,y,r);c.stroke();c.setLineDash([]);
    if(st.gly>0){const rr=v.L(st.gly);c.strokeStyle='rgba(255,220,90,'+(.75+.25*Math.sin(t*4))+')';c.lineWidth=3;D.circle(c,x,y,rr);c.stroke();
      D.text(c,'light has gone '+dl(st.gly),x,y+rr+18,14,'#ffe27a','center',900)}
    D.glow(c,x,y,v.s*4,'rgba(255,255,255,.9)','rgba(120,170,255,0)');c.fillStyle='#fff';D.circle(c,x,y,3);c.fill()},
  labels(v){const n=N.slice().sort((a,b)=>b[2]-a[2])[0],m=N.find(q=>q[0]>8&&q[0]<30&&q[1]>0&&q[1]<30)||N[3];
    return[{at:[0,0],t:'You are here',f:'The Milky Way is a tiny dot in the very middle of our view. Everything we can see is around us.',side:'l'},
    {at:[0,-EDGE],t:'Edge of what we can see',f:'Light from farther away has not had time to reach us yet. It is about 46 billion light-years away now.',side:'r'},
    {at:[VOIDS[0][0],VOIDS[0][1]],t:'Void',f:'A huge empty bubble with almost no galaxies. Some are 1 billion light-years wide.',side:'l'},
    {at:[VOIDS[2][0],VOIDS[2][1]],t:'Another void',f:'Galaxies live on the walls around these empty bubbles, like foam.',side:'r'},
    {at:[n[0],n[1]],t:'Galaxy cluster',f:'A knot of thousands of galaxies held together by gravity.',side:n[0]<0?'l':'r'},
    {at:[(m[0]+N[LINKS.find(l=>l[0]===N.indexOf(m))?.[1]||0][0])/2,m[1]*.9],t:'Galaxy filament',f:'Galaxies line up in long threads, making a giant web across space.',side:'r'}]},
  exp(el,L,st){L.h(el,'How far can light get?');
    L.guess(el,{q:'The universe is 13.8 billion years old. How far away is the edge of what we can see, in billion light-years?',min:5,max:200,log:true,value:14,fmt:v=>Math.round(v)+' billion',answer:46.5,answerText:'about 46 billion light-years',
      explain:'More than 13.8, because space stretched while the light was travelling!'});
    L.slider(el,{label:'Light travels for',min:0,max:13.8,step:.1,value:st.gly,fmt:v=>v?v.toFixed(1)+' billion years':'start',oninput:v=>{st.gly=v}});
    L.note(el,'The yellow ring shows how far light would go in a world that does not stretch. The dashed edge is much farther out, because space itself kept growing while light was on its way.')}});
})();
