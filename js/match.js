/* match.js: przebieg meczu, przepisy, sędzia, zmiany, kontuzje, statystyki */
const setTimeoutG=(t,f)=>G.tmr.push([t,f]);
const minute=()=>min(90,floor(G.clock/G.len*90)+1);
const kitDist=(a,b)=>{const v=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));a=v(a);b=v(b);return hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
const newP=(t,i,id,tm,fit)=>({t,i,id,m:man(tm.k,id),tm,gk:!i,x:0,z:0,vx:0,vz:0,rot:t?0:PI,ph:rnd()*6,av:0,vs:.9+(man(tm.k,id).pac-60)*.0045,st:1,fit,yc:0,off:false,inj:0,limp:0,stun:0,slide:0,no:0,hold:0,dive:0,dh:1,rc:0,run:0,vol:0,jump:0,dodge:0,dcd:0,tkc:0,nt:rnd()*.3,react:0,an:'',at:0,ad:0,act:null,rt:6,gl:0,dst:0,tg:null,mk:null});
const mkFig=p=>figure(p.tm,p.m,{kind:p.gk?'gk':'pl',res:Q.lvl?.5:.375,hat:(G.hats||[S.hat,0])[p.t]});
function clearTeams(){for(const f of[...F,...RFf])trash(f);if(ghost){world.remove(ghost.f.o);ghost=null}P=[];F=[];RF=[];RFf=[]}
function mkTeams(a,b,xa,xb,fa){clearTeams();[[a,xa],[b,xb]].forEach(([tm,ids],t)=>{for(let i=0;i<N;i++){const p=newP(t,i,ids[i],tm,t?100:fa(ids[i]));P.push(p);F.push(mkFig(p))}});
 const rc=[a.c,b.c].some(c=>kitDist(c,'#17181c')<120)?'#e9e02a':'#14161a';for(let i=0;i<3;i++){RF.push({i:50+i,ref:1,x:i?(i==1?-1:1)*(HW+1.2):-6,z:i==1?-20:i==2?20:3,vx:0,vz:0,rot:0,ph:0,an:'',at:0,fit:100,av:0});RFf.push(figure(null,{num:'',nm:'',i:70+i,h:.99},{kind:'ref',rc,flag:i,res:.375}))}}

/* ---------- start meczu ---------- */
const altKit=(a,b)=>kitDist(b.c,a.c)<135&&kitDist(b.d,a.c)>kitDist(b.c,a.c)?{...b,c:b.d,d:b.c}:{...b};
function start(o){audio();const c=o.net,g=o.g;let op,me,my,ox;if(c){const a={...TEAMS[c.a.k]},b=altKit(a,TEAMS[c.b.k]);[me,op]=g?[b,a]:[a,b];[my,ox]=(g?[c.b,c.a]:[c.a,c.b]).map(q=>[...q.ids])}else{const b0=TEAMS[S.team],U=S.up;op=altKit(b0,TEAMS[o.opp]);me={...b0,sp:1+.02*U.sp,sh:b0.sh*(1+.04*U.sh)};my=fixXI(S.team);ox=[...cpuXI(o.opp)]}
 const tod=o.tod??(S.tod||1+floor(rnd()*3)),wx=o.wx??(S.wx||pickOf([1,1,1,2,2,3,3,4,5]));const h0=[0,0,.42,1][tod]+(tod==1?rnd()*.2:0),h1=c?c.h[1]:tod==1?h0+.22:tod==2?.86:1;setEnv(c?c.h[0]:h0,['','sun','cloud','rain','snow','fog'][wx],h1);
 G={net:c?g?'g':'h':null,sw:[0,0],hats:c?(g?[c.b.hat,c.a.hat]:[c.a.hat,c.b.hat]):[S.hat,0],rdy:[0,0],ht:0,mode:'match',phase:'intro',pt:7.5,score:[0,0],clock:0,len:c?c.len:LENS[S.len]||240,half:1,add:[0,0],D:c?{sp:.97,st:1,gk:.95,re:.2,dec:.89,err:1}:DIFF[o.diff],dn:c?0:o.diff,o,cup:!!o.cup,liga:!!o.liga,boss:!!o.boss,op,me,opk:o.opp,ch:[1,c||o.boss?1:0],mt:0,pw:[.35,.1],dcd:0,ev:null,evT:14,bag:[],grow:0,so:null,lock:null,offs:null,adv:null,tmr:[],go:[],clips:[],cards:[],subs:[5,5],subq:[],bench:[my.slice(N),ox.slice(N)],used:[[],[]],log:[],pos:0,jt:0,big:0,penT:0,wxT:o.wx||S.wx?1e9:60+rnd()*140,crossT:0,stp:0,jobT:0,
  st:{sh:[0,0],on:[0,0],xg:[0,0],pa:[0,0],pc:[0,0],sv:[0,0],of:[0,0],tk:[0,0],fl:[0,0],co:[0,0],yc:[0,0],rc:[0,0],po:[0,0],rw:0,gh:0}};
 camS=1;hist=[];auto=false;paused=false;mkTeams(me,op,my,ox,id=>c?100:fitOf(S.team,id));setTactic(0,c?(g?c.b:c.a).tac:S.tac);setTactic(1,c?(g?c.a:c.b).tac:cpuTactic(o.opp));if(c){aimOff();R2.ctrl=P[N+9];R2.pad.x=R2.pad.z=0;R2.hold2.gk=R2.hold2.press=false}goals.forEach(g=>{g.w=GW;g.x=0});clearMarks();paintCrowd(me,op);board('0:0',me.n+' – '+op.n,me.k,op.k);
 lineUp();FAN.th=.55;FAN.ta=.45;tifo.visible=true;tifo.material.opacity=1;for(let i=0;i<5;i++)smoke(-(HW+9),6,-22+i*11,i%2?me.d:me.c,3);enterMatch();talk('intro');chant(1)}
