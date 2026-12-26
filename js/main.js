/* main.js: kamera, powtórki, rysowanie, pętla */
const look=new T.Vector3(),want=new T.Vector3(),wl=new T.Vector3();
function resize(){const w=innerWidth,h=innerHeight,m=G.mode=='match';ROT=m&&ROTQ();SW=ROT?h:w;SH=ROT?w:h;const s=$('stage').style;s.width=SW+'px';s.height=SH+'px';s.transformOrigin='0 0';s.transform=ROT?`translateX(${w}px) rotate(90deg)`:'none';document.documentElement.style.setProperty('--sw',SW/100+'px');document.documentElement.style.setProperty('--sh',SH/100+'px');const pv=S.cam==1||SW<600;$('hud').classList.toggle('pv',pv);$('stage').classList.toggle('sm',SH<470);const rc=$('radar');rc.width=pv?176:340;rc.height=pv?270:222;sizeStage(SW,SH);snapCam=true}
addEventListener('resize',resize);
const setFov=(f,k)=>{if(abs(cam.fov-f)>.04){cam.fov=lerp(cam.fov,f,k);cam.updateProjectionMatrix()}};
function stands(vis){for(const k in STD)STD[k].visible=vis(k)}
function camera(dt){const asp=cam.aspect,por=asp<1,ph=G.phase,sc=camS;let k=1-exp(-dt*3.4);
 if(G.mode=='menu'){stands(()=>true);const pg=page&&!por,a=.12+sin(tNow*.22)*.13,d=por?4.5:4.9,ox=por?0:1.35;cam.position.set(sin(a)*d+ox,1.22,cos(a)*d);cam.lookAt(ox,por?.66:.98,0);setFov(por?46:36,1);snapCam=true;return}
 const go=(x,y,z,lx,ly,lz,f,kk=k)=>{want.set(x,y,z);wl.set(lx,ly,lz);if(snapCam){cam.position.copy(want);look.copy(wl);cam.fov=f+.01;snapCam=false}cam.position.lerp(want,kk);look.lerp(wl,kk);setFov(f,kk);cam.lookAt(look)};
 if(ph=='intro'){stands(()=>true);const t=7.5-G.pt;if(t<3.2){const q=t/3.2;cam.position.set(lerp(36,20,q),lerp(24,9,q),lerp(34,16,q));cam.lookAt(-8,1,0);setFov(46,1)}else{const q=clamp((t-3.2)/4.3,0,1);cam.position.set(-1.9,1.75,lerp(-7.5,7.5,q));cam.lookAt(-6.5,1.35,lerp(-5.5,5.5,q));setFov(44,1)}snapCam=true;return}
 if(ph=='replay'){const r=G.rp,s=r.gs;stands(()=>true);if(r.ang==1){const g=goals[s<0?1:0];go(g.x+clamp(B.x*.35,-4,4)*0+sign(B.x||1)*1.8,2.9,s*(HL+4.6),B.x*.8,B.y*.6+.5,B.z-s*2,52,snapCam?1:1-exp(-dt*6))}else go(r.sd*14.5,2.4,lerp(B.z,s*(HL-9),.55),B.x*.85,B.y*.5+.7,lerp(B.z,s*HL,.2),34,snapCam?1:1-exp(-dt*6));return}
 if(ph=='goal'&&G.cel&&!auto){const c=G.cel;if(G.pt0-G.pt>1.05){const p=c.p;stands(()=>true);const sd=S.cam==1?0:sc,q=G.pt0-G.pt;go(p.x+sd*(5.4+sin(q)*.6)+(sd?0:1.5),1.7+(q>2.6?.5:0),p.z-G.gs*(S.cam==1?-6:2.4),p.x,1.25,p.z,38,snapCam?1:1-exp(-dt*3));return}}
 if(ph=='end'){stands(()=>true);const m=G.mvp||P[9],a=tNow*.16;go(m.x+cos(a)*6,2.1,m.z+sin(a)*6,m.x,1.15,m.z,40,1-exp(-dt*2));return}
 const L=G.lock,box=L&&(L.k=='pen'||L.k=='corner');
 if(S.cam!=1){const cl=S.cam==2,nar=clamp(1.8/asp,1,1.85),own=B.own,lead=own?own.vz*.42:B.vz*.14,fz=clamp(B.z+lead,-HL+3,HL-3),fx=clamp(B.x,-HW+2,HW-2);let z=box?dirOf(L.t)*(HL-8):fz,x=box?0:fx,y=cl?12.5:18.5,D=(cl?21:32)*nar;if(L&&L.k=='pen'){z=dirOf(L.t)*(HL-6);y=9;D=19*nar}const tx=x*(cl?.9:.8)+sc*.5;stands(q=>q[0]!=(sc>0?'R':'L'));const near_=abs(B.z)>HL-17&&!cl?-1.8:0;want.set(tx+sc*D,y*nar+ (B.y>4?(B.y-4)*.3:0),z);wl.set(tx,0,z);const kk=snapCam?1:k;if(snapCam)cam.position.copy(want);cam.position.lerp(want,kk);look.lerp(wl,kk);cam.position.z=look.z;setFov((cl?33:30)+near_,snapCam?1:k);snapCam=false;cam.lookAt(look);if(shake>0){shake-=dt;cam.position.y+=(rnd()-.5)*shake*.6}return}
 stands(q=>q!='S'&&q[1]!='1');const h=por?19:13,bk=por?12.5:13.5,tz=clamp(B.z,-HL+4,HL-6)-(por?1:2.5)-(aim.on?3:0),tx=clamp(B.x*.85,-21,21);go(tx,h,tz+bk,tx,0,tz,por?58:48,1-exp(-dt*4.5))}

