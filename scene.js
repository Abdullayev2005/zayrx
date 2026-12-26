import * as T from './three.module.min.js';
import {city} from './city.js';
// Zayrx sahnasi (three.js). Model Blenderda qilingan: model.json (geometriya va detallar), x.webp (pishirilgan soya va sirt).
// Holatlar .key elementlaridan olinadi: data-b yig'ilish 0..1, data-g ochilib o'sish 0..1.
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=document.getElementById('gl');
const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),C=new T.PerspectiveCamera(26,1,1,140),D=30,H=8;C.position.z=D;

// Yorug'lik: tungi studiya, uzun oq chiroqlar metallda aks etadi
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
const env=new T.Scene();env.background=new T.Color('#17191c');
const lamp=(x,y,z,w,h,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
lamp(-7,3,9,5,15,'#fff',1.7);lamp(1.5,5,11,1.6,14,'#fff',2.6);lamp(8,-1,8,5,13,'#cfd6de',.7);lamp(0,11,0,16,8,'#fff',5);lamp(12,2,-3,3,14,'#fff',5);lamp(-12,0,-3,2,14,'#fff',3.5);lamp(0,-10,3,18,9,'#8a949e',1.2);
S.environment=new T.PMREMGenerator(R).fromScene(env,.015).texture;
const key=new T.DirectionalLight('#fff',2.2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=4;key.shadow.bias=-.0006;key.shadow.normalBias=.03;
Object.assign(key.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:60});S.add(key,key.target);

// Model ma'lumoti: ixcham ikkilik massivlar, har nuqtada detal raqami (pid)
const [J,orm]=await Promise.all([fetch('model.json').then(r=>r.json()),new T.TextureLoader().loadAsync('x.webp')]),info=J.parts;
const bin=(k,K)=>new K(Uint8Array.from(atob(J[k]),c=>c.charCodeAt(0)).buffer),geo=new T.BufferGeometry();
geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(bin('pos',Int16Array),v=>v/32767*J.scale),3));
for(const[k,f,K,n]of[['normal','nor',Int16Array,3],['uv','uv',Uint16Array,2],['color','col',Uint16Array,3]])geo.setAttribute(k,new T.BufferAttribute(bin(f,K),n,true));
geo.setIndex(new T.BufferAttribute(bin('idx',Uint16Array),1));
const pid=bin('pid',Uint8Array),si=new Uint16Array(pid.length*4),sw=new Float32Array(pid.length*4);pid.forEach((p,i)=>{si[i*4]=p;sw[i*4]=1});
geo.setAttribute('skinIndex',new T.BufferAttribute(si,4));geo.setAttribute('skinWeight',new T.BufferAttribute(sw,4));
orm.flipY=false;orm.anisotropy=8;
const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.42,roughness:1,roughnessMap:orm,aoMap:orm,aoMapIntensity:1,envMapIntensity:1.35});
const M=new T.SkinnedMesh(geo,mat);M.castShadow=M.receiveShadow=true;M.frustumCulled=false;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,V=a=>new T.Vector3(...a);
const P=info.map(p=>{const c=V(p.c),r=rnd();return{c,u:V(p.u),n:V(p.n),m:p.m,l:p.l,r,o:Math.min(1,Math.abs(p.m)*.62+rnd()*.38)*(p.l?.5:1),
 far:new T.Vector3((rnd()-.47)*12,(rnd()-.45)*13,-3-rnd()*11),ax:V([rnd()-.5,rnd()-.5,rnd()-.5]).normalize(),w:.7+rnd()*.9,bone:new T.Bone()}});
P.reduce((a,b)=>a.c.length()-a.c.z*2<b.c.length()-b.c.z*2?a:b).first=true; // g'oya: birinchi detal
for(const p of P)p.bone.matrixAutoUpdate=false;
M.bindMode='detached';M.bind(new T.Skeleton(P.map(p=>p.bone),P.map(p=>new T.Matrix4().makeTranslation(-p.c.x,-p.c.y,-p.c.z))),new T.Matrix4());
const G=new T.Group();G.add(M);S.add(G);

