/* Station: the observable universe. Units: one billion light-years. A cosmic web drawn in code. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,EDGE=46.5;
const R=MG.util.rng(77),VOIDS=[[-22,-12,10],[16,-24,9],[24,14,11],[-8,26,9],[-34,18,6]],N=[];
while(N.length<70){const a=R()*TAU,r=Math.sqrt(R())*44,x=Math.cos(a)*r,y=Math.sin(a)*r;
  if(r<3||VOIDS.some(([vx,vy,vr])=>Math.hypot(x-vx,y-vy)<vr))continue;if(N.every(n=>Math.hypot(n[0]-x,n[1]-y)>4))N.push([x,y,R()])}
const LINKS=[];N.forEach((n,i)=>{N.map((m,j)=>[Math.hypot(n[0]-m[0],n[1]-m[1]),j]).filter(p=>p[1]!==i).sort((a,b)=>a[0]-b[0]).slice(0,2).forEach(([d,j])=>{if(d<13)LINKS.push([i,j,(R()-.5)*3])})});
const DUST=Array.from({length:500},()=>{const a=R()*TAU,r=Math.sqrt(R())*EDGE;return[Math.cos(a)*r,Math.sin(a)*r,R()]});
const dl=g=>g<1?Math.round(g*1000)+' million years':g.toFixed(1)+' billion years';
MG.station({id:'universe',obj:'universe',icon:'🌌',unit:9.46e24,span:130,bg:'space',
  init(st){st.gly=0},
  draw(v){const{c,st,t}=v,[x,y]=v.P(0,0),r=v.L(EDGE);
    D.glow(c,x,y,r*1.05,'rgba(120,150,255,.16)','rgba(60,80,200,0)');
    c.fillStyle='rgba(190,205,255,.5)';for(const[a,b,s]of DUST){const[px,py]=v.P(a,b);c.fillRect(px,py,1+s,1+s)}
    c.lineCap='round';for(const[i,j,bend]of LINKS){const a=N[i],b=N[j],[ax,ay]=v.P(a[0],a[1]),[bx,by]=v.P(b[0],b[1]),mx=(ax+bx)/2+bend*v.s*.6,my=(ay+by)/2-bend*v.s*.6;
      c.strokeStyle='rgba(150,175,255,.35)';c.lineWidth=Math.max(1,v.s*.35);c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(mx,my,bx,by);c.stroke();
      c.strokeStyle='rgba(230,235,255,.45)';c.lineWidth=1;c.stroke()}
    for(const[a,b,s]of N){const[px,py]=v.P(a,b);D.glow(c,px,py,v.s*(1.2+s*1.6),'rgba(255,235,200,.9)','rgba(255,200,140,0)')}
    c.setLineDash([8,6]);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.5;D.circle(c,x,y,r);c.stroke();c.setLineDash([]);
    if(st.gly>0){const rr=v.L(st.gly);c.strokeStyle='rgba(255,220,90,'+(.75+.25*Math.sin(t*4))+')';c.lineWidth=3;D.circle(c,x,y,rr);c.stroke();D.glow(c,x,y,rr,'rgba(255,220,90,.0)','rgba(255,220,90,0)');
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
