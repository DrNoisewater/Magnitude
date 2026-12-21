/* Station: DNA. Units: 1 nanometre. The helix is 2 nm wide, one full turn is 3.4 nm. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,Y0=-5.4,N=32,STEP=.34;
const SEQ='ATCGGCTAAGCTTAGCCGATTCGAGCTAGGAT'.split(''),PAIR={A:'T',T:'A',C:'G',G:'C'},COL={A:'#ff6a6a',T:'#ffd34a',C:'#4ede8c',G:'#4aa8ff'};
const yf=u=>Y0-1.6+u*(N*STEP+3.2);
// x of a strand (k=0/1) at height y; u = fraction unzipped from the top
const X=(y,k,u)=>{const ph=y/3.4*TAU,d=Math.max(0,Math.min(1,(yf(u)-y)/1.6))*2.1;return(k?-1:1)*Math.sin(ph)+(k?d:-d)};
const Z=(y,k)=>(k?-1:1)*Math.cos(y/3.4*TAU);
MG.station({id:'dna',obj:'dna',icon:'🧬',unit:1e-9,span:16,bg:'micro',
  init(st){st.u=0},
  draw(v){const{c,st}=v,u=st.u,P=(x,y)=>v.P(x,y),L=v.L,th=Math.max(4,L(.34));c.lineCap='round';
    const back=k=>{c.strokeStyle=k?'#1d7a9a':'#2a56c0';c.lineWidth=th*.8;c.beginPath();let on=false;for(let y=Y0-.5;y<=Y0+N*STEP+.5;y+=.04){if(Z(y,k)<0){const[px,py]=P(X(y,k,u),y);on?c.lineTo(px,py):c.moveTo(px,py);on=true}else on=false}c.stroke()};
    const front=k=>{c.strokeStyle=k?'#4fe0ff':'#6a96ff';c.lineWidth=th;c.beginPath();let on=false;for(let y=Y0-.5;y<=Y0+N*STEP+.5;y+=.04){if(Z(y,k)>=0){const[px,py]=P(X(y,k,u),y);on?c.lineTo(px,py):c.moveTo(px,py);on=true}else on=false}c.stroke()};
    back(0);back(1);
    for(let i=0;i<N;i++){const y=Y0+i*STEP,a=X(y,0,u),b=X(y,1,u),b1=SEQ[i],b2=PAIR[b1],un=yf(u)>y+.01&&Math.abs(a-b)>2.05;
      const fs=Math.max(9,L(.26));c.lineWidth=Math.max(3,L(.2));
      if(!un){const m=(a+b)/2;c.strokeStyle=COL[b1];c.beginPath();c.moveTo(...P(a,y));c.lineTo(...P(m,y));c.stroke();c.strokeStyle=COL[b2];c.beginPath();c.moveTo(...P(m,y));c.lineTo(...P(b,y));c.stroke();
        c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1;c.beginPath();c.moveTo(...P(m,y-.04));c.lineTo(...P(m,y+.04));c.stroke();
        if(L(1)>30){D.text(c,b1,...P((a+m)/2,y),fs,'#102',  'center',900);D.text(c,b2,...P((m+b)/2,y),fs,'#102','center',900)}}
      else{const s=a<b?1:-1;c.strokeStyle=COL[b1];c.beginPath();c.moveTo(...P(a,y));c.lineTo(...P(a+s*.75,y));c.stroke();c.strokeStyle=COL[b2];c.beginPath();c.moveTo(...P(b,y));c.lineTo(...P(b-s*.75,y));c.stroke()}}
    front(0);front(1);
    for(let i=0;i<N;i++){const y=Y0+i*STEP;for(const k of[0,1])if(Z(y,k)>=0)D.ball(c,...P(X(y,k,u),y),th*.62,'#ffb347')}
    // dimension marks
    const[wx,wy]=P(0,Y0+N*STEP+.7);D.arrow(c,wx,wy,P(1,0)[0]+0,wy,'#fff',1.5,6);D.arrow(c,wx,wy,P(-1,0)[0],wy,'#fff',1.5,6);D.text(c,'2 nm wide',wx,wy+16,13,'#fff');
    const tx=P(3.2,0)[0];D.arrow(c,tx,P(0,Y0+.0)[1],tx,P(0,Y0+3.4)[1],'#ffd9a8',1.5,6);D.arrow(c,tx,P(0,Y0+3.4)[1],tx,P(0,Y0)[1],'#ffd9a8',1.5,6);D.text(c,'3.4 nm',tx+8,P(0,Y0+1.7)[1]-8,13,'#ffd9a8','left');D.text(c,'for one twist',tx+8,P(0,Y0+1.7)[1]+8,12,'#ffd9a8','left')},
  labels:v=>{const u=v.st.u,y=Y0+7*STEP+1.05;return[
    {at:[X(Y0+11*STEP,0,u),Y0+11*STEP],t:'Sugar-phosphate backbone',f:'The rails of the twisty ladder. Sugar and phosphate molecules joined in a long chain.',side:'l'},
    {at:[0,Y0+12*STEP+.05],t:'Base pair',f:'A rung of the ladder: two letters (bases) holding hands.',side:'r'},
    {at:[X(Y0+20*STEP,1,u),Y0+20*STEP],t:'Other strand',f:'DNA has two strands that run in opposite directions and wind round each other.',side:'l'},
    {at:[-.5,Y0+3*STEP],t:'A pairs with T',f:'Adenine (A, red) always holds hands with Thymine (T, yellow).',side:'l'},
    {at:[-.5,Y0+8*STEP],t:'C pairs with G',f:'Cytosine (C, green) always holds hands with Guanine (G, blue). The order of letters is the code.',side:'l'},
    {at:[0,Y0+27*STEP],t:'Bases join in the middle',f:'Weak links called hydrogen bonds hold the two letters together. Weak enough that cells can unzip DNA to read it.',side:'r'}]},
  exp(el,L,st){L.h(el,'Unzip it');
    L.slider(el,{label:'Unzip the DNA',min:0,max:1,step:.01,value:st.u,fmt:v=>v<.02?'zipped':v>.98?'fully open':Math.round(v*100)+'% open',oninput:v=>{st.u=v}});
    L.note(el,'Cells do this for real, all the time: they unzip DNA to read a gene or to copy it before the cell splits.');
    L.h(el,'How many letters?');
    L.guess(el,{q:'How many letter pairs (base pairs) are in one copy of your DNA?',min:1e3,max:1e13,log:true,value:1e6,fmt:v=>L.times?L.times(v):Math.round(v).toLocaleString('en-US'),answer:3e9,answerText:'about 3 billion',
      explain:'3,000,000,000 letters. Reading them aloud at one letter a second would take about 95 years.'});
    L.guess(el,{q:'If you unwound the DNA from one cell and stretched it out, how long would it be (in metres)?',min:.001,max:1000,log:true,value:.1,fmt:v=>v<1?(v*100).toFixed(1)+' cm':v.toFixed(v<10?1:0)+' m',answer:2,answerText:'about 2 metres',
      explain:'2 m from a cell far thinner than a hair! You have trillions of cells, so your DNA would reach to the Sun and back many times.'})}});
})();
