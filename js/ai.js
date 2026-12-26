/* ai.js: taktyka, ustawianie się, decyzje z piłką, obrona, bramkarze */
const TC=[{},{}];
function setTactic(t,o){Object.assign(TC[t],{f:o.f,st:o.st,m:o.m,pr:o.pr,ln:o.ln,w:o.w,S:STYLES[o.st]});P.forEach(p=>{if(p.t==t){const h=FORMS[o.f][p.sl??p.i];p.role=h[2];p.grp=h[3];p.hx=h[0]*(t?-1:1);p.ha=h[1];p.fk=fitPos(p.role,p.m)}})}
const cpuTactic=k=>({f:TEAMS[k].f,st:TEAMS[k].st,m:2,...STYLES[TEAMS[k].st].def});
const threat=(t,x,z)=>{const a=z*dirOf(t),d=hypot(x*.9,HL-a);return exp(-d*.052)*(1-.22*abs(x)/HW)};

/* ruch z przyspieszeniem i ograniczoną zwrotnością; face pozwala biec bokiem i tyłem */
function move(p,dx,dz,sp,dt,face){if(p.dodge>0)return;sp*=mul(p)*p.vs*(p.limp?.55:1);const m=hypot(dx,dz);if(m>1){dx/=m;dz/=m}const v=hypot(p.vx,p.vz),grip=ice()?1.3:lerp(1,.86,max(ENV.wet,ENV.snow)),tv=min(1,m)*sp;
 const ac=(tv>v?9.5:13)*grip*(.85+p.m.pac*.002),wx=dx*sp,wz=dz*sp,ex=wx-p.vx,ez=wz-p.vz,e=hypot(ex,ez),st=min(e,ac*dt*(1+e*.1));if(e>.001){p.vx+=ex/e*st;p.vz+=ez/e*st}
 let ta=p.rot;if(face!=null)ta=face;else if(m>.1)ta=atan2(dx,dz);const da=wrap(ta-p.rot),mx=(v>6?6.5:11)*dt,tn=clamp(da*min(1,12*dt),-mx,mx);p.rot+=tn;p.av=lerp(p.av||0,tn/dt,min(1,dt*8))}
function goTo(p,x,z,sp,dt,face){const dx=x-p.x,dz=z-p.z,l=hypot(dx,dz);if(l<.35){move(p,0,0,0,dt,face??atan2(B.x-p.x,B.z-p.z));return l}const k=min(1,l/1.4);move(p,dx/l*k,dz/l*k,sp,dt,face);return l}
/* przewidywany punkt przejęcia wolnej piłki */
function meet(p,sp=7.2){let x=B.x,z=B.z,vx=B.vx,vz=B.vz,y=B.y,vy=B.vy;for(let t=0;t<2.6;t+=.12){const d=hypot(x-p.x,z-p.z);if(d<sp*t+.5&&y<1.5)return[x,z,t];const v=hypot(vx,vz)||1,k=y<=B.r+.05?max(0,v-rollA(v)*.12)/v:1-KD*v*.12;vx*=k;vz*=k;x+=vx*.12;z+=vz*.12;vy-=grav()*.12;y=max(B.r,y+vy*.12);if(y<=B.r)vy*=-.5}return[x,z,3]}

/* role w zespole liczone kilka razy na sekundę: kto naciska, kto asekuruje */
const JOB=[{},{}];
function jobs(){const ow=B.own;for(const t of[0,1]){const J=JOB[t],s=dirOf(t);J.us=ow?ow.t==t:G.pos==t;J.ball=B.z*s;const c=mates(t);const eta=p=>ow?hypot(ow.x+ow.vx*.3-p.x,ow.z+ow.vz*.3-p.z)+(p.z*s>ow.z*s+1?2.5:0):meet(p)[2]*7+(p.rc>0?-4:0);let a=null,b=null,da=99,db=99;for(const p of c){if(p.stun>0||p.an=='fall')continue;const e=eta(p);if(e<da){b=a;db=da;a=p;da=e}else if(e<db){b=p;db=e}}J.p1=ow&&(ow.t==t||gkHas())?null:a;J.p2=ow&&ow.t!=t&&!gkHas()?b:null;
  const T_=TC[t],men=T_.m-2;J.line=J.us?clamp(J.ball-17+T_.ln*3+men*2,-HL+13,1+T_.ln*4+men*2):clamp(J.ball-(13.5-T_.ln*2.5)+men*1.2,-HL+7.5,-9+T_.ln*5+men*2);J.off=offLine(t);
  /* zasięg nacisku zależy od taktyki */J.press=ow&&ow.t!=t?J.ball<[-6,12,40][T_.pr]+men*4||da<4:true}}