/* ---------- powtórki ---------- */
function startReplay(h,gs,back,once,lbl){if(h.length<20)return back();const keep={p:P.map(rec),r:RF.map(rec),b:[B.x,B.y,B.z,B.vx,B.vy,B.vz]};G.rp={h,i:0,gs,ang:0,n:once?1:2,back:()=>{keep.p.forEach((q,i)=>P[i]&&Object.assign(P[i],q));keep.r.forEach((q,i)=>Object.assign(RF[i],q));[B.x,B.y,B.z,B.vx,B.vy,B.vz]=keep.b;back()},sd:-sign(h[h.length-1].b[0]||1)};$('rpl').textContent=lbl||'Powtórka';$('rep').hidden=false;$('msg').hidden=$('com').hidden=true;G.phase='replay';snapCam=true;hk='';for(const f of F)f.first=1;swipe()}
const swipe=()=>{const e=$('sw');e.style.setProperty('--mc',accent(G.me));e.className='';void e.offsetWidth;e.className='a'};
function skipReplay(){const r=G.rp;if(!r)return;G.rp=null;$('rep').hidden=true;hk='';snapCam=true;for(const f of F)f.first=1;r.back()}
function replayStep(dt){const r=G.rp,n=r.h.length-1,e=n-r.i;const v=r.ang?15:e<42?11:e<70?22:34;const o=floor(r.i);r.i+=dt*v;if(r.i>=n){if(++r.ang<r.n){r.i=max(0,n-62);snapCam=true;swipe();goals.forEach(g=>g.act=1);return}return skipReplay()}const i=floor(r.i);show(r.h[i],r.h[i+1],r.i-i);const s=r.gs,g=goals[s<0?1:0];if(i!=o&&abs(B.z)>HL+1.1&&abs(B.x-g.x)<g.w/2&&hypot(B.vx,B.vz)>3)g.hit(B.x,B.y,B.z,4)}
function playShow(){closePanel();const q=[...G.clips],nx=()=>{const c=q.shift();if(!c){G.phase='end';matchPanel('end');return}startReplay(c.h,c.gs,nx,c.lbl=='Obrona',`${c.m}' ${c.lbl}`)};nx()}
function afterGoal(){place(G.lastG?0:1);doSubs();cpuSubs();G.phase='ready';G.pt=1;G.inNet=0;snapCam=true;hk='';FAN.th=FAN.ta=.15;sfx.whistle();board(G.score.join(':'),G.me.n+' – '+G.op.n,G.me.k,G.op.k)}

