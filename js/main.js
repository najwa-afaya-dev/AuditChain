/* ---------- 1. Hero : bouclier 3D, désintégration et animations au scroll ---------- */
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const host=document.getElementById('scene');
document.fonts.ready.then(start).catch(start);

function start(){
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
host.appendChild(renderer.domElement);
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(38,1,.1,100);

/* studio environment for metal reflections */
const envS=new THREE.Scene(); envS.background=new THREE.Color(0x020002);
const strip=(c,s,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(s),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);envS.add(m)};
strip(0xfff1e6,3.2,14,3,0,9,2);strip(0xc0101e,5,3,12,-9,0,3);strip(0xc0101e,4,3,12,9,0,-2);strip(0xffe8dc,1.2,10,2,0,-2,9);strip(0x9a0612,2.5,16,2,0,-8,0);strip(0xffffff,1.6,2,10,-5,2,8);
const pm=new THREE.PMREMGenerator(renderer); scene.environment=pm.fromScene(envS,.02).texture;

scene.add(new THREE.AmbientLight(0x140306,.9));
const key=new THREE.DirectionalLight(0xfff0e6,1.35);key.position.set(-4,6,6);scene.add(key);
const rimL=new THREE.DirectionalLight(0xb0081a,2.4);rimL.position.set(-6,1,-3);scene.add(rimL);const rimR=rimL.clone();rimR.position.set(6,.5,-3);scene.add(rimR);
const redL=new THREE.PointLight(0xd10f22,2.2,16);redL.position.set(0,-2,2.5);scene.add(redL);

const root=new THREE.Group();scene.add(root);
const RED=0xc8101e;
const glowMat=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:2});

/* shield — dark titanium, brushed, physically shaded */
function shieldShape(k){const s=new THREE.Shape();
s.moveTo(0,1.7*k);s.lineTo(1.35*k,1.3*k);s.lineTo(1.35*k,.1*k);
s.bezierCurveTo(1.35*k,-.8*k,.7*k,-1.4*k,0,-1.8*k);
s.bezierCurveTo(-.7*k,-1.4*k,-1.35*k,-.8*k,-1.35*k,.1*k);s.lineTo(-1.35*k,1.3*k);s.closePath();return s}
function brushed(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#8a8a8a';x.fillRect(0,0,512,512);
for(let i=0;i<1800;i++){const g=100+Math.random()*110|0;x.strokeStyle=`rgba(${g},${g},${g},${.08+Math.random()*.25})`;x.lineWidth=Math.random()*1.4+.2;const y=Math.random()*512,l=60+Math.random()*340,sx=Math.random()*512;x.beginPath();x.moveTo(sx,y);x.lineTo(sx+l,y+(Math.random()-.5)*2);x.stroke()}
for(let i=0;i<40;i++){x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=.6;const sx=Math.random()*512,sy=Math.random()*512;x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+(Math.random()-.5)*160,sy+(Math.random()-.5)*160);x.stroke()}
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.2,1.2);t.anisotropy=8;return t}
const brush=brushed();
const ti=new THREE.MeshStandardMaterial({color:0x565b63,metalness:1,roughness:.8,roughnessMap:brush,bumpMap:brush,bumpScale:.8,envMapIntensity:1.1});
const tiDark=new THREE.MeshStandardMaterial({color:0x2a2d33,metalness:1,roughness:.9,roughnessMap:brush,bumpMap:brush,bumpScale:1.2});
const chrome=new THREE.MeshStandardMaterial({color:0x34373d,metalness:1,roughness:.16,envMapIntensity:1.4,emissive:0x2a0206,emissiveIntensity:.35});
const steel=new THREE.MeshStandardMaterial({color:0x8a8f99,metalness:1,roughness:.2,envMapIntensity:1.3});
const ext=(sh,d,bt,bs)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:bt,bevelSize:bs,bevelSegments:5,curveSegments:40});g.center();return g};
const outer=new THREE.Mesh(ext(shieldShape(1),.34,.12,.1),ti);
const rs=shieldShape(.93);rs.holes.push(new THREE.Path(shieldShape(.86).getPoints(60)));
const frame=new THREE.Mesh(ext(rs,.1,.03,.025),chrome);frame.position.z=.33;
const plate=new THREE.Mesh(ext(shieldShape(.84),.05,.025,.02),tiDark);plate.position.z=.32;
const pts=shieldShape(.86).getPoints(48).map(p=>new THREE.Vector3(p.x,p.y-.045,0));
const inlay=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),240,.016,8,true),new THREE.MeshBasicMaterial({color:0xa80c18}));inlay.position.z=.4;
const shield=new THREE.Group();shield.add(outer,frame,plate,inlay);
[[1.3,.85],[-1.3,.85],[1.3,-.25],[-1.3,-.25],[.72,1.42],[-.72,1.42]].forEach(([x,y])=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.05,18),chrome);b.rotation.x=Math.PI/2;b.position.set(x,y-.05,.31);shield.add(b)});
/* medallion + contact shadow so the lock sits in the shield */
const med=new THREE.Mesh(new THREE.CylinderGeometry(.82,.86,.1,64),tiDark);med.rotation.x=Math.PI/2;med.position.set(0,-.05,.4);
const medRing=new THREE.Mesh(new THREE.TorusGeometry(.84,.03,12,96),chrome);medRing.position.set(0,-.05,.45);
const medInlay=new THREE.Mesh(new THREE.TorusGeometry(.7,.008,8,96),new THREE.MeshBasicMaterial({color:0xa80c18}));medInlay.position.set(0,-.05,.452);
const ac=document.createElement('canvas');ac.width=ac.height=128;const ax=ac.getContext('2d'),ag=ax.createRadialGradient(64,64,6,64,64,64);ag.addColorStop(0,'rgba(0,0,0,.95)');ag.addColorStop(.55,'rgba(0,0,0,.5)');ag.addColorStop(1,'rgba(0,0,0,0)');ax.fillStyle=ag;ax.fillRect(0,0,128,128);
const ao=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(ac),transparent:true,depthWrite:false,opacity:.75}));ao.position.set(.06,-.14,.458);
shield.add(med,medRing,medInlay,ao);

/* padlock — polished dark chrome, steel shackle, detailed keyhole */
const lockMat=chrome;
function rr(w,h,r){const q=new THREE.Shape();q.moveTo(-w+r,-h);q.lineTo(w-r,-h);q.quadraticCurveTo(w,-h,w,-h+r);q.lineTo(w,h-r);q.quadraticCurveTo(w,h,w-r,h);q.lineTo(-w+r,h);q.quadraticCurveTo(-w,h,-w,h-r);q.lineTo(-w,-h+r);q.quadraticCurveTo(-w,-h,-w+r,-h);return q}
const h=.4,lockG=new THREE.Group();
const body=new THREE.Mesh(new THREE.ExtrudeGeometry(rr(.5,h,.09),{depth:.24,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:5}),chrome);
const shackle=new THREE.Mesh(new THREE.TorusGeometry(.3,.08,18,48,Math.PI),steel);shackle.position.set(0,h,.12);
lockG.add(body,shackle);
[-.3,.3].forEach(x=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.2,18),steel);l.position.set(x,h,.12);lockG.add(l)});
const face=new THREE.Mesh(new THREE.ExtrudeGeometry(rr(.4,.3,.06),{depth:.02,bevelEnabled:true,bevelThickness:.015,bevelSize:.012,bevelSegments:2}),ti);face.position.set(0,-.02,.29);
const blk=new THREE.MeshBasicMaterial({color:0x020102});
const kc=new THREE.Mesh(new THREE.CircleGeometry(.08,32),blk);kc.position.set(0,.06,.337);
const ks=new THREE.Shape();ks.moveTo(-.032,.05);ks.lineTo(.032,.05);ks.lineTo(.058,-.2);ks.lineTo(-.058,-.2);ks.closePath();
const kt=new THREE.Mesh(new THREE.ShapeGeometry(ks),blk);kt.position.z=.337;
const kb=new THREE.Mesh(new THREE.TorusGeometry(.098,.014,10,40),steel);kb.position.set(0,.06,.337);
lockG.add(face,kc,kt,kb);
lockG.position.set(0,-.05,.5);lockG.scale.setScalar(1.15);shield.add(lockG);
root.add(shield);

/* orbital rings — deep red trails */
const orbit=new THREE.Group();root.add(orbit);const rings=[];
[[2.75,.014,1.2,.3,.25],[2.35,.01,.5,-.9,-.35],[3.15,.009,-.3,1.1,.18]].forEach(([R,t,rx,ry,sp])=>{
const m=new THREE.Mesh(new THREE.TorusGeometry(R,t,8,260),new THREE.MeshBasicMaterial({color:0x9c0f1b}));
m.rotation.set(rx,ry,0);m.userData.sp=sp;orbit.add(m);rings.push(m);
m.add(new THREE.Mesh(new THREE.TorusGeometry(R,t*4,8,260),glowMat(0xc0101e,.035)));
[[1.2,.5],[.5,.85]].forEach(([len,o],j)=>{const a=new THREE.Mesh(new THREE.TorusGeometry(R,t*(j?1.8:2.6),8,80,len),glowMat(0xff2a38,o));a.rotation.z=j*Math.PI;m.add(a)})});

