/* Station: Everest. Units: 1 km. Side view, true scale, with the air layers above. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2;
const PR=[[-18,.5],[-14,2.5],[-10,4.2],[-7,5.364],[-5,6.5],[-3,7.8],[-1,8.5],[0,8.849],[1.3,8.3],[3,7.6],[5,6.4],[8,5],[12,3],[18,.8]];
// sea level sits a fixed distance above the bottom edge, clear of the readouts and the zoom bar
const base=v=>(v.H/2-120)/v.s;
const alt=x=>{for(let i=1;i<PR.length;i++)if(x<=PR[i][0]){const a=PR[i-1],b=PR[i],f=(x-a[0])/(b[0]-a[0]);return a[1]+f*(b[1]-a[1])}return .8};
MG.station({id:'everest',obj:'everest',icon:'🏔️',unit:1000,span:34,bg:'sky',
  init(st){st.n=0},
  draw(v){const{c,st}=v,y0=base(v),Y=h=>v.P(0,y0-h)[1],[x0]=v.P(-17,0),[x1]=v.P(17,0),W=v.W;
    const band=(h0,h1,col)=>{c.fillStyle=col;c.fillRect(0,Y(h1),W,Y(h0)-Y(h1))};
    band(0,12,'rgba(120,180,240,.25)');band(12,60,'rgba(30,50,120,.35)');band(15,35,'rgba(120,70,200,.28)');
    c.setLineDash([6,5]);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.5;for(const h of[12,8,11]){c.strokeStyle=h===8?'rgba(255,90,90,.9)':h===11?'rgba(255,255,255,.35)':'rgba(255,255,255,.7)';c.beginPath();c.moveTo(0,Y(h));c.lineTo(W,Y(h));c.stroke()}c.setLineDash([]);
    c.fillStyle='rgba(255,255,255,.8)';for(const[cx,cy,w] of[[-14,3,3],[-9,9,2],[10,2.6,3.5],[13,7,2.4]]){const[px,py]=v.P(cx,y0-cy);D.glow(c,px,py,v.L(w),'rgba(255,255,255,.85)','rgba(255,255,255,0)')}
    // plane
    const[ax,ay]=v.P(9,y0-11);c.fillStyle='#fff';c.fillRect(ax-14,ay-2,28,4);c.beginPath();c.moveTo(ax-4,ay);c.lineTo(ax-12,ay+9);c.lineTo(ax+2,ay);c.fill();
    // mountain
    c.beginPath();c.moveTo(v.P(-17,0)[0],Y(0)+400);for(const[px,h]of PR)c.lineTo(v.P(px,0)[0],Y(h));c.lineTo(v.P(17,0)[0],Y(0)+400);c.closePath();
    const g=c.createLinearGradient(0,Y(8.85),0,Y(0));g.addColorStop(0,'#f4f8ff');g.addColorStop(.35,'#c9d4e2');g.addColorStop(.7,'#7c7d86');g.addColorStop(1,'#4a4a52');c.fillStyle=g;c.fill();
    c.fillStyle='#4a4a52';c.fillRect(0,Y(0),W,v.H);
    c.fillStyle='#ff9a3c';const[bx]=v.P(-7,0);D.circle(c,bx,Y(5.364),4);c.fill();
    if(st.n>0){const[px]=v.P(12,0),h=st.n*.0017,seg=v.L(.0017);c.fillStyle='#ff8a6a';c.fillRect(px-4,Y(h),8,Y(0)-Y(h));
      if(seg>=3){c.fillStyle='#ffd0a8';for(let i=0;i<st.n;i+=2)c.fillRect(px-4,Y((i+1)*.0017),8,seg)}
      D.text(c,Math.round(st.n).toLocaleString('en-US')+' people = '+h.toFixed(2)+' km',px-12,Y(h)-8,13,'#fff','right',900)}},
  labels(v){const y0=base(v),A=h=>y0-h;
    return[{at:[0,A(8.849)],t:'Summit: 8,849 m',f:'The highest point on Earth above sea level.',side:'r'},
    {at:[-7,A(5.364)],t:'Base camp: 5,364 m',f:'Climbers rest here for weeks so their bodies get used to thin air.',side:'l'},
    {at:[-9,A(8)],t:'Death zone: above 8,000 m',f:'There is so little oxygen that a body cannot stay healthy for long.',side:'l'},
    {at:[9,A(11)],t:'Cruising planes: 11 km',f:'Jet planes fly higher than the top of Everest, in the cold thin air.',side:'r'},
    {at:[-12.5,A(3)],t:'Clouds',f:'Most clouds and all our weather live in the lowest layer.',side:'l'},
    {at:[-14,A(12)],t:'Troposphere: up to 12 km',f:'The layer we live in. It holds most of the air.',side:'l'},
    {at:[14,A(14)],t:'Stratosphere: 12 to 50 km',f:'Calm, dry air above the weather. It goes up off the top of this picture.',side:'r'},
    {at:[-14,A(25)],t:'Ozone layer',f:'A thin layer high up that blocks harmful sunshine.',side:'l'}]},
  exp(el,L,st){L.h(el,'Stack people to the top');
    L.guess(el,{q:'How many people (1.7 m tall) standing on each other\'s heads would reach the top of Everest?',min:10,max:100000,log:true,value:500,fmt:v=>Math.round(v).toLocaleString('en-US'),answer:5200,answerText:'about 5,200 people',explain:'8,849 m ÷ 1.7 m is about 5,200. Try the slider!'});
    L.slider(el,{label:'People in the tower',min:0,max:5500,step:50,value:st.n,fmt:v=>Math.round(v).toLocaleString('en-US'),oninput:v=>{st.n=v}});
    L.note(el,'The tower stands at sea level. Does it reach the summit line?')}});
})();
