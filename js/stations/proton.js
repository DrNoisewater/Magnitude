/* Station: a proton. Units: 1 femtometre. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,CX=0,CY=-.28,PR=.85;
const Q=[{n:'u',col:'#ff4a4a',a:-1.2},{n:'u',col:'#4ade6a',a:.9},{n:'d',col:'#4a8cff',a:3.1}];
const pos=t=>Q.map((q,i)=>{const a=q.a+t*.5,r=.4+.05*Math.sin(t*3+i*2);return[CX+Math.cos(a)*r,CY+Math.sin(a)*r*.9]});
const SEA=Array.from({length:34},(_,i)=>{const r=MG.util.rng(70+i);return{a:r()*TAU,d:Math.sqrt(r())*.78,ph:r()*TAU,sp:.8+r()*1.4,c:['#ffb0b0','#a0ffb8','#a8c8ff','#ffe28a'][i%4]}});
function spring(c,x0,y0,x1,y1,u,t,col){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,n=14;c.strokeStyle=col;c.lineWidth=Math.max(2,u*.03);c.beginPath();
  for(let i=0;i<=n*8;i++){const s=i/(n*8),w=Math.sin(s*n*TAU-t*6)*u*.05*Math.sin(s*Math.PI),k=s;i?c.lineTo(x0+dx*k+nx*w,y0+dy*k+ny*w):c.moveTo(x0+dx*k+nx*w,y0+dy*k+ny*w)}c.stroke()}
MG.station({id:'proton',obj:'proton',icon:'🔴',unit:1e-15,span:3.3,bg:'space',
  init(st){st.pie=false},
  draw(v){const{c,t,st}=v,u=v.L(1),[x,y]=v.P(CX,CY),r=u*PR;
    D.glow(c,x,y,r*1.5,'rgba(255,120,160,.25)','rgba(255,120,160,0)');
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,150,170,.5)');g.addColorStop(.85,'rgba(255,100,140,.35)');g.addColorStop(1,'rgba(255,200,220,.75)');c.fillStyle=g;D.circle(c,x,y,r);c.fill();
    // sea of virtual quarks and antiquarks flickering in and out
    for(const s of SEA){const k=Math.max(0,Math.sin(t*s.sp+s.ph));if(k<.05)continue;const px=x+Math.cos(s.a+t*.1)*s.d*r,py=y+Math.sin(s.a+t*.1)*s.d*r;c.globalAlpha=k*.8;D.ball(c,px,py,u*.045,s.c);c.globalAlpha=1}
    const p=pos(t).map(a=>v.P(a[0],a[1]));
    for(let i=0;i<3;i++){const j=(i+1)%3;spring(c,p[i][0],p[i][1],p[j][0],p[j][1],u,t+i,'rgba(255,240,150,.9)')}
    Q.forEach((q,i)=>{D.glow(c,p[i][0],p[i][1],u*.2,q.col,'rgba(0,0,0,0)');D.ball(c,p[i][0],p[i][1],u*.11,q.col);D.text(c,q.n,p[i][0],p[i][1],Math.max(11,u*.1),'#fff','center',900)});
    // mass pie: quarks' own mass is only about 1%
    if(!st.pie)return;   // it gives the answer away, so it waits for the guess
    const[px,py]=v.P(0,.97),pr=u*.2;c.fillStyle='#ffb347';D.circle(c,px,py,pr);c.fill();c.fillStyle='#4ade6a';c.beginPath();c.moveTo(px,py);c.arc(px,py,pr,-Math.PI/2,-Math.PI/2+TAU*.012);c.closePath();c.fill();
    c.strokeStyle='#fff';c.lineWidth=1.5;D.circle(c,px,py,pr);c.stroke();
    if(v.W<600){// phone: both captions to the right of the pie so nothing runs off the edge
      D.text(c,'Where a proton\'s mass comes from',px,py-pr-12,11,'rgba(255,255,255,.75)');D.text(c,'1% = the quarks\' own mass',px+pr+10,py-8,11,'#4ade6a','left',800);D.text(c,'99% = energy',px+pr+10,py+8,11,'#ffb347','left',800)}
    else{c.strokeStyle='#4ade6a';c.lineWidth=2;c.beginPath();c.moveTo(px,py-pr);c.lineTo(px+u*.28,py-pr-u*.12);c.stroke();
      D.text(c,'1% = the quarks\' own mass',px+u*.3,py-pr-u*.12,13,'#4ade6a','left',800);D.text(c,'99% energy: movement + gluons',px-pr-8,py+4,13,'#ffb347','right',800);D.text(c,'Where a proton\'s mass comes from',px,py+pr+14,12,'rgba(255,255,255,.75)')}},
  labels:v=>{const p=pos(v.t),G=(i,j)=>[(p[i][0]+p[j][0])/2,(p[i][1]+p[j][1])/2];return[
    {at:p[0],t:'Up quark (red charge)',f:'One of the 3 smallest known building blocks inside a proton. Its "colour charge" is nothing to do with real colours.',side:'l'},
    {at:p[1],t:'Up quark (green charge)',f:'Two up quarks and one down quark make a proton. The three colour charges (red, green, blue) always add up to "no colour", like colours of light make white.',side:'r'},
    {at:p[2],t:'Down quark (blue charge)',f:'The third quark. The strong force always keeps all 3 colour charges together.',side:'l'},
    {at:G(0,1),t:'Gluons (the springs)',f:'Carriers of the strong force. They act like very strong springs. They never let a quark escape on its own.',side:'r'},
    {at:[CX+Math.cos(SEA[3].a)*SEA[3].d*PR,CY+Math.sin(SEA[3].a)*SEA[3].d*PR],t:'Sea of virtual quarks',f:'Pairs of quarks pop in and out of existence all the time inside a proton. They are real enough to be measured.',side:'r'},
    {at:[CX+PR*.72,CY-PR*.69],t:'The proton',f:'About 1.7 fm across. About 6 trillion of them side by side would fit across 1 cm.',side:'r'}]},
  exp(el,L,st){L.h(el,'Where does a proton\'s weight come from?');
    L.guess(el,{q:'What percent of a proton\'s mass is the mass of its three quarks?',min:.1,max:100,log:true,value:50,fmt:v=>(v<10?v.toFixed(1):Math.round(v))+'%',answer:1,answerText:'about 1%',onReveal(){st.pie=true},
      explain:'The quarks weigh only about 1%. The other 99% is energy: the quarks whizzing around and the gluon springs pulling. Because E = mc², energy has mass. Nearly everything you touch gets its weight this way.'});
    L.note(el,'After your guess, a pie chart appears under the proton. The little green slice is the quarks\' own mass.')}});
})();