const gkHas=()=>B.own&&B.own.gk&&B.own.hold>0;
/* punkt bazowy w formacji */
function anchor(p){const J=JOB[p.t],T_=TC[p.t],men=T_.m-2,w=T_.w;let A,x;if(J.us){A=p.grp==1?J.line+(p.ha+24)*1.1+(p.role=='LO'||p.role=='PO'?(T_.S.wide-1)*6+men*2+3:0):p.grp==2?J.ball*.78+p.ha*.55+8+men*2:max(J.ball+9,min(J.off-1,J.ball+24));x=p.hx*(.92+w*.09)*(T_.S.wide>1.3&&abs(p.hx)>12?1.1:1)+B.x*.22;if(p.grp==3&&J.ball>HL-22){A=max(A,HL-9+sin(p.i*2.3)*2.5);if(abs(p.hx)>10&&sign(p.hx)!=sign(B.x))x=p.hx*.32}if(p.grp==2&&J.ball>HL-20)A=max(A,HL-19+(p.i%3)*2.5)}
 else{A=p.grp==1?J.line+max(0,(p.ha+24)*.45):p.grp==2?J.line+9.5+(p.ha+9)*.42:J.line+20+men*2+(TC[p.t].st==2?5:0);x=p.hx*(.6+w*.06)+B.x*.36;if(p.grp==2&&J.ball<-HL+20)A=min(A,-HL+17)}return[clamp(x,-HW+1.5,HW-1.5),clamp(A,-HL+3,HL-3)]}
/* gra bez piłki: kilka kandydatów wokół bazy, wygrywa miejsce wolne, z otwartą linią podania i postępem */
function offBall(p){const s=dirOf(p.t),J=JOB[p.t],[ax,aA]=anchor(p),ow=B.own&&B.own.t==p.t?B.own:null;if(p.run>0){p.tg=[clamp(p.x+p.vx*.5,-HW+2,HW-2),s*min(HL-5,p.z*s+9)];return}let best=-99,b=[ax,aA*s];const lim=max(J.off,J.ball)-.5,sup=ow&&hypot(ow.x-p.x,ow.z-p.z)<16;
 for(let i=0;i<7;i++){const an=i*1.05+rnd(),r=i?2+rnd()*(p.grp==1?2.5:5):0;let x=clamp(ax+cos(an)*r,-HW+1.2,HW-1.2),A_=clamp(aA+sin(an)*r,-HL+3,HL-4);A_=min(A_,lim);const z=A_*s,o=min(near(1-p.t,x,z)[1],7);let q=o*.34-hypot(x-ax,A_-aA)*.13-hypot(x-p.x,z-p.z)*.03+threat(p.t,x,z)*2.2;if(ow){const d=hypot(x-ow.x,z-ow.z);if(d<6)q-=(6-d)*.4;if(sup){let bl=0;for(const e of P)if(e.t!=p.t&&!e.off){const k=((e.x-ow.x)*(x-ow.x)+(e.z-ow.z)*(z-ow.z))/(d*d||1);if(k>.12&&k<.95&&hypot(ow.x+(x-ow.x)*k-e.x,ow.z+(z-ow.z)*k-e.z)<1.5)bl=1}q-=bl*1.3}}for(const m of P)if(m!=p&&m.t==p.t&&!m.off&&hypot((m.tg?m.tg[0]:m.x)-x,(m.tg?m.tg[1]:m.z)-z)<5)q-=.8;if(q>best){best=q;b=[x,z]}}p.tg=b;
 /* wyjście za plecy obrońców */if(ow&&p.grp==3&&!p.run&&p.z*s>J.off-5&&J.off<HL-14&&rnd()<.1*TC[p.t].S.thr&&(ow.vz*s>1||ow.grp==2))p.run=1.7}
