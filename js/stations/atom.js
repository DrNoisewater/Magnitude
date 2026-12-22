/* Station: a carbon atom. Units: picometres (1 pm = a millionth of a millionth of a metre).
   Bohr and cloud views, a magnifier that only reaches the nucleus at about ×27,000, stadium-and-pea analogy. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,NUC=5.5e-3/2; // nucleus radius in pm
const SH=[[38,2,1.6],[75,4,.9]];                          // Bohr shells: radius pm, electrons, speed
const gauss=r=>{let u=0;for(let i=0;i<4;i++)u+=r();return(u-2)/.58};
MG.station({id:'atom',obj:'atom',icon:'⚛️',unit:1e-12,span:250,bg:'paper',
  init(st){st.view='bohr';st.mag=1;st.stadium=false},
  draw(v){const{c,st,t}=v,m=st.mag,[x,y]=v.P(0,0),s=v.s*m;
    if(st.stadium){// stadium the size of the atom, pea in the middle
      c.fillStyle='rgba(60,140,70,.35)';c.beginPath();c.ellipse(x,y,75*s,52*s,0,0,TAU);c.fill();c.strokeStyle='rgba(220,230,255,.5)';c.lineWidth=Math.max(2,s*6);c.stroke();
      c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.5;c.strokeRect(x-48*s,y-30*s,96*s,60*s);c.beginPath();c.moveTo(x,y-30*s);c.lineTo(x,y+30*s);c.stroke()}
    if(st.view==='cloud'){const g=c.createRadialGradient(x,y,0,x,y,80*s);g.addColorStop(0,'rgba(120,200,255,.32)');g.addColorStop(.45,'rgba(90,150,255,.16)');g.addColorStop(1,'rgba(80,120,255,0)');
      c.fillStyle=g;D.circle(c,x,y,80*s);c.fill();const R=MG.util.rng((t*20|0)+1);c.fillStyle='rgba(190,230,255,.75)';
      for(let i=0;i<420;i++){const sh=i<70?14:34,px=x+gauss(R)*sh*s,py=y+gauss(R)*sh*s;c.fillRect(px,py,1.6,1.6)}}
    else{const g=c.createRadialGradient(x,y,0,x,y,96*s);g.addColorStop(0,'rgba(121,200,255,.3)');g.addColorStop(.5,'rgba(121,200,255,.13)');g.addColorStop(1,'rgba(121,200,255,0)');c.fillStyle=g;D.circle(c,x,y,96*s);c.fill();
      for(const[r,n,sp]of SH){c.strokeStyle='rgba(127,224,255,.45)';c.lineWidth=1.3;D.circle(c,x,y,r*s);c.stroke();
        for(let i=0;i<n;i++){const a=t*sp+i*TAU/n;
          for(let k=0;k<14;k++){c.strokeStyle=`rgba(170,232,255,${(.55*(1-k/14)).toFixed(2)})`;c.lineWidth=Math.max(1.5,2.6*s*(1-k/16));c.beginPath();c.arc(x,y,r*s,a-(k+1)*.05,a-k*.05);c.stroke()}   // a fading trail
          D.glow(c,x+Math.cos(a)*r*s,y+Math.sin(a)*r*s,Math.max(7,5*s),'rgba(120,220,255,.6)');D.ball(c,x+Math.cos(a)*r*s,y+Math.sin(a)*r*s,Math.max(3.5,2.5*s),'#7fe0ff')}}}
    // the nucleus at its true size (only visible when magnified a lot)
    const nr=NUC*s;if(nr>3)MG.art.nucleus(c,x,y,nr*2,nr*2,t);else{D.glow(c,x,y,4,'rgba(255,200,150,1)','rgba(255,150,90,0)');c.fillStyle='#ffd9b0';D.circle(c,x,y,1.2);c.fill()}
    if(st.stadium){c.fillStyle='#7bd36a';D.circle(c,x,y,Math.max(nr,4));c.fill()}},
  labels(v){const st=v.st,m=st.mag,L=[];const a=v.t*SH[1][2];
    const nr=NUC*v.s*m;L.push({at:[0,0],t:nr>3?'Nucleus (6 protons, 6 neutrons)':'Nucleus (far too small to see here)',f:'Almost all of the atom\'s weight is packed in here, in a speck about 27,000 times narrower than the atom.'});
    if(st.stadium){L.push({at:[-60*m,-30*m],t:'Football stadium = the atom',f:'Picture the atom blown up to the size of a big stadium.'},{at:[0,0],t:'Pea = the nucleus',f:'The nucleus would be a pea on the centre spot. The pea is drawn bigger here so you can find it.',side:'r'});return L}
    if(st.view==='bohr'){L.push({at:[Math.cos(a)*75*m,Math.sin(a)*75*m],t:'Electron',f:'A tiny thing with a negative charge. It is so light that 1,836 of them weigh as much as one proton.'},
      {at:[-38*m*.71,38*m*.71],t:'Inner shell: 2 electrons',f:'Electrons sit in layers called shells. The first one holds up to 2.'},
      {at:[-75*m,0],t:'Outer shell: 4 electrons',f:'Carbon has 4 electrons in its outer shell, so it loves to share them: that is why it makes so many different things, including you.'})}
    else L.push({at:[-30*m,-24*m],t:'Electron cloud',f:'Electrons are not little planets: they are a fuzzy cloud of "maybe here, maybe there". The dots show where one might be found.'});
    if(m<40)L.push({at:[54*m,-30*m],t:'Empty space (almost all of it!)',f:'If you took the empty space out of every atom in all people on Earth, everyone would fit inside a sugar cube.'});return L},
  learn:'<p>This is a <b>carbon</b> atom, the kind you are mostly built from (after water). The picture is drawn far bigger than real: about <b>a million</b> carbon atoms side by side would only be as wide as a hair.</p>',
  exp(el,L,st){L.h(el,'Bohr picture or cloud picture?');L.select(el,'Show',[['bohr','Bohr: electrons on rings'],['cloud','Cloud: where electrons really might be']],st.view,v=>{st.view=v});
    L.note(el,'<span class="dim">Scientists use both: rings are easier to count, the cloud is closer to the truth.</span>');
    L.h(el,'Find the nucleus');
    L.guess(el,{q:'How many times wider is the whole atom than its nucleus?',min:2,max:1e6,log:true,value:20,fmt:v=>L.times(v),answer:27000,answerText:'about 27,000 times',explain:'Now use the magnifier to zoom into the middle until the nucleus finally shows up.'});
    L.slider(el,{label:'Magnifier',min:0,max:4.6,step:.01,value:Math.log10(st.mag),fmt:v=>'×'+L.times(10**v),oninput:v=>{st.mag=10**v}});
    L.note(el,'<span class="dim">The electrons zoom off the screen long before you can see the nucleus.</span>');
    L.h(el,'Stadium and pea');L.toggle(el,'Show the stadium',st.stadium,v=>{st.stadium=v;if(v)st.mag=1})}});
})();
