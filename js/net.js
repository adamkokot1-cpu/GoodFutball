/* net.js: mecz 1 na 1 przez kod.
   Gospodarz liczy mecz i wysyła stan ~25 razy na sekundę. Gość wysyła gałkę i polecenia, a stan ogląda obrócony o 180°,
   więc u siebie też jest drużyną 0 i atakuje w stronę -z. Wszystko, co przychodzi z sieci, jest sprawdzane przed użyciem. */
const NET={role:null,st:'',room:null,lobby:null,code:'',me:'',peer:null,opp:null,cfg:null,away:false,un:null,t:0,n:0,rx:0,left:0,q:[],qn:0,rn:0,evs:[],en:0,es:0,buf:[],off:null,px:0,pz:0,err:'',mid:0};
const isNum=Number.isFinite,arr=v=>Array.isArray(v)?v:[],num=(v,a,b,d=0)=>isNum(v)?clamp(v,a,b):d,txt=(v,n=90)=>typeof v=='string'?v.slice(0,n):'';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* zdarzenia dla gościa: napisy, dźwięki, komentarz */
const nev=(k,...a)=>{if(G.net=='h'){NET.evs.push([++NET.en,k,...a]);if(NET.evs.length>9)NET.evs.shift()}};
const tell=(a,b='',d=1.7)=>{nev('s',a,b,d);say(a,b,d)},note=(a,d=3)=>{nev('t',a,d);toast(a,d)};
const tellTo=(t,...a)=>t?nev('s',...a):say(...a),noteTo=(t,...a)=>t?nev('t',...a):toast(...a);
const SX=['kick','tackle','slide','post','whistle','rew','ghost'];
for(const k of SX){const f=sfx[k];sfx[k]=a=>{nev('x',SX.indexOf(k),isNum(a)?round(a*100)/100:null);f(a)}}
const SWP={goal:'gola',gola:'goal',boo:'boo2',boo2:'boo',tense:'tense2',tense2:'tense'},CRK=['ooh','save','clap','cheer','hush',...Object.keys(SWP)];

/* ---------- pokój ---------- */
const netCard=()=>({k:S.team,ids:[...squad(S.team)],hat:S.hat,tac:{f:S.tac.f,st:S.tac.st,m:S.tac.m,pr:S.tac.pr,ln:S.tac.ln,w:S.tac.w}});
function okCard(c){if(!c||typeof c!='object')return null;const k=floor(num(c.k,0,TEAMS.length-1)),i=arr(c.ids),q=c.tac||{},f=FORMS[q.f]&&Object.hasOwn(FORMS,q.f)?q.f:'4-3-3',ok=i.length==SQ&&new Set(i).size==SQ&&i.every(v=>Number.isInteger(v)&&v>=0&&v<SQ),z=(v,m,d)=>floor(num(v,0,m,d));return{k,ids:ok?[...i]:autoXI(k,f),hat:z(c.hat,HATS.length-1,0),tac:{f,st:z(q.st,STYLES.length-1,0),m:z(q.m,4,2),pr:z(q.pr,2,1),ln:z(q.ln,2,1),w:z(q.w,2,1)}}}
const late=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
async function netOpen(role,code){netLeave();const id=++NET.mid;Object.assign(NET,{role,code,st:'open',err:'',peer:null,opp:null,cfg:null,away:false});netPage();let room=null,lob=null;
 if(WEB)try{room=await webRoom(code,role)}catch(e){}
 else{try{lob=window.claude.use?await late(window.claude.use('room'),15000):null}catch(e){}
 if(id!=NET.mid)return;if(!lob)return netFail('Gra online nie jest tu dostępna. Otwórz grę na claude.ai po zalogowaniu, z linku, który dostałeś imiennie.');
 try{room=await late(lob.join('cofka-'+code),12000)}catch(e){if(e&&e.code=='not_permitted')room=lob;else room=null}}
 if(id!=NET.mid){if(room&&room.leave)room.leave();return}if(!room)return netFail('Nie udało się połączyć. Sprawdź internet i spróbuj jeszcze raz.');
 NET.room=room;NET.st='wait';NET.since=performance.now();
 NET.un=room.onPeers(c=>{if(id==NET.mid)netPeers(c.peers)},()=>{if(id==NET.mid)netLost('Połączenie zostało przerwane.')});
 netPub({v:1,c:code,r:role,card:netCard(),s:null,g:null,w:null});netPage();
 if(role=='g')setTimeout(()=>{if(id==NET.mid&&NET.st=='wait'&&!NET.peer)netFail('Nie ma pokoju o takim kodzie. Sprawdź kod i to, czy znajomy ma otwartą grę.')},WEB?16000:9000)}