const cl=x=>Math.max(0,Math.min(1,x)),ss=x=>(x=cl(x))*x*(3-2*x),qs=x=>(x=cl(x))*x*x*(x*(x*6-15)+10);
// Prujinasimon yumshatish: tezlik ham uzluksiz, shuning uchun silkinish yo'q
const CT=city(S.environment),cur={},vel={},damp=(f,to,time,dt)=>{const w=2/time,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),d=cur[f]-to,t=(vel[f]+w*d)*dt;vel[f]=(vel[f]-w*t)*e;cur[f]=to+(d+t)*e};
const set=g=>{for(const f in g){cur[f]=g[f];vel[f]=0}};
const O={p:new T.Vector3(),q:new T.Quaternion(),s:new T.Vector3()},ptr={x:0,y:0};
let vw,vh,keys=[],intro=still?1:0,last=0,choice=null;
function measure(){vw=innerWidth;vh=cv.clientHeight||innerHeight;R.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.25),2));R.setSize(vw,vh,false);C.aspect=vw/vh;C.updateProjectionMatrix();
 keys=[...document.querySelectorAll('.key')].map(e=>{const r=e.getBoundingClientRect();return{e,y:r.top+scrollY+r.height/2,b:+e.dataset.b,g:+e.dataset.g||0}});keys[0].y=Math.min(keys[0].y,vh/2)}
const wide=()=>vw>820;
function aim(k){ // ekrandagi joy: markaz va balandlik, px
 if(k===keys[0])return wide()?{x:vw*.75,y:vh*.52-scrollY*.35,h:Math.min(vh*1.0,vw*.53)}:{x:vw*.54,y:vh*.57-scrollY*.35,h:vh*.38};
 if(k.e.id==='boshlash'){ // X shu bo'lim bilan birga kiradi va chiqadi, chegarada kesilmaydi
  const q=k.e.getBoundingClientRect();return wide()?{x:vw*.79,y:Math.min(Math.max(0,q.top)+vh*.52,q.bottom-vh*.48),h:Math.min(vh*.66,vw*.34)}:{x:vw*.54,y:q.top+vh*.3,h:vh*.36}}
 return wide()?{x:vw*.73,y:vh*.52,h:Math.min(vh*.72,vw*.4)}:{x:vw*.56,y:vh*.27,h:vh*.34}}
function goal(){const y=scrollY+vh/2;let i=0;while(i<keys.length-2&&y>keys[i+1].y)i++;
 const A=keys[i],B=keys[i+1],end=B.e.id==='boshlash'&&B.e.getBoundingClientRect().top<vh*1.4,t=end?1:qs((y-A.y)/(B.y-A.y)),a=aim(A),b=aim(B),v=(k,f)=>k.e.id==='boshlash'&&choice?choice[f]:k[f],m=(p,q)=>p+(q-p)*t;
 return{x:m(a.x,b.x),y:m(a.y,b.y),h:m(a.h,b.h),b:m(v(A,'b'),v(B,'b')),g:m(v(A,'g'),v(B,'g')),ry:-.34+Math.sin((i+t)*.75)*.34}}
function draw(now,snap){const dt=Math.min(.05,(now-last)/1000||.016),g=goal(),k=now/1000;last=now;
 if(cur.b===undefined)set({...g,px:0,py:0});if(still||snap)set(g);else{damp('b',g.b,.75,dt);damp('g',g.g,.75,dt);damp('ry',g.ry,.9,dt);damp('h',g.h,.5,dt);damp('px',ptr.x,1.1,dt);damp('py',ptr.y,1.1,dt)}
 cur.x=g.x;cur.y=g.y;if(intro<1)intro=Math.min(1,intro+dt/3);
 const wu=2*D*Math.tan(C.fov*Math.PI/360)/vh,s=cur.h*wu/H,gx=(cur.x-vw/2)*wu,gy=(vh/2-cur.y)*wu,B=cur.b*qs(.25+intro*.75);
 G.position.set(gx,gy,0);G.scale.setScalar(s);G.rotation.set(.07-cur.py*.05,cur.ry+cur.px*.1,0);
 key.position.set(gx-9,gy+12,17);key.target.position.set(gx,gy,0);
 const air=still?0:1,lift=.05+cur.g*.5+air*(Math.sin(k*.55)*.5+.5)*.05;
 for(const p of P){const t=p.first?1:qs((B*1.6-p.o)/.6),u=1-t,arc=Math.sin(t*Math.PI)*.9;
  O.p.copy(p.c).addScaledVector(p.n,lift*(1+p.r*.5)+arc).addScaledVector(p.u,cur.g*p.m*(1.5+p.r*1.2));
  if(u>0){O.p.lerp(p.far,u);O.p.x+=Math.sin(k*.22+p.r*9)*.35*u*air;O.p.y+=Math.cos(k*.18+p.r*7)*.35*u*air}
  O.q.setFromAxisAngle(p.ax,u*(p.w*1.5+Math.sin(k*.12+p.r*6)*.35*air));const z=.62+.38*t;O.s.setScalar(z);p.bone.matrixWorld.compose(O.p,O.q,O.s)}
 R.render(S,C)}

