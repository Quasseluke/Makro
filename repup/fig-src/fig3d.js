/* 3D-Figur für RepUp: Muskelfigur mit Skelett, Geräten und markierten Muskeln */
import {WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,Mesh,SkinnedMesh,Skeleton,Bone,BufferGeometry,BufferAttribute,MeshStandardMaterial,ShadowMaterial,PlaneGeometry,CylinderGeometry,BoxGeometry,SphereGeometry,TorusGeometry,Group,Color,Matrix4,Quaternion,Vector3,PCFShadowMap} from 'three';
import {MUSCLES} from './exercises.js';import {EX} from './all.js';
const V=(x,y,z)=>new Vector3(x,y,z),A3=a=>V(a[0],a[1],a[2]),PI=Math.PI;
/* ---------- Ruhehaltung (gleiche Werte wie body.py) ---------- */
const R=Math.SQRT1_2,S0=V(.183,1.425,-.012),DA=V(R,-R,0),H0=V(.093,.93,0),K0=V(.128,.5,.008),A0=V(.14,.085,-.012),C0=V(.03,1.45,0);
const UA=.29,FA=.26,GRIP=.338,E0=S0.clone().addScaledVector(DA,UA),W0=E0.clone().addScaledVector(DA,FA);
const TH=H0.distanceTo(K0),SH=K0.distanceTo(A0),Z=V(0,0,1);
/* Drehung aus Achse a (längs) und f (vorne) */
const basis=(a,f)=>{const y=a.clone().normalize(),z=f.clone().addScaledVector(y,-f.dot(y)).normalize(),x=y.clone().cross(z);return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z))};
const perp=(v,a)=>v.clone().addScaledVector(a,-v.dot(a)).normalize();
const QA0=basis(DA,Z).invert(),dT0=K0.clone().sub(H0).normalize(),dS0=A0.clone().sub(K0).normalize(),QT0=basis(dT0,Z).invert(),QS0=basis(dS0,Z).invert(),QF0=basis(V(0,1,0),Z).invert();
const NB=17,TOT=5+24,rotX=t=>new Quaternion().setFromAxisAngle(V(1,0,0),t);
const skin=(pos,q,rest)=>new Matrix4().compose(pos,q,V(1,1,1)).multiply(new Matrix4().makeTranslation(-rest.x,-rest.y,-rest.z));
const MIR=new Matrix4().makeScale(-1,1,1),mid=(a,b)=>a.clone().slerp(b,.5);
const ry=t=>new Quaternion().setFromAxisAngle(V(0,1,0),t),rz=t=>new Quaternion().setFromAxisAngle(V(0,0,1),t),mv=v=>V(-v.x,v.y,v.z),mq=q=>new Quaternion(q.x,-q.y,-q.z,q.w);
export function solve(p){ /* Haltung -> Matrizen und Gelenke */
 const M=[],J={R:{},L:{}},pel=V(p.pel[2]||0,p.pel[0],p.pel[1]),lean=p.lean||0,bend=p.bend||0,at=(q,o,r0,r)=>r.clone().sub(r0).applyQuaternion(q).add(o);
 const Q0=ry(p.turn||0).multiply(rz(p.roll||0)).multiply(rotX(lean)),P0=V(0,.93,0);M[0]=skin(pel,Q0,P0);
 const half=rotX(bend*.5).multiply(ry((p.twist||0)*.5)).multiply(rz(-(p.side||0)*.5));
 const L0=V(0,1.05,-.03),Lp=at(Q0,pel,P0,L0),Q1=Q0.clone().multiply(half);M[1]=skin(Lp,Q1,L0);
 const T0=V(0,1.2,-.03),Tp=at(Q1,Lp,L0,T0),Q2=Q1.clone().multiply(half);M[2]=skin(Tp,Q2,T0);
 const N0=V(0,1.49,-.02),Np=at(Q2,Tp,T0,N0),hh=rotX((p.look||0)*.5).multiply(ry((p.face||0)*.5)),Q3=Q2.clone().multiply(hh);M[3]=skin(Np,Q3,N0);
 const D0=V(0,1.6,0),Dp=at(Q3,Np,N0,D0),Q4=Q3.clone().multiply(hh);M[4]=skin(Dp,Q4,D0);
 J.head=Dp;J.pel=pel;J.chest=Tp;J.Q2=Q2;J.Q0=Q0;J.on={head:r=>at(Q4,Dp,D0,r),chest:r=>at(Q2,Tp,T0,r),pel:r=>at(Q0,pel,P0,r)};
 const FR={head:[Q4,Dp,D0],chest:[Q2,Tp,T0],pel:[Q0,pel,P0]};
 const W3={Q0,pel,Q2,Tp};
 for(const s of['R','L']){const j=J[s],m=s==='L',l=(m&&p.legL)||p.leg,B=[];let a=(m&&p.armL)||p.arm;
  const Q0=m?mq(W3.Q0):W3.Q0,pel=m?mv(W3.pel):W3.pel,Q2=m?mq(W3.Q2):W3.Q2,Tp=m?mv(W3.Tp):W3.Tp;
  const fr3=FR[a.on||'chest'],fq=m?mq(fr3[0]):fr3[0],fo=m?mv(fr3[1]):fr3[1];
  if(a.rel){const w=v=>Array.isArray(v)?A3(v).applyQuaternion(fq).toArray():v;a={...a,dir:w(a.dir),pole:w(a.pole),thumb:w(a.thumb)}}
  /* Arm */
  const Cp=at(Q2,Tp,T0,C0);let tgt=a.on?at(fq,fo,fr3[2],A3(a.hand)):a.hand?A3(a.hand):null;const pole=A3(a.pole);
  const S1=at(Q2,Tp,T0,S0);let want=(tgt?tgt.clone().sub(S1):A3(a.dir)).normalize().applyQuaternion(Q2.clone().invert());
  const up=Math.max(0,want.y+.15)*.38+(a.shrug||0),fw=(a.prot||0);
  const Qc=Q2.clone().multiply(new Quaternion().setFromAxisAngle(V(0,0,1),up)).multiply(new Quaternion().setFromAxisAngle(V(0,1,0),-fw));
  const S=at(Qc,Cp,C0,S0);let u,f,E;
  if(tgt){const d=tgt.clone().sub(S),n=Math.min(d.length(),UA+GRIP-.004),dir=d.normalize(),x=(UA*UA-GRIP*GRIP+n*n)/(2*n),h=Math.sqrt(Math.max(0,UA*UA-x*x)),pp=perp(pole,dir);
   E=S.clone().addScaledVector(dir,x).addScaledVector(pp,h);u=E.clone().sub(S).normalize();f=S.clone().addScaledVector(dir,n).sub(E).normalize()}
  else{u=A3(a.dir).normalize();const g=perp(pole,u).negate();E=S.clone().addScaledVector(u,UA);f=u.clone().multiplyScalar(Math.cos(a.flex)).addScaledVector(g,Math.sin(a.flex))}
  const fr=perp(pole,u).negate(),hin=fr.clone().cross(u),ff=u.dot(f)>.9999?fr:f.clone().cross(hin).multiplyScalar(-1).normalize();
  const f2=(()=>{const v=hin.clone().cross(f).normalize();return v.dot(ff)<0?v.negate():v})(),fSign=f2.dot(u)>0?f2.clone().negate():f2; /* Beugeseite */
  const front=u.dot(f)>.9999?fr:(()=>{const c=u.clone().multiplyScalar(-1);const v=perp(c,f);return v.addScaledVector(fr,1e-3).normalize()})();
  const Qu=basis(u,fr).multiply(QA0),sw=new Quaternion().setFromUnitVectors(DA,u.clone().applyQuaternion(Qc.clone().invert())),Qs=Qc.clone().multiply(sw);
  const Qf=basis(f,front).multiply(QA0),lat=front.clone().cross(f); /* zeigt nach außen */
  let th=a.thumb==='l'?lat:a.thumb==='-l'?lat.clone().negate():a.thumb==='f'?front:typeof a.thumb==='number'?lat.clone().multiplyScalar(Math.cos(a.thumb)).addScaledVector(front,Math.sin(a.thumb)):perp(A3(a.thumb||[0,0,1]),f);
  /* Handfläche: Daumen = lat in Ruhe, vorne = f x ... */
  const pf=f.clone().cross(th).normalize(),wr=a.wrist||0,hd=f.clone().multiplyScalar(Math.cos(wr)).addScaledVector(pf,Math.sin(wr)),Qh=basis(hd,hd.clone().cross(th)).multiply(QA0);
  const W=E.clone().addScaledVector(f,FA),G=W.clone().addScaledVector(hd,GRIP-FA);
  B[0]=skin(Cp,Qc,C0);B[1]=skin(S,mid(Qs,Qu),S0);const e1=S0.clone().addScaledVector(DA,UA*.35);
  B[2]=skin(S,Qu,S0);B[3]=skin(E,mid(Qu,Qf),E0);B[4]=skin(E,Qf.clone().slerp(Qh,.2),E0);B[5]=skin(E,Qf.clone().slerp(Qh,.75),E0);B[6]=skin(W,Qh,W0);
  Object.assign(j,{S,E,W,G,thumb:th,fore:f,palm:pf,up:u});
  /* Bein */
  const Hh=at(Q0,pel,P0,H0),lp=A3(l.pole||[.1,.2,1]);let t,q,K;
  if(l.foot){const d=A3(l.foot).sub(Hh),n=Math.min(d.length(),TH+SH-.002),dir=d.normalize(),x=(TH*TH-SH*SH+n*n)/(2*n),h=Math.sqrt(Math.max(0,TH*TH-x*x));K=Hh.clone().addScaledVector(dir,x).addScaledVector(perp(lp,dir),h);t=K.clone().sub(Hh).normalize();q=Hh.clone().addScaledVector(dir,n).sub(K).normalize()}
  else{t=A3(l.dir).normalize();const g=perp(lp,t);K=Hh.clone().addScaledVector(t,TH);q=t.clone().multiplyScalar(Math.cos(l.flex)).addScaledVector(g,-Math.sin(l.flex))}
  const tf=perp(lp,t),sf=perp(tf.clone().addScaledVector(t,Math.max(0,1-t.dot(q))*3),q),An=K.clone().addScaledVector(q,SH);
  const Qt=basis(t,tf).multiply(QT0),Qq=basis(q,sf).multiply(QS0),toe=l.toe?A3(l.toe).normalize():sf,Qo=basis(perp(q.clone().negate(),toe),toe).multiply(QF0);
  B[7]=skin(Hh,mid(Q0,Qt),H0);B[8]=skin(Hh,Qt,H0);B[9]=skin(K,mid(Qt,Qq),K0);B[10]=skin(K,Qq,K0);B[11]=skin(An,Qo,A0);
  Object.assign(j,{H:Hh,K,A:An,toe,shin:q,shinF:sf,thigh:t,sole:perp(q,toe)});
  B.forEach((m,i)=>M[5+(s==='L'?12:0)+i]=s==='L'?MIR.clone().multiply(m).multiply(MIR):m);
  if(s==='L')for(const k in j)j[k]=V(-j[k].x,j[k].y,j[k].z)}
 return{M,J}}
