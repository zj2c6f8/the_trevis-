import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db6b4);
scene.fog = new THREE.FogExp2(0x9db6b4, 0.0028);
const camera = new THREE.PerspectiveCamera(68, innerWidth/innerHeight, .1, 1200);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdcecff,0x526044,2.0));
const sun = new THREE.DirectionalLight(0xffe4bd,3.1); sun.position.set(-90,140,65); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-140; sun.shadow.camera.right=140; sun.shadow.camera.top=140; sun.shadow.camera.bottom=-140; scene.add(sun);

const mat = (color,rough=.9)=>new THREE.MeshStandardMaterial({color,roughness:rough});
const groundMat=mat(0x526b43), roadMat=mat(0x756c58), waterMat=new THREE.MeshStandardMaterial({color:0x4e8990,roughness:.24,metalness:.08,transparent:true,opacity:.88});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(700,700,90,90),groundMat); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

// Gently rolling highland terrain
const pos=ground.geometry.attributes.position;
for(let i=0;i<pos.count;i++){const x=pos.getX(i), y=pos.getY(i); pos.setZ(i, Math.sin(x*.018)*3+Math.cos(y*.014)*4+Math.sin((x+y)*.035)*1.4);}
ground.geometry.computeVertexNormals();

// Winding country road
const roadPts=[];
for(let z=125;z>=-145;z-=8) roadPts.push(new THREE.Vector3(Math.sin(z*.018)*28, .25, z));
const roadCurve=new THREE.CatmullRomCurve3(roadPts);
const road=new THREE.Mesh(new THREE.TubeGeometry(roadCurve,180,5.2,8,false),roadMat);
road.scale.y=.045; road.position.y=.2; road.receiveShadow=true; scene.add(road);

// Distant layered mountains
for(let i=0;i<18;i++){
 const a=i/18*Math.PI*2, r=230+Math.random()*55, h=45+Math.random()*65;
 const m=new THREE.Mesh(new THREE.ConeGeometry(34+Math.random()*28,h,7),mat(i%2?0x53685a:0x687c6b));
 m.position.set(Math.cos(a)*r,h*.43,Math.sin(a)*r-25); m.scale.z=1.5; m.castShadow=true; scene.add(m);
}
// Forest clusters
function tree(x,z,s=1){
 const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(s);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,4.2,7),mat(0x59432d)); trunk.position.y=2.1; trunk.castShadow=true; g.add(trunk);
 for(let j=0;j<3;j++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.4-j*.25,1),mat([0x294d38,0x365d3d,0x486a43][j])); crown.position.set((Math.random()-.5)*.8,4.1+j*1.1,(Math.random()-.5)*.8); crown.scale.set(1.1,.9,1); crown.castShadow=true; g.add(crown);}
 scene.add(g);
}
for(let i=0;i<460;i++){const x=(Math.random()-.5)*620,z=(Math.random()-.5)*620; if(Math.abs(x-Math.sin(z*.018)*28)>13) tree(x,z,.65+Math.random()*1.1);}
for(let i=0;i<35;i++){tree(-55+i*3.3,-35+Math.sin(i*.4)*5,1.15);}

// Paddy fields
for(let i=0;i<7;i++){
 const f=new THREE.Mesh(new THREE.PlaneGeometry(23,16),new THREE.MeshStandardMaterial({color:i%2?0x6d8a4b:0x7b9854,roughness:1}));
 f.rotation.x=-Math.PI/2; f.position.set(65+(i%3)*26,.05,-65+Math.floor(i/3)*22); scene.add(f);
}
// Stream / reservoir
const lake=new THREE.Mesh(new THREE.CircleGeometry(25,64),waterMat); lake.rotation.x=-Math.PI/2; lake.position.set(-72,.12,-62); scene.add(lake);
const bank=new THREE.Mesh(new THREE.RingGeometry(25,29,64),mat(0x65734b)); bank.rotation.x=-Math.PI/2; bank.position.set(-72,.13,-62); scene.add(bank);

// Small roadside tea shop
const shop=new THREE.Group(); shop.position.set(22,0,18);
const base=new THREE.Mesh(new THREE.BoxGeometry(12,5,8),mat(0xb7a27c)); base.position.y=2.5; base.castShadow=true; shop.add(base);
const roof=new THREE.Mesh(new THREE.ConeGeometry(8,3.2,4),mat(0x594337)); roof.position.y=6.2; roof.rotation.y=Math.PI/4; roof.scale.set(1,.6,.72); roof.castShadow=true; shop.add(roof);
const sign=document.createElement('canvas'); sign.width=512; sign.height=128; const ctx=sign.getContext('2d'); ctx.fillStyle='#23382d';ctx.fillRect(0,0,512,128);ctx.fillStyle='#f0dfb4';ctx.font='bold 54px Georgia';ctx.textAlign='center';ctx.fillText('TEA KADE',256,82);
const signTex=new THREE.CanvasTexture(sign); const board=new THREE.Mesh(new THREE.PlaneGeometry(7,1.8),new THREE.MeshBasicMaterial({map:signTex}));board.position.set(22,4.4,13.85);scene.add(board);scene.add(shop);

