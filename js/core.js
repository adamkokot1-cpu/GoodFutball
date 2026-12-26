'use strict';
/* core.js: narzędzia, drużyny, zawodnicy, formacje, zapis gry */
const $=i=>document.getElementById(i);
const{sin,cos,abs,min,max,hypot,random:rnd,PI,exp,sign,floor,atan2,sqrt,round}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,wrap=a=>atan2(sin(a),cos(a));
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hsh=(a,b)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)};
const pickOf=a=>a[floor(rnd()*a.length)];
const onC=c=>{const v=parseInt(c.slice(1),16);return(v>>16)*.3+(v>>8&255)*.59+(v&255)*.11>150?'#111214':'#ffffff'};

/* boisko w metrach gry: x w poprzek, z wzdłuż; drużyna 0 atakuje w stronę -z */
const HW=26,HL=40,GH=2.44,GW=7.4,BR=.2,BXW=15.5,BXD=12.5,PSP=8.6,N=11,SQ=18,dirOf=t=>t?1:-1;

const TEAMS=[
 {n:'Zryw Gęsiniec',a:'ZRY',c:'#f2600c',d:'#ffffff',sp:1.02,sh:1,df:1,f:'4-3-3',st:0,sym:'wing'},
 {n:'Wicher Kłosów',a:'WIC',c:'#ffc800',d:'#15161a',sp:1.07,sh:.92,df:.95,f:'4-3-3',st:4,sym:'wind'},
 {n:'Ogrodnik Zalipie Dolne',a:'OGR',c:'#0b7a3e',d:'#ffffff',sp:.97,sh:1.02,df:1.15,f:'5-3-2',st:5,sym:'leaf'},
 {n:'Flota Rybno Małe',a:'FLO',c:'#38a3e0',d:'#0d2347',sp:1.05,sh:1,df:.92,f:'4-2-3-1',st:1,sym:'wave'},
 {n:'Budowlani Cegielnia',a:'BUD',c:'#c8141e',d:'#ffffff',sp:.93,sh:1.15,df:1.2,f:'4-4-2',st:2,sym:'brick'},
 {n:'Iskra Piaski Nowe',a:'ISK',c:'#3b2a8c',d:'#ffd84a',sp:1,sh:1.1,df:.95,f:'3-5-2',st:3,sym:'bolt'},
 {n:'Halny Regle',a:'HAL',c:'#f7f8fa',d:'#1746b0',sp:1.04,sh:.98,df:1.02,f:'4-4-2',st:4,sym:'peak'},
 {n:'Rewers Wsteczna',a:'REW',c:'#17181c',d:'#e0133c',sp:1.05,sh:1.08,df:1.1,f:'4-2-3-1',st:3,sym:'loop'}];
TEAMS.forEach((t,i)=>t.k=i);
const accent=t=>t.c=='#f7f8fa'||t.c=='#ffffff'?t.d:t.c;

/* formacje: [x, wysokość, rola, linia: 0 br, 1 obrona, 2 pomoc, 3 atak] */
const BK4=[[-17,-21,'LO',1],[-6,-24.5,'ŚO',1],[6,-24.5,'ŚO',1],[17,-21,'PO',1]],G1=[0,-38.8,'BR',0];
const FORMS={
 '4-3-3':[G1,...BK4,[0,-13,'DP',2],[-9,-5,'ŚP',2],[9,-5,'ŚP',2],[-18,9,'LS',3],[0,13,'N',3],[18,9,'PS',3]],
 '4-4-2':[G1,...BK4,[-6,-9,'ŚP',2],[6,-9,'ŚP',2],[-18,-1,'LP',2],[18,-1,'PP',2],[-5,12,'N',3],[5,12,'N',3]],
 '4-2-3-1':[G1,...BK4,[-6,-13,'DP',2],[6,-13,'DP',2],[-17,3,'LP',2],[0,2,'OP',2],[17,3,'PP',2],[0,14,'N',3]],
 '3-5-2':[G1,[-11,-23,'ŚO',1],[0,-25,'ŚO',1],[11,-23,'ŚO',1],[-20,-7,'LP',2],[20,-7,'PP',2],[0,-13,'DP',2],[-8,-4,'ŚP',2],[8,-4,'ŚP',2],[-5,12,'N',3],[5,12,'N',3]],
 '5-3-2':[G1,[-20,-19,'LO',1],[-9,-24,'ŚO',1],[0,-25.5,'ŚO',1],[9,-24,'ŚO',1],[20,-19,'PO',1],[0,-12,'DP',2],[-9,-5,'ŚP',2],[9,-5,'ŚP',2],[-5,10,'N',3],[5,10,'N',3]]};