/* ---------- Körper laden ---------- */
let body;const loadBody=()=>body||=fetch(new URL('body.bin?v=1',import.meta.url)).then(r=>{if(!r.ok)throw Error('body '+r.status);return r.arrayBuffer()}).then(b=>{
 const h=new Uint32Array(b,0,2),n=h[0],m=h[1];let o=8;const p=new Int16Array(b,o,n*3);o+=n*6;const f=new Uint16Array(b,o,m*3);o+=m*6;const nr=new Int8Array(b,o,n*3);o+=n*3;const bi=new Uint8Array(b,o,n*4);o+=n*4;const bw=new Uint8Array(b,o,n*4);o+=n*4;const mu=new Uint8Array(b,o,n);o+=n;const cv=new Uint8Array(b,o,n);
 const P=new Float32Array(n*6),N=new Float32Array(n*6),BI=new Uint8Array(n*8),BW=new Uint8Array(n*8),MU=new Uint8Array(n*2),CV=new Float32Array(n*2),F=new Uint32Array(m*6);
 for(let i=0;i<n;i++)for(const s of[0,1]){const k=i+s*n,g=s?-1:1;P[k*3]=g*p[i*3]/1e4;P[k*3+1]=p[i*3+1]/1e4;P[k*3+2]=p[i*3+2]/1e4;N[k*3]=g*nr[i*3];N[k*3+1]=nr[i*3+1];N[k*3+2]=nr[i*3+2];for(let c=0;c<4;c++){const x=bi[i*4+c];BI[k*4+c]=x>=5&&s?x+12:x;BW[k*4+c]=bw[i*4+c]}MU[k]=mu[i];CV[k]=cv[i]/128-1}
 for(let i=0;i<m;i++){F.set(f.subarray(i*3,i*3+3),i*3);F[(m+i)*3]=f[i*3]+n;F[(m+i)*3+1]=f[i*3+2]+n;F[(m+i)*3+2]=f[i*3+1]+n}
 return{P,N,BI,BW,MU,CV,F,n:n*2}});
