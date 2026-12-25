/* 말랑한 3D 몬스터와 여행지 배경.
   화면 전체에 깔린 캔버스 하나에 배경과 몬스터를 함께 그린다.
   HTML의 <div class="m3" data-i data-st data-wear> 자리에 몬스터가 서고,
   그 칸의 클래스(open, happy, chomp, jump, no, petted)를 보고 움직인다. */
const M3D=(()=>{
if(!window.THREE)return{ok:false};
const T=THREE,PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const canvas=document.getElementById('gl');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return{ok:false}}
renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1.05;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 조명 ---------- */
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,200);
const envTex=(()=>{
  const s=new T.Scene(),box=(x,y,z,w,h,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  s.add(new T.Mesh(new T.SphereGeometry(30,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.42,.38,.4),vec3(.78,.9,1.05),smoothstep(-.5,.6,h)),1.);}'})));
  box(-8,10,9,8,6,'#ffffff',7);box(10,5,7,3,9,'#fff1dd',4);box(0,14,-6,12,5,'#dff0ff',3);box(-12,1,-4,3,8,'#cfe6ff',2.5);
  const g=new T.PMREMGenerator(renderer),t=g.fromScene(s,.03).texture;g.dispose();return t;
})();
scene.environment=envTex;scene.environmentIntensity=.62;
const hemi=new T.HemisphereLight('#ffffff','#b9a98f',.7),sun=new T.DirectionalLight('#fff3e0',2.1);
sun.position.set(-5,11,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=5;
Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:1,far:40});
scene.add(hemi,sun,sun.target);