/* pedestal */
const props=new THREE.Group();root.add(props);
const ped=new THREE.Group();ped.position.y=-2.75;
const dark=new THREE.MeshStandardMaterial({color:0x15161a,metalness:1,roughness:.35});
ped.add(new THREE.Mesh(new THREE.CylinderGeometry(3.1,3.4,.3,64),dark));
const top=new THREE.Mesh(new THREE.CylinderGeometry(1.7,2.1,.25,64),dark);top.position.y=.25;ped.add(top);
[[3.05,.04,.18],[2.2,.03,.4],[1.35,.035,.4]].forEach(([R,t,y])=>{const t1=new THREE.Mesh(new THREE.TorusGeometry(R,t,8,120),new THREE.MeshBasicMaterial({color:RED}));t1.rotation.x=Math.PI/2;t1.position.y=y;ped.add(t1)});
const disc=new THREE.Mesh(new THREE.CircleGeometry(1.3,48),glowMat(RED,.32));disc.rotation.x=-Math.PI/2;disc.position.y=.42;ped.add(disc);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.25,3.1,40,1,true),glowMat(RED,.05));beam.position.y=2;ped.add(beam);
props.add(ped);
const rockM=new THREE.MeshStandardMaterial({color:0x0d0d10,metalness:.6,roughness:.7,flatShading:true});
[[-4.6,-2.9,-1,1.2],[-3.3,-3.1,.8,.7],[4.8,-2.8,-.6,1.4],[3.5,-3.2,1,.6],[0,-3.3,-3,1.6]].forEach(([x,y,z,s],i)=>{
const m=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),rockM);m.position.set(x,y,z);m.rotation.set(i,i*2,0);m.scale.y=.7;props.add(m);
const v=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,40),new THREE.LineBasicMaterial({color:0x8a0c18,transparent:true,opacity:.55}));m.add(v)});

/* holographic panels */
function panel(draw){const c=document.createElement('canvas');c.width=640;c.height=400;const x=c.getContext('2d');
x.fillStyle='rgba(22,2,6,.5)';x.strokeStyle='rgba(200,24,38,.85)';x.lineWidth=3;x.beginPath();x.roundRect?x.roundRect(6,6,628,388,26):x.rect(6,6,628,388);x.fill();x.stroke();const gl=x.createLinearGradient(0,0,0,400);gl.addColorStop(0,'rgba(255,255,255,.12)');gl.addColorStop(.3,'rgba(255,255,255,0)');x.fillStyle=gl;x.fillRect(12,12,616,150);
draw(x);const t=new THREE.CanvasTexture(c);t.anisotropy=4;
return new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.5),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:2}))}
const panels=new THREE.Group();root.add(panels);
const pMap=panel(x=>{[[.22,.4,.12,.16],[.3,.7,.06,.14],[.5,.3,.05,.08],[.5,.58,.07,.15],[.68,.38,.16,.13],[.82,.74,.05,.05]].forEach(([a,b,rx,ry])=>{
for(let i=50;i<600;i+=11)for(let j=70;j<340;j+=11){const dx=(i/640-a)/rx,dy=((j-30)/340-b)/ry;if(dx*dx+dy*dy<1){x.fillStyle=`rgba(255,40,56,${.4+Math.random()*.6})`;x.fillRect(i,j,5,5)}}})});
const pBars=panel(x=>{x.fillStyle='rgba(255,60,74,.9)';for(let i=0;i<22;i++){const hh=40+Math.abs(Math.sin(i*1.7)*180)+i*4;x.fillRect(50+i*24,340-hh,14,hh)}x.fillStyle='rgba(255,255,255,.25)';x.fillRect(50,350,540,3)});
const pCheck=panel(x=>{x.font='600 38px Sora,Arial,sans-serif';x.textBaseline='middle';['Scan Completed','No Critical Vulnerabilities','System Secure'].forEach((s,i)=>{const y=110+i*85;
x.strokeStyle='#ff2a3a';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(44,y);x.lineTo(62,y+18);x.lineTo(92,y-20);x.stroke();x.fillStyle='#f1f3f6';x.fillText(s,120,y)})});
const pCode=panel(x=>{x.strokeStyle='#ff2a3a';x.lineWidth=14;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(250,120);x.lineTo(190,185);x.lineTo(250,250);x.moveTo(390,120);x.lineTo(450,185);x.lineTo(390,250);x.moveTo(335,110);x.lineTo(305,260);x.stroke();
x.fillStyle='rgba(255,60,74,.9)';for(let i=0;i<14;i++)x.fillRect(330+i*18,340-(20+Math.abs(Math.sin(i))*50),10,20+Math.abs(Math.sin(i))*50)});
const defs=[[pMap,-2.5,1.9,-.5,.4,1.05],[pBars,-2.9,-.9,.3,.32,.95],[pCheck,3.1,1.6,.1,-.38,1.1],[pCode,3.0,-1.0,.3,-.3,.8]];
const pm2=defs.map(([m,x,y,z,ry,s],i)=>{m.position.set(x,y,z);m.rotation.y=ry;m.rotation.z=(i%2?1:-1)*.04;m.scale.setScalar(s);m.userData={y,ry,ph:i*1.7,x};panels.add(m);return m});

/* particles */
const N=520,pg=new THREE.BufferGeometry(),pp=new Float32Array(N*3),pv=new Float32Array(N);
for(let i=0;i<N;i++){pp[i*3]=(Math.random()-.5)*16;pp[i*3+1]=(Math.random()-.5)*9;pp[i*3+2]=(Math.random()-.5)*7;pv[i]=.1+Math.random()*.4}
pg.setAttribute('position',new THREE.BufferAttribute(pp,3));
const sc=document.createElement('canvas');sc.width=sc.height=32;const sx=sc.getContext('2d'),gr=sx.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,120,100,1)');gr.addColorStop(.3,'rgba(190,16,28,.7)');gr.addColorStop(1,'rgba(120,0,10,0)');sx.fillStyle=gr;sx.fillRect(0,0,32,32);
const parts=new THREE.Points(pg,new THREE.PointsMaterial({size:.055,map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xc8101e,opacity:.8}));
scene.add(parts);

/* post: bloom */
let composer=null,bloom=null;
if(THREE.EffectComposer&&THREE.UnrealBloomPass){composer=new THREE.EffectComposer(renderer);composer.addPass(new THREE.RenderPass(scene,camera));
bloom=new THREE.UnrealBloomPass(new THREE.Vector2(512,512),.45,.5,.22);composer.addPass(bloom)}

