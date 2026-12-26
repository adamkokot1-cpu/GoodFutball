/* stage.js: renderer, światło, niebo, murawa, stadion, kibice, siatki, pogoda, efekty */
const T=THREE;T.ColorManagement.legacyMode=false;
const cv=$('c'),coarse=matchMedia('(pointer:coarse)');
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();scene.fog=new T.Fog('#ccd',80,300);
const cam=new T.PerspectiveCamera(40,1,.5,420),world=new T.Group();scene.add(world);
const std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o}),bas=(c,o={})=>new T.MeshBasicMaterial({color:c,...o});
const mesh=(g,m,p,x=0,y=0,z=0,sh=false)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;p.add(o);return o};
const tex=(w,h,f,rep)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'),w,h);const t=new T.CanvasTexture(k);t.anisotropy=8;t.encoding=T.sRGBEncoding;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const dum=new T.Object3D(),C0=new T.Color(),V0=new T.Vector3();

/* ---------- światło i pora dnia ---------- */
const hemi=new T.HemisphereLight('#fff','#465',.6),sun=new T.DirectionalLight('#fff',1),fill=new T.DirectionalLight('#dfe8ff',.3);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-32,right:32,top:28,bottom:-28,near:1,far:120});sun.shadow.bias=-.0016;sun.shadow.normalBias=.07;
scene.add(hemi,sun,sun.target,fill,fill.target);
const skyU={top:{value:new T.Color()},bot:{value:new T.Color()},sun:{value:new T.Color()},dir:{value:new T.Vector3(0,1,0)},cl:{value:.4},cc:{value:new T.Color()},st:{value:0},tm:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(380,32,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 top,bot,sun,dir,cc;uniform float cl,st,tm;varying vec3 d;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.1+7.;a*=.5;}return s;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(bot,top,pow(y,.55));float sd=max(dot(v,dir),0.);c+=sun*(pow(sd,900.)*6.+pow(sd,24.)*.35+pow(sd,4.)*.12);
 vec2 q=v.xz/(y+.12);if(st>0.){float s=h(floor(q*90.));c+=st*step(.9965,s)*smoothstep(.05,.3,y)*(.4+.6*h(floor(q*90.)+3.));}
 float k=smoothstep(1.-cl,1.25-cl*.6,fb(q*1.3+tm*.006)+.28)*smoothstep(.0,.16,y);c=mix(c,cc,k*.88);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 }`}));sky.frustumCulled=false;scene.add(sky);
/* pora dnia h: 0 południe, .5 zachód, 1 noc; stany pośrednie są mieszane */
const KEY=[
 {h:0,top:'#1f6fc4',bot:'#a9d3f0',sun:'#fff4d8',li:1.05,sc:'#fff1da',hs:'#cfe6ff',hg:'#5c7a48',hi:.95,cc:'#ffffff',el:.95,fl:0,st:0,ex:1},
 {h:.35,top:'#2f74b8',bot:'#f0dcb8',sun:'#ffe2a8',li:1.1,sc:'#ffdcae',hs:'#cfdcf2',hg:'#6d7448',hi:.85,cc:'#fff1dc',el:.55,fl:.1,st:0,ex:1.02},
 {h:.55,top:'#2b3f7a',bot:'#ff9a5a',sun:'#ff8a3c',li:.85,sc:'#ff9f63',hs:'#a9a6d6',hg:'#5a4c42',hi:.7,cc:'#ffb38a',el:.24,fl:.55,st:.05,ex:1.1},
 {h:.75,top:'#0d1738',bot:'#4a4a7c',sun:'#5a5aa0',li:.15,sc:'#8fa0ff',hs:'#8492c8',hg:'#26302a',hi:.5,cc:'#3c4468',el:.6,fl:1,st:.6,ex:1.12},
 {h:1,top:'#03060f',bot:'#101a33',sun:'#1a2240',li:0,sc:'#9fb4ff',hs:'#8a9cc8',hg:'#202a24',hi:.42,cc:'#141c30',el:.8,fl:1,st:1,ex:1.12}];
const WXS={sun:{cl:.42,k:1,fog:300,wet:0},cloud:{cl:.92,k:.42,fog:260,wet:0},rain:{cl:1,k:.25,fog:170,wet:1},snow:{cl:1,k:.4,fog:140,wet:.3},fog:{cl:1,k:.3,fog:78,wet:.35}};
const ENV={h:0,h1:0,wx:'sun',wet:0,snow:0,k:1,cl:.4,fog:300,fl:0,b:0,lt:0};
const kA=new T.Color(),kB=new T.Color(),mixC=(o,a,b,k)=>o.copy(kA.set(a)).lerp(kB.set(b),k);
function setEnv(h,wx,h1=h){Object.assign(ENV,{h,h1,h0:h,wx,wet:WXS[wx].wet,snow:wx=='snow'?1:0,k:WXS[wx].k,cl:WXS[wx].cl,fog:WXS[wx].fog});pitchU.snow.value=ENV.snow;envStep(0,1)}
/* przeliczane co klatkę tylko gdy coś się zmienia: pora dnia płynie z zegarem, pogoda przechodzi płynnie */
function envStep(dt,force){const w=WXS[ENV.wx],k=force?1:min(1,dt*.12);ENV.k=lerp(ENV.k,w.k,k);ENV.cl=lerp(ENV.cl,w.cl,k);ENV.fog=lerp(ENV.fog,w.fog,k);ENV.wet=lerp(ENV.wet,w.wet,k*.7);if(ENV.wx=='snow')ENV.snow=lerp(ENV.snow,1,k*.4);
 let i=0;while(i<KEY.length-2&&KEY[i+1].h<ENV.h)i++;const a=KEY[i],b=KEY[i+1],q=clamp((ENV.h-a.h)/(b.h-a.h),0,1),g=1-ENV.k,L=n=>lerp(a[n],b[n],q);
 mixC(skyU.top.value,a.top,b.top,q);mixC(skyU.bot.value,a.bot,b.bot,q);mixC(skyU.sun.value,a.sun,b.sun,q).multiplyScalar(ENV.k*ENV.k);mixC(skyU.cc.value,a.cc,b.cc,q);
 const gy=skyU.bot.value.getHSL({}).l,gr=C0.setRGB(gy*.62,gy*.68,gy*.74);skyU.top.value.lerp(gr,g*.85);skyU.bot.value.lerp(C0.setRGB(gy*.85,gy*.9,gy*.95),g*.8);skyU.cc.value.lerp(C0.setRGB(gy*.7,gy*.75,gy*.8),g);skyU.cl.value=ENV.cl;skyU.st.value=L('st')*ENV.k;
 ENV.fl=max(L('fl'),g>.45?smooth(.45,.75,g)*.6:0);const nt=L('li'),day=nt*lerp(.32,1,ENV.k),lamp=ENV.fl*.95;
 /* gdy lampy są mocniejsze od słońca, główne światło staje się światłem jupiterów */
 const dom=smooth(.35,.75,lamp/(lamp+day+.001)),el=lerp(L('el'),1.05,dom),az=lerp(2.3,2.75,dom);
 mixC(sun.color,a.sc,b.sc,q).lerp(C0.set('#f4f8ff'),dom);sun.intensity=lerp(day,lamp,dom)+min(day,lamp)*.35;sunV.set(cos(az)*cos(el),sin(el),sin(az)*cos(el));skyU.dir.value.set(cos(2.3)*cos(L('el')),sin(L('el')),sin(2.3)*cos(L('el')));
 fill.intensity=.2+ENV.fl*.2;mixC(hemi.color,a.hs,b.hs,q);mixC(hemi.groundColor,a.hg,b.hg,q);hemi.intensity=L('hi')*.6+g*.22*(1-dom)+ENV.fl*.08;
 scene.fog.color.copy(skyU.bot.value).multiplyScalar(ENV.wx=='fog'?.9:.75);scene.fog.near=ENV.fog*.3;scene.fog.far=ENV.fog;R.toneMappingExposure=L('ex');
 lampM.color.setRGB(1,1,1).multiplyScalar(.35+ENV.fl*7);halo.forEach(h=>h.material.opacity=ENV.fl*(.42+g*.3));pitchM.roughness=lerp(.92,.42,ENV.wet*(1-ENV.snow));pitchU.wet.value=ENV.wet*(1-ENV.snow);pitchU.snow.value=ENV.snow;crowdU.lit.value=clamp(.16+day*.28+ENV.fl*.34,.25,.6);crowdU.fogC.value.copy(scene.fog.color);crowdU.fogR.value.set(scene.fog.near,scene.fog.far);
 rainG.visible=ENV.wx=='rain';snowG.visible=ENV.wx=='snow'}
const sunV=new T.Vector3(.5,.8,.3);

/* ---------- murawa ---------- */
const pitchT=tex(1456,2240,(g,w,h)=>{const u=w/(HW*2);for(let i=0;i<18;i++){g.fillStyle=i%2?'#47703a':'#578446';g.fillRect(0,i*h/18,w,h/18+1)}for(let i=0;i<8;i+=2){g.fillStyle='#ffffff0a';g.fillRect(i*w/8,0,w/8,h)}
 for(let i=0;i<90;i++){const x=rnd()*w,y=rnd()*h,q=60+rnd()*190,k=g.createRadialGradient(x,y,0,x,y,q),c=i%3?'#2d5f22':'#7d9a4a';k.addColorStop(0,c+'26');k.addColorStop(1,c+'00');g.fillStyle=k;g.fillRect(x-q,y-q,q*2,q*2)}
 const worn=(x,y,a,b,n)=>{for(let i=0;i<n;i++){const t=rnd()*7,d=sqrt(-Math.log(rnd()+.002))*.55;g.globalAlpha=.05+rnd()*.12;g.fillStyle=i%3?'#7c7440':'#6a5a38';g.beginPath();g.ellipse(x+cos(t)*d*a,y+sin(t)*d*b,2+rnd()*9,2+rnd()*6,rnd()*3,0,7);g.fill()}g.globalAlpha=1};worn(w/2,24,120,60,420);worn(w/2,h-24,120,60,420);worn(w/2,h/2,60,60,120);worn(20,h/2,22,900,260);worn(w-20,h/2,22,900,260);
 g.strokeStyle=g.fillStyle='#f4f8f0';g.lineWidth=5;g.strokeRect(3,3,w-6,h-6);const ln=(...p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()},dot=(x,y)=>{g.beginPath();g.arc(x,y,6,0,7);g.fill()};ln([3,h/2],[w-3,h/2]);g.beginPath();g.arc(w/2,h/2,u*7,0,7);g.stroke();dot(w/2,h/2);
 for(const s of[0,1]){const Y=d=>s?h-d*u:d*u,box=(a,d)=>ln([w/2-a*u,Y(0)],[w/2-a*u,Y(d)],[w/2+a*u,Y(d)],[w/2+a*u,Y(0)]);box(BXW,BXD);box(7,4.2);dot(w/2,Y(PSP));const a=Math.acos((BXD-PSP)/7);g.beginPath();s?g.arc(w/2,Y(PSP),7*u,-PI/2-a,-PI/2+a):g.arc(w/2,Y(PSP),7*u,PI/2-a,PI/2+a);g.stroke();for(const x of[0,w]){g.beginPath();g.arc(x,Y(0),u*1.1,0,7);g.stroke()}}
 g.globalAlpha=.5;for(let i=0;i<9000;i++){g.fillStyle=i%2?'#47703a':'#578446';g.fillRect(rnd()*w,rnd()*h,2,3)}});
const grassT=tex(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<16000;i++){const v=floor(70+rnd()*125);g.strokeStyle=`rgba(${v},${v},${floor(v*.85)},.55)`;g.lineWidth=1+rnd()*1.4;const x=rnd()*w,y=rnd()*h,a=rnd()*.9-.45;for(const ox of[0,-w,w]){g.beginPath();g.moveTo(x+ox,y);g.lineTo(x+ox+sin(a)*13,y-cos(a)*13);g.stroke()}}},1);grassT.encoding=T.LinearEncoding;
const pitchU={gt:{value:grassT},wet:{value:0},snow:{value:0}},pitchM=std('#fff',{map:pitchT,roughness:.92});
pitchM.onBeforeCompile=s=>{Object.assign(s.uniforms,pitchU);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D gt;uniform float wet,snow;').replace('#include <map_fragment>',`#include <map_fragment>
 float dG=texture2D(gt,vUv*vec2(26.,40.)).r,dF=texture2D(gt,vUv*vec2(5.,7.7)+.3).r;float nearK=clamp(1.-(vFogDepth-12.)/34.,0.,1.);
 diffuseColor.rgb*=mix(1.,.45+dG*1.1,nearK)*(.86+dF*.28);diffuseColor.rgb*=1.-wet*.22;
 float wl=smoothstep(.55,.8,min(diffuseColor.r,diffuseColor.b));float sn=snow*clamp(.62+(dF-.5)*1.6+(dG-.5)*.5,.25,1.);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.66,.73,.8),vec3(.75,.06,.08),step(.22,texture2D(map,vUv).b)*step(.5,texture2D(map,vUv).r)),max(sn*.9,snow*step(.45,texture2D(map,vUv).b)));`)};
const pitch=mesh(new T.PlaneGeometry(HW*2,HL*2),pitchM,world);pitch.rotation.x=-PI/2;pitch.receiveShadow=true;
const outT=tex(256,256,(g,w,h)=>{g.fillStyle='#486f3b';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=i%2?'#00000018':'#ffffff10';g.fillRect(rnd()*w,rnd()*h,2,4)}},1);outT.repeat.set(24,30);
const slab=mesh(new T.PlaneGeometry(HW*2+46,HL*2+46),std('#fff',{map:outT,roughness:.95}),world,0,-.06);slab.rotation.x=-PI/2;slab.receiveShadow=true;
mesh(new T.PlaneGeometry(900,900),std('#3b4038',{roughness:1}),world,0,-.4).rotation.x=-PI/2;

/* ---------- bandy LED ---------- */
const adT=tex(2048,64,()=>{},1),ads=[],adM=t=>{const m=bas('#fff',{map:t});m.color.multiplyScalar(.8);return m};
function paintAds(a,b,txt){const g=adT.image.getContext('2d'),w=2048/6,q=txt?[...Array(6)].map((_,i)=>[i%2?a.d:a.c,txt]):[[a.c,a.n],['#0c0d10','Cofka FC'],['#ffffff',a.a+' – '+b.a],[b.c,b.n],['#0c0d10','Liga Cofka'],['#ffffff','Gramy fair']];q.forEach((v,i)=>{g.fillStyle=v[0];g.fillRect(i*w,0,w+1,64);g.fillStyle=onC(v[0]);g.font='800 36px Archivo,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(v[1],(i+.5)*w,35,w-40)});g.fillStyle='#00000030';for(let y=0;y<64;y+=3)g.fillRect(0,y,2048,1);ads.forEach(t=>t.needsUpdate=true)}
for(const s of[-1,1]){const t=adT.clone(),t2=adT.clone();t.repeat.x=2.2;t2.repeat.x=1.5;ads.push(t,t2);mesh(new T.PlaneGeometry(HL*2+8,1),adM(t),world,s*(HW+3.4),.52).rotation.y=-s*PI/2;mesh(new T.BoxGeometry(.3,1.08,HL*2+8),std('#15171b'),world,s*(HW+3.57),.54,0,true);const e=mesh(new T.PlaneGeometry(HW*2+6.8,1),adM(t2),world,0,.52,s*(HL+4.2));e.rotation.y=s>0?PI:0;mesh(new T.BoxGeometry(HW*2+6.8,1.08,.3),std('#15171b'),world,0,.54,s*(HL+4.38),true)}

/* ---------- bramki i siatka reagująca na piłkę ---------- */
const netT=tex(64,64,g=>{g.clearRect(0,0,64,64);g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(32,0);g.lineTo(64,32);g.lineTo(32,64);g.lineTo(0,32);g.closePath();g.stroke()},1);
const postM=std('#fff',{roughness:.3,metalness:.1});
const goals=[0,1].map(t=>{const g=new T.Group(),s=-dirOf(t);g.position.z=s*HL;world.add(g);const cy=new T.CylinderGeometry(.065,.065,1,14),thin=new T.CylinderGeometry(.03,.03,1,8);
 const L=mesh(cy,postM,g,0,0,0,true),Rr=mesh(cy,postM,g,0,0,0,true),Bb=mesh(cy,postM,g,0,0,0,true);L.scale.y=Rr.scale.y=GH;Bb.rotation.z=PI/2;const bk=[-1,1].map(()=>{const m=mesh(thin,std('#cfd3d8'),g,0,0,0,true);m.scale.y=2.62;m.rotation.x=s*.42;return m});
 /* siatka: obwód (bok, tył, bok) x wysokość oraz dach w jednej powierzchni; każdy węzeł to tłumiona sprężyna */
 const U=33,VV=13,DP=1.9,geo=new T.BufferGeometry(),pos=new Float32Array(U*VV*3),uv=new Float32Array(U*VV*2),idx=[],rest=new Float32Array(U*VV*3),nr=new Float32Array(U*VV*3),d=new Float32Array(U*VV),v=new Float32Array(U*VV);
 for(let j=0;j<VV;j++)for(let i=0;i<U;i++){const k=j*U+i;uv[k*2]=i/U*46;uv[k*2+1]=j/VV*17;if(i<U-1&&j<VV-1)idx.push(k,k+1,k+U,k+1,k+U+1,k+U)}
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(idx);const nm=bas('#fff',{map:netT,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false});const net=mesh(geo,nm,g);net.frustumCulled=false;
 const o={w:GW,x:0,s,lw:0,act:1,DP,
  build(){const a=this.w/2;for(let j=0;j<VV;j++)for(let i=0;i<U;i++){const k=(j*U+i)*3,f=i/(U-1)*3,h=j/(VV-1);let x,z,nx,nz,ny=0;/* pierwsze 70% wysokości to ściany, reszta to dach zwężający się ku poprzeczce */
    const wall=min(1,h/.7),roof=max(0,(h-.7)/.3),dp=lerp(DP,DP*.45,wall)*(1-roof);if(f<1){x=-a;z=dp*f;nx=-1;nz=0}else if(f<2){x=lerp(-a,a,f-1);z=dp;nx=0;nz=1}else{x=a;z=dp*(3-f);nx=1;nz=0}ny=roof>0?.7:0;rest[k]=x;rest[k+1]=wall*GH*(.96+.04*roof)-(.05*sin(h*PI));rest[k+2]=s*z;nr[k]=nx;nr[k+1]=ny;nr[k+2]=s*nz}
   L.position.set(-a,GH/2,0);Rr.position.set(a,GH/2,0);Bb.position.set(0,GH,0);Bb.scale.y=this.w+.13;bk.forEach((m,i)=>m.position.set(i?a:-a,1.2,s*1.36));this.lw=this.w;this.act=1},
  hit(x,y,z,f){x-=this.x;z-=g.position.z;for(let k=0;k<U*VV;k++){const q=hypot(rest[k*3]-x,rest[k*3+1]-y,rest[k*3+2]-z);if(q<2.2)v[k]+=f*exp(-q*q*1.6)}this.act=1},
  step(dt){g.position.x=this.x;if(abs(this.w-this.lw)>.01||!this.lw)this.build();if(this.act<.002)return;dt=min(dt,.025);let e=0;for(let q=0;q<2;q++)for(let j=1;j<VV-1;j++)for(let i=1;i<U-1;i++){const k=j*U+i,l=(d[k-1]+d[k+1]+d[k-U]+d[k+U])*.25-d[k];v[k]+=(l*420-d[k]*46-v[k]*4.2)*dt*.5;d[k]=clamp(d[k]+v[k]*dt*.5,-1,1.1);e=max(e,abs(d[k])+abs(v[k])*.05)}this.act=e;for(let k=0;k<U*VV;k++){const a=k*3;pos[a]=rest[a]+nr[a]*d[k];pos[a+1]=rest[a+1]+nr[a+1]*d[k];pos[a+2]=rest[a+2]+nr[a+2]*d[k]}geo.attributes.position.needsUpdate=true}};o.build();return o});

/* ---------- trybuny i kibice ---------- */
const lampM=bas('#fff',{fog:false}),stripM=bas('#fff'),halo=[],STD={},rowsOf=[];
const seatT=tex(256,256,(g,w,h)=>{g.fillStyle='#8b8f96';g.fillRect(0,0,w,h);for(let r=0;r<4;r++){g.fillStyle='#5c6067';g.fillRect(0,r*64+44,w,20);g.fillStyle='#fff';for(let i=0;i<8;i++){g.beginPath();g.moveTo(i*32+4,r*64+40);g.lineTo(i*32+4,r*64+14);g.quadraticCurveTo(i*32+16,r*64+6,i*32+28,r*64+14);g.lineTo(i*32+28,r*64+40);g.fill()}}},1);
const seatMs=[];
const dkM=std('#23262c',{roughness:.6}),conM=std('#8d9198',{roughness:.95}),roofM=std('#30343b',{roughness:.5,metalness:.3}),stlM=std('#d7dbe0',{roughness:.35,metalness:.6});
{const haloT=tex(128,128,(g)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#ffffff');q.addColorStop(.12,'#ffffffb0');q.addColorStop(.4,'#dfeaff30');q.addColorStop(1,'#dfeaff00');g.fillStyle=q;g.fillRect(0,0,128,128)});
 const mk=(key,w,x,z,ry)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;world.add(g);STD[key]=g;
  /* dwa piętra: y0, z0 dolnej krawędzi, liczba rzędów, wznios, głębokość */
  [[1.1,-.6,11,.5,.86],[9.4,-8.4,12,.68,.86]].forEach(([y0,z0,n,ry1,dp],ti)=>{const len=hypot(n*ry1,n*dp),t=seatT.clone();t.needsUpdate=true;t.repeat.set(w/4.6,n/4);const m=std('#fff',{map:t,roughness:.8});seatMs.push(m);const p=mesh(new T.PlaneGeometry(w,len),m,g,0,y0+n*ry1/2,z0-n*dp/2);p.rotation.x=-PI/2+atan2(ry1,dp);
   for(let r=0;r<n;r++)rowsOf.push({key,g,w,y:y0+(r+.45)*ry1,z:z0-(r+.5)*dp,ti});for(let i=-floor(w/18);i<=w/18;i++){const s=mesh(new T.PlaneGeometry(1.1,len),conM,g,i*9,y0+n*ry1/2+.03,z0-n*dp/2+.02);s.rotation.x=-PI/2+atan2(ry1,dp)}});
  mesh(new T.BoxGeometry(w,1.3,.35),conM,g,0,.65,-.3);mesh(new T.BoxGeometry(w,1.7,.5),dkM,g,0,8.6,-8);mesh(new T.BoxGeometry(w,.55,.12),stripM,g,0,8.75,-7.72);mesh(new T.BoxGeometry(w,20,.5),dkM,g,0,10,-19.4);
  const rf=mesh(new T.BoxGeometry(w+6,.4,16),roofM,g,0,20.6,-12.4);rf.rotation.x=-.07;mesh(new T.BoxGeometry(w+6,.9,.35),stlM,g,0,21.1,-4.5);
  for(let i=-w/2;i<=w/2+.1;i+=w/8){const b=mesh(new T.BoxGeometry(.18,.5,15),stlM,g,i,20.1,-12);b.rotation.x=-.07}
  for(let i=-w/2+5;i<w/2;i+=(w-10)/5){const l=mesh(new T.BoxGeometry(5,.7,.25),lampM,g,i,20.5,-4.3);l.rotation.x=.5;const h=new T.Sprite(new T.SpriteMaterial({map:haloT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,opacity:0}));h.scale.set(11,8,1);h.position.set(i,20.4,-3.9);g.add(h);halo.push(h)}
  mesh(new T.BoxGeometry(w,.07,.07),stlM,g,0,1.95,-.25);mesh(new T.PlaneGeometry(w,.62),bas('#cfe2ee',{transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}),g,0,1.62,-.25)};
 mk('L',HL*2+24,-(HW+5),0,PI/2);mk('R',HL*2+24,HW+5,0,-PI/2);mk('N',HW*2+20,0,-(HL+6),0);mk('S',HW*2+20,0,HL+6,PI);
 /* narożniki */for(const x of[-1,1])for(const z of[-1,1]){const g=new T.Group();g.position.set(x*(HW+13.5),0,z*(HL+14));g.rotation.y=atan2(-x,-z);world.add(g);STD[(x<0?'L':'R')+z]=g;mesh(new T.BoxGeometry(18,19,1),dkM,g,0,9.5,-2);mesh(new T.BoxGeometry(17,1.2,.2),stripM,g,0,12,-1.4)}
 /* ławki rezerwowych i tunel po stronie L */
 for(const s of[-1,1]){const g=new T.Group();g.position.set(-(HW+4.2),0,s*9);g.rotation.y=PI/2;world.add(g);mesh(new T.BoxGeometry(8,.35,.7),std('#1d2025'),g,0,.42,-.2);const r=mesh(new T.CylinderGeometry(1.7,1.7,8.4,18,1,true,PI*.95,PI*.62),std('#dfe9f0',{transparent:true,opacity:.35,side:T.DoubleSide,roughness:.15}),g,0,.45,.55);r.rotation.z=PI/2;mesh(new T.BoxGeometry(8.4,.1,.1),stlM,g,0,2.1,.2)}
 mesh(new T.BoxGeometry(.6,2.6,4.6),std('#0b0c0f'),world,-(HW+5),1.3,0)}
/* kibice: jedna siatka z instancjami, skaczą i machają w shaderze */
const fanT=tex(512,256,(g)=>{for(let v=0;v<4;v++)for(let up=0;up<2;up++){const x=v*128,y=up*128;g.save();g.translate(x+64,y);const sk=['#f0c6a4','#d9a27c','#8a5a3c','#e6b592'][v],hr=['#2a201a','#6d5030','#141210','#a08050'][v];
 g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=17;g.beginPath();if(up){g.moveTo(-22,62);g.lineTo(-34,24);g.moveTo(22,62);g.lineTo(34,24)}else{g.moveTo(-24,64);g.lineTo(-30,96);g.moveTo(24,64);g.lineTo(30,96)}g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(-31,66);g.quadraticCurveTo(-28,48,0,48);g.quadraticCurveTo(28,48,31,66);g.lineTo(27,128);g.lineTo(-27,128);g.fill();
 g.fillStyle='#00000030';g.fillRect(6,52,20,76);g.fillStyle=sk;g.beginPath();g.ellipse(0,29,13.5,17,0,0,7);g.fill();g.fillRect(-6,40,12,11);if(up){g.beginPath();g.arc(-35,18,8,0,7);g.arc(35,18,8,0,7);g.fill()}g.fillStyle=hr;g.beginPath();g.ellipse(0,20,14.5,13,0,PI*.95,PI*2.05);g.fill();if(v==3){g.fillStyle='#fff';g.fillRect(-15,12,30,8)}
 if(v==1){g.fillStyle='#ddd';g.fillRect(-15,46,30,9)}g.fillStyle='#00000055';g.fillRect(-7,27,4,3);g.fillRect(3,27,4,3);if(up){g.beginPath();g.ellipse(0,38,4,3,0,0,7);g.fill()}g.restore()}});
const crowdU={map:{value:fanT},tm:{value:0},ex:{value:new T.Vector2(.1,.1)},lit:{value:.8},wave:{value:-9},fogC:{value:new T.Color()},fogR:{value:new T.Vector2(80,300)},flash:{value:0}};
let crowd=null;
function buildCrowd(dens){if(crowd){crowd.geometry.dispose();world.remove(crowd)}const pts=[];for(const r of rowsOf){const n=floor(r.w/.82);for(let i=0;i<n;i++)if(rnd()<dens&&abs(((i-.5*n)*.82+4.5+900)%9-4.5)>.55)pts.push([r,(i-n/2+.5)*.82])}
 const n=pts.length,q=new T.PlaneGeometry(.92,1.2);q.translate(0,.5,0);const g=new T.InstancedBufferGeometry();g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);const a=new Float32Array(n*4),b=new Float32Array(n*4),c=new Float32Array(n*3);
 world.updateMatrixWorld(true);pts.forEach(([r,x],i)=>{V0.set(x+(rnd()-.5)*.12,r.y,r.z);r.g.updateMatrix();V0.applyMatrix4(r.g.matrix);const away=r.key=='N'&&x>8||r.key=='S'&&x<-8?1:0;a.set([V0.x,V0.y,V0.z,r.g.rotation.y],i*4);b.set([rnd(),floor(rnd()*4),away,rnd()],i*4)});
 g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.setAttribute('b',new T.InstancedBufferAttribute(b,4));g.setAttribute('col',new T.InstancedBufferAttribute(c,3));g.instanceCount=n;
 crowd=new T.Mesh(g,new T.ShaderMaterial({uniforms:crowdU,vertexShader:`attribute vec4 a,b;attribute vec3 col;uniform float tm,wave;uniform vec2 ex;varying vec2 u;varying vec3 vc;varying float fd,sp;
 void main(){float e=b.z>.5?ex.y:ex.x;float w=exp(-pow((a.z+a.x*.35-wave)*.16,2.));float act=clamp(e+w,0.,1.);float up=step(b.w,act*1.05-.04);float j=abs(sin(tm*(4.6+b.x*1.2)+b.x*6.28))*act*.36+sin(tm*1.1+b.x*40.)*.012;
 vec3 p=position;p.x*=.95+b.x*.12;p.y*=.94+b.w*.12;p.x+=sin(tm*(1.4+b.x)+b.x*30.)*.03*p.y*(1.+act*3.);float c=cos(a.w),s=sin(a.w);vec3 q=vec3(p.x*c,p.y+j+up*.16,-p.x*s)+a.xyz;
 u=vec2((uv.x+b.y)/4.,(uv.y+(1.-up))/2.);vc=col;sp=b.x;vec4 m=modelViewMatrix*vec4(q,1.);fd=-m.z;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform sampler2D map;uniform float lit,flash,tm;uniform vec3 fogC;uniform vec2 fogR;varying vec2 u;varying vec3 vc;varying float fd,sp;void main(){vec4 t=texture2D(map,u);if(t.a<.5)discard;float w=step(.9,min(t.r,min(t.g,t.b)));vec3 c=mix(t.rgb,vc*(.55+.45*t.r),max(w,step(abs(t.r-t.g)+abs(t.g-t.b),.02)*step(.3,t.r)));c*=lit;
 c+=flash*step(.997,fract(sp*91.7+floor(tm*9.)*.137))*3.;gl_FragColor=vec4(mix(c,fogC,smoothstep(fogR.x,fogR.y,fd)),1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 }`}));crowd.frustumCulled=false;world.add(crowd);if(crowd0)paintCrowd(...crowd0)}
let crowd0=null;
function paintCrowd(a,b){crowd0=[a,b];paintAds(a,b);const acA=accent(a);seatMs.forEach(m=>m.color.set(acA).lerp(C0.set('#3a3d44'),.45));stripM.color.set(acA);flagM[0].uniforms.a.value.set(a.c);flagM[0].uniforms.b.value.set(a.d);flagM[1].uniforms.a.value.set(b.c);flagM[1].uniforms.b.value.set(b.d);paintBanners(a,b);if(!crowd)return;
 const c=crowd.geometry.attributes.col,f=crowd.geometry.attributes.b,pal=['#e9ebee','#20242c','#4b5564','#8a94a3','#26375a','#6b2f2f','#c9bda6'].map(x=>new T.Color(x)),A=[a.c,a.d,a.c].map(x=>new T.Color(x)),Z=[b.c,b.d,b.c].map(x=>new T.Color(x));for(let i=0;i<c.count;i++){const aw=f.array[i*4+2]>.5,q=rnd();const k=q<(aw?.85:.6)?(aw?Z:A)[floor(rnd()*3)]:pal[floor(rnd()*7)];c.array[i*3]=k.r;c.array[i*3+1]=k.g;c.array[i*3+2]=k.b}c.needsUpdate=true}
/* flagi, banery i sektorówka */
const flagM=[0,1].map(()=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},tm:crowdU.tm,lit:crowdU.lit},vertexShader:'uniform float tm;varying vec2 u;varying float sh;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);float q=sin(uv.x*7.-tm*6.+w.x+w.z);vec3 p=position;p.z+=q*.28*uv.x;p.y-=uv.x*uv.x*.2;sh=.82+.22*cos(uv.x*7.-tm*6.+w.x+w.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform vec3 a,b;uniform float lit;varying vec2 u;varying float sh;void main(){vec3 c=mod(floor(u.y*3.),2.)<.5?a:b;gl_FragColor=vec4(c*sh*lit,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'}));
const flags=[];{const fg=new T.PlaneGeometry(3.2,2.1,14,2);fg.translate(1.6,0,0);const pg=new T.CylinderGeometry(.035,.035,4.6,6);const add=(key,x,y,z,t)=>{const g=new T.Group();g.position.set(x,y,z);STD[key].add(g);mesh(pg,stlM,g,0,.9,0);mesh(fg,flagM[t],g,0,2.1,0);flags.push({g,o:rnd()*7,t})};
 for(let i=0;i<9;i++)add('N',-30+i*4,3.4+(i%3)*1.2,-4-(i%3)*2,0);for(let i=0;i<4;i++)add('N',14+i*4.5,3.6+(i%2),-4.500,1);for(let i=0;i<8;i++)add('L',-42+i*12,12+(i%2),-11,0);for(let i=0;i<8;i++)add('R',-42+i*12,12+(i%2),-11,0);for(let i=0;i<7;i++)add('S',-4+i*4.5,3.6+(i%3),-4.6,0)}
const banT=tex(2048,96,()=>{},1),banM=std('#fff',{map:banT,roughness:.9}),tifoT=tex(1024,512,()=>{}),tifoM=std('#fff',{map:tifoT,side:T.DoubleSide,roughness:.95}),tifo=mesh(new T.PlaneGeometry(30,10.6,30,8),tifoM,STD.L,0,3.9,-5.3);tifo.rotation.x=-PI/2+.53;tifo.visible=false;
for(const k of['L','R','N','S']){const w=k<'M'||k=='R'?HL*2+20:HW*2+14,m=mesh(new T.PlaneGeometry(w,1.05),banM,STD[k],0,.72,-.11)}
function paintBanners(a,b){const g=banT.image.getContext('2d'),t=[a.n,'ZAWSZE Z WAMI','WIERNI BARWOM','SEKTOR A','TYLKO '+a.a,'OD POKOLEŃ'];t.forEach((x,i)=>{const w=2048/6;g.fillStyle=i%2?a.d:a.c;g.fillRect(i*w,0,w,96);g.fillStyle=onC(i%2?a.d:a.c);g.font='900 44px Archivo,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(x,(i+.5)*w,50,w-30);g.fillStyle='#0002';g.fillRect((i+1)*w-4,0,4,96)});banT.needsUpdate=true;
 const q=tifoT.image.getContext('2d');for(let i=0;i<8;i++){q.fillStyle=i%2?a.d:a.c;q.fillRect(i*128,0,128,512)}q.drawImage(crest(a.k??0,384),320,64,384,384);tifoT.needsUpdate=true}
/* telebim */
const jt=tex(1024,384,()=>{}),jb=mesh(new T.BoxGeometry(19,7.4,.7),dkM,STD.N,0,24.6,-15);mesh(new T.PlaneGeometry(18.2,6.8),bas('#fff',{map:jt,fog:false}),jb,0,0,.37);
function board(a,b='',ka,kb){const g=jt.image.getContext('2d');g.fillStyle='#0b0c10';g.fillRect(0,0,1024,384);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font='800 '+(b?170:120)+'px Archivo,Arial,sans-serif';g.fillText(a,512,b?165:200,560);if(ka!=null){g.drawImage(crest(ka,192),50,70);g.drawImage(crest(kb,192),782,70)}if(b){g.font='600 48px Archivo,Arial,sans-serif';g.fillStyle='#b9bec7';g.fillText(b,512,318,940)}jt.needsUpdate=true}

/* ---------- pogoda i cząsteczki ---------- */
const prec=k=>{const g=new T.Group(),n=k?420:360,H=26,im=new T.InstancedMesh(k?new T.BoxGeometry(.02,.9,.02):new T.IcosahedronGeometry(.05,0),bas(k?'#bcd3ea':'#fff',{transparent:true,opacity:k?.34:.9}),n*2),M=new T.Matrix4();for(let i=0;i<n;i++){const x=(rnd()-.5)*56,y=rnd()*H,z=(rnd()-.5)*66;M.makeTranslation(x,y,z);im.setMatrixAt(i,M);M.makeTranslation(x,y+H,z);im.setMatrixAt(i+n,M)}im.frustumCulled=false;g.add(im);g.visible=false;scene.add(g);return g},snowG=prec(0),rainG=prec(1);
/* wspólna pula: źdźbła, krople, dym, konfetti */
const mkPool=(n,geo,mat,bill)=>{const im=new T.InstancedMesh(geo,mat,n),a=[...Array(n)].map(()=>({l:0}));im.frustumCulled=im.visible=false;for(let i=0;i<n;i++)im.setColorAt(i,C0.set('#fff'));world.add(im);let p=0;return{im,a,live:0,add(o){a[p]=o;im.setColorAt(p,C0.set(o.c));im.instanceColor.needsUpdate=true;p=(p+1)%n;this.live=max(this.live,o.l/(o.d||1)+.3)},
 step(dt){if(this.live<=-.2){im.visible=false;return}im.visible=true;this.live-=dt;for(let i=0;i<n;i++){const o=a[i];if(o.l>0){o.l-=dt*(o.d||1);o.vy-=(o.g??9)*dt;const f=1-dt*(o.f||.5);o.vx*=f;o.vz*=f;if(o.f>1)o.vy=max(o.vy,-(o.mx||2));o.x+=o.vx*dt;o.y=max(.03,o.y+o.vy*dt);o.z+=o.vz*dt;o.r=(o.r||0)+dt*(o.w||0)}const s=o.l>0?o.s*(o.gr?lerp(o.gr,1,clamp(o.l,0,1)):min(1,o.l*3)):.0001;dum.position.set(o.x||0,o.l>0?o.y:-9,o.z||0);if(bill)dum.quaternion.copy(cam.quaternion);else dum.rotation.set(o.r||0,(o.r||0)*.7,0);dum.scale.setScalar(s);dum.updateMatrix();im.setMatrixAt(i,dum.matrix)}im.instanceMatrix.needsUpdate=true}}};
const bits=mkPool(110,new T.PlaneGeometry(.05,.13),bas('#fff',{side:T.DoubleSide})),confP=mkPool(220,new T.PlaneGeometry(.2,.3),bas('#fff',{side:T.DoubleSide})),smkT=tex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#ffffffd0');q.addColorStop(.5,'#ffffff60');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,64,64)}),smk=mkPool(46,new T.PlaneGeometry(2.4,2.4),bas('#fff',{map:smkT,transparent:true,opacity:.3,depthWrite:false}),1);
function puff(x,y,z,c,n=6,v=2,s=1){for(let i=0;i<n;i++){const a=rnd()*7;bits.add({l:1,d:1.7,x,y:y+rnd()*.1,z,vx:cos(a)*v*rnd(),vz:sin(a)*v*rnd(),vy:rnd()*v*1.1,s:s*(.6+rnd()),c,w:9})}}
const turf=(x,z,n=6,v=2)=>puff(x,.05,z,ENV.snow>.5?'#e8eef2':ENV.wet>.5&&rnd()<.5?'#b9cfe0':pickOf(['#3f7d30','#5c8f3c','#6b5b38']),n,v,.8);
function boom(x,z,cs,n=200){for(let i=0;i<n;i++){const a=rnd()*7,v=2+rnd()*7;confP.add({l:4+rnd()*2,x:x+(rnd()-.5)*6,y:1+rnd()*5,z:z+(rnd()-.5)*3,vx:cos(a)*v,vz:sin(a)*v,vy:7+rnd()*9,s:1,c:cs[i%cs.length],f:1.4,mx:1.8+rnd(),g:10,w:4+rnd()*5})}}
function smoke(x,y,z,c,n=10){for(let i=0;i<n;i++)smk.add({l:1,d:.22+rnd()*.12,x:x+(rnd()-.5)*3,y:y+rnd()*2,z:z+(rnd()-.5)*3,vx:(rnd()-.5)*1.6,vz:(rnd()-.5)*1.6,vy:1+rnd()*1.5,g:-.2,f:.4,s:1.1+rnd(),gr:4.5,c,w:.2})}
/* ślady korków i wślizgów */
const DN=120,decT=tex(64,64,g=>{for(let i=0;i<150;i++){g.fillStyle=`rgba(70,52,28,${.1+rnd()*.4})`;const a=rnd()*7,d=rnd()**.6*28;g.fillRect(32+cos(a)*d,32+sin(a)*d,2+rnd()*5,2+rnd()*4)}}),decM=new T.InstancedMesh(new T.PlaneGeometry(1,1),bas('#fff',{map:decT,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),DN);decM.frustumCulled=false;world.add(decM);let decI=0;
function mark(x,z,r,sx,sz){dum.position.set(x,.012,z);dum.rotation.set(-PI/2,0,r);dum.scale.set(sx,sz,1);dum.updateMatrix();decM.setMatrixAt(decI,dum.matrix);decI=(decI+1)%DN;decM.instanceMatrix.needsUpdate=true}
const clearMarks=()=>{dum.position.set(0,-9,0);dum.scale.setScalar(.001);dum.updateMatrix();for(let i=0;i<DN;i++)decM.setMatrixAt(i,dum.matrix);decM.instanceMatrix.needsUpdate=true};clearMarks();
/* miękkie cienie kontaktowe i poczwórne cienie jupiterów */
const shT=tex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#000000c0');q.addColorStop(.5,'#00000060');q.addColorStop(1,'#00000000');g.fillStyle=q;g.fillRect(0,0,64,64)}),SHN=27*4,shM=new T.InstancedMesh(new T.PlaneGeometry(1,1),bas('#fff',{map:shT,transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),SHN);shM.frustumCulled=false;world.add(shM);
function blobs(list){let i=0;const nt=ENV.fl>.5&&ENV.wx!='fog';for(const p of list){const h=p.y||0,k=1/(1+h*.8);dum.position.set(p.x,.018,p.z);dum.rotation.set(-PI/2,0,0);dum.scale.set(p.r*2.1*k,p.r*1.8*k,1);dum.updateMatrix();shM.setMatrixAt(i++,dum.matrix);if(nt&&p.r>.2)for(const[a,b]of[[1,-.35],[-.35,-1],[-1,.5]]){const l=1.5;dum.position.set(p.x+a*l*.5,.015,p.z+b*l*.5);dum.rotation.set(-PI/2,0,atan2(-b,a));dum.scale.set(l*1.25,.42,1);dum.updateMatrix();shM.setMatrixAt(i++,dum.matrix)}if(i>SHN-5)break}shM.count=i;shM.instanceMatrix.needsUpdate=true}

/* ---------- piłka i znaczniki ---------- */
const ballT=tex(1024,512,(g,w,h)=>{g.fillStyle='#fbfbfb';g.fillRect(0,0,w,h);const pt=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();for(let k=0;k<5;k++)g.lineTo(x+cos(k*1.257-1.57)*r/max(.35,sin(y/h*PI)),y+sin(k*1.257-1.57)*r);g.closePath();g.fill()};for(let r=0;r<4;r++)for(let i=0;i<(r%3?6:3);i++){const n=r%3?6:3;pt((i+(r%2)*.5+.25)*w/n,h*(.14+r*.24),34,'#15171c');pt((i+(r%2)*.5+.25)*w/n,h*(.14+r*.24),22,'#e5263c')}g.strokeStyle='#0002';g.lineWidth=2;for(let i=0;i<12;i++){g.beginPath();g.moveTo(i*w/12,0);g.bezierCurveTo(i*w/12+60,h*.3,i*w/12-60,h*.6,i*w/12,h);g.stroke()}});
const ballO=mesh(new T.SphereGeometry(1,32,22),std('#fff',{map:ballT,roughness:.35}),world,0,0,0,true);
const ring=(r,w,c)=>{const m=mesh(new T.RingGeometry(r,r+w,36),bas(c,{transparent:true,opacity:.95,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-6}),world,0,.03);m.rotation.x=-PI/2;m.renderOrder=3;return m};
const ctrlR=ring(.52,.09,'#fff'),passR=ring(.45,.06,'#fff'),oppR=ring(.48,.06,'#ff4b4b');
const arrow=mesh(new T.ConeGeometry(.16,.24,4),bas('#fff',{fog:false}),world);arrow.rotation.x=PI;
const beads=[...Array(26)].map(()=>{const b=mesh(new T.SphereGeometry(.07,8,6),bas('#fff'),world);b.visible=false;return b});
/* smuga za piłką */
const TRN=22,trG=new T.BufferGeometry(),trP=new Float32Array(TRN*6),trA=new Float32Array(TRN*2),trH=[];trG.setAttribute('position',new T.BufferAttribute(trP,3));trG.setAttribute('al',new T.BufferAttribute(trA,1));{const ix=[];for(let i=0;i<TRN-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);trG.setIndex(ix)}
const trM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{c:{value:new T.Color('#fff')}},vertexShader:'attribute float al;varying float v;void main(){v=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying float v;void main(){gl_FragColor=vec4(c,v);}'}),trO=mesh(trG,trM,world);trO.frustumCulled=false;
function trailStep(on,r){trH.unshift([ballO.position.x,ballO.position.y,ballO.position.z,on]);if(trH.length>TRN)trH.pop();for(let i=0;i<TRN;i++){const p=trH[min(i,trH.length-1)],k=1-i/TRN;for(const s of[0,1]){const j=(i*2+s)*3;trP[j]=p[0];trP[j+1]=p[1]+(s?1:-1)*r*.75*k;trP[j+2]=p[2];trA[i*2+s]=p[3]*k*.32}}trG.attributes.position.needsUpdate=trG.attributes.al.needsUpdate=true}

/* ---------- postprodukcja: poświata, winieta, korekcja barw (tylko jakość wysoka) ---------- */
let RT=null,B1,B2;const qS=new T.Scene(),qC=new T.OrthographicCamera(-1,1,1,-1,0,1),qM=mesh(new T.PlaneGeometry(2,2),null,qS);qM.frustumCulled=false;const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const brM=new T.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:VS,fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c,vec3(9.))*smoothstep(1.05,2.2,l),1.);}'}),
 blM=new T.ShaderMaterial({uniforms:{t:{value:null},d:{value:new T.Vector2()}},vertexShader:VS,fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<7;i++){float w=.16*exp(-float(i*i)*.055);c+=(texture2D(t,u+d*float(i)).rgb+texture2D(t,u-d*float(i)).rgb)*w*.75;}gl_FragColor=vec4(c,1.);}'}),
 fiM=new T.ShaderMaterial({uniforms:{t:{value:null},b:{value:null},s:{value:0}},vertexShader:VS,fragmentShader:`uniform sampler2D t,b;uniform float s;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*.55;vec2 q=u-.5;c*=1.-dot(q,q)*.62;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.0-s);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 }`});
function render(){if(!RT){R.setRenderTarget(null);R.render(scene,cam);return}const pass=(m,o)=>{qM.material=m;R.setRenderTarget(o);R.render(qS,qC)};R.setRenderTarget(RT);R.render(scene,cam);brM.uniforms.t.value=RT.texture;pass(brM,B1);for(let i=0;i<2;i++){blM.uniforms.t.value=B1.texture;blM.uniforms.d.value.set((1.3+i*1.6)/B1.width,0);pass(blM,B2);blM.uniforms.t.value=B2.texture;blM.uniforms.d.value.set(0,(1.3+i*1.6)/B1.height);pass(blM,B1)}fiM.uniforms.t.value=RT.texture;fiM.uniforms.b.value=B1.texture;pass(fiM,null)}
/* jakość: 0 auto, 1 wydajność, 2 wysoka */
const Q={pr:1,post:false,lvl:1};
function setQuality(){const l=S.gfx==1?0:S.gfx==2?2:coarse.matches?1:2;Q.lvl=l;Q.pr=min(devicePixelRatio||1,[1,1.75,2][l]);Q.post=l==2&&R.capabilities.isWebGL2;const sz=[1024,2048,2048][l];if(sun.shadow.mapSize.x!=sz){sun.shadow.mapSize.set(sz,sz);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}R.shadowMap.enabled=sun.castShadow=true;buildCrowd([.42,.74,.86][l])}
function sizeStage(w,h){R.setPixelRatio(Q.pr);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(RT){RT.dispose();B1.dispose();B2.dispose();RT=null}if(Q.post){const W=floor(w*Q.pr),H=floor(h*Q.pr),o={type:T.HalfFloatType};RT=new T.WebGLRenderTarget(W,H,{...o,samples:4});RT.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);B1=new T.WebGLRenderTarget(W>>2,H>>2,o);B2=new T.WebGLRenderTarget(W>>2,H>>2,o)}}
/* skok kibiców i światła bandy przy wydarzeniach */
const FAN={h:.08,a:.08,th:.08,ta:.08};
function fanStep(dt){FAN.h=lerp(FAN.h,FAN.th,min(1,dt*(FAN.th>FAN.h?5:.8)));FAN.a=lerp(FAN.a,FAN.ta,min(1,dt*(FAN.ta>FAN.a?5:.8)));crowdU.ex.value.set(FAN.h,FAN.a);crowdU.tm.value+=dt;skyU.tm.value+=dt;if(crowdU.wave.value>-70){crowdU.wave.value+=dt*22;if(crowdU.wave.value>70)crowdU.wave.value=-99}crowdU.flash.value=max(0,crowdU.flash.value-dt*.12);for(const f of flags){const e=f.t?FAN.a:FAN.h;f.g.rotation.z=sin(crowdU.tm.value*(1.3+e*2.5)+f.o)*(.16+e*.45)}for(const t of ads)t.offset.x+=dt*.02}
