/* Station: blood cells. Units: 1 micrometre. Everything here is drawn to the same scale. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2;
const RBC=(c,x,y,r,rot)=>{c.save();c.translate(x,y);c.rotate(rot||0);const g=c.createRadialGradient(0,0,r*.05,0,0,r);g.addColorStop(0,'#8a1426');g.addColorStop(.3,'#b32438');g.addColorStop(.72,'#e04a5c');g.addColorStop(.93,'#f08a94');g.addColorStop(1,'#a8283a');c.fillStyle=g;D.circle(c,0,0,r);c.fill();c.strokeStyle='rgba(60,5,15,.6)';c.lineWidth=1;c.stroke();c.restore()};
MG.station({id:'blood',obj:'redcells',icon:'🩸',unit:1e-6,span:34,bg:'micro',
  init(st){st.n=0},
  draw(v){const{c,t}=v,P=v.P,L=v.L,q=MG.util.rng(9);
    // white blood cell: bumpy ball with a lobed nucleus
    let[wx,wy]=P(5.5,-4.6),wr=L(5.4);c.fillStyle='#e6e4ff';c.beginPath();for(let i=0;i<=60;i++){const a=i/60*TAU,k=1+.025*Math.sin(a*9+t)+.02*Math.sin(a*5);c.lineTo(wx+Math.cos(a)*wr*k,wy+Math.sin(a)*wr*k)}c.closePath();
    const g=c.createRadialGradient(wx-wr*.3,wy-wr*.3,wr*.1,wx,wy,wr);g.addColorStop(0,'#f6f4ff');g.addColorStop(1,'#a8a4d8');c.fillStyle=g;c.fill();c.strokeStyle='#6f6aa8';c.lineWidth=1.5;c.stroke();
    for(const[dx,dy,r]of[[-.25,-.2,.32],[.15,-.05,.3],[-.05,.3,.28]]){D.ball(c,wx+dx*wr,wy+dy*wr,wr*r,'#5a4cb0')}
    c.fillStyle='rgba(120,110,190,.6)';for(let i=0;i<40;i++){const a=q()*TAU,d=.5+q()*.4;D.circle(c,wx+Math.cos(a)*wr*d,wy+Math.sin(a)*wr*d,Math.max(.8,wr*.02));c.fill()}
    // red cells: face-on, tilted, and a side view (biconcave section)
    RBC(c,...P(-8,-5),L(3.75),0);RBC(c,...P(-2.5,-1.8),L(3.75));
    c.save();c.translate(...P(-7.5,2.4));c.scale(1,.78);RBC(c,0,0,L(3.75));c.restore();
    const[sx,sy]=P(-5,6.6),sw=L(7.5),sh=L(2.2);c.fillStyle='#d8455a';c.beginPath();c.moveTo(sx-sw/2+sh*.5,sy-sh/2);c.bezierCurveTo(sx-sw*.15,sy-sh*.1,sx+sw*.15,sy-sh*.1,sx+sw/2-sh*.5,sy-sh/2);c.arc(sx+sw/2-sh*.5,sy,sh/2,-Math.PI/2,Math.PI/2);
    c.bezierCurveTo(sx+sw*.15,sy+sh*.1,sx-sw*.15,sy+sh*.1,sx-sw/2+sh*.5,sy+sh/2);c.arc(sx-sw/2+sh*.5,sy,sh/2,Math.PI/2,Math.PI*1.5);c.closePath();c.fill();c.strokeStyle='#7a1424';c.lineWidth=1.5;c.stroke();
    D.text(c,'side view',sx,sy+sh/2+14,12,'rgba(255,255,255,.7)');
    // platelets: tiny purple bits
    for(const[x,y,r]of[[.8,1.2,.9],[2,-2.2,.8],[-.6,4,.75],[3,3,.7]]){const[px,py]=P(x,y);c.fillStyle='#c79cff';c.strokeStyle='#7a4cc0';c.lineWidth=1;c.beginPath();c.ellipse(px,py,L(r),L(r*.62),x,0,TAU);c.fill();c.stroke();c.fillStyle='#7a4cc0';for(let i=0;i<4;i++)D.circle(c,px+(i-1.5)*L(r)*.3,py,Math.max(.6,L(r)*.08)),c.fill()}
    // E. coli: rod with wall, pili and wavy flagella
    const[ex,ey]=P(6,6),el=L(2),ew=L(.5);c.save();c.translate(ex,ey);c.rotate(-.12);
    c.strokeStyle='#e8d070';c.lineWidth=Math.max(1,L(.06));for(let i=0;i<14;i++){const a=i/14*TAU,xx=Math.cos(a)*el*.5,yy=Math.sin(a)*ew*.5;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx*1.1+Math.cos(a)*L(.45),yy+Math.sin(a)*L(.45)*1.4);c.stroke()}
    c.strokeStyle='#7ad06a';c.lineWidth=Math.max(1,L(.09));for(const k of[-.12,.1]){c.beginPath();for(let i=0;i<=40;i++){const u=i/40,x=el/2+u*L(8),y=k*ew*3+Math.sin(u*14+t*5+k*9)*L(.35)*u;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
    c.fillStyle='#4f9a52';c.strokeStyle='#2a5a2c';c.lineWidth=Math.max(1.5,L(.07));c.beginPath();c.roundRect(-el/2,-ew/2,el,ew,ew/2);c.fill();c.stroke();
    c.fillStyle='#a8e08a';c.beginPath();c.roundRect(-el/2+L(.07),-ew/2+L(.07),el-L(.14),ew-L(.14),ew/2);c.fill();c.strokeStyle='#d8ff9a';c.lineWidth=1;c.beginPath();c.moveTo(-el*.3,0);c.bezierCurveTo(-el*.1,-ew*.2,el*.1,ew*.2,el*.3,0);c.stroke();c.restore()},
  labels:v=>[
    {at:[-8,-5],t:'Red blood cell',f:'Round like a donut, but squashed in the middle with no hole. It carries oxygen from your lungs to everything in you.',side:'l'},
    {at:[-7.5,2.4],t:'Red cell, tilted',f:'Red blood cells are soft and bendy, so they can squeeze through the thinnest tubes.',side:'l'},
    {at:[-5,6.6],t:'Donut shape (side)',f:'From the side it looks like a dumbbell: thin in the middle. The dip gives it more surface for oxygen.',side:'l'},
    {at:[-2.5,-1.8],t:'Haemoglobin',f:'Each red cell is packed with about 270 million haemoglobin molecules. They hold oxygen and make blood red.',side:'l'},
    {at:[.8,1.2],t:'Platelet',f:'A tiny scrap that sticks together to plug a cut, so you stop bleeding. About 2-3 µm wide.',side:'l'},
    {at:[8.2,-6.5],t:'White blood cell',f:'Your body\'s guard. It hunts germs and eats them. About twice as wide as a red cell.',side:'r'},
    {at:[5.5,-4.5],t:'Nucleus',f:'The control centre, with DNA inside. Red blood cells have thrown theirs away to make room for oxygen.',side:'r'},
    {at:[6,6.25],t:'Cell wall',f:'The tough outer coat of the E. coli bacterium. Bacteria are much smaller than your cells.',side:'r'},
    {at:[5.3,5.6],t:'Pili',f:'Tiny hairs that let the bacterium grip things.',side:'r'},
    {at:[9.7,5.9],t:'Flagella',f:'Long whip tails that spin like propellers and push the bacterium along. E. coli is only 2 µm long.',side:'r'}],
  exp(el,L,st){L.h(el,'Red cells across a grain of sand');
    L.guess(el,{q:'A grain of sand is 1 mm wide. How many red blood cells would fit side by side across it?',min:5,max:5000,log:true,value:40,fmt:v=>Math.round(v)+' cells',answer:133,answerText:'about 130 cells',
      explain:'1 mm is 1,000 µm and a red cell is about 7.5 µm. 1,000 ÷ 7.5 is about 133. Count them with the slider.'});
    L.slider(el,{label:'Cells in the row',min:0,max:140,step:1,value:st.n,fmt:v=>v>=133?v+' - full!':String(v),oninput:v=>{st.n=v}});
    L.note(el,'The bar at the bottom is the sand grain, squashed to fit. Each circle is one red cell.')},
  extra(v){const st=v.st;if(!st.n)return;const{c,W,H}=v,bw=Math.min(W-80,780),bx=(W-bw)/2,by=H-52,d=bw*7.5e-6/1e-3;
    c.fillStyle='rgba(230,200,140,.25)';c.fillRect(bx,by,bw,d+8);c.strokeStyle='#e8d29a';c.lineWidth=2;c.strokeRect(bx,by,bw,d+8);
    for(let i=0;i<st.n;i++){const px=bx+d*(i+.5);if(px+d/2>bx+bw+.5)break;RBC(c,px,by+4+d/2,d/2)}
    D.text(c,'1 mm (a grain of sand)',bx+bw/2,by-14,14,'#fff');D.text(c,st.n+(st.n===1?' cell':' cells')+' across',bx+bw/2,by+d+26,13,'#ffb0b8')}});
})();