/* ---------- 재질 ---------- */
const mats=new Map(),memo=(k,f)=>{if(!mats.has(k))mats.set(k,f());return mats.get(k)};
// 젤리: 겉은 반들반들, 가장자리는 빛이 스며든 것처럼 밝게
function jellify(m,rim){m.onBeforeCompile=s=>{s.uniforms.uRim={value:new T.Color(rim)};
  s.fragmentShader='uniform vec3 uRim;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.4);
  totalEmissiveRadiance+=uRim*fr*.42+diffuseColor.rgb*.05;`)};m.customProgramCacheKey=()=>'jelly';return m}
const light=(c,k)=>{const o=new T.Color(c),h={};o.getHSL(h);o.setHSL(h.h,Math.min(1,h.s*1.02),clamp(h.l+k,0,1));return'#'+o.getHexString()};
const jelly=c=>memo('j'+c,()=>jellify(new T.MeshPhysicalMaterial({color:c,roughness:.36,clearcoat:.7,clearcoatRoughness:.22}),light(c,.2)));
const skin=c=>memo('s'+c,()=>jellify(new T.MeshPhysicalMaterial({color:'#fff',vertexColors:true,roughness:.36,clearcoat:.7,clearcoatRoughness:.22}),light(c,.2)));
const gloss=(c,r=.3)=>memo('g'+c+r,()=>new T.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.8,clearcoatRoughness:.15}));
const matte=(c,r=.8)=>memo('m'+c+r,()=>new T.MeshStandardMaterial({color:c,roughness:r}));
const metal=c=>memo('t'+c,()=>new T.MeshStandardMaterial({color:c,roughness:.25,metalness:.75,emissive:c,emissiveIntensity:.18}));
const flat=c=>memo('f'+c,()=>new T.MeshBasicMaterial({color:c}));
const glow=(c,k=1.2)=>memo('w'+c+k,()=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k,roughness:.5}));
const glass=(c,o=.35)=>memo('a'+c+o,()=>new T.MeshPhysicalMaterial({color:c,transparent:true,opacity:o,roughness:.08,clearcoat:1,depthWrite:false}));

/* ---------- 모양 도우미 ---------- */
const geos=new Map(),geo=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
const SPH=()=>geo('sph',()=>new T.SphereGeometry(1,32,24)),SPL=()=>geo('spl',()=>new T.SphereGeometry(1,16,12));
function mesh(g,m,p,par,sh=true){const o=new T.Mesh(g,m);if(p)o.position.copy(p);o.castShadow=sh;o.receiveShadow=sh;if(par)par.add(o);return o}
const ball=(par,m,x,y,z,sx,sy=sx,sz=sx,lo)=>{const o=mesh(lo?SPL():SPH(),m,V(x,y,z),par);o.scale.set(sx,sy,sz);return o};
// 끝이 둥근 뿔: 밑면이 원점, 위로 뻗음
const HORN=()=>geo('horn',()=>{const p=[];for(let i=0;i<=16;i++){const t=i/16;p.push(new T.Vector2(Math.max(.0001,.5*Math.pow(1-t,.8)*(1-t*.12)),t))}p[15].x=.085;p[14].x=.125;return new T.LatheGeometry(p,24)});
const horn=(par,m,p,dir,w,h)=>{const o=mesh(HORN(),m,p,par);o.scale.set(w,h,w);o.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().normalize());return o};
const tube=(par,m,pts,r,seg=24)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg,r,10),m,null,par);
const shape2=(pts)=>{const s=new T.Shape();pts(s);return s};
const extr=(k,pts,d=.08)=>geo(k,()=>{const g=new T.ExtrudeGeometry(shape2(pts),{depth:d,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:4,curveSegments:16});g.translate(0,0,-d/2);return g});
const STAR=()=>extr('star',s=>{for(let i=0;i<10;i++){const a=PI/2+i*PI/5,r=i%2?.48:1;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath()},.22);
const HEART=()=>extr('heart',s=>{s.moveTo(0,-.8);s.bezierCurveTo(-1.5,.2,-.8,1.1,0,.45);s.bezierCurveTo(.8,1.1,1.5,.2,0,-.8)},.2);
const LEAF=()=>extr('leaf',s=>{s.moveTo(0,0);s.quadraticCurveTo(.55,.45,0,1.2);s.quadraticCurveTo(-.55,.45,0,0)},.04);
const WING=()=>extr('wing',s=>{s.moveTo(0,0);s.bezierCurveTo(.2,1,.9,1.25,1.3,.95);s.bezierCurveTo(1.45,.6,1.2,.3,.95,.12);s.bezierCurveTo(1.15,-.2,.9,-.55,.55,-.5);s.bezierCurveTo(.2,-.45,.05,-.2,0,0)},.05);
const FIN=()=>extr('fin',s=>{s.moveTo(-.5,0);s.quadraticCurveTo(-.45,.8,.35,1);s.quadraticCurveTo(.1,.5,.5,0);s.closePath()},.06);
const TOR=(r=.3)=>geo('tor'+r,()=>new T.TorusGeometry(1,r,12,32));
const ARC=()=>geo('arc',()=>new T.TorusGeometry(1,.16,10,24,PI));

/* ---------- 몸 ---------- */
const BODY={
  round:[1,1,()=>1],pear:[1.02,1.04,t=>1.13-.32*t*t],tall:[.88,1.2,()=>1],wide:[1.17,.9,()=>1],
  cube:[1,1.02,()=>1,.62],drop:[1.05,1.12,t=>1.08-.62*Math.pow(t,2.6)]
};
function bodyPoint(kind,d,out){
  const [w,h,pf,sq]=BODY[kind];let x=d.x,y=d.y,z=d.z;
  if(sq){const m=Math.max(Math.abs(x),Math.abs(y),Math.abs(z)),k=lerp(1,.84/m,1-sq);x*=k;y*=k;z*=k}
  const f=pf((y+1)/2)*w;x*=f;z*=f*.94;
  if(y<-.72)y=-.72-(-.72-y)*.35;
  return out.set(x,(y*h+.83*h)*.98+.1,z);
}
const dir=(az,el)=>V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
function surf(kind,az,el){
  const p=bodyPoint(kind,dir(az,el),V()),e=.02,a=bodyPoint(kind,dir(az+e,el),V()).sub(p),b=bodyPoint(kind,dir(az,el+e),V()).sub(p);
  let n=a.cross(b);if(n.lengthSq()<1e-12)n=V(0,1,0);n.normalize();if(n.dot(p.clone().sub(V(0,.9,0)))<0)n.negate();
  return{p,n};
}
function bodyGeo(m,st){
  return geo('body'+[m.body,m.c,m.b,m.pat||'',st].join(),()=>{
    const g=new T.SphereGeometry(1,96,72),P=g.attributes.position,col=new Float32Array(P.count*3),v=V(),o=V();
    const c=new T.Color(m.c),dk=new T.Color(light(m.c,-.08)),li=new T.Color(light(m.c,.07)),be=new T.Color(m.b),pt=new T.Color(m.pc||light(m.c,-.15)),q=new T.Color();
    const spots=[];let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<14;i++)spots.push([dir(PI*(.45+1.1*rnd())*(i%2?1:-1),rnd()*1.7-.35),.13+rnd()*.13]);
    for(let i=0;i<P.count;i++){
      v.fromBufferAttribute(P,i).normalize();bodyPoint(m.body,v,o);P.setXYZ(i,o.x,o.y,o.z);
      q.copy(dk).lerp(c,smooth(-1,-.1,v.y)).lerp(li,smooth(.1,1,v.y)*.8);
      if(m.pat==='spots'||(st===2&&!m.pat))for(const[s,r]of spots){const d=v.distanceTo(s);q.lerp(pt,1-smooth(r*.86,r,d))}
      if(m.pat==='stripes'){const s=Math.sin(v.y*11+Math.cos(v.x*3)*.6);q.lerp(pt,smooth(.45,.6,s)*(v.z<.55?1:0)*(1-smooth(.4,.55,v.z)))}
      const d=Math.hypot(v.x/.62,(v.y+.5)/.5);if(v.z>0)q.lerp(be,1-smooth(.86,1,d));
      if(m.pat==='mask'&&v.z>0){const e=Math.min(Math.hypot((v.x-.3)/.42,(v.y-.22)/.42),Math.hypot((v.x+.3)/.42,(v.y-.22)/.42));q.lerp(be,1-smooth(.88,1,e))}
      q.toArray(col,i*3);
    }
    g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();
    // 이음매 법선 맞추기
    const N=g.attributes.normal;for(let r=0;r<=72;r++){const a=r*97,b=a+96;v.fromBufferAttribute(N,a).add(o.fromBufferAttribute(N,b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}
    return g;
  });
}

/* ---------- 몬스터 부품 ---------- 
   g: 붙일 곳, m: 몬스터 정보, k: 진화 단계에 따른 크기, st: 단계, S(az,el): 몸 표면 */
const YEL='#ffc928',INK='#2b2440';
const FEAT={
  horn(g,m,k,st,S){const t=S(0,PI/2);horn(g,gloss(m.a||YEL),t.p.clone().add(V(0,-.06,0)),V(0,1,.12),.34*k,.62*k);if(st===2)[-1,1].forEach(s=>{const q=S(s*.9,.95);horn(g,gloss(m.a||YEL),q.p.addScaledVector(q.n,-.05),q.n,.24,.42)})},
  bullhorns(g,m,k,st,S){[-1,1].forEach(s=>{const q=S(s*PI/2,.75);const b=q.p;tube(g,gloss(m.a||YEL),[b.clone().addScaledVector(q.n,-.1),b.clone().add(V(s*.28*k,.12*k,0)),b.clone().add(V(s*.42*k,.42*k,.04))],.1*k);ball(g,gloss(m.a||YEL),b.x+s*.42*k,b.y+.42*k,.04,.1*k)})},
  ears(g,m,k,st,S){[-1,1].forEach(s=>{const q=S(s*.75,.95),d=V(s*.35,1,0);const e=horn(g,jelly(m.c),q.p.clone().addScaledVector(d,-.1),d,.52*k,.72*k);e.scale.z*=.5;const i=horn(g,jelly(m.b),q.p.clone().addScaledVector(d,-.06).add(V(0,0,.09*k)),d,.32*k,.52*k);i.scale.z*=.35})},
  roundears(g,m,k,st,S){[-1,1].forEach(s=>{const q=S(s*.85,.9);const p=q.p.addScaledVector(q.n,.08*k);ball(g,jelly(m.c),p.x,p.y,p.z-.05,.27*k,.27*k,.15*k);ball(g,jelly(m.b),p.x,p.y,p.z+.05*k,.17*k,.17*k,.09*k)})},
  longears(g,m,k,st,S){[-1,1].forEach(s=>{const q=S(s*.7,1),p=q.p;const e=new T.Group();e.position.copy(p);e.rotation.z=-s*.32;g.add(e);ball(e,jelly(m.c),0,.38*k,0,.2*k,.52*k,.12*k);ball(e,jelly(m.b),0,.38*k,.06*k,.12*k,.4*k,.08*k);e.userData.sway=s})},
  spikes(g,m,k,st,S){const n=st+4;for(let i=0;i<n;i++){const a=lerp(.75,2.9,i/(n-1)),q=S(a>PI/2?PI:0,a>PI/2?PI-a:a);const w=1-Math.abs(i/(n-1)-.35)*.6;horn(g,gloss(m.a||YEL),q.p.addScaledVector(q.n,-.06),q.n,.32*k*w,.5*k*w)}},
  antenna(g,m,k,st,S){[-1,1].forEach(s=>{const q=S(s*.5,1.15),b=q.p;const e=b.clone().add(V(s*.32*k,.62*k,.05));tube(g,jelly(m.c),[b.clone().add(V(0,-.05,0)),b.clone().add(V(s*.08*k,.35*k,0)),e],.045*k+.015);ball(g,st===2?glow(m.a||YEL,.7):gloss(m.a||YEL),e.x,e.y,e.z,.14*k)})},
  leaf(g,m,k,st,S){const b=S(0,PI/2).p;tube(g,gloss('#3f9e3a'),[b.clone().add(V(0,-.05,0)),b.clone().add(V(.02,.14*k,0)),b.clone().add(V(0,.3*k,0))],.05);[-1,1].forEach(s=>{const l=mesh(LEAF(),gloss('#62cf4a'),b.clone().add(V(0,.26*k,0)),g);l.scale.setScalar(.5*k);l.rotation.set(-.35,0,-s*1.05);l.scale.x*=1.3});if(st>0){const f=b.clone().add(V(0,.36*k,.02));for(let i=0;i<5;i++){const a=i/5*PI*2;ball(g,gloss('#fff'),f.x+Math.cos(a)*.12*k,f.y+.05+Math.sin(a)*.12*k,f.z,.09*k,.09*k,.05,1)}ball(g,gloss(YEL),f.x,f.y+.05,f.z+.04,.08*k,.08*k,.05,1)}},
  crown(g,m,k,st,S){const b=S(0,PI/2).p.add(V(0,-.12,0)),c=new T.Group();c.position.copy(b);c.scale.setScalar(.95*k);c.rotation.x=.08;g.add(c);const gold=metal('#ffc83a');mesh(geo('crb',()=>new T.CylinderGeometry(.42,.38,.2,28,1,true)),memo('crg',()=>{const x=gold.clone();x.side=T.DoubleSide;return x}),V(0,.12,0),c);const ri=mesh(TOR(.1),gold,V(0,.03,0),c);ri.scale.setScalar(.385);ri.rotation.x=PI/2;for(let i=0;i<7;i++){const a=i/7*PI*2;horn(c,gold,V(Math.sin(a)*.4,.18,Math.cos(a)*.4),V(Math.sin(a)*.25,1,Math.cos(a)*.25),.2,.28);ball(c,gloss(['#ff5a7a','#4ea8ff','#5cd68a'][i%3],.1),Math.sin(a)*.44,.49,Math.cos(a)*.44,.055,.055,.055,1)}},
  fin(g,m,k,st,S){const q=S(PI,1.1);const f=mesh(FIN(),jelly(m.a||light(m.c,-.1)),q.p.add(V(0,-.12,.1)),g);f.rotation.y=PI/2;f.scale.setScalar(.75*k);[-1,1].forEach(s=>{const w=S(s*1.55,.25);const e=mesh(FIN(),jelly(m.a||light(m.c,-.1)),w.p.addScaledVector(w.n,-.06),g);e.scale.set(.4*k*s,.45*k,.7);e.rotation.z=-s*1.1})},
  fishtail(g,m,k,st,S){const b=S(PI,-.35).p;[-1,1].forEach(s=>{const l=mesh(LEAF(),jelly(m.a||light(m.c,-.1)),b.clone().add(V(0,.02,-.12)),g);l.scale.set(.75*k,.62*k,1);l.rotation.set(-.5,0,-s*.95)})},
  tail(g,m,k,st,S){const b=S(PI*.86,-.5).p,e=b.clone().add(V(.55*k,.5*k,-.22));tube(g,jelly(m.c),[b.clone().add(V(-.05,0,.1)),b.clone().add(V(.35*k,.02,-.2)),e],.1*k);ball(g,jelly(m.a||m.b),e.x,e.y+.05,e.z,.17*k)},
  mushcap(g,m,k,st,S){const y=S(0,.75).p.y,c=new T.Group();c.position.set(0,y-.02,0);g.add(c);mesh(geo('cap',()=>{const p=[];for(let i=0;i<=20;i++){const a=i/20*PI/2;p.push(new T.Vector2(Math.max(.001,Math.cos(PI/2-a)),Math.sin(PI/2-a)*.78))}p.push(new T.Vector2(.98,-.1),new T.Vector2(.8,-.13),new T.Vector2(.001,-.06));return new T.LatheGeometry(p.reverse(),40)}),jelly(m.a),null,c).scale.setScalar(lerp(1.02,1.22,(k-.7)/.6));const r=lerp(1.02,1.22,(k-.7)/.6);[[0,.9],[.75,.55],[-.8,.6],[1.6,.4],[-1.7,.5],[2.6,.7],[0,.28]].forEach(([a,e],i)=>{const d=dir(a,e);const o=ball(c,gloss('#fff6e8'),d.x*r,d.y*r*.78,d.z*r,.15+.05*(i%2),.15+.05*(i%2),.06);o.lookAt(o.getWorldPosition(V()).add(d));o.quaternion.setFromUnitVectors(V(0,0,1),d)})},
  petals(g,m,k,st,S){const n=st===2?12:9,c=new T.Group(),q=S(0,.12);c.position.set(0,q.p.y+.06,.12);g.add(c);for(let L=0;L<(st===2?2:1);L++)for(let i=0;i<n;i++){const a=(i+L*.5)/n*PI*2,r=1.05+L*.12;const o=ball(c,jelly(L?light(m.a,-.07):m.a),Math.cos(a)*r,Math.sin(a)*r,-.08-L*.12,.34*lerp(.85,1.1,k-.6),.22,.09);o.rotation.z=a}},
  acorn(g,m,k,st,S){const y=S(0,.72).p.y,c=new T.Group();c.position.set(0,y,0);g.add(c);const o=ball(c,matte(m.a,.7),0,0,0,.92,.52,.86);for(let r=0;r<4;r++){const e=.12+r*.36,n=16-r*4;for(let i=0;i<n;i++){const d=dir((i+r%2*.5)/n*PI*2,e);ball(c,matte(light(m.a,.06),.7),d.x*.9,d.y*.5,d.z*.84,.15,.07,.15,1)}}tube(c,matte('#6d4526'),[V(0,.45,0),V(.03,.62,0),V(.12,.74*k+.1,0)],.07);if(st>0){const l=mesh(LEAF(),gloss('#e0862c'),V(.05,.55,0),c);l.scale.setScalar(.5*k);l.rotation.z=-1.1}},
  tentacles(g,m,k,st,S){const n=8;for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2,s=Math.sin(a),c=Math.cos(a),q=[V(s*.6,.32,c*.6),V(s*.95,.13,c*.95),V(s*(1.12+.12*k),.1,c*(1.1+.1*k)),V(s*(1.25+.12*k),.3*k,c*(1.18+.08*k))];tube(g,jelly(i%2?m.c:light(m.c,-.04)),q,.14);ball(g,jelly(m.c),q[3].x,q[3].y,q[3].z,.14)}},
  puffer(g,m,k,st,S){for(let r=0;r<4;r++){const el=-.35+r*.42,n=[11,12,10,6][r];for(let i=0;i<n;i++){const a=(i+r%2*.5)/n*PI*2;if(Math.abs(((a+PI)%(2*PI))-PI)<.85&&el<.75)continue;const q=S(a,el);horn(g,gloss(m.a),q.p.addScaledVector(q.n,-.04),q.n,.13*k+.04,.24*k+.06)}}},
  shell(g,m,k,st,S){const c=new T.Group();c.position.copy(S(PI,.15).p).add(V(0,.05,.28));g.add(c);const n=5+st;for(let i=0;i<n;i++){const a=lerp(-1.15,1.15,i/(n-1));const o=ball(c,gloss(i%2?m.a:light(m.a,.1)),Math.sin(a)*.62*k,Math.cos(a)*.62*k,-.12,.2*k,.72*k,.3);o.rotation.z=-a}},
  cactusarms(g,m,k,st,S){[-1,1].forEach(s=>{const b=S(s*1.5,s>0?.35:.1).p;tube(g,jelly(m.c),[b.clone().add(V(-s*.1,0,0)),b.clone().add(V(s*.3,0,0)),b.clone().add(V(s*.42,.18,0)),b.clone().add(V(s*.42,.5*k,0))],.15);ball(g,jelly(m.c),b.x+s*.42,b.y+.5*k,b.z,.155)});for(let i=0;i<30;i++){const a=i*2.4,e=-.4+(i/30)*1.6;if(Math.abs(((a+PI)%(2*PI))-PI)<.7&&e<.9)continue;const q=S(a,e);horn(g,flat('#fffbe0'),q.p,q.n,.035,.12)}const t=S(0,PI/2).p;for(let i=0;i<6;i++){const a=i/6*PI*2;const o=ball(g,gloss(m.a),t.x+Math.cos(a)*.17*k,t.y+.06,Math.sin(a)*.17*k,.14*k,.08*k,.14*k,1)}ball(g,gloss(YEL),0,t.y+.12,0,.1*k,.08*k,.1*k,1)},
  flame(g,m,k,st,S){const b=S(0,PI/2).p,f=new T.Group();f.position.copy(b).add(V(0,-.08,0));g.add(f);[[0,1,.62],[-.28,.68,.45],[.28,.72,.45]].forEach(([x,h,w])=>horn(f,glow('#ff7a1a',.55),V(x*k,0,-.05),V(x*.5,1,0),w*k,h*k));[[0,.62,.36],[-.2,.4,.26],[.2,.42,.26]].forEach(([x,h,w])=>horn(f,glow('#ffd23f',.8),V(x*k,.02,.14*k),V(x*.5,1,.05),w*k,h*k));f.userData.flick=1},
  fluff(g,m,k,st,S){const q=S(0,-.42),n=16;for(let i=0;i<n;i++){const a=i/n*PI*2,p=S(a,-.62).p;ball(g,matte(m.a||'#ffffff',.95),p.x*1.03,p.y,p.z*1.03,.21*lerp(.8,1.1,k-.6),.2,.21,1)}},
  crystals(g,m,k,st,S){[[0,1.5,.55],[.55,1.1,.4],[-.55,1.1,.4],[PI,1.05,.5]].forEach(([a,e,h])=>{const q=S(a,e);const o=mesh(geo('cry',()=>new T.ConeGeometry(.5,1,6)),glass(m.a,.75),q.p.clone().addScaledVector(q.n,h*k*.38),g);o.scale.set(.34*k,h*k*1.15,.34*k);o.quaternion.setFromUnitVectors(V(0,1,0),q.n)})},
  antlers(g,m,k,st,S){const mt=matte('#9a6a3e',.6);[-1,1].forEach(s=>{const b=S(s*.65,1).p,e=b.clone().add(V(s*.42*k,.72*k,0));tube(g,mt,[b.clone().add(V(0,-.08,0)),b.clone().add(V(s*.12*k,.34*k,0)),e],.065*k+.01);ball(g,mt,e.x,e.y,e.z,.07*k+.01,undefined,undefined,1);[[.35,.3,.34],[.7,-.02,.75]].forEach(([t,x,y])=>{const p=b.clone().lerp(e,t),q=p.clone().add(V(s*(x||-.1)*k*.9,.26*k,.05));tube(g,mt,[p,q],.05*k+.01,6);ball(g,mt,q.x,q.y,q.z,.055*k+.01,undefined,undefined,1)})})},
  rednose(g,m,k,st,S){const q=S(0,.16);ball(g,glow('#ff3b4e',.45),q.p.x,q.p.y,q.p.z+.08,.16)},
  tuft(g,m,k,st,S){const b=S(0,PI/2).p;[-.35,0,.35].forEach((x,i)=>horn(g,jelly(m.a||YEL),b.clone().add(V(x*.25,-.05,0)),V(x,1,-.2),.17*k,(.48-Math.abs(x)*.4)*k))},
  scarf(g,m,k,st,S){const y=S(0,-.55).p.y,q=mesh(TOR(.14),matte(m.a,.95),V(0,y,0),g);const w=S(PI/2,-.55).p.x;q.scale.set(w,w*.95,1);q.rotation.x=PI/2;const e=mesh(geo('scf',()=>new T.CapsuleGeometry(.13,.36,6,12)),matte(m.a,.95),S(.55,-.62).p.add(V(.02,-.08,.14)),g);e.scale.z=.45;e.rotation.z=.18},
  star(g,m,k,st,S){const b=S(0,PI/2).p;const s=mesh(STAR(),glow(YEL,.35),b.add(V(0,.3*k,0)),g);s.scale.setScalar(.38*k);s.userData.spin=1},
  comet(g,m,k,st,S){const b=S(PI,.1).p;[0,1,2,3].forEach(i=>{const t=i/3;const o=mesh(STAR(),glow(['#ffd23f','#ff9ed2','#8fd8ff','#c9a2ff'][i],.4),b.clone().add(V(.45*(i%2?1:-1)*t*k+.35*t,.3+.35*t,-.2-.25*i*k)),g);o.scale.setScalar(.27*(1-t*.45)*k)})},
  ring(g,m,k,st,S){const c=new T.Group();c.position.y=.95;c.rotation.set(.32,0,.2);g.add(c);[[1.5,.075,m.a],[1.76,.05,light(m.a,.12)]].slice(0,st===0?1:2).forEach(([r,w,cl])=>{const o=mesh(geo('ring'+w,()=>new T.TorusGeometry(1,w,8,64)),gloss(cl),null,c);o.scale.set(r*.92,r*.92,.55);o.rotation.x=PI/2});if(st===2)ball(c,gloss('#ffe9a8'),1.62,0,.1,.14);c.userData.spinY=.5},
  lolly(g,m,k,st,S){const b=S(0,PI/2).p;tube(g,gloss('#fff'),[b.clone().add(V(0,-.1,0)),b.clone().add(V(0,.3*k,0))],.045,4);const c=new T.Group();c.position.copy(b).add(V(0,.62*k,0));c.scale.setScalar(k);g.add(c);const o=mesh(geo('lol',()=>new T.CylinderGeometry(.36,.36,.14,36)),gloss(m.a),null,c);o.rotation.x=PI/2;const pts=[];for(let i=0;i<60;i++){const a=i*.28,r=.03+i*.0053;pts.push(V(Math.cos(a)*r,Math.sin(a)*r,0))}[-1,1].forEach(s=>{const w=tube(c,gloss('#fff'),pts,.032,90);w.position.z=s*.075});c.userData.spin=1},
  icing(g,m,k,st,S){const c=new T.Group();g.add(c);const n=11;for(let i=0;i<n;i++){const a=i/n*PI*2,q=S(a,.62+.1*(i%2)).p;ball(c,gloss(m.a),q.x*.96,q.y-.05,q.z*.96,.25,.26+.1*(i%2),.25)}const y=S(0,.62).p.y;ball(c,gloss(m.a),0,y+.1,0,.82,.42,.8);['#ff5a7a','#4ea8ff','#ffd23f','#5cd68a','#b06cff'].forEach((cl,j)=>{for(let i=0;i<4;i++){const a=i*1.7+j*1.3,e=.5+((i*3+j)%5)*.2,d=dir(a,e);const o=mesh(geo('spr',()=>new T.CapsuleGeometry(.028,.09,4,8)),gloss(cl),V(d.x*.84,y+.1+d.y*.44,d.z*.82),c,false);o.rotation.set(a,j,e*3)}});ball(c,gloss('#e8283c',.12),0,y+.52+.12*k,0,.2*k);tube(c,gloss('#4f8a2f'),[V(0,y+.6+.24*k,0),V(.05,y+.72+.3*k,0),V(.16,y+.78+.36*k,0)],.022,8)},
  batwings(g,m,k,st,S){[-1,1].forEach(s=>{const b=S(s*2.35,.3).p,w=new T.Group();w.position.copy(b);g.add(w);const o=mesh(WING(),jelly(m.a||light(m.c,-.12)),null,w);o.scale.set(s*.72*k,.68*k,1);w.userData.flap=s})},
  tree(g,m,k,st,S){const b=S(0,1.2).p;[[0,.45,0,.62],[-.6,.2,0,.46],[.6,.22,.05,.48],[0,.25,.4,.42],[-.3,.62,-.1,.42],[.35,.6,-.1,.44]].forEach(([x,y,z,r],i)=>ball(g,matte(i%2?'#57b548':'#6bcb56',.85),x,b.y+y,z,r));[[-.5,.4,.36],[.4,.7,.3],[.1,.35,.78],[.72,.3,.42]].forEach(([x,y,z])=>ball(g,gloss('#ff4d4d'),x,b.y+y,z,.12))},
  cake(g,m,k,st,S){FEAT.icing(g,m,k,st,S);const y=S(0,.62).p.y;[-1,1].forEach(s=>{tube(g,gloss('#8fd8ff'),[V(s*.45,y+.3,0),V(s*.45,y+.85,0)],.07,4);ball(g,glow('#ffb02e',1.4),s*.45,y+1,0,.09,.15,.09,1)})},
};
FEAT.boss=FEAT.crown;

/* ---------- 입는 것 ---------- */
const HAIRTOP=['horn','leaf','crown','antenna','star','lolly','flame','tuft','boss'];
const WEAR3={
  hat(g,S){const b=S(0,PI/2).p;const c=new T.Group();c.position.copy(b).add(V(0,-.1,0));c.rotation.z=-.1;g.add(c);mesh(geo('pc',()=>new T.ConeGeometry(.42,.95,32)),gloss('#ff5fa2'),V(0,.45,0),c);for(let i=0;i<3;i++){const o=mesh(TOR(.16),gloss('#fff'),V(0,.12+i*.26,0),c);o.scale.setScalar(.38-i*.115);o.rotation.x=PI/2}ball(c,matte('#ffd23f',.9),0,.95,0,.14)},
  crownw(g,S){FEAT.crown(g,{},1.05,2,S)},
  wizard(g,S){const b=S(0,PI/2).p,c=new T.Group();c.position.copy(b).add(V(0,-.1,0));c.rotation.z=.08;g.add(c);const m=matte('#5236a8',.7);ball(c,m,0,0,0,.9,.08,.9);horn(c,m,V(0,0,0),V(.12,1,-.08),1.08,1.25);const r=mesh(TOR(.12),metal('#ffc83a'),V(0,.1,0),c);r.scale.setScalar(.5);r.rotation.x=PI/2;[[.1,.42,.36,.12],[-.22,.3,.36,.08],[.05,.75,.23,.08]].forEach(([x,y,z,s])=>mesh(STAR(),glow(YEL,.4),V(x,y,z),c).scale.setScalar(s))},
  chef(g,S){const b=S(0,PI/2).p,c=new T.Group();c.position.copy(b).add(V(0,-.12,0));c.rotation.z=-.07;g.add(c);const m=matte('#ffffff',.85);mesh(geo('chf',()=>new T.CylinderGeometry(.44,.42,.36,32)),m,V(0,.18,0),c);for(let i=0;i<7;i++){const a=i/7*PI*2;ball(c,m,Math.cos(a)*.32,.5,Math.sin(a)*.32,.25,.24,.25)}ball(c,m,0,.6,0,.34,.27,.34)},
  helmet(g,S,k){const c=ball(g,glass('#d6f1ff',.22),0,1.02,0,1.28,1.24,1.24);c.castShadow=false;const r=mesh(TOR(.09),gloss('#ffffff'),V(0,.2,0),g);r.scale.setScalar(1.02);r.rotation.x=PI/2;ball(g,gloss('#ff5a5f'),.98,1.75,.2,.09);tube(g,gloss('#fff'),[V(.8,1.62,.1),V(.98,1.75,.2)],.03,4)},
  headphone(g,S){const w=S(PI/2,.25).p,t=S(0,PI/2).p.y;tube(g,gloss('#3a3f5c'),[V(-w.x-.03,w.y,0),V(-w.x*.8,t-.12,0),V(0,t+.08,0),V(w.x*.8,t-.12,0),V(w.x+.03,w.y,0)],.065);[-1,1].forEach(s=>{const o=ball(g,gloss('#ff7a3d'),s*(w.x+.02),w.y,0,.13,.28,.28);ball(g,gloss('#ffe2d1'),s*(w.x+.13),w.y,0,.05,.16,.16)})},
  flower(g,S){const q=S(-.62,.82),c=new T.Group();c.position.copy(q.p).addScaledVector(q.n,.05);c.quaternion.setFromUnitVectors(V(0,0,1),q.n);g.add(c);for(let i=0;i<6;i++){const a=i/6*PI*2;ball(c,gloss('#ffffff'),Math.cos(a)*.16,Math.sin(a)*.16,0,.115,.115,.05,1)}ball(c,gloss(YEL),0,0,.05,.1,.1,.06,1)},
  bow(g,S){const q=S(.62,.85),c=new T.Group();c.position.copy(q.p).addScaledVector(q.n,.07);c.quaternion.setFromUnitVectors(V(0,0,1),q.n);g.add(c);[-1,1].forEach(s=>{const o=ball(c,gloss('#ff4d6d'),s*.2,0,0,.2,.15,.08);o.rotation.z=s*.35});ball(c,gloss('#ff4d6d'),0,0,.04,.085,.1,.08)},
  glasses(g,S,m){eyeSpots(m,S).forEach(({p,n,r})=>{const o=ball(g,gloss('#1d2136',.08),p.x,p.y,p.z+.12,r*1.25,r*1.05,.09);o.quaternion.setFromUnitVectors(V(0,0,1),n)});const q=S(0,.26);tube(g,gloss('#1d2136',.08),[V(-.18,q.p.y+.04,q.p.z+.13),V(0,q.p.y+.09,q.p.z+.17),V(.18,q.p.y+.04,q.p.z+.13)],.035,6)},
  heartglasses(g,S,m){eyeSpots(m,S).forEach(({p,n,r})=>{const o=mesh(HEART(),glass('#ff3f7f',.62),V(p.x,p.y,p.z+.16),g);o.scale.set(r*1.15,r*1.15,.35);o.quaternion.setFromUnitVectors(V(0,0,1),n)});const q=S(0,.26);tube(g,gloss('#ff3f7f'),[V(-.15,q.p.y,q.p.z+.16),V(.15,q.p.y,q.p.z+.16)],.035,4)},
  scarfw(g,S){FEAT.scarf(g,{a:'#ff5a5f'},1,1,S)},
  necklace(g,S){for(let i=0;i<13;i++){const a=lerp(-1.25,1.25,i/12),p=S(a,-.3-.16*Math.cos(a*1.2)).p;ball(g,gloss(['#ff5a7a','#ffd23f','#5cd68a','#4ea8ff','#b06cff'][i%5],.12),p.x*1.03,p.y,p.z*1.03,i===6?.13:.085,undefined,undefined,1)}},
  cape(g,S){const c=mesh(geo('cape',()=>{const o=new T.CylinderGeometry(.72,1.42,1.45,40,8,true,PI*.62,PI*.76);const p=o.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),w=1+.05*Math.sin(a*14)*(.8-y);p.setXYZ(i,x*w,y,z*w)}o.computeVertexNormals();return o}),memo('capem',()=>new T.MeshStandardMaterial({color:'#e0304e',roughness:.75,side:T.DoubleSide})),V(0,.82,-.02),g)},
  backpack(g,S){const c=new T.Group();c.position.copy(S(PI,-.05).p).add(V(0,0,-.12));g.add(c);ball(c,matte('#3f8cff',.7),0,0,0,.62,.6,.34);ball(c,matte('#ffd23f',.7),0,-.18,-.22,.36,.26,.18);[-1,1].forEach(s=>{const a=S(s*.95,.35).p,b=S(s*1.05,-.4).p;tube(g,matte('#3f8cff',.7),[S(s*2.4,.45).p.multiplyScalar(1.01),S(s*1.6,.62).p.multiplyScalar(1.02),a.multiplyScalar(1.02),b.multiplyScalar(1.02)],.07,16)})},
  wings(g,S){[-1,1].forEach(s=>{const b=S(s*2.3,.3).p,w=new T.Group();w.position.copy(b);g.add(w);const o=mesh(WING(),jelly('#ff9fd0'),null,w);o.scale.set(s*1.0,1.0,1);[[.75,.68,.17],[.62,-.18,.12]].forEach(([x,y,r])=>ball(w,gloss('#fff4b8'),s*x,y,.09,r,r,.04,1));w.userData.flap=s})},
  wand(g,S){const p=S(1.3,-.15).p.add(V(.32,.1,.32));tube(g,gloss('#9a5b2a'),[p.clone().add(V(-.06,-.35,0)),p.clone().add(V(.1,.42,0))],.045,4);const s=mesh(STAR(),glow(YEL,.6),p.clone().add(V(.14,.62,0)),g);s.scale.setScalar(.25);s.userData.spin=1},
  balloon(g,S){const p=S(-1.3,-.15).p.add(V(-.3,.1,.25));tube(g,flat('#8a7a9a'),[p,p.clone().add(V(-.12,.7,0)),p.clone().add(V(-.1,1.35,0))],.012,10);const b=new T.Group();b.position.copy(p).add(V(-.1,1.72,0));g.add(b);ball(b,gloss('#ff4d5e',.12),0,0,0,.36,.42,.36);b.userData.bob=1}
};
function eyeSpots(m,S){
  const el=m.body==='drop'?.18:.27;
  if(m.eyes===1)return[{...S(0,el+.05),r:.36,az:0}];
  if(m.eyes===3)return[{...S(-.46,el),r:.2,az:-.46},{...S(.46,el),r:.2,az:.46},{...S(0,el+.42),r:.22,az:0}];
  return[-1,1].map(s=>({...S(s*.4,el),r:.245,az:s*.4}));
}

/* ---------- 몬스터 만들기 ---------- */
function buildMonster(m,st,wear){
  const root=new T.Group(),g=new T.Group();root.add(g);
  const S=(a,e)=>surf(m.body,a,e),k=[.68,1,1.3][st],w=new Set(wear);
  const body=mesh(bodyGeo(m,st),skin(m.c),null,g);
  const cover=['hat','crownw','wizard','chef'].some(x=>w.has(x));
  const feats=m.f.concat(st>=1?m.f1||[]:[],st===2?m.f2||[]:[]);
  feats.forEach(f=>{if(cover&&HAIRTOP.includes(f))return;FEAT[f](g,m,k,st,S)});
  // 눈
  const eyes=[],eyeK=[1.2,1,.95][st];
  eyeSpots(m,S).forEach(({p,n,r})=>{
    r*=eyeK;const e=new T.Group();e.position.copy(p).addScaledVector(n,-r*.28);e.quaternion.setFromUnitVectors(V(0,0,1),n.clone().lerp(V(0,0,1),.45).normalize());g.add(e);
    const op=new T.Group();e.add(op);
    const wh=ball(op,gloss('#ffffff',.12),0,0,0,r,r*1.06,r*.72);wh.castShadow=false;
    const pu=new T.Group();op.add(pu);
    const ir=ball(pu,gloss(m.ir||'#4a3420',.1),0,0,r*.5,r*.66,r*.7,r*.3);ir.castShadow=false;
    ball(pu,gloss('#120d1c',.06),0,0,r*.6,r*.47,r*.5,r*.25).castShadow=false;
    ball(pu,flat('#ffffff'),-r*.2,r*.26,r*.83,r*.17,r*.17,r*.06,1).castShadow=false;
    ball(pu,flat('#ffffff'),r*.22,-r*.2,r*.82,r*.085,r*.085,r*.04,1).castShadow=false;
    const ha=mesh(ARC(),flat(INK),V(0,-r*.2,r*.62),e,false);ha.scale.setScalar(r*.72);ha.visible=false;
    if(m.brow){const b=ball(e,gloss(INK),0,r*1.16,r*.35,r*.85,r*.17,r*.2);b.rotation.z=(p.x<0?-1:1)*.38;e.userData.brow=b}
    eyes.push({op,pu,ha,r,brow:e.userData.brow});
  });
  // 볼
  [-1,1].forEach(s=>{const q=S(s*.78,-.02);const c=ball(g,memo('ck',()=>new T.MeshStandardMaterial({color:'#ff7d95',roughness:.6,transparent:true,opacity:.72})),q.p.x,q.p.y,q.p.z,.17,.11,.03);c.quaternion.setFromUnitVectors(V(0,0,1),q.n);c.castShadow=false});
  // 입
  const mq=S(0,m.eyes===1?-.2:-.12),mo=new T.Group();mo.position.copy(mq.p).addScaledVector(mq.n,-.03);mo.quaternion.setFromUnitVectors(V(0,0,1),mq.n);g.add(mo);
  const smile=mesh(geo('smile',()=>new T.TorusGeometry(.2,.03,8,20,PI*.86)),flat(INK),V(0,.13,.05),mo,false);smile.rotation.z=PI*1.07;
  const inn=new T.Group();mo.add(inn);
  ball(inn,matte('#6b1427',.5),0,0,0,.37,.3,.1).castShadow=false;
  ball(inn,gloss('#ff6f88'),0,-.13,.045,.22,.12,.075).castShadow=false;
  const tg=geo('tooth',()=>new T.CapsuleGeometry(.045,.05,4,10));[-1,1].forEach(s=>mesh(tg,gloss('#fffdf4'),V(s*.12,.215,.075),inn,false));
  const lip=mesh(TOR(.13),jelly(light(m.c,-.05)),V(0,0,.02),inn);lip.scale.set(.37,.3,.42);
  if(m.f.includes('scarf')===false&&m.beak){const b=horn(mo,gloss('#ff9f2e'),V(0,.17,0),V(0,-.12,1),.3,.24);b.scale.z*=.7}
  // 팔, 발
  const arms=[];
  if(!feats.includes('cactusarms'))[-1,1].forEach(s=>{const q=S(s*1.38,-.12),a=new T.Group();a.position.copy(q.p).addScaledVector(q.n,-.05);g.add(a);const o=ball(a,jelly(m.c),s*.13,-.15,.1,.16,.29,.16);o.rotation.z=s*.55;a.userData.s=s;arms.push(a)});
  if(!feats.includes('tentacles'))[-1,1].forEach(s=>ball(g,jelly(light(m.c,-.05)),s*.44,.13,.36,.28,.17,.36));
  w.forEach(x=>{if(WEAR3[x])WEAR3[x](g,x==='glasses'||x==='heartglasses'?S:S,m)});
  const size=[.8,.92,1.02][st]*(m.big||1);
  root.userData={g,eyes,smile,inn,arms,size,anim:[],mouth:mo};
  g.traverse(o=>{const u=o.userData;if(u.spin||u.flap||u.sway||u.flick||u.spinY||u.bob){u.y0=o.position.y;u.rz0=o.rotation.z;root.userData.anim.push(o)}});
  return root;
}
function buildEgg(m){
  const root=new T.Group(),g=new T.Group();root.add(g);
  const gg=new T.SphereGeometry(1,48,36),p=gg.attributes.position,col=new Float32Array(p.count*3),a=new T.Color(m.b),b=new T.Color(m.c),q=new T.Color(),v=V(),sp=[];
  let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<13;i++)sp.push([dir(rnd()*PI*2,rnd()*2.4-1.2),.18+rnd()*.17]);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.copy(a);for(const[s,r]of sp)q.lerp(b,1-smooth(r*.85,r,v.distanceTo(s)));q.toArray(col,i*3);const w=v.y>0?1-.2*v.y*v.y:1;p.setXYZ(i,v.x*.82*w,v.y*1.03+1,v.z*.82*w)}
  gg.setAttribute('color',new T.BufferAttribute(col,3));gg.computeVertexNormals();
  mesh(gg,skin(m.b),null,g);root.userData={g,eyes:[],arms:[],size:.92,anim:[],egg:true};return root;
}
const FRUITS=[['#ff4d55','apple'],['#ff9d1e','orange'],['#9a63ff','plum'],['#37bd62','melon'],['#ff6fae','peach'],['#2fa8f0','berry']];
function buildFruit(k){
  const [c,t]=FRUITS[k%FRUITS.length],g=new T.Group();
  const o=ball(g,jelly(c),0,1,0,1,t==='orange'||t==='berry'?.97:.95,1);
  if(t==='apple'||t==='peach'||t==='plum'){o.geometry=geo('apl',()=>{const s=new T.SphereGeometry(1,48,36),p=s.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);p.setY(i,y-(y>0?.24*Math.exp(-r*r*7):-.12*Math.exp(-r*r*7)))}s.computeVertexNormals();return s})}
  if(t==='berry')for(let i=0;i<6;i++){const a=i/6*PI*2;horn(g,jelly(light(c,-.1)),V(Math.cos(a)*.2,1.9,Math.sin(a)*.2),V(Math.cos(a),.8,Math.sin(a)),.2,.3)}
  tube(g,matte('#7a4c28'),[V(0,1.72,0),V(.03,2.02,0),V(.14,2.22,0)],.065,8);
  const l=mesh(LEAF(),gloss('#5cc93e'),V(.06,1.98,0),g);l.scale.set(.62,.62,1);l.rotation.set(-.3,.2,-1.15);
  return g;
}

/* ---------- 여행지 ---------- */
let zoneName='',room=null;
const world=new T.Group();scene.add(world);
const ZONE={
  forest:{sky:['#59bdf5','#c9f0ff','#e9ffe0'],fog:'#cdeeda',g1:'#7fd05a',g2:'#a4e276',sun:'#fff3d6',hemi:'#8fbf6a',disc:['#7fce58','#8a5a34'],p:['#fff7b0','#ffc4e1'],up:1},
  sea:{sky:['#0c6fb8','#2bb3dc','#8be8e4'],fog:'#46bfd8',g1:'#f0dca0',g2:'#fbeec2',sun:'#d8fbff',hemi:'#58b8c8',disc:['#f6e4ae','#c9a86a'],p:['#ffffff','#c9f7ff'],up:1.6,bub:1},
  desert:{sky:['#4aa8e8','#ffd9a0','#ffe9c2'],fog:'#ffd9a2',g1:'#eeb65f',g2:'#ffd68a',sun:'#fff0c8',hemi:'#d69a55',disc:['#f7ca78','#b97838'],p:['#ffe2a6','#fff4d2'],up:.25,side:1},
  snow:{sky:['#5a8fe0','#bfe0ff','#f3fbff'],fog:'#dceeff',g1:'#e6f3ff',g2:'#ffffff',sun:'#ffffff',hemi:'#9fbfe6',disc:['#ffffff','#a9cdee'],p:['#ffffff','#ffffff'],up:-.8},
  space:{sky:['#150b3a','#3c1f7d','#a14fb8'],fog:'#5a2f96',g1:'#7d64c8',g2:'#a58be6',sun:'#fbeaff',hemi:'#6a4fc0',disc:['#a78fe8','#5a3fa0'],p:['#ffffff','#ffe9a0'],up:.12,stars:1},
  candy:{sky:['#ff9fd0','#ffd0e6','#fff3d8'],fog:'#ffd9ea',g1:'#ff9cc6',g2:'#ffc6de',sun:'#fff6ec',hemi:'#ff9cc0',disc:['#fff1da','#b8713f'],p:['#ff6fae','#7fd8ff'],up:-.5},
  room:{sky:['#ffe9d0','#fff4e4','#fff4e4'],fog:'#fff1e0',g1:'#d9a368',g2:'#e8b87e',sun:'#fff0d8',hemi:'#d8b088',disc:['#ffffff','#e6d2bd'],p:['#fff2c0','#ffffff'],up:.15}
};
const PITCH={def:.13,room:.24};
const props=[],parts={mesh:null,d:[]};
function clearWorld(){world.traverse(o=>{if(o.isMesh&&o.geometry.userData.own)o.geometry.dispose()});world.clear();props.length=0;parts.mesh=null;room=null}
function ground(z){
  const g=new T.PlaneGeometry(110,64,90,50);g.rotateX(-PI/2);g.translate(0,0,-24);g.userData.own=1;
  const p=g.attributes.position,c=new Float32Array(p.count*3),a=new T.Color(z.g1),b=new T.Color(z.g2),q=new T.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),zz=p.getZ(i),d=-zz;const h=-4.4+Math.sin(x*.21+1)*.55+Math.sin(x*.09+zz*.16)*.9*smooth(2,22,d)+Math.cos(x*.33-zz*.22)*.45*smooth(0,14,d)+smooth(12,46,d)*3.4;p.setY(i,h);q.copy(a).lerp(b,clamp((Math.sin(x*.5+zz*.35)+1)/2*.5+smooth(-5,1,h)*.5,0,1));q.toArray(c,i*3)}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();
  const m=new T.Mesh(g,memo('grd',()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.95})));m.receiveShadow=true;world.add(m);
  return(x,zz)=>{const d=-zz;return-4.4+Math.sin(x*.21+1)*.55+Math.sin(x*.09+zz*.16)*.9*smooth(2,22,d)+Math.cos(x*.33-zz*.22)*.45*smooth(0,14,d)+smooth(12,46,d)*3.4};
}
// u: 화면 가로 위치(-1~1), 화면 비율이 바뀌어도 가장자리에 서게 함
function put(o,u,z,s=1,opt={}){o.scale.setScalar(s);const e={o,u,z,s,...opt,t:Math.random()*9};props.push(e);world.add(o);return e}
const G=f=>{const g=new T.Group();f(g);return g};
const P3={
  tree:(c='#58b84a')=>G(g=>{tube(g,matte('#8a5a34'),[V(0,-.3,0),V(.05,.8,0),V(0,1.6,0)],.22,8);[[0,2.3,0,1],[-.7,1.9,.1,.7],[.7,1.95,.1,.72],[.1,3,0,.7]].forEach(([x,y,z,r],i)=>ball(g,matte(light(c,i*.03),.85),x,y,z,r))}),
  mush:c=>G(g=>{ball(g,matte('#fff3e0'),0,.35,0,.26,.5,.26);const h=ball(g,gloss(c),0,.75,0,.7,.45,.7);[[.2,.3],[-.35,.2],[0,.55]].forEach(([x,z])=>ball(g,matte('#fff'),x,1.08-Math.abs(x)*.2-z*.12,z,.12,.06,.12,1))}),
  flower:c=>G(g=>{tube(g,gloss('#4aa53c'),[V(0,-.1,0),V(.04,.4,0),V(0,.75,0)],.035,6);for(let i=0;i<6;i++){const a=i/6*PI*2;ball(g,gloss(c),Math.cos(a)*.16,.8+Math.sin(a)*.16,0,.12,.12,.06,1)}ball(g,gloss(YEL),0,.8,.06,.1,.1,.06,1)}),
  bush:c=>G(g=>[[0,.4,0,.65],[-.6,.25,.1,.45],[.6,.28,.1,.48]].forEach(([x,y,z,r],i)=>ball(g,matte(light(c,i*.03),.85),x,y,z,r))),
  coral:c=>G(g=>{const br=(b,d,l,r,n)=>{const e=b.clone().addScaledVector(d,l);tube(g,gloss(c,.5),[b,e],r,4);ball(g,gloss(c,.5),e.x,e.y,e.z,r*1.05,undefined,undefined,1);if(n)[-.55,.5].forEach(a=>br(e,d.clone().applyAxisAngle(V(0,0,1),a).applyAxisAngle(V(0,1,0),a*2),l*.72,r*.78,n-1))};br(V(0,-.2,0),V(0,1,0),.9,.2,3)}),
  weed:c=>G(g=>{for(let i=0;i<4;i++){const x=(i-1.5)*.28,h=1.4+(i%3)*.6;const p=[];for(let j=0;j<=5;j++)p.push(V(x+Math.sin(j*1.2+i)*.14,j/5*h,Math.cos(j+i)*.08));tube(g,gloss(light(c,i*.03),.5),p,.085,20)}}),
  rock:c=>G(g=>{ball(g,matte(c,.9),0,.2,0,.9,.6,.7);ball(g,matte(light(c,.05),.9),.7,.1,.2,.5,.38,.45)}),
  fish:c=>G(g=>{ball(g,gloss(c),0,0,0,.5,.34,.18);const t=mesh(LEAF(),gloss(c),V(-.4,0,0),g);t.scale.set(.6,.5,.6);t.rotation.z=PI/2;ball(g,flat('#fff'),.28,.07,.14,.08,.08,.05,1);ball(g,flat(INK),.3,.07,.18,.045,.045,.03,1)}),
  cactus:()=>G(g=>{const m=gloss('#4faa55',.6);tube(g,m,[V(0,-.2,0),V(0,2,0)],.38,4);ball(g,m,0,2,0,.38);[-1,1].forEach(s=>{const y=s>0?1:.7;tube(g,m,[V(s*.2,y,0),V(s*.75,y+.05,0),V(s*.85,y+.75,0)],.21);ball(g,m,s*.85,y+.75,0,.215)});ball(g,gloss('#ff6fae'),0,2.42,0,.2,.14,.2,1)}),
  pyramid:()=>G(g=>{for(let i=0;i<7;i++){const s=6-i*.85;const o=mesh(geo('bx',()=>new T.BoxGeometry(1,1,1)),matte(i%2?'#e2a655':'#edb768',.95),V(0,i*.62,0),g);o.scale.set(s,.64,s);o.rotation.y=.6}}),
  pine:()=>G(g=>{tube(g,matte('#7a5236'),[V(0,-.2,0),V(0,.6,0)],.2,4);[[1.15,1.3,.4],[.92,1.15,1.15],[.66,1,1.85]].forEach(([r,h,y])=>{horn(g,matte('#3d8f73',.8),V(0,y,0),V(0,1,0),r*2,h);const s=horn(g,matte('#ffffff',.7),V(0,y+h*.32,0),V(0,1,0),r*1.5,h*.72)})}),
  igloo:()=>G(g=>{ball(g,matte('#eef8ff',.5),0,0,0,1.6,1.45,1.6);ball(g,matte('#dcefff',.5),0,-.1,1.4,.72,.8,.6);ball(g,matte('#3b5f94'),0,-.1,1.72,.48,.58,.34);for(let i=1;i<4;i++){const o=mesh(geo('igl',()=>new T.TorusGeometry(1,.012,6,48)),matte('#b8d8f0'),V(0,i*.36,0),g,false);o.rotation.x=PI/2;o.scale.setScalar(1.61*Math.sqrt(1-(i*.36/1.45)**2))}}),
  snowman:()=>G(g=>{const m=matte('#fff',.7);ball(g,m,0,.6,0,.75);ball(g,m,0,1.65,0,.52);horn(g,gloss('#ff8a2e'),V(0,1.65,.48),V(0,0,1),.18,.45);[-1,1].forEach(s=>ball(g,gloss(INK),s*.18,1.82,.46,.06,.06,.06,1));const o=mesh(TOR(.22),matte('#ff5a5f'),V(0,1.22,0),g);o.scale.setScalar(.45);o.rotation.x=PI/2}),
  planet:(c,r)=>G(g=>{ball(g,gloss(c,.6),0,0,0,1);[[.3,.5],[1.1,-.2],[-.7,.1],[-.2,-.6]].forEach(([a,e])=>{const d=dir(a,e);ball(g,matte(light(c,-.1)),d.x*.95,d.y*.95,d.z*.95,.22,.2,.12,1)});if(r){const o=mesh(geo('pr',()=>new T.TorusGeometry(1.7,.1,8,64)),gloss(r),null,g);o.rotation.set(1.25,.3,0);o.scale.z=.4}}),
  crater:()=>G(g=>{const o=mesh(TOR(.3),matte('#8f76d6',.95),null,g);o.rotation.x=PI/2;o.scale.set(1,1,.8)}),
  crystal:c=>G(g=>[[0,1.6,.4,0],[-.45,1,.3,.35],[.45,1.15,.32,-.35]].forEach(([x,h,w,r])=>{const o=mesh(geo('cry',()=>new T.ConeGeometry(.5,1,6)),glow(c,.45),V(x,h*.42,0),g);o.scale.set(w*2,h,w*2);o.rotation.z=r})),
  rocket:()=>G(g=>{ball(g,gloss('#ffffff'),0,1.4,0,.6,1.4,.6);horn(g,gloss('#ff5a5f'),V(0,2.25,0),V(0,1,0),.92,.8);ball(g,gloss('#4ea8ff'),0,1.7,.5,.24,.24,.12);[0,1,2].forEach(i=>{const a=i/3*PI*2+.5,f=mesh(FIN(),gloss('#ff5a5f'),V(Math.sin(a)*.5,.1,Math.cos(a)*.5),g);f.rotation.y=a+PI/2;f.scale.setScalar(.75)})}),
  lolly:(a,b)=>G(g=>{tube(g,gloss('#fff'),[V(0,-.3,0),V(0,2,0)],.09,4);const c=new T.Group();c.position.y=2.7;g.add(c);const o=mesh(geo('lolb',()=>new T.CylinderGeometry(1,1,.32,40)),gloss(a),null,c);o.rotation.x=PI/2;const p=[];for(let i=0;i<70;i++){const t=i*.27,r=.06+i*.0128;p.push(V(Math.cos(t)*r,Math.sin(t)*r,0))}tube(c,gloss(b),p,.09,100).position.z=.17}),
  cane:()=>G(g=>{const p=[V(0,-.3,0),V(0,1.6,0),V(.1,2.15,0),V(.5,2.4,0),V(.9,2.15,0),V(.95,1.8,0)],c=new T.CatmullRomCurve3(p);for(let i=0;i<16;i++){const q=[0,.5,1].map(t=>c.getPoint((i+t)/16));tube(g,gloss(i%2?'#ff4d5e':'#fff'),q,.2,4)}ball(g,gloss('#ff4d5e'),.95,1.8,0,.2)}),
  gum:c=>G(g=>ball(g,jelly(c),0,.25,0,.65,.62,.65)),
  icecream:()=>G(g=>{const o=horn(g,matte('#e2a35c'),V(0,1.55,0),V(0,-1,0),1.5,1.9);['#ffb3d4','#fff1c9','#b7e8c4'].forEach((c,i)=>ball(g,gloss(c,.5),[-.4,.4,0][i],[1.85,1.85,2.45][i],0,.62));ball(g,gloss('#e8283c'),0,3.15,0,.2)}),
  cloud:c=>G(g=>[[0,0,.8],[-.8,-.15,.55],[.8,-.12,.6],[.3,.35,.6]].forEach(([x,y,r])=>{const o=ball(g,memo('cl'+c,()=>new T.MeshStandardMaterial({color:c,roughness:1,emissive:c,emissiveIntensity:.25})),x,y,0,r,r*.8,r*.7);o.castShadow=false}))
};
const LAY={
  forest(){put(P3.tree(),-.95,-9,1.35);put(P3.tree('#6cc552'),.92,-8,1.25);put(P3.tree('#4fae52'),-.55,-19,1.4);put(P3.tree(),.5,-21,1.5);put(P3.tree('#79cf5c'),.12,-27,1.4);put(P3.bush('#5fbf4a'),-.72,-4,1);put(P3.bush('#6ccc55'),.8,-3.4,1);put(P3.mush('#ff5a5f'),-.92,-1.6,.95);put(P3.mush('#ff9f3e'),.62,-7,.9);['#ff8fc0','#fff','#ffd23f','#c79bff'].forEach((c,i)=>{put(P3.flower(c),[-.6,.86,.35,-.3][i],[-1.5,-.8,-6,-8][i],.9)});clouds('#ffffff')},
  sea(){put(P3.coral('#ff6f91'),-.9,-3,1.1);put(P3.coral('#ffa63e'),.88,-4,1.15);put(P3.coral('#c77bff'),.5,-12,1.3);put(P3.weed('#2fae7e'),-.6,-6,1.3,{sway:1});put(P3.weed('#46c08a'),.72,-7,1.4,{sway:1});put(P3.weed('#2fae7e'),-.25,-15,1.6,{sway:1});put(P3.rock('#5f8fb0'),-.75,-10,1.6);put(P3.rock('#6f9cc0'),.96,-1,.8);[['#ffd23f',2.6,-9],['#ff7a59',1.2,-14],['#ff8fd0',3.6,-17]].forEach(([c,y,z],i)=>put(P3.fish(c),0,z,1.1,{swim:.35+i*.12,y}))},
  desert(){put(P3.pyramid(),-.5,-27,1.15);put(P3.pyramid(),.62,-33,1.4);put(P3.cactus(),-.9,-5,1.15);put(P3.cactus(),.9,-7,1.35);put(P3.cactus(),.32,-19,1.1);put(P3.rock('#c98a4e'),.85,-2,.8);put(P3.rock('#d59a5c'),-.7,-11,1.3);clouds('#fff3df')},
  snow(){put(P3.pine(),-.94,-6,1.35);put(P3.pine(),.95,-8,1.5);put(P3.pine(),-.5,-19,1.6);put(P3.pine(),.38,-23,1.7);put(P3.igloo(),.6,-12,1.05);put(P3.snowman(),-.66,-8,.95);put(P3.crystal('#9fdcff'),.9,-1.8,.7);clouds('#ffffff')},
  space(){put(P3.planet('#ff9f6b','#ffe0a8'),.62,-26,2.4,{y:4.8,spin:.1});put(P3.planet('#5fd0e8'),-.66,-32,2,{y:6,spin:.15});put(P3.planet('#ff7fbf'),-.2,-40,1.2,{y:8,spin:.2});put(P3.rocket(),-.82,-8,1);put(P3.crystal('#8f7bff'),.9,-4,1);put(P3.crystal('#ff8fe0'),-.92,-2,.75);put(P3.crater(),.45,-7,1.1);put(P3.crater(),-.4,-13,1.6);put(P3.crater(),.7,-14,1.4)},
  candy(){put(P3.lolly('#ff5fa2','#fff'),-.92,-6,1.15);put(P3.lolly('#7fd8ff','#fff'),.93,-8,1.3);put(P3.lolly('#ffd23f','#ff8a5c'),.4,-20,1.4);put(P3.cane(),.78,-4,1);put(P3.cane(),-.5,-15,1.4);put(P3.icecream(),-.72,-22,1.5);[['#ff5a7a',-.8,-1.8],['#6fdc8c',.9,-1],['#ffb84d',-.45,-7],['#b06cff',.58,-9]].forEach(([c,u,z])=>put(P3.gum(c),u,z,.9));clouds('#ffe3f1')},
  room(){}
};
function clouds(c){[[-.5,5.4,-24,1.5],[.45,6.6,-30,1.9],[.9,4.8,-22,1.1]].forEach(([u,y,z,s],i)=>put(P3.cloud(c),u,z,s,{y,drift:.12+i*.05}))}
let groundY=()=>-4.4;
function setZone(n){
  if(n===zoneName)return;zoneName=n;clearWorld();const z=ZONE[n];
  document.getElementById('world').style.background=`linear-gradient(${z.sky[0]},${z.sky[1]} 48%,${z.sky[2]} 72%)`;
  scene.fog=new T.Fog(z.fog,26,72);sun.color.set(z.sun);hemi.groundColor.set(z.hemi);
  if(n==='room')buildRoom();else{groundY=ground(z);LAY[n]()}
  // 떠다니는 알갱이
  const N=n==='room'?14:z.stars?110:46,im=new T.InstancedMesh(z.stars||n==='candy'?SPL():SPL(),z.bub?glass('#ffffff',.38):memo('pt'+n,()=>new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85})),N);
  im.frustumCulled=false;parts.d=[];const c=new T.Color();
  for(let i=0;i<N;i++){const s=z.stars&&i>25;parts.d.push({u:Math.random()*2-1,y:Math.random()*13-5,z:s?-45:-Math.random()*16+2,r:(z.bub?.05+Math.random()*.12:.025+Math.random()*.05)*(s?2:1),v:(.35+Math.random()*.6)*(s?0:z.up),t:Math.random()*9,s:z.side?1:0});im.setColorAt(i,c.set(z.p[i%2]))}
  parts.mesh=im;world.add(im);layout();
}

/* ---------- 몬스터 방 ---------- */
const POT=()=>geo('pot',()=>new T.CylinderGeometry(.5,.36,.66,28));
const FURN={
  bed1:g=>{const w=matte('#c98a52',.6);BX(g,w,0,.28,0,2.3,.3,1.5);BX(g,w,-1.15,.75,0,.18,1.2,1.5);ball(g,matte('#8fd0ff',.95),.1,.55,0,1.1,.28,.72);ball(g,matte('#ffffff',.95),-.75,.72,0,.3,.2,.5)},
  bed2:g=>{ball(g,matte('#ffffff',1),0,.35,0,1.35,.45,.95);for(let i=0;i<10;i++){const a=i/10*PI*2;ball(g,matte(i%2?'#ffffff':'#e8f3ff',1),Math.cos(a)*1.15,.4,Math.sin(a)*.8,.42,.4,.4,1)}ball(g,matte('#ffc4e1',1),0,.62,0,.85,.2,.6)},
  bed3:g=>{ball(g,gloss('#ff5a7a',.4),0,.45,0,1.35,.45,.95);const t=mesh(TOR(.3),gloss('#ffd9a8',.4),V(0,.62,0),g);t.rotation.x=PI/2;t.scale.set(1.05,.75,1);for(let i=0;i<14;i++){const a=i*2.4;ball(g,gloss(['#fff','#7fd8ff','#ffd23f'][i%3]),Math.cos(a)*1.05,.98,Math.sin(a)*.75,.06,.06,.06,1)}},
  lamp1:g=>{ball(g,matte('#b98355'),0,.05,0,.4,.1,.4);tube(g,matte('#b98355'),[V(0,0,0),V(0,2,0)],.06,4);const s=mesh(geo('shd',()=>new T.CylinderGeometry(.32,.62,.6,28,1,true)),memo('shd',()=>new T.MeshStandardMaterial({color:'#ffe7ad',emissive:'#ffcf6b',emissiveIntensity:.5,side:T.DoubleSide})),V(0,2.1,0),g);ball(g,glow('#fff1c0',1),0,2.02,0,.2)},
  lamp2:g=>{tube(g,matte('#d9d2f0'),[V(0,0,0),V(0,.6,0)],.12,4);ball(g,matte('#d9d2f0'),0,.05,0,.45,.1,.45);const m=mesh(extr('moon',s=>{s.absarc(0,0,1,.6,PI*2-.6,false);s.absarc(.55,0,.8,PI*2-.95,.95,true)},.2),glow('#ffe27a',.6),V(0,1.55,0),g);m.scale.setScalar(.82);m.rotation.z=.4},
  lamp3:g=>{ball(g,matte('#fff3e0'),0,.55,0,.3,.6,.3);ball(g,glow('#ff7f9f',.45),0,1.3,0,.85,.6,.85);[[0,.7],[.9,.4],[-.9,.4],[.4,1.1]].forEach(([a,e])=>{const d=dir(a,e);ball(g,glow('#fff',.4),d.x*.8,1.3+d.y*.58,d.z*.8,.15,.12,.08,1)})},
  plant1:g=>{mesh(POT(),gloss('#ff9f6b',.5),V(0,.33,0),g);for(let i=0;i<9;i++){const l=mesh(LEAF(),gloss(i%2?'#4fb04a':'#66c95a',.5),V(0,.6,0),g);l.scale.setScalar(1.1);l.rotation.set(0,i/9*PI*2,0);l.rotateX(.55)}},
  plant2:g=>{mesh(POT(),gloss('#7fd8ff',.5),V(0,.33,0),g);[-.25,.05,.3].forEach((x,i)=>{const f=P3.flower(['#ff6fae','#ffd23f','#b06cff'][i]);f.position.set(x,.6,(i%2)*.15);f.scale.setScalar(1.1+i*.15);g.add(f)})},
  plant3:g=>{const t=P3.pine();t.scale.setScalar(.72);g.add(t);for(let i=0;i<16;i++){const a=i*2.4,y=.6+i*.1,r=(1-i/20)*.72;ball(g,gloss(['#ff4d5e','#ffd23f','#4ea8ff'][i%3],.1),Math.cos(a)*r,y,Math.sin(a)*r,.09,.09,.09,1)}mesh(STAR(),glow('#ffd23f',.6),V(0,2.2,0),g).scale.setScalar(.22)},
  toy1:g=>{const b=ball(g,gloss('#ff5a5f'),0,.45,0,.45);const s=mesh(TOR(.12),gloss('#fff'),V(0,.45,0),g);s.scale.setScalar(.44);s.rotation.set(1.1,.3,0)},
  toy2:g=>{[['#ff5a5f',-.42,.3,0],['#4ea8ff',.32,.3,.1],['#ffd23f',-.05,.88,0]].forEach(([c,x,y,z],i)=>{const o=BX(g,gloss(c,.5),x,y,z,.58,.58,.58);o.rotation.y=i*.35})},
  toy3:g=>{const m=matte('#c98a52',1);ball(g,m,0,.55,0,.5,.55,.45);ball(g,m,0,1.25,0,.42);[-1,1].forEach(s=>{ball(g,m,s*.33,1.58,0,.16);ball(g,m,s*.48,.7,.15,.17,.3,.17);ball(g,m,s*.28,.15,.32,.2,.2,.28);ball(g,gloss(INK),s*.15,1.32,.38,.05,.05,.05,1)});ball(g,matte('#f2d2a8',1),0,1.15,.33,.2,.16,.14);ball(g,gloss(INK),0,1.22,.46,.06,.045,.04,1)},
  toy4:g=>{const r=P3.rocket();r.scale.setScalar(.62);g.add(r)}
};
function BX(g,m,x,y,z,w,h,d){const o=mesh(geo('bx1',()=>{const s=new T.Shape(),r=.08;s.moveTo(-.5+r,-.5);s.lineTo(.5-r,-.5);s.quadraticCurveTo(.5,-.5,.5,-.5+r);s.lineTo(.5,.5-r);s.quadraticCurveTo(.5,.5,.5-r,.5);s.lineTo(-.5+r,.5);s.quadraticCurveTo(-.5,.5,-.5,.5-r);s.lineTo(-.5,-.5+r);s.quadraticCurveTo(-.5,-.5,-.5+r,-.5);const e=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});e.translate(0,0,-.5);return e}),m,V(x,y,z),g);o.scale.set(w,h,d);return o}
const RUG={rug1:['#ff8fb1','#fff'],rug2:['#ff5a5f','#ff9f1c','#ffd23f','#5cc93e','#4ea8ff','#b06cff'],rug3:['#ffd23f','#fff3c0']};
const WALL={wall1:['#ffe6c9','#ffd9b0','stripe'],wall2:['#bfe6ff','#ffffff','cloud'],wall3:['#2f2766','#ffe27a','star'],wall4:['#ffd6e8','#ff9cc6','heart']};
let furn=[];
function wallTex(k){const [a,b,t]=WALL[k]||WALL.wall1,c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,256,256);x.fillStyle=b;
  if(t==='stripe'){x.fillRect(0,0,64,256);x.fillRect(128,0,64,256)}
  else for(const[X,Y]of[[64,64],[192,192]]){x.beginPath();if(t==='cloud'){[[0,0,26],[-26,8,18],[26,8,18]].forEach(([p,q,r])=>{x.moveTo(X+p+r,Y+q);x.arc(X+p,Y+q,r,0,7)})}else if(t==='star'){for(let i=0;i<10;i++){const g=-PI/2+i*PI/5,r=i%2?9:21;x[i?'lineTo':'moveTo'](X+Math.cos(g)*r,Y+Math.sin(g)*r)}}else{x.moveTo(X,Y+20);x.bezierCurveTo(X-38,Y-6,X-18,Y-30,X,Y-10);x.bezierCurveTo(X+18,Y-30,X+38,Y-6,X,Y+20)}x.fill()}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(16,5);tx.anisotropy=4;return tx}
const FY=-2.3;
function buildRoom(){
  const fl=mesh(new T.PlaneGeometry(60,30),memo('floor',()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<4;i++){x.fillStyle=['#e0ac72','#d9a368','#e6b57d','#dca86d'][i];x.fillRect(0,i*64,256,64);x.fillStyle='#b9834d';x.fillRect(0,i*64,256,2);x.fillRect((i*90)%256,i*64,2,64)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(12,9);t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.55})}),V(0,FY,0),world);fl.rotation.x=-PI/2;fl.castShadow=false;
  const wl=mesh(new T.PlaneGeometry(60,18),new T.MeshStandardMaterial({roughness:.95}),V(0,FY+9,-6),world);wl.castShadow=false;
  const sk=BX(world,matte('#ffffff',.6),0,FY+.2,-5.9,60,.4,.2);
  const wn=G(g=>{BX(g,matte('#ffffff',.5),0,0,0,2.9,2.5,.2);BX(g,memo('wsky',()=>new T.MeshBasicMaterial({color:'#8fdcff'})),0,0,.06,2.5,2.1,.12);const h=ball(g,matte('#7fd05a'),0,-1,.1,1.1,.5,.06);ball(g,flat('#fff6c4'),.7,.55,.13,.26,.26,.02);BX(g,matte('#ffffff',.5),0,0,.14,.12,2.1,.1);BX(g,matte('#ffffff',.5),0,0,.14,2.5,.12,.1)});
  room={wall:wl,win:put(wn,.5,-5.8,1,{y:FY+4.3}),items:{}};
  furnish(furn);
}
const SPOT={bed:[-.66,-3.4,1.05],lamp:[-.93,-4.6,1.15],plant:[.9,-4.2,1.1],toy:[.66,-1.6,.95]};
function furnish(list){
  furn=list.slice();if(!room)return;
  Object.values(room.items).forEach(e=>{world.remove(e.o||e);const i=props.indexOf(e);if(i>=0)props.splice(i,1)});room.items={};
  let wall='wall1';
  furn.forEach(id=>{
    const kind=id.replace(/\d$/,'');
    if(kind==='wall'){wall=id;return}
    if(kind==='rug'){const g=new T.Group(),c=RUG[id];c.forEach((k,i)=>{const r=1-i/c.length;const o=mesh(geo('rug',()=>new T.CylinderGeometry(1,1,.04,48)),matte(k,1),V(0,.02+i*.012,0),g);o.scale.set(r*2.6,1,r*1.7);o.castShadow=false});g.position.set(0,FY,.2);world.add(g);room.items.rug=g;return}
    if(!FURN[id])return;const g=new T.Group();FURN[id](g);const[u,z,s]=SPOT[kind];if(kind==='bed')g.rotation.y=.35;room.items[kind]=put(g,u,z,s,{y:FY,fur:1});
  });
  if(room.tex!==wall){room.tex=wall;if(room.wall.material.map)room.wall.material.map.dispose();room.wall.material.map=wallTex(wall);room.wall.material.needsUpdate=true}
  layout();
}
function nudge(kind){const e=room&&room.items[kind];if(e&&e.o)e.hop=1}

/* ---------- 화면 크기, 배치 ---------- */
let W=1,H=1,dpr=1,maxDpr=Math.min(devicePixelRatio||1,2);
function halfW(z){const f=V(0,0,z).sub(cam.position).dot(cam.getWorldDirection(V()));return Math.max(1,f)*Math.tan(cam.fov*PI/360)*cam.aspect}
function layout(){
  const p=zoneName==='room'?PITCH.room:PITCH.def;cam.position.set(0,Math.sin(p)*20,Math.cos(p)*20);cam.lookAt(0,0,0);cam.aspect=W/H;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const small=clamp(cam.aspect/1.15,.62,1);
  for(const e of props){const x=e.u*halfW(e.z)*(e.fur||zoneName==='room'?.86:1.02),y=e.y!=null?e.y:groundY(x,e.z)-.05;e.x=x;e.o.position.set(x,y,e.z);e.o.scale.setScalar(e.s*(e.y!=null&&!e.fur&&zoneName!=='room'?1:small));e.y1=y;e.s1=e.o.scale.x}
}
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(dpr||maxDpr,maxDpr);renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);layout()}

/* ---------- 무대에 선 몬스터 ---------- */
const actors=new Map(),pool=[];
let look={x:0,y:0,on:0};
const ray=new T.Raycaster(),plane=new T.Plane(V(0,0,1),0),v2=new T.Vector2();
function toWorld(px,py,z=0){v2.set(px/W*2-1,1-py/H*2);ray.setFromCamera(v2,cam);plane.constant=-z;const o=V();return ray.ray.intersectPlane(plane,o)?o:V()}
const discG=()=>geo('disc',()=>{const p=[[.001,0],[.9,0],[.99,-.03],[1.02,-.09],[1,-.17],[.94,-.22],[.001,-.24]].map(([x,y])=>new T.Vector2(x,y)).reverse();return new T.LatheGeometry(p,64)});
const discB=()=>geo('discb',()=>{const p=[];for(let i=0;i<=14;i++){const t=i/14;p.push(new T.Vector2(Math.max(.001,.95*Math.pow(1-t,.55)+(i%2?.03:0)*(1-t)),-.18-t*.72))}return new T.LatheGeometry(p.reverse(),40)});
function makeActor(el){
  const key=`${el.dataset.i}|${el.dataset.st}|${el.dataset.wear||''}`;
  const hit=pool.findIndex(a=>a.key===key);let a;
  if(hit>=0)a=pool.splice(hit,1)[0];
  else{const o=el.dataset.egg?buildEgg(spec(el.dataset.i)):buildMonster(spec(el.dataset.i),+el.dataset.st||0,(el.dataset.wear||'').split(',').filter(Boolean));
    const root=new T.Group();root.add(o);const di=new T.Group(),a1=mesh(discG(),matte('#fff'),null,di),b1=mesh(discB(),matte('#fff'),null,di);a1.castShadow=b1.castShadow=false;root.add(di);a={key,o,root,di,a1,b1}}
  Object.assign(a,{el,t:Math.random()*6,sq:0,sv:0,open:0,happy:0,blink:2+Math.random()*3,jump:-1,no:-1,chew:-1,cls:'',lx:0,ly:0,arm:0,grow:.6});
  scene.add(a.root);return a;
}
let spec=i=>MONS[0];
function freeActor(a){scene.remove(a.root);pool.push(a);while(pool.length>8){const d=pool.shift();d.o.traverse(m=>{if(m.isMesh&&m.geometry.type==='TubeGeometry')m.geometry.dispose()})}}
function syncActors(){
  const els=document.querySelectorAll('.screen.on .m3');const seen=new Set(els);
  for(const[e,a]of actors)if(!seen.has(e)||a.key!==`${e.dataset.i}|${e.dataset.st}|${e.dataset.wear||''}`){freeActor(a);actors.delete(e)}
  els.forEach(e=>{if(!actors.has(e))actors.set(e,makeActor(e))});
}
function updateActor(a,dt){
  const r=a.el.getBoundingClientRect();
  if(r.bottom<-80||r.top>H+80||!r.width){a.root.visible=false;return}a.root.visible=true;
  const base=toWorld(r.left+r.width/2,r.bottom-r.height*.12),top=toWorld(r.left+r.width/2,r.top);
  const u=a.o.userData,c=a.el.classList,sc=(top.y-base.y)/2.55;
  a.root.position.copy(base);a.root.scale.setScalar(sc);
  a.root.rotation.y=-Math.atan2(base.x,20)*.6*-1;a.root.rotation.x=.04;
  const nodisc=a.el.dataset.disc==='0';a.di.visible=!nodisc;
  if(!nodisc){const z=ZONE[zoneName];a.a1.material=matte(z.disc[0]);a.b1.material=matte(z.disc[1]);a.di.scale.set(1.32,1,1.18)}
  // 상태 변화
  const on=n=>c.contains(n),edge=n=>on(n)&&!a.cls.includes(' '+n+' ');
  if(edge('chomp')){a.chew=0;a.sv-=5}if(edge('jump')||edge('petted')){a.jump=0;a.sv-=4}if(edge('no')){a.no=0}if(edge('evolve')){a.evo=0}
  if(edge('happy'))a.arm=1.6;
  a.cls=' '+[...c].join(' ')+' ';a.t+=dt;
  // 말랑말랑 스프링
  a.sv+=(-a.sq*170-a.sv*9)*dt;a.sq=clamp(a.sq+a.sv*dt,-.38,.4);
  a.grow+=(1-a.grow)*Math.min(1,dt*7);
  let y=0,rz=0;
  if(a.jump>=0){a.jump+=dt;const T1=.62,n=Math.floor(a.jump/T1),f=a.jump/T1-n;y=Math.sin(f*PI)*(n?.3:.5);if(n!==a.jn){a.jn=n;if(n)a.sv-=5}if(n>=2)a.jump=-1}
  if(a.no>=0){a.no+=dt;rz=Math.sin(a.no*22)*.13*Math.max(0,1-a.no/.6);if(a.no>.6)a.no=-1}
  const br=calm?0:Math.sin(a.t*2.3)*.018,s=a.sq+br;
  u.g.scale.set(1-s*.55,1+s,1-s*.55);u.g.position.y=y;u.g.rotation.z=rz+(calm?0:Math.sin(a.t*1.15)*.022);
  // 눈길
  let tx=0,ty=0;if(look.on){tx=clamp((look.x-(r.left+r.width/2))/(W*.4),-1,1);ty=clamp(((r.top+r.height*.45)-look.y)/(H*.4),-1,1)}else if(!calm){tx=Math.sin(a.t*.55)*.5;ty=Math.sin(a.t*.37)*.25}
  a.lx+=(tx-a.lx)*Math.min(1,dt*8);a.ly+=(ty-a.ly)*Math.min(1,dt*8);
  u.g.rotation.y=a.lx*.32+(u.egg?a.t*.0:0);u.g.rotation.x=-a.ly*.1;
  let open=on('open')?1:0;if(a.chew>=0){a.chew+=dt;open=.25+.6*Math.abs(Math.sin(a.chew*13));if(a.chew>.85)a.chew=-1}else if(on('happy')&&!open)open=.62;
  a.open+=(open-a.open)*Math.min(1,dt*(a.chew>=0?30:14));
  if(!u.egg){
    const op=a.open;u.inn.visible=op>.1;u.smile.visible=op<=.1;u.inn.scale.set(.72+.42*op,.25+.95*op,1);
    const hp=on('happy')&&!on('open');a.blink-=dt;if(a.blink<-.13)a.blink=2+Math.random()*3.5;const bl=a.blink<0?.08:1;
    u.eyes.forEach(e=>{e.op.visible=!hp;e.ha.visible=hp;e.op.scale.y=bl;e.pu.position.set(a.lx*e.r*.2,a.ly*e.r*.18,0);if(e.brow)e.brow.visible=!hp});
    a.arm=Math.max(0,a.arm-dt);const wv=a.arm>0?1:0;
    u.arms.forEach(m=>{const k=m.userData.s;m.rotation.z=lerp(m.rotation.z,k*(wv?2.1+Math.sin(a.t*17)*.35:on('open')?1.3:.08+Math.sin(a.t*2.3)*.06),Math.min(1,dt*14))});
  }
  u.anim.forEach(o=>{const q=o.userData;if(q.spin)o.rotation.y+=dt*1.4;if(q.spinY)o.rotation.y+=dt*q.spinY;if(q.flap)o.rotation.y=q.flap*(.25+Math.sin(a.t*(a.arm?16:4))*.32);if(q.sway)o.rotation.z=q.rz0+Math.sin(a.t*2+q.sway)*.06;if(q.flick)o.scale.set(1+Math.sin(a.t*11)*.04,1+Math.sin(a.t*9)*.09,1);if(q.bob)o.position.y=q.y0+Math.sin(a.t*1.6)*.05});
  let k=u.size*a.grow;
  if(a.evo>=0){a.evo+=dt;a.o.rotation.y=a.evo*a.evo*9;k*=1+Math.sin(a.evo*20)*.05*a.evo;if(a.evo>1.55){a.evo=-1;a.o.rotation.y=0;const d=a.el.dataset;d.st=d.next;a.el.classList.remove('evolve')}}else a.o.rotation.y=0;
  a.o.scale.setScalar(k);
}
/* ---------- 작은 그림(도감, 열매) ---------- */
const tScene=new T.Scene(),tCam=new T.PerspectiveCamera(24,1,.1,50);tScene.environment=envTex;tScene.environmentIntensity=.75;
{const l=new T.DirectionalLight('#fff3e0',2);l.position.set(-4,8,9);tScene.add(l,new T.HemisphereLight('#fff','#c9b8a8',.7))}
tCam.position.set(0,1.7,8.2);tCam.lookAt(0,1.13,0);
const thumbs=new Map(),want=[];
function drawThumb(key){
  const px=Math.min(320,Math.floor(Math.min(W,H)*dpr)),[t,i,st,wear]=key.split('|');let o;
  if(t==='f'){o=buildFruit(+i);tCam.position.set(0,1.45,6);tCam.lookAt(0,1.12,0)}
  else{o=t==='e'?buildEgg(spec(i)):buildMonster(spec(i),+st,(wear||'').split(',').filter(Boolean));const u=o.userData;o.scale.setScalar(u.size*.98);if(!u.egg){u.inn.visible=false;o.rotation.y=-.22}tCam.position.set(0,1.75,st==='2'?9.8:8.4);tCam.lookAt(0,st==='2'?1.36:1.18,0)}
  tScene.add(o);
  const pr=renderer.getPixelRatio();renderer.setPixelRatio(1);renderer.setViewport(0,0,px,px);renderer.setScissor(0,0,px,px);renderer.setScissorTest(true);
  renderer.setClearColor(0,0);renderer.shadowMap.autoUpdate=false;renderer.clear();renderer.render(tScene,tCam);renderer.shadowMap.autoUpdate=true;
  const c=document.createElement('canvas');c.width=c.height=px;c.getContext('2d').drawImage(canvas,0,canvas.height-px,px,px,0,0,px,px);
  renderer.setScissorTest(false);renderer.setPixelRatio(pr);renderer.setViewport(0,0,W,H);
  tScene.remove(o);thumbs.set(key,c);return c;
}
function paint(el){const k=el.dataset.k;let c=thumbs.get(k);if(!c)c=drawThumb(k);el.width=c.width;el.height=c.height;el.getContext('2d').drawImage(c,0,0);el.dataset.ok='1'}
function paintThumbs(max){let n=0;for(const el of document.querySelectorAll('canvas.th:not([data-ok])')){const had=thumbs.has(el.dataset.k);paint(el);if(!had&&++n>=max)break}}

/* ---------- 그리기 ---------- */
let last=0,slow=0,frames=0;
const dm=new T.Object3D();
function tick(now){
  requestAnimationFrame(tick);if(document.hidden)return;
  const raw=(now-last)/1000;last=now;if(raw<=0)return;const dt=Math.min(.05,raw);step(dt);
  // 느린 기기에서는 화질을 조금씩 낮춤
  if(++frames>40){slow=lerp(slow,raw<.25?raw:slow,.05);if(slow>.03&&frames>110){frames=41;slow=.02;if(dpr>1){dpr=Math.max(1,dpr-.35);renderer.setPixelRatio(dpr);renderer.setSize(W,H,false)}else if(renderer.shadowMap.enabled&&sun.castShadow){sun.castShadow=false}else if(dpr>.7){dpr=.7;renderer.setPixelRatio(dpr);renderer.setSize(W,H,false)}}}
}
let clock=0;
function step(dt){
  clock+=dt;
  if(!zoneName)return;
  syncActors();for(const a of actors.values())updateActor(a,dt);
  if(!calm)for(const e of props){e.t+=dt;
    if(e.sway)e.o.rotation.z=Math.sin(e.t*1.1)*.09;
    if(e.spin)e.o.rotation.y+=dt*e.spin;
    if(e.swim){const hw=halfW(e.z)+1.5,x=((e.t*e.swim*2+hw)%(hw*2))-hw;e.o.position.set(x,e.y1+Math.sin(e.t*1.6)*.25,e.z)}
    if(e.drift){const hw=halfW(e.z)+3;let x=e.o.position.x+dt*e.drift;if(x>hw)x=-hw;e.o.position.x=x}
    if(e.hop){e.hop=Math.max(0,e.hop-dt*1.6);e.o.position.y=e.y1+Math.abs(Math.sin(e.hop*PI*2))*.7*e.hop;e.o.rotation.z=Math.sin(e.hop*16)*.12*e.hop}
  }
  const im=parts.mesh;if(im){parts.d.forEach((p,i)=>{if(!calm)p.y+=p.v*dt;p.t+=dt;if(p.y>8)p.y=-5;if(p.y<-5.5)p.y=8;const tw=p.v===0?.6+.4*Math.sin(p.t*2):1;dm.position.set((p.u+(p.s?((p.t*.06)%2):0)>1?p.u-2+((p.t*.06)%2)*p.s:p.u+((p.t*.06)%2)*p.s)*halfW(p.z)+Math.sin(p.t)*.18,p.y,p.z);dm.scale.setScalar(p.r*tw);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)});im.instanceMatrix.needsUpdate=true}
  paintThumbs(1);
  renderer.setClearColor(0,0);renderer.render(scene,cam);
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault()});
addEventListener('resize',resize);
addEventListener('pointermove',e=>{look={x:e.clientX,y:e.clientY,on:1}});
addEventListener('pointerdown',e=>{look={x:e.clientX,y:e.clientY,on:1}});
addEventListener('pointerup',()=>setTimeout(()=>look.on=0,900));
dpr=maxDpr;resize();requestAnimationFrame(tick);
return{ok:true,setZone,furnish,nudge,step,info:()=>({calls:renderer.info.render.calls,tris:renderer.info.render.triangles,dpr,geos:renderer.info.memory.geometries}),
  setSpec:f=>{spec=f},
  floor:()=>(1-V(0,FY,0).project(cam).y)/2*H,
  mouth(el){const a=actors.get(el);if(!a||!a.o.userData.mouth)return null;const p=a.o.userData.mouth.getWorldPosition(V()).project(cam);return{x:(p.x+1)/2*W,y:(1-p.y)/2*H}}};
})();