/* ===== disintegration: shader dissolve on the real meshes + surface-sampled 3D particles ===== */
const uD={value:0},uInv={value:new THREE.Matrix4()};
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float dv(vec3 p){float n=vn(p*3.1)*.65+vn(p*7.3)*.35;n=n*.72+(1.-clamp((p.y+1.9)/3.8,0.,1.))*.28;return smoothstep(.12,.88,n);}`;
const patched=new Set();
function patch(mt){if(patched.has(mt))return;patched.add(mt);mt.onBeforeCompile=sh=>{sh.uniforms.uD=uD;sh.uniforms.uInv=uInv;
sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uInv;varying vec3 vSP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSP=(uInv*modelMatrix*vec4(transformed,1.)).xyz;');
sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uD;varying vec3 vSP;\n'+NOISE).replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat dvv=dv(vSP);float dth=uD*1.6;if(uD>0.&&dvv<dth)discard;').replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(uD>0.)gl_FragColor.rgb+=vec3(.8,.04,.07)*(1.-smoothstep(0.,.07,dvv-dth));')}}
shield.traverse(o=>{if(o.isMesh&&o!==ao)patch(o.material)});

const NP=innerWidth<760?5200:10000;
root.updateMatrixWorld(true);
const qInv=new THREE.Matrix4().copy(shield.matrixWorld).invert();
const qT=[],qCum=[];let qTot=0;
const qa=new THREE.Vector3(),qb=new THREE.Vector3(),qc=new THREE.Vector3(),qn=new THREE.Vector3(),qe=new THREE.Vector3(),qf=new THREE.Vector3();
shield.traverse(o=>{if(!o.isMesh||o===ao)return;const g=o.geometry,ps=g.attributes.position,ix=g.index,mm=new THREE.Matrix4().multiplyMatrices(qInv,o.matrixWorld),nt=(ix?ix.count:ps.count)/3;
for(let i=0;i<nt;i++){const i0=ix?ix.getX(i*3):i*3,i1=ix?ix.getX(i*3+1):i*3+1,i2=ix?ix.getX(i*3+2):i*3+2;
qa.fromBufferAttribute(ps,i0).applyMatrix4(mm);qb.fromBufferAttribute(ps,i1).applyMatrix4(mm);qc.fromBufferAttribute(ps,i2).applyMatrix4(mm);
qn.crossVectors(qe.subVectors(qb,qa),qf.subVectors(qc,qa));const ar=qn.length()*.5;if(ar<1e-6)continue;qn.normalize();
qTot+=ar;qCum.push(qTot);qT.push([qa.x,qa.y,qa.z,qb.x,qb.y,qb.z,qc.x,qc.y,qc.z,qn.x,qn.y,qn.z,o.material])}});
const PP=new Float32Array(NP*3),PN=new Float32Array(NP*3),PR=new Float32Array(NP*4),PZ=new Float32Array(NP),PC=new Float32Array(NP*3),PE=new Float32Array(NP);
for(let i=0;i<NP;i++){const r=Math.random()*qTot;let lo=0,hi=qCum.length-1;while(lo<hi){const md=(lo+hi)>>1;if(qCum[md]<r)lo=md+1;else hi=md}
const tr=qT[lo];let u=Math.random(),v=Math.random();if(u+v>1){u=1-u;v=1-v}const w=1-u-v;
const x=tr[0]*w+tr[3]*u+tr[6]*v,y=tr[1]*w+tr[4]*u+tr[7]*v,z=tr[2]*w+tr[5]*u+tr[8]*v;
let nx=tr[9],ny=tr[10],nz=tr[11];if(nx*x+ny*y+nz*z<0){nx=-nx;ny=-ny;nz=-nz}
PP.set([x,y,z],i*3);PN.set([nx,ny,nz],i*3);PR.set([Math.random(),Math.random(),Math.random(),Math.random()],i*4);PZ[i]=.016+Math.random()*.034;
const mt=tr[12],red=(mt.isMeshBasicMaterial&&mt.color.r>.4&&mt.color.g<.1)||Math.random()<.26;
if(red){const b=.7+Math.random()*.55;PC.set([.82*b,.05*b,.08*b],i*3);PE[i]=1}else{const b=.9+Math.random()*1.6,q=mt.color;PC.set([q.r*b+.05,q.g*b+.05,q.b*b+.05],i*3);PE[i]=0}}
const pg2=new THREE.BufferGeometry();
[['position',PP,3],['aNorm',PN,3],['aR',PR,4],['aSize',PZ,1],['aCol',PC,3],['aEm',PE,1]].forEach(([n,a,k])=>pg2.setAttribute(n,new THREE.BufferAttribute(a,k)));
const partMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uD,uPx:{value:700},uT:{value:0}},
vertexShader:`attribute vec3 aNorm;attribute vec4 aR;attribute float aSize;attribute vec3 aCol;attribute float aEm;
uniform float uD,uPx,uT;varying vec3 vC;varying float vA,vE;
${NOISE}
void main(){float v=dv(position);float th=uD*1.6;float u=clamp((th-v+.04)/.55,0.,1.);float act=step(.0001,u);float e=u*u*(3.-2.*u);
vec3 dir=normalize(aNorm*.55+(aR.xyz-.5)*1.6+vec3(0.,.25,0.));vec3 rad=normalize(position+vec3(.001))*.5;float dist=1.2+aR.w*3.6;
vec3 p=position+(dir+rad)*dist*e*.9;float a=e*(aR.x-.5)*2.2;float cs=cos(a),sn=sin(a);p.xz=mat2(cs,-sn,sn,cs)*p.xz;
p.y+=sin(uT*1.3+aR.z*6.28)*.05*e-e*e*.4*aR.w;
vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
gl_PointSize=act*aSize*(1.-smoothstep(.65,1.,u)*.85)*uPx/-mv.z;vC=aCol;vE=aEm;vA=act*(1.-smoothstep(.75,1.,u));}`,
fragmentShader:`varying vec3 vC;varying float vA,vE;
void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(vE>.5&&d>.5)discard;float soft=smoothstep(.5,.15,d);
float lit=.75+.6*(-c.x*.6-c.y*.6);vec3 col=vE>.5?vC*(.6+.5*soft)+vec3(.7,.03,.06)*.25*soft:vC*lit;
gl_FragColor=vec4(col,vA*(vE>.5?soft:1.));}`});
const dust=new THREE.Points(pg2,partMat);dust.frustumCulled=false;dust.visible=false;shield.add(dust);
const ringM=[];orbit.traverse(o=>{if(o.isMesh){o.material.transparent=true;ringM.push([o.material,o.material.opacity])}});

/* state, layout, input */
const S={intro:reduce?1:0,p:0,cards:1,d:0};
let L={x:2.2,y:.15,sc:1,z:10},F={z:8.5,sc:1.1,y:.6,sp:1.3};
const m={x:0,y:0,tx:0,ty:0};
addEventListener('pointermove',e=>{if(reduce)return;m.tx=e.clientX/innerWidth*2-1;m.ty=-(e.clientY/innerHeight*2-1)},{passive:true});
let still=0;const eco=document.getElementById('ecosystem');
function size(){still=0;const W=host.clientWidth,H=host.clientHeight,a=W/H;renderer.setSize(W,H);composer&&composer.setSize(W,H);bloom&&bloom.setSize(W,H);
camera.aspect=a;camera.updateProjectionMatrix();
if(a<.9)L={x:0,y:1.15,sc:.58,z:11};else if(a<1.4)L={x:1.5,y:.1,sc:.8,z:10.5};else L={x:2.2,y:.15,sc:1,z:10};
/* final (stage 3) pose: viewport-centred, sized from the camera frustum so it is exactly centred at any aspect */
const tn=Math.tan(camera.fov*Math.PI/360),sc=L.sc*1.1,narrow=a<.9;
const vis=Math.max(3.6*sc/(narrow?.46:.58),2.8*sc/(narrow?.62:.5)/a),D=vis/2/tn;
F={z:D,sc:sc,y:(narrow?.2:.22)*(vis/2),sp:narrow?1.05:1.35};partMat.uniforms.uPx.value=renderer.getPixelRatio()*H/(2*tn)}
addEventListener('resize',size);size();

const clock=new THREE.Clock();let run=true;
document.addEventListener('visibilitychange',()=>{run=!document.hidden;if(run)clock.getDelta()});
(function loop(){requestAnimationFrame(loop);if(!run||(eco&&eco.getBoundingClientRect().top<=2))return; /* hero fully covered: skip rendering */
if(reduce&&still++>5)return; /* reduced motion: static image */
const t=clock.getElapsedTime(),dt=Math.min(clock.getDelta(),.05)||.016;
m.x+=(m.tx-m.x)*.05;m.y+=(m.ty-m.y)*.05;
const P=S.p,spr=1+(F.sp-1)*P;
root.position.set(L.x*(1-P),L.y+(F.y-L.y)*P,0);root.scale.setScalar(L.sc+(F.sc-L.sc)*P);props.position.y=-P*5.5;props.visible=P<.995;
camera.position.set(m.x*.9,.45+m.y*.55,L.z+(F.z-L.z)*P+(1-S.intro)*5);camera.lookAt(L.x*.35*(1-P),(L.y+.1)*(1-P),0);
const k=reduce?0:1;
shield.rotation.y=Math.sin(t*.35)*.6*k+m.x*.3;shield.rotation.x=-m.y*.12;shield.position.y=Math.sin(t*.9)*.09*k;
lockMat.emissiveIntensity=.35+Math.sin(t*2.2)*.1*k;redL.intensity=2.2+Math.sin(t*2.2)*.3*k;
const cd=S.cards,dd=S.d,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
panels.visible=cd>.004;pm2.forEach(q=>q.material.opacity=cd);
root.updateMatrixWorld(true);uInv.value.copy(shield.matrixWorld).invert();uD.value=dd;partMat.uniforms.uT.value=t;dust.visible=dd>0&&dd<.995;
const ro=1-sm(.3,.85,dd);orbit.visible=ro>.003;orbit.scale.setScalar(1+.2*dd);ringM.forEach(q=>q[0].opacity=q[1]*ro);
ao.material.opacity=.75*(1-sm(0,.3,dd));redL.intensity*=1-sm(.4,.9,dd);
rings.forEach((r,i)=>{r.rotation.z+=r.userData.sp*dt*k;r.rotation.x+=Math.sin(t*.3+i)*.0007*k});
pm2.forEach(p=>{const u=p.userData;p.position.y=u.y+Math.sin(t*.8+u.ph)*.12*k+(1-cd)*.45;p.rotation.y=u.ry+m.x*.12;p.position.x=u.x*spr});
const a=pg.attributes.position;for(let i=0;i<N;i++){let y=a.array[i*3+1]+pv[i]*dt*k;if(y>4.6)y=-4.6;a.array[i*3+1]=y;a.array[i*3]+=Math.sin(t+i)*.0015*k}a.needsUpdate=true;
beam.material.opacity=.08+Math.sin(t*1.6)*.02*k;
composer?composer.render():renderer.render(scene,camera)})();

/* motion */
if(window.gsap){
if(!reduce){
gsap.from('#scene',{opacity:0,duration:1.6,ease:'power2.out'});
gsap.to(S,{intro:1,duration:2.6,ease:'expo.out'});
gsap.from('[data-in]',{y:26,opacity:0,duration:1,stagger:.14,delay:.5,ease:'power3.out'});
gsap.registerPlugin(ScrollTrigger);
gsap.set('.closing',{autoAlpha:0,y:36});
gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'.stage',start:'top top',end:'bottom bottom',scrub:.9,invalidateOnRefresh:true}})
.to(S,{p:1,ease:'power2.inOut',duration:.6},0)
.to(S,{cards:0,ease:'power1.out',duration:.2},0)
.to('.veil',{'--vl':0,duration:.5},.05)
.to('.hero-copy',{autoAlpha:0,y:-40,duration:.16},0)
.to('.closing',{autoAlpha:1,y:0,ease:'power2.out',duration:.2},.68)
.to({},{duration:.12},.88)
.to(S,{d:1,ease:'none',duration:.5},1)
.to('.closing',{autoAlpha:0,y:-30,ease:'power1.in',duration:.3},1.12)
.to({},{duration:.1},1.5)}
}
}
})();

/* ---------- 2. Our Security Ecosystem ---------- */
/* ===== Our Security Ecosystem ===== */
(function(){
const sec=document.getElementById('ecosystem');if(!sec)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage=sec.querySelector('.eco-stage'),host=sec.querySelector('.eco-core'),svg=sec.querySelector('.eco-links');
const slots=[...sec.querySelectorAll('.slot')],links=[...svg.querySelectorAll('g')];
/* E is driven by scroll; defaults are the finished state so nothing is ever stuck hidden */
const E={core:1,links:1};
let redraw=()=>{};
document.fonts.ready.then(init).catch(init);

function init(){
let three=null;
try{three=window.THREE&&build()}catch(e){console.warn('Ecosystem 3D unavailable',e)}
if(!three)svg.style.display='none';
motion();
}

function build(){
const small=innerWidth<700;
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.25:1.5));
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
renderer.outputEncoding=THREE.sRGBEncoding;
host.appendChild(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(28,1,.1,100);

/* softbox environment: neutral whites and pure reds only, so reflections never turn pink */
const env=new THREE.Scene();env.background=new THREE.Color(0x010101);
const box=(c,s,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(s),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
box(0xffffff,1.1,9,2,-3,9,3);box(0xff0600,2.4,3,9,-9,1,1);box(0xff0600,2,3,9,9,1,-1);box(0xffffff,.35,8,.6,2,2,10);box(0xff0600,1.2,12,2,0,-7,4);
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(env,.03).texture;pm.dispose();
const key=new THREE.DirectionalLight(0xffffff,.55);key.position.set(-3,7,5);scene.add(key);
const under=new THREE.PointLight(0xff1020,2.4,8);under.position.set(0,-1.55,.4);scene.add(under);

const RED=0xff1424;
const basic=(c,o,add)=>new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o>=1,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,toneMapped:false,side:add?2:0});
const metal=new THREE.MeshPhysicalMaterial({color:0x0d0e11,metalness:.9,roughness:.34,clearcoat:.6,clearcoatRoughness:.2,envMapIntensity:.8});
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.encoding=THREE.sRGBEncoding;return t};

function rounded(s,r){const q=new THREE.Shape(),h=s/2;q.moveTo(-h+r,-h);q.lineTo(h-r,-h);q.quadraticCurveTo(h,-h,h,-h+r);q.lineTo(h,h-r);q.quadraticCurveTo(h,h,h-r,h);q.lineTo(-h+r,h);q.quadraticCurveTo(-h,h,-h,h-r);q.lineTo(-h,-h+r);q.quadraticCurveTo(-h,-h,-h+r,-h);return q}
const loop=(s,r,y,thick,mat)=>{const p=rounded(s,r).getSpacedPoints(96).slice(0,-1).map(v=>new THREE.Vector3(v.x,y,v.y));return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p,true,'catmullrom',.1),192,thick,6,true),mat)};

/* one etched identity per layer: code, dependencies, servers, chain */
const etch=[
x=>{x.lineWidth=26;x.beginPath();x.moveTo(182,180);x.lineTo(108,256);x.lineTo(182,332);x.moveTo(330,180);x.lineTo(404,256);x.lineTo(330,332);x.moveTo(284,158);x.lineTo(228,354);x.stroke()},
x=>{x.lineWidth=8;const n=[[256,150],[160,250],[352,250],[120,362],[220,362],[352,362]];[[0,1],[0,2],[1,3],[1,4],[2,5]].forEach(([a,b])=>{x.beginPath();x.moveTo(...n[a]);x.lineTo(...n[b]);x.stroke()});n.forEach(([a,b])=>x.fillRect(a-20,b-20,40,40))},
x=>{x.lineWidth=8;[150,230,310].forEach(y=>{x.strokeRect(120,y,272,54);x.fillRect(146,y+19,16,16);x.fillRect(180,y+19,16,16);x.fillRect(280,y+23,86,8)})},
x=>{x.lineWidth=9;[[104,104],[212,212],[320,320]].forEach(([a,b])=>x.strokeRect(a,b,88,88));x.beginPath();x.moveTo(192,192);x.lineTo(212,212);x.moveTo(300,300);x.lineTo(320,320);x.stroke()}];

const SIZE=2.3,TH=.17,GAP=.71,TOP=1.3;
const core=new THREE.Group();scene.add(core);
const layers=etch.map((draw,i)=>{
const g=new THREE.Group();g.rotation.y=.72;
const geo=new THREE.ExtrudeGeometry(rounded(SIZE,.2),{depth:TH,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:4,curveSegments:10});
geo.rotateX(Math.PI/2);geo.translate(0,TH/2,0);
g.add(new THREE.Mesh(geo,metal));
const face=canvasTex(512,512,(x)=>{const gr=x.createLinearGradient(0,0,512,512);gr.addColorStop(0,'#3a3035');gr.addColorStop(.42,'#120c0f');gr.addColorStop(1,'#2c0509');x.fillStyle=gr;x.fillRect(0,0,512,512);
x.strokeStyle='rgba(255,40,55,.28)';x.lineWidth=3;x.strokeRect(34,34,444,444);x.strokeRect(62,62,388,388);
x.strokeStyle=x.fillStyle='#ff2636';x.lineJoin=x.lineCap='round';x.shadowColor='#ff1020';x.shadowBlur=20;draw(x)});
const top=new THREE.Mesh(new THREE.PlaneGeometry(SIZE*.9,SIZE*.9),new THREE.MeshPhysicalMaterial({map:face,emissiveMap:face,emissive:0xffffff,emissiveIntensity:i?.35:.75,color:0x8a8a8a,metalness:.3,roughness:.22,clearcoat:.5,envMapIntensity:.3}));
top.rotation.x=-Math.PI/2;top.position.y=TH/2+.04;g.add(top);
g.add(loop(SIZE+.055,.215,TH/2+.012,.011,basic(RED,1)));
g.add(loop(SIZE+.06,.22,TH/2+.012,.045,basic(RED,.13,true)));
g.add(loop(SIZE+.055,.215,-TH/2-.005,.006,basic(0x9a0a15,1)));
/* front-face indicator lights, a different count on each layer */
for(let k=0;k<i+2;k++){const led=new THREE.Mesh(new THREE.BoxGeometry(.09,.028,.012),basic(RED,1));led.position.set(-.62+k*.16,-.005,SIZE/2+.038);g.add(led)}
g.userData.y=TOP-i*GAP;core.add(g);return g});

/* vertical light rays between the layers */
const rayTex=canvasTex(8,256,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,20,36,0)');gr.addColorStop(1,'rgba(255,20,36,1)');x.fillStyle=gr;x.fillRect(2,0,4,h)});
const rays=new THREE.Group();core.add(rays);
[[-.75,0],[-.3,.5],[.2,-.4],[.65,.2],[0,.8],[.9,-.1],[-.9,.3]].forEach(([x,z],i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.045,3.2),new THREE.MeshBasicMaterial({map:rayTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.3,toneMapped:false}));m.position.set(x,-.2,z*.6);m.userData.ph=i*1.3;rays.add(m)});

/* stepped pedestal with faint floor reflection */
const ped=new THREE.Group();ped.position.y=-1.72;scene.add(ped);
const dark=new THREE.MeshPhysicalMaterial({color:0x0b0c0f,metalness:.9,roughness:.3,clearcoat:.6,envMapIntensity:.8});
[[2.05,2.15,0],[1.62,1.72,.2],[1.18,1.28,.38]].forEach(([a,b,y],i)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(a,b,.18,72),dark);c.position.y=y;ped.add(c);
const ring=new THREE.Mesh(new THREE.TorusGeometry(a,.012+i*.003,6,120),basic(RED,1));ring.rotation.x=Math.PI/2;ring.position.y=y+.095;ped.add(ring);
const mirror=new THREE.Mesh(new THREE.TorusGeometry(b,.02,6,120),basic(RED,.16-i*.04,true));mirror.rotation.x=Math.PI/2;mirror.position.y=-.24-y*.8;ped.add(mirror)});
const glow=canvasTex(256,256,(x)=>{const gr=x.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'rgba(255,190,190,1)');gr.addColorStop(.18,'rgba(255,24,40,.85)');gr.addColorStop(1,'rgba(160,0,12,0)');x.fillStyle=gr;x.fillRect(0,0,256,256)});
const disc=(size,y,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:glow,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.y=y;ped.add(m)};
disc(1.9,.48,.9);disc(7,-.12,.22);
[2.6,3].forEach(R=>{const f=new THREE.Mesh(new THREE.TorusGeometry(R,.005,4,160),basic(RED,.2,true));f.rotation.x=Math.PI/2;f.position.y=-.1;ped.add(f)});

/* thin orbits with travelling beads */
const orbits=[[3,.13,-.09,.45],[2.55,-.1,.12,-.6]].map(([R,rx,rz,y],i)=>{const g=new THREE.Group();g.position.y=y-.3;g.rotation.set(rx,0,rz);
const o=new THREE.Mesh(new THREE.TorusGeometry(R,.006,4,200),basic(RED,.3,true));o.rotation.x=Math.PI/2;g.add(o);
const bead=new THREE.Mesh(new THREE.SphereGeometry(.035,12,8),basic(0xff6a74,1));g.add(bead);scene.add(g);return{bead,R,sp:i?-.32:.26,ph:i*2.6}});

/* distant cubes and fine dust */
const cubes=(small?[]:[[-5.6,-.95,-2,.45],[5.5,-1.05,-2.5,.5]]).map(([x,y,z,s])=>{const c=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),dark);c.position.set(x,y,z);c.rotation.set(.5,.7,.2);
c.add(new THREE.LineSegments(new THREE.EdgesGeometry(c.geometry),new THREE.LineBasicMaterial({color:0xc0101c,transparent:true,opacity:.8})));scene.add(c);return c});
const N=small?70:170,pos=new Float32Array(N*3);for(let i=0;i<N;i++)pos.set([(Math.random()-.5)*13,(Math.random()-.5)*6,(Math.random()-.5)*5-1],i*3);
const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pos,3));
const dust=new THREE.Points(dg,new THREE.PointsMaterial({size:.05,map:glow,transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(dust);

/* sizing: fit the core inside the centre column so it can never reach the cards */
let W=0,H=0;
function size(){W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;
renderer.setSize(W,H,false);camera.aspect=W/H;
const wide=getComputedStyle(svg).display!=='none';
const col=wide?stage.clientWidth-slots[0].offsetWidth-slots[1].offsetWidth-90:W;
const ppu=Math.min(H/5.2,col/(wide?4:4.4));
const d=H/(2*ppu*Math.tan(camera.fov*Math.PI/360));
camera.position.set(0,d*.36,d*.933);camera.lookAt(0,-.32,0);camera.updateProjectionMatrix();redraw()}

const v=new THREE.Vector3();
function connect(){
if(getComputedStyle(svg).display==='none')return;
camera.updateMatrixWorld();core.updateMatrixWorld(true);
links.forEach((g,i)=>{
const left=i%2===0,s=slots[i],x1=s.offsetLeft+(left?s.offsetWidth:0),y1=s.offsetTop+s.offsetHeight/2,h=SIZE/2-.04;
let x2=left?1e9:-1e9,y2=0;
[[h,h],[h,-h],[-h,h],[-h,-h]].forEach(([a,b])=>{v.set(a,0,b).applyMatrix4(layers[i].matrixWorld).project(camera);const px=(v.x+1)/2*W,py=(1-v.y)/2*H;if(left?px<x2:px>x2){x2=px;y2=py}});
const mx=(x1+x2)/2,d=`M${x1.toFixed(1)} ${y1.toFixed(1)}C${mx.toFixed(1)} ${y1.toFixed(1)} ${mx.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
const p=g.children;p[0].setAttribute('d',d);p[1].setAttribute('d',d);
p[2].setAttribute('cx',x1);p[2].setAttribute('cy',y1);p[3].setAttribute('cx',x2.toFixed(1));p[3].setAttribute('cy',y2.toFixed(1));
p[2].style.opacity=E.links>.02?1:0;p[3].style.opacity=E.links>.98?1:0;p[0].style.opacity=E.links>.001?1:0})}