function defBall(p){const s=dirOf(p.t),J=JOB[p.t];let[x,A_]=anchor(p),z=A_*s;/* krycie w strefie, bliżej bramki ciaśniej */if(p.grp<3){let m=null,md=9.5;for(const o of P)if(o.t!=p.t&&!o.gk&&!o.off&&o!=B.own){const d=hypot(o.x-x,o.z-z);if(d<md&&!P.some(q=>q!=p&&q.t==p.t&&q.mk==o)){md=d;m=o}}p.mk=m;if(m){const deep=smooth(-HL+30,-HL+12,m.z*s),k=(p.grp==1?.5:.38)+deep*.42,gx=m.x*.93,gz=m.z-s*(1.1+(1-deep)*1.6);x=lerp(x,gx+m.vx*.25,k);z=lerp(z,p.grp==1?s*max(min(gz*s,99),J.line-5):gz,k)}}else p.mk=null;p.tg=[clamp(x,-HW+1,HW-1),clamp(z,-HL+2,HL-2)]}

function aiOff(p,dt){const J=JOB[p.t],D=p.t&&!auto?G.D:{sp:.97,st:1,dec:.9},base=7.1*D.sp,ow=B.own;p.jk=0;
 /* wolna piłka: odbiorca albo najbliższy biegnie do punktu spotkania */
 if(!ow&&(p.rc>0||p==J.p1||p==J.p2&&hypot(B.x-p.x,B.z-p.z)<6&&B.y>1.5)){const[x,z]=meet(p);goTo(p,x,z,8.3*D.sp,dt);return}
 if(ow&&ow.t!=p.t&&!gkHas()){const s=dirOf(p.t),d=hypot(ow.x-p.x,ow.z-p.z),helper=hum(p.t)&&cx(p.t).hold2.press&&p==(J.p1==cx(p.t).ctrl?J.p2:J.p1);
  if(p==J.p1&&(J.press||helper)||helper){/* doskok, potem ustawienie między piłką a bramką i próba odbioru */const gx=ow.x*.9-ow.x,gz=-s*(HL)-ow.z,l=hypot(gx,gz)||1,off=d>4?.2:.95,tx=ow.x+ow.vx*.28+gx/l*off,tz=ow.z+ow.vz*.28+gz/l*off;if(d<3.4)p.jk=1;goTo(p,tx,tz,(d>3?8.4:6.9)*D.sp,dt,p.jk?atan2(B.x-p.x,B.z-p.z):null);
   const bd=hypot(B.x-p.x,B.z-p.z);if(bd<1.55&&!p.an&&!(p.tkc>0)&&rnd()<dt*4.2*D.st*(ow.spr?1.4:1)*(1+(TC[p.t].pr-1)*.25)){const beh=cos(wrap(ow.rot-atan2(ow.x-p.x,ow.z-p.z)))>.6;if(!beh||rnd()<.12)tackle(p)}else if(bd>1.5&&bd<2.7&&!p.an&&!(p.tkc>0)&&hypot(ow.vx,ow.vz)>6&&rnd()<dt*.55*D.st)slideT(p,B.x+ow.vx*.25-p.x,B.z+ow.vz*.25-p.z);return}
  if(p==J.p2&&J.ball<8){/* asekuracja */const gx=-ow.x,gz=-s*HL-ow.z,l=hypot(gx,gz)||1;goTo(p,ow.x+gx/l*4.6+(p.x-ow.x)*.25,ow.z+gz/l*4.6,7.6*D.sp,dt);return}}
 p.nt-=dt;if(p.nt<=0||!p.tg){p.nt=.3+rnd()*.25;J.us?offBall(p):defBall(p)}const d=hypot(p.tg[0]-p.x,p.tg[1]-p.z),sp=p.run>0?8.5:d>9?8:d>3.5?base*.88:base*.55;goTo(p,p.tg[0],p.tg[1],sp*(p.run>0?D.sp:1),dt,!J.us&&d<4?atan2(B.x-p.x,B.z-p.z):null)}