const netPub=o=>{const r=NET.room;if(r)Promise.resolve(r.presence(o)).catch(()=>{})};
function netFail(t){netLeave();NET.err=t;if(page=='net')netPage()}
function netLeave(){NET.mid++;const r=NET.room;if(NET.un)try{NET.un()}catch(e){}if(r){netPub({c:null,r:null,card:null,s:null,g:null,w:null});if(r.leave)Promise.resolve(r.leave()).catch(()=>{})}Object.assign(NET,{role:null,st:'',room:null,un:null,peer:null,opp:null,cfg:null,away:false,buf:[],q:[],evs:[]});$('lag').hidden=true}
function netPeers(ps){const rm=ps.filter(p=>!p.sameTab&&p.kind!='agent'&&p.presence&&p.presence.c===NET.code&&p.presence.r===(NET.role=='h'?'g':'h'));
 let p=rm.find(q=>q.peer===NET.peer);
 if(!p&&!NET.cfg){p=NET.role=='h'?rm[0]:rm.find(q=>!q.presence.w||q.presence.w===mePeer(ps))||null;if(!p){if(NET.role=='g'&&rm.length)return netFail('Ten pokój jest już pełny.');if(NET.peer){NET.peer=NET.opp=null;NET.st='wait';if(NET.role=='h')netPub({w:null});netPage(1)}return}NET.peer=p.peer;NET.st='ok';NET.rn=0;if(NET.role=='h')netPub({w:p.peer});sfx.ev()}
 if(!p){if(!NET.left)NET.left=performance.now();return}NET.left=0;const d=p.presence;
 if(NET.role=='g'&&d.w&&d.w!==mePeer(ps)&&!NET.cfg)return netFail('Ten pokój jest już pełny.');
 const cs=JSON.stringify(d.card);if(cs!=NET.cs||!NET.opp){NET.cs=cs;NET.opp=okCard(d.card);if(!NET.cfg||G.phase=='end'||G.mode=='menu')netPage(1)}
 if(p.presence===NET.last)return;NET.last=d;NET.role=='h'?hostRx(d.g):guestRx(d.s)}
const mePeer=ps=>(ps.find(p=>p.sameTab)||{}).peer;
function netLost(t){if(G.net){G.net=null;home()}netLeave();NET.err=t;netPage()}

/* gospodarz ustala warunki i zaczyna */
function netStart(){if(NET.role!='h'||!NET.opp)return;const tod=S.tod||1+floor(rnd()*3),wx=S.wx||pickOf([1,1,1,2,2,3,3,4,5]),h0=[0,0,.42,1][tod]+(tod==1?rnd()*.2:0),h1=tod==1?h0+.22:tod==2?.86:1;NET.cfg={id:floor(rnd()*1e9)+1,a:okCard(netCard()),b:NET.opp,h:[+h0.toFixed(3),h1],wx,tod,len:LENS[S.len]||240};netGo()}
function netGo(){const c=NET.cfg;Object.assign(NET,{n:0,t:0,rn:NET.role=='h'?NET.rn:0,evs:[],en:0,es:0,buf:[],off:null,gap:40,jit:0,px:0,pz:0,away:false,rx:performance.now(),left:0,shown:'',sig:''});start({net:c,g:NET.role=='g',opp:c.b.k,diff:1,tod:c.tod,wx:c.wx})}
function okCfg(c){if(!c||!isNum(c.id))return null;const a=okCard(c.a),b=okCard(c.b),h=arr(c.h);if(!a||!b)return null;return{id:c.id,a,b,h:[num(h[0],0,1),num(h[1],0,1)],wx:floor(num(c.wx,1,5,1)),tod:floor(num(c.tod,1,3,1)),len:num(c.len,60,1200,240)}}

