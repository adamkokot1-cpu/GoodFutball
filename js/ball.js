/* ball.js: stan meczu wspólny dla modułów, fizyka piłki, podania i strzały */
let tNow=0,G={mode:'menu',phase:'menu'},P=[],F=[],RF=[],RFf=[],ctrl=null,ghost=null,hist=[],auto=false,camS=1,shake=0,acc=0,stp=0;
const B={x:0,y:BR,z:0,vx:0,vy:0,vz:0,w:[0,0,0],r:BR,own:null,last:null,shot:false,imm:0,safe:0,safeT:0,conc:0,hot:0,pas:null,t:0};
let pad={x:0,z:0},aim={on:false,t:0,dx:0,dy:0},hold2={press:false,gk:false},pch={on:0,t:0,k:0};
/* sterowanie: zmienne wyżej należą do drużyny CT, w R czekają sterowania drugiego człowieka (mecz 1 na 1) */
let CT=0,R2={ctrl:null,pad:{x:0,z:0},aim:{on:false,t:0,dx:0,dy:0},hold2:{press:false,gk:false},pch:{on:0,t:0,k:0}};
const hum=t=>t?G.net=='h'&&!NET.away:!auto,cx=t=>t==CT?{ctrl,pad,aim,hold2,pch}:R2;
const isH=p=>hum(p.t)&&cx(p.t).ctrl==p,setC=p=>{if(p&&hum(p.t)){if(p.t==CT)ctrl=p;else R2.ctrl=p}},aimOff=()=>{aim.on=R2.aim.on=false};
function swapC(){const q={ctrl,pad,aim,hold2,pch};({ctrl,pad,aim,hold2,pch}=R2);R2=q;CT=1-CT}
function withC(t,fn){if(t==CT)return fn();swapC();try{return fn()}finally{swapC()}}
const is=k=>!!(G.ev&&G.ev.k==k),ice=()=>is('ice'),grav=()=>is('moon')?3.6:10.5;
const live=()=>G.mode=='match'&&G.phase=='play';
const near=(t,x,z,ex)=>{let b=null,d=999;for(const p of P)if(p.t==t&&p!=ex&&!p.gk&&!p.off){const q=hypot(p.x-x,p.z-z);if(q<d){d=q;b=p}}return[b,d]};
const gkOf=t=>P[t*N],mates=(t,ex)=>P.filter(p=>p.t==t&&p!=ex&&!p.gk&&!p.off);

