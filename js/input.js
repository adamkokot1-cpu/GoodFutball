/* input.js: dotyk (także w obróconej scenie), mysz i klawiatura */
let ROT=false,SW=innerWidth,SH=innerHeight;const ROTQ=()=>S.cam!=1&&innerWidth<innerHeight&&coarse.matches;
const pt=e=>ROT?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
const toW=(a,b)=>{if(S.cam==1){pad.x=a;pad.z=b}else{pad.x=b*camS;pad.z=-a*camS}},padDir=p=>{const m=hypot(pad.x,pad.z);return m<.2?[sin(p.rot),cos(p.rot)]:[pad.x/m,pad.z/m]};
const joy=$('joy'),jk=$('jk');let jid=null,jx=0,jy=0,ltap=0,lpx=0,lpz=0,sid=null,sx=0,sy=0;
const jset=(x,y)=>{const m=hypot(x,y),k=m>46?46/m:1;toW(x*k/46,y*k/46);jk.style.transform=`translate(${x*k}px,${y*k}px)`};
/* Decyzje gracza to krótkie polecenia. U gościa w meczu 1 na 1 lecą do gospodarza, inaczej wykonują się od razu.
   W środku poleceń CT to drużyna, która je wydała. */
const cmd=(k,...a)=>G.net=='g'?netCmd(k,a):CMD[k](...a);
const CMD={
 p:(k,t)=>{const p=ctrl;if(!live()||!p||B.own!=p)return;const far=t<.16?[13,16,26][k]:[8,10,18][k]+t/.7*[26,26,30][k],[x,z]=padDir(p);if(k==2)lob(p,x,z,far);else kickPass(p,passTo(p,x,z,far)||(G.lock?near(CT,p.x,p.z,p)[0]:null),x,z,k,t>.4?1:0)},
 k:k=>{if(live()&&gkHas()&&B.own.t==CT)gkThrow(B.own,pad.x,pad.z,k>0)},
 w:()=>{if(!live()||!ctrl||B.own&&B.own.t==CT)return;const c=mates(CT,ctrl).sort((a,b)=>hypot(a.x-B.x,a.z-B.z)-hypot(b.x-B.x,b.z-B.z));if(c[0]){ctrl=c[0];G.sw[CT]=1.5}},
 s:(t,dx,dy)=>{const p=ctrl;if(!live()||!p||B.own!=p)return;Object.assign(aim,{t,dx,dy});const a=aimP(),pen=!!B.pen,e=pen?.22:shotErr(p)*(real()?1:.5),tx=a.tx+(rnd()-.5)*2*e,h=max(.15,a.h+(rnd()-.4)*e*.55),pw=clamp(a.p*p.tm.sh,0,1.12);pen?penShot(p,tx,h,a.b,pw):shoot(p,tx,h,a.b,pw)},
 /* rożny, strzał z pierwszej piłki, odbiór albo wślizg */
 t:()=>{const p=ctrl;if(!live()||!p)return;if(B.own==p){if(G.lock&&G.lock.k=='corner')lob(p,0,dirOf(CT));return}if(G.lock||B.own&&B.own.t==CT||p.act)return;if((p.rc>0||B.y>1.2&&hypot(B.x-p.x,B.z-p.z)<8)&&!B.own){p.vol=1.2;return}if(p.slide>0||p.stun>0||p.an=='fall'||!mul(p))return;const bx=B.x-p.x,bz=B.z-p.z,l=hypot(bx,bz)||1;if(l<2.3&&!p.spr&&B.own){if(!p.an||p.an=='touch'){p.rot=atan2(bx,bz);tackle(p)}return}let[x,z]=padDir(p);if(l<4){const k=.22;x=bx/l+B.vx*k/l;z=bz/l+B.vz*k/l}slideT(p,x,z)},
 d:()=>{const p=ctrl;if(!live()||!p||G.lock||p.dcd>0||p.stun>0||p.slide>0||p.act)return;const c=cos(p.rot),s=sin(p.rot),sd=pad.x*c-pad.z*s;feint(p,abs(sd)>.2?sign(sd):rnd()<.5?1:-1)},
 r:()=>rewind(CT),
 x:()=>{if(G.phase=='replay')skipReplay();else if(G.phase=='intro')kickoffStart()},
 h:()=>{G.rdy[CT]=1},
 b:(...q)=>{const t=CT;G.subq=G.subq.filter(s=>s[0]!=t);for(let i=0;i+1<q.length&&i<10;i+=2)G.subq.push([t,q[i],q[i+1]])},
 c:(f,st,m,pr,ln,w,...sl)=>{const t=CT;if(sl.length==N&&new Set(sl).size==N)P.forEach(p=>{if(p.t==t)p.sl=clamp(sl[p.i],0,N-1)});setTactic(t,{f:Object.keys(FORMS)[f]||'4-3-3',st:clamp(st,0,STYLES.length-1),m:clamp(m,0,4),pr:clamp(pr,0,2),ln:clamp(ln,0,2),w:clamp(w,0,2)})}};
/* podania z ładowaniem: krótkie stuknięcie gra blisko, przytrzymanie szuka dalej */
function pressP(d,k=0){if(!d){if(pch.on&&pch.k==k){pch.on=0;cmd('p',k,pch.t)}if(k==1)hold2.gk=false;if(k==2)hold2.press=false;return}
 if(!live()||!ctrl)return;const p=ctrl;if(gkHas()&&B.own.t==0)return cmd('k',k);if(B.own==p){const L=G.lock&&G.lock.k;if(L=='pen'||L=='throw'&&k)return;aim.on=false;Object.assign(pch,{on:1,t:0,k});return}if(B.own&&B.own.t==0)return;if(k==0)cmd('w');if(k==1)hold2.gk=true;if(k==2)hold2.press=true}