/* prezentacja: dwa szeregi przed trybuną */
function lineUp(){P.forEach((p,i)=>{const j=p.i;p.x=-6.5;p.z=(p.t?1:-1)*(1.6+j*.82);p.rot=PI/2;p.an='';if(p.i==0)p.z=(p.t?1:-1)*1.6});RF.forEach((r,i)=>{r.x=-6.5;r.z=(i-1)*.8;r.rot=PI/2});Object.assign(B,{x:-5.2,y:BR,z:0,vx:0,vy:0,vz:0,own:null,r:BR});ctrl=P[9]}
function kickoffStart(){if(G.phase!='intro')return;$('intro').hidden=true;setTimeout(()=>tifo.visible=false,2500);place(0);G.phase='ready';G.pt=1.5;snapCam=true;$('hud').classList.remove('in');sfx.whistle();FAN.th=FAN.ta=.12;chant(0);tell(G.boss?'Rywal też umie cofać czas':'Gramy',G.net?'':S.cam==1?'Atakujesz do góry':'Atakujesz w prawo',1.7)}
const reset=p=>Object.assign(p,{vx:0,vz:0,stun:0,slide:0,no:0,hold:0,dive:0,rc:0,run:0,vol:0,jump:0,dodge:0,act:null,an:'',at:0,ad:0,tg:null,tkc:0,jk:0,spr:false});
function place(kt){G.lock=G.offs=G.adv=null;G.inNet=0;for(const p of P){if(p.off)continue;const s=dirOf(p.t);reset(p);p.x=p.hx;p.z=p.gk?s*p.ha:s*min(p.ha*.78-1,-1.2);p.rot=p.t?0:PI;if(!p.gk&&p.t!=kt&&hypot(p.x,p.z)<7.4)p.z=-s*7.6}
 const c=mates(kt).sort((a,b)=>b.grp-a.grp||abs(a.hx)-abs(b.hx)),k=c[0],m=c[1];k.x=0;k.z=-dirOf(kt)*.55;m.x=4.5;m.z=-dirOf(kt)*2.5;
 Object.assign(B,{x:0,y:B.r,z:0,vx:0,vy:0,vz:0,w:[0,0,0],shot:false,imm:1.4,own:k,last:k,pas:null,safe:0});for(const t of[0,1])setC(kt==t?k:near(t,0,0)[0]);hist=[];if(ghost){world.remove(ghost.f.o);ghost=null}aimOff();clrFX();G.pos=kt}
const ev=(t,k,txt)=>{G.log.push([minute(),t,k,txt])};

/* ---------- krok symulacji 1/60 s ---------- */
function step(dt){const pl=G.phase=='play',L=G.lock;G.tmr=G.tmr.filter(q=>(q[0]-=dt)>0||(q[1](),0));if(pl&&!real())fxStep(dt);if(pl&&!G.so){G.clock+=dt;if(B.own){G.pos=B.own.t;G.st.po[B.own.t]+=dt}}
 if((pl&&!L||G.phase=='goal'&&G.pt>G.pt0-1.1)&&G.stp++%2==0)snap();if(pl){charge(dt*.018);dynamic(dt)}
 if(!real())arcadeStep(dt);goals.forEach((g,t)=>{if(real())return;const w=clamp(GW+1.3*max(0,G.score[t]-G.score[1-t])+G.grow,GW,16);g.w+=(w-g.w)*min(1,dt*1.5);const x=is('walk')?sin((EV.walk.t-G.ev.t)*1.1+t*2)*7:0;g.x+=(clamp(x,-HW+g.w/2+.4,HW-g.w/2-.4)-g.x)*min(1,dt*2.5)});B.r+=((is('big')?.75:BR)-B.r)*min(1,dt*4);
 B.imm-=dt;B.safe-=dt;B.t+=dt;G.penT-=dt;if((G.jobT-=dt)<=0){G.jobT=.12;jobs()}
 if(pl&&!L)for(const t of[0,1])if(hum(t)){G.sw[t]-=dt;const c=JOB[t].p1,o=cx(t).ctrl;if(c&&o&&c!=o&&G.sw[t]<=0&&o.rc<=0&&!(o.slide>0)){const a=hypot(o.x-B.x,o.z-B.z),b=hypot(c.x-B.x,c.z-B.z);if(a>7&&b<a*.6||o.off){setC(c);G.sw[t]=1}}}
 if(L)lockStep(dt);const drain=62/G.len;for(const p of P){if(p.off)continue;for(const k of['no','rc','run','vol','jump','dcd','tkc'])if(p[k]>0)p[k]-=dt;if(p.dodge>0)p.dodge-=dt;stepAct(p,dt);const v=hypot(p.vx,p.vz);p.dst+=v*dt;if(pl)p.fit=max(8,p.fit-dt*drain*(.3+1.5*(v/7.5)**2)*(1.5-p.m.sta/150)*(p.t?1:1-.07*UP('vh'))*(1+(TC[p.t].pr-1)*.18));if(!isH(p))p.st=min(1,p.st+dt*.03);p.vsf=.84+.16*clamp(p.fit/55,0,1);
  if(L&&L.p==p)continue;
  if(p.an=='fall'||p.an=='hurt'){p.vx*=exp(-4*dt);p.vz*=exp(-4*dt)}
  else if(p.slide>0){p.slide-=dt;const f=exp(-1.7*dt);p.vx*=f;p.vz*=f;if(rnd()<.35)turf(p.x,p.z,1,1.6);if(p.slide<=0)p.stun=.35;if(pl)slideHit(p)}
  else if(p.stun>0){p.stun-=dt;const f=exp(-6*dt);p.vx*=f;p.vz*=f}
  else if(p.dodge>0){}
  else if(G.phase=='goal'&&!auto||G.phase=='goal')celebrate(p,dt);
  else if(G.phase=='dead')deadMove(p,dt);
  else if(G.so&&!p.gk)move(p,0,0,0,dt);
  else if(p.gk)keeper(p,dt);
  else if(isH(p))withC(p.t,()=>human(p,dt));
  else if(B.own==p)aiOwn(p,dt);
  else aiOff(p,dt);
  if(is('tilt'))p.x+=G.ev.s*1.1*dt;p.x=clamp(p.x+p.vx*p.vsf*dt,-HW-2.6,HW+2.6);p.z=clamp(p.z+p.vz*p.vsf*dt,-HL-1.6,HL+1.6);p.ph+=v*dt*6.283/(1.05+.36*v);if(!real()&&ice()&&v>1)p.ph+=dt*6;if(v>6.5&&rnd()<dt*1.1&&G.phase=='play'){mark(p.x,p.z,rnd()*3,.28,.4);if(v>7)turf(p.x,p.z,1,1.3)}}
 if(gkHas()){const k=B.own;for(const p of P)if(p.t!=k.t&&!p.off){const x=p.x-k.x,z=p.z-k.z,d=hypot(x,z)||1;if(d<4){const m=min(4-d,5*dt),s=dirOf(k.t);p.x+=x/d*m;p.z+=(z/d*.4+s*.6)*m}}}
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],x=b.x-a.x;if(x>.66||x<-.66||a.off||b.off)continue;const z=b.z-a.z,d=hypot(x,z);if(d<.66&&d>.001){const k=(.66-d)/2/d;a.x-=x*k;a.z-=z*k;b.x+=x*k;b.z+=z*k}}
 if(ghost&&pl)ghostStep(dt);refs(dt);if(!G.lock)ball(dt)}
function human(p,dt){let x=pad.x,z=pad.z,m=hypot(x,z);const own=B.own==p,ow=B.own;p.jk=0;if(p.act){move(p,x*.3,z*.3,3.5,dt);return}
 if(!ow&&(p.rc>0||m<.12&&hypot(B.x-p.x,B.z-p.z)<4)){const[bx,bz]=meet(p),l=hypot(bx-p.x,bz-p.z)||1,w=m>.2?.62:1,k=min(1,l/.8);x=lerp(x,(bx-p.x)/l*k,w);z=lerp(z,(bz-p.z)/l*k,w);m=hypot(x,z)}
 p.spr=m>.88&&p.st>.06;p.st=clamp(p.st+(p.spr?-.08/(1+.2*UP('vh'))*(p.fit<40?1.5:1):.05)*dt,0,1);const df=ow&&ow.t!=p.t&&!gkHas(),d=df?hypot(ow.x-p.x,ow.z-p.z):99;if(d<3.6&&!p.spr)p.jk=1;move(p,x,z,(p.spr?8.4:own?6.3:6.9)*(own?.96:1),dt,p.jk?atan2(B.x-p.x,B.z-p.z):null)}

