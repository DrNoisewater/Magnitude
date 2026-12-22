/* Station: Everest. Units: 1 km. Side view, true scale, with the air layers above. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2;
const PR=[[-18,.5],[-14,2.5],[-10,4.2],[-7,5.364],[-5,6.5],[-3,7.8],[-1,8.5],[0,8.849],[1.3,8.3],[3,7.6],[5,6.4],[8,5],[12,3],[18,.8]];
// sea level sits a fixed distance above the bottom edge of the picture
const base=v=>(v.H/2-64)/v.s;MG.everestBase=base;
// small crags between the surveyed points (never higher than the real ridge)
const RND=MG.util.rng(12),RIDGE=[];
for(let i=1;i<PR.length;i++){const a=PR[i-1],b=PR[i],n=7;for(let k=0;k<n;k++){const f=k/n;RIDGE.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-RND()*.3*Math.sin(f*Math.PI)])}}RIDGE.push(PR[PR.length-1]);
// spurs: ribs of rock running down from the ridge, one side in the sun and one in the shade
const SPURS=RIDGE.filter((_,i)=>i%4===2).map(([x,h])=>({x,h,d:(x<0?-1:1)*(.25+RND()*.5),w:.5+RND()*.75,k:[RND(),RND(),RND()]}));
// two paler ranges far behind
const FAR=[[2.9,1.1,31],[4.6,1.3,57]].map(([m,r,seed])=>{const q=MG.util.rng(seed),l=[];for(let x=-60;x<=60;x+=1.15)l.push([x,m+Math.sin(x*.31+seed)*r*.45+(q()-.5)*r]);return l});
const CLOUDS=[[-13.6,3.1,3.2],[-9.6,1.7,2.4],[10.6,2.7,3.4],[14.5,6.6,2.3],[5.6,1.3,2.6],[-15.5,7.2,2]].map(([x,h,w],i)=>{const q=MG.util.rng(90+i);return{x,h,w,b:Array.from({length:9},()=>[(q()-.5)*1.7,(q()-.62)*.34,.26+q()*.3])}});
const SKY=[[0,'#d9eef8'],[5,'#a4d3f0'],[12,'#5fa6de'],[20,'#3170bd'],[32,'#173e86'],[48,'#0a1d4a'],[70,'#050a1e']];
function cloud(c,v,k,y0){const[px,py]=v.P(k.x,y0-k.h),w=v.L(k.w);c.save();c.translate(px,py);for(const[a,b,r]of k.b){c.save();c.translate(a*w*.5,b*w);c.scale(1,.55);D.glow(c,0,0,w*r*1.5,'rgba(255,255,255,.62)','rgba(255,255,255,0)');c.restore()}c.restore()}
MG.station({id:'everest',obj:'everest',icon:'🏔️',unit:1000,span:34,bg:'none',
  init(st){st.n=0},
  back(v){const{c}=v,y0=base(v),Y=h=>v.P(0,y0-h)[1],g=c.createLinearGradient(0,Y(0),0,Y(70));for(const[h,col]of SKY)g.addColorStop(h/70,col);c.fillStyle=g;c.fillRect(0,0,v.W,v.H)},
  draw(v){const{c,st,t}=v,y0=base(v),Y=h=>v.P(0,y0-h)[1],X=x=>v.P(x,0)[0],W=v.W;
    // the line between the air we live in and the calm layer above it, and the death zone
    c.setLineDash([7,6]);c.lineWidth=1.5;for(const[h,col]of[[12,'rgba(255,255,255,.75)'],[8,'rgba(210,40,60,.85)']]){c.strokeStyle=col;c.beginPath();c.moveTo(0,Y(h));c.lineTo(W,Y(h));c.stroke()}c.setLineDash([]);
    // far ranges, paler with distance
    FAR.slice().reverse().forEach((l,i)=>{c.fillStyle=['#a9c8e4','#7f9fc4'][i];c.beginPath();c.moveTo(X(-60),Y(-1));for(const[x,h]of l)c.lineTo(X(x),Y(h));c.lineTo(X(60),Y(-1));c.fill()});
    // jet plane with its trail
    const[ax,ay]=v.P(9,y0-11),tr=c.createLinearGradient(ax+14,0,ax+v.L(9),0);tr.addColorStop(0,'rgba(255,255,255,.85)');tr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=tr;c.fillRect(ax+14,ay-1.5,v.L(9),3);
    c.fillStyle='#fff';c.beginPath();c.ellipse(ax,ay,15,2.6,0,0,TAU);c.fill();c.beginPath();c.moveTo(ax-3,ay);c.lineTo(ax+7,ay+9);c.lineTo(ax+10,ay+9);c.lineTo(ax+5,ay);c.moveTo(ax+10,ay-1);c.lineTo(ax+15,ay-8);c.lineTo(ax+17,ay-8);c.lineTo(ax+15,ay);c.fill();
    // the mountain
    c.save();c.beginPath();c.moveTo(X(-60),Y(-1));c.lineTo(X(-30),Y(.2));for(const[x,h]of RIDGE)c.lineTo(X(x),Y(h));c.lineTo(X(30),Y(.3));c.lineTo(X(60),Y(-1));c.closePath();
    const g=c.createLinearGradient(0,Y(8.85),0,Y(0));g.addColorStop(0,'#ffffff');g.addColorStop(.28,'#e3ecf8');g.addColorStop(.42,'#a9b3ca');g.addColorStop(.62,'#6e6f86');g.addColorStop(1,'#3f4055');c.fillStyle=g;c.fill();c.clip();
    for(const p of SPURS){const L=p.h*.92,y1=Y(p.h),dx=p.d*L*.55,mid=p.h-L*.5;
      c.fillStyle='rgba(28,30,66,.34)';c.beginPath();c.moveTo(X(p.x),y1);c.lineTo(X(p.x+dx*.45+p.k[0]*.3),Y(mid));c.lineTo(X(p.x+dx),Y(p.h-L));c.lineTo(X(p.x+dx+p.w*1.7),Y(p.h-L));c.lineTo(X(p.x+dx*.5+p.w*.95),Y(mid+.4*p.k[1]));c.closePath();c.fill();
      c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.moveTo(X(p.x),y1);c.lineTo(X(p.x+dx*.45+p.k[0]*.3),Y(mid));c.lineTo(X(p.x+dx*.8),Y(p.h-L*.78));c.lineTo(X(p.x+dx*.5-p.w*.7),Y(mid-.5*p.k[2]));c.closePath();c.fill()}
    // the whole right side leans away from the sun
    const sh=c.createLinearGradient(X(-.6),0,X(7),0);sh.addColorStop(0,'rgba(24,26,64,0)');sh.addColorStop(.12,'rgba(24,26,64,.36)');sh.addColorStop(1,'rgba(24,26,64,.2)');c.fillStyle=sh;c.beginPath();c.moveTo(X(0),Y(8.85));c.lineTo(X(.7),Y(7.3));c.lineTo(X(.1),Y(6));c.lineTo(X(1.3),Y(4.2));c.lineTo(X(.9),Y(2.4));c.lineTo(X(2.4),Y(-1));c.lineTo(X(60),Y(-1));c.lineTo(X(60),Y(9));c.fill();c.restore();
    for(const k of CLOUDS)cloud(c,v,k,y0);
    // everything below sea level
    c.fillStyle='#24253a';c.fillRect(0,Y(0),W,v.H);c.strokeStyle='#8fd0ff';c.lineWidth=2;c.beginPath();c.moveTo(0,Y(0));c.lineTo(W,Y(0));c.stroke();
    // base camp
    const bx=X(-7),by=Y(5.364);c.fillStyle='#ff8a2c';c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.moveTo(bx-6,by+3);c.lineTo(bx,by-7);c.lineTo(bx+6,by+3);c.closePath();c.fill();c.stroke();
    if(st.n>0){const px=X(12),h=st.n*.0017,seg=v.L(.0017);c.fillStyle='#ff8a6a';c.fillRect(px-4,Y(h),8,Y(0)-Y(h));
      if(seg>=3){c.fillStyle='#ffd0a8';for(let i=0;i<st.n;i+=2)c.fillRect(px-4,Y((i+1)*.0017),8,seg)}
      D.text(c,Math.round(st.n).toLocaleString('en-US')+' people = '+h.toFixed(2)+' km',px-12,Y(h)-10,14,'#fff','right',900)}},
  labels(v){const y0=base(v),A=h=>y0-h;
    return[{at:[0,A(8.849)],t:'Summit',f:'8,849 m above sea level: the highest point on Earth.',side:'r'},
    {at:[-7,A(5.364)],t:'Base camp: 5,364 m',f:'Climbers rest here for weeks so their bodies get used to thin air.',side:'l'},
    {at:[-9,A(8)],t:'Death zone: above 8,000 m',f:'There is so little oxygen that a body cannot stay healthy for long.',side:'l'},
    {at:[9,A(11)],t:'Cruising planes: 11 km',f:'Jet planes fly higher than the top of Everest, in the cold thin air.',side:'r'},
    {at:[-12.5,A(3)],t:'Clouds',f:'Most clouds and all our weather live in the lowest layer.',side:'l'},
    {at:[-14,A(12)],t:'Troposphere: up to 12 km',f:'The layer we live in. It holds most of the air.',side:'l'},
    {at:[9,y0],t:'Sea level',f:'Heights of mountains are measured from here: the level of the sea.',side:'r'},
    {at:[14,A(14)],t:'Stratosphere: 12 to 50 km',f:'Calm, dry air above the weather. It goes up off the top of this picture.',side:'r'},
    {at:[-14,A(25)],t:'Ozone layer',f:'A thin layer high up that blocks harmful sunshine.',side:'l'}]},
  exp(el,L,st){L.h(el,'Stack people to the top');
    L.guess(el,{q:'How many people (1.7 m tall) standing on each other\'s heads would reach the top of Everest?',min:10,max:100000,log:true,value:500,fmt:v=>Math.round(v).toLocaleString('en-US'),answer:5200,answerText:'about 5,200 people',explain:'8,849 m ÷ 1.7 m is about 5,200. Try the slider!'});
    L.slider(el,{label:'People in the tower',min:0,max:5500,step:50,value:st.n,fmt:v=>Math.round(v).toLocaleString('en-US'),oninput:v=>{st.n=v}});
    L.note(el,'The tower stands at sea level. Does it reach the summit line?')}});
})();
