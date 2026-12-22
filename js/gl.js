/* Magnitude: GPU layer.
   MG.planet – real 3D planets and a living Sun, drawn into the 2D scene. Switches itself off if WebGL2 is missing.
*/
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
  vec3 h=normalize(uL+vec3(0,0,1));float spec=pow(max(dot(n,h),0.),110.)*ocean*.5*(1.-cl);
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
  // Everything on the GPU is (re)built here, so the planets come back if the browser drops the context (phones do when backgrounded).
  let pr,blank,tex,ready,loading,bad,lost=false;
  function setup(){pr=prog(gl,PFS);quad(gl);gl.useProgram(pr.p);
    gl.uniform1i(pr.u.tDay,0);gl.uniform1i(pr.u.tNight,1);gl.uniform1i(pr.u.tCloud,2);
    blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
    tex={};ready={sun:true};loading={};bad={}}
  setup();
  pc.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
  pc.addEventListener('webglcontextrestored',()=>{try{setup();lost=false}catch(e){console.warn('planet renderer off',e)}});
  // a map is decoded off the main thread first, then handed to the GPU
  const load=name=>new Promise(res=>{const im=new Image();im.decoding='async';im.src='assets/tex/'+name+'.webp';
    im.decode().then(()=>{if(lost)return res();const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);
      tex[name]={t,w:im.width};res()},()=>res())});
  // a planet's maps are only fetched when something first wants to draw it
  const want=id=>{const d=DEF[id];if(!d||ready[id]||loading[id])return loading[id];const gen=tex;
    return loading[id]=Promise.all(d.maps.map(load)).then(()=>{if(gen!==tex)return;if(tex[d.maps[0]])ready[id]=true;else bad[id]=true})};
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
  P={def:DEF,
    can:id=>!!DEF[id]&&!bad[id],                                   // this planet can be drawn in 3D (maps not known to be missing)
    has:id=>{if(!DEF[id]||lost)return false;if(!ready[id])want(id);return!!ready[id]},   // ready right now (asking starts the download)
    // fetch the rest one planet at a time, so each upload is a small separate pause instead of one big one
    preload(){let p=Promise.resolve();for(const id of Object.keys(DEF))p=p.then(()=>want(id));return p},
    tick(){frameNo++},
    // draw planet `id` with centre (x,y) and radius r (css px) onto 2D context c
    draw(c,id,x,y,r){const d=DEF[id],pad=id==='sun'?2.2:1+(d.atm||0),R=r*pad,W=MG.W,H=MG.H,q=Math.min(devicePixelRatio||1,2);
      if(lost||x+R<0||y+R<0||x-R>W||y-R>H)return;
      if(R*2<140){const S=R*2<40?64:R*2<80?128:256;let k=small[id+S];if(!k||k.f!==frameNo){if(!k){const cv=document.createElement('canvas');cv.width=cv.height=S;k=small[id+S]={cv,f:-1}}
          render(id,S/2,S/2,S/2/pad,S,S);const x2=k.cv.getContext('2d');x2.clearRect(0,0,S,S);x2.drawImage(pc,0,pc.height-S,S,S,0,0,S,S);k.f=frameNo}
        c.drawImage(k.cv,x-R,y-R,R*2,R*2);return}
      const x0=Math.max(0,Math.floor(x-R)),y0=Math.max(0,Math.floor(y-R)),x1=Math.min(W,Math.ceil(x+R)),y1=Math.min(H,Math.ceil(y+R));if(x1<=x0||y1<=y0)return;
      const w=Math.round((x1-x0)*q),h=Math.round((y1-y0)*q);render(id,(x-x0)*q,(y1-y)*q,r*q,w,h);c.drawImage(pc,0,pc.height-h,w,h,x0,y0,x1-x0,y1-y0)}};
}catch(e){console.warn('planet renderer off',e);P=null}
MG.planet=P;

})();