/* ---------- zapis stanu w krótkim tekście: 6 bitów na znak ---------- */
const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',BA={};[...AB].forEach((c,i)=>BA[c]=i);
const e1=v=>AB[clamp(round(v)||0,0,63)],e2=v=>{v=clamp(round(v)||0,0,4095);return AB[v>>6]+AB[v&63]};
const ANS=['',...Object.keys(DUR),'c_run','c_knee','c_jump','c_point','c_fist','c_arms','stand'],TAU=2*PI;
const angE=a=>e2((((a%TAU)+TAU)%TAU)/TAU*4096%4096);
const body=(x,z,p)=>e2((x+30)*68)+e2((z+45)*45)+angE(p.rot)+angE(p.ph)+e1((p.vx||0)*2.6+32)+e1((p.vz||0)*2.6+32)+e1(max(0,ANS.indexOf(p.an||'')))+e2(((p.at||0)+1)*200);
const encP=p=>body(p.off?0:p.x,p.off?0:p.z,p)+e1((p.off?1:0)|(p.jk?2:0)|(p.rdy?4:0)|(p.limp?8:0)|(p.dive>0?16:0)|(p.hold>0?32:0))+e1(p.dodge>0?(p.dodge/.42*31|0)|(p.ds>0?32:0):0)+e1(p.an=='dive'?(p.dh||0)*20:(p.jh||0)*40)+e1(p.fit*.63)+e1(min(3,p.yc||0)|(p.inj?4:0)|(p.st*7|0)<<3);
const PL=18,RL=13;
function rd(s){let i=0;const a=()=>BA[s[i++]]||0,b=()=>a()<<6|a(),o={};o.x=30-b()/68;o.z=45-b()/45;o.rot=wrap(b()/4096*TAU+PI);o.ph=b()/4096*TAU;o.vx=-(a()-32)/2.6;o.vz=-(a()-32)/2.6;o.an=ANS[a()]||'';o.at=b()/200-1;if(s.length<PL)return o;const f=a();o.off=!!(f&1);o.jk=f>>1&1;o.rdy=!!(f&4);o.limp=f>>3&1;o.dive=f&16?-1:1;o.hold=f&32?1:0;const d=a();o.dodge=(d&31)/31*.42;o.ds=d&32?1:-1;const h=a();o.dh=h/20;o.jh=h/40;o.fit=a()/.63;const y=a();o.yc=y&3;o.inj=y>>2&1;o.st=(y>>3)/7;if(o.off)o.x=300;return o}
const r2=v=>round(v*100)/100;

/* ---------- gospodarz ---------- */
function hostState(){const L=G.lock,rp=G.rp,g=ghost,s=G.st;const o={i:NET.cfg.id,cfg:NET.sent?undefined:NET.cfg,n:++NET.n,t:round(performance.now()),f:G.phase,pt:r2(G.pt||0),p0:r2(G.pt0||0),p:P.map(encP).join(''),r:RF.map(q=>body(q.x,q.z,q)).join(''),b:[B.x,B.y,B.z,B.vx,B.vy,B.vz,...B.w].map(r2),ow:P.indexOf(B.own),hc:P.indexOf(ctrl),gc:P.indexOf(R2.ctrl),sc:G.score,ck:r2(G.clock),hf:G.half,ad:G.add,lk:L?[L.k,L.t]:0,gs:G.gs||0,lg:G.lastG||0,ce:G.cel?P.indexOf(G.cel.p):-1,gm:G.gm||'',rp:rp?[rp.gs,rp.ang,rp.sd]:0,rl:rp?$('rpl').textContent:'',gh:g?[g.t,g.i,r2((g.tr.length-g.k)/20),body(g.x,g.z,g)]:0,ri:G.phase=='rewind'?r2(max(0,G.ri)/max(1,hist.length)):0,rh:hist.length,cr:canRew(1)?1:0,ch:G.ch,ro:P.map(p=>AB[p.id]).join(''),tf:Object.keys(FORMS).indexOf(TC[0].f),wx:ENV.wx,rd:G.rdy,cd:RFf[0]&&RFf[0].card.visible?(RF[0].red?2:1):0,go:G.go.slice(-14).map(q=>[q[0],txt(q[1],18),q[2],q[3]?1:0]),ca:G.cards.slice(-8).map(q=>[q[0],q[1],txt(q[2],18),q[3]]),ev:NET.evs,ak:NET.rn};
 o.sx=Object.keys(s).filter(k=>Array.isArray(s[k])).map(k=>k=='xg'?s[k].map(r2):s[k].map(round));
 if(G.phase=='end'){const all=[...P,...(G.out||[])];o.en={r:all.map(p=>[p.t,p.id,round(p.rt*100),p.gl]),m:all.indexOf(G.mvp)}}return o}