function frame(t){
const k=reduce?0:1;
layers.forEach((g,i)=>{
let p=Math.min(1,Math.max(0,(E.core-(3-i)*.12)/.64));p=1-Math.pow(1-p,3); /* bottom plate first */
g.position.y=g.userData.y-(1-p)*(.55+(3-i)*.05)+Math.sin(t*.9+i*.9)*.028*k;g.visible=E.core>(3-i)*.12});
rays.children.forEach(r=>r.material.opacity=(.24+.1*Math.sin(t*1.4+r.userData.ph)*k)*E.core);
orbits.forEach(o=>{const a=o.ph+t*o.sp*k;o.bead.position.set(Math.cos(a)*o.R,0,Math.sin(a)*o.R)});
cubes.forEach((c,i)=>{c.rotation.y=.7+t*.08*k*(i%2?-1:1)});
dust.position.y=Math.sin(t*.18)*.18*k;dust.rotation.y=Math.sin(t*.05)*.08*k;
under.intensity=2.4+Math.sin(t*1.6)*.25*k;
connect();renderer.render(scene,camera)}

/* render only while the section is on screen and the tab is visible */
let seen=false,running=false,last=0;
const clock=new THREE.Clock();
function toggle(){const on=seen&&!document.hidden;sec.classList.toggle('live',on&&!reduce);
if(on&&reduce){redraw();return}
if(on===running)return;running=on;renderer.setAnimationLoop(on?tick:null)}
function tick(ms){if(ms-last<1000/(small?30:48))return;last=ms;frame(clock.getElapsedTime())}
redraw=()=>{if(W&&!running)requestAnimationFrame(()=>frame(2))};
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;toggle()},{rootMargin:'-2px'}).observe(sec);
document.addEventListener('visibilitychange',toggle);
new ResizeObserver(size).observe(stage);size();
frame(0); /* compile shaders up front so there is no hitch when the section arrives */
return true}

