import * as T from './three.module.min.js';
// Miqyos sahnasi: 110 ta X monolit, har biri bitta loyiha. Joylashuvi o'nburchakli girih yulduzi ({10/3}): 10 chiziq x 11 X.
export function city(envMap){
const S=new T.Scene(),C=new T.PerspectiveCamera(38,1,1,18000),RAD=760,D=RAD*Math.cos(Math.PI*.3),HZ=new T.Color('#2f5a94'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
S.fog=new T.FogExp2(HZ,.004);S.environment=envMap;
// Osmon: ufqda ko'k tuman, tepada tun
const dome=new T.Mesh(new T.SphereGeometry(7000,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{h:{value:HZ}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 p;uniform vec3 h;void main(){float y=max(p.y,0.);vec3 c=mix(h,vec3(.003,.008,.02),1.-exp(-y*4.6));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));dome.renderOrder=-5;S.add(dome);
const key=new T.DirectionalLight('#dbe8ff',2.4);key.position.set(300,900,500);S.add(key,new T.HemisphereLight('#9db9dd','#0a1424',.8));
// X shakli: 5 qatlam plita, balandligi 40 metr
const q=[[-3.3,4],[-1.1,4],[0,2],[1.1,4],[3.3,4],[1.1,0],[3.3,-4],[1.1,-4],[0,-2],[-1.1,-4],[-3.3,-4],[-1.1,0]].reverse().map(p=>new T.Vector2(p[0]*5,p[1]*5+20));
const g=new T.ExtrudeGeometry(new T.Shape(q),{depth:1.5,bevelEnabled:true,bevelThickness:.14,bevelSize:.14,bevelOffset:-.14,bevelSegments:1}),m=new T.MeshStandardMaterial({color:'#93a5c0',metalness:.92,roughness:.3,envMapIntensity:1.5});
const spots=[],off=[0,.1,.309,.52,.63,.74];
for(let c=0;c<10;c++){const a=c*Math.PI/5,n=[Math.sin(a),Math.cos(a)],t=[Math.cos(a),-Math.sin(a)];for(const o of off)for(const s of o?[1,-1]:[1])spots.push({x:n[0]*D+t[0]*o*s*RAD,z:n[1]*D+t[1]*o*s*RAD,a,c})}
const X=new T.InstancedMesh(g,m,spots.length*5),Y=new T.InstancedMesh(g,m,spots.length*5),O=new T.Object3D(),col=new T.Color();
spots.forEach((p,i)=>{const k=.72+((i*37)%11)/11*.5;for(let j=0;j<5;j++){O.position.set(p.x,0,p.z);O.rotation.y=p.a;O.updateMatrix();const M=O.matrix.clone().multiply(new T.Matrix4().makeTranslation(0,0,(j-2)*2-.75));X.setMatrixAt(i*5+j,M);Y.setMatrixAt(i*5+j,M);col.setScalar(k*(j===2?.6:1));X.setColorAt(i*5+j,col);Y.setColorAt(i*5+j,col)}});
X.frustumCulled=Y.frustumCulled=false;Y.scale.y=-1;S.add(X,Y);
// Nam yer: ostidagi aks xira ko'rinadi
const floor=new T.Mesh(new T.CircleGeometry(6500,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#050d1d',transparent:true,opacity:.8,depthWrite:false}));floor.renderOrder=1;S.add(floor);
// Naqsh chiziqlari: yorug' yo'llar
const cv=document.createElement('canvas');cv.width=128;cv.height=4;const x=cv.getContext('2d'),gr=x.createLinearGradient(0,0,128,0);gr.addColorStop(0,'#0000');gr.addColorStop(.5,'#fff');gr.addColorStop(1,'#0000');x.fillStyle=gr;x.fillRect(0,0,128,4);
const glow=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),color:'#2f7dff',transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,fog:false}),core=new T.MeshBasicMaterial({color:'#cfe2ff',transparent:true,depthWrite:false,fog:false,toneMapped:false});
const roads=[],line=(a,d,len,w,at)=>{const h=new T.Group();for(const[k,mt,y]of[[w*20,glow,.15],[w,core,.3]]){const r=new T.Mesh(new T.PlaneGeometry(k,len).rotateX(-Math.PI/2).rotateY(Math.PI/2),mt);r.position.y=y;r.renderOrder=2;h.add(r)}h.position.set(Math.sin(a)*d,0,Math.cos(a)*d);h.rotation.y=a;h.at=at;roads.push(h);S.add(h)};
// Girih: katta {10/3} yulduz (X'lar shu chiziqlarda), ichida {10/4} va kichik {10/3}, tashqarida halqa va o'nburchaklar
const pi=Math.PI,r2=D/Math.cos(pi/10),r3=r2*Math.cos(pi*.4)/Math.cos(pi/10),star=(rad,h,off,w,at)=>{for(let c=0;c<10;c++)line(c*pi/5+off,rad*Math.cos(h),2*rad*Math.sin(h),w,at+((c*3)%10)*.018)};
star(RAD,pi*.3,0,2.4,.2);star(r2,pi*.4,pi/10,1.7,.44);star(r3,pi*.3,pi/10,1.2,.56);star(RAD,pi*.1,0,1.7,.46);star(RAD*1.236,pi*.2,pi/10,1.7,.5);star(RAD*1.236,pi*.1,pi/10,1.2,.54);

// Odam: miqyos o'lchovi
const pc=document.createElement('canvas');pc.width=128;pc.height=320;const p=pc.getContext('2d');p.fillStyle='#01040c';p.beginPath();p.arc(64,34,21,0,7);p.fill();p.beginPath();p.moveTo(54,52);p.quadraticCurveTo(30,58,24,84);p.lineTo(18,176);p.quadraticCurveTo(22,186,30,178);p.lineTo(35,110);p.lineTo(34,196);p.lineTo(39,312);p.lineTo(58,314);p.lineTo(63,206);p.lineTo(66,206);p.lineTo(72,314);p.lineTo(91,312);p.lineTo(94,196);p.lineTo(93,110);p.lineTo(98,178);p.quadraticCurveTo(106,186,110,176);p.lineTo(104,84);p.quadraticCurveTo(98,58,74,52);p.fill();
const pt=new T.CanvasTexture(pc);pt.colorSpace=T.SRGBColorSpace;const man=y=>{const b=new T.Mesh(new T.PlaneGeometry(.76,1.9),new T.MeshBasicMaterial({map:pt,transparent:true,opacity:y>0?1:.5,alphaTest:.05,side:T.DoubleSide,fog:false}));b.position.set(-1.3,.95*y,D+29);b.scale.y=y;b.renderOrder=y>0?3:1.5;S.add(b)};man(1);man(-1);
const v=(...a)=>new T.Vector3(...a),pos=new T.CatmullRomCurve3([v(.4,1.8,D+50),v(4,4.5,D+80),v(60,55,D+230),v(260,420,D+620),v(330,1250,D+560),v(0,2950,190)],false,'centripetal'),
look=new T.CatmullRomCurve3([v(0,11.5,D),v(0,15,D),v(0,10,D-60),v(0,0,D*.45),v(0,0,20),v(0,0,0)],false,'centripetal'),L=v(0,0,0),e=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
return{warm(R){R.compile(S,C)},render(R,w,h,c,now){const t=Math.max(0,Math.min(1,c)),u=t<.12?t*.5:.06+(t-.12)/.88*.94;C.aspect=w/h;C.fov=C.aspect<1?56:38;
 pos.getPoint(u,C.position);look.getPoint(u,L);if(C.aspect<1)C.position.y*=1+e(u*1.4-.4)*.55;C.lookAt(L);C.updateProjectionMatrix();
 S.fog.density=.0042*Math.pow(1-e(u*1.15),2.2)+.00011;roads.forEach((r,i)=>{const k=e((u-r.at)/.26);r.scale.x=Math.max(.0001,k);r.visible=k>0});glow.opacity=.34+.3*e(u)+(still?0:Math.sin(now/1400)*.03);
 R.render(S,C)}}}