/* ---------- piłka a zawodnicy ---------- */
function ball(dt){const o=B.own;
 if(o&&G.phase!='goal'){const h=o.gk&&o.hold>0,v=hypot(o.vx,o.vz),tch=.32+.68*abs(sin(o.ph*.5)),f=h?.34:.36+B.r+(o.act?0:max(0,v-2)*.085*tch),tx=o.x+sin(o.rot)*f,tz=o.z+cos(o.rot)*f,k=1-exp(-(h?26:ice()?7:15)*dt),px=B.x,pz=B.z;B.x+=(tx-B.x)*k;B.z+=(tz-B.z)*k;B.y+=((h?1.2:B.r)-B.y)*min(1,dt*14);B.vx=(B.x-px)/dt;B.vz=(B.z-pz)/dt;B.vy=0;B.last=o;
  if(o.lsg!==(sin(o.ph*.5)>0)&&v>2&&!h){o.lsg=sin(o.ph*.5)>0;sfx.touch(v)}
  if(B.imm<=0&&!h&&G.phase=='play')for(const p of P)if(p.t!=o.t&&!p.off&&p.stun<=0&&p.no<=0&&!p.an&&!(p.slide>0)){const d=hypot(p.x-B.x,p.z-B.z);if(d<.78&&rnd()<dt*(p.gk?16:(p.t&&!auto?G.D.st:1)*(isH(p)?3:1.5))*(o.spr?1.35:1)*(p.m.def/72)*(1.45-o.m.pas/170)*tired(o)){steal(p,o);if(p.gk)p.hold=gkHold(p);break}}}
 else{ballFree(dt);if(is('tilt')&&B.y<=B.r+.05)B.vx+=G.ev.s*5*dt;if(abs(B.x)>HW+3.2){B.x=sign(B.x)*(HW+3.2);B.vx*=-.35}if(abs(B.z)>HL+4){B.z=sign(B.z)*(HL+4);B.vz*=-.3}if(G.phase=='play')touches()}
 if(G.phase=='play')lines()}
function touches(){const sp=hypot(B.vx,B.vz);for(const p of P){if(p.off||p.no>0||p.stun>0&&!p.gk||B.safe>0&&p.t!=B.safeT||p.an=='fall'||p.an=='hurt')continue;const dx=B.x-p.x,dz=B.z-p.z,d=hypot(dx,dz);
  if(p.gk&&abs(p.x)<BXW&&B.z*-dirOf(p.t)>HL-BXD-.5){if(gkTouch(p,dx,dz,d,sp))return;continue}if(p.gk&&d>.7)continue;
  if(d<.85&&B.y>1.35&&B.y<2.62&&!(p.jump>0)&&!p.an&&B.vy<5&&B.t>.2){header(p);return}
  if(p.slide>0?d<1.05:d<.52+B.r&&B.y<1.35){if(B.shot&&B.last&&B.last.t==p.t&&B.t<.35)continue;if(G.offs&&B.last&&p.t==B.last.t&&G.offs.includes(p)){offside(p);return}
   if(B.conc){p.stun=1.1;p.no=1.2;p.vz=B.vz*.4;anim(p,'fall');p.ad=1.7;continue}
   if(sp>15&&B.shot||sp>21){/* blok */const a=atan2(B.vx,B.vz)+PI+(rnd()-.5)*2.2,v=sp*(.18+rnd()*.3);B.vx=sin(a)*v;B.vz=cos(a)*v;B.vy=1+rnd()*4;B.w=[0,0,0];B.shot=false;B.last=p;B.t=0;B.pas=null;p.no=.3;p.rt+=.15;sfx.kick(.4);crowdDo('ooh');return}
   if(p.slide>0){const v=7+rnd()*4;B.vx=sin(p.rot)*v;B.vz=cos(p.rot)*v;B.last=p;B.t=0;p.no=.5;passEnd(p);return}
   /* przyjęcie: trudna piłka odskakuje */const hard=clamp((sp-9)*.045+(B.y>.7?.2:0)-(p.m.pas*(p.fk||1)-60)*.008,0,.5)*tired(p);passEnd(p);G.offs=null;B.last=p;B.shot=false;p.rc=0;B.t=0;
   if(p.vol>0&&isH(p)){p.vol=0;B.own=p;B.w=[0,0,0];const a=withC(p.t,aimP),e=shotErr(p,1.35);shoot(p,a.tx+(rnd()-.5)*2*e,.35+rnd()*1.7,0,.75,{vol:1});return}
   if(rnd()<hard){const a=atan2(B.vx,B.vz)+(rnd()-.5)*1.4;B.vx=sin(a)*sp*.35;B.vz=cos(a)*sp*.35;B.vy=1.2;B.w=[0,0,0];p.no=.22;p.rc=.8;return}
   B.own=p;B.w=[0,0,0];B.imm=.28;anim(p,'touch');sfx.kick(.12);setC(p);p.nt=.3+rnd()*.25;return}}}
/* czy podanie dotarło */
function passEnd(p){const q=B.pas;if(!q)return;B.pas=null;if(q.t==p.t&&q.p!=p){G.st.pc[p.t]++;q.p.rt+=.02;p.asB=q.p;p.asT=G.clock}else if(q.t!=p.t){G.st.tk[p.t]++;p.rt+=.07;q.p.rt-=.04}}
function gkTouch(p,dx,dz,d,sp){const div=p.an=='dive',s=-dirOf(p.t);let ok;if(div){const k=clamp(p.at/.24,0,1),l=dx*p.dive;ok=abs(dz)<.75&&l>-.55&&l<.5+k*1.0&&abs(B.y-lerp(1,p.dh,k))<.72+.2*k}else ok=abs(dz)<.6+B.r&&abs(dx)<(p.an=='smother'?.95:.62)&&B.y<(p.an=='catch'||p.an=='punch'?2.75:2.25);if(!ok||B.last&&B.last.t==p.t&&!B.shot&&sp>6&&B.t<.6)return false;
 if(B.conc){p.stun=1.2;p.no=1.3;anim(p,'fall');p.ad=1.7;return true}const sv=B.shot,sk=p.m.gkp*(p.fk<.7?.7:1);
 const hold=p.an!='punch'&&rnd()<clamp(1.25-sp*.041-(div?.26:0)+(sk-74)*.012-ENV.wet*.1,.04,.97);if(sv){if(B.last&&B.last.t!=p.t){G.st.sv[p.t]++;G.st.on[1-p.t]++;p.rt+=.35;G.big=sp>14?1:G.big;crowdDo('save');talk('save',p)}if(!G.so)tell('Obrona','',.7)}passEnd(p);if(G.so){G.so.done=1}
 if(hold){B.own=p;p.hold=gkHold(p);B.shot=false;B.last=p;B.w=[0,0,0];sfx.kick(.25);G.offs=null;if(p.an=='dive')p.hold=max(p.hold,1.9);if(sv&&G.big&&!G.so)clip('Obrona',p.t?-1:1);return true}
 /* odbicie w bok lub za linię */const g=goals[p.t],sd=sign(B.x-g.x)||1,wide=abs(B.x-g.x)>1.5&&rnd()<.72;B.vx=sd*(wide?8+rnd()*5:4+rnd()*6);B.vz=wide?s*(2.5+rnd()*4):-s*(5+rnd()*6);B.vy=p.an=='punch'?6:1.5+rnd()*4.5;B.w=[0,0,0];if(p.an=='punch'){B.vz=-s*(9+rnd()*4)}if(wide)B.x=g.x+sd*max(abs(B.x-g.x),g.w/2-.9);B.shot=false;B.last=p;B.t=0;p.no=.5;sfx.kick(.45);if(sv&&!G.so)clip('Obrona',p.t?-1:1);return true}