/* scroll-scrubbed entrance, fully reversible */
function motion(){
if(reduce||!window.gsap||!window.ScrollTrigger)return;
gsap.registerPlugin(ScrollTrigger);
const q=s=>sec.querySelector(s),draw=()=>{links.forEach(g=>g.style.setProperty('--draw',E.links));svg.classList.toggle('drawn',E.links>.98);redraw()};
const tl=(trigger,start,end)=>gsap.timeline({defaults:{ease:'power2.out'},scrollTrigger:{trigger,start,end,scrub:.6,invalidateOnRefresh:true}});
const rise=(t,el,at,y=22,d=.3)=>t.fromTo(el,{autoAlpha:0,y},{autoAlpha:1,y:0,duration:d},at);
const header=t=>{rise(t,q('.eco-badge'),.08,14,.2);rise(t,q('.eco h2'),.16,30);rise(t,q('.eco-desc'),.28,20,.25)};
const coreIn=(t,at)=>{t.fromTo(host,{autoAlpha:0},{autoAlpha:1,duration:.2},at);t.fromTo(E,{core:0},{core:1,duration:.5,ease:'none',onUpdate:redraw},at)};
const mm=gsap.matchMedia();
mm.add('(min-width:1000px)',()=>{
const t=tl(sec,'top 90%','top 4%');
t.fromTo(q('.eco-bg'),{autoAlpha:0},{autoAlpha:1,duration:.3},0);header(t);coreIn(t,.3);
slots.forEach((s,i)=>rise(t,s,.55+i*.07,28,.28));
t.fromTo(E,{links:0},{links:1,duration:.3,ease:'none',immediateRender:true,onUpdate:draw},.82);
draw();
return()=>{E.core=E.links=1;draw()}});
mm.add('(max-width:999px)',()=>{
E.links=1;
const t=tl(q('.eco-head'),'top 92%','top 45%');header(t);
coreIn(tl(host,'top 95%','top 45%'),0);
slots.forEach(s=>rise(tl(s,'top 99%','top 89%'),s,0,26,1));
return()=>{E.core=1;redraw()}});
ScrollTrigger.refresh();
}
})();

/* ---------- 3. How It Works ---------- */
/* ===== How It Works ===== */
(function(){
const sec=document.getElementById('how-it-works');if(!sec)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const steps=[...sec.querySelectorAll('.step')],arts=steps.map(s=>s.querySelector('.step-art'));
document.fonts.ready.then(init).catch(init);

function init(){
try{if(window.THREE)build()}catch(e){console.warn('Workflow 3D unavailable',e)}
new IntersectionObserver(e=>sec.classList.toggle('live',e[e.length-1].isIntersecting&&!reduce)).observe(sec);
motion();
}

/* one shared WebGL renderer draws the four objects, then copies each into its own 2D canvas */
function build(){
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
const dpr=Math.min(devicePixelRatio,1.5);
renderer.outputEncoding=THREE.sRGBEncoding;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(26,1.5,.1,50);
const env=new THREE.Scene();env.background=new THREE.Color(0x010101);
const box=(c,s,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(s),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
box(0xffffff,1.3,9,2,-3,8,4);box(0xff0600,2.4,3,9,-9,1,1);box(0xff0600,2,3,9,9,1,-1);box(0xffffff,.4,8,.7,2,2,10);box(0xff0600,1.2,12,2,0,-7,4);
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(env,.03).texture;pm.dispose();
const key=new THREE.DirectionalLight(0xffffff,.7);key.position.set(-3,6,6);scene.add(key);
const glowL=new THREE.PointLight(0xff0008,.7,5);glowL.position.set(0,.3,1.1);scene.add(glowL);

const metal=new THREE.MeshPhysicalMaterial({color:0x08090b,metalness:.85,roughness:.32,clearcoat:.4,clearcoatRoughness:.2,envMapIntensity:.6});
const steel=new THREE.MeshPhysicalMaterial({color:0xb9bcc4,metalness:.9,roughness:.28,clearcoat:.5});
const redM=new THREE.MeshPhysicalMaterial({color:0xb00010,emissive:0x3a0004,metalness:.4,roughness:.3,clearcoat:.5,envMapIntensity:.6});
const lit=new THREE.MeshBasicMaterial({color:0xff1a2a,toneMapped:false});
const haze=o=>new THREE.MeshBasicMaterial({color:0xff1424,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});

function rounded(w,h,r){const q=new THREE.Shape(),x=w/2,y=h/2;q.moveTo(-x+r,-y);q.lineTo(x-r,-y);q.quadraticCurveTo(x,-y,x,-y+r);q.lineTo(x,y-r);q.quadraticCurveTo(x,y,x-r,y);q.lineTo(-x+r,y);q.quadraticCurveTo(-x,y,-x,y-r);q.lineTo(-x,-y+r);q.quadraticCurveTo(-x,-y,-x+r,-y);return q}
const extrude=(shape,depth,mat)=>{const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:3,curveSegments:10});g.translate(0,0,-depth/2);return new THREE.Mesh(g,mat)};
const edge=(shape,z,r,mat)=>{const p=shape.getSpacedPoints(90).slice(0,-1).map(v=>new THREE.Vector3(v.x,v.y,z));return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p,true,'catmullrom',.1),180,r,6,true),mat)};
const bar=(w,h,x,y,mat,d=.04)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,.13);return m};
const rod=(a,b,r,mat)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),12),mat);m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m};
const ball=(x,y,r,mat)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),mat);m.position.set(x,y,.15);return m};

