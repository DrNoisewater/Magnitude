/* Magnitude: GPU layer.
   MG.planet  – real 3D planets and a living Sun, drawn into the 2D scene
   MG.fx      – the cinematic finish: sky, bloom, warp blur, lens, grain, grade
   Both switch themselves off if WebGL2 is missing; the 2D picture still works. */
(function(){
const MG=window.MG;
const VS=`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const NOISE=`
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
`;
function prog(gl,fs){const mk=(t,s)=>{const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));return sh};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}}
function quad(gl){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}

// =====================================================================================
// Planets
// =====================================================================================
const PFS=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;
uniform vec2 uC;uniform float uR,uT,uSpin,uTilt,uMode,uLodD,uLodC,uLodN,uAtm,uCloudSpin;uniform vec3 uL,uAtmCol;
uniform sampler2D tDay,tNight,tCloud;
${NOISE}
vec3 rotY(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z);}
vec3 rotZ(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
vec2 eq(vec3 n){return vec2(atan(n.x,n.z)/6.2831853+.5,.5-asin(clamp(n.y,-1.,1.))/3.1415927);}
void main(){
 vec2 q=(gl_FragCoord.xy-uC)/uR;float d=length(q);
 if(uMode>3.5){ // ---- the Sun ----
  if(d>1.){float r=d-1.;float a=atan(q.y,q.x);
   float rays=fbm(vec3(cos(a)*3.,sin(a)*3.,uT*.05))*.9+fbm(vec3(a*6.,r*2.-uT*.08,1.))*.5;
   float co=(exp(-r*6.)*.85+exp(-r*2.2)*.3*rays)*(1.-smoothstep(.55,1.15,r));
   vec3 c=vec3(1.,.55,.18)*co+vec3(1.,.85,.6)*exp(-r*22.)*.7;o=vec4(c,clamp(co*1.2,0.,1.));return;}
  vec3 n=vec3(q,sqrt(1.-d*d));vec3 s=rotY(n,uT*.02);
  float g=fbm(s*28.+vec3(0,0,uT*.12));float g2=fbm(s*7.-vec3(uT*.03));float spot=smoothstep(.70,.78,fbm(s*3.2+11.));
  float b=.35+.9*(g-.35)+.3*g2;b*=1.-spot*.8;float limb=pow(n.z,.55);
  vec3 c=mix(vec3(.75,.22,.02),vec3(1.,.78,.38),clamp(b*limb*1.2,0.,1.))*(.35+.6*limb)*(.75+.5*b);
  c+=vec3(1.,.55,.2)*pow(1.-n.z,3.)*.18;o=vec4(c,1.);return;}
 if(d>1.){if(uAtm<=0.){o=vec4(0);return;}float r=(d-1.)/uAtm;if(r>1.){o=vec4(0);return;}
   vec2 dir=normalize(q);float lit=clamp(dot(vec3(dir,0.),uL)*.8+.35,0.,1.);float a=pow(1.-r,2.4)*lit*.85;o=vec4(uAtmCol*a,a);return;}
 vec3 n=vec3(q,sqrt(1.-d*d));
 vec3 m=rotY(rotZ(n,uTilt),uSpin);vec2 t=eq(m);
 vec3 day=textureLod(tDay,t,uLodD).rgb;day=pow(day,vec3(1.08));
 float ndl=dot(n,uL);float lit=smoothstep(-.06,.28,ndl);
 vec3 c;
 if(uMode<.5){ // Earth
  vec3 mc=rotY(rotZ(n,uTilt),uSpin+uCloudSpin);float cl=textureLod(tCloud,eq(mc),uLodC).r;
  float ocean=smoothstep(.04,.0,day.r-day.b*.55)*smoothstep(.35,.0,day.g);
  vec3 h=normalize(uL+vec3(0,0,1));float spec=pow(max(dot(n,h),0.),60.)*ocean*.9*(1.-cl);
  vec3 lights=textureLod(tNight,t,uLodN).r*vec3(1.,.72,.38)*1.6;
  c=day*lit*1.05+spec*vec3(1.,.93,.8)*lit;cl=pow(cl,1.35)*.8;c=mix(c,vec3(1.)*(lit*.98+.02),cl);
  c+=lights*(1.-smoothstep(-.18,.06,ndl))*(1.-cl*.8);
  float fr=pow(1.-n.z,2.6);c=mix(c,uAtmCol*(.2+lit),fr*.55);c+=uAtmCol*fr*lit*.35;
 }else if(uMode<1.5){ // Moon: flat-ish dusty light
  float mu=max(ndl,0.);c=day*(mu/(mu+n.z*.55+.001))*1.55*lit+day*.015;
 }else if(uMode<2.5){ // Mars
  c=day*lit*1.08*(.8+.2*n.z);c+=uAtmCol*pow(1.-n.z,3.)*lit*.5;
 }else{ // Jupiter
  c=day*lit*(.55+.45*pow(n.z,.35))*1.12;c+=vec3(.9,.8,.65)*pow(1.-n.z,3.)*lit*.15;
 }
 float edge=smoothstep(1.,.985,d);o=vec4(c*edge,edge);}`;

const DEF={earth:{mode:0,maps:['earth_day','earth_night','earth_clouds'],tilt:.41,period:90,atm:.035,atmCol:[.35,.6,1]},
  moon:{mode:1,maps:['moon_map'],tilt:.03,period:400,atm:0},mars:{mode:2,maps:['mars_map'],tilt:.44,period:95,atm:.02,atmCol:[1,.6,.45]},
  jupiter:{mode:3,maps:['jupiter_map'],tilt:.05,period:45,atm:.012,atmCol:[1,.9,.75]},sun:{mode:4,maps:[],tilt:0,period:1,atm:0}};

let P=null;
try{
  const pc=document.createElement('canvas');pc.width=pc.height=512;
  const gl=pc.getContext('webgl2',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)throw 0;
  const pr=prog(gl,PFS);quad(gl);gl.useProgram(pr.p);
  gl.uniform1i(pr.u.tDay,0);gl.uniform1i(pr.u.tNight,1);gl.uniform1i(pr.u.tCloud,2);
  const tex={},blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
  const load=name=>new Promise(res=>{const im=new Image();im.onload=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);
    tex[name]={t,w:im.width};res()};im.onerror=()=>res();im.src='assets/tex/'+name+'.webp'});
  const ready={sun:true};for(const[id,d]of Object.entries(DEF))if(d.maps.length)Promise.all(d.maps.map(load)).then(()=>{if(tex[d.maps[0]])ready[id]=true});
  const small={};let frameNo=0;
  function render(id,cx,cy,r,w,h){const d=DEF[id];if(pc.width<w||pc.height<h){pc.width=Math.max(pc.width,w);pc.height=Math.max(pc.height,h)}
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    const t=performance.now()/1000,lod=m=>{const x=tex[m];return x?Math.max(0,Math.log2(x.w/(6.2832*r))+.3):0};
    d.maps.forEach((m,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[m]?tex[m].t:blank)});
    if(d.maps.length<3){gl.activeTexture(gl.TEXTURE1);if(d.maps.length<2)gl.bindTexture(gl.TEXTURE_2D,blank);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,blank)}
    const L=MG.lightDir||[.35,.28,.89];
    gl.uniform2f(pr.u.uC,cx,cy);gl.uniform1f(pr.u.uR,r);gl.uniform1f(pr.u.uT,t);gl.uniform1f(pr.u.uSpin,(d.spin0||2.4)+t*6.2832/d.period);gl.uniform1f(pr.u.uCloudSpin,t*.004);
    gl.uniform1f(pr.u.uTilt,d.tilt);gl.uniform1f(pr.u.uMode,d.mode);gl.uniform1f(pr.u.uAtm,d.atm);gl.uniform3fv(pr.u.uAtmCol,d.atmCol||[0,0,0]);gl.uniform3fv(pr.u.uL,L);
    gl.uniform1f(pr.u.uLodD,lod(d.maps[0]));gl.uniform1f(pr.u.uLodN,lod(d.maps[1]));gl.uniform1f(pr.u.uLodC,lod(d.maps[2]));
    gl.drawArrays(gl.TRIANGLES,0,3)}
  P={has:id=>!!DEF[id]&&!!ready[id],
    tick(){frameNo++},
    // draw planet `id` with centre (x,y) and radius r (css px) onto 2D context c
    draw(c,id,x,y,r){const d=DEF[id],pad=id==='sun'?2.2:1+(d.atm||0),R=r*pad,W=MG.W,H=MG.H,q=Math.min(devicePixelRatio||1,2);
      if(R*2<140){const S=R*2<40?64:R*2<80?128:256;let k=small[id+S];if(!k||k.f!==frameNo){if(!k){const cv=document.createElement('canvas');cv.width=cv.height=S;k=small[id+S]={cv,f:-1}}
          render(id,S/2,S/2,S/2/pad,S,S);const x2=k.cv.getContext('2d');x2.clearRect(0,0,S,S);x2.drawImage(pc,0,pc.height-S,S,S,0,0,S,S);k.f=frameNo}
        c.drawImage(k.cv,x-R,y-R,R*2,R*2);return}
      const x0=Math.max(0,Math.floor(x-R)),y0=Math.max(0,Math.floor(y-R)),x1=Math.min(W,Math.ceil(x+R)),y1=Math.min(H,Math.ceil(y+R));if(x1<=x0||y1<=y0)return;
      const w=Math.round((x1-x0)*q),h=Math.round((y1-y0)*q);render(id,(x-x0)*q,(y1-y)*q,r*q,w,h);c.drawImage(pc,0,pc.height-h,w,h,x0,y0,x1-x0,y1-y0)}};
}catch(e){console.warn('planet renderer off',e);P=null}
MG.planet=P;

