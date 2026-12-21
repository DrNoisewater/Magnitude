/* Station: the Sun. Units: one Sun radius. Cutaway of the layers + "how many Earths across?" */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,R=6.96e8,ER=6.371e6/R;
const CELLS=Array.from({length:34},(_,i)=>{const r=MG.util.rng(900+i);return[r()*Math.PI/2,.74+r()*.22,.03+r()*.035]});
MG.station({id:'sun',obj:'sun',icon:'☀️',unit:R,span:3.4,bg:'space',
  init(st){st.cut=true;st.row=0;st.fill=0},
  draw(v){const{c,st,t}=v,[x,y]=v.P(0,0),r=v.L(1);
    D.glow(c,x,y,r*1.9,'rgba(255,170,70,.32)','rgba(255,120,40,0)');D.glow(c,x,y,r*1.25,'rgba(255,220,150,.45)','rgba(255,170,80,0)');
    // a prominence loop on the left edge
    c.strokeStyle='rgba(255,120,60,.75)';c.lineWidth=Math.max(1.5,r*.025);c.beginPath();c.arc(x-r*1.02,y+r*.25,r*.12,Math.PI*.45,Math.PI*1.55);c.stroke();
    if(MG.planet&&MG.planet.has('sun'))MG.planet.draw(c,'sun',x,y,r);else D.ball(c,x,y,r,'#ffb43c');
    // sunspot group
    c.fillStyle='rgba(60,20,0,.75)';D.circle(c,x-r*.35,y-r*.2,r*.035);c.fill();D.circle(c,x-r*.29,y-r*.17,r*.022);c.fill();
    if(st.cut){// quarter cut away (upper right) showing the layers
      c.save();c.beginPath();c.moveTo(x,y);c.arc(x,y,r*1.002,-Math.PI/2,0);c.closePath();c.clip();
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fffbe8');g.addColorStop(.22,'#fff0a8');g.addColorStop(.25,'#ffd35a');g.addColorStop(.69,'#ff9e2c');g.addColorStop(.71,'#ff7a1c');g.addColorStop(.995,'#d84a0c');g.addColorStop(1,'#ffcf6a');
      c.fillStyle=g;c.fillRect(x,y-r,r,r);
      // radiative zone: light zig-zagging outwards
      c.strokeStyle='rgba(255,255,220,.55)';c.lineWidth=Math.max(1,r*.006);c.beginPath();let a=-Math.PI/4,d=.25;c.moveTo(x+Math.cos(a)*r*d,y+Math.sin(a)*r*d);
      for(let i=0;i<30;i++){a=-Math.PI/4+Math.sin(i*2.7)*.35;d=.25+i*.0153;c.lineTo(x+Math.cos(a)*r*d,y+Math.sin(a)*r*d)}c.stroke();
      // convection cells (rolling loops)
      c.strokeStyle='rgba(255,230,170,.5)';for(const[a2,d2,s]of CELLS){const cx=x+Math.cos(-a2)*r*d2,cy=y+Math.sin(-a2)*r*d2,k=r*s;c.beginPath();c.arc(cx,cy,k,t*1.5+a2*5,t*1.5+a2*5+TAU*.8);c.stroke()}
      c.restore();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;for(const f of[.25,.7]){c.beginPath();c.arc(x,y,r*f,-Math.PI/2,0);c.stroke()}}
    // Earth to the same scale
    const ex=x+v.L(.62),ey=y-v.L(1.22),er=Math.max(v.L(ER),.8);if(MG.planet&&MG.planet.has('earth')&&er>3)MG.planet.draw(c,'earth',ex,ey,er);else D.ball(c,ex,ey,er,'#4f8fe0');
    // the row of Earths across the middle
    if(st.row>0){const n=Math.floor(st.row),d=v.L(ER*2);c.globalAlpha=.95;for(let i=0;i<n;i++){const px=x-r+d*(i+.5);D.ball(c,px,y,Math.max(d/2,.6),'#5d9bea')}c.globalAlpha=1;
      D.text(c,n+(n===1?' Earth':' Earths'),x,y+r*.12+14,15,'#fff','center',900)}},
  labels(v){const st=v.st,L=[
    {at:[-1.02,.25],t:'Prominence',f:'A giant loop of glowing gas held up by the Sun\'s magnetism. Many Earths would fit under one.'},
    {at:[-.35,-.2],t:'Sunspots',f:'Cooler, darker patches (still about 3,500 °C!). Each one can be bigger than the Earth.'},
    {at:[-.7,.69],t:'Photosphere (surface)',f:'The part we see shining. About 5,500 °C. It is not solid: it is a layer of glowing gas.'},
    {at:[-1.35,-.9],t:'Corona',f:'The Sun\'s thin outer air. Strangely it is over 1,000,000 °C, much hotter than the surface. You can see it in a total eclipse.'},
    {at:[.62,-1.22],t:'Earth (to scale)',f:'This is how big the Earth is next to the Sun. 109 Earths fit across it.'}];
    if(st.cut)L.push({at:[.08,-.08],t:'Core',f:'The middle, about 15 million °C. Here hydrogen squeezes into helium and makes the Sun\'s energy.'},
      {at:[.33,-.33],t:'Radiative zone',f:'Light bounces around here for over 100,000 years before it gets out.'},
      {at:[.6,-.6],t:'Convective zone',f:'Hot gas rises, cools and sinks again, like soup boiling in a pan.'});
    return L},
  exp(el,L,st){L.h(el,'How many Earths across?');
    L.guess(el,{q:'How many Earths could line up across the middle of the Sun?',min:1,max:1000,log:true,value:10,fmt:v=>Math.round(v).toLocaleString('en-US'),answer:109,answerText:'109 Earths',
      explain:'Now fill the row with the slider below and count them.'});
    const sl=L.slider(el,{label:'Earths in the row',min:0,max:115,step:1,value:st.row,fmt:v=>v>=109?v+' — full!':String(v),oninput:v=>{st.row=v}});
    let fill=0;L.button(el,'▶ Fill it for me',()=>{clearInterval(fill);let n=0;fill=setInterval(()=>{n+=2;sl.set(Math.min(109,n));if(n>=109)clearInterval(fill)},40)});
    L.button(el,'Clear',()=>{clearInterval(fill);sl.set(0)}).className='xbtn ghost';
    L.h(el,'Inside, not just across');
    L.guess(el,{q:'How many Earths could you pour <i>inside</i> the Sun (if you squashed them to fill the gaps)?',min:10,max:1e8,log:true,value:1000,fmt:v=>L.times(v),answer:1.3e6,answerText:'about 1.3 million',
      explain:'109 across, 109 up and 109 deep: 109 × 109 × 109 is about 1.3 million.'});
    L.h(el,'See inside');L.toggle(el,'Show the cutaway',st.cut,v=>{st.cut=v})}});
})();