function paint(b,main,sec,one){const id=MUSCLES,lv=new Float32Array(id.length);sec.forEach(m=>lv[id.indexOf(m)]=.5);main.forEach(m=>lv[id.indexOf(m)]=1);
 let a=new Float32Array(b.n);for(let i=0;i<b.n;i++)a[i]=one&&i>=b.n/2?0:lv[b.MU[i]];
 for(let k=0;k<2;k++){const s=new Float32Array(b.n),c=new Float32Array(b.n);for(let i=0;i<b.F.length;i+=3){const x=b.F[i],y=b.F[i+1],z=b.F[i+2],t=a[x]+a[y]+a[z];s[x]+=t;s[y]+=t;s[z]+=t;c[x]+=3;c[y]+=3;c[z]+=3}a=s.map((v,i)=>v/(c[i]||1))}return a}
/* ---------- Geräte ---------- */
const mats={};const mat=(c,r=.55,me=0)=>mats[c]||=new MeshStandardMaterial({color:c,roughness:r,metalness:me,...(c==='#7cc4ff'?{transparent:true,opacity:.35}:{})});
const STEEL='#a7adb8',FRAME='#5b6472',PAD='#30353f',PLATE='#3b414d',CABLE='#6b7280';
function kit(root){const add=(g,c)=>{const m=new Mesh(g,mat(c,c===PAD?.8:.45));m.castShadow=m.receiveShadow=c!=='#7cc4ff';root.add(m);return m};
 const K={box:(w,h,d,pos,rx=0,c=PAD)=>{const m=add(new BoxGeometry(w,h,d),c);m.position.copy(A3(pos));m.rotation.x=rx;return m},
 pad:(w,h,d,pos,rx=0)=>{const g=new Group();const c=add(new BoxGeometry(w-h,h,d-h*.6),PAD);g.add(c);for(const s of[-1,1]){const e=add(new CylinderGeometry(h/2,h/2,d-h*.6,12),PAD);e.rotation.x=PI/2;e.position.x=s*(w-h)/2;g.add(e)}g.position.copy(A3(pos));g.rotation.x=rx;root.add(g);return g},
 rod:(r=.014,c=STEEL)=>{const m=add(new CylinderGeometry(r,r,1,14),c);m.span=(a,b)=>{const d=b.clone().sub(a),l=d.length()||1e-4;m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.multiplyScalar(1/l));m.scale.set(1,l,1);return m};return m},
 fix:(a,b,r=.025,c=FRAME)=>K.rod(r,c).span(A3(a),A3(b)),
 bar:(len,plates,r=.0145)=>{const g=new Group(),b=add(new CylinderGeometry(r,r,len,14),STEEL);b.rotation.z=PI/2;g.add(b);for(const[x,rad,w]of plates||[])for(const s of[-1,1]){const p=add(new CylinderGeometry(rad,rad,w,36),PLATE);p.rotation.z=PI/2;p.position.x=s*x;g.add(p);const q=add(new CylinderGeometry(rad*.32,rad*.32,w+.006,24),STEEL);q.rotation.z=PI/2;q.position.x=s*x;g.add(q)}root.add(g);return g},
 db:()=>{const g=K.bar(.3,[[.115,.058,.075]],.014);g.hold=j=>{g.position.copy(j.G);g.quaternion.setFromUnitVectors(V(1,0,0),j.thumb)};return g},
 roll:(r,len,pos)=>{const m=add(new CylinderGeometry(r,r,len,20),PAD);m.rotation.z=PI/2;if(pos)m.position.copy(A3(pos));return m},
 disc:(r,w,c=PLATE)=>add(new CylinderGeometry(r,r,w,36),c),ball:(r,c=PLATE)=>add(new SphereGeometry(r,16,12),c),
 tower:(z,h=2.12,x=0)=>{K.fix([x-.12,0,z],[x-.12,h,z]);K.fix([x+.12,0,z],[x+.12,h,z]);K.fix([x-.12,h,z],[x+.12,h,z]);K.box(.4,.03,.4,[x,.015,z],0,FRAME);for(let i=0;i<8;i++)K.box(.19,.045,.1,[x,.12+i*.052,z],0,PLATE)},
 pulley:p=>{const m=add(new CylinderGeometry(.045,.045,.025,20),FRAME);m.rotation.z=PI/2;m.position.copy(A3(p));return A3(p)},V,A3};return K}