/* style gry: skłonność do podań, prostopadłych, skrzydeł, długich piłek i tempo decyzji */
const STYLES=[
 {n:'Zrównoważony',pas:1,thr:1,wide:1,lng:1,tmp:1,def:{pr:1,ln:1,w:1}},
 {n:'Posiadanie',pas:1.35,thr:.8,wide:.9,lng:.4,tmp:.85,def:{pr:1,ln:2,w:2}},
 {n:'Kontratak',pas:.85,thr:1.6,wide:1,lng:1.5,tmp:1.35,def:{pr:0,ln:0,w:1}},
 {n:'Wysoki pressing',pas:1,thr:1.2,wide:1,lng:.8,tmp:1.25,def:{pr:2,ln:2,w:1}},
 {n:'Gra skrzydłami',pas:1,thr:.9,wide:1.8,lng:1.1,tmp:1.05,def:{pr:1,ln:1,w:2}},
 {n:'Niski blok',pas:.8,thr:1.1,wide:.9,lng:1.7,tmp:.95,def:{pr:0,ln:0,w:0}}];
const MENT=['Obrona','Ostrożnie','Równowaga','Ofensywnie','Atak'];

const NM=['Nowak','Zieliński','Wrona','Kubiak','Lis','Mazurek','Sikora','Bąk','Duda','Gajda','Pawlak','Kozioł','Urban','Szulc','Wilk','Rybak','Tomala','Czajka','Jeleń','Kania','Marzec','Olszak','Pietras','Sowa','Banaś','Cygan','Drozd','Gołąb','Hajduk','Jurek','Klimek','Łuczak','Mucha','Niemiec','Orzech','Polak','Rogala','Stec','Turek','Zając'];
const MPOS=['BR','LO','ŚO','ŚO','PO','DP','ŚP','ŚP','LS','N','PS','BR','ŚO','PO','DP','OP','LS','N'];
const MNUM=[1,3,4,5,2,6,8,10,11,9,7,12,14,15,16,17,18,19];
const GRP={BR:0,LO:1,ŚO:1,PO:1,DP:2,ŚP:2,OP:2,LP:2,PP:2,LS:3,PS:3,N:3};
const manC={};
function man(k,i){const key=k*100+i;if(manC[key])return manC[key];const t=TEAMS[k],q=n=>hsh(k*13+i,n)*14-7,g=GRP[MPOS[i]],b=i>10?-4:0,f=g==3?6:g==2?1:-6,c=v=>round(clamp(v+b,46,95)),
 pac=c(74+(t.sp-1)*170+(g==3?6:0)+q(1)),sho=c(70+(t.sh-1)*70+f+q(2)),pas=c(72+(g==2?5:0)+q(3)),def=c(68+(t.df-1)*60-f*1.4+q(4)),sta=c(74+(g==2?6:0)+q(6)),gkp=c(73+(t.df-1)*40+q(5)*.6);
 return manC[key]={id:i,nm:NM[(k*7+i*3)%40],pos:MPOS[i],num:MNUM[i],pac,sho,pas,def,sta,gkp,h:.965+hsh(k*31+i,8)*.07+(MPOS[i]=='ŚO'||g==0?.025:0),
  o:round(g==0?gkp:g==1?def*.6+pac*.2+pas*.2:g==2?pas*.5+sho*.2+def*.15+pac*.15:sho*.5+pac*.35+pas*.15)}}
/* dopasowanie do pozycji: ta sama rola 1, ta sama linia .96, inna .87 */
const fitPos=(role,m)=>role==m.pos?1:(GRP[role]==0)!=(GRP[m.pos]==0)?.55:GRP[role]==GRP[m.pos]||role=='LP'&&m.pos=='LS'||role=='PP'&&m.pos=='PS'?.96:.87;
const slotOvr=(k,id,role)=>round(man(k,id).o*fitPos(role,man(k,id)));