function slab(w,h){const g=new THREE.Group(),s=rounded(w,h,.14);g.add(extrude(s,.14,metal),edge(s,.085,.012,lit),edge(s,.085,.04,haze(.14)),edge(s,-.085,.008,lit));return g}

const makers=[
()=>{const g=slab(1.3,1.3); /* generic branch symbol */
g.add(rod([-.23,-.32,.15],[-.23,.32,.15],.045,steel),rod([-.23,-.1,.15],[.25,.14,.15],.045,steel),rod([.25,.14,.15],[.25,.3,.15],.045,steel));
[[-.23,-.34],[-.23,.34],[.25,.34]].forEach(([x,y])=>g.add(ball(x,y,.12,steel),ball(x,y+0,.055,redM)));g.children.slice(-6).forEach((m,i)=>{if(i%2)m.position.z=.25});return g},
()=>{const g=slab(1.45,1.25);[-.55,-.44,-.33].forEach(x=>g.add(ball(x,.45,.032,redM)));
[.22,.02,-.18,-.38].forEach((y,i)=>g.add(bar(i%2?.62:.76,.07,i%2?-.21:-.14,y,steel)));
const lens=new THREE.Group();lens.add(new THREE.Mesh(new THREE.TorusGeometry(.26,.055,14,48),redM),new THREE.Mesh(new THREE.CircleGeometry(.24,32),haze(.22)),rod([.18,-.18,0],[.46,-.46,0],.065,redM));
lens.position.set(.34,-.02,.3);g.add(lens);g.userData.lens=lens;return g},
()=>{const g=slab(1.4,1.25);[-.54,-.43,-.32].forEach(x=>g.add(ball(x,.45,.032,redM)));g.add(bar(1.04,.03,0,-.42,steel));
g.userData.bars=[.22,.38,.56,.78].map((h,i)=>{const m=bar(.14,h,-.33+i*.23,-.4+h/2,redM,.16);m.userData.h=h;g.add(m);return m});return g},
()=>{const g=new THREE.Group(),s=new THREE.Shape();s.moveTo(-.52,-.7);s.lineTo(.52,-.7);s.lineTo(.52,.42);s.lineTo(.22,.72);s.lineTo(-.52,.72);s.closePath();
g.add(extrude(s,.13,metal),edge(s,.08,.01,lit),edge(s,.08,.035,haze(.13)));
const fold=new THREE.Shape();fold.moveTo(.22,.72);fold.lineTo(.22,.42);fold.lineTo(.52,.42);fold.closePath();const f=extrude(fold,.02,redM);f.position.z=.09;g.add(f);
[.4,.2,0,-.2,-.4].forEach((y,i)=>g.add(bar(i?.68:.44,.055,i?-.05:-.17,y,steel)));
const sh=new THREE.Shape();sh.moveTo(0,.36);sh.lineTo(.3,.24);sh.lineTo(.3,-.02);sh.quadraticCurveTo(.26,-.26,0,-.38);sh.quadraticCurveTo(-.26,-.26,-.3,-.02);sh.lineTo(-.3,.24);sh.closePath();
const badge=new THREE.Group();badge.add(extrude(sh,.12,redM),edge(sh,.09,.012,lit),rod([-.13,0,.12],[-.03,-.11,.12],.035,steel),rod([-.03,-.11,.12],[.15,.11,.12],.035,steel));
badge.position.set(.44,-.38,.24);g.add(badge);g.userData.badge=badge;return g}];

const items=makers.map((make,i)=>{
const root=new THREE.Group();root.visible=false;scene.add(root);
const obj=make();obj.position.y=.98;root.add(obj);
const base=new THREE.Group();base.rotation.y=Math.PI/4;root.add(base);
[[1.42,.14,0],[1.08,.1,.14]].forEach(([w,h,y])=>{const s=rounded(w,w,.16),m=extrude(s,h,metal);m.rotation.x=Math.PI/2;m.position.y=y;base.add(m);
const l=edge(s,0,.013,lit);l.rotation.x=Math.PI/2;l.position.y=y+h/2+.03;base.add(l);const halo=edge(s,0,.05,haze(.12));halo.rotation.x=Math.PI/2;halo.position.y=l.position.y;base.add(halo)});
const orbit=new THREE.Group();orbit.position.y=.72;orbit.rotation.set(.14,0,i%2?.07:-.07);root.add(orbit);
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.18,.007,4,160),haze(.55));ring.rotation.x=Math.PI/2;orbit.add(ring);
const bead=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),lit);orbit.add(bead);
return{root,obj,bead,canvas:arts[i],ctx:arts[i].getContext('2d'),visible:false,hover:0,target:0,i}});
steps.forEach((s,i)=>{s.addEventListener('pointerenter',()=>items[i].target=1);s.addEventListener('pointerleave',()=>items[i].target=0)});

let cw=0,ch=0;
function size(){cw=arts[0].clientWidth;ch=arts[0].clientHeight;if(!cw||!ch)return;
const w=Math.round(cw*dpr),h=Math.round(ch*dpr);
renderer.setSize(w,h,false);items.forEach(it=>{it.canvas.width=w;it.canvas.height=h});
camera.aspect=cw/ch;camera.updateProjectionMatrix();
const d=Math.max(2.3,2.5/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360));
camera.position.set(0,.68+d*.3,d*.954);camera.lookAt(0,.68,0);draw(2)}

function draw(t){
if(!cw)return;const k=reduce?0:1;
items.forEach(it=>{
if(!it.visible)return;const{obj,i}=it;it.hover+=(it.target-it.hover)*.12;
obj.rotation.y=(i<2?.32:-.32)*(1-it.hover*.8)+Math.sin(t*.55+i)*.11*k;
obj.position.y=.98+Math.sin(t*1.1+i*1.5)*.035*k+it.hover*.07;
if(obj.userData.lens)obj.userData.lens.position.x=.34+Math.sin(t*1.2)*.09*k;
if(obj.userData.bars)obj.userData.bars.forEach((b,n)=>{const s=1+Math.sin(t*1.7+n)*.07*k;b.scale.y=s;b.position.y=-.4+b.userData.h*s/2});
if(obj.userData.badge)obj.userData.badge.scale.setScalar(1+Math.sin(t*2)*.035*k);
const a=t*.7*k+i*1.7;it.bead.position.set(Math.cos(a)*1.18,0,Math.sin(a)*1.18);
it.root.visible=true;renderer.render(scene,camera);it.root.visible=false;
it.ctx.clearRect(0,0,it.canvas.width,it.canvas.height);it.ctx.drawImage(renderer.domElement,0,0)})}

/* animate only the objects that are on screen, at about 30fps */
let running=false,last=0;const clock=new THREE.Clock();
function toggle(){const on=!reduce&&!document.hidden&&items.some(it=>it.visible);
if(on===running)return;running=on;renderer.setAnimationLoop(on?tick:null)}
function tick(ms){if(ms-last<30)return;last=ms;draw(clock.getElapsedTime())}
const io=new IntersectionObserver(es=>{es.forEach(e=>items.find(it=>it.canvas===e.target).visible=e.isIntersecting);toggle();if(!running)draw(2)},{rootMargin:'60px'});
arts.forEach(a=>io.observe(a));
document.addEventListener('visibilitychange',toggle);
new ResizeObserver(size).observe(arts[0]);size();
}