/* ---------- lot: opór, siła Magnusa, grawitacja ---------- */
const KD=.0105,KM=.05;
function air(b,dt){const v=hypot(b.vx,b.vy,b.vz),k=KD*v,[a,c,e]=b.w;const ax=-k*b.vx+KM*(c*b.vz-e*b.vy),ay=-k*b.vy+KM*(e*b.vx-a*b.vz)-grav(),az=-k*b.vz+KM*(a*b.vy-c*b.vx);b.vx+=ax*dt;b.vy+=ay*dt;b.vz+=az*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const q=1-.35*dt;b.w[0]*=q;b.w[1]*=q;b.w[2]*=q}
const topAxis=(x,z,s)=>{const l=hypot(x,z)||1;return[z/l*s,0,-x/l*s]};
/* prędkość początkowa, przy której piłka z zadaną rotacją przejdzie przez punkt po czasie T */
function solve(x,y,z,tx,ty,tz,T_,side=0,top=0){const w=topAxis(tx-x,tz-z,top);w[1]=side;let v=[(tx-x)/T_,(ty-y)/T_+grav()*T_/2,(tz-z)/T_];const n=max(6,round(T_*45)),dt=T_/n;for(let i=0;i<5;i++){const b={x,y,z,vx:v[0],vy:v[1],vz:v[2],w:[...w]};for(let j=0;j<n;j++)air(b,dt);v[0]+=(tx-b.x)/T_*.96;v[1]+=(ty-b.y)/T_*.96;v[2]+=(tz-b.z)/T_*.96}return{v,w,T:T_}}
const surf=()=>ice()?.12:1+ENV.snow*.55-ENV.wet*.28*(1-ENV.snow),rollA=v=>(1.35+.17*v)*surf();
const rollV0=(d,u)=>{let v=u;for(let s=0;s<d;s+=.5)v+=rollA(v)/v*.5;return v};
function ballFree(dt){const n=hypot(B.vx,B.vy,B.vz)>12?2:1;dt/=n;for(let q=0;q<n;q++){const pz=B.z;if(B.y>B.r+.02||B.vy>.3)air(B,dt);else{const v=hypot(B.vx,B.vz),k=v>.01?max(0,v-rollA(v)*dt)/v:0;const c=B.w[1]*KM*.35*dt;[B.vx,B.vz]=[B.vx*k+B.vz*c,B.vz*k-B.vx*c];B.x+=B.vx*dt;B.z+=B.vz*dt;B.vy=0;B.y=B.r;const l=v/B.r*.12;const a=topAxis(B.vx,B.vz,l);B.w[0]=a[0];B.w[2]=a[2];B.w[1]*=1-.8*dt}
  if(B.y<B.r){B.y=B.r;if(B.vy<-1.1){const e=lerp(lerp(.62,.5,ENV.wet),.34,ENV.snow),imp=-B.vy;B.vy*=-e;const l=hypot(B.vx,B.vz)||1,top=(B.w[0]*B.vz-B.w[2]*B.vx)/l,g=clamp(top*.16,-1.6,1.4),f=lerp(.84,.93,ENV.wet*(1-ENV.snow));const sx=B.vx/l,sz=B.vz/l;B.vx=B.vx*f+sx*g+sz*B.w[1]*.12;B.vz=B.vz*f+sz*g-sx*B.w[1]*.12;B.w=[B.w[0]*.4,B.w[1]*.6,B.w[2]*.4];if(imp>3){sfx.bounce(min(1,imp/9));if(ENV.wet>.4)turf(B.x,B.z,4,2)}}else B.vy=0}
  if(G.phase!='goal'||!G.inNet)frame(pz,dt)}
 if(G.inNet)inNet()}
/* słupki i poprzeczka jako walce */
function frame(pz,dt){const s=sign(B.z);if(abs(abs(B.z)-HL)>1.2)return;const g=goals[s<0?1:0],R0=.065+B.r;let hitP=null;for(const e of[-1,1]){const px=g.x+e*g.w/2,dx=B.x-px,dz=B.z-s*HL,d=hypot(dx,dz);if(d<R0&&B.y<GH+.1){bounceN(dx/d,0,dz/d,.68);B.x=px+dx/d*R0;B.z=s*HL+dz/d*R0;hitP='Słupek'}}
 if(!hitP&&abs(B.x-g.x)<g.w/2){const dy=B.y-GH,dz=B.z-s*HL,d=hypot(dy,dz);if(d<R0){bounceN(0,dy/d,dz/d,.68);B.y=GH+dy/d*R0;B.z=s*HL+dz/d*R0;hitP='Poprzeczka'}}
 if(hitP){sfx.post();shake=.25;if(G.phase=='play'&&B.shot){B.shot=false;tell(hitP,'',.9);crowdDo('ooh');talk('post');G.big=1}B.hot=0}
 /* siatka z zewnątrz */const az=abs(B.z);if(az>HL+.05&&az<HL+1.9&&B.y<GH&&!G.inNet){const ex=abs(B.x-g.x)-g.w/2;if(ex>0&&ex<B.r+.05&&abs(B.vx)>.5&&sign(B.vx)!=sign(B.x-g.x)){g.hit(B.x,B.y,B.z,-2);B.vx*=-.15;B.vz*=.5}}}