function hostRx(g){if(!g||typeof g!='object')return;const c=NET.cfg;if(!c||G.net!='h')return;if(g.id!==c.id)return;NET.rx=performance.now();if(NET.away){NET.away=false;R2.ctrl=near(1,B.x,B.z)[0];toast('Rywal wrócił do gry',2.5)}
 const i=arr(g.i),m=max(1,hypot(num(i[0],-1,1),num(i[1],-1,1)));R2.pad.x=-num(i[0],-1,1)/m;R2.pad.z=-num(i[1],-1,1)/m;R2.hold2.press=!!i[2];R2.hold2.gk=!!i[3];R2.aim.on=!!i[4];
 for(const q of arr(g.q).slice(0,24)){if(!Array.isArray(q)||!Number.isInteger(q[0])||q[0]<=NET.rn)continue;NET.rn=q[0];const k=q[1],a=q.slice(4,24);if(typeof k!='string'||!Object.hasOwn(CMD,k)||!a.every(isNum))continue;
  if((k=='p'||k=='k')&&![0,1,2].includes(a[0]))continue;if(k=='p')a[1]=num(a[1],0,1);if(k=='s'){a[0]=num(a[0],0,1.2);a[1]=num(a[1],-300,300);a[2]=0;if(a.length>3)a.length=3}if(k=='b'&&!a.every((v,j)=>Number.isInteger(v)&&v>=0&&v<(j%2?SQ:N)))continue;if(k=='c'&&!a.every(Number.isInteger))continue;
  const px=R2.pad.x,pz=R2.pad.z;if(['p','k','s','t','d'].includes(k)){R2.pad.x=-num(q[2],-1,1);R2.pad.z=-num(q[3],-1,1)}withC(1,()=>CMD[k](...a));R2.pad.x=px;R2.pad.z=pz}}

/* ---------- gość ---------- */
function netCmd(k,a){NET.q.push([++NET.qn,k,r2(pad.x),r2(pad.z),...a.map(v=>r2(v||0))]);if(NET.q.length>20)NET.q.shift();NET.t=0}
function guestRx(s){if(!s||typeof s!='object')return;if(s.cfg&&(!NET.cfg||NET.cfg.id!==s.cfg.id)){const c=okCfg(s.cfg);if(!c)return;NET.cfg=c;netGo()}
 if(!NET.cfg||s.i!==NET.cfg.id||G.net!='g'||!isNum(s.n)||!isNum(s.t)||typeof s.p!='string'||s.p.length!=2*N*PL||typeof s.r!='string'||s.r.length!=3*RL||!arr(s.b).every(isNum)||arr(s.b).length!=9)return;
 const last=NET.buf[NET.buf.length-1];if(last&&s.n<=last.n)return;const now_=performance.now();NET.rx=now_;const d=now_-s.t;NET.off=NET.off==null?d:min(NET.off+.4,d);/* opóźnienie obrazu dopasowane do łącza */NET.gap=lerp(NET.gap||40,min(300,last?s.t-last.t:40),.1);NET.jit=max((NET.jit||0)*.97,min(250,d-NET.off));NET.dly=clamp(25+NET.gap*1.1+NET.jit*.8,70,360);NET.q=NET.q.filter(q=>q[0]>num(s.ak,0,1e9));
 const pl=[];for(let i=0;i<2*N;i++)pl.push(rd(s.p.slice(i*PL,i*PL+PL)));const b=s.b;
 NET.buf.push({n:s.n,t:s.t,s,p:[...pl.slice(N),...pl.slice(0,N)],r:[0,1,2].map(i=>rd(s.r.slice(i*RL,i*RL+RL))),b:[-b[0],b[1],-b[2],-b[3],b[4],-b[5]],w:[-b[6],b[7],-b[8]]});if(NET.buf.length>40)NET.buf.shift()}
