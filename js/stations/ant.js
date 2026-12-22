/* Station: an ant. Units: 1 millimetre. Ant, sand grains, and a "shrink yourself" slider. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2;
const R=MG.util.rng(5),GR=[[-3.4,2.3,.55],[3.1,2.4,.5],[-2.6,-2.6,.5],[3.4,-2.3,.6],[0.4,-3.1,.45],[-0.8,3.1,.5],[5.2,.3,.45],[-5,0,.5]].map(g=>[...g,Array.from({length:7},(_,i)=>.8+R()*.4)]);
const A=-.25,K=.84;                                  // K makes the body exactly 5 mm long, like the number on the card
const q=(px,py)=>{const co=Math.cos(A)*K,si=Math.sin(A)*K;return[px*co-py*si,px*si+py*co]};
MG.antEnds=()=>[q(-3.3,0),q(2.65,0)];
const hum=m=>m>=1?(+m.toFixed(2))+' m':m>=.01?Math.round(m*100)+' cm':(+(m*1000).toFixed(1))+' mm';
MG.station({id:'ant',obj:'ant',icon:'🐜',unit:1e-3,span:9,bg:'micro',
  init(st){st.h=1.7},
  draw(v){const{c,st,t}=v,[x,y]=v.P(0,0),s=v.s;
    for(const[gx,gy,r,ws]of GR){const[px,py]=v.P(gx,gy);const g=c.createRadialGradient(px-r*s*.4,py-r*s*.5,0,px,py,r*s*1.25);g.addColorStop(0,'#fff0cf');g.addColorStop(.45,'#dcb878');g.addColorStop(1,'#8d683a');c.fillStyle=g;c.strokeStyle='rgba(70,45,20,.7)';c.lineWidth=1.5;c.beginPath();ws.forEach((w,i)=>{const a=i/7*TAU;const X=px+Math.cos(a)*r*s*w,Y=py+Math.sin(a)*r*s*w;i?c.lineTo(X,Y):c.moveTo(X,Y)});c.closePath();c.fill();c.stroke()}
    c.save();c.translate(x,y);c.rotate(A);c.scale(s*K,s*K);c.strokeStyle='#8a5a38';c.lineCap='round';c.lineWidth=.07;
    for(const sd of[-1,1])for(const[k,a,ph]of[[.9,.9,0],[.45,1.6,2],[.1,2.4,4]]){const sw=Math.sin(t*3+ph+(sd>0?1.5:0))*.12;c.beginPath();c.moveTo(k,sd*.2);c.quadraticCurveTo(k+Math.cos(a)*.7,sd*1.1,k+Math.cos(a)*1.3+sw,sd*1.8);c.stroke()}
    c.lineWidth=.04;for(const sd of[-1,1]){c.beginPath();c.moveTo(2.5,sd*.2);c.lineTo(3.2,sd*.9);c.lineTo(3.9,sd*.8+Math.sin(t*2)*.1*sd);c.stroke()}
    c.lineWidth=.06;for(const sd of[-1,1]){c.beginPath();c.moveTo(2.6,sd*.2);c.quadraticCurveTo(3.25,sd*.1,3.2,sd*.02);c.stroke()}
    const seg=(px,rx,ry)=>{const g=c.createRadialGradient(px-rx*.3,-ry*.4,0,px,0,rx);g.addColorStop(0,'#8a5230');g.addColorStop(.5,'#3a2216');g.addColorStop(1,'#140a06');c.fillStyle=g;c.beginPath();c.ellipse(px,0,rx,ry,0,0,TAU);c.fill()};
    seg(-1.9,1.4,.95);seg(-.45,.5,.2);seg(.4,.85,.5);seg(2,.65,.55);c.restore();
    if(st.h<.05){const hu=st.h*1000,ph=v.L(hu),[hx,hy]=v.P(-6.4,3.5);MG.art.human(c,hx,hy-ph/2+0,ph,ph,t)}},
  caption(v){const h=v.st.h;return'Your height: '+hum(h)+(h<=.0051?' — you are now ant-sized!':h>v.H*v.mpp?' — taller than this whole picture!':'')},
  labels(v){
    return[{at:q(2,.15),t:'Head',f:'Has the eyes, mouth and feelers.',side:'r'},
    {at:q(3.55,.85),t:'Antennae',f:'Feelers for smelling, touching and tasting the air.',side:'r'},
    {at:q(3.0,.12),t:'Mandibles',f:'Strong jaws for carrying food and digging.',side:'r'},
    {at:q(.4,.2),t:'Thorax',f:'The middle part. All six legs are joined here.',side:'l'},
    {at:q(-1.9,.2),t:'Abdomen',f:'The back part. Food is digested here.',side:'l'},
    {at:q(1.41,-1.05),t:'Legs × 6',f:'All insects have six legs. An ant can carry 50 times its own weight.',side:'l'},
    {at:[GR[3][0],GR[3][1]],t:'Sand grain: about 1 mm',f:'One grain of sand is about a fifth as long as this ant.',side:'r'}]},
  exp(el,L,st){L.h(el,'Shrink yourself!');
    L.guess(el,{q:'How many times smaller than you is a 5 mm ant?',min:10,max:100000,log:true,value:50,fmt:v=>Math.round(v).toLocaleString('en-US')+' times',answer:340,answerText:'about 340 times',explain:'1.7 m ÷ 5 mm is about 340. At ant size, you could sit on a grain of rice.'});
    const f=v=>10**(Math.log10(.005)+v*(Math.log10(1.7)-Math.log10(.005)));
    const back=h=>(Math.log10(h)-Math.log10(.005))/(Math.log10(1.7)-Math.log10(.005));
    L.slider(el,{label:'How big are you?',min:0,max:1,step:.005,value:back(st.h),fmt:v=>hum(f(v)),oninput:v=>{st.h=f(v)}});
    L.note(el,'Slide left to shrink until you are as small as the ant.')}});
})();
