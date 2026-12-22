/* Magnitude: wonders no camera can show, painted live on the graphics card.
   MG.shade.draw(ctx, id, x, y, half, opt)  paints a square picture, `half` css px from centre to edge, onto a 2D context.
   ids: hole (light bent round a black hole), star (a red supergiant), orbital (an electron's cloud), proton, foam.
   Pictures are painted small enough to keep up on a phone and then scaled: `budget` follows how long frames take. */
(function(){
const MG=window.MG;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const HEAD=`#version 300 es
precision highp float;out vec4 o;uniform vec2 uO;uniform float uS,uT,uA,uB;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`;
const FS={
// ---- Light really is traced round the hole: each ray is bent step by step by the hole's gravity (Schwarzschild geodesics, hole radius = 1)
hole:HEAD+`
vec3 stars(vec3 d){vec3 c=vec3(0);for(int k=0;k<2;k++){float s=k==0?42.:90.;vec3 q=d*s,i=floor(q);float h=h3(i);
  if(h>.975){vec3 f=fract(q)-.5;float r=length(f-(vec3(h3(i+7.),h3(i+3.),h3(i+5.))-.5)*.5);c+=mix(vec3(1.,.8,.6),vec3(.65,.8,1.),h3(i+1.))*smoothstep(.17,.0,r)*(h-.97)*(k==0?34.:20.);}}return c;}
void main(){vec2 uv=(gl_FragCoord.xy-uO)/uS;                 // -1..1 = 13 hole radii each way
 float inc=uA;vec3 cam=vec3(0.,sin(inc),-cos(inc))*30.;vec3 fw=normalize(-cam),rt=vec3(1,0,0),up=cross(fw,rt);up=normalize(cross(fw,rt));if(up.y<0.)up=-up;
 uv=rot(uB)*uv;vec3 dir=normalize(fw+(rt*uv.x+up*uv.y)*13./30.);
 vec3 p=cam,v=dir;vec3 L=cross(p,v);float h2=dot(L,L);vec3 col=vec3(0);float tr=1.;bool fell=false;
 for(int i=0;i<190;i++){float r2=dot(p,p),r=sqrt(r2);if(r<1.01){fell=true;break;}if(r>34.&&dot(p,v)>0.)break;
  float dt=clamp(r*.09,.03,2.2);if(abs(p.y)<.6&&r<14.)dt=min(dt,max(.05,abs(p.y)*.5+.06));
  vec3 a=-1.5*h2*p/(r2*r2*r);vec3 q=p+v*dt+.5*a*dt*dt;vec3 v2=v+a*dt;
  if(p.y*q.y<0.){float f=p.y/(p.y-q.y);vec3 x=mix(p,q,f);float R=length(x.xz);
   if(R>2.6&&R<11.5){float om=1./sqrt(2.*R*R*R);float an=atan(x.z,x.x);
     // two layers of streaks sheared by the orbit, faded in and out so they never wind up
     float dn=0.;for(int k=0;k<2;k++){float ph=fract(uT*.035+.5*float(k));float w=1.-abs(2.*ph-1.);float b=an-om*ph*120.;
       vec3 sp=vec3(cos(b)*2.3,sin(b)*2.3,R*1.15+float(k)*17.);dn+=w*(.72*fbm(sp)+.6*fbm(sp*vec3(1.9,1.9,2.7)+4.));}
     float ed=smoothstep(2.6,3.3,R)*smoothstep(11.5,5.2,R);float em=ed*pow(clamp(dn*1.25,0.,1.4),2.6)*pow(3.2/R,1.7)*5.;
     vec3 vel=normalize(vec3(-x.z,0.,x.x))*sqrt(.5/(R-1.));float g=sqrt(1.-1./R)*sqrt(1.-dot(vel,vel))/(1.+dot(vel,normalize(v)));
     em*=pow(g,3.4);float T=clamp(g*pow(3.4/R,.55),0.,1.6);
     vec3 hot=mix(vec3(1.,.26,.04),vec3(1.,.62,.24),smoothstep(.25,.75,T));hot=mix(hot,vec3(1.,.93,.82),smoothstep(.7,1.25,T));
     float al=clamp(em*.9,0.,.94)*ed;col+=tr*hot*em;tr*=1.-al;}}
  p=q;v=v2;if(tr<.02)break;}
 if(!fell)col+=tr*stars(normalize(v))*.9;
 col=1.-exp(-col*1.15);float R0=length((gl_FragCoord.xy-uO)/uS);float fade=smoothstep(1.,.8,R0);col*=fade;
 float al=fell?1.:max(max(col.r,max(col.g,col.b)),smoothstep(.62,.3,R0)*.9);o=vec4(col,al*fade);}`,
// ---- A red supergiant: a few boiling cells, each bigger than the whole orbit of Earth
star:HEAD+`
void main(){vec2 q=(gl_FragCoord.xy-uO)/uS*1.5;float t=uT*.05;float an=atan(q.y,q.x);
 float R=1.+.035*(fbm(vec3(cos(an)*1.6,sin(an)*1.6,t))-.5)*2.;float d=length(q)/R;
 if(d>1.){float r=d-1.;float w=fbm(vec3(q*2.2,t*1.4))*.8+fbm(vec3(q*6.,t*2.+4.))*.4;float g=exp(-r*7.)*.8+exp(-r*2.6)*.42*w;g*=smoothstep(.48,.1,r);
  vec3 c=vec3(1.,.34,.1)*g+vec3(1.,.7,.45)*exp(-r*30.)*.5;o=vec4(c,clamp(g*1.15,0.,1.));return;}
 vec3 n=vec3(q/R,sqrt(max(0.,1.-d*d)));n.xz=rot(t*.35)*n.xz;
 vec3 w=vec3(fbm(n*2.1+t),fbm(n*2.1+5.-t),fbm(n*2.1+9.));float big=fbm(n*1.9+w*1.9+vec3(0,0,t));float mid=fbm(n*6.+w*3.-vec3(t*1.6));float fine=fbm(n*21.+w*5.+vec3(t*2.4));
 float b=smoothstep(.22,.78,big)*.75+mid*.38+(fine-.45)*.34;float mu=sqrt(max(0.,1.-d*d));b*=.38+.75*pow(mu,.6);
 vec3 c=mix(vec3(.22,.018,.0),vec3(.86,.17,.025),smoothstep(.08,.45,b));c=mix(c,vec3(1.,.55,.16),smoothstep(.42,.78,b));c=mix(c,vec3(1.,.9,.66),smoothstep(.78,1.12,b));
 c+=vec3(1.,.3,.08)*pow(1.-mu,3.)*.3;o=vec4(c*1.12,1.);}`,
// ---- Hydrogen's electron, from the exact solution of the wave equation (n = 4). uA picks the shape, uB blends to the next
orbital:HEAD+`
float psi(int k,vec3 p){float r=length(p)+1e-4;vec3 u=p/r;float c=u.y;float e=exp(-r*.25);           // p in Bohr radii; each scaled to a peak near 1
 if(k==0)return e*r*r*r*.0058*(5.*c*c*c-3.*c);                                                   // 4f, m=0
 if(k==1)return e*r*r*(1.-r/12.)*.21*(3.*c*c-1.);                                                // 4d, m=0
 if(k==2)return e*r*r*r*.058*u.x*c*u.z;                                                          // 4f, xyz
 if(k==3)return e*r*(1.-r/4.+r*r/80.)*3.*c;                                                      // 4p
 return e*r*r*r*.0113*(u.x*u.x*u.x-3.*u.x*u.z*u.z);}                                             // 4f, m=3
void main(){vec2 uv=(gl_FragCoord.xy-uO)/uS;float S=32.;int k=int(uA),k2=(k+1)%5;vec3 ro=vec3(uv*S,-S),rd=vec3(0,0,1);
 float a=uT*.22,b=.42+.12*sin(uT*.13);vec3 col=vec3(0);float st=2.*S/84.;float j=h3(vec3(gl_FragCoord.xy,uT))*st;
 for(int i=0;i<84;i++){vec3 p=ro+rd*(float(i)*st+j);if(dot(p,p)>S*S)continue;p.yz=rot(b)*p.yz;p.xz=rot(a)*p.xz;
  float f=psi(k,p);if(uB>0.)f=mix(f,psi(k2,p),uB);float m=min(abs(f),1.3);float shell=exp(-pow((m-.3)/.07,2.))*.5+exp(-pow((m-.1)/.03,2.))*.13;
  vec3 h=f>0.?mix(vec3(.08,.3,1.),vec3(.35,.95,1.),m):mix(vec3(1.,.12,.2),vec3(1.,.72,.2),m);col+=(h*(shell+m*m*.6)+vec3(1.)*pow(m,5.)*.5)*st*.13;}
 col=1.-exp(-col*1.35);float r=length(uv);col+=vec3(1.,.95,.8)*(exp(-r*r*9000.)+exp(-r*r*700.)*.35);col*=smoothstep(1.,.86,r);
 float al=clamp(max(col.r,max(col.g,col.b))*1.1,0.,1.);o=vec4(col,al);}`,
// ---- Inside a proton: three quarks in a storm of the force that glues them
proton:HEAD+`
vec3 Q(int i,float t){float f=float(i);return .42*vec3(sin(t*(1.1+.23*f)+f*2.1),sin(t*(1.37-.19*f)+f*4.2+1.),cos(t*(1.21+.11*f)+f*2.7));}
void main(){vec2 uv=(gl_FragCoord.xy-uO)/uS*1.28;float t=uT*.45;vec3 col=vec3(0);vec3 q[3];q[0]=Q(0,t);q[1]=Q(1,t);q[2]=Q(2,t);
 vec3 qc[3];qc[0]=vec3(1.,.16,.12);qc[1]=vec3(.12,1.,.32);qc[2]=vec3(.2,.4,1.);vec3 m=(q[0]+q[1]+q[2])/3.;float tr=1.;
 float jit=h3(vec3(gl_FragCoord.xy,uT))*.045;
 for(int i=0;i<52;i++){vec3 p=vec3(uv,-1.15+float(i)*.045+jit);float r=length(p);if(r>1.1)continue;
  float shell=smoothstep(1.08,.5,r);vec3 w=vec3(n3(p*2.1+t*.5),n3(p*2.1+7.-t*.4),n3(p*2.1+13.));
  float n=n3(p*3.4+w*2.6-vec3(0,t*.8,0)),n2=n3(p*7.6+w*3.4+vec3(t*.9,0,t*.5));
  float ridge=pow(1.-abs(2.*n-1.),7.)*.8+pow(1.-abs(2.*n2-1.),6.)*.55;
  float tube=0.,near=0.;for(int k=0;k<3;k++){vec3 ab=q[k]-m,pa=p-m;float h=clamp(dot(pa,ab)/dot(ab,ab),0.,1.);float dd=length(pa-ab*h+(w-.5)*.22);tube+=exp(-dd*dd*95.);near+=exp(-dot(p-q[k],p-q[k])*7.);}
  vec3 g=mix(vec3(.16,.09,.75),vec3(.95,.16,.55),smoothstep(.1,.6,near));g=mix(g,vec3(1.,.62,.2),smoothstep(.55,1.2,near));
  col+=tr*(g*ridge*shell*(.55+near*1.3)*2.1+vec3(1.,.66,.3)*tube*1.6+vec3(.1,.05,.32)*shell*.35)*.06;tr*=1.-ridge*shell*.05;
  for(int k=0;k<3;k++){float dd=dot(p-q[k],p-q[k]);col+=tr*(qc[k]*exp(-dd*130.)*3.4+mix(qc[k],vec3(1.),.75)*exp(-dd*1100.)*9.)*.3;}}
 float R=length(uv);col+=vec3(.35,.25,.95)*pow(clamp(1.-abs(R-.99)*4.,0.,1.),2.)*.13;
 col=1.-exp(-col*1.7);col=pow(col,vec3(1.18));col*=smoothstep(1.27,1.,R);o=vec4(col,clamp(max(col.r,max(col.g,col.b))*1.3,0.,1.));}`,
// ---- A guess at space itself at the smallest length: bubbles that swell and vanish, never still
foam:HEAD+`
vec3 pal(float x){return .5+.5*cos(6.2832*(x+vec3(0.,.33,.62)));}
void main(){vec2 uv=(gl_FragCoord.xy-uO)/uS;float t=uT*.35;float R=length(uv);vec3 c=mix(vec3(.02,.01,.07),vec3(.12,.03,.22),smoothstep(-1.,1.,uv.y));
 vec2 w=vec2(n3(vec3(uv*1.7,t*.6)),n3(vec3(uv*1.7+9.,t*.6)))-.5;c+=vec3(.35,.1,.5)*pow(n3(vec3(uv*2.4+w*2.,t*.5)),3.)*.9;
 for(int L=0;L<4;L++){float s=float(L)*2.1+1.7;s*=1.+float(L)*.45;vec2 p=(uv+w*(.34-.05*float(L)))*s+float(L)*11.3+vec2(t*.05,-t*.07)*float(4-L);vec2 g=floor(p);vec3 add=vec3(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=g+vec2(x,y);float h=h3(vec3(i,float(L)+2.)),h1=h3(vec3(i,float(L)+31.));float ph=fract(t*(.09+.12*h1)+h);
   vec2 ce=i+.5+.33*vec2(sin(t*(.5+h)+h*40.),cos(t*(.4+h1)+h1*40.));float ra=.62*smoothstep(0.,.55,ph)*(.45+.55*h1);float life=smoothstep(0.,.12,ph)*smoothstep(1.,.93,ph);if(ra<.02)continue;
   vec2 e=(p-ce)/ra;float d=length(e);if(d<1.){float nz=sqrt(1.-d*d);float fr=pow(1.-nz,2.4);vec3 nn=vec3(e,nz);
     vec3 film=pal(nz*1.15+h+.12*sin(e.y*5.+t*1.3)+t*.06);float sp=pow(max(dot(nn,normalize(vec3(-.45,.6,.66))),0.),70.)+.35*pow(max(dot(nn,normalize(vec3(.5,-.55,.67))),0.),40.);
     add+=life*(film*(fr*.95+.05)+vec3(1.)*sp*1.1+vec3(.5,.3,1.)*.035);}
   else add+=life*vec3(.5,.3,1.)*exp(-(d-1.)*9.)*.05;}
  c+=add*(1.-.17*float(L));}
 c=1.-exp(-c*1.25);c*=smoothstep(1.,.5,R);o=vec4(c,smoothstep(1.,.6,R));}`
};
const CAP={hole:760,star:900,orbital:560,proton:560,foam:900};   // most pixels across that each picture is painted at
let P=null;
try{
  const cv=document.createElement('canvas');cv.width=cv.height=256;
  const gl=cv.getContext('webgl2',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)throw 0;
  let pr={},lost=false,bad={},budget=1,avg=0,lastT=0;
  const quad=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)};quad();
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
  cv.addEventListener('webglcontextrestored',()=>{pr={};quad();lost=false});
  const get=id=>{if(pr[id]||bad[id])return pr[id];const p=gl.createProgram(),mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(p,x);return x};
    mk(gl.VERTEX_SHADER,VS);const f=mk(gl.FRAGMENT_SHADER,FS[id]);gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)){bad[id]=1;console.warn('picture off:',id,gl.getShaderInfoLog(f)||gl.getProgramInfoLog(p));return null}
    const u={};for(const k of['uO','uS','uT','uA','uB'])u[k]=gl.getUniformLocation(p,k);return pr[id]={p,u}};
  P={ready:id=>!lost&&!!get(id),
    // call once a frame with the time: paints smaller if the picture is making frames slow, sharper again if there is room
    tick(now,busy){const dt=now-lastT;lastT=now;if(!busy||dt>400)return;avg+=(dt-avg)*.08;if(avg>30)budget=Math.max(.35,budget*.985);else if(avg<19)budget=Math.min(1,budget*1.004)},
    draw(c,id,x,y,half,o={}){if(lost||half<1.5)return;const g=get(id);if(!g)return;const W=MG.W,H=MG.H;
      const x0=Math.max(0,Math.floor(x-half)),y0=Math.max(0,Math.floor(y-half)),x1=Math.min(W,Math.ceil(x+half)),y1=Math.min(H,Math.ceil(y+half));if(x1<=x0||y1<=y0)return;
      const q=Math.min(Math.min(devicePixelRatio||1,2),CAP[id]*budget/Math.max(x1-x0,y1-y0)),w=Math.max(2,Math.round((x1-x0)*q)),h=Math.max(2,Math.round((y1-y0)*q));
      if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h)}
      gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(g.p);
      gl.uniform2f(g.u.uO,(x-x0)*q,(y1-y)*q);gl.uniform1f(g.u.uS,half*q);gl.uniform1f(g.u.uT,(performance.now()/1000)%3000);gl.uniform1f(g.u.uA,o.a||0);gl.uniform1f(g.u.uB,o.b||0);
      gl.drawArrays(gl.TRIANGLES,0,3);c.drawImage(cv,0,cv.height-h,w,h,x0,y0,x1-x0,y1-y0)}};
}catch(e){console.warn('live pictures off',e);P=null}
MG.shade=P;
})();
