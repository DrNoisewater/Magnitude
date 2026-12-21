/* Station: an atom's nucleus. Units: 1 femtometre (a millionth of a billionth of a metre). */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,NR=.8;
const EL={H:['Hydrogen',1,0],He:['Helium',2,2],C:['Carbon',6,6],O:['Oxygen',8,8],Fe:['Iron',26,30],U:['Uranium',92,146]};
const rad=A=>Math.max(1.2*Math.cbrt(A),NR);
// pack protons and neutrons into a ball by letting them push each other apart
function pack(sym){const[,p,n]=EL[sym],A=p+n,R=rad(A),q=MG.util.rng(40+A),pts=[];
  for(let i=0;i<A;i++){let x,y,z;do{x=q()*2-1;y=q()*2-1;z=q()*2-1}while(x*x+y*y+z*z>1);pts.push({x:x*R*.9,y:y*R*.9,z:z*R*.9,p:0})}
  const order=pts.map((_,i)=>i).sort(()=>q()-.5);order.slice(0,p).forEach(i=>pts[i].p=1);
  for(let it=0;it<140&&A>1;it++){for(let i=0;i<A;i++)for(let j=i+1;j<A;j++){const a=pts[i],b=pts[j];let dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.hypot(dx,dy,dz)||.01;if(d<2*NR*.93){const f=(2*NR*.93-d)/d*.5;a.x-=dx*f;a.y-=dy*f;a.z-=dz*f;b.x+=dx*f;b.y+=dy*f;b.z+=dz*f}}
    for(const a of pts){const d=Math.hypot(a.x,a.y,a.z),m=R-NR;if(d>m){a.x*=m/d;a.y*=m/d;a.z*=m/d}else a.x*=.999,a.y*=.999,a.z*=.999}}
  pts.sort((a,b)=>a.z-b.z);return pts}
const S=MG.station({id:'nucleus',obj:'nucleus',icon:'⚛️',unit:1e-15,span:8.5,bg:'space',
  init(st){st.el='C';st.pts=pack('C')},
  draw(v){const{c,st}=v,[x,y]=v.P(0,0),u=v.L(1),A=EL[st.el][1]+EL[st.el][2],R=rad(A);
    D.glow(c,x,y,u*R*1.5,'rgba(255,150,100,.22)','rgba(255,150,100,0)');
    for(const a of st.pts)D.ball(c,x+a.x*u,y+a.y*u,u*NR,a.p?'#ff5a5a':'#6aa0ff');
    c.setLineDash([5,5]);c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.5;D.circle(c,x,y,u*rad(12));c.stroke();c.setLineDash([]);
    D.text(c,'dashed circle = a carbon nucleus',x,y-u*rad(12)-12,12,'rgba(255,255,255,.7)');
    const g=v.W<600?10:18,ay=y+u*R+g;D.arrow(c,x,ay,x-u*R,ay,'#ffd9a8',1.5,6);D.arrow(c,x,ay,x+u*R,ay,'#ffd9a8',1.5,6);
    D.text(c,EL[st.el][0]+': about '+(2*R).toFixed(1)+' fm across',x,ay+(v.W<600?14:18),v.W<600?12:14,'#ffd9a8')},
  labels:v=>{const st=v.st,pts=st.pts,pr=[...pts].reverse().find(a=>a.p),ne=[...pts].reverse().find(a=>!a.p),R=rad(pts.length),rr=Math.max(...pts.map(a=>Math.hypot(a.x,a.y)))+NR*.4,L=[];
    if(pr)L.push({at:[pr.x,pr.y],t:'Proton',f:'Positive charge. How many protons there are decides which element it is.',side:'l'});
    if(ne)L.push({at:[ne.x,ne.y],t:'Neutron',f:'No charge. It acts like glue between the protons, so they do not push each other apart.',side:'r'});
    else L.push({at:[0,R*.55],t:'No neutrons!',f:'Normal hydrogen is the only atom with no neutrons at all.',side:'r'});
    L.push({at:[rr*.55,-rr*.7],t:'The nucleus',f:'Almost all of an atom\'s weight sits in this tiny ball, which is about 100,000 times smaller than the atom.',side:'r'});
    if(pts.length>1){if(!st.sf||st.sf.pts!==pts){const a=pts[pts.length-1];let b=null,bd=1e9;for(const p of pts)if(p!==a){const d=Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z);if(d<bd){bd=d;b=p}}st.sf={pts,a,b}}
      const{a,b}=st.sf;L.push({at:[(a.x+b.x)/2,(a.y+b.y)/2],t:'Strong force',f:'The strongest force in nature. It grabs the particles and holds them together, only when they touch.',side:'l'})}
    return L},
  exp(el,L,st){L.h(el,'Build a nucleus');
    L.select(el,'Pick an element',Object.entries(EL).map(([k,[n,p,nn]])=>[k,`${n} (${k}): ${p} protons, ${nn} neutrons`]),st.el,k=>{st.el=k;st.pts=pack(k);S.span=Math.max(6,3.1*rad(EL[k][1]+EL[k][2]))});
    L.note(el,'Red balls are protons, blue are neutrons. Watch the size: a nucleus grows with the cube root of the number of particles, about 1.2 fm × A<sup>1/3</sup>. Uranium has 238 particles but is only about 4 times wider than helium.');
    L.guess(el,{q:'Imagine a nucleus is a marble, 1 cm across. How wide would the whole atom around it be, in metres?',min:.1,max:1e5,log:true,value:3,fmt:v=>v<1000?Math.round(v*10)/10+' m':(v/1000).toFixed(1)+' km',answer:250,answerText:'about 250 metres',
      explain:'The atom is about 25,000 times wider than its nucleus. That is 2 or 3 football pitches, and nearly all of it is empty space!'})}});
})();
