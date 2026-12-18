/* Station: a hair. Units: 10 micrometres. Left: true-size cross-section. Right: skin cutaway (not to scale). */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2;
const HX=-5.5,HR=3.5,K=a=>(a-1.8)*.85-.3;
MG.station({id:'hair',obj:'hair',icon:'🧑‍🦱',unit:1e-5,span:22,bg:'micro',
  init(st){st.n=0},
  draw(v){const{c,t}=v,[x,y]=v.P(HX,0),r=v.L(HR);
    // cuticle: a ring of overlapping scales
    D.ball(c,x,y,r,'#8a5a30');c.save();
    for(let i=0;i<28;i++){const a=i/28*TAU;c.fillStyle=i%2?'#b57d44':'#a06a38';c.strokeStyle='rgba(40,20,5,.7)';c.lineWidth=Math.max(1,r*.012);
      c.beginPath();c.arc(x,y,r,a,a+TAU/28*1.25);c.arc(x,y,r*.88,a+TAU/28*1.25,a,true);c.closePath();c.fill();c.stroke()}
    // cortex with pigment grains and long protein fibres
    const g=c.createRadialGradient(x,y,r*.2,x,y,r*.88);g.addColorStop(0,'#6b4220');g.addColorStop(1,'#8c5a2c');c.fillStyle=g;D.circle(c,x,y,r*.87);c.fill();
    const q=MG.util.rng(5);c.strokeStyle='rgba(255,210,150,.28)';c.lineWidth=1;for(let i=0;i<60;i++){const a=q()*TAU,d=.35+q()*.5;D.circle(c,x+Math.cos(a)*r*d,y+Math.sin(a)*r*d,r*.025);c.stroke()}
    c.fillStyle='rgba(40,18,5,.85)';for(let i=0;i<90;i++){const a=q()*TAU,d=.3+q()*.55;D.circle(c,x+Math.cos(a)*r*d,y+Math.sin(a)*r*d,Math.max(.8,r*.012));c.fill()}
    // medulla: soft hollow core
    D.glow(c,x,y,r*.27,'rgba(20,10,5,.95)','rgba(60,35,15,.7)');c.restore();
    D.text(c,'70 µm',x,y+r+16,13,'#ffd9a8');c.strokeStyle='#ffd9a8';c.lineWidth=1.5;c.beginPath();c.moveTo(x-r,y+r+4);c.lineTo(x+r,y+r+4);c.stroke();
    D.text(c,'true size',x,y-r-14,12,'rgba(255,255,255,.7)');
    // skin cutaway (not to scale)
    const S=(a,b)=>v.P(K(a),b),L=v.L;let[sx,sy]=S(1.8,-4);const w=L(6.8),h=L(9);
    c.save();c.beginPath();c.rect(sx,sy,w,h);c.clip();
    c.fillStyle='#e8a98f';c.fillRect(sx,sy,w,L(.9));c.fillStyle='#d98a7a';c.fillRect(sx,S(0,-3.1)[1],w,L(5.6));c.fillStyle='#f4dc8c';c.fillRect(sx,S(0,2.5)[1],w,L(3));
    for(let i=0;i<14;i++){const px=sx+i*w/14;c.strokeStyle='rgba(120,50,40,.35)';c.beginPath();c.moveTo(px,sy+L(.2));c.lineTo(px+L(.2),sy+L(.8));c.stroke()}
    c.strokeStyle='rgba(180,120,40,.5)';for(let i=0;i<5;i++){D.circle(c,S(2.5+i*1.5,3.8)[0],S(0,3.8)[1],L(.45));c.stroke()}
    // blood vessel
    c.strokeStyle='#c8283c';c.lineWidth=L(.14);c.beginPath();c.moveTo(sx,S(0,1.3)[1]);c.bezierCurveTo(S(4,.6)[0],S(0,1.8)[1],S(6,1.2)[0],S(0,.5)[1],sx+w,S(0,1.5)[1]);c.stroke();
    // oil gland
    D.glow(c,...S(6.1,-1),L(.65),'#fff2a8','#e0c050');
    // sweat gland coil + duct
    c.strokeStyle='#3b8fd0';c.lineWidth=L(.13);c.beginPath();c.moveTo(...S(8.6,-3.3));c.bezierCurveTo(...S(8.1,-2),...S(9,-1.4),...S(8.5,-.6));c.stroke();
    c.beginPath();for(let i=0;i<=60;i++){const a=i*.55,cx=8.5+Math.sin(a)*.5+.1*Math.cos(a*.5),cy=.6+i*.0-.2+Math.cos(a)*.5;i?c.lineTo(...S(cx,cy)):c.moveTo(...S(cx,cy))}c.stroke();
    // nerve with a little ending
    c.strokeStyle='#ffe14d';c.lineWidth=L(.1);c.beginPath();c.moveTo(...S(3.2,3.5));c.bezierCurveTo(...S(2.8,1.5),...S(3.6,-.5),...S(3.1,-2.6));c.stroke();D.ball(c,...S(3.1,-2.7),L(.22),'#ffe14d');
    // follicle (a tube) with the hair root and bulb
    c.fillStyle='#b8525a';c.beginPath();c.moveTo(...S(5.1,-3.1));c.lineTo(...S(5.6,-3.1));c.bezierCurveTo(...S(5.7,-1),...S(6.1,.4),...S(5.4,1.9));c.bezierCurveTo(...S(4.5,2.3),...S(4.5,1.5),...S(4.7,1.2));c.bezierCurveTo(...S(4.6,.2),...S(5,-1),...S(5.1,-3.1));c.fill();
    c.strokeStyle='#7a2a32';c.lineWidth=2;c.stroke();
    c.strokeStyle='#8a5a30';c.lineWidth=L(.26);c.lineCap='round';c.beginPath();c.moveTo(...S(5.2,1.6));c.bezierCurveTo(...S(5.2,.3),...S(5.4,-1),...S(5.35,-3.3));c.stroke();
    D.ball(c,...S(5.1,1.6),L(.42),'#e8c29a');
    c.restore();
    // the hair above the skin
    c.strokeStyle='#8a5a30';c.lineWidth=L(.26);c.lineCap='round';c.beginPath();c.moveTo(...S(5.35,-3.3));c.bezierCurveTo(...S(5.4,-4.4),...S(5.9,-5),...S(6.9,-5.7));c.stroke();
    D.text(c,'skin (not to scale)',sx+w/2,sy+h+16,12,'rgba(255,255,255,.7)')},
  labels:()=>[
    {at:[HX+3.3,-.2],t:'Cuticle',f:'Overlapping scales like roof tiles. They protect the hair and make it smooth and shiny.',side:'l'},
    {at:[HX-1.9,1.4],t:'Cortex',f:'The thick middle. Strong twisted fibres and colour grains (pigment) make your hair brown, black or blonde.',side:'l'},
    {at:[HX,0],t:'Medulla',f:'A soft hollow core. Some hairs do not even have one.',side:'l'},
    {at:[K(5.35),-4.2],t:'Hair shaft',f:'The part you see. It is dead, which is why a haircut does not hurt.',side:'r'},
    {at:[K(3.1),-2.7],t:'Nerve',f:'A nerve wraps each hair root. That is how you feel one hair being touched.',side:'r'},
    {at:[K(3),-3.55],t:'Epidermis',f:'The thin top layer of skin. It makes new skin cells all the time.',side:'r'},
    {at:[K(7.2),-1.4],t:'Dermis',f:'The thick layer of skin below, with blood, nerves and glands.',side:'r'},
    {at:[K(6.1),-1],t:'Oil gland',f:'Makes a little oil to keep hair and skin soft and waterproof.',side:'r'},
    {at:[K(8.5),.6],t:'Sweat gland',f:'A coiled tube that makes sweat to cool you down.',side:'r'},
    {at:[K(5.1),1.9],t:'Follicle (root)',f:'The tiny pocket the hair grows from. At the bottom, new hair cells are made. A hair grows about 1 cm a month.',side:'r'}],
  exp(el,L,st){L.h(el,'How many hairs fit in 1 cm?');
    L.guess(el,{q:'If you lay hairs side by side, how many would make 1 centimetre?',min:5,max:2000,log:true,value:30,fmt:v=>Math.round(v)+' hairs',answer:140,answerText:'about 140 hairs',
      explain:'1 cm is 10,000 µm and a hair is about 70 µm wide. 10,000 ÷ 70 is about 140. Now line them up with the slider.'});
    L.slider(el,{label:'Hairs in the row',min:0,max:150,step:1,value:st.n,fmt:v=>v>=143?v+' - full!':String(v),oninput:v=>{st.n=v}});
    L.note(el,'The bar at the bottom of the stage is 1 cm, squashed to fit. Each circle is one hair end-on.')},
  extra(v){const st=v.st;if(!st.n)return;const{c,W,H}=v,bw=Math.min(W-80,760),bx=(W-bw)/2,by=H-44,d=bw*7e-5/1e-2;
    c.fillStyle='rgba(255,255,255,.12)';c.fillRect(bx,by,bw,d+8);c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(bx,by,bw,d+8);
    for(let i=0;i<st.n;i++){const px=bx+d*(i+.5);if(px+d/2>bx+bw+.5)break;D.ball(c,px,by+4+d/2,d/2,'#a06a38')}
    D.text(c,'1 cm',bx+bw/2,by-14,14,'#fff');D.text(c,st.n+(st.n===1?' hair':' hairs')+' across',bx+bw/2,by+d+26,13,'#ffd9a8')}});
})();