function bounceN(nx,ny,nz,e){const d=B.vx*nx+B.vy*ny+B.vz*nz;if(d>0)return;B.vx-=(1+e)*d*nx;B.vy-=(1+e)*d*ny;B.vz-=(1+e)*d*nz;B.w=[0,0,0]}
/* piłka w bramce: siatka wygina się i wytraca prędkość */
function inNet(){const s=G.gs,g=goals[s<0?1:0],a=g.w/2-B.r*.5,dz=(B.z-s*HL)*s,h=B.y/GH,dep=h>.7?lerp(1.8,.8,clamp((h-.7)/.3,0,1)):1.8;const sp=hypot(B.vx,B.vy,B.vz);if(dz>dep){g.hit(B.x,B.y,B.z,min(9,sp*.42));B.z=s*(HL+dep);if(B.vz*s>0){B.vz*=-.1;B.vx*=.35;B.vy*=.4}}if(abs(B.x-g.x)>a){g.hit(B.x,B.y,B.z,min(7,abs(B.vx)*.4));B.x=g.x+sign(B.x-g.x)*a;B.vx*=-.12;B.vz*=.5}if(B.y>GH-.12&&dz>.15){B.y=GH-.12;B.vy=min(0,B.vy)*-.1;g.hit(B.x,B.y,B.z,2)}if(dz<B.r&&B.vz*s<0){B.z=s*(HL+B.r);B.vz=0}}

/* ---------- animacje i odłożone akcje ---------- */
const DUR={shot:.62,pass:.4,lob:.6,volley:.6,tackle:.42,touch:.22,slide:.7,fall:1.7,hurt:9,head:.5,catch:.6,punch:.55,dive:1.5,smother:.9,roll:.5,throwin:.45,sad:3,down:4,clap:3,card:1.7,whis:1,point:1.6,adv:1.4,flag:2.4};
const anim=(p,an,at=0)=>{p.an=an;p.at=at};
/* zamach: piłka zostaje przy nodze, uderzenie po ułamku sekundy; odbiór w tym czasie przerywa akcję */
function act(p,an,delay,fn){if(p.act)return;p.act={t:delay,fn};anim(p,an,-delay)}
const stepAct=(p,dt)=>{if(p.an){p.at+=dt;if(p.at>(p.ad||DUR[p.an]||99)&&!(p.an[0]=='c'&&p.an[1]=='_')){p.an='';p.ad=0}}if(p.act){if(B.own!=p){p.act=null;if(p.at<0)p.an='';return}p.act.t-=dt;if(p.act.t<=0){const f=p.act.fn;p.act=null;p.at=0;f()}}};

/* ---------- wspólne wypuszczenie piłki ---------- */
function release(p,v,w,o={}){const lk=G.lock;G.lock=null;G.offs=null;B.own=null;B.last=p;B.t=0;p.no=.36;p.hold=0;B.imm=B.safe=B.conc=B.hot=0;B.shot=!!o.shot;if(!o.keep){B.x=p.x+sin(p.rot)*.55;B.z=p.z+cos(p.rot)*.55}if(o.y!=null)B.y=o.y;[B.vx,B.vy,B.vz]=v;B.w=w||[0,0,0];return lk}
/* linia spalonego: przedostatni obrońca */
const offLine=t=>{const s=dirOf(t);let a=-99,b=-99;for(const o of P)if(o.t!=t&&!o.off){const q=o.z*s;if(q>a){b=a;a=q}else if(q>b)b=q}return max(b,0)};
const isOff=(q,line)=>q.z*dirOf(q.t)>max(line,B.z*dirOf(q.t))+.35;
function markOff(p){const l=offLine(p.t);G.offs=P.filter(q=>q.t==p.t&&q!=p&&!q.gk&&!q.off&&isOff(q,l))}

