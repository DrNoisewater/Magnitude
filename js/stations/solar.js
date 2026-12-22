/* Station: the Solar System. Units: 1 AU (Sun to Earth). Orbits to scale; planets drawn far too big. */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2,LM=8.317;
const P=[['Mercury',.387,87.97,'#b5a99a',3,.3,'The smallest planet and the closest to the Sun. A year here lasts only 88 days.'],
['Venus',.723,224.7,'#e8c98a',4.5,1.5,'The hottest planet, wrapped in thick clouds.'],
['Earth',1,365.25,'#4f8fe0',5,2.4,'Home! The only planet we know with life.'],
['Mars',1.524,687,'#d6643c',4,4.1,'The red planet. A day is almost the same as ours.'],
['Jupiter',5.203,4332.6,'#d9b38c',9,.9,'The biggest planet. More than 1,000 Earths would fit inside.'],
['Saturn',9.537,10759,'#e8d49a',8,3.3,'Famous for its rings, made of ice and rock.'],
['Uranus',19.19,30687,'#9ad8e0',6,5.2,'An ice giant that rolls around on its side.'],
['Neptune',30.07,60190,'#4a6fe0',6,.2,'The farthest planet. One year here is 165 Earth years.']];
const pos=(p,day)=>{const a=p[5]+TAU*day/p[2];return[p[1]*Math.cos(a),p[1]*Math.sin(a)]};
const lm=p=>(p[1]*LM).toFixed(p[1]<2?1:0);
const light=p=>p[1]*LM<60?lm(p)+' minutes':(p[1]*LM/60).toFixed(1)+' hours',year=p=>p[2]<400?Math.round(p[2])+' days':(p[2]/365.25).toFixed(p[2]<3650?1:0)+' years';
const S=MG.station({id:'solar',obj:'solar',icon:'🪐',unit:1.496e11,span:68,bg:'space',
  learn:'<p>How far each planet is from the Sun, how long sunlight takes to get there, and how long one trip round the Sun (a year) takes:</p>'+
    '<table class="mini"><tr><th>Planet</th><th>From the Sun</th><th>Sunlight takes</th><th>One year</th></tr>'+P.map(p=>`<tr><td>${p[0]}</td><td>${p[1]} AU</td><td>${light(p)}</td><td>${year(p)}</td></tr>`).join('')+'</table>'+
    '<p class="dim">1 AU is the distance from the Earth to the Sun: about 150 million km.</p>',
  prep(st){st.inner=false;S.span=68;for(const i of document.querySelectorAll('#p-exp input[type=checkbox]'))i.checked=false},
  init(st){st.day=0;st.speed=30;st.inner=false},
  draw(v){const{c,st}=v;st.day+=st.speed*v.dt;const k=1,[x,y]=v.P(0,0);
    for(const p of P){const r=v.L(p[1]*k);c.strokeStyle=p[3];c.globalAlpha=.55;c.lineWidth=1.3;D.circle(c,x,y,r);c.stroke();c.globalAlpha=1}
    D.glow(c,x,y,22,'rgba(255,200,90,.9)','rgba(255,150,40,0)');if(MG.planet&&MG.planet.has('sun'))MG.planet.draw(c,'sun',x,y,9);else D.ball(c,x,y,9,'#ffb43c');
    for(const p of P){const[a,b]=pos(p,st.day),[px,py]=v.P(a*k,b*k),r=p[4]*(st.inner?1.4:1),id=p[0].toLowerCase();
      if(MG.planet&&MG.planet.has(id))MG.planet.draw(c,id,px,py,r);else D.ball(c,px,py,r,p[3]);
      if(p[0]==='Saturn'){c.strokeStyle='rgba(230,210,150,.8)';c.lineWidth=1.5;c.beginPath();c.ellipse(px,py,r*1.8,r*.6,-.3,0,TAU);c.stroke()}}
},
  caption(v){const d=new Date(Date.UTC(2026,0,1)+v.st.day*864e5);return(isFinite(+d)&&d.getUTCFullYear()<1e4?d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):'The far future')+'\nPlanets are drawn far bigger than real, so you can see them'},
  labels(v){const st=v.st,k=1,hw=v.W/v.s/2*.92,hh=v.H/v.s/2*.9,L=[{at:[0,0],t:'Sun',f:'Our star. Light takes 8.3 minutes to get from here to Earth.',side:'l'}];
    // planets whose orbits are too small to tell apart share one callout instead of a pile of them
    const tiny=P.filter(p=>v.L(p[1]*k)<20);
    for(const p of P){if(tiny.includes(p))continue;const[a,b]=pos(p,st.day);if(Math.abs(a*k)<hw&&Math.abs(b*k)<hh)L.push({at:[a*k,b*k],t:p[0]+' · '+lm(p)+' light-min',f:p[6]+' Its orbit is '+p[1]+' AU from the Sun.',side:a<0?'l':'r'})}
    if(tiny.length){const p=tiny[tiny.length-1],[a,b]=pos(p,st.day),names=tiny.map(q=>q[0]);
      L.push({at:[a*k,b*k],t:tiny.length>1?names.length+' planets, too close to see':p[0]+' (too close to see)',f:names.join(', ').replace(/, ([^,]*)$/,' and $1')+(tiny.length>1?' are':' is')+' packed so close to the Sun at this size that you cannot tell them apart. Zoom in, or tick "Zoom in on the inner planets" in the Guess tab.',side:a<0?'l':'r'})}
    return L},
  exp(el,L,st){L.h(el,'Fly the planets');
    L.guess(el,{q:'Sunlight takes how many minutes to reach the Earth?',min:1,max:100,log:true,value:3,fmt:v=>Math.round(v*10)/10+' minutes',answer:8.3,answerText:'8.3 minutes',explain:'Neptune is 250 light-minutes away: over four hours!'});
    L.slider(el,{label:'Time speed (days per second)',min:0,max:365,step:1,value:st.speed,fmt:v=>v?v+' days/s':'paused',oninput:v=>{st.speed=v}});
    L.toggle(el,'Zoom in on the inner planets',st.inner,v=>{st.inner=v;S.span=v?8.5:68});
    L.note(el,'Each planet\'s distance from the Sun is shown on the stage in light-minutes. Inner planets whizz round fast, outer ones crawl.')}});
})();