/* ---------- decyzje z piłką ---------- */
function evalPass(p,q,kind){const s=dirOf(p.t),S_=TC[p.t].S;let tx=q.x+q.vx*.5,tz=q.z+q.vz*.5;if(kind==1){tz+=s*7;tx*=.9}if(abs(tx)>HW-.5||abs(tz)>HL-1.5)return-9;const x=tx-p.x,z=tz-p.z,d=hypot(x,z);if(d<4||d>(kind==2?46:32))return-9;if(isOff(q,JOB[p.t].off)&&rnd()<.93)return-9;let m=9;
 if(kind<2){const v=9+d*.25;for(const o of P)if(o.t!=p.t&&!o.off){const k=clamp(((o.x-p.x)*x+(o.z-p.z)*z)/d/d,0,1.04);if(k<.04)continue;const D_=hypot(p.x+x*k-o.x,p.z+z*k-o.z),tb=k*d/v;m=min(m,D_-(.75+max(0,tb-.18)*(o.gk?4:4.6)))}if(kind==1){const e=near(1-p.t,tx,tz)[1],r=hypot(tx-q.x,tz-q.z);m=min(m,e-r*.75+1.2);const gk=gkOf(1-p.t);m=min(m,hypot(gk.x-tx,gk.z-tz)-r*.8)}}else m=near(1-p.t,tx,tz)[1]-1.7;
 const pr=clamp(.55+m*.2,.03,.97)-(kind==2?.14:0)-(d>24?.08:0),val=threat(p.t,tx,tz)-threat(p.t,p.x,p.z),loss=.34+threat(1-p.t,p.x,p.z)*1.1;let q_=pr*(.17+val*3.5+min(near(1-p.t,q.x,q.z)[1],6)*.018)-(1-pr)*loss;q_*=1;if(kind==0)q_+=.03*(S_.pas-1)*4;if(kind==1)q_+=.07*(S_.thr-1);if(kind==2)q_+=.06*(S_.lng-1)-.11;if(abs(tx)>15)q_+=.05*(S_.wide-1);if(p.lastFrom==q)q_-=.07;return q_}