/* ---------- radar ---------- */
const rx=$('radar').getContext('2d');
function radar(){const c=rx.canvas,pv=c.width<c.height,W=c.width,H=c.height,m=10,q=(x,z)=>{const u=(x/HW+1)/2,v=(z/HL+1)/2;return pv?[m+u*(W-2*m),m+v*(H-2*m)]:[m+(camS>0?1-v:v)*(W-2*m),m+(camS>0?u:1-u)*(H-2*m)]};rx.clearRect(0,0,W,H);rx.strokeStyle='#ffffff70';rx.lineWidth=2;const ln=(a,b,c,d)=>{rx.beginPath();rx.moveTo(...q(a,b));rx.lineTo(...q(c,d));rx.stroke()},bx=(a,b,c,d)=>{ln(a,b,c,b);ln(c,b,c,d);ln(c,d,a,d);ln(a,d,a,b)};bx(-HW,-HL,HW,HL);ln(-HW,0,HW,0);bx(-BXW,-HL,BXW,-HL+BXD);bx(-BXW,HL,BXW,HL-BXD);const d=(x,z,r,f,st)=>{rx.fillStyle=f;rx.beginPath();rx.arc(...q(x,z),r,0,7);rx.fill();if(st){rx.strokeStyle=st;rx.stroke()}};for(const p of P)if(!p.off)d(p.x,p.z,p==ctrl?9:6,p.tm.c,p==ctrl?'#fff':'#0009');if(ghost)d(ghost.x,ghost.z,6,'#9fe8ff');d(B.x,B.z,5,'#fff','#000')}