/* zapis: te same klucze co wcześniej, nowe pola mają wartości domyślne */
let S={team:0,diff:1,len:0,ev:true,mute:false,cup:null,trophies:0,liga:null,coins:0,up:{sp:0,sh:0,gk:0,vh:0},hat:0,hats:[0,1],style:0,cam:0,gfx:0,com:1,vol:1,
 tac:{f:'4-3-3',st:0,m:2,pr:1,ln:1,w:1},sq:{},con:{},opp:1,tod:0,wx:0,inj:1};
try{Object.assign(S,JSON.parse(localStorage.getItem('cofka')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('cofka',JSON.stringify(S))}catch(e){}};
const real=()=>S.style==0||!!G.net;
/* rozwój klubu nie działa w meczu 1 na 1, żeby szanse były równe */
const UP=k=>G.net?0:S.up[k];

/* kondycja i urazy między meczami */
const con=k=>S.con[k]||(S.con[k]=[...Array(SQ)].map(()=>[100,0]));
const fitOf=(k,id)=>con(k)[id][0],injOf=(k,id)=>con(k)[id][1];
function autoXI(k,f,own){const sl=FORMS[f],left=[...Array(SQ).keys()].filter(i=>!own||!injOf(k,i)),out=[];const val=(i,r)=>man(k,i).o*fitPos(r,man(k,i))*(own?.8+.2*fitOf(k,i)/100:1);
 sl.forEach((s,j)=>{let b=0,v=-1;left.forEach((i,n)=>{const q=val(i,s[2])+(man(k,i).pos==s[2]?3:0);if(q>v){v=q;b=n}});out[j]=left.splice(b,1)[0]});
 return[...out,...[...Array(SQ).keys()].filter(i=>!out.includes(i))]}
function squad(k){let a=S.sq[k];if(!a||a.length!=SQ||new Set(a).size!=SQ)a=S.sq[k]=autoXI(k,S.tac.f,1);return a}
/* kontuzjowany w jedenastce przed meczem: wchodzi najlepszy zmiennik */
function fixXI(k){const a=squad(k);for(let j=0;j<N;j++)if(injOf(k,a[j])){const r=FORMS[S.tac.f][j][2];let b=-1,v=-1;for(let q=N;q<SQ;q++)if(!injOf(k,a[q])){const o=slotOvr(k,a[q],r);if(o>v){v=o;b=q}}if(b>0)[a[j],a[b]]=[a[b],a[j]]}return a}
const ovrXI=(k,ids,f)=>round(ids.slice(0,N).reduce((a,id,j)=>a+slotOvr(k,id,FORMS[f][j][2]),0)/N);
const ovr=k=>k==S.team?ovrXI(k,squad(k),S.tac.f):ovrXI(k,cpuXI(k),TEAMS[k].f);
const cpuC={},cpuXI=k=>cpuC[k]||(cpuC[k]=autoXI(k,TEAMS[k].f));
const lineAvg=(k,g)=>{const ids=k==S.team?squad(k):cpuXI(k),f=FORMS[k==S.team?S.tac.f:TEAMS[k].f];let a=0,n=0;f.forEach((s,j)=>{if(g==1?s[3]<2:s[3]==g){a+=slotOvr(k,ids[j],s[2]);n++}});return round(a/n)};

const DIFF=[{n:'Łatwy',sp:.86,st:.75,gk:.82,re:.3,dec:.62,err:1.5},{n:'Średni',sp:.95,st:1,gk:.93,re:.22,dec:.82,err:1},{n:'Trudny',sp:1,st:1.25,gk:1.03,re:.15,dec:1,err:.7}];
const LENS=[240,360,600];
const UPS={sp:['Szybkość','Cały zespół szybszy o 2%'],sh:['Siła strzału','Mocniejsze uderzenia'],gk:['Bramkarz','Większy zasięg interwencji'],vh:['Kondycja','Zawodnicy męczą się wolniej']};
const HATS=[['Bez nakrycia',0],['Czapka zimowa',0],['Pachołek',60],['Wiadro',90],['Śmigło',130],['Korona',220]];
const TOD=['Losowa','Dzień','Zachód słońca','Noc'],WX=['Losowa','Pogodnie','Pochmurno','Deszcz','Śnieg','Mgła'];
/* tryb szalony */
const POW=[['Stado gęsi','przebiega po rywalach'],['Trąba powietrzna','porywa obrońców'],['Ogórek','zastawia bramkę'],['Powódź','spowalnia rywali'],['Betonowa piłka','przewraca każdego'],['Skrót','przenosi pod bramkę'],['Halny','spycha rywali'],['Pauza','zatrzymuje rywali']];
const EV={tilt:{n:'Boisko się przechyla',t:12},ice:{n:'Lód na murawie',t:12},big:{n:'Za duża piłka',t:13},moon:{n:'Słaba grawitacja',t:12},walk:{n:'Bramki jeżdżą',t:14},goose:{n:'Gęś na boisku',t:15}};

/* herby rysowane kodem */
const crestC={};
function crest(k,px=96){const key=k+'_'+px;if(crestC[key])return crestC[key];const t=TEAMS[k],c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');g.scale(px/100,px/100);const a=t.c,b=t.d,shape=()=>{g.beginPath();if(k%3==0){g.moveTo(10,10);g.quadraticCurveTo(50,2,90,10);g.lineTo(90,52);g.quadraticCurveTo(86,82,50,97);g.quadraticCurveTo(14,82,10,52)}else if(k%3==1)g.arc(50,50,45,0,7);else{g.moveTo(50,3);g.lineTo(91,20);g.lineTo(88,66);g.lineTo(50,97);g.lineTo(12,66);g.lineTo(9,20)}g.closePath()};
 shape();g.fillStyle=a;g.fill();g.save();g.clip();g.fillStyle=b;if(k%4==0)g.fillRect(0,0,100,27);if(k%4==1){g.fillRect(0,0,50,100)}if(k%4==2){g.beginPath();g.moveTo(0,100);g.lineTo(0,62);g.lineTo(100,30);g.lineTo(100,100);g.fill()}if(k%4==3)g.fillRect(0,70,100,30);g.restore();
 g.lineCap=g.lineJoin='round';const mk=(col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();const s=t.sym;
  if(s=='wing')for(const y of[42,56,70]){g.moveTo(24,y-6);g.quadraticCurveTo(50,y+14,76,y-10)}
  if(s=='wind')for(const y of[36,52,68]){g.moveTo(24,y);g.quadraticCurveTo(44,y-12,56,y);g.quadraticCurveTo(68,y+10,78,y-4)}
  if(s=='leaf'){g.moveTo(50,80);g.lineTo(50,30);g.moveTo(50,64);g.quadraticCurveTo(24,62,28,38);g.quadraticCurveTo(48,42,50,64);g.quadraticCurveTo(76,54,72,30);g.quadraticCurveTo(52,34,50,56)}
  if(s=='wave'){for(const y of[40,56]){g.moveTo(20,y);for(let i=0;i<3;i++)g.quadraticCurveTo(25+i*20,y-13,30+i*20,y),g.quadraticCurveTo(35+i*20,y+11,40+i*20,y)}}
  if(s=='brick'){g.rect(24,38,24,14);g.rect(52,38,24,14);g.rect(38,56,24,14)}
  if(s=='bolt'){g.moveTo(56,22);g.lineTo(34,54);g.lineTo(50,54);g.lineTo(44,80);g.lineTo(68,44);g.lineTo(52,44);g.closePath()}
  if(s=='peak'){g.moveTo(20,72);g.lineTo(42,34);g.lineTo(54,54);g.lineTo(63,42);g.lineTo(82,72)}
  if(s=='loop'){g.arc(50,50,21,-.4,4.6);g.moveTo(47,20);g.lineTo(50,30);g.lineTo(40,34)}g.stroke()};mk(a,15);mk(b=='#ffffff'&&k%4!=2||k%4==3?b:onC(a)=='#ffffff'?'#ffffff':'#111214',7);
 shape();g.strokeStyle='#00000055';g.lineWidth=7;g.stroke();shape();g.strokeStyle=b;g.lineWidth=4;g.stroke();return crestC[key]=c}
const crestU={},crestImg=(k,s=48)=>`<img class="crest" width="${s}" height="${s}" alt="" src="${crestU[k]||(crestU[k]=crest(k,144).toDataURL())}">`;