const mi=i=>Number.isInteger(i)&&i>=0&&i<2*N?(i+N)%(2*N):-1,fl=a=>[num(arr(a)[1],0,1e4),num(arr(a)[0],0,1e4)],mp1=(v,a)=>a.includes(v)?v:a[0];
const PHS=['play','intro','ready','dead','goal','replay','rewind','half','end','sofin'];
/* jednorazowe skutki nowego stanu: fazy, wynik, zmiany, napisy */
function guestApply(k){const s=k.s,ph=mp1(s.f,PHS),old=G.phase;G.pt=num(s.pt,-9,99);G.pt0=num(s.p0,0,99);G.score=fl(s.sc);G.clock=num(s.ck,0,1300);const hf=s.hf===2?2:1;if(hf!=G.half){G.half=hf;camS=hf==2?-1:1;snapCam=true}G.add=arr(s.ad).map(v=>num(v,0,9));G.gs=-num(s.gs,-1,1);G.lastG=s.lg?0:1;G.cr=!!s.cr;G.ch=fl(s.ch);G.gm=txt(s.gm,80);
 const lk=arr(s.lk),nk=lk.length?mp1(lk[0],['throw','corner','fk','pen','gk']):'';if(nk&&!G.lock&&nk!='throw')snapCam=true;G.lock=nk?{k:nk,t:lk[1]?0:1}:null;
 const ro=txt(s.ro,22);if(ro.length==22&&ro!=NET.ros){NET.ros=ro;for(let i=0;i<22;i++){const p=P[mi(i)],id=BA[ro[i]];if(p&&p.id!=id&&G.bench[p.t].includes(id)){swapIn(p.t,p.i,id,1);G.subq=G.subq.filter(q=>q[1]!=p.i&&q[2]!=id)}}}
 const tf=Object.keys(FORMS)[s.tf];if(tf&&tf!=TC[1].f)setTactic(1,{...TC[1],f:tf});if(['sun','cloud','rain','snow','fog'].includes(s.wx))ENV.wx=s.wx;G.rdy=[0,0];
 const ks=Object.keys(G.st).filter(q=>Array.isArray(G.st[q]));arr(s.sx).forEach((v,i)=>{if(ks[i])G.st[ks[i]]=fl(v)});
 G.go=arr(s.go).slice(0,14).map(q=>[q[0]?0:1,esc(txt(q[1],18)),num(q[2],0,90),!!q[3],'']);G.cards=arr(s.ca).slice(0,8).map(q=>[num(q[0],0,90),q[1]?0:1,esc(txt(q[2],18)),q[3]?1:0]);
 const cd=RFf[0].card;cd.visible=!!s.cd;if(s.cd)cd.material.color.set(s.cd==2?'#e0141e':'#ffd400');
 G.cel=mi(s.ce)<0?null:{p:P[mi(s.ce)]};const rp=arr(s.rp);if(rp.length){const n={gs:-num(rp[0],-1,1),ang:rp[1]?1:0,sd:-num(rp[2],-1,1,1)};if(!G.rp||G.rp.ang!=n.ang){snapCam=true;swipe()}G.rp=n}else G.rp=null;
 if(ph!=old){G.phase=ph;hk='';if(old=='intro'){$('intro').hidden=true;$('hud').classList.remove('in');setTimeout(()=>tifo.visible=false,2500);chant(0);snapCam=true;FAN.th=FAN.ta=.12}
  if(old=='replay'){$('rep').hidden=true;snapCam=true;for(const f of F)f.first=1}if(ph=='replay'){$('rpl').textContent=txt(s.rl,40);$('rep').hidden=false;$('msg').hidden=$('com').hidden=true;for(const f of F)f.first=1}
  if(ph=='rewind'){$('vhs').hidden=false;$('msg').hidden=$('toast').hidden=$('com').hidden=true}if(old=='rewind'){$('vhs').hidden=true;flash();paintAds(G.me,G.op)}
  if(ph=='half'){aim.on=false;matchPanel('half')}if(old=='half'&&page=='match')closePanel();if(ph=='ready'){snapCam=true;pch.on=0;aim.on=false}
  if(ph=='goal'&&old!='replay'){goalFx(G.lastG,B.x);goalSay(G.lastG,G.gm)}if(ph=='end')guestEnd(s)}
 if(ph=='rewind'){const r=num(s.ri,0,1);$('vt').textContent='−'+((1-r)*num(s.rh,0,150)/30).toFixed(1).replace('.',',')+' s';$('vb').style.setProperty('--p',r*100+'%')}
 for(const e of arr(s.ev).slice(0,12)){if(!Array.isArray(e)||!isNum(e[0])||e[0]<=NET.es)continue;NET.es=e[0];const[,q,a,b,d]=e;if(q=='s')say(txt(a,40),txt(b,80),num(d,.3,5,1.7));if(q=='t')toast(txt(a,120),num(b,.5,8,3));if(q=='c'&&typeof a=='string')showCom(txt(a,160),num(b,1,5,1));if(q=='x'&&SX[a]){sfx[SX[a]](isNum(b)?b:undefined);if(SX[a]=='slide'||SX[a]=='tackle')turf(B.x,B.z,8,3)}if(q=='r'&&CRK.includes(a))crowdL(SWP[a]||a)}}