function pressS(){if(!live()||!ctrl)return;if(B.own==ctrl){const L=G.lock&&G.lock.k;if(L=='throw')return;if(L=='corner')return cmd('t');pch.on=0;Object.assign(aim,{on:true,t:0,dx:0,dy:0});return}cmd('t')}
/* moc i róg strzału */
function aimP(){const g=goals[1-CT],w=g.w/2-.35,k=gkOf(1-CT);let tx=hypot(pad.x,pad.z)>.25&&abs(pad.x)>.15?g.x+clamp(pad.x*1.3,-1,1)*w:g.x+(k&&k.x>g.x?-1:1)*w*.8;if(real()){const q=clamp(aim.t/.95,0,1);return{tx,h:.22+q*1.55+max(0,q-.84)*8,b:clamp(aim.dx/85,-1,1),p:.12+q*.88}}return{tx,h:clamp(.55+aim.dy/62,.3,3.2),b:clamp(aim.dx/85,-1,1),p:.25+.75*clamp(aim.t/.45,0,1)}}
function relS(){if(!aim.on)return;aim.on=false;cmd('s',aim.t,aim.dx,aim.dy)}
const dodge=()=>cmd('d');
addEventListener('pointerdown',e=>{if(!AC)audio()},{once:true,capture:true});
addEventListener('pointerdown',e=>{const[ex,ey]=pt(e);if(G.mode=='match'&&!paused){if(G.phase=='replay'&&!e.target.closest('#card')||G.phase=='intro')return cmd('x')}if(G.mode!='match'||jid!==null||e.target!=cv||ex>SW*.52||ey<56)return;const n=performance.now(),dbl=n-ltap<320;ltap=n;jid=e.pointerId;jx=ex;jy=ey;joy.style.cssText=`left:${jx}px;top:${jy}px;bottom:auto`;joy.classList.add('on');if(dbl){pad.x=lpx;pad.z=lpz;dodge()}jset(0,0)});
addEventListener('pointermove',e=>{if(e.pointerId===jid){const[a,b]=pt(e);jset(a-jx,b-jy);lpx=pad.x;lpz=pad.z}if(e.pointerId===sid&&aim.on){const[a,b]=pt(e);aim.dx=a-sx;aim.dy=sy-b}});
const jend=e=>{if(e.pointerId===jid){jid=null;jset(0,0);joy.style.cssText='';joy.classList.remove('on')}if(e.pointerId===sid){sid=null;$('bS').classList.remove('dn');relS()}};addEventListener('pointerup',jend);addEventListener('pointercancel',jend);
$('bS').addEventListener('pointerdown',e=>{e.preventDefault();sid=e.pointerId;[sx,sy]=pt(e);$('bS').classList.add('dn');try{$('bS').setPointerCapture(sid)}catch(_){}pressS()});
[['bP',0],['bT',1],['bL',2]].forEach(([b,k])=>{const x=$(b);x.addEventListener('pointerdown',e=>{e.preventDefault();x.classList.add('dn');try{x.setPointerCapture(e.pointerId)}catch(_){}pressP(1,k)});for(const u of['pointerup','pointercancel'])x.addEventListener(u,()=>{x.classList.remove('dn');pressP(0,k)})});
$('bV').addEventListener('pointerdown',e=>{e.preventDefault();cmd('r')});$('bM').addEventListener('pointerdown',e=>{e.preventDefault();power(0)});$('bN').addEventListener('pointerdown',e=>{e.preventDefault();cycleMent()});$('pz').onclick=pause;
for(const t of['touchmove','gesturestart','contextmenu'])addEventListener(t,e=>{if(!e.target.closest||!e.target.closest('.scr'))e.preventDefault()},{passive:false});
const keys={},kpad=()=>{if(jid!==null)return;const x=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),z=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0),m=hypot(x,z)||1;toW(x/m,z/m)};
const KP={j:0,x:0,i:1,l:2};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(G.mode!='match'||e.target.tagName=='INPUT')return;if(k.startsWith('arrow')||k==' ')e.preventDefault();if(e.repeat)return;if(!paused){if(G.phase=='replay'||G.phase=='intro')return cmd('x')}keys[k]=1;kpad();if(k in KP)pressP(1,KP[k]);if(k=='k'||k==' ')pressS();if(k=='r')cmd('r');if(k=='o')power(0);if(k=='t')cycleMent();if(k=='shift')dodge();if(k=='escape')pause()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=0;kpad();if(k in KP)pressP(0,KP[k]);if(k=='k'||k==' ')relS()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.mode=='match'&&!G.net&&!paused&&!['end','half','intro'].includes(G.phase))pause();hushTalk()}if(AC)document.hidden?AC.suspend():AC.resume()});
for(const i of['card','menu'])$(i).addEventListener('click',onAct);
$('prev').onclick=()=>chg(-1);$('next').onclick=()=>chg(1);$('quick').onclick=()=>{audio();setupPage()};$('duel').onclick=()=>{audio();netPage()};$('gear').onclick=()=>setPage();$('tM').onclick=()=>{closePanel();tab(0);menuTxt()};$('tR').onclick=()=>ligaPage();$('tD').onclick=()=>{ed={sel:-1,sec:0};teamPage()};$('tK').onclick=()=>klub();