function header(p){if(G.offs&&B.last&&p.t==B.last.t&&G.offs.includes(p)){offside(p);return}/* pojedynek w powietrzu: wzrost, siła i losowość */const[o,od]=near(1-p.t,p.x,p.z);if(o&&od<1.15&&!o.an&&!(o.no>0)&&rnd()<.5+(o.m.h-p.m.h)*6)p=o;p.jump=.5;p.no=.45;anim(p,'head',.16);p.jh=clamp((B.y-1.5)*.9,.1,1);const s=dirOf(p.t),d=hypot(p.x,s*HL-p.z),man_=isH(p),pad=cx(p.t).pad;passEnd(p);G.offs=null;B.last=p;B.t=0;sfx.kick(.22);
 if(d<13.5&&p.z*s>0&&abs(p.x)<11&&(man_?p.vol>0||rnd()<.45:rnd()<.85)){const g=goals[1-p.t],e=.9+d*.09;shoot(p,g.x+(man_&&abs(pad.x)>.3?sign(pad.x)*g.w*.33:(rnd()-.5)*g.w*.8)+(rnd()-.5)*e*2,max(.2,.3+rnd()*1.7+(rnd()-.4)*e),0,.35+rnd()*.35,{head:1});p.vol=0;return}
 const df=p.z*s<-HL+20,q=near(p.t,p.x+s*0,p.z+s*4,p)[0],x=df?sign(p.x||1)*.7:q?q.x-p.x:0,z=df?s:q?q.z-p.z:s,l=hypot(x,z)||1,v=df?12:8.5;[B.vx,B.vy,B.vz]=[x/l*v,df?5.5:1.5,z/l*v];B.w=[0,0,0];B.shot=false;if(q&&!df){q.rc=1.6;setC(q)}}

/* ---------- przepisy ---------- */
const inBox=(x,z,def)=>abs(x)<BXW&&z*-dirOf(def)>HL-BXD;
function lines(){if(G.phase!='play')return;const s=sign(B.z),g=goals[s<0?1:0];if(abs(B.z)>HL+B.r){if(abs(B.x-g.x)<g.w/2&&B.y<GH)return goal(s<0?0:1);if(G.so){G.so.done=G.so.done||1;return}const l=B.last?B.last.t:0,def=s<0?1:0;if(B.t<1.5&&l!=def&&abs(B.x-g.x)<g.w/2+1.6&&G.st.sh[l]){crowdDo('ooh');talk('miss',B.last)}if(l==def){G.st.co[1-def]++;dead('corner',1-def,sign(B.x||1)*HW,s*HL,'Rzut rożny')}else dead('gk',def,0,s*(HL-4.2),'Od bramki')}
 else if(abs(B.x)>HW+B.r&&!G.so&&!(B.t<.9&&sign(B.vx)!=sign(B.x)))dead('throw',1-(B.last?B.last.t:0),sign(B.x)*HW,clamp(B.z,-HL+1,HL-1),'Aut')}
function dead(k,t,x,z,txt,sub='',w=1.2){if(G.phase!='play')return;G.phase='dead';G.pt=w;G.nx={k,t,x,z};G.lock=G.adv=null;if(B.own){B.vx=B.own.vx;B.vz=B.own.vz}B.own=null;B.shot=false;B.pas=null;aimOff();for(const p of P)p.act=null;if(ghost){world.remove(ghost.f.o);ghost=null}
 if(k!='throw'||sub)tell(txt,sub,w+.2);if(k!='throw')sfx.whistle(k=='gk'||k=='corner'?0:1);else RF.slice(1).forEach(r=>{if(sign(r.x)==sign(x)){anim(r,'flag')}});
 /* powtórka groźnej sytuacji */if(G.big&&!auto&&!G.so&&(k=='gk'||k=='corner')&&hist.length>70&&rnd()<.6&&S.rep!==0){G.repl={h:hist.slice(-80),gs:sign(z),back:()=>{G.phase='dead';G.pt=.15}};setTimeoutG(.75,()=>{if(G.phase=='dead'&&G.repl)startReplay(G.repl.h,G.repl.gs,G.repl.back,1)})}G.big=0;if(!G.repl)hist=[];doSubs();cpuSubs()}
function offside(p){G.st.of[p.t]++;const l=RF[p.z<0?1:2];anim(l,'flag');dead('fk',1-p.t,p.x,p.z,'Spalony',p.m.nm);talk('off',p)}
/* wślizg trafiający w nogi */
function slideHit(p){if(p.hit||G.lock)return;for(const o of P)if(o.t!=p.t&&!o.off&&hypot(o.x-p.x,o.z-p.z)<.85&&o.an!='fall'){const sp=hypot(p.vx,p.vz)||1,beh=(p.vx*sin(o.rot)+p.vz*cos(o.rot))/sp>.55,got=B.last==p||B.own==p;p.hit=1;const has=B.own==o;if(o.gk&&inBox(o.x,o.z,o.t))return foul(p,o,0);if(rnd()<(got?(beh?.4:.05):beh?.88:has?.45:.35))foul(p,o,beh,1);else{o.stun=max(o.stun,.45);if(has&&!got){B.own=null;B.vx=p.vx*.7;B.vz=p.vz*.7;B.last=p;B.t=0;o.no=.4}}return}
 if(B.own&&B.own.t!=p.t&&!(B.own.hold>0)&&B.imm<=0&&hypot(B.x-p.x,B.z-p.z)<1){const o=B.own;B.own=null;B.last=p;B.t=0;const v=8;B.vx=sin(p.rot)*v;B.vz=cos(p.rot)*v;o.no=.5;o.act=null;G.st.tk[p.t]++;p.rt+=.12;p.no=.55;sfx.tackle()}}