function guestEnd(s){const e=s.en||{},id=new Map();for(const p of[...P,...(G.out||[])])id.set(p.t+':'+p.id,p);const l=arr(e.r).slice(0,40).map(q=>{const p=id.get((q[0]?0:1)+':'+q[1]);if(p){p.rt=num(q[2],0,2000,600)/100;p.gl=num(q[3],0,30)}return p});G.mvp=l[e.m]||P[9];const w=winner();endFx(w);settle(w)}
function guestGhost(s){const g=arr(s.gh);if(g.length!=4||typeof g[3]!='string'){if(ghost){smoke(ghost.x,1,ghost.z,'#cfefff',3);world.remove(ghost.f.o);ghost=null}return}const t=g[0]?0:1,o=rd(g[3]);if(!ghost){const src=P[t*N+floor(num(g[1],0,N-1))],f=figure(src.tm,src.m,{res:.25});f.sm.material=ghostMat(t?'#ff5a7a':'#9fe8ff');f.sm.castShadow=false;ghost={t,i:src.i,f,tm:src.tm,m:src.m,fit:90}}Object.assign(ghost,o,{k:0,tr:{length:num(g[2],0,9)*20}})}
/* płynny obraz: stan sprzed ~90 ms między dwiema paczkami, a własny zawodnik lekko wyprzedza sieć */
function guestTick(dr){const bf=NET.buf;if(pch.on){pch.t+=dr;if(B.own!=ctrl||!live())pch.on=0;else if(pch.t>.85)pressP(0,pch.k)}if(aim.on){aim.t+=dr;aim.dx+=((keys.e?1:0)-(keys.q?1:0))*dr*150;if(B.own!=ctrl||!live())aim.on=false;else if(aim.t>1.15)relS()}
 if(!bf.length){if(G.phase=='intro')G.pt=max(.1,G.pt-dr);return}const rt=performance.now()-NET.off-(NET.dly||90);let i=bf.length-1;while(i>0&&bf[i].t>rt)i--;const a=bf[i],b=bf[i+1];
 for(let j=0;j<=i;j++)if(!bf[j].done){bf[j].done=1;guestApply(bf[j]);if(G.net!='g')return}if(i>1)bf.splice(0,i-1);
 const s=a.s,k=b?clamp((rt-a.t)/max(1,b.t-a.t),0,1):0,ex=b?0:clamp((rt-a.t)/1000,0,.12),el=clamp((rt-a.t)/1000,0,.3),mix=(o,u,v,q)=>{const far=v&&hypot(v.x-u.x,v.z-u.z)>3;Object.assign(o,u);if(v&&!far){o.x=lerp(u.x,v.x,k);o.z=lerp(u.z,v.z,k);o.rot=u.rot+wrap(v.rot-u.rot)*k;o.ph=u.ph+wrap(v.ph-u.ph)*k;o.vx=lerp(u.vx,v.vx,k);o.vz=lerp(u.vz,v.vz,k)}else if(ex&&G.phase=='play'){o.x+=u.vx*ex;o.z+=u.vz*ex}if(u.an)o.at=u.at+el;if(v&&!far){const tn=wrap(v.rot-u.rot)/max(.02,(b.t-a.t)/1000);o.av=lerp(o.av||0,tn,min(1,dr*8))}};
 P.forEach((p,j)=>{mix(p,a.p[j],b&&b.p[j]);p.ad=p.an=='fall'?1.7:p.an=='hurt'?9:0});RF.forEach((r,j)=>mix(r,a.r[j],b&&b.r[j]));
 const u=a.b,v=b&&b.b,jump=v&&hypot(v[0]-u[0],v[2]-u[2])>4;[B.x,B.y,B.z,B.vx,B.vy,B.vz]=v&&!jump?u.map((q,j)=>lerp(q,v[j],k)):u;if(ex&&G.phase=='play'){B.x+=B.vx*ex;B.z+=B.vz*ex}B.w=[...a.w];B.own=P[mi(s.ow)]||null;const c=P[mi(s.gc)];if(c!=ctrl){ctrl=c||ctrl;NET.px=NET.pz=0;hk=''}guestGhost(s);
 /* przewidywanie ruchu */if(ctrl){const q=ctrl,on=G.phase=='play'&&!G.lock&&!q.an&&!(q.dodge>0)&&!q.limp,m=hypot(pad.x,pad.z),own=B.own==q,sp=own?6.6:7.2,f=on?.17:0;let tx=(pad.x*sp-q.vx)*f,tz=(pad.z*sp-q.vz)*f;if(m<.12&&!own)tx=tz=0;const h=1-exp(-dr*9);NET.px+=(tx-NET.px)*h;NET.pz+=(tz-NET.pz)*h;q.x+=NET.px;q.z+=NET.pz;if(own&&!(q.hold>0)){B.x+=NET.px;B.z+=NET.pz}if(on&&m>.3&&!q.jk){q.rot+=wrap(atan2(pad.x,pad.z)-q.rot)*.35}}
 ENV.h=lerp(ENV.h0,ENV.h1,clamp(G.clock/G.len,0,1));if(live()){const q=-B.z/HL;FAN.th=lerp(FAN.th,.07+max(0,q-.35)*.42,dr*2);FAN.ta=lerp(FAN.ta,.07+max(0,-q-.35)*.42,dr*2)}
 if(['goal','replay'].includes(G.phase)&&abs(B.z)>HL+1.1&&hypot(B.vx,B.vz)>3){const g=goals[B.z<0?1:0];if(abs(B.x-g.x)<g.w/2)g.hit(B.x,B.y,B.z,3)}}

