/* Station: the Planck length. Units: one power of ten. y runs down from the proton (1e-15 m, y=-10.8) to the Planck length (1.6e-35 m, y=+10). */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,AX=-3.2,Y=e=>-10.8+(-15-e),SUP=n=>String(n).replace(/-/g,'⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
MG.station({id:'planck',obj:'planck',icon:'❓',unit:1,span:28,bg:'space',scaleFree:true,
  learn:'<p>This is not a true-size picture. Every tick on the line is <b>10 times smaller</b> than the one above it.</p>',
  init(st){st.k=0;st.on=false},
  draw(v){const{c,t,st}=v,P=v.P,u=v.L(1),sm=u<20,F=k=>Math.max(10,Math.min(k,u*k/30));   // text shrinks with the picture on a small screen
    // the desert: from the limit of our measurements (1e-19) down to nearly the Planck length
    const[dx0,dy0]=P(AX+.3,Y(-19)),[,dy1]=P(0,Y(-34));const gd=c.createLinearGradient(0,dy0,0,dy1);gd.addColorStop(0,'rgba(220,170,90,.38)');gd.addColorStop(1,'rgba(220,170,90,.12)');c.fillStyle=gd;c.fillRect(dx0,dy0,u*9.2,dy1-dy0);
    c.strokeStyle='rgba(255,220,150,.5)';c.setLineDash([6,5]);c.strokeRect(dx0,dy0,u*9.2,dy1-dy0);c.setLineDash([]);
    D.text(c,'THE DESERT',...P(AX+4.9,-1),F(22),'#ffd9a0','center',900);if(!sm){D.text(c,'Nobody knows what is here.',...P(AX+4.9,.4),15,'#ffe8c0');D.text(c,'It might be empty. It might not.',...P(AX+4.9,1.4),13,'rgba(255,232,192,.8)')}
    D.text(c,'?',...P(AX+7.7,-4.8),F(44),'rgba(255,220,150,.45)');D.text(c,'?',...P(AX+2.1,4.6),F(52),'rgba(255,220,150,.4)');
    // the scale: a vertical line with a tick for every power of ten
    c.strokeStyle='#cfe0ff';c.lineWidth=2;c.beginPath();c.moveTo(...P(AX,-11.4));c.lineTo(...P(AX,9.9));c.stroke();
    for(let e=-15;e>=-35;e--){const big=e%5===0,[px,py]=P(AX,Y(e));c.beginPath();c.moveTo(px-(big?10:5),py);c.lineTo(px+(big?10:5),py);c.stroke();if(big&&!(st.on&&15+st.k===-e-0&&st.k>0))D.text(c,'10'+SUP(e)+' m',px-(sm?12:18),py,sm?10:13,'#cfe0ff','right',800)}
    // proton at the top, drawn bigger than a tick so you can see it
    D.ball(c,...P(AX,Y(-15)),u*.42,'#ff7a9c');
    // measured limit
    const[mx,my]=P(AX,Y(-19));c.fillStyle='#6aff9a';c.beginPath();c.moveTo(mx,my);c.lineTo(mx-14,my-8);c.lineTo(mx-14,my+8);c.fill();
    // quantum foam at the bottom
    const[fx,fy]=P(AX+4.8,Y(-34.6)),q=MG.util.rng(11);c.save();c.beginPath();c.rect(fx-u*4.6,fy-u*1.2,u*9.2,u*2.4);c.clip();D.glow(c,fx,fy,u*5,'rgba(200,160,255,.28)','rgba(200,160,255,0)');
    for(let i=0;i<60;i++){const bx=fx+(q()*2-1)*u*4.6,by=fy+(q()*2-1)*u*1.2,ph=q()*TAU,k=.5+.5*Math.sin(t*(1+q()*3)+ph),r=u*(.05+.34*q())*k;c.strokeStyle=`rgba(${190+q()*60|0},${150+q()*80|0},255,${.25+.5*k})`;c.lineWidth=1.2;D.circle(c,bx,by,r);c.stroke()}
    c.restore();D.text(c,'quantum foam: ideas, not facts',...P(AX+4.8,Y(-34.6)+1.9),sm?10:13,'#e0ccff','center',800);
    D.ball(c,...P(AX,Y(-34.8)),u*.22,'#c9a8ff');
    // the walker
    if(st.on){const[wx,wy]=P(AX,Y(-15-st.k));D.glow(c,wx,wy,u*.9,'rgba(255,255,160,.8)','rgba(255,255,160,0)');D.circle(c,wx,wy,u*.2);c.fillStyle='#fff';c.fill();
      D.text(c,st.k?'step '+st.k+': 10'+SUP(-15-st.k)+' m':'start: a proton',...P(AX-.7,Y(-15-st.k)),13,'#ffffa0','right',800)}},
  labels:[
    {at:[AX,Y(-15)],t:'Proton (10⁻¹⁵ m)',f:'Our start. A proton is about 1.7 fm across, a millionth of a billionth of a metre.',side:'l'},
    {at:[AX,Y(-19)],t:'Smallest we have measured',f:'The biggest machine ever built, the LHC, can probe down to about 10⁻¹⁹ m. We still find no smaller pieces inside quarks or electrons.',side:'l'},
    {at:[AX+6.5,Y(-26)],t:'The desert',f:'This is a huge gap where nobody has been able to look. It could hold new particles, new forces, or nothing at all. Honest answer: we do not know.',side:'r'},
    {at:[AX,Y(-34.8)],t:'Planck length (1.6 × 10⁻³⁵ m)',f:'Where our best theories of gravity and of tiny things stop working together. It is a calculated number, not something anybody has seen.',side:'l'},
    {at:[AX+4.8,Y(-34.6)],t:'Quantum foam (an idea)',f:'Some scientists think space might be bubbly and jittery at this size. It is an idea, not a fact. Nobody can test it yet.',side:'r'}],
  exp(el,L,st){L.h(el,'How many steps down?');
    L.guess(el,{q:'Each step makes things 10 times smaller. How many steps from a proton to the Planck length?',min:1,max:60,value:8,fmt:v=>Math.round(v)+' steps',answer:20,answerText:'20 steps',
      explain:'10⁻¹⁵ down to about 10⁻³⁵ is 20 steps. Our best machines only get about 4 steps down from a proton. Walk down the scale to see.'});
    L.slider(el,{label:'Walk down the scale',min:0,max:20,step:1,value:st.k,fmt:v=>v===0?'start: proton':v===20?'20: the Planck length':v+' steps down',oninput:v=>{st.k=v;st.on=true}});
    L.note(el,'Green arrow: how far real experiments reach (4 steps). Everything below is the desert, where only ideas live.')}});
})();