/* wybór adresata dla gracza: kierunek gałki, odległość z przytrzymania */
function passTo(p,dx,dz,far=13){const l=hypot(dx,dz)||1;dx/=l;dz/=l;let best=null,bs=-9;const ln=offLine(p.t),c=mates(p.t,p);if(ghost&&ghost.t==p.t)c.push(ghost);for(const q of c){const x=q.x-p.x,z=q.z-p.z,d=hypot(x,z),a=(x*dx+z*dz)/(d||1);if(d<2.2||a<.3)continue;let s=a*2.9-abs(d-far)*.04+(q==ghost?.35:0)+min(near(1-p.t,q.x,q.z)[1],5)*.07;if(q!=ghost&&!G.lock&&isOff(q,ln))s-=.7;if(far<20)for(const o of P)if(o.t!=p.t&&!o.off){const k=((o.x-p.x)*x+(o.z-p.z)*z)/d/d;if(k>.1&&k<.92&&hypot(p.x+x*k-o.x,p.z+z*k-o.z)<1.1)s-=.4}if(s>bs){bs=s;best=q}}return best}
const tired=p=>1+(p.fit<55?(55-p.fit)*.018:0);
/* kind: 0 po ziemi, 1 na wolne pole, 2 górą */
function kickPass(p,q,dx,dz,kind=0,fast=0){const thr=G.lock&&G.lock.k=='throw',s=dirOf(p.t);if(p.act)return;const go=()=>{const free=G.lock&&G.lock.k!='fk',m=p.m,skill=(m?m.pas:75)*(p.fk||1),er=(1.02-skill/100)*.1*tired(p)*(p.t||auto||G.net?.85:.8)*(near(1-p.t,p.x,p.z)[1]<1.4?1.5:1);let tx,tz,T0;const px=p.x,pz=p.z;
   if(q){if(q==ghost){const f=ghost.tr[min(ghost.tr.length-1,floor(ghost.k+24))];tx=f.x;tz=f.z}else{tx=q.x;tz=q.z;for(let i=0;i<3;i++){const d=hypot(tx-px,tz-pz);T0=kind==2?.85+d*.031:d/(8.5+d*.27);const lead=kind==1?1.15:1;tx=q.x+q.vx*T0*.9*lead;tz=q.z+q.vz*T0*.9*lead;if(kind==1){tx=lerp(tx,tx*.82,.4);tz+=s*clamp(3.5+T0*2.8,3,9)}}tz=clamp(tz,-HL+2.5,HL-2.5);tx=clamp(tx,-HW+1,HW-1);if(kind==1)q.run=2.6;q.rc=kind?2.8:2}}else{tx=px+dx*15;tz=pz+dz*15}
   let x=tx-px,z=tz-pz;p.rot=atan2(x,z);const d=hypot(x,z)||1,a=atan2(x,z)+(rnd()-.5)*2*er,D=d*(1+(rnd()-.5)*er*1.6);tx=px+sin(a)*D;tz=pz+cos(a)*D;
   if(thr){const o=solve(B.x,2.05,B.z,tx,.8,tz,.5+D*.045,0,0);release(p,o.v,o.w,{keep:1,y:2.05})}else if(kind==2){const o=solve(B.x,B.y,B.z,tx,G.lk=='x'?1.9:.9,tz,.85+D*.031,(p.x>0?1:-1)*(abs(p.x)>11?2.5:0),-4);release(p,o.v,o.w,{keep:1})}else{const v=rollV0(D,kind==1?4.2:q?6.4+min(4,D*.09)+fast*2:4)*(1+(p.t||auto||G.net?0:.02));release(p,[sin(a)*v,.35,cos(a)*v],[0,0,0],{keep:1})}
   if(!free)markOff(p);B.pas={p,q,t:p.t};G.st.pa[p.t]++;sfx.kick(kind==2?.55:.28);turf(p.x,p.z,kind==2?4:1,1.4);if(p.t==0)charge(.05);if(hum(p.t)&&P.includes(q)){setC(q);G.sw[p.t]=.45}};
 if(thr){anim(p,'throwin');go();return}if(p.gk)return go();act(p,kind==2?'lob':'pass',kind==2?.11:.06,go)}