/* ---------- wysyłanie i pilnowanie łącza ---------- */
function netTick(dr){const now_=performance.now(),quiet=now_-NET.rx;if(!NET.room||!NET.cfg)return;
 if(NET.role=='h'){if((NET.t-=dr)<=0){NET.t=.038;if(G.phase!='end'||(NET.fin=(NET.fin||0)+1)<50){const s=hostState();if(NET.n<60||NET.n%25==0)s.cfg=NET.cfg;while(JSON.stringify(s).length>3300&&(s.ev.length||s.go.length)){if(s.ev.length>2)s.ev=s.ev.slice(-2);else if(s.go.length)s.go=s.go.slice(1);else s.ev=[]}netPub({s})}}
  if(G.phase!='end'){if(!NET.away&&(quiet>6000||NET.left&&now_-NET.left>3000)){NET.away=true;R2.pad.x=R2.pad.z=0;R2.aim.on=false;toast('Rywal się rozłączył, gra za niego komputer',4)}}else NET.away=false}
 else{if((NET.t-=dr)<=0){NET.t=.038;netPub({g:{id:NET.cfg.id,k:++NET.n,i:[r2(pad.x),r2(pad.z),+hold2.press,+hold2.gk,+aim.on],q:NET.q}})}guestTick(dr);
  const e=$('lag'),w=G.net=='g'&&G.phase!='end'&&quiet>1500;if(w!=!e.hidden){e.hidden=!w;e.textContent='Czekam na rywala…'}if(w&&quiet>20000)netLost('Rywal wyszedł z meczu.')}}