/* faul: upadek, korzyść, kartka, uraz */
function foul(p,o,beh,sl){if(G.phase!='play'||G.lock)return;const t=o.t,x=clamp(o.x,-HW+1,HW-1),z=clamp(o.z,-HL+1,HL-1),pen=inBox(x,z,p.t);if(B.own==o){B.own=null;B.vx=o.vx*.8;B.vz=o.vz*.8;B.last=o;B.t=0}anim(o,'fall');o.ad=1.7;o.act=null;o.stun=1.7;o.no=1.2;turf(o.x,o.z,8,3);sfx.tackle();G.st.fl[p.t]++;p.rt-=.12;crowdDo(t?'boo2':'boo');
 const lastMan=dirOf(t)*z>HL-26&&!P.some(q=>q.t==p.t&&!q.gk&&!q.off&&q!=p&&q.z*dirOf(t)>z*dirOf(t)-1),red=beh&&sl&&rnd()<.05||lastMan&&!pen&&rnd()<.4,yel=!red&&rnd()<(beh?.5:.13)+(sl?.1:0)+(lastMan?.4:0);const inj=rnd()<(sl?.055:.02)*(beh?1.6:1)*(S.inj?1:0);
 const book=()=>{let c='';if(red||yel){if(yel){p.yc++;G.st.yc[p.t]++}const r=red||p.yc>1;G.cards.push([minute(),p.t,p.m.nm,r?1:0]);ev(p.t,r?'rc':'yc',p.m.nm);const f=RFf[0];f.card.visible=true;f.card.material.color.set(r?'#e0141e':'#ffd400');anim(RF[0],'card');RF[0].cT=2;c=(r?(p.yc>1?'Druga żółta: ':'Czerwona kartka: '):'Żółta kartka: ')+p.m.nm;RF[0].red=r;if(r){G.st.rc[p.t]++;p.rt-=1.5;G.sentOff=p;talk('red',p);crowdDo(p.t?'cheer':'boo')}else talk('yel',p)}return c};
 const send=()=>{if(G.sentOff){const q=G.sentOff;G.sentOff=null;q.off=true;q.x=300;if(isH(q))setC(near(q.t,B.x,B.z)[0])}};
 if(inj){o.inj=1;o.limp=1;o.injM=1+floor(rnd()*3)}
 /* korzyść: gra toczy się dalej, jeśli piłka zostaje przy poszkodowanych */const[m,md]=near(t,B.x,B.z,o),opd=near(1-t,B.x,B.z)[1];if(!pen&&!inj&&!red&&m&&md<opd-.8&&md<6){G.adv={t,p,o,x,z,T:1.7,book};m.rc=1.5;anim(RF[0],'adv');tell('Korzyść','',.8);return}
 anim(RF[0],'point');RF[0].tgx=[x,z];const c=book();if(inj)talk('inj',o);dead(pen?'pen':'fk',t,pen?0:x,pen?dirOf(t)*(HL-PSP):z,pen?'Rzut karny':'Faul',c||p.m.nm,c||inj?2.4:1.6);if(pen)talk('pen',o);send();if(inj&&G.phase=='dead'){anim(o,'hurt');o.ad=2.2;ev(o.t,'inj',o.m.nm);if(hum(o.t))setTimeoutG(.1,()=>noteTo(o.t,`${o.m.nm} ma uraz. Zmień go w pauzie, w zakładce Skład.`,5))}}
function advStep(dt){const a=G.adv;if(!a)return;a.T-=dt;if(B.own&&B.own.t!=a.t||a.T<=0){G.adv=null;if(B.own&&B.own.t!=a.t&&a.T>0){const c=a.book();G.phase='play';anim(RF[0],'point');dead('fk',a.t,a.x,a.z,'Faul',c||a.p.m.nm,1.7)}else G.late=a.book}}

/* ---------- zmiany ---------- */
function swapIn(t,slot,id,quiet){const p=P[t*N+slot],b=G.bench[t],j=b.indexOf(id);if(j<0||p.off||G.subs[t]<=0)return;const out=p.id,nm=p.m.nm;b.splice(j,1);G.used[t].push(out);G.subs[t]--;const q=newP(t,slot,id,p.tm,t||G.net?100:fitOf(S.team,id));Object.assign(q,{sl:p.sl,x:p.x,z:p.z,rot:p.rot,role:p.role,grp:p.grp,hx:p.hx,ha:p.ha});q.fk=fitPos(q.role,q.m);q.sub=minute();G.out=(G.out||[]);G.out.push(p);trash(F[t*N+slot]);P[t*N+slot]=q;F[t*N+slot]=mkFig(q);if(ctrl==p)ctrl=q;if(R2.ctrl==p)R2.ctrl=q;if(B.own==p)B.own=q;if(B.last==p)B.last=q;hist=[];if(quiet)return;ev(t,'sub',`${q.m.nm} za: ${nm}`);note(`${q.tm.a}: ${q.m.nm} za ${nm}`,3.2);talk('sub',q)}
function doSubs(){const q=G.subq;G.subq=[];for(const s of q)swapIn(...s)}
/* komputer zmienia kontuzjowanych i zmęczonych */
function cpuSubs(){for(const t of auto?[0,1]:G.net&&!NET.away?[]:[1]){if(G.subs[t]<=0)continue;const m=minute();const c=P.filter(p=>p.t==t&&!p.off&&(p.inj||!p.gk&&p.fit<48&&m>55||p.yc&&m>70&&p.grp==1&&rnd()<.2)).sort((a,b)=>b.inj-a.inj||a.fit-b.fit)[0];if(!c||!c.inj&&rnd()<.5)continue;let b=-1,v=-1;for(const id of G.bench[t]){const o=slotOvr(c.tm.k,id,c.role);if(o>v){v=o;b=id}}if(b>=0&&v>45)swapIn(t,c.i,b)}
 /* trener rywala reaguje na wynik */if(!auto&&!G.net){const d=G.score[1]-G.score[0],m=minute(),w=d<0?(m>70?4:m>50?3:2):d>0&&m>75?1:2;if(TC[1].m!=w){TC[1].m=w;if(w>3)TC[1].pr=2;if(w!=2)note(`${G.op.n}: ${MENT[w].toLowerCase()}`,2.6)}}}
/* zdarzenia w trakcie: zmiana pogody, fala na trybunach, uraz ze zmęczenia */
function dynamic(dt){if(G.adv)advStep(dt);ENV.h=lerp(ENV.h0,ENV.h1,G.clock/G.len);if((G.wxT-=dt)<0){G.wxT=1e9;const n={sun:'cloud',cloud:rnd()<.6?'rain':'sun',rain:'cloud',snow:'cloud',fog:'cloud'}[ENV.wx];ENV.wx=n;note({cloud:'Nadciągają chmury',rain:'Zaczyna padać, murawa robi się śliska',sun:'Rozpogadza się'}[n],3);if(n=='rain')talk('rain')}
 if(rnd()<dt*.012&&crowdU.wave.value<-70){crowdU.wave.value=-60}if(S.inj&&rnd()<dt*.004){const c=P.filter(p=>!p.off&&!p.gk&&!p.inj&&p.fit<30&&hypot(p.vx,p.vz)>7);if(c[0]&&!auto){const o=c[0];o.inj=o.limp=1;o.injM=1+floor(rnd()*2);ev(o.t,'inj',o.m.nm);note(`${o.m.nm} złapał się za udo. Kuleje.`,4)}}
 /* napięcie trybun zależy od miejsca piłki */const a=-B.z/HL,e=.07+max(0,a-.35)*.42,f=.07+max(0,-a-.35)*.42;FAN.th=lerp(FAN.th,e,dt*2);FAN.ta=lerp(FAN.ta,f,dt*2)}