function aiOwn(p,dt){const s=dirOf(p.t),D=p.t&&!auto?G.D:{sp:.97,dec:.88,err:1},S_=TC[p.t].S,gl=goals[1-p.t],A_=p.z*s,d=hypot(gl.x-p.x,s*HL-p.z),[o,od]=near(1-p.t,p.x,p.z);p.jk=0;p.nt-=dt;if(p.act){move(p,p.vx*.1,p.vz*.1,3,dt);return}
 if(p.nt<=0){p.nt=(.34+rnd()*.42)/S_.tmp/(.6+D.dec*.4);const pres=od<2.3?1:od<4?.5:0,xg=xgAt(p.t,p.x,p.z)*(pres==1?.72:1);
  const shotV_=xg*2.5+(d<22?.06:0)-(p.m.sho<65?.03:0);let best=['dr',.115+min(6,ahead(p))*.034-pres*.13*(1.1-p.m.pac/200)+(A_<-HL+16?-.12:0)],nz=(1-D.dec)*.28;
  for(const q of mates(p.t,p)){for(const k of q.grp>1&&A_>-16&&JOB[p.t].off<HL-9?[0,1,2]:[0,2]){const d_=hypot(q.x-p.x,q.z-p.z);if(k==2&&d_<22)continue;const v=evalPass(p,q,k)+(rnd()-.5)*nz;if(v>best[1])best=['ps',v,q,k]}}
  if(crossing(p)&&!G.lock){const n=mates(p.t,p).filter(q=>q.z*s>HL-16&&abs(q.x)<11).length;const v=.1+n*.06*S_.wide+pres*.06;if(v>best[1])best=['cr',v]}
  if((d<27&&shotV_>best[1]*.92+.015||d<11&&xg>.16)&&d<30){const w=gl.w/2,k=gkOf(1-p.t),sd=k.x>gl.x?-1:1,e=shotErr(p,D.err),cor=rnd()<.78?sd:-sd,low=rnd()<.62;shoot(p,gl.x+cor*w*(.55+rnd()*.38)+(rnd()-.5)*2*e,max(.15,(low?.25+rnd()*.5:1.1+rnd()*1)+(rnd()-.35)*e*.55),(rnd()-.5)*(d>15?1.5:.8),clamp(d/24+rnd()*.3,.35,1)*p.tm.sh);return}
  if(best[0]=='ps'){const q=best[2];q.lastFrom=p;kickPass(p,q,0,s,best[3]);return}if(best[0]=='cr'){lob(p,0,s);return}
  if(pres==1&&rnd()<.16*D.dec&&!(p.dcd>0))feint(p,(rnd()<.5?1:-1));
  if(A_<-HL+15&&pres&&rnd()<.35){lob(p,-sign(p.x||1)*.2,s);return}p.sx=(rnd()-.5)*1.1}
 /* prowadzenie: kierunek bramki, omijanie najbliższych rywali, linia boczna */
 let x=(gl.x-p.x)/d*(d<26?1:.25)+(p.sx||0)*.5,z=(s*HL-p.z)/d;if(d>26)z=s;for(const e of P)if(e.t!=p.t&&!e.off){const ex=p.x-e.x,ez=p.z-e.z,q=hypot(ex,ez);if(q<4.6&&(e.z-p.z)*s>-1.2){const k=(4.6-q)/4.6;x+=(abs(ex)>.25?sign(ex):(p.sx>0?1:-1))*k*1.25;z+=ez/q*k*.35}}if(abs(p.x)>HW-2.2)x=-sign(p.x)*.7;p.spr=od>3&&ahead(p)>5&&p.fit>25;move(p,x,z,(p.spr?7.9:od<3?7.2:6.4)*D.sp*.95,dt)}
const ahead=p=>{const s=dirOf(p.t);let m=12;for(const e of P)if(e.t!=p.t&&!e.off&&!e.gk){const a=(e.z-p.z)*s;if(a>-.5&&abs(e.x-p.x)<3+a*.3)m=min(m,hypot(e.x-p.x,a))}return m};

/* ---------- odbiory i zwody ---------- */
function tackle(p){anim(p,'tackle');p.tkc=.9;const o=B.own;setTimeoutG(.11,()=>{if(B.own!=o||!o||p.an!='tackle'||o.hold>0||B.imm>0)return;const bd=hypot(B.x-p.x,B.z-p.z);if(bd>1.55){p.stun=max(p.stun,.25);return}const beh=cos(wrap(o.rot-atan2(o.x-p.x,o.z-p.z)))>.55,pr=clamp(.56+(p.m.def*(p.fk||1)-o.m.pas)/110+(o.spr?.14:0)-(beh?.3:0)-(p.fit<40?.12:0),.12,.9);if(rnd()<pr)steal(p,o);else if(rnd()<(beh?.42:.13))foul(p,o,beh);else{p.stun=.42;B.imm=max(B.imm,.4)}})}
function slideT(p,x,z){const m=hypot(x,z)||1;p.slide=.6;p.tkc=1.6;p.vx=x/m*10.5;p.vz=z/m*10.5;p.rot=atan2(x,z);p.hit=0;anim(p,'slide');p.ad=.95;mark(p.x+x/m*1.2,p.z+z/m*1.2,atan2(x,z),.42,2.1);sfx.slide()}
function feint(p,sd){const c=cos(p.rot),s_=sin(p.rot);p.dodge=.42;p.ds=sd;p.dsp=rnd()<.3;p.dcd=1.7;const v=max(5.5,hypot(p.vx,p.vz));p.vx=s_*v*.8+c*sd*3.8;p.vz=c*v*.8-s_*sd*3.8;if(B.own==p)B.imm=max(B.imm,.5);const[o,d]=near(1-p.t,p.x,p.z);if(o&&d<2.1&&rnd()<.35+p.m.pas/250)o.stun=max(o.stun,.42);turf(p.x,p.z,4,2)}
function steal(p,o){G.offs=null;turf(B.x,B.z,5,2.5);B.own=p;B.imm=.55;B.last=p;B.shot=false;B.pas=null;o.stun=max(o.stun,.4);o.no=.6;o.act=null;G.st.tk[p.t]++;p.rt+=.12;if(isH(o))cx(o.t).aim.on=false;sfx.tackle();setC(p);if(p.t==0){charge(.12);crowdDo('clap')}p.rc=0;p.nt=.25}

