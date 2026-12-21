/* Station: the Comparison Bench. Pick any two things; they sit side by side at true scale on a measuring tape.
   Units: the bigger thing's width (so the drawing always fits). */
(function(){
const MG=window.MG,D=MG.draw,TAU=Math.PI*2;
const PROPER=/^(Earth|Mars|Jupiter|Saturn|Betelgeuse|Mount Everest|Laniakea|You$|DNA)/,PLURAL=new Set(['fingers','ridges','skincells','redcells','bacteria']);
const lower=s=>s==='You'?'you':PROPER.test(s)?s:s[0].toLowerCase()+s.slice(1),cap=s=>s[0].toUpperCase()+s.slice(1);
const S=MG.station({id:'bench',order:'end',name:'Comparison Bench',short:'Bench',icon:'⚖️',pow:0,span:2.6,bg:'paper',sizeText:'Any two things, side by side, to scale',
  kid:'Pick any two things from the lab. They sit next to each other at their true sizes, on a measuring tape.',
  init(st){st.a='earth';st.b='moon'},
  pair(st){const a=MG.byId[st.a],b=MG.byId[st.b];return a.size>=b.size?[a,b]:[b,a]},
  draw(v){const{c,st,t}=v,[big,small]=S.pair(st);S.unit=big.w;const u=v.s;// px per big-width
    const bw=u,bh=u*big.h/big.w,bx=v.ox-u*.3,by=v.oy;MG.thing(c,big,bx,by,bw,bh,t);
    const k=small.w/big.w,sw=bw*k,sh=sw*small.h/small.w,sx=bx+bw/2+Math.max(sw*.6,24),sy=by+bh/2-Math.max(sh,2)/2;
    st.sx=sx;st.sy=sy;st.tiny=sw<6;
    if(!st.tiny)MG.thing(c,small,sx,sy,sw,sh,t);else{c.fillStyle='#fff';D.circle(c,sx,sy,1.6);c.fill();
      // magnified view in a separate square panel (top right), clearly marked as magnified
      const P=Math.min(150,v.W*.24),px=v.W-P-14,py=60;c.fillStyle='rgba(6,10,26,.92)';c.fillRect(px,py,P,P);c.strokeStyle='rgba(127,224,255,.8)';c.lineWidth=1.5;c.strokeRect(px,py,P,P);
      c.save();c.beginPath();c.rect(px,py,P,P);c.clip();const mw=P*.62;MG.thing(c,small,px+P/2,py+P/2,mw,mw*small.h/small.w,t);c.restore();
      D.text(c,'magnified ×'+MG.times(mw/sw),px+P/2,py+P+14,12,'#bfe6ff','center',800);
      c.setLineDash([4,4]);c.strokeStyle='rgba(127,224,255,.6)';c.beginPath();c.moveTo(sx,sy);c.lineTo(px,py+P);c.stroke();c.setLineDash([])}
    // measuring tape under both
    const left=bx-bw/2,right=Math.max(bx+bw/2,sx+sw/2),ty=by+Math.max(bh,sh)/2+26;if(ty<v.H-20){
      c.fillStyle='#f4d36b';c.fillRect(left,ty,right-left,16);const step=MG.lab.niceLen((right-left)/6*v.mpp),sp=step/v.mpp;
      c.fillStyle='#3a2a00';c.font='700 10px Nunito,system-ui,sans-serif';c.textAlign='left';c.textBaseline='top';
      let free=-1e9;for(let i=0,x=left;x<=right+.5;i++,x+=sp){c.fillRect(x,ty,1.2,10);const s=i?MG.fmt(step*i):'0',w=c.measureText(s).width;
        if(x+3>=free&&x+3+w<=right-2){c.fillText(s,x+3,ty+5);free=x+3+w+8}}}},   // numbers never run into each other
  labels(v){const st=v.st,[big,small]=S.pair(st);return[{at:[-.3,-Math.min(.35,big.h/big.w/2*.7)],t:big.name,f:MG.fmt(big.size)+(big.note?' '+big.note:'')+'.',side:'l'},
    {at:[(st.sx-v.ox)/v.s,(st.sy-v.oy)/v.s],t:(st.tiny?'This dot is ':'')+lower(small.name),f:MG.fmt(small.size)+(small.note?' '+small.note:'')+'.',side:'r'}]},
  exp(el,L,st){const opts=MG.OBJECTS.map(o=>[o.id,o.name]);L.h(el,'Pick two things');let out,gq,show;
    const sa=L.select(el,'First',opts,st.a,v=>{st.a=v;upd()}),sb=L.select(el,'Second',opts,st.b,v=>{st.b=v;upd()});
    L.button(el,'⇄ Swap',()=>{[st.a,st.b]=[st.b,st.a];sa.value=st.a;sb.value=st.b;upd()}).className='xbtn ghost';
    gq=document.createElement('div');el.appendChild(gq);show=L.button(el,'Just tell me',()=>{out.hidden=false;show.hidden=true});show.className='xbtn ghost';out=document.createElement('div');el.appendChild(out);
    function upd(){if(!out)return;out.hidden=true;show.hidden=false;const[big,small]=S.pair(st),n=big.size/small.size,bn=lower(big.name),snm=lower(small.name);
      const is=PLURAL.has(big.id)||big.id==='human'?'are':'is';
      const h=n<1.15?`${big.name} and ${snm} are about the same size.`:`${cap(bn)} ${is} <b>${MG.times(n)}</b> times bigger than ${snm}.`;
      const steps=Math.round(Math.log10(n));
      out.innerHTML=`<p class="big">${h}</p><p>If ${snm} ${PLURAL.has(small.id)?'were each':'were'} shrunk to the size of <b>a marble</b>, ${bn} would be <b>${MG.fmt(.015*n)}</b>: ${MG.familiar(.015*n)}.</p>`+
        (steps?`<p class="dim">That's ${steps} zoom step${steps>1?'s':''} apart on the ladder (each step is ×10).</p>`:'');
      gq.innerHTML='';if(n<2){out.hidden=false;show.hidden=true}else L.guess(gq,{onReveal(){out.hidden=false;show.hidden=true},q:`Guess first: how many times bigger is ${bn} than ${snm}?`,min:1,max:Math.max(1e3,n*1e3),log:true,value:Math.max(2,Math.sqrt(n)),fmt:v=>MG.times(v),answer:n,answerText:MG.times(n)+' times'})}
    upd()}});
})();