/* ---------- stałe fragmenty ---------- */
function deadMove(p,dt){const L=G.nx;if(p.gk){move(p,0,0,0,dt);return}if(!p.tg||rnd()<dt*2){const a=anchor(p);p.tg=[a[0],a[1]*dirOf(p.t)]}goTo(p,p.tg[0],p.tg[1],4.2,dt,hypot(p.tg[0]-p.x,p.tg[1]-p.z)<3?atan2(L.x-p.x,L.z-p.z):null)}
function setup(){const{k,t,x,z}=G.nx,s=dirOf(t),D=1-t;G.repl=null;if(G.late){const c=G.late();G.late=null;if(G.sentOff){G.sentOff.off=true;G.sentOff.x=300;if(isH(G.sentOff))setC(near(G.sentOff.t,x,z)[0]);G.sentOff=null}if(c)note(c,2.5)}hist=[];for(const p of P)if(!p.off)reset(p);G.adv=null;
 if(k=='gk'){const g=gkOf(t);g.x=0;g.z=z;g.rot=t?0:PI;B.own=g;g.hold=gkHold(g);Object.assign(B,{x:0,y:1,z,vx:0,vy:0,vz:0,w:[0,0,0],last:g});for(const p of P)if(!p.off&&!p.gk){const q=dirOf(p.t);p.x=lerp(p.x,p.hx,.7);p.z=lerp(p.z,q*(p.ha*.7)-z*.12,.7)}G.phase='play';G.pos=t;snapCam=true;return}
 const f=mates(t),nr=()=>[...f].sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[0],dg=hypot(x,s*HL-z),best=(...ks)=>[...f].sort((a,b)=>ks.reduce((q,k)=>q+b.m[k]-a.m[k],0))[0];let p=k=='throw'?nr():k=='corner'?best('pas'):k=='pen'?best('sho'):dg<28?best('sho','pas'):nr();if(k=='pen'&&G.so)p=[...f].sort((a,b)=>b.m.sho-a.m.sho)[G.so.n[t]%f.length];
 const slot=(q,a,b)=>{q.x=clamp(a,-HW+.5,HW-.5);q.z=b;q.rot=atan2(x-a,z-b)};
 if(k=='throw'||k=='fk'&&dg>=28)for(const q of P)if(q!=p&&!q.gk&&!q.off&&q.tg){G.pos=t;JOB[q.t].us=q.t==t;JOB[q.t].ball=z*dirOf(q.t);}
 if(k=='corner'){const at=f.filter(q=>q!=p&&(q.role=='ŚO'||q.grp==3||q.role=='OP'||q.m.h>1.01)).slice(0,6),df=P.filter(q=>q.t==D&&!q.gk&&!q.off).sort((a,b)=>a.grp-b.grp);at.forEach((q,i)=>slot(q,(i-(at.length-1)/2)*2.3+(rnd()-.5)*1.6,s*(HL-4.5-rnd()*6)));df.forEach((q,i)=>{const m=at[i];if(m)slot(q,m.x*.86+(rnd()-.5)*.6,m.z+s*(.9+rnd()*.5));else if(i==at.length)slot(q,sign(x)*3.4,s*(HL-.7));else slot(q,(i-7.5)*6,s*(HL-20-rnd()*7))});f.filter(q=>q!=p&&!at.includes(q)).forEach((q,i)=>slot(q,(i-1)*8,s*(HL-(i?34:17))))}
 if(k=='pen')P.forEach((q,i)=>{if(q!=p&&!q.gk&&!q.off)slot(q,G.so?(q.t?-1:1)*(3+(i%N)*1.05):((i*7)%22-11)*1.2,G.so?0:s*(HL-BXD-1.4-(i%3)*1.3-(q.grp==1&&q.t==t?14:0)))});
 if(k=='fk'&&dg<29){const w=P.filter(q=>q.t==D&&!q.gk&&!q.off).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z)).slice(0,dg<24?4:2),l=dg||1,ux=-x/l,uz=(s*HL-z)/l;w.forEach((q,i)=>slot(q,x+ux*6.6+uz*(i-(w.length-1)/2)*.62,z+uz*6.6-ux*(i-(w.length-1)/2)*.62));f.filter(q=>q!=p&&q.grp>1).slice(0,4).forEach((q,i)=>slot(q,(i-1.5)*4.5,s*min(HL-9,max(z*s+7,HL-13))));}
 const G0=gkOf(D);if(k!='throw'){G0.x=0;G0.z=s*(HL-.3)}const a=k=='throw'?atan2(-sign(x),s*.4):atan2(-x*(k=='corner'?1:1),s*HL-z-(k=='corner'?s*6:0));p.rot=a;Object.assign(B,{x,y:k=='throw'?2.05:B.r,z,vx:0,vy:0,vz:0,w:[0,0,0],shot:false,own:p,last:p,pas:null,pen:k=='pen'?1:0});G.lock={k,t,p,x,z,T:0};G.pos=t;lockStep(0);for(const q of[0,1])setC(t==q?p:near(q,x,z)[0]);G.phase='play';G.jobT=0;if(k!='throw'&&!(k=='fk'&&dg>29))snapCam=true;if(k=='pen')crowdDo('hush')}