/* ---------- bramkarz ---------- */
/* gdzie i kiedy piłka minie linię bramkarza: z oporem i odbiciem, ale bez bocznej rotacji */
function foresee(zl){const b={x:B.x,y:B.y,z:B.z,vx:B.vx,vy:B.vy,vz:B.vz,w:[B.w[0],0,B.w[2]]},s=sign(b.vz);for(let t=0;t<2.6;t+=.04){if((b.z-zl)*s>=0)return[t,b.x,max(B.r,b.y)];if(b.y>B.r+.02||b.vy>.3)air(b,.04);else{const v=hypot(b.vx,b.vz)||1,k=max(0,v-rollA(v)*.04)/v;b.vx*=k;b.vz*=k;b.x+=b.vx*.04;b.z+=b.vz*.04}if(b.y<B.r){b.y=B.r;b.vy=b.vy<-1.1?-b.vy*.58:0;b.vx*=.9;b.vz*=.9}}return[9,b.x,b.y]}
const gkHold=p=>hum(p.t)?3.2:1.3+rnd();
/* wyrzut lub wykop: wolny kolega z czystą linią */
function gkThrow(p,dx=0,dz=0,kick=0){let q=hypot(dx,dz)>.25?passTo(p,dx,dz,kick?32:15):null,bs=-9;if(!q||q==ghost)for(const m of mates(p.t)){const x=m.x-p.x,z=m.z-p.z,l=hypot(x,z)||1;let s=min(near(1-p.t,m.x,m.z)[1],7)*1.2-abs(l-(kick?34:17))*.07;for(const o of P)if(o.t!=p.t&&!o.gk&&!o.off){const k=clamp(((o.x-p.x)*x+(o.z-p.z)*z)/l/l,.2,1),d=hypot(p.x+x*k-o.x,p.z+z*k-o.z);if(d<2)s-=2-d}if(l<6)s-=3;if(s>bs){bs=s;q=m}}
 const d=hypot(q.x-p.x,q.z-p.z);p.hold=0;p.rot=atan2(q.x-p.x,q.z-p.z);B.x=p.x+sin(p.rot)*.5;B.z=p.z+cos(p.rot)*.5;if(kick||d>26){anim(p,'shot');B.y=.7;G.lk='';kickPass(p,q,0,0,2)}else{anim(p,'roll');if(d<14)B.y=B.r;else B.y=1.7;kickPass(p,q,0,0,d<14?0:2)}G.offs=null;B.safe=.65;B.safeT=p.t}