/* scroll-scrubbed entrance, fully reversible; content stays visible without GSAP or with reduced motion */
function motion(){
if(reduce||!window.gsap||!window.ScrollTrigger)return;
gsap.registerPlugin(ScrollTrigger);
const q=s=>sec.querySelector(s);
const tl=(trigger,start,end)=>gsap.timeline({defaults:{ease:'power2.out'},scrollTrigger:{trigger,start,end,scrub:.6,invalidateOnRefresh:true}});
const rise=(t,el,at,y=24,d=.3)=>t.fromTo(el,{autoAlpha:0,y},{autoAlpha:1,y:0,duration:d},at);
const header=t=>{rise(t,q('.eco-badge'),0,14,.2);rise(t,q('h2'),.1,30);rise(t,q('.eco-desc'),.25,20,.25)};
const step=(t,s,at)=>{rise(t,s.querySelector('.step-card'),at,36,.3);rise(t,s.querySelector('.step-art'),at+.08,30,.3);
const l=s.querySelector('.link');if(l){t.fromTo(l,{'--grow':0},{'--grow':1,duration:.18,ease:'none'},at+.26);t.fromTo(s.querySelector('.node'),{autoAlpha:0,scale:.4},{autoAlpha:1,scale:1,duration:.14},at+.34)}};
const mm=gsap.matchMedia();
mm.add('(min-width:1100px)',()=>{
header(tl(sec,'top 80%','top 30%'));
const t=tl(sec,'top 60%','top 4%');steps.forEach((s,i)=>step(t,s,i*.3));
t.fromTo(q('.how-floor'),{autoAlpha:0},{autoAlpha:1,duration:.5},0)});
mm.add('(max-width:1099px)',()=>{
header(tl(q('.eco-head'),'top 92%','top 45%'));
steps.forEach(s=>step(tl(s,'top 96%','top 62%'),s,0))});
ScrollTrigger.refresh();
}
})();

/* ---------- 4. Appel à l'action final ---------- */
/* ===== Final CTA: security gateway ===== */
(function(){
const sec=document.getElementById('get-started');if(!sec)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const host=sec.querySelector('.fin-art');
document.fonts.ready.then(init).catch(init);

function init(){
/* build the 3D only when the section is getting close */
const near=new IntersectionObserver(e=>{if(!e.some(x=>x.isIntersecting))return;near.disconnect();try{if(window.THREE)build()}catch(err){console.warn('Gateway 3D unavailable',err)}},{rootMargin:'120% 0px'});
near.observe(sec);
motion();
}

function build(){
const small=innerWidth<700,TAU=Math.PI*2;
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.25:1.5));
renderer.outputEncoding=THREE.sRGBEncoding;
host.appendChild(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,80);

/* reflections: narrow white softboxes and pure red walls (no blue, so nothing turns pink) */
const env=new THREE.Scene();env.background=new THREE.Color(0x020000);
const box=(c,s,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(s),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
box(0xffffff,1.6,11,1.2,-2,8,5);box(0xffffff,.8,.8,9,-8,2,6);box(0xff0100,.45,1,10,-10,0,0);box(0xffffff,.55,.9,10,10,3,4);box(0xff0100,.6,.8,10,10,-1,0);box(0xffffff,.5,9,.45,3,-1,10);box(0xff0100,.3,12,1,0,-8,4);
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(env,.025).texture;pm.dispose();
const key=new THREE.DirectionalLight(0xffffff,1.5);key.position.set(-5,6,7);scene.add(key);
const rim=new THREE.DirectionalLight(0xff0100,.3);rim.position.set(6,1,-2);scene.add(rim);
const coreL=new THREE.PointLight(0xff0100,.9,3,2);coreL.position.set(0,0,.35);scene.add(coreL);

/* brushed, panelled surface for roughness and bump */
const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');
x.fillStyle='#909090';x.fillRect(0,0,512,512);
for(let i=0;i<2200;i++){const g=90+Math.random()*130|0;x.fillStyle=`rgba(${g},${g},${g},.09)`;x.fillRect(Math.random()*512,Math.random()*512,20+Math.random()*120,1)}
x.strokeStyle='#505050';x.lineWidth=2;for(let i=0;i<26;i++){const px=(Math.random()*8|0)*64,py=(Math.random()*8|0)*64;x.strokeRect(px+4,py+4,64*(1+Math.random()*2|0)-8,56)}
const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(.42,.42);tex.anisotropy=8;
const std=o=>new THREE.MeshStandardMaterial(Object.assign({metalness:1},o));
const gun=std({color:0x17191e,roughness:.55,roughnessMap:tex,bumpMap:tex,bumpScale:.008});
const dark=std({color:0x07080a,roughness:.6,roughnessMap:tex,bumpMap:tex,bumpScale:.01});
const steel=std({color:0x555a64,roughness:.34,roughnessMap:tex});
const chrome=std({color:0x2c2f36,roughness:.18});
const lit=new THREE.MeshBasicMaterial({color:0xd00000,toneMapped:false});
const add=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:2});

const gate=new THREE.Group();scene.add(gate);
function arc(r0,r1,a0,a1){const s=new THREE.Shape();s.absarc(0,0,r1,a0,a1,false);s.absarc(0,0,r0,a1,a0,true);s.closePath();return s}
function ring(r0,r1,depth,z,mat,parent=gate){const s=new THREE.Shape();s.absarc(0,0,r1,0,TAU,false);const h=new THREE.Path();h.absarc(0,0,r0,0,TAU,true);s.holes.push(h);
const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.045,bevelSize:.03,bevelSegments:3,curveSegments:96}),mat);m.position.z=z-depth;parent.add(m);return m}
function plates(n,gap,r0,r1,depth,z,mat,parent=gate,off=0){for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.ExtrudeGeometry(arc(r0,r1,off+i*TAU/n+gap,off+(i+1)*TAU/n-gap),{depth,bevelEnabled:true,bevelThickness:.035,bevelSize:.025,bevelSegments:2,curveSegments:20}),mat);m.position.z=z-depth;parent.add(m)}}
function radial(n,r,geo,mat,z,parent=gate,off=0){const im=new THREE.InstancedMesh(geo,mat,n),d=new THREE.Object3D();for(let i=0;i<n;i++){const a=off+i*TAU/n;d.position.set(Math.cos(a)*r,Math.sin(a)*r,z);d.rotation.set(0,0,a);d.updateMatrix();im.setMatrixAt(i,d.matrix)}parent.add(im);return im}
const glowRing=(r,t,z,parent=gate)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,160),lit);m.position.z=z;parent.add(m);const h=new THREE.Mesh(new THREE.TorusGeometry(r,t*4.5,8,160),add(0xff0000,.07));h.position.z=z;parent.add(h);return h};
const hex=new THREE.CylinderGeometry(.055,.065,.07,6);hex.rotateX(Math.PI/2);

/* 1. outer armoured frame */
ring(2.5,2.98,.55,0,dark);
plates(8,.035,2.66,3.08,.16,.16,gun,gate,Math.PI/8);
plates(8,.19,2.82,2.93,.07,.23,chrome,gate,Math.PI/8);
radial(48,2.58,hex,steel,.06);
radial(4,2.93,new THREE.BoxGeometry(.56,.5,.42),gun,.14,gate,Math.PI/4);
radial(4,3.0,new THREE.BoxGeometry(.2,.3,.5),chrome,.17,gate,Math.PI/4);
const halos=[glowRing(2.45,.016,-.06)];
/* 2. toothed ring */
const r2=new THREE.Group();gate.add(r2);
ring(2.02,2.36,.3,-.18,gun,r2);radial(60,2.19,new THREE.BoxGeometry(.17,.038,.07),chrome,-.13,r2);
plates(3,.5,2.06,2.14,.05,-.09,steel,r2);
halos.push(glowRing(1.93,.008,-.34));
/* 3. recessed spoke ring */
const r3=new THREE.Group();gate.add(r3);
ring(1.42,1.78,.3,-.42,dark,r3);plates(12,.03,1.5,1.7,.06,-.36,gun,r3);
radial(24,1.45,new THREE.BoxGeometry(1.02,.032,.07),steel,-.56,r3);radial(12,1.6,hex,chrome,-.27,r3,.13);
halos.push(glowRing(1.3,.01,-.6));
/* 4. collar and iris around the core */
ring(.82,1.08,.34,-.34,steel);plates(6,.09,.88,1.02,.06,-.27,dark);radial(18,.95,hex,chrome,-.19,gate,.1);
const iris=new THREE.Group();gate.add(iris);
plates(9,.045,.5,.8,.08,-.42,gun,iris);radial(9,.66,new THREE.BoxGeometry(.25,.02,.04),chrome,-.37,iris,.35);
halos.push(glowRing(.47,.02,-.4));
/* throat behind the rings */
const throat=new THREE.Mesh(new THREE.CylinderGeometry(2.45,1.1,1.5,72,1,true),std({color:0x1a0506,roughness:.55,side:THREE.BackSide,bumpMap:tex,bumpScale:.05}));
throat.rotation.x=Math.PI/2;throat.position.z=-1.2;gate.add(throat);

