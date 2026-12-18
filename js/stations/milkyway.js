/* Station: the Milky Way. Units: 1,000 light-years. Seen from above. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,R=MG.util.rng(31);
const arm=(k,th)=>{const r=5*Math.exp(.22*th),a=th+k*Math.PI/2;return[r*Math.cos(a),r*Math.sin(a)]};
const SA=7.5+Math.PI/4,SUN=[26*Math.cos(SA),26*Math.sin(SA)];
const STARS=[];for(let k=0;k<4;k++)for(let i=0;i<260;i++){const th=R()*10.2,[x,y]=arm(k,th),s=1+th*.12;STARS.push([x+(R()-.5)*s*2.4,y+(R()-.5)*s*2.4,R()])}
for(let i=0;i<300;i++){const a=R()*TAU,r=Math.pow(R(),1.6)*18;STARS.push([Math.cos(a)*r,Math.sin(a)*r*.9,R()])}
const GC=Array.from({length:20},()=>{const a=R()*TAU,r=8+R()*38;return[Math.cos(a)*r,Math.sin(a)*r]});
const years=y=>y>=1000?Math.round(y).toLocaleString('en-US'):Math.round(y);
MG.station({id:'milkyway',obj:'milkyway',icon:'🌀',unit:9.46e18,span:140,bg:'space',
  init(st){st.yr=0},
  draw(v){const{c,st}=v,[x,y]=v.P(0,0);
    D.glow(c,x,y,v.L(60),'rgba(150,170,255,.14)','rgba(80,90,200,0)');
    c.setLineDash([6,8]);c.strokeStyle='rgba(180,200,255,.3)';c.lineWidth=1.5;D.circle(c,x,y,v.L(52));c.stroke();c.setLineDash([]);
    for(const[a,b,s]of STARS){const[px,py]=v.P(a,b);c.fillStyle=s<.3?'rgba(255,225,170,.8)':'rgba(190,210,255,.75)';c.fillRect(px,py,1+s*1.4,1+s*1.4)}
    for(let k=0;k<4;k++){c.strokeStyle='rgba(160,185,255,'+(k<2?.3:.2)+')';c.lineWidth=v.L(1.5);c.lineCap='round';c.beginPath();for(let i=0;i<=100;i++){const[a,b]=arm(k,i*.102),[px,py]=v.P(a,b);i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke()}
    c.save();c.translate(x,y);c.rotate(.5);c.fillStyle='rgba(255,215,140,.55)';c.beginPath();c.ellipse(0,0,v.L(8),v.L(2.4),0,0,TAU);c.fill();c.restore();
    D.glow(c,x,y,v.L(6),'rgba(255,240,200,.95)','rgba(255,190,100,0)');
    c.fillStyle='#000';D.circle(c,x,y,3);c.fill();
    c.fillStyle='rgba(255,170,120,.9)';for(const[a,b]of GC){const[px,py]=v.P(a,b);D.circle(c,px,py,2.5);c.fill()}
    const[sx,sy]=v.P(SUN[0],SUN[1]);D.glow(c,sx,sy,12,'rgba(255,230,120,1)','rgba(255,200,60,0)');c.fillStyle='#fff6b0';D.circle(c,sx,sy,3.5);c.fill();
    if(st.yr>0){const px=Math.min(st.yr,100)-50,[dx,dy]=v.P(px,0),[ex,ey]=v.P(-50,0);c.strokeStyle='rgba(255,220,90,.7)';c.lineWidth=2;c.setLineDash([5,5]);c.beginPath();c.moveTo(ex,ey);c.lineTo(dx,dy);c.stroke();c.setLineDash([]);
      D.glow(c,dx,dy,14,'rgba(255,230,120,1)','rgba(255,200,60,0)');D.text(c,years(st.yr*1000)+' years',dx,dy-20,14,'#ffe27a','center',900)}},
  labels(v){const a=(k,th,t,f,s)=>({at:arm(k,th),t,f,side:s});
    return[{at:[0,0],t:'Sagittarius A*',f:'A black hole in the very middle, about 4 million times heavier than our Sun.',side:'l'},
    {at:[Math.cos(.5)*6,Math.sin(.5)*6],t:'Central bar',f:'A thick bar of old yellow stars crosses the middle.',side:'r'},
    {at:SUN,t:'Sun is here',f:'We are about 26,000 light-years from the middle, out in the suburbs.',side:'r'},
    {at:[SUN[0]-2,SUN[1]-2.5],t:'Orion Spur',f:'A small side-branch of stars where our Sun lives.',side:'l'},
    a(0,8.6,'Perseus Arm','A big arm of stars farther out than us.','r'),a(1,6.9,'Sagittarius Arm','An arm closer to the middle, full of glowing star nurseries.','l'),
    a(2,5.2,'Scutum–Centaurus Arm','One of the two biggest arms of the galaxy.','l'),
    {at:GC[2],t:'Globular cluster',f:'A ball of a million very old stars. There are about 150 around the Milky Way.',side:'r'},
    {at:[0,-52],t:'Halo',f:'A thin ring of old stars and invisible dark matter wraps all around.',side:'r'}]},
  exp(el,L,st){L.h(el,'Cross the galaxy at light speed');
    L.guess(el,{q:'If you could fly at the speed of light, how many years would it take to cross the Milky Way?',min:10,max:1e7,log:true,value:1000,fmt:v=>Math.round(v).toLocaleString('en-US')+' years',answer:100000,answerText:'about 100,000 years',explain:'Light is the fastest thing there is, and it still takes ages!'});
    L.slider(el,{label:'Time travelling',min:0,max:100,step:1,value:st.yr,fmt:v=>years(v*1000)+' years',oninput:v=>{st.yr=v}});
    L.note(el,'The glowing dot is you, flying at light speed from one side of the galaxy to the other.')}});
})();