function lockStep(dt){const L=G.lock,p=L.p,s=dirOf(L.t),me=hum(L.t),{pad,aim}=me?cx(L.t):{pad:{x:0,z:0},aim:{}};L.T+=dt;p.vx=p.vz=0;if(me&&hypot(pad.x,pad.z)>.25&&L.k!='pen'&&!aim.on)p.rot+=wrap(atan2(pad.x,pad.z)-p.rot)*min(1,dt*8);
 if(L.k=='throw'){p.x=L.x+sign(L.x)*.3;p.z=L.z;B.x=p.x-sin(p.rot)*.12;B.z=p.z;B.y=2.12;if(p.an!='throwin')anim(p,'throwin',-1);p.at=-1}else if(!p.act){const bk=L.k=='pen'?2.2:L.k=='fk'?1.5:1.2;const ap=aim.on&&isH(p)?.55:1;p.x=L.x-sin(p.rot)*bk*ap;p.z=L.z-cos(p.rot)*bk*ap;B.x=L.x;B.z=L.z;B.y=B.r}else{/* rozbieg */const k=1-exp(-18*dt);p.x+=(L.x-sin(p.rot)*.45-p.x)*k;p.z+=(L.z-cos(p.rot)*.45-p.z)*k;B.x=L.x;B.z=L.z}
 const R0=L.k=='throw'?2.2:6;for(const q of P)if(q.t!=L.t&&!q.gk&&!q.off){const x=q.x-L.x,z=q.z-L.z,d=hypot(x,z)||1;if(d<R0){q.x=L.x+x/d*R0;q.z=L.z+z/d*R0}}if(L.k=='pen'&&!G.so)for(const q of P)if(q!=p&&!q.gk&&!q.off&&q.z*s>HL-BXD-1)q.z=s*(HL-BXD-1);
 if(L.T>(me?10:1.2+(L.k=='pen'?.9:0))&&!aim.on&&!p.act){const g=goals[1-L.t],e=G.D.err;if(L.k=='pen')penShot(p,g.x+(rnd()<.5?-1:1)*(1.7+rnd()*(1.4+e*.3)),.25+rnd()*(1.5+e*.35),0,.55+rnd()*.3);else if(L.k=='corner')rnd()<.86?lob(p,0,s):kickPass(p,near(L.t,p.x,p.z,p)[0],0,0);else if(L.k=='fk'&&hypot(L.x,s*HL-L.z)<27)shoot(p,g.x+(rnd()<.5?-1:1)*(1.9+rnd()*1.4),1.1+rnd()*(.9+e*.6),(rnd()<.5?-1:1)*(.5+rnd()*.5),.55+rnd()*.25);else{const c=mates(L.t,p).map(q=>[q,evalPass(p,q,0)-(L.k=='throw'?hypot(q.x-p.x,q.z-p.z)*.02:0)]).sort((a,b)=>b[1]-a[1])[0];kickPass(p,c&&c[1]>-5?c[0]:near(L.t,p.x,p.z,p)[0],0,s)}}}
function penShot(p,tx,h,b,pw){G.penT=1.4;shoot(p,tx,h,b,pw)}
/* seria karnych */
function shootout(){G.so={n:[0,0],s:[0,0],t:0,done:0,w:0,r:[[],[]]};tell('Rzuty karne','Przytrzymaj Strzał, gałka wybiera róg',2.2);talk('so');nextPen()}
function nextPen(){const t=G.so.t;G.so.done=G.so.w=0;G.inNet=0;G.nx={k:'pen',t,x:0,z:dirOf(t)*(HL-PSP)};G.phase='dead';G.pt=1.5;B.own=null;B.vx=B.vz=B.vy=0;hk=''}
function soStep(dt){const q=G.so;if(G.phase!='play'||G.lock)return;q.w+=dt;if(!q.done&&q.w<2.4)return;const ok=q.done==2,t=q.t;q.n[t]++;q.r[t].push(ok);if(ok)q.s[t]++;tell(ok?'Gol':'Pudło',`Karne ${q.s[0]}:${q.s[1]}`,1.4);crowdDo(ok==(t==0)?'cheer':'ooh');const L=[5-q.n[0],5-q.n[1]],a=q.s,over=q.n[0]<=5&&q.n[1]<=5?a[0]>a[1]+max(0,L[1])||a[1]>a[0]+max(0,L[0]):q.n[0]==q.n[1]&&a[0]!=a[1];q.t=1-t;if(over){G.phase='sofin';G.pt=1.9}else nextPen()}

/* ---------- gol i celebracja ---------- */
function goal(t){G.gs=t?1:-1;G.inNet=1;if(G.so){G.so.done=2;return}G.lock=G.adv=null;const l=B.last,own=l&&l.t!=t,as=!own&&l&&l.asB&&G.clock-l.asT<9&&l.asB.t==t?l.asB:null,m=minute();if(l){if(own)l.rt-=.8;else{l.gl++;l.rt+=1.1;if(as)as.rt+=.6}}G.go.push([t,l?l.m.nm:'',m,own,as?as.m.nm:'']);ev(t,'go',(l?l.m.nm:'')+(own?' (sam.)':''));G.phase='goal';G.lastG=t;G.score[t]++;G.undo={l:own?null:l,as,o:own?l:null};if(!own)G.st.on[t]++;G.scorerP=l;if(B.own){B.vz=G.gs*7;B.own=null}aimOff();
 const c=l&&!own?l:near(t,B.x,B.z)[0];G.cel={p:c,ty:pickOf(['c_run','c_knee','c_jump','c_point','c_fist','c_arms']),T:0,cx:(sign(c.x)||1)*(HW-3.5),cz:G.gs*(HL-5)};for(const p of P){p.act=null;p.tg=null}
 const can=hum(1-t)&&canRew(1-t);G.pt=G.pt0=t==1?(can?5:4):5.2;goalFx(t,c.x);
 const g=G.go[G.go.length-1],sb=`${g[1]}${own?', samobój':''} ${m}'${as?', podanie: '+as.m.nm:''}`;G.gm=sb;goalSay(t,sb);if(can)noteTo(1-t,'Cofka odkręci tego gola',4);talk(own?'own':t?'goala':'goal',l,as);clip('Gol: '+g[1],G.gs,1)}
const goalSay=(t,s)=>{say('GOL',s,3.2);goalMsg(t)};
/* oprawa gola: ta sama u obu graczy w meczu 1 na 1 */
function goalFx(t,x){const k=G[t?'op':'me'];shake=.45;board('GOL',G.score.join(':'),G.me.k,G.op.k);flash();try{navigator.vibrate&&navigator.vibrate(t?60:[40,40,140])}catch(e){}boom(x*.5,G.gs*(HL+3),[k.c,k.d,'#fff'],t?70:200);if(!t)for(let i=0;i<6;i++)smoke(-15+i*6,5,-(HL+11),i%2?k.c:k.d,3);paintAds(k,k,'GOL  '+k.a);setTimeout(()=>G.mode=='match'&&paintAds(G.me,G.op),6500);
 if(t){FAN.ta=1;FAN.th=.03;crowdL('gola')}else{FAN.th=1;FAN.ta=.03;crowdL('goal');crowdU.flash.value=1}}
function celebrate(p,dt){const c=G.cel;if(p==c.p)c.T+=dt;const same=p.t==c.p.t;if(p.gk&&!same){move(p,0,0,0,dt);if(!p.an)anim(p,'down');return}if(!same){move(p,0,0,0,dt,p.rot);if(!p.an)anim(p,p.i%3==1?'sad':'down');p.ad=99;return}
 if(p==c.p){const d=hypot(c.cx-p.x,c.cz-p.z);if(c.T<2.1&&d>1.5){goTo(p,c.cx,c.cz,7.4,dt);if(p.an!='c_run')anim(p,'c_run')}else{move(p,0,0,0,dt,(camS>0&&S.cam!=1)?PI/2:-PI/2);if(!c.fin){c.fin=1;anim(p,c.ty=='c_run'?'c_arms':c.ty);if(c.ty=='c_knee'){mark(p.x,p.z,p.rot,.5,1.8);turf(p.x,p.z,12,3)}}}return}
 if(p.gk){move(p,0,0,0,dt);if(!p.an)anim(p,'c_fist');return}const a=p.i*.75,r=1.5+(p.i%3)*.55,d=goTo(p,c.p.x+cos(a)*r,c.p.z+sin(a)*r,7,dt,hypot(c.p.x-p.x,c.p.z-p.z)<4?atan2(c.p.x-p.x,c.p.z-p.z):null);if(d<1.2){if(!p.an||p.an=='c_run')anim(p,['c_arms','clap','c_jump','c_fist'][p.i%4])}else if(p.an)p.an=''}