/* ---------- Bühne ---------- */
export const mix=(a,b,t)=>typeof a==='number'?a+(b-a)*t:Array.isArray(a)?a.map((v,i)=>mix(v,b[i],t)):a&&typeof a==='object'?Object.fromEntries(Object.keys(a).map(k=>[k,mix(a[k],b[k]??a[k],t)])):a;
let gl;
export async function show(el,id,still){const e=EX[id],b=await loadBody();if(!el.isConnected)return;
 if(!gl){gl=new WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});gl.shadowMap.enabled=true;gl.shadowMap.type=PCFShadowMap;gl.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';gl.domElement.setAttribute('role','img')}
 const cv=gl.domElement;el.replaceChildren(cv);cv.setAttribute('aria-label','3D-Animation der Übung');
 const sc=new Scene(),cam=new PerspectiveCamera(26,1,.1,30);
 sc.add(new HemisphereLight('#ffffff','#aeb6c6',1.5));const sun=new DirectionalLight('#fff',2.3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-1.6,right:1.6,top:1.8,bottom:-1.6,near:.5,far:9});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=4;sc.add(sun,sun.target);
 const rim=new DirectionalLight('#dfe8ff',.9);sc.add(rim,rim.target);
 const fl=new Mesh(new PlaneGeometry(9,9),new ShadowMaterial({opacity:.16}));fl.rotation.x=-PI/2;fl.receiveShadow=true;sc.add(fl);
 const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(b.P,3));g.setAttribute('normal',new BufferAttribute(b.N,3));g.setAttribute('skinIndex',new BufferAttribute(b.BI,4));g.setAttribute('skinWeight',new BufferAttribute(b.BW,4,true));g.setAttribute('hot',new BufferAttribute(paint(b,e.main,e.sec,e.one),1));g.setAttribute('cav',new BufferAttribute(b.CV,1));g.setIndex(new BufferAttribute(b.F,1));
 const bm=new MeshStandardMaterial({color:'#c3c8d2',roughness:.62});bm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float hot,cav;varying float vHot,vCav;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHot=hot;vCav=cav;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vHot,vCav;').replace('#include <color_fragment>','#include <color_fragment>\nvec3 c1=vec3(.27,.5,1.),c2=vec3(.012,.115,.95);diffuseColor.rgb=mix(diffuseColor.rgb,c1,smoothstep(.12,.38,vHot));diffuseColor.rgb=mix(diffuseColor.rgb,c2,smoothstep(.6,.88,vHot));diffuseColor.rgb*=clamp(1.-(vCav+.03)*.95,.6,1.08);')};
 const bones=Array.from({length:TOT},()=>new Bone()),sk=new Skeleton(bones,bones.map(()=>new Matrix4())),me=new SkinnedMesh(g,bm);me.bindMode='detached';me.bind(sk,new Matrix4());me.frustumCulled=false;me.castShadow=me.receiveShadow=true;sc.add(me);
 const root=new Group();sc.add(root);const K=kit(root),upd=e.gear(K)||(()=>{});
 const pose=t=>e.pose?e.pose(t,e.cyc?t:0):mix(e.from,e.to,t);
 const apply=t=>{const{M,J}=solve(pose(t));bones.forEach((x,i)=>x.matrixWorld.copy(M[i]));upd(J,t);return J};
 /* Bildausschnitt aus allen Haltungen */
 const lo=V(9,9,9),hi=V(-9,-9,-9);for(const t of[0,.2,.4,.6,.8,1]){const J=apply(t);for(const p of[J.head.clone().add(V(0,.16,0)),J.pel,...['R','L'].flatMap(s=>[J[s].S,J[s].E,J[s].G,J[s].K,J[s].A])]){lo.min(p);hi.max(p)}}for(const p of e.fit||[]){lo.min(A3(p));hi.max(A3(p))}
 lo.y=Math.min(lo.y,.0);const mid_=lo.clone().add(hi).multiplyScalar(.5),size=hi.clone().sub(lo);
 let yaw=(e.yaw??35)*PI/180,pit=(e.pitch??10)*PI/180,drag=null,run=true;if(gl.last?.id===id){yaw=gl.last.yaw;pit=gl.last.pit}
 cv.onpointerdown=v=>{drag=[v.clientX,v.clientY,yaw,pit];cv.setPointerCapture?.(v.pointerId)};cv.onpointermove=v=>{if(!drag)return;yaw=drag[2]-(v.clientX-drag[0])*.011;pit=Math.max(-.1,Math.min(1.2,drag[3]+(v.clientY-drag[1])*.006))};cv.onpointerup=cv.onpointercancel=()=>drag=null;
 const frame=ms=>{gl.last={id,yaw,pit};const w=el.clientWidth||1,h=el.clientHeight||1,pr=Math.min(2,devicePixelRatio||1);if(gl.w!==w||gl.h!==h||gl.pr!==pr){gl.w=w;gl.h=h;gl.pr=pr;gl.setPixelRatio(pr);gl.setSize(w,h,false)}
  const as=w/h,wide=Math.hypot(size.x*Math.cos(yaw),size.z*Math.sin(yaw))+.34,tall=size.y*Math.cos(pit)+Math.hypot(size.x,size.z)*Math.abs(Math.sin(pit))*.6+.16,tn=Math.tan(13*PI/180),d=Math.max(tall/2/tn,wide/2/tn/as)*1.04+.35;
  cam.aspect=as;cam.position.set(mid_.x+Math.sin(yaw)*Math.cos(pit)*d,mid_.y+Math.sin(pit)*d,mid_.z+Math.cos(yaw)*Math.cos(pit)*d);cam.lookAt(mid_);cam.updateProjectionMatrix();
  sun.target.position.copy(mid_);sun.position.set(mid_.x+Math.sin(yaw-.7)*2.4,mid_.y+3.6,mid_.z+Math.cos(yaw-.7)*2.4);rim.target.position.copy(mid_);rim.position.set(mid_.x+Math.sin(yaw+2.4)*3,mid_.y+1.5,mid_.z+Math.cos(yaw+2.4)*3);
  const T=e.dur||3000,p=(ms%T)/T;apply(show.t??(still?0:e.cyc?p:(1-Math.cos(p*2*PI))/2));gl.render(sc,cam)};
 const loop=ms=>{if(!run)return;if(cv.parentNode!==el||!el.isConnected||!el.clientWidth){stop();return}if(!document.hidden)frame(ms);requestAnimationFrame(loop)};
 const stop=()=>{run=false;g.dispose();bm.dispose();sk.dispose();fl.geometry.dispose();fl.material.dispose();sun.shadow.map?.dispose();root.traverse(o=>o.geometry?.dispose())};
 requestAnimationFrame(loop);return{stop,frame,view:(y,p)=>{yaw=y;pit=p}}}
show.ex=EX;
