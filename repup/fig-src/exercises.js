/* Übungen: z = vorne, y = oben, x = seitlich (Meter). Fußpunkte sind Knöchel. */
export const MUSCLES=['none','upperchest','chest','frontdelt','sidedelt','reardelt','biceps','triceps','forearm','abs','obliques','traps','lats','midback','lowerback','glutes','quads','hams','adductors','calves','abductors'];
export const NAMES={upperchest:'Obere Brust',chest:'Brust',frontdelt:'Vordere Schulter',sidedelt:'Seitliche Schulter',reardelt:'Hintere Schulter',biceps:'Bizeps',triceps:'Trizeps',forearm:'Unterarme',abs:'Bauch',obliques:'Seitlicher Bauch',traps:'Trapez',lats:'Latissimus',midback:'Mittlerer Rücken',lowerback:'Unterer Rücken',glutes:'Po',quads:'Beinstrecker',hams:'Beinbeuger',adductors:'Adduktoren',calves:'Waden',abductors:'Abduktoren'};
const PI=Math.PI,L=(a,b,t)=>a+(b-a)*t,IN=[-1,0,0],FWD=[0,.1,1];
export const stand={foot:[.15,.085,-.01],pole:[.15,0,1],toe:[.18,0,1]},sitLeg=(z=.42,x=.17)=>({foot:[x,.085,z],pole:[.25,1,.6],toe:[.2,0,1]});
const seat=(K,y,z=0,back)=>{K.pad(.36,.07,.4,[0,y-.035,z+.04]);K.fix([0,0,z],[0,y-.07,z],.035);K.fix([-.24,.02,z],[.24,.02,z]);if(back!=null){const l=.7,a=back,c=l/2+.06;K.pad(.32,.07,l,[0,y+.06+Math.cos(a)*c+Math.sin(-a)*-.115,z+Math.sin(a)*c-Math.cos(a)*.145],a-PI/2)}};
const cable=(K,p,get)=>{const P=K.pulley(p),r=K.rod(.005,'#4b5563');return J=>r.span(P,get(J))};
const m2=(a,b)=>a.clone().add(b).multiplyScalar(.5);
const dbs=K=>{const r=K.db(),l=K.db();return J=>{r.hold(J.R);l.hold(J.L)}};
const rope=(K,p)=>{const c=cable(K,p,J=>J.knot),a=K.rod(.012,'#2b3038'),b=K.rod(.012,'#2b3038'),e=[K.ball(.021),K.ball(.021)];const P=K.A3(p);return J=>{const h=m2(J.R.G,J.L.G),d=P.clone().sub(h).normalize();J.knot=h.addScaledVector(d,.13);c(J);['R','L'].forEach((s,i)=>{const o=J[s].G.clone().addScaledVector(J[s].G.clone().sub(J.knot).normalize(),.06);[a,b][i].span(J.knot,o);e[i].position.copy(o)})}};
export const EX={
latpull:{main:['lats'],sec:['midback','biceps','reardelt'],yaw:148,pitch:12,fit:[[0,1.95,.5]],
 from:{pel:[.55,0],lean:-.1,look:.05,arm:{hand:[.43,1.6,.14],pole:[.7,-1,-.15],thumb:IN},leg:sitLeg()},
 to:{pel:[.55,0],lean:-.24,bend:-.08,look:.1,arm:{hand:[.43,1.13,.15],pole:[.55,-1,-.35],thumb:IN},leg:sitLeg()},
 gear(K){seat(K,.45);K.roll(.05,.5,[0,.69,.3]);K.fix([0,.69,.3],[0,.69,.9]);K.tower(.9);K.fix([0,2.12,.9],[0,2.12,.15]);const c=cable(K,[0,2.08,.15],J=>m2(J.R.G,J.L.G)),b=K.rod(.015),e=[K.rod(.015),K.rod(.015)];return J=>{c(J);b.span(J.L.G,J.R.G);['R','L'].forEach((s,i)=>{const x=i?-1:1;e[i].span(J[s].G,J[s].G.clone().add(K.V(x*.11,-.05,0)))})}}},
h_tbar:{main:['midback','lats'],sec:['reardelt','traps','biceps'],yaw:122,pitch:16,fit:[[0,.3,1.05],[0,.1,-.8]],
 from:{pel:[.98,-.12],lean:.8,bend:.08,look:-.35,arm:{hand:[.23,.725,.29],pole:[.5,.4,-.7],thumb:FWD,prot:.22},leg:{foot:[.17,.185,-.36],pole:[.1,0,1],toe:[.12,0,1]}},
 to:{pel:[.98,-.12],lean:.8,bend:-.06,look:-.3,arm:{hand:[.23,1.0,.08],pole:[.5,.7,-.8],thumb:FWD,prot:-.2},leg:{foot:[.17,.185,-.36],pole:[.1,0,1],toe:[.12,0,1]}},
 /* Hebel hinten gelagert, unter dem Polster durch, Griffe links und rechts, Scheiben vorne */
 gear(K){const D='#2b3038',F='#5b6472',S='#a7adb8',P=[0,.2,-.74],w=PI/2+.8;
  for(const x of[-1,1]){K.box(.07,.06,1.42,[x*.3,.03,-.08],0,F);K.box(.22,.03,.36,[x*.17,.085,-.32],0,D);K.box(.05,.07,.05,[x*.25,.05,-.32],0,F);K.fix([x*.15,.06,.3],[x*.12,1.06,.3],.03);K.box(.03,.2,.08,[x*.055,.15,-.74],0,F)}
  for(const z of[-.74,.3])K.box(.66,.06,.08,[0,.05,z],0,F);K.box(.09,.14,.07,[0,.13,.3],0,D);
  K.pad(.32,.08,.34,[0,1.2,.29],w);K.pad(.23,.08,.2,[0,1.0,.09],w);K.box(.24,.03,.46,[0,1.09,.235],w,D);
  const beam=K.box(.065,.075,1.24,[0,0,0],0,F),end=K.rod(.024,S),ax=K.rod(.045,S),q=K.rod(.017,S),r=[0,1].map(()=>[K.rod(.017,S),K.rod(.022,D)]),d=[[.19,.045],[.19,.045],[.13,.035]].map(([a,b])=>[K.disc(a,b),K.disc(a*.3,b+.01,S)]);
  const at=(a,x,y,z)=>K.V(x,P[1]+y*Math.cos(a)+z*Math.sin(a),P[2]+z*Math.cos(a)-y*Math.sin(a)),H=.33,R=1.1;ax.span(K.V(-.1,P[1],P[2]),K.V(.1,P[1],P[2]));
  return J=>{const g=m2(J.R.G,J.L.G),y=g.y-P[1],z=g.z-P[2],l=Math.hypot(y,z),a=Math.atan2(y,z)-Math.asin(Math.min(1,H/l)),n=Math.sqrt(Math.max(0,l*l-H*H)),dir=at(a,0,0,1).sub(at(a,0,0,0));
   beam.position.copy(at(a,0,0,.62));beam.rotation.x=-a;end.span(at(a,0,0,1.2),at(a,0,0,1.68));q.span(at(a,-.23,0,1.2),at(a,.23,0,1.2));
   r.forEach(([u,v],i)=>{const x=i?-.23:.23;u.span(at(a,x,0,1.2),at(a,x,H,n+.09));v.span(at(a,x,H,n+.09),at(a,x,H,n-.08))});
   d.forEach(([u,v],i)=>{const c=at(a,0,0,1.4+i*.055);for(const o of[u,v]){o.position.copy(c);o.quaternion.setFromUnitVectors(K.V(0,1,0),dir)}})}}},
h_highrow:{main:['lats','midback'],sec:['reardelt','biceps','traps'],yaw:140,pitch:14,fit:[[0,1.95,.6]],
 from:{pel:[.55,0],lean:.1,look:-.1,arm:{hand:[.25,1.47,.44],pole:[.5,-1,-.1],thumb:[-.7,.7,0],prot:.2},leg:sitLeg()},
 to:{pel:[.55,0],lean:-.04,bend:-.08,look:.02,arm:{hand:[.3,1.1,.13],pole:[.35,-1,-.6],thumb:[-.6,.8,0],prot:-.15},leg:sitLeg()},
 gear(K){seat(K,.45);K.pad(.24,.07,.34,[0,.93,.2],-PI/2+.05);K.fix([0,.9,.24],[0,.9,.9]);K.fix([0,0,.9],[0,1.95,.9],.035);K.fix([-.38,1.95,.9],[.38,1.95,.9],.03);const a=['R','L'].map(()=>[K.rod(.02,'#5b6472'),K.rod(.015),K.disc(.17,.05)]);return J=>['R','L'].forEach((s,i)=>{const x=i?-1:1,P=K.V(x*.36,1.95,.9),G=J[s].G,o=G.clone().add(K.V(x*.09,0,.03));a[i][0].span(P,o);a[i][1].span(G.clone().add(K.V(-x*.05,.04,0)),o);a[i][2].position.copy(P).lerp(o,.5).add(K.V(x*.06,0,0));a[i][2].rotation.z=PI/2})}},
h_recline:{main:['biceps'],sec:['forearm','frontdelt'],yaw:52,pitch:12,
 pose:t=>({pel:[.52,.1],lean:-.92,look:.35,arm:{dir:[.14,-1,-.12+t*.12],pole:[.1,0,-1],flex:L(.12,2.25,t),thumb:'l'},leg:sitLeg(.56,.2)}),
 gear(K){seat(K,.42,.1,-.92);return dbs(K)}},
hammer:{main:['biceps','forearm'],sec:['frontdelt'],yaw:38,
 pose:t=>({pel:[.93,0],arm:{dir:[.1,-1,.02+t*.1],pole:[.05,0,-1],flex:L(.14,2.2,t),thumb:'f'},leg:stand}),gear:dbs},
bench:{main:['chest','upperchest'],sec:['triceps','frontdelt'],yaw:50,pitch:24,fit:[[-.7,1.3,-.2],[.7,1.3,-.2]],
 from:{pel:[.53,.2],lean:-PI/2,bend:-.12,look:.1,arm:{hand:[.39,.735,-.1],pole:[.6,-1,.35],thumb:IN,prot:-.12},leg:{foot:[.27,.085,.58],pole:[.3,1,.5],toe:[.3,0,1]}},
 to:{pel:[.53,.2],lean:-PI/2,bend:-.12,look:.1,arm:{hand:[.39,1.13,-.27],pole:[.6,-1,.35],thumb:IN,prot:.05},leg:{foot:[.27,.085,.58],pole:[.3,1,.5],toe:[.3,0,1]}},
 gear(K){K.pad(.3,.07,1.2,[0,.395,-.25]);K.fix([0,0,.2],[0,.36,.2],.03);K.fix([0,0,-.7],[0,.36,-.7],.03);K.fix([-.22,.02,.2],[.22,.02,.2]);for(const x of[-.56,.56]){K.fix([x,0,-.55],[x,1.1,-.55],.028);K.fix([x,1.1,-.55],[x,1.06,-.47],.018)}K.fix([-.56,.03,-.55],[.56,.03,-.55],.028);const b=K.bar(1.75,[[.68,.21,.045],[.735,.17,.035]]);return J=>b.position.copy(m2(J.R.G,J.L.G))}},
h_latone:{main:['sidedelt'],sec:['frontdelt','traps'],one:1,yaw:22,
 pose:t=>{const a=L(.12,1.5,t);return{pel:[.93,0],arm:{dir:[Math.sin(a),-Math.cos(a),L(.3,.12,t)],pole:[.1,-.2,-1],flex:.22,thumb:[0,.15,1]},armL:{hand:[.2,1.02,.09],pole:[1,0,-.6],thumb:[0,1,.3]},leg:{...stand,foot:[.17,.085,-.01]}}},
 gear(K){K.tower(.1,2.12,-1.0);const c=cable(K,[-.84,.12,.22],J=>J.R.G),h=K.rod(.015);return J=>{c(J);h.span(J.R.G.clone().addScaledVector(J.R.thumb,-.06),J.R.G.clone().addScaledVector(J.R.thumb,.06))}}},
v_einarmiges_trizepsdruecken_kabel_:{main:['triceps'],sec:['forearm'],one:1,yaw:112,pitch:8,
 pose:t=>({pel:[.93,0],lean:.1,arm:{dir:[.06,-1,-.02],pole:[.05,0,-1],flex:L(2.0,.06,t),thumb:'-l'},armL:{hand:[.2,1.02,.12],pole:[1,0,-.6],thumb:[0,1,.3]},leg:stand}),
 gear(K){K.tower(.85,2.12,.2);K.fix([.2,2.12,.85],[.2,2.12,.42]);const c=cable(K,[.2,2.08,.42],J=>J.R.G),h=K.rod(.015);return J=>{c(J);h.span(J.R.G.clone().addScaledVector(J.R.thumb,-.06),J.R.G.clone().addScaledVector(J.R.thumb,.06))}}},
ohext:{main:['triceps'],sec:['forearm','abs'],yaw:118,pitch:8,
 pose:t=>({pel:[.89,0],lean:.32,look:-.15,arm:{dir:[-.12,.72,.7],pole:[.35,-.65,.75],flex:L(2.25,.12,t),thumb:'f'},leg:{foot:[.13,.085,.24],pole:[.1,0,1],toe:[.1,0,1]},legL:{foot:[.13,.085,-.32],pole:[.1,0,1],toe:[.15,0,1]}}),
 gear(K){K.tower(-1.1);return rope(K,[0,1.12,-1.0])}},
incline:{main:['upperchest','chest'],sec:['frontdelt','triceps'],yaw:48,pitch:18,
 from:{pel:[.52,.15],lean:-1.02,look:.2,arm:{hand:[.42,.9,-.1],pole:[.6,-1,.1],thumb:IN,prot:-.12},leg:sitLeg(.62,.22)},
 to:{pel:[.52,.15],lean:-1.02,look:.2,arm:{hand:[.2,1.36,-.2],pole:[.8,-1,.1],thumb:IN,prot:.08},leg:sitLeg(.62,.22)},
 gear(K){seat(K,.42,.15,-1.02);return dbs(K)}},
v_schulterdruecken_sitzend_kurzhantel_:{main:['frontdelt','sidedelt'],sec:['triceps','upperchest','traps'],yaw:32,
 from:{pel:[.55,0],lean:-.2,look:.12,arm:{hand:[.4,1.17,.02],pole:[.5,-1,.25],thumb:IN},leg:sitLeg(.44,.22)},
 to:{pel:[.55,0],lean:-.2,look:.05,arm:{hand:[.21,1.66,-.06],pole:[.9,-.5,.35],thumb:IN},leg:sitLeg(.44,.22)},
 gear(K){seat(K,.45,0,-.2);return dbs(K)}},
legpress:{main:['quads','glutes'],sec:['hams','adductors','calves'],yaw:104,pitch:16,fit:[[0,1.35,.75]],
 from:{pel:[.4,-.25],lean:-.85,look:.4,arm:{hand:[.31,.36,-.05],pole:[.6,.2,-1],thumb:[0,.3,1]},leg:{foot:[.17,.76,.13],pole:[.4,1,-.8],toe:[.12,.72,-.7]}},
 to:{pel:[.4,-.25],lean:-.85,look:.4,arm:{hand:[.31,.36,-.05],pole:[.6,.2,-1],thumb:[0,.3,1]},leg:{foot:[.17,1.0,.37],pole:[.4,1,-.8],toe:[.12,.72,-.7]}},
 gear(K){K.pad(.4,.08,.8,[0,.6,-.6],-.85-PI/2);K.pad(.38,.08,.3,[0,.27,-.17],-.2);K.fix([0,0,-.2],[0,.25,-.2],.035);K.fix([0,0,-.8],[0,.62,-.75],.03);for(const x of[-.34,.34]){K.fix([x,.25,.05],[x,1.5,1.3],.024);K.fix([x,0,1.25],[x,1.48,1.28],.028);K.fix([x,.02,-.8],[x,.02,1.25],.026);K.fix([x*.92,.33,-.13],[x*.92,.4,.05],.014)}K.fix([-.34,.02,-.2],[.34,.02,-.2]);
  const p=K.box(.56,.04,.42,[0,0,0],0,'#5b6472'),b=K.bar(1.05,[[.44,.17,.05],[.5,.17,.05]],.02),q=[K.rod(.022,'#5b6472'),K.rod(.022,'#5b6472')];return J=>{const c=m2(J.R.A,J.L.A),n=K.V(0,Math.SQRT1_2,Math.SQRT1_2);c.addScaledVector(n,.112);p.position.copy(c).add(K.V(0,.035,-.035));p.quaternion.setFromUnitVectors(K.V(0,1,0),n);b.position.copy(c).addScaledVector(n,.26);q.forEach((o,i)=>o.span(c.clone().add(K.V(i?-.2:.2,0,0)),b.position.clone().add(K.V(i?-.2:.2,0,0))))}}},
legext:{main:['quads'],sec:[],yaw:55,pitch:12,
 pose:t=>({pel:[.64,0],lean:-.22,look:.1,arm:{hand:[.27,.56,-.02],pole:[.5,0,-1],thumb:[0,0,1]},leg:{dir:[.1,-.02,1],pole:[0,1,0],flex:L(1.75,.1,t)}}),
 gear(K){K.pad(.4,.08,.5,[0,.5,.1]);seat(K,.5,-.02,-.22);for(const x of[-.27,.27])K.fix([x,.4,-.02],[x,.56,-.02],.014);K.fix([.29,0,.42],[.29,.62,.42],.03);const r=K.roll(.055,.4),l=K.rod(.02,'#5b6472');return J=>{const a=m2(J.R.A,J.L.A),k=m2(J.R.K,J.L.K),o=J.R.shinF.clone().add(J.L.shinF).normalize();a.addScaledVector(o,.095).addScaledVector(J.R.shin,-.05);r.position.copy(a);const e=a.clone();e.x=.29;k.x=.29;l.span(k,e)}}},
v_beinbeuger_liegend:{main:['hams'],sec:['calves','glutes'],yaw:118,pitch:18,
 pose:t=>({pel:[.66,0],lean:PI/2-.04,bend:-.06,look:-.35,arm:{hand:[.25,.42,.66],pole:[1,.1,.2],thumb:[0,0,1]},leg:{dir:[.05,-.06,-1],pole:[0,-1,0],flex:L(.08,1.95,t),toe:undefined}}),
 gear(K){K.pad(.36,.08,1.25,[0,.5,.25]);K.fix([0,0,.7],[0,.46,.7],.035);K.fix([0,0,-.2],[0,.46,-.2],.035);K.fix([-.25,.02,.7],[.25,.02,.7]);K.fix([-.25,.02,-.2],[.25,.02,-.2]);K.fix([-.25,.42,.6],[-.25,.42,.74],.015);K.fix([.25,.42,.6],[.25,.42,.74],.015);K.fix([-.25,.42,.7],[.25,.42,.7],.018);K.fix([.27,0,-.43],[.27,.62,-.43],.03);const r=K.roll(.055,.42),l=K.rod(.02,'#5b6472');return J=>{const a=m2(J.R.A,J.L.A),k=m2(J.R.K,J.L.K);a.addScaledVector(J.R.shinF,-.1).addScaledVector(J.R.shin,-.05);r.position.copy(a);const e=a.clone();e.x=.27;k.x=.27;l.span(k,e)}}},
v_adduktorenmaschine:{main:['adductors'],sec:[],yaw:12,pitch:32,
 pose:t=>{const a=L(.82,.13,t);return{pel:[.58,0],lean:-.28,look:.15,arm:{hand:[.29,.52,.02],pole:[.6,0,-1],thumb:[0,0,1]},leg:{dir:[Math.sin(a),-.02,Math.cos(a)],pole:[0,1,0],flex:1.5}}},
 gear(K){K.pad(.4,.08,.42,[0,.44,.05]);seat(K,.45,-.02,-.28);const a=[0,1].map(()=>[K.box(.045,.11,.17,[0,0,0]),K.rod(.02,'#5b6472')]);return J=>['R','L'].forEach((s,i)=>{const j=J[s],x=i?-1:1,n=K.V(-x*Math.abs(j.thigh.z),0,x*j.thigh.x*x);const p=j.K.clone().addScaledVector(j.thigh,-.07).addScaledVector(n,.088);a[i][0].position.copy(p);a[i][0].rotation.y=Math.atan2(j.thigh.x,j.thigh.z);a[i][1].span(p,K.V(0,.36,.12))})}},
ccrunch:{main:['abs'],sec:['obliques'],yaw:62,pitch:10,
 pose:t=>({pel:[.5,L(-.02,-.1,t)],lean:L(.12,.5,t),bend:L(.05,1.15,t),look:L(.05,.3,t),arm:{on:'head',hand:[.1,1.7,.17],pole:[.5,-1,.5],thumb:'f'},leg:{foot:[.12,.07,L(-.37,-.37,t)],pole:[.05,-1,1],toe:[0,-.12,-1]}}),
 gear(K){K.tower(.95);K.fix([0,2.12,.95],[0,2.12,.5]);K.box(.6,.03,.75,[0,.015,-.1],0,'#8b93a3');return rope(K,[0,2.08,.5])}},
v_hyperextensions:{main:['lowerback','glutes'],sec:['hams'],yaw:118,pitch:10,
 pose:t=>({pel:[.92,L(0,0,t)],lean:L(1.75,.62,t),bend:L(.35,-.05,t),look:L(0,-.05,t),arm:{on:'chest',hand:[.09,1.28,.17],pole:[1,-.6,0],thumb:[0,0,1]},leg:{dir:[.05,-.8,-.6],pole:[0,-.6,.8],flex:.04,toe:[.1,-.25,1]}}),
 gear(K){K.pad(.4,.1,.26,[0,.76,.05],.64-PI/2);K.fix([0,0,.12],[0,.74,.1],.035);K.fix([0,.03,-.75],[0,.03,.4],.03);K.fix([-.25,.02,.4],[.25,.02,.4]);K.fix([-.25,.02,-.75],[.25,.02,-.75]);K.box(.44,.03,.34,[0,.19,-.45],.25,'#5b6472');K.roll(.05,.42,[0,.33,-.6]);K.fix([0,.03,-.62],[0,.33,-.6],.02);const d=K.disc(.15,.04);return J=>{const c=m2(J.R.G,J.L.G),n=K.V(0,0,1).applyQuaternion(J.Q2);d.position.copy(c).addScaledVector(n,.0);d.quaternion.setFromUnitVectors(K.V(0,1,0),n)}}},
};