/* ---------- sędziowie ---------- */
function refs(dt){RF.forEach((r,i)=>{r.at+=dt;if(r.an&&r.at>(DUR[r.an]||1))r.an='';if(i==0){if(r.cT>0&&(r.cT-=dt)<=0)RFf[0].card.visible=false;let x=B.x*.55-7*(camS>0?1:-1),z=B.z*.86+(B.z>0?-5:5);if(r.tgx&&G.phase=='dead'){x=r.tgx[0]-1.6;z=r.tgx[1]+1.2}else r.tgx=null;if(G.lock&&G.lock.k=='pen'){x=-9;z=G.lock.z+2*sign(G.lock.z)}refGo(r,clamp(x,-HW+2,HW-2),clamp(z,-HL+6,HL-6),7.2,dt)}
  else{const t=i==1?0:1,s=i==1?-1:1,ln=(JOB[t].off||0);let z=s*clamp(max(ln,B.z*s),0,HL);r.x=(i==1?-1:1)*(HW+1.2);refGo(r,r.x,z,7,dt,1)}})}
function refGo(r,x,z,sp,dt,side){const dx=x-r.x,dz=z-r.z,l=hypot(dx,dz),q=l<.8?0:min(1,l/4)*sp,k=min(1,dt*5);r.vx+=((l?dx/l*q:0)-r.vx)*k;r.vz+=((l?dz/l*q:0)-r.vz)*k;r.x+=r.vx*dt;r.z+=r.vz*dt;const v=hypot(r.vx,r.vz),ta=v>3.5?atan2(r.vx,r.vz):atan2(B.x-r.x,B.z-r.z);r.rot+=clamp(wrap(ta-r.rot),-7*dt,7*dt);r.ph+=v*dt*6.283/(1.05+.36*v)}

/* ---------- przerwa i koniec ---------- */
function clockStep(){if(G.phase!='play'||G.so||G.lock||B.shot||G.adv)return;const h=G.half-1,lim=G.half==1?G.len/2:G.len;if(!G.add[h]&&G.clock>lim-6){const n=clamp(round((G.st.fl[0]+G.st.fl[1]+G.go.length*2+(10-G.subs[0]-G.subs[1]))*.3)+1,1,6);G.add[h]=n;note(`Doliczony czas: ${n} min`,3.2)}const ov=G.clock-lim,ex=G.add[h]*G.len/90;if(ov>=ex&&(abs(B.z)<HL-19||ov>ex+7)){if(G.half==1)halfTime();else if(G.cup&&G.score[0]==G.score[1])shootout();else finish()}}
function halfTime(){G.phase='half';G.rdy=[0,0];G.ht=30;sfx.whistle(2);aimOff();doSubs();P.forEach(p=>p.fit=min(100,p.fit+7));talk('half');if(auto)return second();matchPanel('half')}
function second(){closePanel();G.half=2;G.clock=max(G.clock,G.len/2);camS=-1;for(const p of P)p.st=1;doSubs();place(1);G.phase='ready';G.pt=1.4;snapCam=true;sfx.whistle();tell('Druga połowa',G.net||S.cam==1?'':'Teraz atakujesz w lewo',1.7)}
const winner=()=>G.so?(G.so.s[0]>G.so.s[1]?0:1):G.score[0]>G.score[1]?0:G.score[1]>G.score[0]?1:-1;
/* ocena: gole, asysty, odbiory, celność, wynik zespołu */
const rating=p=>clamp(p.rt+(winner()==p.t?.45:winner()==-1?.1:-.25)+(p.gk?(G.score[1-p.t]==0?.6:-.25*G.score[1-p.t]):p.grp==1?(G.score[1-p.t]==0?.35:-.08*G.score[1-p.t]):0),3,10);
function finish(){G.phase='end';sfx.whistle(3);aimOff();const w=winner();P.forEach(p=>{p.act=null;anim(p,w==p.t?pickOf(['c_arms','clap','c_fist','c_point']):w<0?'stand':'down');p.ad=99});endFx(w);talk('end');
 const all=[...P,...(G.out||[])];G.mvp=all.filter(p=>!p.ref).sort((a,b)=>rating(b)-rating(a))[0];settle(w)}
function endFx(w){chant(0);crowdL(w==0?'goal':w<0?'clap':'boo');FAN.th=w==0?1:.15;FAN.ta=w==1?1:.1;if(w==0)boom(0,0,['#ffd23c','#fff',accent(G.me)])}
/* rozliczenie: monety, puchar, liga, kondycja i urazy */
function settle(w){const[a]=G.score;let win=round((w==0?30:w<0?18:8)*(1+G.dn*.5)+a*3);G.end={title:w==0?'Wygrana':w<0?'Remis':'Porażka',win,btns:[],note:''};const E=G.end;
 if(G.net){E.btns=[['lobby','Rewanż'],['home','Do menu','w']];S.coins+=win;save();setTimeout(()=>G.phase=='end'&&matchPanel('end'),1700);return}
 const c=con(S.team),on=new Map();for(const p of[...P,...(G.out||[])])if(p.t==0)on.set(p.id,p);c.forEach((q,id)=>{const p=on.get(id);if(q[1]>0&&!p)q[1]--;q[0]=round(p?min(100,p.fit+34):min(100,q[0]+45));if(p&&p.inj&&S.inj)q[1]=p.injM});
 if(G.cup){const u=S.cup;if(w==0){u.r++;if(u.r>2){S.trophies++;win+=150;S.cup=null;E.title='Puchar zdobyty';E.note=`Trofea w gablocie: ${S.trophies}`;E.cup=1;E.btns=[['home','Do menu']]}else E.btns=[['cup','Dalej w pucharze'],['home','Do menu','w']]}else{S.cup=null;E.note='Odpadasz z pucharu.';E.btns=[['cup','Nowy puchar'],['home','Do menu','w']]}}
 else if(G.liga){ligaEnd(G.score[0],G.score[1]);E.btns=[['liga','Zobacz tabelę'],['home','Do menu','w']]}else E.btns=[['again','Rewanż'],['home','Do menu','w']];E.win=win;S.coins+=win;save();if(!auto)setTimeout(()=>G.phase=='end'&&matchPanel('end'),1700);else matchPanel('end')}
/* karne kończą się po ostatnim strzale; powtórki akcji zapisywane do skrótu */
function clip(lbl,gs,late){const T0=G;const take=()=>{if(hist.length>50){T0.clips.push({h:hist.slice(-120),lbl,gs,m:minute()});if(T0.clips.length>7)T0.clips.splice(T0.clips.findIndex(c=>c.lbl=='Obrona'),1)}};late?setTimeoutG(1,take):setTimeoutG(.4,()=>G.phase=='play'||G.phase=='dead'?take():0)}
