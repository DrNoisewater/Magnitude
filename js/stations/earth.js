/* Station: Earth & Moon. Units: one Earth radius (6,371 km). Two views: the globe (cutaway) and the Earth–Moon gap. */
(function(){
const MG=window.MG,D=MG.draw,ER=6371e3,MR=1737/6371;
const PL=[['Mercury',.383,'#b9b2a8'],['Venus',.949,'#e8cf9a'],['Mars',.532,'#d0704a','mars'],['Jupiter',10.97,'#d8b48a','jupiter'],['Saturn',9.14,'#e6d29a'],['Uranus',3.98,'#a8e0e8'],['Neptune',3.86,'#5c7cf0']];
const S=MG.station({id:'earth',obj:'earth',icon:'🌍',unit:ER,span:3.6,bg:'space',
  init(st){st.mode='globe';st.cut=true;st.spin=0;st.sun=0;st.dist=384400;st.line=false;st.row=0},
  draw(v){const{c,st}=v;MG.planet&&MG.planet.def&&(MG.planet.def.earth.spin0=2.4+st.spin);
    const a=st.sun*Math.PI/180;MG.lightDir=[Math.sin(a)*.94+.0,.28,Math.cos(a)*.94];
    if(st.mode==='globe')globe(v);else gap(v)},
  prep(st){st.mode='globe';S.span=3.6;const s=document.querySelector('#p-exp select');if(s)s.value='globe'},
  labels(v){const st=v.st;if(st.mode==='globe'){const L=[
      {at:[-.72,.69],t:'Atmosphere',f:'A thin blanket of air. Most of it is in the bottom 12 km. If Earth were an apple, the air would be thinner than its skin.'},
      {at:[-1.063*.71,-1.063*.71],t:'Space station orbit (400 km up)',f:'The International Space Station goes round the Earth every 90 minutes, only a little above the air.'},
      {at:[-.3,.3],t:'Land and oceans',f:'Oceans cover about 71% of the Earth. The deepest place, the Mariana Trench, is about 11 km deep.'}];
      if(st.cut)L.push({at:[.705,-.705],t:'Crust (5–70 km thick)',f:'The rocky skin we live on. Thin under the oceans, thick under mountains.'},
        {at:[.55,-.3],t:'Mantle (to 2,900 km deep)',f:'Hot rock that flows very, very slowly, like super-thick toffee. It moves the continents.'},
        {at:[.3,-.12],t:'Outer core (liquid metal)',f:'Melted iron and nickel. Its swirling makes Earth\'s magnetic field, which protects us from the Sun\'s wind.'},
        {at:[.06,-.06],t:'Inner core (solid metal)',f:'A ball of iron as hot as the Sun\'s surface (about 5,400 °C), kept solid because it is squeezed so hard.'});
      return L}
    const mx=mxOf(st);const L=[{at:[-30,0],t:'Earth',f:'12,742 km across.'},{at:[mx,0],t:'Moon',f:'3,474 km across: about a quarter as wide as Earth.'}];
    if(st.line){let x=-29;for(const p of PL){const d=p[1]*2;L.push({at:[x+d/2,-p[1]],t:p[0],f:`${Math.round(p[1]*12742).toLocaleString('en-US')} km across.`,side:x<0?'l':'r'});x+=d}}return L},
  exp(el,L,st){L.h(el,'Two views');L.select(el,'Show',[['globe','The globe, close up'],['gap','Earth and Moon, to scale']],st.mode,m=>{st.mode=m;S.span=m==='globe'?3.6:68});
    L.h(el,'Spin and light');L.slider(el,{label:'Spin the Earth',min:0,max:6.283,step:.01,value:st.spin,fmt:v=>Math.round(v*57.3)+'°',oninput:v=>{st.spin=v}});
    L.slider(el,{label:'Where the Sun is',min:-180,max:180,step:1,value:st.sun,fmt:v=>Math.abs(v)<30?'behind you: full day':Math.abs(v)>150?'behind Earth: night side':'from the side',oninput:v=>{st.sun=v}});
    L.toggle(el,'Cutaway (see inside)',st.cut,v=>{st.cut=v});
    L.h(el,'Mind the gap');
    L.guess(el,{q:'How many Earths could line up between the Earth and the Moon (centre to centre)?',min:1,max:1000,log:true,value:5,fmt:v=>Math.round(v).toLocaleString('en-US'),answer:30,answerText:'about 30 Earths',
      explain:'The Moon is about 384,400 km away. Switch to the "Earth and Moon" view to see the 30 Earths.',onReveal(){st.row=30;st.mode='gap';S.span=68;el.querySelector('select').value='gap'}});
    L.toggle(el,'Line up all the other planets in the gap',st.line,v=>{st.line=v;if(v){st.mode='gap';S.span=68;el.querySelector('select').value='gap'}});
    L.slider(el,{label:'Moon distance',min:356500,max:406700,step:100,value:st.dist,fmt:v=>v.toLocaleString('en-US')+' km',oninput:v=>{st.dist=v;out()}});
    const res=L.note(el,'');function out(){const gapKm=st.dist-6371-1737,need=PL.reduce((s,p)=>s+p[1]*2*6371,0),d=gapKm-need;
      res.innerHTML=`All seven planets together are <b>${Math.round(need).toLocaleString('en-US')} km</b> wide. `+(d>=0?`They fit, with <b>${Math.round(d).toLocaleString('en-US')} km</b> to spare.`:`They are <b>${Math.round(-d).toLocaleString('en-US')} km too long</b>: they only fit when the Moon is further away.`)+
      ' The Moon\'s distance changes because its path is an oval.'}out()}});
function mxOf(st){return-30+st.dist/6371}
function globe(v){const{c,st,t}=v,[x,y]=v.P(0,0),r=v.L(1);
  c.strokeStyle='rgba(160,200,255,.35)';c.setLineDash([4,6]);c.lineWidth=1;D.circle(c,x,y,r*1.063);c.stroke();c.setLineDash([]);
  const iss=t*.25;c.fillStyle='#fff';D.circle(c,x+Math.cos(iss)*r*1.063,y+Math.sin(iss)*r*1.063,2.5);c.fill();
  if(MG.planet&&MG.planet.has('earth'))MG.planet.draw(c,'earth',x,y,r);else D.ball(c,x,y,r,'#4f8fe0');
  if(!st.cut)return;c.save();c.beginPath();c.moveTo(x,y);c.arc(x,y,r,-Math.PI/2,0);c.closePath();c.clip();
  const ring=(f,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.arc(x,y,r*f,-Math.PI/2,0);c.closePath();c.fill()};
  ring(1,'#6b4a2e');ring(.995,'#c8572c');const g=c.createRadialGradient(x,y,r*.55,x,y,r*.99);g.addColorStop(0,'#ff7a2a');g.addColorStop(1,'#b8431e');ring(.99,g);
  ring(.546,'#ffb12e');ring(.19,'#fff0b0');c.restore();
  c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1;c.beginPath();c.moveTo(x,y-r);c.lineTo(x,y);c.lineTo(x+r,y);c.stroke()}
function gap(v){const{c,st}=v,[ex,ey]=v.P(-30,0),r=v.L(1),[mx]=v.P(mxOf(st),0);
  if(MG.planet&&MG.planet.has('earth'))MG.planet.draw(c,'earth',ex,ey,r);else D.ball(c,ex,ey,r,'#4f8fe0');
  if(MG.planet&&MG.planet.has('moon'))MG.planet.draw(c,'moon',mx,ey,Math.max(r*MR,1));else D.ball(c,mx,ey,Math.max(r*MR,1),'#ccc');
  if(st.row){c.strokeStyle='rgba(120,170,255,.55)';c.lineWidth=1;for(let i=1;i<=st.row;i++){D.circle(c,ex+i*2*r,ey,r);c.stroke()}}
  if(st.line){let px=ex+r;for(const p of PL){const pr=v.L(p[1]),cx=px+pr;if(p[3]&&MG.planet&&MG.planet.has(p[3]))MG.planet.draw(c,p[3],cx,ey,pr);else D.ball(c,cx,ey,pr,p[2]);
      if(p[0]==='Saturn'){c.strokeStyle='rgba(230,210,160,.7)';c.lineWidth=Math.max(1,pr*.12);c.beginPath();c.ellipse(cx,ey,pr*1.9,pr*.35,-.2,0,Math.PI*2);c.stroke()}px+=pr*2}}
  // distance bar
  const by=ey+v.L(14);c.strokeStyle='rgba(255,210,122,.8)';c.lineWidth=1.5;c.beginPath();c.moveTo(ex,by);c.lineTo(mx,by);c.moveTo(ex,by-6);c.lineTo(ex,by+6);c.moveTo(mx,by-6);c.lineTo(mx,by+6);c.stroke();
  D.text(c,st.dist.toLocaleString('en-US')+' km from centre to centre',(ex+mx)/2,by+16,13,'#ffd27a','center',800)}
})();