// Fon: logo ranglari, kvadrat piksellar bilan almashadi. Belgi rangi ham fonga qarab o'zgaradi
const sk=document.getElementById('sky'),sx=sk.getContext('2d',{alpha:false}),m2=document.getElementById('s2'),m3=document.getElementById('s3'),kim=document.getElementById('kim'),K='#141414',B='#43afff',W='#ffffff';
const cK=new T.Color('#4a4e54'),cB=new T.Color('#38a8ff'),cc0=new T.Color();let skey='';
function paint(){const night=kim.getBoundingClientRect().top<innerHeight*1.2,at=(e,a,b)=>cl((innerHeight*a-e.getBoundingClientRect().top)/(innerHeight*(a-b))),p=night?0:at(m2,.8,.2),q=night?0:at(m3,.8,.2);
 cc0.copy(cB).lerp(cK,ss(p*2-.5)).lerp(cB,ss(q*2-.5));mat.color.copy(cc0);
 const w=innerWidth,h=sk.clientHeight||innerHeight,k=[p.toFixed(3),q.toFixed(3),w,h].join();if(k===skey)return;skey=k;if(sk.width!==w||sk.height!==h){sk.width=w;sk.height=h}
 const t=q>0?q:p;sx.fillStyle=q>0?B:K;if(t>=1)sx.fillStyle=q>0?W:B;sx.fillRect(0,0,w,h);if(t<=0||t>=1)return;
 const n=w>820?16:8,c=Math.ceil(w/n),rows=Math.ceil(h/c);sx.fillStyle=q>0?W:B;
 for(let y=0;y<rows;y++)for(let x=0;x<n;x++){const r=Math.abs(Math.sin((x*12.9898+y*78.233)*1.7)*43758.5)%1,o=(y+.5)/rows*.5+r*.22,z=c*qs((t-o*.99)/.28);if(z>.3){const a=Math.round(x*c+(c-z)/2),b=Math.round(h-(y+1)*c+(c-z)/2);sx.fillRect(a,h-(h-b),Math.ceil(z),Math.ceil(z))}}}
const num=document.getElementById('num');let raf=0,off=false;const open=[...document.querySelectorAll('.see')],shown=()=>open.some(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight});
const form=document.getElementById('boshlash');let cc=null,cv2=0;
const loop=t=>{raf=0;paint();if(!shown())off=true;else{const k=kim.getBoundingClientRect(),f=form.getBoundingClientRect().top,town=k.top<innerHeight&&k.bottom>0;
 R.setScissorTest(false);R.shadowMap.autoUpdate=true;
 if(f<innerHeight||k.top>=innerHeight)draw(t,off);else{last=t;R.clear()}
 if(town){const to=Math.max(0,Math.min(1,-k.top/(k.height-innerHeight)));if(cc===null||still||off)cc=to;cc+=(to-cc)*(1-Math.exp(-Math.min(.05,(t-(cv2||t))/1000||.016)*3.2));cv2=t;
  const cut=Math.max(0,Math.min(vh,f)),pr=1;if(cut>0){R.setScissor(0,vh-cut,vw,cut*pr);R.setScissorTest(true);CT.render(R,vw,vh,cc,t);R.setScissorTest(false)}}
 num.style.opacity=qs((cc-.8)/.16);off=false;if(!still)go()}},go=()=>{if(!raf&&!document.hidden)raf=requestAnimationFrame(loop)};
addEventListener('scroll',go,{passive:true});addEventListener('visibilitychange',()=>{last=performance.now();go()});
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;ptr.x=e.clientX/innerWidth*2-1;ptr.y=1-e.clientY/innerHeight*2},{passive:true});
const ro=new ResizeObserver(()=>{measure();go()});ro.observe(document.body);ro.observe(cv);
addEventListener('zayrx:stage',e=>{choice=e.detail;go()});
paint();measure();document.documentElement.classList.add('gl');draw(performance.now());go();
setTimeout(()=>CT.warm(R),1500); // shaderlar oldindan tayyorlanadi, sahnaga kirganda qotmaydi