// =====================================================================================
// Cinematic finish
// =====================================================================================
const SKY=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform vec2 uRes;uniform float uZ,uT;
${NOISE}
float stars(vec2 p,float dens,float sz){vec2 i=floor(p),f=fract(p);float h=h2(i);if(h>dens)return 0.;vec2 c=vec2(h2(i+3.1),h2(i+7.7))*.8+.1;
 float d=length(f-c);float b=pow(h2(i+1.3),6.)*1.8+.15;return b*exp(-d*d/(sz*sz));}
void main(){vec2 p=(gl_FragCoord.xy-uRes*.5)/uRes.y;float ang=uZ*.06;p=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*p;
 float inGal=smoothstep(5.3,7.,uZ)*(1.-smoothstep(19.6,20.9,uZ));float deep=smoothstep(21.,23.,uZ);
 // the Milky Way band, seen from inside
 float band=p.y*.85+p.x*.42+.05;float bw=exp(-band*band*9.);
 vec3 q=vec3(p*2.2,uZ*.01);float cl=fbm(q*1.6)*.9+fbm(q*4.)*.35;float dust=smoothstep(.45,.8,fbm(q*3.+vec3(5.)))*exp(-band*band*40.);
 vec3 mw=(vec3(.45,.55,.9)*cl*cl+vec3(.95,.75,.5)*exp(-(p.x+.3)*(p.x+.3)*2.)*cl*cl*.8)*bw*(1.-dust*.9)*.2;
 vec2 sp=gl_FragCoord.xy/uRes.y;float px=1./uRes.y;
 float s=stars(sp*240.,.18+bw*.3,.06)+stars(sp*90.+3.,.12,.05)*1.3+stars(sp*600.+7.,.35+bw*.5,.09)*.5;
 vec3 sc=mix(vec3(.75,.85,1.),vec3(1.,.85,.7),h2(floor(sp*240.)));float tw=.8+.2*sin(uT*2.+h2(floor(sp*240.))*40.);
 vec3 col=(mw+sc*s*tw*.9)*inGal;
 // beyond our galaxy: faint far-away galaxies
 float g=stars(sp*70.+11.,.10,.09)*1.2;col+=vec3(1.,.85,.75)*g*deep*.5+vec3(.05,.05,.1)*fbm(vec3(p*3.,1.))*deep*.3;
 o=vec4(col,1.);}`;
const COMP=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D tS,tK;uniform float uSky;
void main(){vec4 s=texture(tS,uv);vec3 k=texture(tK,uv).rgb*uSky;o=vec4(k*(1.-s.a)+s.rgb,1.);}`;
const BRIGHT=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 uPx;uniform float uTh;
void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 d=vec2(i%2==0?-.5:.5,i<2?-.5:.5)*uPx;c+=texture(t,uv+d).rgb;}c*=.25;
 float l=max(c.r,max(c.g,c.b));float k=clamp((l-uTh)/(1.-uTh+.0001),0.,1.);o=vec4(c*k*k,1.);}`;
const BLUR=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 uDir;
void main(){vec3 c=texture(t,uv).rgb*.227;c+=(texture(t,uv+uDir*1.385).rgb+texture(t,uv-uDir*1.385).rgb)*.316;c+=(texture(t,uv+uDir*3.231).rgb+texture(t,uv-uDir*3.231).rgb)*.07;o=vec4(c,1.);}`;
const FINAL=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D tC,tB1,tB2,tB3;uniform vec2 uRes,uCtr;uniform float uT,uWarp,uBloom,uCA;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 shoulder(vec3 c){return mix(c,.8+(1.-exp(-(c-.8)*5.))*.2,step(.8,c));}
void main(){vec2 c=uCtr;vec2 d=uv-c;float r=length(d*vec2(uRes.x/uRes.y,1.));
 vec3 col;
 if(abs(uWarp)>.002){col=vec3(0);float w=0.;for(int i=0;i<12;i++){float k=float(i)/11.;float s=1.-uWarp*k*.16;float wt=1.-k*.6;col+=texture(tC,c+d*s).rgb*wt;w+=wt;}col/=w;}
 else{vec2 ca=d*uCA*r;col=vec3(texture(tC,uv-ca).r,texture(tC,uv).g,texture(tC,uv+ca).b);}
 vec3 b=texture(tB1,uv).rgb*.5+texture(tB2,uv).rgb*.8+texture(tB3,uv).rgb*1.1;col+=b*uBloom;
 col=shoulder(col);
 float l=dot(col,vec3(.299,.587,.114));col=mix(col,col*col*(3.-2.*col),.12);col+=vec3(-.004,.004,.014)*(1.-l)*(1.-l);
 col*=1.-smoothstep(.55,1.35,r)*.55;
 col+=(h(uv*uRes+fract(uT*7.)*91.)-.5)*.035;
 o=vec4(col,1.);}`;

let F=null;
try{
  const fx=document.getElementById('fx');const gl=fx.getContext('webgl2',{alpha:false,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:false});if(!gl)throw 0;
  quad(gl);const P1=prog(gl,SKY),P2=prog(gl,COMP),P3=prog(gl,BRIGHT),P4=prog(gl,BLUR),P5=prog(gl,FINAL);
  const mkTex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
  const half=gl.getExtension('EXT_color_buffer_half_float')||gl.getExtension('EXT_color_buffer_float');
  const mkFB=(w,h)=>{const t=mkTex();if(half)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
  const scene=mkTex();let fb=null,W=0,H=0;
  function size(w,h){if(w===W&&h===H)return;W=w;H=h;fb={sky:mkFB(Math.ceil(w/2),Math.ceil(h/2)),comp:mkFB(w,h)};
    const lv=[2,4,8,16].map(s=>[mkFB(Math.max(1,w/s|0),Math.max(1,h/s|0)),mkFB(Math.max(1,w/s|0),Math.max(1,h/s|0))]);fb.lv=lv}
  const draw=(P,target,w,h)=>{gl.useProgram(P.p);gl.bindFramebuffer(gl.FRAMEBUFFER,target?target.f:null);gl.viewport(0,0,w,h);gl.drawArrays(gl.TRIANGLES,0,3)};
  const bind=(unit,t,P,name)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(P.u[name],unit)};
  F={render(src,z,vz,t,opts){const w=src.width,h=src.height;if(fx.width!==w||fx.height!==h){fx.width=w;fx.height=h}size(w,h);
      gl.bindTexture(gl.TEXTURE_2D,scene);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
      // sky
      gl.useProgram(P1.p);gl.uniform2f(P1.u.uRes,fb.sky.w,fb.sky.h);gl.uniform1f(P1.u.uZ,z);gl.uniform1f(P1.u.uT,t);draw(P1,fb.sky,fb.sky.w,fb.sky.h);
      // scene over sky
      gl.useProgram(P2.p);bind(0,scene,P2,'tS');bind(1,fb.sky.t,P2,'tK');gl.uniform1f(P2.u.uSky,opts.sky);draw(P2,fb.comp,w,h);
      // bloom chain
      let src2=fb.comp;fb.lv.forEach((L,i)=>{const[a,b]=L;gl.useProgram(P3.p);bind(0,src2.t,P3,'t');gl.uniform2f(P3.u.uPx,1/src2.w,1/src2.h);gl.uniform1f(P3.u.uTh,i?0:.62);draw(P3,a,a.w,a.h);
        gl.useProgram(P4.p);bind(0,a.t,P4,'t');gl.uniform2f(P4.u.uDir,1/a.w,0);draw(P4,b,b.w,b.h);bind(0,b.t,P4,'t');gl.uniform2f(P4.u.uDir,0,1/a.h);draw(P4,a,a.w,a.h);src2=a});
      gl.useProgram(P5.p);bind(0,fb.comp.t,P5,'tC');bind(1,fb.lv[1][0].t,P5,'tB1');bind(2,fb.lv[2][0].t,P5,'tB2');bind(3,fb.lv[3][0].t,P5,'tB3');
      gl.uniform2f(P5.u.uRes,w,h);gl.uniform2f(P5.u.uCtr,opts.cx,1-opts.cy);gl.uniform1f(P5.u.uT,t);gl.uniform1f(P5.u.uWarp,Math.max(-1.2,Math.min(1.2,vz*.09)));gl.uniform1f(P5.u.uBloom,opts.bloom);gl.uniform1f(P5.u.uCA,.0016);
      draw(P5,null,w,h)}};
}catch(e){console.warn('cinematic layer off',e);F=null}
MG.fx=F;
})();