/* ---------- ekran 1 na 1 ---------- */
function netPage(soft){if(soft&&page!='net')return;if(G.mode=='match'&&!soft&&G.net)return;page='net';tab(0);const a=NET,c=S.team,row=(k,q)=>`<div class="tm">${q?`<button data-a="nme:-1" aria-label="Poprzednia">${ic('l')}</button>`:''}<div>${crestImg(k,76)}<span class="who">${q?'Ty':'Rywal'}</span><b>${TEAMS[k].n}</b></div>${q?`<button data-a="nme:1" aria-label="Następna">${ic('r')}</button>`:''}</div>`;let h;
 if(!a.role)h=`<h2>1 na 1</h2>${a.err?`<p class="er" role="alert">${esc(a.err)}</p>`:''}<div class="solo">${row(c,1)}</div>${btn('nhost','Stwórz pokój')}<form class="jn" id="jn"><label for="jc">Masz kod od znajomego?</label><div><input id="jc" inputmode="numeric" autocomplete="off" maxlength="5" pattern="[0-9]*" placeholder="Kod"><button class="big w" type="submit">Dołącz</button></div></form>${WEB?'<p>Znajomy wchodzi na ten sam adres i wpisuje kod. Możesz mu też wysłać link do pokoju.</p>':'<p>Znajomy musi mieć konto Claude i dostęp do tej gry. Zaproś go przyciskiem poniżej albo przez Udostępnij, podając jego e-mail.</p>'+INV}`;
 else if(a.st=='open')h=`<h2>1 na 1</h2><p class="ct">Łączę…</p>${btn('nstop','Anuluj','w')}`;
 else{const duo=`<div class="duo">${row(c,1)}<em>kontra</em>${a.opp?row(a.opp.k,0):`<div class="tm"><div class="wt"><b>Czekam na rywala</b></div></div>`}</div>`;
  h=a.role=='h'?`<h2>Twój pokój</h2><div class="cod"><small>Podaj ten kod znajomemu</small><b>${a.code}</b></div>${duo}${a.opp?btn('ngo','Rozpocznij mecz'):INV}${seg('Długość meczu','len',['4 min','6 min','10 min'],S.len)}${seg('Pora dnia','tod',TOD,S.tod)}${seg('Pogoda','wx',WX,S.wx)}${btn('nstop','Zamknij pokój','w')}`:`<h2>Pokój ${a.code}</h2>${duo}<p class="ct">${a.opp?'Połączono. Mecz zacznie gospodarz.':'Szukam pokoju…'}</p>${btn('nstop','Wyjdź','w')}`}
 panel(h,{keep:soft});const f=$('jn');if(f)f.onsubmit=e=>{e.preventDefault();const v=$('jc').value.replace(/\D/g,'');if(v.length!=5){toast('Kod ma 5 cyfr',2);$('jc').focus();return}$('jc').blur();audio();netOpen('g',v)}}
const INV=WEB?`<button class="big w" data-a="nlink">${navigator.share?'Wyślij link znajomemu':'Skopiuj link do pokoju'}</button>`:`<claude-share><button type="button" class="big w">Zaproś znajomego do gry</button></claude-share>`;
const NETACT={nhost:()=>netOpen('h',String(10000+floor(rnd()*90000))),nlink:async()=>{const url=location.origin+location.pathname+'?k='+NET.code;try{if(navigator.share)await navigator.share({title:'Cofka FC',text:'Zagraj ze mną mecz 1 na 1. Kod: '+NET.code,url});else{await navigator.clipboard.writeText(url);toast('Link skopiowany',2)}}catch(e){if(!e||e.name!='AbortError')toast('Nie udało się wysłać. Podaj kod '+NET.code,4)}},nstop:()=>{netLeave();NET.err='';netPage()},ngo:()=>{NET.fin=0;netStart()},
 nme:v=>{S.team=(S.team+ +v+7)%7;save();hero();menuTxt();if(NET.room)netPub({card:netCard()});netPage(1)},
 lobby:()=>{const keep=NET.room&&NET.peer&&!NET.left;G.net=null;NET.cfg=null;NET.fin=0;if(NET.role=='h')netPub({s:null});home();if(!keep){netLeave();NET.err='Rywal już wyszedł.'}else NET.st='ok';netPage()}};
