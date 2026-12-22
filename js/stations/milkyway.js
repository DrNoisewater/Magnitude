/* Station: the Milky Way. Units: 1,000 light-years. Seen from above. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,R=MG.util.rng(31);
// The picture is NASA's artist's concept (R. Hurt), drawn from measurements of the real arms. In it the Sun sits
// straight below the centre, and the whole square is 124,000 light-years wide.
const PIC=124,SUN=[0,26];
const GC=Array.from({length:20},()=>{const a=R()*TAU,r=8+R()*38;return[Math.cos(a)*r,Math.sin(a)*r]});
const years=y=>y>=1000?Math.round(y).toLocaleString('en-US'):Math.round(y);
MG.station({id:'milkyway',obj:'milkyway',icon:'🌀',unit:9.46e18,span:140,bg:'space',
  init(st){st.yr=0},
  draw(v){const{c,st}=v,[x,y]=v.P(0,0);
    const im=MG.glowed('milkyway'),w=v.L(PIC);
    if(im){c.globalCompositeOperation='lighter';c.drawImage(im,x-w/2,y-w/2,w,w);c.globalCompositeOperation='source-over'}else{D.glow(c,x,y,v.L(52),'rgba(150,170,255,.35)','rgba(80,90,200,0)');D.glow(c,x,y,v.L(9),'rgba(255,230,170,.9)','rgba(255,190,100,0)')}
    c.setLineDash([6,8]);c.strokeStyle='rgba(200,215,255,.32)';c.lineWidth=1.5;D.circle(c,x,y,v.L(54));c.stroke();c.setLineDash([]);
    for(const[a,b]of GC){const[px,py]=v.P(a,b);D.glow(c,px,py,6,'rgba(255,215,160,.95)','rgba(255,170,100,0)');c.fillStyle='#ffe9c9';D.circle(c,px,py,1.7);c.fill()}
    const[sx,sy]=v.P(SUN[0],SUN[1]);D.glow(c,sx,sy,12,'rgba(255,230,120,1)','rgba(255,200,60,0)');c.fillStyle='#fff6b0';D.circle(c,sx,sy,3.5);c.fill();
    if(st.yr>0){const px=Math.min(st.yr,100)-50,[dx,dy]=v.P(px,0),[ex,ey]=v.P(-50,0);c.strokeStyle='rgba(255,220,90,.7)';c.lineWidth=2;c.setLineDash([5,5]);c.beginPath();c.moveTo(ex,ey);c.lineTo(dx,dy);c.stroke();c.setLineDash([]);
      D.glow(c,dx,dy,14,'rgba(255,230,120,1)','rgba(255,200,60,0)');D.text(c,years(st.yr*1000)+' years',dx,dy-20,14,'#ffe27a','center',900)}},
  labels:()=>[{at:[0,0],t:'Sagittarius A*',f:'A black hole in the very middle, about 4 million times heavier than our Sun.',side:'l'},
    {at:[4.5,-4.5],t:'Central bar',f:'A thick bar of old yellow stars crosses the middle.',side:'r'},
    {at:SUN,t:'Sun is here',f:'We are about 26,000 light-years from the middle, out in the suburbs.',side:'r'},
    {at:[-2.6,26.4],t:'Orion Spur',f:'A small side-branch of stars where our Sun lives.',side:'l'},
    {at:[4.6,31.4],t:'Perseus Arm',f:'A big arm of stars farther out than us.',side:'r'},
    {at:[-4.5,20.6],t:'Sagittarius Arm',f:'A smaller arm between us and the middle, full of glowing star nurseries.',side:'l'},
    {at:[2.8,14.6],t:'Scutum–Centaurus Arm',f:'One of the two biggest arms of the galaxy.',side:'r'},
    {at:GC[2],t:'Globular cluster',f:'A ball of up to a million very old stars. There are about 150 around the Milky Way.',side:'r'},
    {at:[0,-54],t:'Halo',f:'A huge, faint ball of old stars and invisible dark matter surrounds the whole galaxy.',side:'r'}],
  exp(el,L,st){L.h(el,'Cross the galaxy at light speed');
    L.guess(el,{q:'If you could fly at the speed of light, how many years would it take to cross the Milky Way?',min:10,max:1e7,log:true,value:1000,fmt:v=>Math.round(v).toLocaleString('en-US')+' years',answer:100000,answerText:'about 100,000 years',explain:'Light is the fastest thing there is, and it still takes ages!'});
    L.slider(el,{label:'Time travelling',min:0,max:100,step:1,value:st.yr,fmt:v=>years(v*1000)+' years',oninput:v=>{st.yr=v}});
    L.note(el,'The glowing dot is you, flying at light speed from one side of the galaxy to the other.')}});
})();