/* ---------- rysowanie ---------- */
const spQ=new T.Vector3();
function draw(dt){const m=G.mode=='match',ph=G.phase;if(G.cdt==null)G.cdt=0;const an=paused?0:dt;
 P.forEach((p,i)=>{const f=F[i];if(!f)return;f.o.visible=!p.off&&!(ph=='intro'&&0);if(p.off)return;pose(f,p,an||.0001)});RF.forEach((p,i)=>pose(RFf[i],p,an||.0001));if(ghost){pose(ghost.f,ghost,an||.0001);ghost.f.sm.material.opacity=(.4+.1*sin(tNow*8))*min(1,(ghost.tr.length-ghost.k)/20)}
 const sp=hypot(B.vx,B.vy,B.vz);ballO.position.set(B.x,B.y,B.z);ballO.scale.setScalar(B.r);if(an&&sp>.15){const w=B.w,l=hypot(...w);if(B.own||l<.4){spQ.set(B.vz/sp,0,-B.vx/sp);ballO.rotateOnWorldAxis(spQ,min(.9,hypot(B.vx,B.vz)*an/B.r))}else{spQ.set(w[0]/l,w[1]/l,w[2]/l);ballO.rotateOnWorldAxis(spQ,min(.9,l*an*4))}}
 trailStep(m&&sp>13&&!B.own&&ph!='rewind'?clamp((sp-13)/12,0,1):0,B.r);trM.uniforms.c.value.set(B.conc?'#c9c1b8':B.hot?'#fff3d0':'#ffffff');
 const pl=m&&(ph=='play'||ph=='ready'||ph=='dead')&&!auto;ctrlR.visible=arrow.visible=pl&&!!ctrl&&!ctrl.off;if(ctrlR.visible){ctrlR.position.set(ctrl.x,.03,ctrl.z);arrow.position.set(ctrl.x,2.25*(ctrl.m.h||1)+sin(tNow*5)*.05,ctrl.z);ctrlR.material.color.set(ENV.snow>.5?'#111214':'#ffffff');arrow.material.color.copy(ctrlR.material.color)}const op=B.own&&B.own.t==1&&!B.own.gk?B.own:null;oppR.visible=pl&&!!op;if(op)oppR.position.set(op.x,.028,op.z);
 passR.visible=false;if(pl&&live()&&B.own==ctrl&&ctrl&&!aim.on&&!ctrl.act){const[x,z]=padDir(ctrl),far=pch.on&&pch.t>.16?[8,10,18][pch.k]+pch.t/.7*[26,26,30][pch.k]:13,q=passTo(ctrl,x,z,far);if(q){passR.visible=true;passR.position.set(q.x,.03,q.z);passR.material.color.set(q==ghost?'#9fe8ff':ENV.snow>.5?'#111214':'#ffffff')}}
 if(aim.on&&!real()&&B.own==ctrl){const a=aimP(),d=hypot(a.tx-B.x,-HL-B.z),T_=d/(16+14*a.p),o=solve(B.x,B.r,B.z,a.tx,a.h,-HL-.1,T_,a.b*clamp(d/16,.4,1.25)*9,-1.5),b={x:B.x,y:B.r,z:B.z,vx:o.v[0],vy:o.v[1],vz:o.v[2],w:[...o.w]};beads.forEach(q=>{air(b,T_/26);q.visible=true;q.position.set(b.x,max(.1,b.y),b.z)})}else if(beads[0].visible)beads.forEach(b=>b.visible=false);
 goals.forEach(g=>g.step(an));envStep(an);fanStep(dt);arcadeDraw(an);bits.step(an);confP.step(an);smk.step(an);
 const fx=m?clamp(look.x*.6,-16,16):0,fz=m?clamp(look.z,-HL+6,HL-6):0;sun.target.position.set(fx,0,fz);sun.position.copy(sunV).multiplyScalar(58).add(sun.target.position);fill.position.set(-sunV.x*40,26,-sunV.z*40);
 const bl=[];for(const p of P)if(!p.off)bl.push({x:p.x,z:p.z,r:.42,y:p.an=='head'||p.an=='catch'?.3:0});for(const p of RF)bl.push({x:p.x,z:p.z,r:.42});bl.push({x:B.x,z:B.z,r:B.r*.9,y:B.y});blobs(bl);if(shM.material.opacity!=.6)shM.material.opacity=.6;
 if(tifo.visible){const q=tifoM;q.transparent=m&&ph!='intro';if(q.transparent)q.opacity=max(0,q.opacity-dt*.5)}jb.visible=m;camera(dt);sky.position.copy(cam.position);if(snowG.visible){snowG.position.set(cam.position.x*.5+look.x*.5,-(tNow*2.4%26),look.z);snowG.rotation.y=sin(tNow*.2)*.12}if(rainG.visible){rainG.position.set(cam.position.x*.45+look.x*.55,-(tNow*24%26),look.z);if(an&&rnd()<.6)puff(look.x+(rnd()-.5)*30,.03,look.z+(rnd()-.5)*40,'#cfe2f2',1,.6,.5)}
 if(m&&!$('hud').hidden&&(G.rdT=(G.rdT||0)-1)<0){G.rdT=2;radar()}if(flT>0){flT-=dt;$('fl').style.opacity=max(0,flT*1.1)}else if(flT>-8){flT=-9;$('fl').style.opacity=0}render()}