function keeper(p,dt){const s=-dirOf(p.t),g=goals[p.t],D=p.t&&!auto?G.D:{gk:.95},sk=(p.m.gkp/76)*(p.t?D.gk:1+.035*UP('gk'))*(p.fk<.7?.7:1);p.react-=dt;p.rdy=abs(B.z-p.z)<34;p.jk=0;
 if(p.an=='dive'||p.an=='smother'){const k=p.an=='dive'?p.at<.42:p.at<.3;const f=exp(-(k?.4:7)*dt);p.vx*=f;p.vz*=f;return}
 if(B.own==p){p.hold-=dt;move(p,0,0,0,dt,s>0?PI:0);if(p.hold<=0)gkThrow(p,0,0,rnd()<.25);return}
 const fc=atan2(B.x-p.x,B.z-p.z),bd=hypot(B.x-g.x,B.z-s*HL)||1,spd=6.2*sk,opp=B.own&&B.own.t!=p.t;
 /* strzał: przewiduje tor bez rotacji, więc podkręcenie go myli */
 if(!B.own&&B.vz*s>6&&B.shot){let[tt,px,py]=foresee(p.z);if(tt<2.6&&p.react<=0){if(p.pg!=null&&p.pg!=0&&G.penT>0){px=g.x+p.pg*g.w*.36;py=.8}const dx=px-p.x;if(abs(px-g.x)<g.w/2+1.1&&py<GH+.8){const need=max(0,abs(dx)-.55)/(5*sk);if(abs(dx)>.62&&abs(dx)<3.6&&tt<=need+.17){p.dive=sign(dx);p.dh=clamp(py,.25,2.2);anim(p,'dive');p.ad=1.5;p.vx=sign(dx)*min(4.9*sk,max(2.4,(abs(dx)-.75)/max(tt,.16)));p.vz=0;p.rot=s>0?PI:0;return}if(abs(dx)<=.62&&py>1.5&&tt<.22&&!p.an){anim(p,'catch');p.jh=clamp(py-1.9,0,.55)}move(p,clamp(dx*2.2,-1,1),0,spd*1.05,dt,s>0?PI:0);return}}}
 /* dośrodkowanie: wyjście do górnej piłki, jeśli zdąży */
 if(!B.own&&B.y>1.1&&!B.shot){let x=B.x,y=B.y,z=B.z,vx=B.vx,vy=B.vy,vz=B.vz;for(let t=0;t<1.7;t+=.1){x+=vx*.1;z+=vz*.1;vy-=grav()*.1;y+=vy*.1;if(y<2.55&&vy<0){const d=hypot(x-p.x,z-p.z);if(abs(x-g.x)<7.5&&z*s>HL-7.5&&d/6.2<t+.1){if(t<.32&&d<1.3&&!p.an){anim(p,near(1-p.t,x,z)[1]<1.6&&rnd()<.55?'punch':'catch');p.jh=.45}goTo(p,x,z,7*sk,dt,fc);return}break}}}
 let out=clamp((30-bd)*.14,0,3)*(opp?1:.55);if(G.lock)out=G.lock.k=='corner'?.6:.15;let tx=g.x+(B.x-g.x)*(out+.55)/bd,tz=s*(HL-.45)-s*out,v=spd;if(!opp&&JOB[p.t].us&&!G.lock)tz=s*(HL-clamp(6+JOB[p.t].ball*.12+4,1,10));
 if(!G.lock&&(!B.own||opp)){const rush=hum(p.t)&&cx(p.t).hold2.gk,inB=abs(B.x)<BXW-1&&B.z*s>HL-BXD+.5,dg=hypot(B.x-p.x,B.z-p.z);const free=!B.own&&B.y<1.8&&dg<near(1-p.t,B.x,B.z)[1]*.95+.4&&(p.rc<=0||1);const last=opp&&bd<15&&!P.some(q=>q.t==p.t&&!q.gk&&!q.off&&hypot(q.x-B.x,q.z-B.z)<3.2&&q.z*s>B.z*s-.5);
  if(inB&&(rush||free||last&&bd<11.5)){[tx,tz]=B.own?[B.x+B.vx*.15,B.z+B.vz*.15]:meet(p,6.5);v=7.2*sk;if(dg<1.7&&!p.an&&B.y<.8&&(opp||hypot(B.vx,B.vz)>2)){anim(p,'smother');p.vx=(B.x-p.x)*4;p.vz=(B.z-p.z)*4;return}}else if(last)tz=s*(HL-min(5.5,bd*.42)),tx=g.x+(B.x-g.x)*min(5.5,bd*.42)/bd}
 tz=s*clamp(tz*s,HL-BXD+.5,HL-.3);tx=clamp(tx,-BXW,BXW);goTo(p,tx,tz,v,dt,fc)}
