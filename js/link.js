/* link.js: połączenie dwóch telefonów poza Claude (Vercel).
   Telefony poznają się przez przekaźnik api/ws, a potem rozmawiają wprost ze sobą (WebRTC).
   Gdy sieć na to nie pozwala, gra idzie dalej przez przekaźnik, a w ostateczności przez publiczne serwery MQTT.
   Pokój ma te same metody co pokój z Claude: presence, onPeers, leave. */
const WEB=!window.claude;
const MQS=window.__mq||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
function mqtt(url,topic,onUp,onMsg){
 const te=new TextEncoder(),td=new TextDecoder(),str=s=>{const b=te.encode(s);return[b.length>>8,b.length&255,...b]},pk=(h,b)=>{const l=[];let n=b.length;do{let d=n%128;n=n>>7;l.push(n?d|128:d)}while(n);return new Uint8Array([h,...l,...b])};
 let w=null,up=false,dead=false,buf=new Uint8Array(0),tm=0,back=1000;
 const open=()=>{if(dead)return;buf=new Uint8Array(0);let s;try{s=new WebSocket(url,'mqtt')}catch(e){return}w=s;s.binaryType='arraybuffer';
  s.onopen=()=>s.send(pk(0x10,[...str('MQTT'),4,2,0,40,...str('gf'+Math.random().toString(36).slice(2,14))]));
  s.onmessage=e=>{const a=new Uint8Array(e.data),j=new Uint8Array(buf.length+a.length);j.set(buf);j.set(a,buf.length);buf=j;
   for(;;){if(buf.length<2)return;let n=0,m=1,i=1,d;do{if(i>=buf.length)return;d=buf[i++];n+=(d&127)*m;m*=128}while(d&128&&i<5);if(buf.length<i+n)return;const t=buf[0]>>4,b=buf.slice(i,i+n);buf=buf.slice(i+n);
    if(t===2&&b[1]===0)s.send(pk(0x82,[0,1,...str(topic),0]));else if(t===9){up=true;back=1000;onUp()}else if(t===3){const L=(b[0]<<8)+b[1];try{onMsg(JSON.parse(td.decode(b.slice(2+L))))}catch(x){}}}};
  s.onclose=()=>{if(w!==s)return;up=false;if(!dead){setTimeout(open,back);back=Math.min(15000,back*2)}};s.onerror=()=>{}};
 open();tm=setInterval(()=>{if(up)try{w.send(new Uint8Array([0xc0,0]))}catch(e){}},25000);
 return{pub(t,m){if(up&&w.readyState===1)try{w.send(pk(0x30,[...str(t),...te.encode(m)]))}catch(e){}},close(){dead=true;clearInterval(tm);setTimeout(()=>{try{w.close()}catch(e){}},300)}}}