/* ze skrzydła dośrodkowanie w pole karne, gdzie indziej długie podanie */
function crossing(p){const s=dirOf(p.t);return p.z*s>HL-20&&abs(p.x)>8.5||G.lock&&G.lock.k=='corner'}
function lob(p,dx,dz,far=26){const s=dirOf(p.t);if(crossing(p)){const c=mates(p.t,p).filter(q=>q.z*s>HL-17&&abs(q.x)<13).map(q=>[q,near(1-p.t,q.x,q.z)[1]*.5-abs(HL-6.5-q.z*s)*.25-abs(q.x+sign(p.x)*2)*.12+rnd()*1.6+(pad.z*s*-0)]).sort((a,b)=>b[1]-a[1])[0];G.lk='x';if(c)kickPass(p,c[0],0,0,2);else kickPass(p,{x:-sign(p.x)*2,z:s*(HL-7),vx:0,vz:0,rc:0},0,0,2);G.cross={t:p.t,T:2.2};return}G.lk='';kickPass(p,passTo(p,dx,dz,far),dx,dz,2)}

/* ---------- strzały ---------- */
const xgAt=(t,x,z)=>{const s=dirOf(t),d=max(.5,HL-z*s),an=abs(atan2(x+GW/2,d)-atan2(x-GW/2,d));return clamp(an*.62-hypot(x,d)*.0042-.02,.01,.82)};
/* zasięg zależy od mocy: zbyt lekki strzał z daleka opada i toczy się przed bramką */
const reach=pw=>11+31*pw;
function shoot(p,tx,h,bend,pw,o={}){if(p.act)return;const go=()=>{const s=dirOf(p.t),gz=s*(HL+.1),d0=hypot(tx-B.x,gz-B.z),rc=o.head?99:reach(pw)*(is('moon')?1.6:1),sh=min(1,rc/d0),d=d0*sh,ex=B.x+(tx-B.x)*sh,ez=B.z+(gz-B.z)*sh,eh=sh<1?.15:h,sp=(16+14*pw)*(o.head?.62:1)*(is('moon')?.9:1),T_=d/sp*(1+d*.004);const top=o.head?0:h<1?3:-1.5,q=solve(B.x,max(B.y,B.r),B.z,ex,eh,ez,T_,-s*bend*clamp(d/16,.4,1.25)*9,top);release(p,q.v,q.w,{shot:1,keep:1});const pen=B.pen;B.pen=0;B.pas=null;G.st.sh[p.t]++;const xg=pen?.76:xgAt(p.t,p.x,p.z)*(o.head?.55:1);G.st.xg[p.t]+=xg;p.sh=(p.sh||0)+1;const k=gkOf(1-p.t);k.react=pen?(rnd()<.42?.03:.55):(p.t==0&&!auto?G.D.re+.05:.25)*(.75+rnd()*.7);/* mocne uderzenie z 14-28 m potrafi zaskoczyć, z większej odległości bramkarz ma czas */if(!pen&&!o.head)k.react+=max(0,pw-.5)*(p.t&&!auto&&!G.net?.45:1.5)*rnd()*clamp((31-d0)/9,0,1);if(pen)k.pg=rnd()<.42?0:rnd()<.5?-1:1;
   sfx.kick(.55+pw*.45);if(FX[p.t].conc>0){FX[p.t].conc=0;B.conc=1}B.hot=B.conc||pw>.8;turf(p.x,p.z,o.head?0:8,3);if(!o.head)mark(p.x,p.z,rnd()*3,.35,.5);if(p.t==0)charge(.08);shake=max(shake,.1*pw);crowdDo(p.t?'tense2':'tense');if(xg>.1)talk('shot',p)};
 if(o.head||o.now){go();return}if(p.rot!=null)p.rot=atan2(tx-p.x,dirOf(p.t)*HL-p.z);act(p,o.vol?'volley':'shot',o.vol?.04:.13,go)}
/* błąd strzału: umiejętność, dystans, presja, zmęczenie, sprint, kąt ciała */
const shotErr=(p,k=1)=>{const d=hypot(p.x,dirOf(p.t)*HL-p.z),od=near(1-p.t,p.x,p.z)[1];return k*(.52+max(0,d-8)*.078+max(0,d-19)**2*.017+(od<1.5?.75:od<2.6?.3:0))*(1.6-(p.m?p.m.sho:75)*(p.fk||1)/100)*tired(p)*(p.spr?1.25:1)*(1+ENV.wet*.12)};