/* energy core: animated plasma with a hot centre */
const uT={value:2};
const core=new THREE.Mesh(new THREE.SphereGeometry(.44,48,32),new THREE.ShaderMaterial({uniforms:{uT},
vertexShader:`varying vec3 vP,vN,vV;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
fragmentShader:`uniform float uT;varying vec3 vP,vN,vV;
float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){float f=max(dot(normalize(vN),normalize(vV)),0.);
float p=n(vP*7.+vec3(uT*.5,-uT*.3,uT*.2))*.65+n(vP*15.-vec3(uT*.6))*.35;
float veins=pow(1.-abs(p*2.-1.),5.);
vec3 c=mix(vec3(.16,0.,0.),vec3(.95,.02,.01),smoothstep(.25,.8,p));
c+=vec3(1.,.28,.08)*veins*.75+vec3(1.,.55,.3)*pow(f,9.)*.9+vec3(.8,.01,0.)*pow(1.-f,2.5);
gl_FragColor=vec4(c,1.);}`}));
core.position.z=-.42;gate.add(core);
const gc=document.createElement('canvas');gc.width=gc.height=128;const g2=gc.getContext('2d'),gr=g2.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,90,50,1)');gr.addColorStop(.22,'rgba(235,10,8,.55)');gr.addColorStop(1,'rgba(150,0,0,0)');g2.fillStyle=gr;g2.fillRect(0,0,128,128);
const glowTex=new THREE.CanvasTexture(gc);
const glows=[[1.7,.6,-.1],[3.6,.18,-.3]].map(([s,o,z])=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:s<3}));m.scale.setScalar(s);m.position.z=z;m.userData={s,o};gate.add(m);return m});

/* feet */
[-1,1].forEach(s=>{const f=new THREE.Mesh(new THREE.BoxGeometry(1.05,.42,.8),dark);f.position.set(s*1.75,-2.92,-.2);gate.add(f);
const t=new THREE.Mesh(new THREE.BoxGeometry(.85,.03,.02),lit);t.position.set(s*1.75,-2.86,.31);gate.add(t)});

/* floor reflection: a mirrored copy seen through a dark polished floor */
const FLOOR=-3.18;
if(!small){const mirror=gate.clone(true);mirror.scale.y=-1;mirror.position.y=2*FLOOR;scene.add(mirror);gate.userData.mirror=mirror}
const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,9),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.86,depthWrite:false}));
floor.rotation.x=-Math.PI/2;floor.position.set(0,FLOOR,1);if(!small)scene.add(floor);
const pool=new THREE.Mesh(new THREE.PlaneGeometry(8,3.4),add(0xffffff,.3));pool.material.map=glowTex;pool.rotation.x=-Math.PI/2;pool.position.set(0,FLOOR+.01,.6);scene.add(pool);

/* data streams converging on the core: one merged mesh, one draw call */
const P=[],U=[],S=[],I=[];const N=small?14:26,SEG=48;
for(let s=0;s<N;s++){const a0=s/N*TAU+Math.random()*.2,seed=Math.random(),pts=[];
for(let i=0;i<=SEG;i++){const u=i/SEG,r=4.3*(1-u)+.45*u,a=a0+u*u*.85;pts.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,.75*(1-u)-.3*u+Math.sin(u*Math.PI)*.3))}
for(let i=0;i<=SEG;i++){const p=pts[i],t=pts[Math.min(i+1,SEG)].clone().sub(pts[Math.max(i-1,0)]),side=new THREE.Vector3(-t.y,t.x,0).normalize().multiplyScalar(.009);
P.push(p.x+side.x,p.y+side.y,p.z,p.x-side.x,p.y-side.y,p.z);U.push(i/SEG,i/SEG);S.push(seed,seed);
if(i<SEG){const b=s*(SEG+1)*2+i*2;I.push(b,b+1,b+2,b+1,b+3,b+2)}}}
const sg=new THREE.BufferGeometry();sg.setIndex(I);[['position',P,3],['aU',U,1],['aS',S,1]].forEach(([n,a,k])=>sg.setAttribute(n,new THREE.Float32BufferAttribute(a,k)));
const streams=new THREE.Mesh(sg,new THREE.ShaderMaterial({uniforms:{uT},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:2,
vertexShader:`attribute float aU,aS;varying float vU,vS;void main(){vU=aU;vS=aS;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform float uT;varying float vU,vS;void main(){float d=fract(vU*1.4-uT*(.16+vS*.14)+vS*7.);float pulse=pow(d,9.);float fade=smoothstep(0.,.28,vU)*(1.-smoothstep(.9,1.,vU));gl_FragColor=vec4(vec3(.95,.02+pulse*.25,pulse*.08),(.05+pulse*.8)*fade);}`}));
gate.add(streams);

/* particles drifting inward */
const M=small?90:220,pp=new Float32Array(M*3);for(let i=0;i<M;i++)pp.set([Math.random()*TAU,Math.random(),Math.random()],i*3);
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));
const uPx={value:500};
const dust=new THREE.Points(pg,new THREE.ShaderMaterial({uniforms:{uT,uPx},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
vertexShader:`uniform float uT,uPx;varying float vA;void main(){float k=fract(position.y-uT*(.025+position.z*.035));float r=.5+k*4.;float a=position.x+(1.-k)*.7;vec4 mv=modelViewMatrix*vec4(cos(a)*r,sin(a)*r,position.z*1.6-.4,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(.018+position.z*.028)*uPx/-mv.z;vA=smoothstep(0.,.2,k)*(1.-smoothstep(.7,1.,k));}`,
fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.16,.08,vA*smoothstep(.5,.1,d));}`}));
dust.frustumCulled=false;gate.add(dust);

let W=0,H=0,px=0,tx=0,py=0,ty=0;
function size(){W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;
renderer.setSize(W,H,false);camera.aspect=W/H;
const d=Math.max(7.7,7.1/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360));
camera.position.set(0,d*.09-.2,d);camera.lookAt(0,-.3,0);camera.updateProjectionMatrix();
uPx.value=renderer.getPixelRatio()*H/(2*Math.tan(camera.fov*Math.PI/360));if(!running)draw(2)}

function draw(t){
const k=reduce?0:1;uT.value=t;px+=(tx-px)*.06;py+=(ty-py)*.06;
gate.rotation.set(py*.04,(W/H>1.05||innerWidth>999?-.3:0)+px*.07,0);
r2.rotation.z=t*.05*k;r3.rotation.z=-t*.08*k;iris.rotation.z=t*.14*k;core.rotation.y=t*.2*k;
const b=1+Math.sin(t*1.5)*.06*k;coreL.intensity=.9*b;glows.forEach(g=>{g.scale.setScalar(g.userData.s*b)});halos.forEach((h,i)=>h.material.opacity=.06+Math.sin(t*1.5-i*.8)*.03*k);
const m=gate.userData.mirror;if(m){m.rotation.set(-gate.rotation.x,gate.rotation.y,0);[r2,r3,iris].forEach(o=>m.children[gate.children.indexOf(o)].rotation.z=o.rotation.z)}
renderer.render(scene,camera)}

/* render only while visible, about 30fps */
let seen=false,running=false,last=0;const clock=new THREE.Clock();
function toggle(){const on=seen&&!document.hidden&&!reduce;if(on===running)return;running=on;renderer.setAnimationLoop(on?tick:null)}
function tick(ms){if(ms-last<30)return;last=ms;draw(clock.getElapsedTime())}
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;toggle();if(!running&&W)draw(2)},{rootMargin:'-2px'}).observe(sec);
document.addEventListener('visibilitychange',toggle);
if(!reduce&&matchMedia('(hover:hover)').matches){
sec.addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});
sec.addEventListener('pointerleave',()=>{tx=ty=0})}
new ResizeObserver(size).observe(host);size();
}

/* scroll-scrubbed entrance in the requested order; reversible */
function motion(){
if(reduce||!window.gsap||!window.ScrollTrigger)return;
gsap.registerPlugin(ScrollTrigger);
const q=s=>sec.querySelector(s);
const tl=(trigger,start,end)=>gsap.timeline({defaults:{ease:'power2.out'},scrollTrigger:{trigger,start,end,scrub:.6,invalidateOnRefresh:true}});
const rise=(t,el,at,y=26,d=.25)=>t.fromTo(el,{autoAlpha:0,y},{autoAlpha:1,y:0,duration:d},at);
const fade=(t,el,at,d)=>t.fromTo(el,{autoAlpha:0},{autoAlpha:1,duration:d},at);
const art=(t,at)=>t.fromTo(host,{autoAlpha:0,scale:.9},{autoAlpha:1,scale:1,duration:.5},at);
const mm=gsap.matchMedia();
mm.add('(min-width:1000px)',()=>{
const t=tl(sec,'top 72%','top 3%');
fade(t,q('.fin-bg'),0,.3);art(t,.1);rise(t,q('.fin-eyebrow'),.3,14);rise(t,q('h2'),.4,36);
rise(t,q('h3'),.55);rise(t,q('.fin-desc'),.62);
t.fromTo(q('.fin-actions'),{autoAlpha:0,y:24,scale:.95},{autoAlpha:1,y:0,scale:1,duration:.3,ease:'back.out(1.6)'},.73);
rise(t,q('.fin-trust'),.92,18)});
mm.add('(max-width:999px)',()=>{
fade(tl(sec,'top 90%','top 40%'),q('.fin-bg'),0,1);
['.fin-eyebrow','h2','h3','.fin-desc','.fin-actions'].forEach(s=>rise(tl(q(s),'top 98%','top 80%'),q(s),0,24,1));
art(tl(host,'top 98%','top 62%'),0);
rise(tl(q('.fin-trust'),'top 99%','top 90%'),q('.fin-trust'),0,16,1)});
ScrollTrigger.refresh();
}
})();