// Player and simple motorbike silhouette
const player=new THREE.Group(); scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,1.0,4,8),mat(0x293d36)); body.position.y=1.35; body.castShadow=true; player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),mat(0xb58b6a)); head.position.y=2.25; player.add(head);
const bike=new THREE.Group(); player.add(bike); bike.position.set(.85,0,.1);
const frame=new THREE.Mesh(new THREE.BoxGeometry(.55,.35,1.7),mat(0x29353a));frame.position.y=.85;bike.add(frame);
for(const z of [-.65,.65]){const w=new THREE.Mesh(new THREE.TorusGeometry(.38,.09,10,20),mat(0x151719));w.rotation.y=Math.PI/2;w.position.set(0,.4,z);bike.add(w);}
bike.visible=false;
player.position.set(0,0,95);

// Simple deer silhouettes
function deer(x,z){
 const d=new THREE.Group();d.position.set(x,0,z);
 const fur=mat(0x98734e); const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,4,8),fur);torso.rotation.z=Math.PI/2;torso.position.y=1.15;d.add(torso);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.15,.23,.75,8),fur);neck.position.set(0,1.65,-.48);neck.rotation.x=-.35;d.add(neck);
 const head2=new THREE.Mesh(new THREE.SphereGeometry(.23,10,8),fur);head2.position.set(0,1.95,-.72);d.add(head2);
 for(let k=0;k<4;k++){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,.85,6),fur);leg.position.set(k<2?-.28:.28,.48,k%2?-.35:.35);d.add(leg);}
 scene.add(d);return d;
}
const animals=[deer(-32,-20),deer(-38,-28),deer(48,-80)];
// A small waterfall-like cascade in the ravine
const falls=new THREE.Mesh(new THREE.PlaneGeometry(8,18),new THREE.MeshStandardMaterial({color:0xa9d4d4,transparent:true,opacity:.7,roughness:.2}));
falls.position.set(-112,10,-85);falls.rotation.y=.35;scene.add(falls);

// Camera and controls
let yaw=0,pitch=.22,keys={},drag=false,lastX=0,lastY=0, riding=false,started=false;
const toast=(s)=>{const el=document.getElementById('toast');el.textContent=s;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)};
function key(e,v){keys[e.key.toLowerCase()]=v;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault();}
addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));
renderer.domElement.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointerup',()=>drag=false);
renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-lastX)*.004;pitch=Math.max(-.1,Math.min(.75,pitch+(e.clientY-lastY)*.003));lastX=e.clientX;lastY=e.clientY;});
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointercancel','pointerleave'].forEach(t=>b.addEventListener(t,()=>keys[k]=false));});
function ride(){riding=!riding;bike.visible=riding;document.getElementById('status').textContent=riding?'ON MOTORBIKE':'ON FOOT';toast(riding?'You got on the bike.':'You got off the bike.');}
document.getElementById('ride').onclick=ride;
document.getElementById('camp').onclick=()=>toast('Camp spot discovered — camping feature is planned for the next build.');
const clock=new THREE.Clock();let time=0;
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);time+=dt;
 const forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
 const side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 const speed=riding?23:9;
 const dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
 const right=new THREE.Vector3(dir.z,0,-dir.x);
 player.position.addScaledVector(dir,forward*speed*dt);player.position.addScaledVector(right,side*speed*.7*dt);
 player.position.x=THREE.MathUtils.clamp(player.position.x,-320,320);player.position.z=THREE.MathUtils.clamp(player.position.z,-320,320);
 if(forward||side)player.rotation.y=Math.atan2(dir.x,dir.z)+(side?side*.25:0);
 const target=player.position.clone().add(new THREE.Vector3(0,2.4,0));
 const offset=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)+.18,Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(-riding?10:8);
 camera.position.lerp(target.clone().add(offset),.09);camera.lookAt(target);
 animals.forEach((a,i)=>{a.position.x+=Math.sin(time*.35+i)*.002;a.rotation.y=Math.sin(time*.5+i)*.12;});
 sun.position.x=Math.sin(time*.015)*110-40;
 renderer.render(scene,camera);
}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
const lines=['A JOURNEY THROUGH THE ISLAND OF SERENDIPITY','Mountains, villages, forests and forgotten paths.','Your journey begins in the heart of Sri Lanka.'];
let line=0,char=0;const typed=document.getElementById('typed');
function type(){if(line>=lines.length)return;if(char<=lines[line].length){typed.textContent=lines[line].slice(0,char++);setTimeout(type,34)}else{line++;char=0;setTimeout(type,650)}}
type();
document.getElementById('start').onclick=()=>{document.getElementById('intro').classList.add('hidden');document.getElementById('hud').classList.remove('hidden');document.getElementById('crosshair').classList.remove('hidden');if(innerWidth<900)document.getElementById('touch').classList.remove('hidden');started=true;toast('Welcome to Matale. Explore the highlands.');animate();};
