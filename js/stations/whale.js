/* Station: blue whale. Units: 1 metre. A person at true size beside it. */
(function(){
const MG=window.MG,D=MG.draw;
MG.station({id:'whale',obj:'whale',icon:'🐋',unit:1,span:39,bg:'sea',
  init(st){st.n=0},
  draw(v){const{c,st}=v,[x,y]=v.P(0,-2),pw=v.L(30);MG.art.whale(c,x,y,pw,pw*.2);
    const[hx,hy]=v.P(-12.5,3.6);MG.art.human(c,hx,hy,v.L(1.7)/1,v.L(1.7),v.t);
    D.text(c,'a person, 1.7 m',hx+v.L(1),hy,13,'#fff','left',800);
    const[bx,by]=v.P(-15,5.6),w=v.L(1.7);
    for(let i=0;i<Math.floor(st.n);i++){const px=v.P(-15,0)[0]+i*w;c.fillStyle=i%2?'#ff9a78':'#ffbf94';c.strokeStyle='#8a4a30';c.lineWidth=1;c.beginPath();c.roundRect(px+1,by-v.L(.25),w-2,v.L(.5),v.L(.2));c.fill();c.stroke()}
    if(st.n>=1)D.text(c,Math.floor(st.n)+' people lying down',v.P(0,0)[0],by+v.L(1.2),14,'#fff','center',900)},
  labels(v){const p=(fx,fy)=>[fx*30,-2+fy*30];
    return[{at:p(-.3,-.083),t:'Blowhole',f:'The whale\'s nose. It breathes out a tall spray up to 9 m high.',side:'l'},
    {at:p(-.4,.045),t:'Baleen',f:'Hairy plates in the mouth that strain tiny shrimp called krill from the water.',side:'l'},
    {at:p(-.15,.1),t:'Flipper',f:'Used to steer. Each one is about 3 m long, almost twice as tall as a grown-up.',side:'l'},
    {at:p(-.18,.02),t:'Heart',f:'About as heavy as two grown-ups (180 kg). In a deep dive it beats only a few times a minute.',side:'r'},
    {at:p(.49,-.09),t:'Tail flukes',f:'The huge tail pushes the whale along. Each fluke is about 4 m wide.',side:'r'},
    {at:[-12.5,3.6-.9],t:'You',f:'A person is tiny next to the biggest animal that ever lived.',side:'l'}]},
  exp(el,L,st){L.h(el,'Line up people along the whale');
    L.guess(el,{q:'How many people lying head to toe would be as long as a blue whale?',min:2,max:200,log:true,value:6,fmt:v=>Math.round(v),answer:18,answerText:'about 18 people',explain:'30 m ÷ 1.7 m is about 18.'});
    L.slider(el,{label:'People lying down',min:0,max:20,step:1,value:st.n,fmt:v=>v,oninput:v=>{st.n=v}});
    L.note(el,'Is the whale longer than your line of people?')}});
})();