function webRoom(code,role){return new Promise((ok,no)=>{
 const me=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join(''),L=new Set(),ps=new Map(),t0=Date.now();let mine=Object.freeze({}),n=0,dead=false,dirty=false,ready=false,ws=null,wsUp=false,wsAt=0,back=500,wsT=0,mq=[],mqLast=0,mqBest=null,hb=0,slow=0,calm=0,q=0,sec=location.protocol=='https:'?'wss://':'ws://';
 const go=()=>{if(!ready&&!dead){ready=true;ok(api)}},snap=(id,pr)=>Object.freeze({peer:id,by:null,isMe:id==me,sameTab:id==me,kind:'viewer',guest:false,presence:pr});let self=snap(me,mine);
 const peers=()=>[self,...[...ps.values()].filter(p=>p.s).map(p=>p.s)],fire=()=>{if(q||dead)return;q=1;setTimeout(()=>{q=0;if(dead)return;const c={peers:peers()};for(const f of L)f(c)},0)};
 const direct=p=>p.dc&&p.dc.readyState=='open';
 /* przekaźniki */
 const openWs=()=>{if(dead||ws)return;let s;try{s=new WebSocket(sec+location.host+'/api/ws?c='+code+'&p='+me)}catch(e){return}ws=s;s.onopen=()=>{wsUp=true;back=500;go();hello()};s.onmessage=e=>{if(typeof e.data=='string')rx(e.data,'w')};s.onclose=()=>{if(ws!==s)return;ws=null;wsUp=false;clearTimeout(wsT);if(!dead&&!calm)wsT=setTimeout(openWs,back=Math.min(8000,back*2))};s.onerror=()=>{}};
 const openMq=()=>{if(dead||mq.length)return;mq=MQS.map(u=>{const c=mqtt(u,'goodfutball/v1/'+code,()=>{go();hello()},m=>{mqBest=c;rx(m,'m')});return c})};
 const shut=()=>{clearTimeout(wsT);const s=ws;ws=null;wsUp=false;if(s)try{s.close()}catch(e){}mq.forEach(c=>c.close());mq=[];mqBest=null};
 const pack=(k,x)=>JSON.stringify({p:me,n:++n,k,...x}),relay=(s,all)=>{const w=ws&&wsUp&&ws.readyState==1;if(w)ws.send(s);if(all||!w||Date.now()-wsAt>4000){const t='goodfutball/v1/'+code;if(all||!mqBest)mq.forEach(c=>c.pub(t,s));else mqBest.pub(t,s)}};
 const hello=()=>relay(pack('p',{d:mine,h:1}),1);
 /* odbiór: numer wiadomości chroni przed powtórkami i starym stanem */
 function rx(t,via,own){if(dead)return;let m=t;if(typeof t=='string'){if(t.length>16000)return;try{m=JSON.parse(t)}catch(e){return}}if(!m||typeof m!='object'||typeof m.p!='string'||!/^[0-9a-f]{16}$/.test(m.p)||m.p==me||!Number.isFinite(m.n)||m.to&&m.to!=me)return;if(own&&m.p!=own)return;
  let p=ps.get(m.p);if(!p){if(ps.size>5)return;ps.set(m.p,p={id:m.p,n:0,s:null,at:0,pc:null,dc:null,try:0,tryAt:0})}const now=Date.now();p.at=now;if(via=='w')wsAt=now;if(via=='m')mqLast=now;
  if(m.k=='l'){hang(p);ps.delete(p.id);fire();return}
  if(m.k=='o'&&typeof m.d=='string'){answer(p,m.d,m.i);return}if(m.k=='a'&&typeof m.d=='string'){if(p.pc&&p.oid===m.i&&p.pc.signalingState=='have-local-offer')p.pc.setRemoteDescription({type:'answer',sdp:m.d}).catch(()=>{});return}
  if(m.k!='p'||m.n<=p.n||!m.d||typeof m.d!='object')return;p.n=m.n;p.s=snap(p.id,Object.freeze(m.d));if(m.h&&via!='d')hbSoon();fire()}
 const hbSoon=()=>{hb=Math.max(hb,Date.now()-1700)};
 /* połączenie bezpośrednie: zaczyna gość */
 const hang=p=>{const c=p.pc;p.pc=p.dc=null;if(c)try{c.close()}catch(e){}};
 const gather=c=>new Promise(r=>{if(c.iceGatheringState=='complete')return r();const t=setTimeout(r,1800);c.addEventListener('icegatheringstatechange',()=>{if(c.iceGatheringState=='complete'){clearTimeout(t);r()}})});
 const mkPc=p=>{hang(p);const c=new RTCPeerConnection({iceServers:ICE});p.pc=c;c.onconnectionstatechange=()=>{if(p.pc===c&&(c.connectionState=='failed'||c.connectionState=='closed')){hang(p);wake()}};return c};
 const useDc=(p,c,d)=>{d.onopen=()=>{if(p.pc!==c)return;p.dc=d;p.at=Date.now();p.try=0;dirty=true};d.onmessage=e=>{if(p.pc===c&&typeof e.data=='string')rx(e.data,'d',p.id)};d.onclose=()=>{if(p.pc===c){hang(p);wake()}}};
 async function offer(p){p.try++;p.tryAt=Date.now();try{const c=mkPc(p);useDc(p,c,c.createDataChannel('g',{ordered:false,maxRetransmits:0}));await c.setLocalDescription(await c.createOffer());await gather(c);if(dead||p.pc!==c)return;p.oid=me.slice(0,4)+p.tryAt;relay(pack('o',{to:p.id,d:c.localDescription.sdp,i:p.oid}),1)}catch(e){hang(p)}}
 async function answer(p,sdp,id){if(role!='h'||p.aid===id)return;p.aid=id;try{const c=mkPc(p);c.ondatachannel=e=>useDc(p,c,e.channel);await c.setRemoteDescription({type:'offer',sdp});await c.setLocalDescription(await c.createAnswer());await gather(c);if(dead||p.pc!==c)return;relay(pack('a',{to:p.id,d:c.localDescription.sdp,i:id}),1)}catch(e){hang(p)}}
 const wake=()=>{if(dead)return;calm=0;back=500;openWs();hello()};
 const fast=setInterval(()=>{if(!dirty)return;const all=[...ps.values()].filter(p=>p.s),far=!all.length||all.some(p=>!direct(p)),now=Date.now(),viaWs=wsUp&&now-wsAt<4000;for(const p of all)if(direct(p)&&p.dc.bufferedAmount<60000)try{p.dc.send(pack('p',{d:mine}))}catch(e){}
  if(far){if(!viaWs&&now-slow<95)return;slow=now;relay(pack('p',{d:mine}))}dirty=false},34);
 /* co chwilę: podtrzymanie, porządki, wybór drogi */
 const tick=setInterval(()=>{const now=Date.now(),all=[...ps.values()];if(now-hb>1900){hb=now;const s=pack('p',{d:mine});for(const p of all)if(direct(p))try{p.dc.send(s)}catch(e){}if(!calm)relay(pack('p',{d:mine}),1)}
  for(const p of all){if(direct(p)&&now-p.at>4000){hang(p);wake()}if(now-p.at>(p.s?9000:20000)){hang(p);ps.delete(p.id);fire()}}
  const live=all.filter(p=>p.s);if(role=='g'&&window.RTCPeerConnection)for(const p of live){const d=p.s.presence;if(d.r=='h'&&d.w==me&&!direct(p)&&now-p.tryAt>(p.try<3?6000:25000))offer(p)}
  if(!mq.length&&!calm&&(now-t0>(role=='h'?4000:2500)&&!live.length||!wsUp&&now-t0>2500))openMq();
  if(live.length&&live.every(direct)){if(!calm)calm=now;else if(calm>1&&now-calm>8000){shut();calm=1}}else if(calm){wake()}},300);
 const api={peers,presence:async o=>{const m={...mine};for(const k in o)if(o[k]===null)delete m[k];else m[k]=o[k];mine=Object.freeze(m);self=snap(me,mine);if('r' in o||'w' in o||'card' in o)hbSoon();dirty=true},onPeers:f=>{L.add(f);fire();return()=>L.delete(f)},
  leave:async()=>{if(dead)return;const s=pack('l',{});for(const p of ps.values())if(direct(p))try{p.dc.send(s)}catch(e){}relay(s,1);dead=true;clearInterval(fast);clearInterval(tick);L.clear();setTimeout(()=>{for(const p of ps.values())hang(p);shut()},300)},how:()=>{const l=[...ps.values()].filter(p=>p.s);return l.length&&l.every(direct)?'p2p':wsUp&&Date.now()-wsAt<4000?'ws':'mqtt'}};
 addEventListener('pagehide',()=>api.leave(),{once:true});openWs();setTimeout(()=>{if(!ready){api.leave();no(new Error('offline'))}},11000)})}
