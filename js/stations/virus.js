/* Station: a virus (coronavirus). Units: 10 nm. Radius of the body is 5 units = 50 nm. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,CX=-3,CY=-2.2,R=5;
// light wavelength (nm) -> colour
const col=w=>{let r=0,g=0,b=0;if(w<440){r=(440-w)/60;b=1}else if(w<490){g=(w-440)/50;b=1}else if(w<510){g=1;b=(510-w)/20}else if(w<580){r=(w-510)/70;g=1}else if(w<645){r=1;g=(645-w)/65}else r=1;
  const f=w<420?.35+.65*(w-380)/40:w>700?.35+.65*(750-w)/50:1;return`rgb(${[r,g,b].map(k=>Math.round(255*Math.pow(k*f,.8))).join(',')})`};
MG.station({id:'virus',obj:'virus',icon:'🦠',unit:1e-8,span:26,bg:'micro',
  init(st){st.wl=550;st.show=false},
  draw(v){const{c,t}=v,[x,y]=v.P(CX,CY),r=v.L(R),u=v.L(1);
    D.glow(c,x,y,r*1.7,'rgba(255,120,150,.2)','rgba(255,120,150,0)');
    // spike proteins: stalk + club head
    for(let i=0;i<22;i++){const a=i/22*TAU+.1,l=u*1.9,ca=Math.cos(a),sa=Math.sin(a),x0=x+ca*r*.97,y0=y+sa*r*.97,x1=x+ca*(r+l),y1=y+sa*(r+l);
      c.strokeStyle='#a44a62';c.lineWidth=Math.max(2,u*.28);c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
      c.fillStyle='#ff9ab0';c.strokeStyle='#8a2a44';c.lineWidth=1.5;c.beginPath();c.ellipse(x1+ca*u*.25,y1+sa*u*.25,u*.5,u*.34,a,0,TAU);c.fill();c.stroke()}
    // envelope: a double layer of lipid heads with tails
    const g=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);g.addColorStop(0,'#ffd6a8');g.addColorStop(1,'#e8946a');c.fillStyle=g;D.circle(c,x,y,r);c.fill();
    for(let i=0;i<72;i++){const a=i/72*TAU,ca=Math.cos(a),sa=Math.sin(a);c.strokeStyle='rgba(120,50,20,.55)';c.lineWidth=1;c.beginPath();c.moveTo(x+ca*r*.9,y+sa*r*.9);c.lineTo(x+ca*r*.98,y+sa*r*.98);c.stroke();
      for(const k of[.885,.985]){c.fillStyle='#ffe9a8';D.circle(c,x+ca*r*k,y+sa*r*k,Math.max(1.5,u*.17));c.fill()}}
    // membrane + envelope proteins
    for(let i=0;i<6;i++){const a=i*1.05+.4;D.ball(c,x+Math.cos(a)*r*.94,y+Math.sin(a)*r*.94,u*.32,'#7a9bd8')}
    // RNA coiled round beads (nucleocapsid)
    const q=MG.util.rng(3);c.lineCap='round';c.strokeStyle='#4a2a7a';c.lineWidth=Math.max(5,u*.9);c.beginPath();
    for(let i=0;i<=160;i++){const a=i*.31,d=r*(.18+.5*(i/160)*(.8+.2*Math.sin(i*.4)));i?c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d*.95):c.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.stroke();
    c.strokeStyle='#ff6ad0';c.lineWidth=Math.max(2,u*.35);c.stroke();
    // inside shadow
    D.text(c,'about 100 nm',x,y+r+u*3.7,13,'#ffd0dc')},
  labels:()=>{const sa=20/22*TAU+.1,ma=1.45,ra=24.8,rd=R*(.18+.5*.5*(.8+.2*Math.sin(16)));return[
    {at:[CX+Math.cos(sa)*(R+1.9),CY+Math.sin(sa)*(R+1.9)],t:'Spike protein',f:'The crown spikes the virus uses like keys to unlock and get inside our cells. "Corona" means crown.',side:'r'},
    {at:[CX+Math.cos(.5)*R*.985,CY+Math.sin(.5)*R*.985],t:'Envelope',f:'A greasy skin stolen from the last cell it grew in. Soap breaks it, which is why hand washing works.',side:'r'},
    {at:[CX+Math.cos(ma)*R*.94,CY+Math.sin(ma)*R*.94],t:'Membrane protein',f:'Proteins stuck in the skin that hold the virus in shape.',side:'r'},
    {at:[CX+Math.cos(ra)*rd,CY+Math.sin(ra)*rd*.95],t:'RNA (its recipe)',f:'A long thread of instructions. The virus tricks our cells into reading it and making more viruses.',side:'l'},
    {at:[CX-R*.93,CY+.3],t:'Lipid layer',f:'Two layers of fatty molecules with their tails tucked inside, like a sandwich.',side:'l'}]},
  exp(el,L,st){L.h(el,'Why can\'t we see it?');
    L.guess(el,{q:'The smallest thing a normal light microscope can show is about 200 nm. How many viruses (100 nm) would fit across that?',min:.1,max:100,log:true,value:1,fmt:v=>v<1?v.toFixed(1):Math.round(v)+'',answer:2,answerText:'only 2',
      explain:'A virus is about as wide as light can resolve, so it just blurs. Slide the colour below to see.'});
    L.slider(el,{label:'Colour of light',min:380,max:750,step:1,value:st.wl,fmt:v=>v+' nm',oninput:v=>{st.wl=v;st.show=true}});
    L.note(el,'The wavy line is a real light wave drawn at the same scale as the virus. The wave is far longer than the virus, so it slides over it without noticing.<br>An <b>electron microscope</b> uses electron waves about 100,000 times shorter, so it can see viruses.')},
  extra(v){const st=v.st;if(!st.show)return;const{c,W,H}=v,k=.8,y0=H-190,bx=60,col1=col(st.wl),wl=st.wl*k,vd=100*k;
    c.fillStyle='rgba(5,8,25,.82)';c.fillRect(bx-20,y0-52,Math.min(W-80,wl*1.2+vd+90),106);
    c.strokeStyle=col1;c.lineWidth=3;c.beginPath();for(let i=0;i<=wl*1.2;i+=2){const px=bx+vd+30+i,py=y0+Math.sin(i/wl*TAU)*22;i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke();
    D.circle(c,bx+vd/2,y0,vd/2);c.fillStyle='#ff7a9c';c.fill();D.text(c,'virus',bx+vd/2,y0,12,'#fff');
    c.strokeStyle='#fff';c.lineWidth=1.5;const wx=bx+vd+30;c.beginPath();c.moveTo(wx,y0+36);c.lineTo(wx+wl,y0+36);c.moveTo(wx,y0+31);c.lineTo(wx,y0+41);c.moveTo(wx+wl,y0+31);c.lineTo(wx+wl,y0+41);c.stroke();
    D.text(c,'one light wave = '+st.wl+' nm',wx+wl/2,y0+48,13,col1,'center',800);D.text(c,'Same scale, zoomed out: the wave is '+(st.wl/100).toFixed(1)+' viruses long',bx-12,y0-42,12,'#fff','left')}});
})();