/* ---------- logika klatki ---------- */
function tick(dr){tNow+=dr;if(talkT>0&&(talkT-=dr)<=0){$('com').hidden=true;talkP=0}if(paused)return;if(msgT>0&&(msgT-=dr)<=0)$('msg').hidden=true;if(toastT>0&&(toastT-=dr)<=0)$('toast').hidden=true;if(G.mode!='match')return;if(G.net)netTick(dr);if(G.net=='g')return hud();const ph=G.phase;
 if(ph=='intro'){if((G.pt-=dr)<=0)kickoffStart()}
 else if(ph=='ready'){if((G.pt-=dr)<=0){G.phase='play';B.imm=.8;hk=''}else for(const p of P)if(!p.off)p.rot+=wrap(atan2(B.x-p.x,B.z-p.z)-p.rot)*min(1,dr*3)*(p==B.own?0:1)}
 else if(ph=='half'){if(G.net&&((G.ht-=dr)<=0||G.rdy[0]&&(G.rdy[1]||NET.away)))second()}
 else if(ph=='sofin'){if((G.pt-=dr)<=0)finish()}
 else if(ph=='rewind'){G.ri-=dr*110;$('vt').textContent='−'+max(0,(hist.length-1-max(0,G.ri))/30).toFixed(1).replace('.',',')+' s';$('vb').style.setProperty('--p',max(0,G.ri)/hist.length*100+'%');if(G.ri<=0)endRew();else show(hist[floor(G.ri)])}
 else if(ph=='replay')replayStep(dr);
 else if(ph=='play'||ph=='goal'||ph=='dead'){let ts=1;if(pch.on){pch.t+=dr;if(B.own!=ctrl)pch.on=0;else if(pch.t>.85)pressP(0,pch.k)}if(aim.on){aim.t+=dr;aim.dx+=((keys.e?1:0)-(keys.q?1:0))*dr*150;if(!real()){ts=.2;if(keys.k||keys[' '])aim.dy=max(aim.dy,22)}if(aim.t>(real()?1.15:2.6))relS();if(B.own!=ctrl)aim.on=false}
  acc+=dr*ts;while(acc>1/60){acc-=1/60;if(!['play','goal','dead'].includes(G.phase))break;step(1/60);if(G.so)soStep(1/60)}
  if(G.phase=='dead'){if((G.pt-=dr)<=0)setup()}else if(G.phase=='goal'){G.pt-=dr;if(G.boss&&G.lastG==0&&G.ch[1]>=1&&G.pt<2.6&&canRew(1))rewind(1);else if(G.pt<=0){if(!auto&&hist.length>45)startReplay(hist.slice(),G.gs,afterGoal);else afterGoal()}}else clockStep();tips()}
 hud()}
/* podpowiedzi tylko w pierwszym meczu */
const TIPS=['Podaj gra blisko. Przytrzymaj, żeby zagrać dalej. Strzał: im dłużej, tym mocniej.','Gałka do końca to sprint. Zielony pasek pod nazwiskiem to kondycja na cały mecz.','W pauzie zmienisz zawodników i taktykę. Przycisk pod wynikiem zmienia nastawienie.'];
function tips(){const n=S.tut5||0;if(auto||n>2||G.clock<[1,15,32][n]||!$('toast').hidden)return;toast(TIPS[n],6);S.tut5=n+1;save()}
let lt=0,slow=.016,fr=0,held=false;
function loop(t){if(held)return;requestAnimationFrame(loop);const dt=min(.05,(t-lt)/1000||.016);lt=t;tick(dt);draw(dt);audioStep(dt);
 /* płynność: gdy klatek brakuje, spada rozdzielczość, potem postprodukcja i cienie */if(++fr>60&&!document.hidden&&S.gfx!=2){slow=slow*.97+dt*.03;if(fr%90==0&&slow>.0225){if(Q.pr>1){Q.pr=max(1,Q.pr-.3)}else if(Q.post)Q.post=false;else if(sun.castShadow){sun.castShadow=false}else return void(slow=.016);const s=snapCam;sizeStage(SW,SH);snapCam=s;slow=.016}}}
for(const[i,n]of[['gear','gear'],['prev','l'],['next','r'],['pz','pause'],['bvi','rew'],['bmi','pow']])$(i).innerHTML=ic(n);[['tM','ball','Start'],['tR','cup','Rozgrywki'],['tD','shirt','Drużyna'],['tK','club','Klub']].forEach(q=>$(q[0]).innerHTML=ic(q[1])+q[2]);
$('stage').append($('fl'),$('vhs'),$('hud'),$('intro'),$('sw'));setQuality();home();$('load').remove();
if(document.fonts)document.fonts.ready.then(()=>{if(G.mode=='menu'&&!page){hero()}});requestAnimationFrame(loop);
/* wejście z linku do pokoju */
if(WEB){const k=new URLSearchParams(location.search).get('k');if(/^\d{5}$/.test(k||'')){history.replaceState(null,'',location.pathname);netOpen('g',k)}}
