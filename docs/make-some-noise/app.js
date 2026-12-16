{
/* ================= Hilfsfunktionen ================= */
const $=s=>document.querySelector(s);
const fmt=(v,d=1)=>(v==null||!isFinite(v))?'–':Number(v).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const D2R=Math.PI/180,lg=Math.log10;
const cS=T=>331.3+0.606*T;
const snap=v=>Math.round(v*10)/10;
const uid=()=>Math.random().toString(36).slice(2,9);
let toastT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2600)};

/* ================= Lautsprecher-Datenbank =================
   t: la = Line-Array-Element, pt = Punktquelle / Säule, sub = Subwoofer
   pk = max. Spitzenpegel dB SPL @ 1 m je Box (gerundet), h/v = Abstrahlwinkel in Grad, hel = Elementhöhe (m),
   thr = sinnvolle Wurfweite (m), u = Eignung [Messe, Konzert, Konferenz, Präsentation] 0–3.
   Alle Werte sind ca.-Werte – vor Ort mit Datenblatt des Herstellers prüfen. */
const SPK=[
 // d&b SL-Serie (Herstellerangaben dbaudio.com: SPLmax peak 1 m, 1 Box; Splay-Bereich; Gewicht)
 {id:'dnb-gsl8',b:'d&b audiotechnik',m:'GSL8',t:'la',pk:150,h:80,hel:0.391,spl:7,kg:80,f:[45,18000],card:1,thr:[40,120],u:[0,3,0,1],q:'h'},
 {id:'dnb-gsl12',b:'d&b audiotechnik',m:'GSL12',t:'la',pk:149,h:120,hel:0.391,spl:7,kg:80,f:[45,18000],card:1,thr:[28,90],u:[0,3,0,1],q:'h'},
 {id:'dnb-ksl8',b:'d&b audiotechnik',m:'KSL8',t:'la',pk:145,h:80,hel:0.33,spl:10,kg:58,f:[54,18000],card:1,thr:[18,70],u:[0,3,0,1],q:'h'},
 {id:'dnb-ksl12',b:'d&b audiotechnik',m:'KSL12',t:'la',pk:144,h:120,hel:0.33,spl:10,kg:58,f:[54,18000],card:1,thr:[15,60],u:[0,3,1,2],q:'h'},
 // d&b CL-Serie
 {id:'dnb-ccl8',b:'d&b audiotechnik',m:'CCL8',t:'la',pk:137,h:80,hel:0.209,spl:14,kg:17.6,f:[60,18000],card:1,thr:[8,35],u:[1,2,3,3],q:'h'},
 {id:'dnb-ccl12',b:'d&b audiotechnik',m:'CCL12',t:'la',pk:136,h:120,hel:0.209,spl:14,kg:17.6,f:[60,18000],card:1,thr:[5,25],u:[2,2,3,3],q:'h'},
 // d&b weitere Line Arrays (ca.)
 {id:'dnb-v8',b:'d&b audiotechnik',m:'V8',t:'la',pk:142,h:80,hel:0.33,spl:14,kg:36,thr:[12,50],u:[0,3,1,2],q:'c'},
 {id:'dnb-y8',b:'d&b audiotechnik',m:'Y8',t:'la',pk:139,h:80,hel:0.29,spl:14,kg:21,thr:[8,35],u:[1,2,2,3],q:'c'},
 {id:'dnb-t10',b:'d&b audiotechnik',m:'T10 (Line)',t:'la',pk:132,h:90,hel:0.22,spl:15,kg:12,thr:[5,20],u:[2,1,3,3],q:'c'},
 // d&b E-Serie (Herstellerangaben)
 {id:'dnb-e4',b:'d&b audiotechnik',m:'E4',t:'pt',pk:115,h:100,v:100,kg:1.1,f:[130,20000],thr:[1,5],u:[3,0,2,1],ff:1,q:'h'},
 {id:'dnb-e5',b:'d&b audiotechnik',m:'E5',t:'pt',pk:117,h:100,v:100,kg:2.7,f:[85,20000],thr:[1,6],u:[3,0,2,1],ff:1,q:'h'},
 {id:'dnb-e6',b:'d&b audiotechnik',m:'E6',t:'pt',pk:123,h:100,v:55,kg:5,thr:[2,8],u:[3,0,3,2],q:'h'},
 {id:'dnb-e8',b:'d&b audiotechnik',m:'E8',t:'pt',pk:129,h:90,v:50,kg:7.3,f:[62,18000],thr:[3,12],u:[3,0,3,2],q:'h'},
 {id:'dnb-e12',b:'d&b audiotechnik',m:'E12',t:'pt',pk:134,h:80,v:50,kg:16,f:[50,18000],thr:[4,18],u:[2,1,2,2],q:'h'},
 {id:'dnb-e12d',b:'d&b audiotechnik',m:'E12-D',t:'pt',pk:133,h:110,v:50,kg:16,thr:[3,15],u:[2,1,2,2],q:'h'},
 {id:'dnb-y10p',b:'d&b audiotechnik',m:'Y10P',t:'pt',pk:136,h:110,v:40,kg:20,thr:[6,25],u:[1,1,2,2],q:'c'},
 {id:'dnb-44s',b:'d&b audiotechnik',m:'44S',t:'pt',pk:120,h:90,v:90,kg:4,thr:[1,6],u:[3,0,2,1],ff:1,q:'c'},
 // d&b Monitore (Herstellerangaben)
 {id:'dnb-m2',b:'d&b audiotechnik',m:'M2',t:'mon',pk:143,h:45,v:60,kg:38,f:[56,17000],q:'h'},
 {id:'dnb-m4',b:'d&b audiotechnik',m:'M4',t:'mon',pk:140,h:50,v:70,kg:20,q:'h'},
 {id:'dnb-m6',b:'d&b audiotechnik',m:'M6',t:'mon',pk:138,h:50,v:80,kg:16,q:'h'},
 {id:'dnb-max2',b:'d&b audiotechnik',m:'MAX2',t:'mon',pk:135,h:75,v:75,kg:23,q:'h'},
 // d&b Subwoofer
 {id:'dnb-slsub',b:'d&b audiotechnik',m:'SL-SUB (geflogen)',t:'sub',pk:144,kg:138,f:[33,84],card:1,u:[0,3,0,1],q:'h'},
 {id:'dnb-slgsub',b:'d&b audiotechnik',m:'SL-GSUB',t:'sub',pk:144,kg:132,f:[33,84],card:1,u:[0,3,0,1],q:'h'},
 {id:'dnb-kslsub',b:'d&b audiotechnik',m:'KSL-SUB (geflogen)',t:'sub',pk:139,kg:82,card:1,u:[0,3,0,1],q:'h'},
 {id:'dnb-kslgsub',b:'d&b audiotechnik',m:'KSL-GSUB',t:'sub',pk:139,kg:78,f:[36,105],card:1,u:[0,3,0,2],q:'h'},
 {id:'dnb-cclsub',b:'d&b audiotechnik',m:'CCL-SUB',t:'sub',pk:132,kg:44.5,f:[39,150],card:1,u:[2,2,1,2],q:'h'},
 {id:'dnb-b22',b:'d&b audiotechnik',m:'B22-SUB',t:'sub',pk:139,kg:79,u:[1,3,0,2],q:'c'},
 {id:'dnb-ysub',b:'d&b audiotechnik',m:'Y-SUB',t:'sub',pk:133,kg:56,u:[2,1,1,2],q:'c'},
 // L-Acoustics (ca.)
 {id:'la-k2',b:'L-Acoustics',m:'K2',t:'la',pk:147,h:90,hel:0.35,spl:10,kg:56,thr:[20,80],u:[0,3,0,1],q:'c'},
 {id:'la-kara2',b:'L-Acoustics',m:'Kara II',t:'la',pk:142,h:90,hel:0.25,spl:10,kg:26,thr:[10,45],u:[0,3,1,2],q:'c'},
 {id:'la-kiva2',b:'L-Acoustics',m:'Kiva II',t:'la',pk:138,h:100,hel:0.18,spl:15,kg:14,thr:[5,25],u:[1,2,2,3],q:'c'},
 {id:'la-syva',b:'L-Acoustics',m:'Syva (Säule)',t:'pt',pk:137,h:140,v:30,kg:24,thr:[5,35],u:[2,1,3,3],q:'c'},
 {id:'la-x12',b:'L-Acoustics',m:'X12',t:'pt',pk:136,h:60,v:90,kg:20,thr:[3,18],u:[2,1,2,2],q:'c'},
 {id:'la-x8',b:'L-Acoustics',m:'X8',t:'pt',pk:129,h:100,v:100,kg:12,thr:[2,10],u:[3,0,2,2],q:'c'},
 {id:'la-5xt',b:'L-Acoustics',m:'5XT',t:'pt',pk:121,h:110,v:110,kg:3,thr:[1,5],u:[3,0,2,1],ff:1,q:'c'},
 {id:'la-ks21',b:'L-Acoustics',m:'KS21',t:'sub',pk:138,kg:49,u:[2,2,1,2],q:'c'},
 {id:'la-sb18',b:'L-Acoustics',m:'SB18',t:'sub',pk:136,kg:52,u:[1,2,0,2],q:'c'},
 {id:'la-ks28',b:'L-Acoustics',m:'KS28',t:'sub',pk:143,kg:79,u:[0,3,0,1],q:'c'},
 // Seeburg (Datenblätter Seeburg, über Händler-Download)
 {id:'sb-gl16',b:'Seeburg',m:'GL 16i (Line Source)',t:'la',pk:130,h:100,hel:0.72,spl:8,nmax:6,kg:18,f:[80,20000],thr:[10,60],u:[1,2,3,3],q:'h'},
 {id:'sb-gl24',b:'Seeburg',m:'GL 24 (Säule, J-Form)',t:'pt',pk:130,h:100,v:20,kg:22,f:[80,20000],thr:[5,25],u:[2,1,3,3],q:'h'},
 {id:'sb-galeo',b:'Seeburg',m:'Galeo S',t:'la',pk:126,h:100,hel:0.19,spl:10,kg:13.5,f:[80,18000],thr:[5,25],u:[1,2,2,3],q:'h'},
 {id:'sb-l8',b:'Seeburg',m:'L 8c (Säule)',t:'pt',pk:112,h:80,v:17,kg:4,f:[150,16000],thr:[2,10],u:[3,0,3,1],q:'h'},
 {id:'sb-x8',b:'Seeburg',m:'X8',t:'pt',pk:134,h:80,v:60,kg:25,f:[50,18000],thr:[4,20],u:[1,2,1,2],q:'h'},
 {id:'sb-a8',b:'Seeburg',m:'A8',t:'pt',pk:131,h:90,v:60,kg:23.5,f:[50,20000],thr:[4,18],u:[1,1,1,2],q:'h'},
 {id:'sb-tsm12',b:'Seeburg',m:'TSM 12',t:'pt',pk:130,h:80,v:50,kg:20,thr:[3,15],u:[2,1,2,2],q:'c'},
 {id:'sb-tsm8',b:'Seeburg',m:'TSM 8',t:'pt',pk:125,h:90,v:60,kg:9,f:[70,19000],thr:[2,10],u:[3,0,2,2],q:'h'},
 {id:'sb-a4',b:'Seeburg',m:'A4',t:'pt',pk:123,h:90,v:60,kg:6,f:[60,20000],thr:[1,8],u:[3,0,2,1],ff:1,q:'h'},
 {id:'sb-i4',b:'Seeburg',m:'i4',t:'pt',pk:113,h:100,v:100,kg:1.6,f:[150,16000],thr:[1,5],u:[3,0,2,1],ff:1,q:'h'},
 {id:'sb-a8m',b:'Seeburg',m:'A8 (Monitor)',t:'mon',pk:131,h:90,v:60,kg:23.5,q:'h'},
 {id:'sb-gsub',b:'Seeburg',m:'G Sub 1501',t:'sub',pk:132,kg:26,card:0,u:[1,2,0,2],q:'c'},
 // Yamaha (ca.)
 {id:'ya-dzr315',b:'Yamaha',m:'DZR315',t:'pt',pk:143,h:90,v:60,kg:33,thr:[5,25],u:[1,2,1,2],q:'c'},
 {id:'ya-dzr12',b:'Yamaha',m:'DZR12',t:'pt',pk:139,h:90,v:60,kg:22,thr:[4,18],u:[2,1,2,2],q:'c'},
 {id:'ya-dxr12',b:'Yamaha',m:'DXR12mkII',t:'pt',pk:132,h:90,v:60,kg:19,thr:[3,15],u:[3,0,2,2],q:'c'},
 {id:'ya-dxl1k',b:'Yamaha',m:'DXL1K (Säule)',t:'pt',pk:125,h:170,v:30,kg:20,thr:[2,12],u:[3,0,3,2],ff:1,q:'c'},
 {id:'ya-dxs15',b:'Yamaha',m:'DXS15XLF',t:'sub',pk:133,kg:40,u:[2,1,1,2],q:'c'},
 {id:'ya-dxs18',b:'Yamaha',m:'DXS18XLF',t:'sub',pk:136,kg:50,u:[1,2,0,2],q:'c'}
];
const BR=['d&b audiotechnik','L-Acoustics','Seeburg','Yamaha'];
const FILLS={'d&b audiotechnik':{dl:'dnb-e8',ff:'dnb-e6',sub:'dnb-b22',subS:'dnb-ysub'},'L-Acoustics':{dl:'la-x8',ff:'la-5xt',sub:'la-ks28',subS:'la-ks21'},'Seeburg':{dl:'sb-tsm12',ff:'sb-a4',sub:'sb-gsub',subS:'sb-gsub'},'Yamaha':{dl:'ya-dzr12',ff:'ya-dxl1k',sub:'ya-dxs18',subS:'ya-dxs15'}};
const spk=id=>SPK.find(s=>s.id===id)||SPK[0];
/* Flugrahmen: d&b aus den Rigging-Handbüchern (Sets inkl. Lastträger, Sicherungskette, Kabelabhängung), L-Acoustics/Seeburg aus Händler- bzw. Handbuchangaben; q:'c' = Schätzwert */
const GSLR={n:'Z5708 GSL Flying frame set (inkl. Lastträger, Kette, Cable pick)',kg:80,q:'h'},KSLR={n:'Z5721 KSL Flying frame set (inkl. Lastträger, Kette, Cable pick)',kg:60,q:'h'},CCLR={n:'Z5820 CCL Flying frame set',kg:15.5,q:'h'};
const RIG={'dnb-gsl8':GSLR,'dnb-gsl12':GSLR,'dnb-ksl8':KSLR,'dnb-ksl12':KSLR,'dnb-ccl8':CCLR,'dnb-ccl12':CCLR,
 'dnb-v8':{n:'Z5380 V Flying frame',kg:25.4,q:'h'},'dnb-y8':{n:'Y Flying frame',kg:19,q:'h'},'dnb-t10':{n:'Z5370 T Flying frame',kg:12,q:'h'},
 'la-k2':{n:'K2-BUMP',kg:42.3,q:'h'},'la-kara2':n=>n<=6?{n:'KARA-MINIBU (bis 6 Boxen)',kg:7.6,q:'h'}:{n:'KARA-BUMP',kg:40,q:'c'},'la-kiva2':{n:'KIVA-BUMP',kg:10,q:'c'},
 'sb-galeo':{n:'Galeo S Flying Frame',kg:8,q:'h'},'sb-gl16':{n:'Flying Cradle (bis 6 × GL 16)',kg:10,q:'c'}};
function rigOf(s){const m=spk(s.type);if(m.t==='la'){const r=RIG[m.id];return typeof r==='function'?r(s.n):r||{n:'Flugrahmen (Schätzung)',kg:20,q:'c'}}
 if(m.t==='pt'&&s.z>=2.5)return {n:'Flugbügel / Halterung',kg:3,q:'c'};return null}
function wOf(s){const m=spk(s.type),n=s.n||1,rig=rigOf(s),box=m.kg*n,cab=rig?n*(+S.cab.box||0)+(m.t==='la'?+S.cab.arr||0:0):0;return {m,n,box,rig,rk:rig?rig.kg:0,cab,sum:box+(rig?rig.kg:0)+cab,flown:!!rig}}
const sName=m=>m.b+' '+m.m;
const TYN={la:'Line Array',pt:'Punktquelle',sub:'Subwoofer',mon:'Monitor'};
const ROLE={main:'Hauptbeschallung',dl:'Delay',ff:'Frontfill',fill:'Fill',sub:'Sub',mon:'Monitor'};
const ART={
 messe:{n:'Messestand',i:0,L:78,hr:6,ear:1.7,d:'Nahfeld, geringe Pegel, gezielte Abdeckung – Nachbarstände nicht stören.'},
 konzert:{n:'Konzert',i:1,L:98,hr:10,ear:1.7,d:'Hoher Pegel, große Wurfweite, Subs. Line Arrays.'},
 konf:{n:'Konferenz',i:2,L:80,hr:8,ear:1.2,d:'Sprachverständlichkeit zuerst, gleichmäßige Abdeckung, wenig Pegel.'},
 praesi:{n:'Produkt­präsentation',i:3,L:88,hr:10,ear:1.2,d:'Sprache und Musik, Video-Einspieler, kompakte Systeme.'}
};

/* ================= Zustand ================= */
const DEF=()=>({
 tab:'evt',art:'praesi',proj:{name:''},Lset:NaN,brand:'alle',T:20,haas:10,
 room:{W:30,D:20,H:8},
 stage:{x:0.5,y:5,w:6,d:10,h:1},
 areas:[{id:'a1',n:'Publikum',x:9,y:2,w:19,d:16,st:false}],
 main:{mode:'auto',type:'',cfg:'lr',n:8,z:5},
 spk:[],sel:null,view:'top',wedge:true,bass:false,cab:{box:1.5,arr:15},mode:'room',plan:{on:false,x:0,y:0,w:30,rot:0,op:0.8,sim:0.55,page:1,pages:1,scale:100,move:false,name:'',mmW:0,mmH:0,ar:0.7},
 dly:{n:2,zm:6,ear:1.2,ref:5,L:[{d:20,z:4,b:'main'},{d:40,z:4,b:'main'},{d:60,z:4,b:'prev'},{d:80,z:4,b:'prev'}]},
 sys:{tab:'io',extra:2,res:20,wedge:0,iem:0,fx:4,stream:true,rec:true,dol:false,dig:false,ah:false,desk:'auto',sbm:{},amp:{}},
 mic:{outs:[],qsel:null,tab:'ch',preset:'band',ch:[],obj:[],sb:[],sel:null,osel:null,sbsel:null,view:'plot',rfFoh:true,cables:true,mons:true,names:true}
});
let S=DEF();
let RAWSV=null;try{RAWSV=JSON.parse(localStorage.getItem('noise.v1')||'null')}catch(e){} // wird am Ende geprüft (cleanState)
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem('noise.v1',JSON.stringify(S))}catch(e){}},400)};

const art=()=>ART[S.art];
const target=()=>isFinite(S.Lset)?S.Lset:art().L;
const earOf=a=>a?(a.st?1.7:1.2):art().ear;
const brandOk=m=>S.brand==='alle'||m.b===S.brand;

/* ================= Geometrie ================= */
function audBox(){const A=S.areas;if(!A.length)return {x0:S.room.W/2,x1:S.room.W/2+1,y0:S.room.D/2,y1:S.room.D/2+1,cx:S.room.W/2,cy:S.room.D/2,ear:art().ear};
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,sx=0,sy=0,sa=0,se=0;A.forEach(a=>{x0=Math.min(x0,a.x);x1=Math.max(x1,a.x+a.w);y0=Math.min(y0,a.y);y1=Math.max(y1,a.y+a.d);const ar=a.w*a.d;sx+=(a.x+a.w/2)*ar;sy+=(a.y+a.d/2)*ar;sa+=ar;se+=earOf(a)*ar});
 return {x0,x1,y0,y1,cx:sx/sa,cy:sy/sa,ear:se/sa}}
// Bühnenvorderkante: Seite der Bühne, die zum Publikum zeigt
function stageFront(){const s=S.stage,b=audBox(),cx=s.x+s.w/2,cy=s.y+s.d/2,dx=b.cx-cx,dy=b.cy-cy;
 if(Math.abs(dx)>=Math.abs(dy)){const sg=Math.sign(dx)||1;return {ax:sg,ay:0,px:sg>0?s.x+s.w:s.x,py:cy,half:s.d/2,len:s.d}}
 const sg=Math.sign(dy)||1;return {ax:0,ay:sg,px:cx,py:sg>0?s.y+s.d:s.y,half:s.w/2,len:s.w}}
function audPts(step=1){const P=[];S.areas.forEach(a=>{const nx=Math.max(2,Math.round(a.w/step)),ny=Math.max(2,Math.round(a.d/step));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)P.push({x:a.x+(i+0.5)*a.w/nx,y:a.y+(j+0.5)*a.d/ny,z:earOf(a),a})});return P}

/* ================= Schallmodell ================= */
const offAx=(t,h2,st=20)=>t<=h2?-6*(t/h2)**2:Math.max(-24,-6-18*(t-h2)/Math.max(h2,st));
// Array: Splay automatisch, Elemente auf Publikum verteilt (J-Form)
function arrayEls(s,m){
 const n=Math.max(1,s.n|0),ax=Math.cos(s.rot*D2R),ay=Math.sin(s.rot*D2R);let dmin=1e9,dmax=0,ear=0,c=0;
 for(const p of audPts(1.5)){const dx=p.x-s.x,dy=p.y-s.y,d=Math.hypot(dx,dy);if(d<0.5)continue;const th=Math.acos(clamp((dx*ax+dy*ay)/d,-1,1))/D2R;if(th>m.h/2+10)continue;const dl=dx*ax+dy*ay;dmin=Math.min(dmin,d);dmax=Math.max(dmax,d);ear+=p.z;c++}
 if(!c){dmin=3;dmax=15;ear=1.4}else ear/=c;dmin=Math.max(1,dmin);dmax=Math.max(dmin+1,dmax);
 const els=[];for(let i=0;i<n;i++){const z=s.z+(n-1-i+0.5)*m.hel;const f=n>1?i/(n-1):0;const d=dmax*Math.pow(dmin/dmax,f);els.push({z,a:Math.atan2(z-ear,d)/D2R})}
 els[0].a-=0.5;for(let i=1;i<n;i++){let sp=els[i].a-els[i-1].a;sp=clamp(sp,0,m.spl||10);els[i].a=els[i-1].a+sp;els[i].sp=sp}els[0].sp=0;
 if(s.splM==='man'&&Array.isArray(s.spls)){if(isFinite(s.top))els[0].a=s.top;for(let i=1;i<n;i++){const sp=clamp(+s.spls[i-1]||0,0,m.spl||10);els[i].sp=sp;els[i].a=els[i-1].a+sp}} // manuelle Winkel je Übergang
 els.forEach((e,i)=>{const a=i>0?els[i].sp:0,b=i<n-1?els[i+1].sp:a;e.v2=Math.max(2.5,(a+b)/2*0.8+1)});
 return {els,dmin,dmax,ear};
}
function prep(s){const m=spk(s.type);const o={s,m,x:s.x,y:s.y,ax:Math.cos(s.rot*D2R),ay:Math.sin(s.rot*D2R),g:s.g||0};
 if(m.t==='la'){const A=arrayEls(s,m);o.els=A.els;o.A=A}return o}
function lvl(o,x,y,z){
 const m=o.m,dx=x-o.x,dy=y-o.y,dh=Math.hypot(dx,dy);
 const th=dh>1e-6?Math.acos(clamp((dx*o.ax+dy*o.ay)/dh,-1,1))/D2R:0;const hz=offAx(th,m.h/2)-(m.card&&th>100?Math.min(8,(th-100)/10):0); // kardioid: hinten bis ca. −30 dB
 if(m.t==='la'){let e=0;for(const el of o.els){const dz=z-el.z,r=Math.max(0.7,Math.hypot(dh,dz));const dn=Math.atan2(-dz,Math.max(dh,0.01))/D2R;const L=m.pk-12-20*lg(r)+offAx(Math.abs(dn-el.a),el.v2,8);e+=10**(L/20)}return 20*lg(e)+hz+o.g} // Elemente koppeln kohärent
 const z0=o.s.z,dz=z-z0,r=Math.max(0.7,Math.hypot(dh,dz));const dn=Math.atan2(-dz,Math.max(dh,0.01))/D2R;
 return m.pk-12-20*lg(r)+hz+offAx(Math.abs(dn-(o.s.tilt||0)),m.v/2)+o.g;
}
const sumRaw=(L,x,y,z)=>{let e=0;for(const o of L)e+=10**(lvl(o,x,y,z)/10);return e>0?10*lg(e):-200};

let CALC=null;
function compute(res=1){
 const R=S.room,full=S.spk.filter(s=>{const t=spk(s.type).t;return t!=='sub'&&t!=='mon'}).map(prep);
 const pts=audPts(res>1?2:1);let G=0;
 if(full.length&&pts.length){const v=pts.map(p=>sumRaw(full,p.x,p.y,p.z)).sort((a,b)=>a-b);G=target()-v[Math.floor(v.length/2)]}
 const nx=Math.round((res>1?60:140)),ny=Math.max(20,Math.round(nx*R.D/R.W)),grid=new Float32Array(nx*ny),inA=new Uint8Array(nx*ny);
 const eD=art().ear;
 for(let j=0;j<ny;j++){const y=(j+0.5)*R.D/ny;for(let i=0;i<nx;i++){const x=(i+0.5)*R.W/nx;const a=S.areas.find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.d);const st=S.stage,onS=!a&&x>=st.x&&x<=st.x+st.w&&y>=st.y&&y<=st.y+st.d;inA[j*nx+i]=a?1:onS?2:0;grid[j*nx+i]=full.length?sumRaw(full,x,y,a?earOf(a):onS?st.h+1.7:eD)+G:-200}}
 // Statistik
 const T=target(),stats=S.areas.map(a=>({a,v:[]}));let all=[];
 for(const p of pts){const v=full.length?sumRaw(full,p.x,p.y,p.z)+G:-200;all.push(v);stats.find(q=>q.a===p.a).v.push(v)}
 const st=arr=>{if(!arr.length)return {p5:NaN,p95:NaN,in3:0,in6:0,low:0,med:NaN};const s=[...arr].sort((a,b)=>a-b);const q=f=>s[Math.min(s.length-1,Math.floor(s.length*f))];
  return {p5:q(0.05),p95:q(0.95),med:q(0.5),in3:s.filter(v=>Math.abs(v-T)<=3).length/s.length*100,in6:s.filter(v=>Math.abs(v-T)<=6).length/s.length*100,low:s.filter(v=>v<T-6).length/s.length*100}};
 const hr=full.length?Math.min(...full.map(o=>-(G+o.g))):NaN;
 CALC={full,G,grid,inA,nx,ny,tot:st(all),areas:stats.map(q=>({a:q.a,...st(q.v)})),hr,res};
 return CALC;
}
function delayOf(s){const mains=S.spk.filter(q=>q.role==='main');if(s.role==='main'||!mains.length)return 0;const m=mains.reduce((b,q)=>Math.hypot(q.x-s.x,q.y-s.y)<Math.hypot(b.x-s.x,b.y-s.y)?q:b);
 const mz=spk(m.type).t==='la'?m.z+m.n*spk(m.type).hel/2:m.z;if(s.role==='ff'){const px=s.x+Math.cos(s.rot*D2R)*3,py=s.y+Math.sin(s.rot*D2R)*3,pz=art().ear;return Math.max(0,(Math.hypot(m.x-px,m.y-py,mz-pz)-Math.hypot(s.x-px,s.y-py,s.z-pz))/cS(S.T)*1000+Math.min(5,S.haas))}const d=Math.hypot(m.x-s.x,m.y-s.y,mz-s.z);return s.role==='sub'||s.role==='mon'?0:d/cS(S.T)*1000+(s.role==='ff'?Math.min(5,S.haas):S.haas)}

/* ================= Empfehlung ================= */
function recommend(){
 const f=stageFront(),b=audBox(),a=art();
 const dist=Math.max(...[[b.x0,b.y0],[b.x1,b.y0],[b.x0,b.y1],[b.x1,b.y1]].map(([x,y])=>Math.hypot(x-f.px,y-f.py)));
 const T=target(),H=S.room.H;
 return SPK.filter(m=>(m.t==='la'||m.t==='pt')&&!m.ff&&brandOk(m)).map(m=>{
  const u=m.u[a.i];let sc=u*10;const why=[];
  if(dist>=m.thr[0]&&dist<=m.thr[1]){sc+=10;why.push('Wurfweite passt')}else if(dist>m.thr[1]){sc-=Math.min(20,(dist-m.thr[1])*0.8);why.push('Wurfweite knapp')}else{sc-=Math.min(10,(m.thr[0]-dist)*1.5);why.push('überdimensioniert')}
  const n=m.t==='la'?Math.min(m.nmax||24,clamp(Math.round(3+dist/4),3,16)):2;
  const cap=m.pk-12+(m.t==='la'?20*lg(Math.max(1.5,n/3)):0)-20*lg(Math.max(1,dist));const hr=cap-T;
  if(hr>=a.hr){sc+=5;why.push('Reserve '+fmt(hr,0)+' dB')}else{sc-=(a.hr-hr)*1.5;why.push('Pegel knapp ('+fmt(hr,0)+' dB)')}
  if(m.t==='la'&&H<Math.min(n,4)*m.hel+3.2){sc-=8;why.push('Raum niedrig')}
  if(u===3)why.unshift('ideal für '+a.n.replace('­',''));
  return {m,sc,why,dist,hr};
 }).sort((x,y)=>y.sc-x.sc);
}

/* ================= Auto-Beschallung ================= */
function buildMain(auto){
 const mn=S.main,a=art(),f=stageFront(),b=audBox(),H=S.room.H;
 const keep=S.spk.filter(s=>s.role!=='main'&&(!auto||s.manual));
 if(auto||!mn.type){const r=recommend()[0];if(r)mn.type=r.m.id}
 const m=spk(mn.type);
 // Positionen an der Bühnenkante
 const px=-f.ay,py=f.ax;const off=f.half+0.6;const pos=mn.cfg==='mono'?[0]:mn.cfg==='lcr'?[-off,0,off]:[-off,off];
 const dist=Math.max(...[[b.x0,b.y0],[b.x1,b.y0],[b.x0,b.y1],[b.x1,b.y1]].map(([x,y])=>Math.hypot(x-f.px,y-f.py)));
 let n=mn.n,z=mn.z;
 if(auto){if(m.t==='la'){n=Math.min(m.nmax||24,clamp(Math.round((S.art==='konzert'?4:3)+dist/(S.art==='konzert'?3.5:4.5)),3,16));while(n>3&&H<n*m.hel+3.2)n--;z=clamp(H-n*m.hel-0.8,2.5,10)}
  else{n=1;z=S.art==='messe'||S.art==='konf'?Math.min(H-0.3,2.6):Math.min(H-0.5,Math.max(3,dist/5))}mn.n=n;mn.z=Math.round(z*10)/10}
 const old=S.spk.filter(s=>s.role==='main');
 const mains=pos.map((o,i)=>{const x=f.px+f.ax*0.3+px*o,y=f.py+f.ay*0.3+py*o;const tx=b.cx+(o?(px*o>0?1:-1)*0:0),ty=b.cy;
  const rot=Math.atan2(ty-y,tx-x)/D2R;const prev=!auto&&old[i];
  const s={id:prev?prev.id:uid(),role:'main',type:m.id,n:m.t==='la'?(prev&&prev.type===m.id?prev.n:n):1,...(prev&&prev.type===m.id&&prev.splM==='man'?{splM:'man',top:prev.top,spls:prev.spls}:{}),x:prev?prev.x:snap(clamp(x,0.2,S.room.W-0.2)),y:prev?prev.y:snap(clamp(y,0.2,S.room.D-0.2)),z:mn.z,rot:prev?prev.rot:Math.round(rot),tilt:0,g:0,lbl:mn.cfg==='mono'?'Main':mn.cfg==='lcr'?['Main L','Center','Main R'][i]:['Main L','Main R'][i]};
  if(m.t==='pt'){const dmid=Math.hypot(b.cx-s.x,b.cy-s.y);s.tilt=Math.round(Math.atan2(s.z-b.ear,dmid*0.7)/D2R)}
  return s});
 S.spk=[...mains,...keep];
 if(auto)autoFills(mains,m,f,b,dist);
 if(!S.spk.some(s=>s.id===S.sel))S.sel=null;
}
function autoFills(mains,m,f,b,dist){
 const fz=FILLS[m.b],a=art(),T=target(),H=S.room.H;
 // Pegel nur Mains, normiert
 let full=mains.map(prep);const pts=audPts(1);if(!pts.length)return;
 const vals=pts.map(p=>sumRaw(full,p.x,p.y,p.z));const sv=[...vals].sort((x,y)=>x-y);const G=T-sv[Math.floor(sv.length/2)];
 // Delay-Reihen entlang der Tiefe
 const depth=p=>(p.x-f.px)*f.ax+(p.y-f.py)*f.ay;const maxD=Math.max(...pts.map(depth));
 const bins={};pts.forEach((p,i)=>{const k=Math.floor(depth(p));(bins[k]=bins[k]||[]).push(vals[i]+G)});
 let start=null;Object.keys(bins).map(Number).sort((x,y)=>x-y).forEach(k=>{const v=bins[k].reduce((s,x)=>s+x,0)/bins[k].length;if(start==null&&k>4&&v<T-5)start=k});
 const dm=spk(fz.dl);let rows=0;
 while(start!=null&&rows<2&&start<maxD-2){const D=Math.min(maxD-start+2,14),dd=Math.max(2,start-2);
  // Breite der Publikumsfläche quer zur Achse in dieser Tiefe
  const cand=pts.filter(p=>Math.abs(depth(p)-(dd+D/2))<2);if(!cand.length)break;const lat=p=>(p.x-f.px)*(-f.ay)+(p.y-f.py)*f.ax;
  const l0=Math.min(...cand.map(lat)),l1=Math.max(...cand.map(lat)),wid=l1-l0+1;
  const cnt=clamp(Math.ceil(wid/(2*Math.max(3,D*0.6)*Math.tan(dm.h/2*D2R))),1,8);const z=Math.min(H-0.4,4);
  for(let k=0;k<cnt;k++){const l=l0-0.5+wid*(k+0.5)/cnt;const x=f.px+f.ax*dd-f.ay*l,y=f.py+f.ay*dd+f.ax*l;
   S.spk.push({id:uid(),role:'dl',type:dm.id,n:1,x:snap(clamp(x,0.2,S.room.W-0.2)),y:snap(clamp(y,0.2,S.room.D-0.2)),z,rot:Math.round(Math.atan2(f.ay,f.ax)/D2R),tilt:Math.round(Math.atan2(z-b.ear,D*0.55)/D2R),g:0,lbl:'Delay '+(rows+1)+'.'+(k+1),auto:1})}
  rows++;start=start+D>maxD-2?null:start+D}
 // Frontfills bei breiter Bühne / Präsentation / Konzert
 const near=Math.max(1,Math.min(...pts.map(depth)));
 if((S.art==='konzert'||S.art==='praesi')&&f.len>=6){const fm=spk(S.art==='konzert'?fz.dl:fz.ff);const spc=2*near*Math.tan(fm.h/2*D2R)*0.85;const cnt=clamp(Math.ceil(f.len*0.8/spc),2,8);
  for(let k=0;k<cnt;k++){const l=-f.len*0.4+f.len*0.8*(k+0.5)/cnt;S.spk.push({id:uid(),role:'ff',type:fm.id,n:1,x:snap(f.px+f.ax*0.1-f.ay*l),y:snap(f.py+f.ay*0.1+f.ax*l),z:Math.max(0.3,S.stage.h-0.1),rot:Math.round(Math.atan2(f.ay,f.ax)/D2R),tilt:-5,g:0,lbl:'Frontfill '+(k+1),auto:1})}}
 // Subs
 if(S.art!=='konf'){const ser={'dnb-gsl8':'dnb-slgsub','dnb-gsl12':'dnb-slgsub','dnb-ksl8':'dnb-kslgsub','dnb-ksl12':'dnb-kslgsub','dnb-ccl8':'dnb-cclsub','dnb-ccl12':'dnb-cclsub'}[m.id];const sm=spk(ser||(S.art==='konzert'?fz.sub:fz.subS));const per=S.art==='konzert'?Math.max(2,Math.round(dist/10)):S.art==='messe'?1:1;
  mains.filter(q=>q.lbl!=='Center').forEach((q,i)=>{for(let k=0;k<per;k++)S.spk.push({id:uid(),role:'sub',type:sm.id,n:1,x:snap(clamp(q.x+f.ax*0.2+(-f.ay)*(k-(per-1)/2)*0.8*(i?1:1),0.2,S.room.W-0.2)),y:snap(clamp(q.y+f.ay*0.2+f.ax*(k-(per-1)/2)*0.8,0.2,S.room.D-0.2)),z:0.4,rot:Math.round(Math.atan2(f.ay,f.ax)/D2R),tilt:0,g:0,lbl:'Sub '+(i?'R':'L')+(per>1?'.'+(k+1):''),auto:1})})}
 // Fill-Pegel einstellen: eigenes Gebiet ca. Ziel −3 dB
 ['dl','ff'].forEach(role=>{const grp=S.spk.filter(s=>s.role===role);if(!grp.length)return;const rows2={};grp.forEach(s=>{const k=s.lbl.split('.')[0];(rows2[k]=rows2[k]||[]).push(s)});
  Object.values(rows2).forEach(L=>{const P=L.map(prep);const cx=L.reduce((s,q)=>s+q.x,0)/L.length+Math.cos(L[0].rot*D2R)*(role==='ff'?near:5),cy=L.reduce((s,q)=>s+q.y,0)/L.length+Math.sin(L[0].rot*D2R)*(role==='ff'?near:5);
   const raw=sumRaw(P,cx,cy,b.ear);const g=Math.min(Math.round((T-3-G-raw)*2)/2,Math.floor(-G-a.hr));L.forEach(s=>s.g=g)})});
 // Gains sind relativ zur Systemverstärkung der Mains: Mains g=0
}

/* ================= Panel ================= */
function get(k){return k.split('.').reduce((o,p)=>o?.[p],S)}
function set(k,v){const p=k.split('.'),l=p.pop();p.reduce((o,q)=>o[q],S)[l]=v}
const num=(k,label,unit,step=0.1,min='',max='',ph='',re=false)=>{const v=get(k);return `<label class="f"><span>${label}</span><input type="number" data-k="${k}" ${re?'data-re':''} step="${step}" ${min!==''?`min="${min}"`:''} ${max!==''?`max="${max}"`:''} ${ph?`placeholder="${ph}"`:''} value="${isFinite(v)?v:''}"><em>${unit}</em></label>`};
const segH=(k,opts)=>`<div class="seg" data-seg="${k}">${opts.map(([v,t])=>`<button type="button" data-v="${v}" class="${String(get(k))===String(v)?'on':''}">${t}</button>`).join('')}</div>`;
const spkOpts=(types,cur,filter=true)=>{const L=SPK.filter(s=>types.includes(s.t)&&(!filter||brandOk(s)||s.id===cur));return BR.filter(b=>L.some(s=>s.b===b)).map(b=>`<optgroup label="${esc(b)}">${L.filter(s=>s.b===b).map(s=>`<option value="${s.id}" ${s.id===cur?'selected':''}>${esc(s.m)} · ${TYN[s.t]}</option>`).join('')}</optgroup>`).join('')};
const selObj=()=>S.sel==='stage'?{k:'stage',o:S.stage}:S.areas.find(a=>a.id===S.sel)?{k:'area',o:S.areas.find(a=>a.id===S.sel)}:S.spk.find(s=>s.id===S.sel)?{k:'spk',o:S.spk.find(s=>s.id===S.sel)}:null;

function renderPanel(){
 $('#vsys').hidden=S.mode!=='sys';$('#vdly').hidden=!(S.mode==='room'&&S.tab==='dly');if(!S.dly||!Array.isArray(S.dly.L))S.dly=DEF().dly;if(S.tab==='fl')S.tab='evt';if(S.mode!=='mic'&&S.mode!=='lex')$('#vmic').hidden=true;
 if(S.mode==='mic'){renderMicPanel();return}
 if(S.mode==='lex'){renderLexPanel();return}
 if(S.mode==='sys'){if(!S.sys)S.sys=DEF().sys;renderSysPanel();return}
 $('#tabs').innerHTML=[['evt','Veranstaltung & Raum'],['lsp','Lautsprecher'],['dly','Delays']].map(([v,l])=>`<button data-tab="${v}" class="${S.tab===v?'on':''}">${l}</button>`).join('');
 const P=$('#panel'),a=art(),so=selObj();let h='';
 if(S.tab==='evt'){
  h=`<div class="sec"><h3>Projekt</h3><label class="f"><span>Projektname</span><input type="text" data-k="proj.name" value="${esc(S.proj.name)}" placeholder="z. B. Firmengala Berlin"><em></em></label><p class="hint">Erscheint in Excel- und PDF-Export.</p></div><div class="sec"><h3>Art der Veranstaltung</h3><div class="evts">${Object.entries(ART).map(([k,e])=>`<button data-art="${k}" class="${S.art===k?'on':''}"><b>${e.n}</b><span>${e.L} dB(A)</span></button>`).join('')}</div>
   <p class="hint">${esc(a.d)}</p>
   ${num('Lset','Zielpegel','dB(A)',1,60,110,'auto '+a.L)}
   <p class="hint">Leer = Vorschlag für ${esc(a.n.replace('­',''))}. Headroom-Ziel ≥ ${a.hr} dB.</p></div>
  <div class="sec"><h3>Raum <small>m</small></h3>
   ${num('room.W','Breite (x)','m',0.5,4,200,'',true)}${num('room.D','Tiefe (y)','m',0.5,4,200,'',true)}${num('room.H','Höhe','m',0.5,2.4,40)}
   <p class="hint">Grundriss rechts: Bühne und Publikumsflächen mit der Maus verschieben, an den Ecken in der Größe ändern.</p></div>
  <!--FL-->
  ${planPanel()}
  <div class="sec"><h3>Umgebung</h3>${num('T','Temperatur','°C',1,-10,45)}${num('haas','Haas-Vorlauf Delays','ms',1,0,30)}
   <p class="hint">Schallgeschwindigkeit ${fmt(cS(S.T),1)} m/s.</p></div>
  <div class="sec"><h3>Hersteller</h3><div class="seg" data-seg="brand">${['alle',...BR].map(b=>`<button type="button" data-v="${esc(b)}" class="${S.brand===b?'on':''}">${b==='alle'?'Alle':b==='d&b audiotechnik'?'d&amp;b':esc(b)}</button>`).join('')}</div>
   <p class="hint">Filtert Empfehlung, Auto-Funktion und Auswahllisten.</p></div>`;}
 else if(S.tab==='dly'){h=dlyPanel()}
 if(S.tab==='evt'){const s=S.stage;
  h=h.replace('<!--FL-->',()=>`<div class="sec"><h3>Bühne</h3>${num('stage.x','Position x','m',0.1,0)}${num('stage.y','Position y','m',0.1,0)}${num('stage.w','Breite (x)','m',0.5,1)}${num('stage.d','Tiefe (y)','m',0.5,1)}${num('stage.h','Höhe','m',0.1,0,3)}</div>
  <div class="sec"><h3>Publikumsflächen <small>${S.areas.length}</small></h3>
   <div class="alist">${S.areas.map((ar,i)=>`<button data-asel="${ar.id}" class="${S.sel===ar.id?'on':''}"><i style="background:${ACOL[i%ACOL.length]}"></i><b>${esc(ar.n)}</b><span>${fmt(ar.w,1)} × ${fmt(ar.d,1)} m · ${fmt(ar.w*ar.d,0)} m² · ${ar.st?'stehend':'sitzend'}</span></button>`).join('')||'<p class="hint">Keine Fläche – mindestens eine anlegen.</p>'}</div>
   <div class="row"><button class="btn sm pri" data-act="aadd">+ Fläche</button></div>
   ${so&&so.k==='area'?`<div class="out"><dl class="wrap"><dt>Ausgewählt</dt><dd>${esc(so.o.n)}</dd></dl>
    <label class="f"><span>Name</span><input type="text" data-ak="n" value="${esc(so.o.n)}"><em></em></label>
    ${['x','y','w','d'].map(k=>`<label class="f"><span>${{x:'Position x',y:'Position y',w:'Breite',d:'Tiefe'}[k]}</span><input type="number" step="0.1" data-ak="${k}" value="${so.o[k]}"><em>m</em></label>`).join('')}
    <div class="f"><span>Publikum</span><div class="seg" data-aseg><button type="button" data-v="0" class="${!so.o.st?'on':''}">sitzend 1,2 m</button><button type="button" data-v="1" class="${so.o.st?'on':''}">stehend 1,7 m</button></div><em></em></div>
    <div class="row"><button class="btn sm" data-act="adup">Duplizieren</button><button class="btn sm" data-act="adel">Löschen</button></div></div>`:'<p class="hint">Fläche im Grundriss oder in der Liste anklicken, um sie zu bearbeiten.</p>'}
  </div>`);}
 if(S.tab==='lsp'){const mn=S.main,recs=recommend().slice(0,3);const m=spk(mn.type||recs[0]?.m.id);
  h=`<div class="sec"><h3>Empfehlung <small>${esc(a.n.replace('­',''))} · ${fmt(recs[0]?.dist,0)} m Wurfweite</small></h3>
   <div class="libl">${recs.map((r,i)=>`<button data-rec="${r.m.id}" class="${mn.type===r.m.id?'on':''}"><b>${i+1}. ${esc(sName(r.m))} · ${TYN[r.m.t]}</b><span>${esc(r.why.join(' · '))}</span></button>`).join('')}</div>
   <p class="hint">Anklicken übernimmt den Typ als Hauptbeschallung.</p></div>
  <div class="sec"><h3>Hauptbeschallung</h3>
   ${segH('main.mode',[['auto','Auto'],['man','Manuell']])}
   <p class="hint">${mn.mode==='auto'?'Auto wählt Typ, Anzahl, Höhe und Ausrichtung und ergänzt Delays, Frontfills und Subs so, dass die Publikumsflächen bestmöglich abgedeckt sind.':'Manuell: Typ und Anzahl selbst bestimmen. Arrays bekommen den Splay automatisch passend zur Publikumsfläche.'}</p>
   ${segH('main.cfg',[['lr','L / R'],['lcr','L-C-R'],['mono','Mono']])}
   <label class="f"><span>Lautsprecher</span><select data-k="main.type" data-re ${mn.mode==='auto'?'disabled':''}>${spkOpts(['la','pt'],mn.type)}</select><em></em></label>
   ${m.t==='la'?num('main.n','Elemente je Array','Stk',1,1,24,'',true):''}
   ${num('main.z',m.t==='la'?'Unterkante Array':'Höhe Box','m',0.1,0.3,30,'',true)}
   <p class="hint" style="margin-top:0">${specLine(m)} ${m.t==='la'&&mn.n?`· Array ${fmt(mn.n*m.hel,2)} m, ${fmt(mn.n*m.kg,0)} kg`:''}</p>
   <div class="row"><button class="btn sm pri" data-act="auto">${mn.mode==='auto'?'Auto-Beschallung neu berechnen':'Hauptsystem neu setzen'}</button></div>
   <div class="out" id="oRes"></div></div>
  <div class="sec"><h3>Weitere Lautsprecher</h3>
   <label class="f"><span>Typ</span><select id="addType">${spkOpts(['pt','la','sub','mon'],FILLS[m.b].dl)}</select><em></em></label>
   <label class="f"><span>Rolle</span><select id="addRole">${Object.entries(ROLE).filter(([k])=>k!=='main').map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><em></em></label>
   <div class="row"><button class="btn sm" data-act="sadd">+ Lautsprecher einfügen</button><button class="btn sm" data-act="sclear">Zusätze entfernen</button></div></div>
  <div class="sec"><h3>Gewichte & Rigging</h3>
   ${num('cab.box','Kabel je Box','kg',0.1,0,20)}${num('cab.arr','Kabel je Array (Loom)','kg',1,0,200)}
   <p class="hint">Verkabelungspauschale: Verbindungskabel je Box plus Kabelstrang je Array bis zum Hängepunkt. Flugrahmen werden je Array automatisch ergänzt.</p><div class="out" id="oW"></div></div>
  ${so&&so.k==='spk'?spkProps(so.o):'<div class="sec"><p class="hint">Lautsprecher im Grundriss anklicken: verschieben, am Griff drehen, Werte unten anpassen.</p></div>'}`;}
 P.innerHTML=h;renderTool();refresh();
}
function updSpl(){const so=selObj();if(!so||so.k!=='spk')return;const E=prep(so.o).els||[];document.querySelectorAll('.spr span').forEach((sp,i)=>{if(E[i])sp.textContent=fmt(E[i].a,1)+'° ab'})}
function splayUI(s,m){const E=prep(s).els||[],man=s.splM==='man';
 return `<div class="f"><span>Winkelung</span><div class="seg" data-splm><button type="button" data-v="auto" class="${man?'':'on'}">Auto</button><button type="button" data-v="man" class="${man?'on':''}">Manuell</button></div><em></em></div>
 ${man?`<label class="f"><span>Neigung oberste Box</span><input type="number" step="0.5" min="-30" max="60" data-sk="top" value="${fmt(E[0]?.a,1).replace(',','.')}"><em>°</em></label>`:''}
 <div class="spg">${E.map((e,i)=>`<div class="spr"><b>${i+1}</b><span>${fmt(e.a,1)}° ab</span>${i===0?'<em>Top</em>':man?`<label><input type="number" min="0" max="${m.spl||10}" step="1" data-spl="${i-1}" value="${Math.round(e.sp)}" aria-label="Winkel Box ${i} zu ${i+1}"><em>°</em></label>`:`<em>${fmt(e.sp,1)}°</em>`}</div>`).join('')}</div>
 <p class="hint">Oben: Neigung der obersten Box (positiv = nach unten). Je Zeile: Winkel zur Box darüber, 0–${m.spl||10}° ${m.b==='d&b audiotechnik'?'in 1°-Schritten':''}. ${man?'':'Auto verteilt die Boxen J-förmig auf die Publikumsfläche.'}</p>
 ${man?`<div class="row"><button class="btn sm" data-act="splcopy">Auf alle ${esc(m.m)}-Arrays übertragen</button><button class="btn sm" data-act="splmirror">Werte aus Auto übernehmen</button></div>`:''}`}
const specLine=m=>`${esc(sName(m))}: max. ${m.pk} dB peak · ${m.h?m.h+'°':''}${m.v?' × '+m.v+'°':m.t==='sub'?(m.card?'kardioid':'omni'):' horizontal'}${m.spl?' · Splay 0–'+m.spl+'°':''}${m.card&&m.t!=='sub'?' · kardioid':''}${m.f?' · '+m.f[0]+' Hz – '+fmt(m.f[1]/1000,m.f[1]%1000?1:0)+' kHz':''} · ${fmt(m.kg,1)} kg ${m.q==='h'?'<span class="chip ok">Herstellerdaten</span>':'<span class="chip warn">ca.-Werte</span>'}`;
function spkProps(s){const m=spk(s.type);
 return `<div class="sec"><h3>${esc(s.lbl||ROLE[s.role])} <small>${esc(sName(m))}</small></h3><p class="hint" style="margin-top:0">${specLine(m)}</p>
  <label class="f"><span>Typ</span><select data-sk="type">${spkOpts(m.t==='sub'?['sub']:m.t==='mon'?['mon']:['la','pt'],s.type,false)}</select><em></em></label>
  <label class="f"><span>Bezeichnung</span><input type="text" data-sk="lbl" value="${esc(s.lbl||'')}"><em></em></label>
  ${[['x','Position x','m',0.1],['y','Position y','m',0.1],['z',m.t==='la'?'Unterkante':'Höhe','m',0.1],['rot','Drehung','°',1]].map(([k,l,u,st])=>`<label class="f"><span>${l}</span><input type="number" step="${st}" data-sk="${k}" value="${s[k]}"><em>${u}</em></label>`).join('')}
  ${m.t==='pt'||m.t==='mon'?`<label class="f"><span>${m.t==='mon'?'Neigung (nach oben = negativ)':'Neigung (nach unten)'}</span><input type="number" step="1" data-sk="tilt" value="${s.tilt}"><em>°</em></label>`:''}
  ${m.t==='la'?`<label class="f"><span>Elemente</span><input type="number" step="1" min="1" max="24" data-sk="n" value="${s.n}"><em>Stk</em></label>${splayUI(s,m)}`:''}
  ${m.t!=='sub'?`<label class="f"><span>Pegel</span><div class="rng"><input type="range" data-sk="g" min="-30" max="10" step="0.5" value="${s.g}"><input type="number" data-sk="g" step="0.5" value="${s.g}"></div><em>dB</em></label>`:''}
  <div class="out"><dl>${(()=>{const w=wOf(s);return `<dt>Boxen</dt><dd>${w.n} × ${fmt(w.m.kg,1)} kg = ${fmt(w.box,1)} kg</dd>${w.rig?`<dt>${esc(w.rig.n)}</dt><dd>${fmt(w.rk,1)} kg${w.rig.q==='c'?' (ca.)':''}</dd><dt>Verkabelung</dt><dd>${fmt(w.cab,1)} kg</dd><dt><b>Summe Hängepunkt</b></dt><dd>${fmt(w.sum,1)} kg</dd>`:''}`})()}<dt>Delay (zum nächsten Main)</dt><dd>${fmt(delayOf(s),1)} ms</dd>${m.t==='la'?`<dt>Splay gesamt</dt><dd>${fmt((prep(s).els||[]).reduce((q,e)=>q+(e.sp||0),0),0)}° (${s.splM==='man'?'manuell':'auto'})</dd>`:''}</dl></div>
  <div class="row"><button class="btn sm" data-act="sdup">Duplizieren</button><button class="btn sm" data-act="sdel">Löschen</button></div></div>`}

/* ================= Delay-Rechner ================= */
const DCOL=['#DC325A','#e8a317','#1eaadc','#2fa36b'];
function dlyPanel(){const D=S.dly,n=clamp(Math.round(+D.n||1),1,4);
 return `<div class="sec"><h3>Delay-Rechner <small>1–4 Delaylinien</small></h3><p class="hint">Berechnet je Delaylinie die Verzögerung, damit ihr Schall am Referenzpunkt kurz nach dem Main ankommt. So bleibt die Ortung auf der Bühne (Haas-Effekt).</p>
 <div class="f"><span>Delaylinien</span>${segH('dly.n',[[1,'1'],[2,'2'],[3,'3'],[4,'4']])}<em></em></div>
 <div class="row"><button class="btn sm" data-act="dlyplan">Aus Grundriss übernehmen</button></div><p class="hint">Übernimmt Abstände und Höhen der Delays aus dem Tab „Lautsprecher“.</p></div>
 <div class="sec"><h3>Main &amp; Hörer</h3>${num('dly.zm','Höhe Main','m',0.1,0,40)}${num('dly.ear','Ohrhöhe','m',0.1,0,3)}${num('dly.ref','Referenzpunkt hinter Linie','m',0.5,0,50)}${num('T','Temperatur','°C',1,-10,45)}${num('haas','Haas-Vorlauf','ms',1,0,30)}<p class="hint">Höhe Main = akustische Mitte von Array bzw. Box. Referenzpunkt = Hörplatz, an dem Main und Delay zeitrichtig ankommen sollen (meist ca. 1/3 der Delay-Zone). Haas-Vorlauf üblich 5–15 ms.</p></div>
 ${D.L.slice(0,n).map((L,i)=>`<div class="sec"><h3><i class="dot" style="background:${DCOL[i]}"></i>Delaylinie ${i+1}</h3>${num(`dly.L.${i}.d`,'Abstand zum Main','m',0.5,0,500)}${num(`dly.L.${i}.z`,'Höhe Delay','m',0.1,0,40)}${i?`<div class="f"><span>Ausrichten auf</span>${segH(`dly.L.${i}.b`,[['main','Main'],['prev','Linie '+i]])}<em></em></div><p class="hint">„Linie ${i}“ wählen, wenn der Main hier kaum noch ankommt.</p>`:''}</div>`).join('')}
 <div class="sec"><h3>Am Prozessor einstellen</h3><div class="out" id="oDly"></div></div>`}
function dlyCalc(){const D=S.dly,c=cS(S.T),n=clamp(Math.round(+D.n||1),1,4),e=+D.ear||0,r=Math.max(0,+D.ref||0),h=+S.haas||0,zm=+D.zm||0,out=[];
 for(let i=0;i<n;i++){const L=D.L[i],d=+L.d||0,z=+L.z||0,px=d+r;
  const own=Math.hypot(r,z-e),tOwn=own/c*1000,dm=Math.hypot(px,zm-e),tMain=dm/c*1000;
  let ref='Main',geo;
  if(L.b==='prev'&&i>0){const P=out[i-1],dp=Math.hypot(px-P.d,P.z-e);geo=P.del+dp/c*1000-tOwn;ref='Linie '+i}else geo=tMain-tOwn;
  const del=geo+(ref==='Main'?h:h);
  out.push({i,d,z,px,own,dm,tMain,tOwn,geo,del,ref,smp:Math.round(del*48),rel:i?del-out[i-1].del:del,lag:del+tOwn-tMain,bad:del<0,ord:i>0&&d<=out[i-1].d})}
 return {out,c,h,e,r,zm}}
function renderDly(){const host=$('#vdly');if(!host||host.hidden)return;const {out,c,h,e,r,zm}=dlyCalc();
 const o=$('#oDly');if(o)o.innerHTML=`<dl>${out.map(q=>`<dt><i class="dot" style="background:${DCOL[q.i]}"></i>Linie ${q.i+1}${q.ref!=='Main'?' (auf '+q.ref+')':''}</dt><dd>${fmt(q.del,1)} ms</dd>`).join('')}</dl>`;
 const W=960,H=300,mL=44,mR=24,mT=28,mB=40,maxX=Math.max(10,...out.map(q=>q.px))*1.06,maxZ=Math.max(4,zm,...out.map(q=>q.z))*1.3;
 const X=v=>mL+v/maxX*(W-mL-mR),Y=v=>H-mB-v/maxZ*(H-mT-mB);let g='';
 const st=maxX>120?20:maxX>60?10:5;for(let m=0;m<=maxX;m+=st)g+=`<line x1="${X(m)}" y1="${Y(0)}" x2="${X(m)}" y2="${Y(maxZ)}" stroke="rgba(255,255,255,.06)"/><text x="${X(m)}" y="${Y(0)+18}" fill="#aab3bd" font-size="11" text-anchor="middle">${m} m</text>`;
 g+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(maxX)}" y2="${Y(0)}" stroke="rgba(255,255,255,.5)" stroke-width="1.5"/><line x1="${X(0)}" y1="${Y(e)}" x2="${X(maxX)}" y2="${Y(e)}" stroke="rgba(255,255,255,.3)" stroke-dasharray="5 4"/><text x="${X(maxX)}" y="${Y(e)-6}" fill="#aab3bd" font-size="11" text-anchor="end">Ohrhöhe ${fmt(e,1)} m</text>`;
 out.forEach(q=>{const col=DCOL[q.i];
  g+=`<line x1="${X(0)}" y1="${Y(zm)}" x2="${X(q.px)}" y2="${Y(e)}" stroke="rgba(255,255,255,.35)"/><line x1="${X(q.d)}" y1="${Y(q.z)}" x2="${X(q.px)}" y2="${Y(e)}" stroke="${col}" stroke-width="2"/>`;
  g+=`<line x1="${X(q.d)}" y1="${Y(0)}" x2="${X(q.d)}" y2="${Y(q.z)}" stroke="${col}" stroke-width="2"/><rect x="${X(q.d)-6}" y="${Y(q.z)-8}" width="12" height="16" rx="2" fill="${col}" stroke="#fff"/><circle cx="${X(q.px)}" cy="${Y(e)}" r="5" fill="#121130" stroke="${col}" stroke-width="2"/>`;
  g+=`<text x="${X(q.d)}" y="${Y(q.z)-14}" fill="#fff" font-size="12" font-weight="800" text-anchor="middle">Linie ${q.i+1} · ${fmt(q.del,1)} ms</text>`});
 g+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(zm)}" stroke="#fff" stroke-width="2"/><rect x="${X(0)-7}" y="${Y(zm)-10}" width="14" height="20" rx="2" fill="#fff"/><text x="${X(0)+12}" y="${Y(zm)-12}" fill="#fff" font-size="12" font-weight="800">Main</text>`;
 const tm=Math.max(10,...out.map(q=>q.del))*1.08,pc=v=>clamp(v/tm*100,0,100);
 const bars=out.map(q=>`<div class="phb" style="grid-template-columns:70px minmax(0,1fr) 110px"><b style="color:${DCOL[q.i]}">Linie ${q.i+1}</b><div class="ubar2"><i style="width:${pc(q.del-h)}%;background:${DCOL[q.i]}"></i><i style="left:${pc(q.del-h)}%;width:${pc(h)}%;background:${DCOL[q.i]};opacity:.45;border-radius:0 5px 5px 0"></i></div><span><b>${fmt(q.del,1)} ms</b></span></div>`).join('');
 const stat=q=>q.bad?chip(0,'negativ – Abstände prüfen'):q.ord?chip(0,'Reihenfolge prüfen',1):q.lag>30?chip(0,'Echo-Gefahr',1):chip(1,'ok');
 host.innerHTML=`<div style="max-width:1000px"><div class="lkpi"><div><span>Schallgeschwindigkeit</span><b>${fmt(c,1)} m/s</b></div><div><span>Temperatur</span><b>${fmt(S.T,0)} °C</b></div><div><span>Haas-Vorlauf</span><b>${fmt(h,0)} ms</b></div><div><span>Delaylinien</span><b>${out.length}</b></div></div>
 <div class="pc"><h4>Schnitt entlang der Beschallungsachse</h4><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Schnitt mit Main, Delaylinien und Referenzpunkten">${g}</svg><p class="hint" style="color:#aab3bd">Kreise = Referenzpunkte ${fmt(r,1)} m hinter jeder Linie in Ohrhöhe. Weiß: Weg vom Main, farbig: Weg vom Delay.</p></div>
 <div class="pc" style="margin-top:14px"><h4>Einzustellende Delayzeit <small style="color:#aab3bd;font-weight:600">kräftig = Laufzeit, hell = Haas-Vorlauf</small></h4><div class="phbars" style="max-width:none">${bars}</div></div>
 <div class="pc" style="margin-top:14px"><h4>Ergebnis</h4><div style="overflow:auto"><table class="mtab"><thead><tr><th>Linie</th><th class="n">Abstand</th><th class="n">Höhe</th><th>Bezug</th><th class="n">Weg Main → Ref.</th><th class="n">Weg Delay → Ref.</th><th class="n">Laufzeit</th><th class="n">+ Haas</th><th class="n">Delay</th><th class="n">Δ zur Vorlinie</th><th class="n">Samples 48 kHz</th><th>Status</th></tr></thead><tbody>${out.map(q=>`<tr><td><i class="dot" style="background:${DCOL[q.i]}"></i>Linie ${q.i+1}</td><td class="n">${fmt(q.d,1)} m</td><td class="n">${fmt(q.z,1)} m</td><td>${q.ref}</td><td class="n">${fmt(q.dm,1)} m</td><td class="n">${fmt(q.own,1)} m</td><td class="n">${fmt(q.del-h,1)} ms</td><td class="n">${fmt(h,0)} ms</td><td class="n"><b>${fmt(q.del,1)} ms</b></td><td class="n">${q.i?fmt(q.rel,1)+' ms':'–'}</td><td class="n">${fmt(q.smp,0)}</td><td>${stat(q)}</td></tr>`).join('')}</tbody></table></div>
 <p class="hint" style="color:#aab3bd">Delay = Laufzeitdifferenz zum Referenzpunkt + Haas-Vorlauf, bezogen auf den Main (bzw. auf die vorherige Linie). Kommt eine Linie mehr als 30 ms nach dem Main an, droht ein hörbares Echo. Planungswerte – vor Ort mit Messsystem (z. B. Smaart) prüfen.</p></div></div>`}

/* ================= Werkzeugleiste ================= */
function renderTool(){
 if(S.mode==='room'&&S.tab==='dly'){$('#tool').innerHTML='<span class="ti">Delay-Rechner · Schnitt entlang der Beschallungsachse und einzustellende Zeiten je Delaylinie</span>';return}
 if(S.mode==='sys'){$('#tool').innerHTML=`<span class="ti">Signalfluss: Quellen → Stageboxen → Pult → Ausgänge → Endstufen → Lautsprecher</span>`;return}
 if(S.mode==='lex'){$('#tool').innerHTML=`<span class="ti">${S.lexTab==='pol'?'Richtcharakteristik: Mikrofone und Lautsprecher im Vergleich · Modellrechnung':'Signal- und Protokollarten – Nachschlagen für Planung und Aufbau'}</span>`;return}
 if(S.mode==='mic'){const M=S.mic;$('#tool').innerHTML=`<div class="grp">${[['plot','Stageplot'],['tiles','Kanalübersicht']].map(([v,l])=>`<button data-mview="${v}" class="${M.view===v?'on':''}">${l}</button>`).join('')}</div><span class="ti">${M.view==='plot'?'Kanäle, Objekte und Stageboxen ziehen · Griff dreht das Mikrofon · Entf löscht':'Alle Kanäle als Karten – anklicken zum Bearbeiten'}</span>`;return}$('#tool').innerHTML=`<div class="grp">${[['top','Draufsicht'],['sec','Schnitt']].map(([v,l])=>`<button data-view="${v}" class="${S.view===v?'on':''}">${l}</button>`).join('')}</div>
 <label><input type="checkbox" data-k="wedge" ${S.wedge?'checked':''}> Abstrahlwinkel</label><label><input type="checkbox" data-k="bass" ${S.bass?'checked':''}> Bass 63 Hz</label>
 <span class="ti">${S.view==='sec'?'Schnitt durch das ausgewählte Array bzw. Main L':'Ziehen: verschieben · Ecken: Größe · Griff: drehen · Entf: löschen'}</span>`}

/* ================= Zeichnen ================= */
const ACOL=['#DC325A','#8E306A','#2D2D7D','#e8a317','#2fa36b','#1eaadc'];
const COLS=[[-12,[30,45,110]],[-6,[30,170,220]],[-3,[47,163,107]],[0,[47,190,107]],[3,[232,200,40]],[6,[220,50,90]]];
function colOf(d){if(d<=COLS[0][0])return COLS[0][1];for(let i=1;i<COLS.length;i++)if(d<=COLS[i][0]){const [a,ca]=COLS[i-1],[b,cb]=COLS[i],t=(d-a)/(b-a);return ca.map((v,k)=>Math.round(v+(cb[k]-v)*t))}return COLS[COLS.length-1][1]}
const SCOLS=[[-24,[18,17,48]],[-18,[45,45,125]],[-12,[142,48,106]],[-6,[220,50,90]],[-3,[242,140,90]],[0,[255,236,170]]];
function scolOf(d){if(d<=SCOLS[0][0])return SCOLS[0][1];for(let i=1;i<SCOLS.length;i++)if(d<=SCOLS[i][0]){const [a,ca]=SCOLS[i-1],[b,cb]=SCOLS[i],t=(d-a)/(b-a);return ca.map((v,k)=>Math.round(v+(cb[k]-v)*t))}return SCOLS[SCOLS.length-1][1]}
let V=null;const off=document.createElement('canvas');
function fitCanvas(cv,host){const W=host.clientWidth,H=host.clientHeight,d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.max(1,Math.round(W*d));cv.height=Math.max(1,Math.round(H*d));cv.style.width=W+'px';cv.style.height=H+'px'}const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);return {x,W,H}}
function bassGrid(nx,ny){const subs=S.spk.filter(s=>spk(s.type).t==='sub');const R=S.room,g=new Float32Array(nx*ny);if(!subs.length)return null;const c=cS(S.T),k=2*Math.PI*63/c;
 for(let j=0;j<ny;j++){const y=(j+0.5)*R.D/ny;for(let i=0;i<nx;i++){const x=(i+0.5)*R.W/nx;let re=0,im=0;for(const s of subs){const r=Math.max(0.5,Math.hypot(x-s.x,y-s.y));const sm=spk(s.type);let A=10**((sm.pk-135)/20)/r;if(sm.card){const c2=((x-s.x)*Math.cos(s.rot*D2R)+(y-s.y)*Math.sin(s.rot*D2R))/r;A*=Math.max(0.05,0.5+0.5*c2)}re+=A*Math.cos(-k*r);im+=A*Math.sin(-k*r)}g[j*nx+i]=20*lg(Math.hypot(re,im)+1e-9)}}return g}
function draw(){
 if(S.mode==='mic'){drawMic();return}
 if(S.mode==='sys')return;
 const C=CALC;if(!C)return;const host=$('#vp'),cv=$('#cv');if(!host.clientWidth)return;const {x,W,H}=fitCanvas(cv,host);
 x.fillStyle='#121130';x.fillRect(0,0,W,H);
 if(S.view==='sec'){drawSec(x,W,H);return}
 const R=S.room,mL=40,mT=72,mR=20,mB=30;const sc=Math.min((W-mL-mR)/R.W,(H-mT-mB)/R.D);const ox=mL+(W-mL-mR-R.W*sc)/2,oy=mT+(H-mT-mB-R.D*sc)/2;
 const X=v=>ox+v*sc,Y=v=>oy+v*sc;V={X,Y,sc,ox,oy};
 // Heatmap via Offscreen
 drawPlan(x,X,Y,sc);
 off.width=C.nx;off.height=C.ny;const ox2=off.getContext('2d'),img=ox2.createImageData(C.nx,C.ny),T=target();
 let bg=null,bmax=-1e9;if(S.bass){bg=bassGrid(C.nx,C.ny);if(bg)for(let i=0;i<bg.length;i++)if(C.inA[i])bmax=Math.max(bmax,bg[i]);if(bmax<-1e8&&bg)bmax=Math.max(...bg)}
 for(let i=0;i<C.nx*C.ny;i++){let c,al;if(S.bass){if(!bg){c=[18,17,48];al=255}else{c=scolOf(bg[i]-bmax);al=C.inA[i]?255:120}}else{c=C.full.length?colOf(C.grid[i]-T):[30,30,60];al=C.inA[i]===1?240:C.inA[i]===2?220:90}
  if(PLANIMG&&S.plan.on)al=Math.round(al*S.plan.sim);img.data[i*4]=c[0];img.data[i*4+1]=c[1];img.data[i*4+2]=c[2];img.data[i*4+3]=al}
 ox2.putImageData(img,0,0);x.imageSmoothingEnabled=true;x.drawImage(off,X(0),Y(0),R.W*sc,R.D*sc);
 // Raster
 x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=1;for(let m=0;m<=R.W;m++){x.beginPath();x.moveTo(X(m),Y(0));x.lineTo(X(m),Y(R.D));x.stroke()}for(let m=0;m<=R.D;m++){x.beginPath();x.moveTo(X(0),Y(m));x.lineTo(X(R.W),Y(m));x.stroke()}
 x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;x.strokeRect(X(0),Y(0),R.W*sc,R.D*sc);
 x.fillStyle='#aab3bd';x.font='600 11px Manrope,sans-serif';x.textAlign='center';x.textBaseline='bottom';const st=R.W>60?10:5;for(let m=0;m<=R.W;m+=st)x.fillText(m+' m',X(m),Y(0)-4);
 x.textAlign='right';x.textBaseline='middle';for(let m=0;m<=R.D;m+=st)x.fillText(m+' m',X(0)-5,Y(m));
 // Bühne
 const s=S.stage;x.setLineDash([2,3]);x.strokeStyle=S.sel==='stage'?'#fff':'rgba(255,255,255,.85)';x.lineWidth=S.sel==='stage'?2.2:1.4;x.strokeRect(X(s.x),Y(s.y),s.w*sc,s.d*sc);x.setLineDash([]);
 const f=stageFront();x.strokeStyle='#DC325A';x.lineWidth=3;x.beginPath();if(f.ax){x.moveTo(X(f.px),Y(s.y));x.lineTo(X(f.px),Y(s.y+s.d))}else{x.moveTo(X(s.x),Y(f.py));x.lineTo(X(s.x+s.w),Y(f.py))}x.stroke();
 x.font='800 11px Manrope,sans-serif';x.textAlign='center';x.textBaseline='middle';{const t='BÜHNE · Ohr '+fmt(s.h+1.7,1)+' m',tw=x.measureText(t).width+12;x.fillStyle='rgba(18,17,48,.75)';x.fillRect(X(s.x+s.w/2)-tw/2,Y(s.y)+4,tw,18);x.fillStyle='#fff';x.fillText(t,X(s.x+s.w/2),Y(s.y)+13)}
 // Flächen
 S.areas.forEach((a,i)=>{const on=S.sel===a.id;x.setLineDash(on?[]:[6,4]);x.strokeStyle=on?'#fff':ACOL[i%ACOL.length];x.lineWidth=on?2.2:1.6;x.strokeRect(X(a.x),Y(a.y),a.w*sc,a.d*sc);x.setLineDash([]);
  x.fillStyle='rgba(18,17,48,.75)';const t=a.n+(C.areas[i]&&isFinite(C.areas[i].med)&&!S.bass?' · '+fmt(C.areas[i].in3,0)+' % im Ziel':'');x.font='700 11.5px Manrope,sans-serif';const tw=x.measureText(t).width+12;x.fillRect(X(a.x)+4,Y(a.y)+4,tw,20);x.fillStyle='#fff';x.textAlign='left';x.fillText(t,X(a.x)+10,Y(a.y)+14)});
 // Griffe ausgewählte Fläche
 const so=selObj();if(so&&so.k!=='spk'){const o=so.o;[[o.x,o.y],[o.x+o.w,o.y],[o.x,o.y+o.d],[o.x+o.w,o.y+o.d]].forEach(([a,b])=>{x.fillStyle='#fff';x.fillRect(X(a)-5,Y(b)-5,10,10);x.strokeStyle='#DC325A';x.lineWidth=2;x.strokeRect(X(a)-5,Y(b)-5,10,10)})}
 // Lautsprecher
 const RC={main:'#DC325A',dl:'#8E306A',ff:'#e8a317',fill:'#1eaadc',sub:'#2D2D7D',mon:'#2fa36b'};
 S.spk.forEach(q=>{const m=spk(q.type),on=S.sel===q.id;const px=X(q.x),py=Y(q.y);
  if(S.wedge&&m.t!=='sub'){const L=Math.min(10,Math.max(4,R.W/4))*sc,a0=(q.rot-m.h/2)*D2R,a1=(q.rot+m.h/2)*D2R;x.fillStyle=RC[q.role]+'22';x.strokeStyle=RC[q.role]+'aa';x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.arc(px,py,L,a0,a1);x.closePath();x.fill();x.stroke()}
  x.save();x.translate(px,py);x.rotate(q.rot*D2R);const w=m.t==='la'?16:m.t==='sub'?14:12,hh=m.t==='la'?22:m.t==='sub'?14:14;x.fillStyle=RC[q.role]||'#888';x.strokeStyle=on?'#fff':'rgba(255,255,255,.8)';x.lineWidth=on?2.5:1.2;
  x.beginPath();if(m.t==='sub')x.rect(-w/2,-hh/2,w,hh);else{x.moveTo(-w/2,-hh/2);x.lineTo(w/2,-hh/3);x.lineTo(w/2,hh/3);x.lineTo(-w/2,hh/2);x.closePath()}x.fill();x.stroke();x.restore();
  x.fillStyle='#fff';x.font='800 10.5px Manrope,sans-serif';x.textAlign='center';if(m.t==='sub'){x.textBaseline='top';x.fillStyle='#aab3bd';x.fillText(q.lbl||'',px,py+9)}else{x.textBaseline='bottom';x.fillText(q.lbl||'',px,py-14)}
  if(on&&m.t!=='sub'){const hx=px+Math.cos(q.rot*D2R)*34,hy=py+Math.sin(q.rot*D2R)*34;x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.moveTo(px,py);x.lineTo(hx,hy);x.stroke();x.beginPath();x.arc(hx,hy,6,0,7);x.fillStyle='#DC325A';x.fill();x.stroke()}});
}
function secLine(){const s=S.spk.find(q=>q.id===S.sel&&spk(q.type).t!=='sub')||S.spk.find(q=>q.role==='main');return s}
function drawSec(x,W,H){
 const s=secLine();x.fillStyle='#aab3bd';x.font='700 13px Manrope,sans-serif';x.textAlign='center';
 if(!s){x.fillText('Kein Lautsprecher gesetzt – „Auto-Beschallung“ im Tab Lautsprecher ausführen.',W/2,H/2);return}
 const m=spk(s.type),o=prep(s),R=S.room,ax=Math.cos(s.rot*D2R),ay=Math.sin(s.rot*D2R);
 let dmax=0;for(let d=0;d<300;d+=0.2){const px=s.x+ax*d,py=s.y+ay*d;if(px<0||py<0||px>R.W||py>R.D)break;dmax=d}dmax=Math.max(dmax,5);
 const mL=50,mR=24,mT=150,mB=40,sx=(W-mL-mR)/dmax,sy=(H-mT-mB)/R.H,sc=Math.min(sx,sy*1.0);const X=d=>mL+d*sx,Y=z=>H-mB-z*sy;
 // Publikum entlang Linie
 const seg=[];let cur=null;for(let d=0;d<=dmax;d+=0.1){const px=s.x+ax*d,py=s.y+ay*d;const a=S.areas.find(q=>px>=q.x&&px<=q.x+q.w&&py>=q.y&&py<=q.y+q.d);if(a&&!cur){cur={d0:d,a}}if((!a||d+0.1>dmax)&&cur){cur.d1=d;seg.push(cur);cur=null}}
 x.fillStyle='#1a1842';x.fillRect(X(0),Y(R.H),dmax*sx,R.H*sy);
 x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1.5;x.beginPath();x.moveTo(X(0),Y(0));x.lineTo(X(dmax),Y(0));x.stroke();x.setLineDash([5,4]);x.beginPath();x.moveTo(X(0),Y(R.H));x.lineTo(X(dmax),Y(R.H));x.stroke();x.setLineDash([]);
 seg.forEach(g=>{const e=earOf(g.a);x.fillStyle='rgba(142,48,106,.35)';x.fillRect(X(g.d0),Y(e),(g.d1-g.d0)*sx,e*sy);x.fillStyle='#fff';x.font='600 11px Manrope,sans-serif';x.textAlign='center';x.fillText(g.a.n,X((g.d0+g.d1)/2),Y(0)+16)});
 x.fillStyle='#aab3bd';x.font='600 11px Manrope,sans-serif';x.textAlign='right';for(let z=0;z<=R.H;z+=R.H>12?4:2)x.fillText(z+' m',mL-6,Y(z)+4);x.textAlign='center';const st=dmax>60?10:5;for(let d=0;d<=dmax;d+=st)x.fillText(d+' m',X(d),H-mB+30);
 // Strahlen
 const ray=(z0,a,col)=>{const t=Math.tan(a*D2R);if(t<=0.001){x.strokeStyle=col;x.beginPath();x.moveTo(X(0),Y(z0));x.lineTo(X(dmax),Y(z0-t*dmax));x.stroke();return}const e=seg.length?earOf(seg[0].a):art().ear;const d=(z0-e)/t;x.strokeStyle=col;x.beginPath();x.moveTo(X(0),Y(z0));x.lineTo(X(Math.min(d,dmax)),Y(z0-t*Math.min(d,dmax)));x.stroke()};
 x.lineWidth=1.2;
 if(m.t==='la'){o.els.forEach((e,i)=>{ray(e.z,e.a,`hsla(${340-i*(120/Math.max(1,o.els.length-1))},80%,62%,.85)`);x.save();x.translate(X(0),Y(e.z));x.rotate(e.a*D2R);x.fillStyle='#DC325A';x.strokeStyle='#fff';x.lineWidth=1;x.fillRect(-10,-m.hel*sy/2,14,m.hel*sy);x.strokeRect(-10,-m.hel*sy/2,14,m.hel*sy);x.restore()})}
 else{[s.tilt-m.v/2,s.tilt,s.tilt+m.v/2].forEach((a,i)=>ray(s.z,a,i===1?'#fff':'rgba(220,50,90,.8)'));x.fillStyle='#DC325A';x.fillRect(X(0)-8,Y(s.z)-8,14,16)}
 // Pegelkurve oben
 const T=target(),C=CALC,y0=T-15,y1=T+9,cT=30,cH=mT-60,Yc=v=>cT+(1-(clamp(v,y0,y1)-y0)/(y1-y0))*cH;
 x.fillStyle='rgba(47,190,107,.15)';x.fillRect(X(0),Yc(T+3),dmax*sx,Yc(T-3)-Yc(T+3));
 x.strokeStyle='rgba(255,255,255,.2)';x.beginPath();x.moveTo(X(0),Yc(T));x.lineTo(X(dmax),Yc(T));x.stroke();
 const own=[o];x.lineWidth=2;['all','own'].forEach(k=>{x.strokeStyle=k==='all'?'#fff':'#DC325A';x.beginPath();for(let i=0;i<=200;i++){const d=0.5+i/200*(dmax-0.5);const px=s.x+ax*d,py=s.y+ay*d;const a=S.areas.find(q=>px>=q.x&&px<=q.x+q.w&&py>=q.y&&py<=q.y+q.d);const v=sumRaw(k==='all'?C.full:own,px,py,a?earOf(a):art().ear)+C.G;i?x.lineTo(X(d),Yc(v)):x.moveTo(X(d),Yc(v))}x.stroke()});
 x.fillStyle='#cfd4da';x.font='600 11px Manrope,sans-serif';x.textAlign='left';x.fillText(`Pegel entlang der Achse von ${s.lbl||'Lautsprecher'} – weiß: Summe, rot: nur dieser Lautsprecher · grün: Ziel ±3 dB`,X(0),18);
 x.textAlign='right';x.fillText(fmt(T+9,0)+' dB',mL-6,cT+4);x.fillText(fmt(T-15,0)+' dB',mL-6,cT+cH+4);
}

/* ================= Refresh ================= */
const chip=(ok,t,w)=>`<span class="chip ${ok?'ok':w?'warn':'bad'}">${t}</span>`;
function refresh(res=1){
 if(S.mode==='mic'){refreshMic();return}
 if(S.mode==='lex'){refreshLex();return}
 if(S.mode==='sys'){refreshSys();return}
 if(S.tab==='dly')renderDly();
 const C=compute(res),T=target(),a=art();draw();
 const t=C.tot,mains=S.spk.filter(s=>s.role==='main');
 const o=$('#oRes');if(o)o.innerHTML=mains.length?`<dl><dt>Im Zielfenster ±3 dB</dt><dd>${fmt(t.in3,0)} % ${t.in3>=80?chip(1,'gut'):t.in3>=60?chip(0,'mittel',1):chip(0,'schwach')}</dd><dt>Im Fenster ±6 dB</dt><dd>${fmt(t.in6,0)} %</dd><dt>Unterversorgt (&lt; −6 dB)</dt><dd>${fmt(t.low,0)} %</dd><dt>Spanne (90 % der Fläche)</dt><dd>${fmt(t.p95-t.p5,1)} dB</dd><dt>Headroom (knappster Lautsprecher)</dt><dd>${fmt(C.hr,1)} dB ${C.hr>=a.hr?chip(1,'ok'):chip(0,'zu wenig')}</dd></dl>`:'<p class="hint" style="margin:0">Noch keine Hauptbeschallung gesetzt.</p>';
 {const oW=$('#oW');if(oW){const W=S.spk.map(wOf),arr=S.spk.filter(q=>spk(q.type).t==='la');oW.innerHTML=`<dl>${arr.map(q=>{const w=wOf(q);return `<dt>${esc(q.lbl||'Array')} (${w.n} × ${esc(w.m.m)})</dt><dd>${fmt(w.sum,0)} kg</dd>`}).join('')}<dt>Geflogen gesamt</dt><dd>${fmt(W.filter(w=>w.flown).reduce((q,w)=>q+w.sum,0),0)} kg</dd><dt>Alle Lautsprecher</dt><dd>${fmt(W.reduce((q,w)=>q+w.sum,0),0)} kg</dd></dl>`}}
 $('#hud').innerHTML=mains.length?`<b>${esc(a.n.replace('­',''))}</b> · Ziel <b>${fmt(T,0)} dB(A)</b><br>${mains.length} × ${spk(mains[0].type).t==='la'?mains[0].n+' ':''}${esc(sName(spk(mains[0].type)))}<br>±3 dB: <b>${fmt(t.in3,0)} %</b> · Headroom <b>${fmt(C.hr,1)} dB</b>`:'<b>Keine Hauptbeschallung</b><br>Tab „Lautsprecher“ → Auto-Beschallung';
 $('#legend').innerHTML=S.bass?`<div class="cbar sub"></div><div class="cbl"><span>−24</span><span>−12</span><span>−6</span><span>0 dB</span></div><div>Bass 63 Hz relativ, Subs kohärent</div>`:`<div class="cbar"></div><div class="cbl"><span>−12</span><span>−6</span><span>Ziel</span><span>+6 dB</span></div><div id="tip">Maus über den Raum: Pegel an der Stelle</div>`;
 $('#hud').hidden=$('#legend').hidden=S.view==='sec';
 if(res>1)return;
 const all=S.spk.map(s=>({s,m:spk(s.type)}));const kg=S.spk.reduce((q,s)=>q+wOf(s).sum,0);
 $('#res').innerHTML=`<div class="sum"><b>Abdeckung</b><span>±3 dB: <b>${fmt(t.in3,0)} %</b></span><span>±6 dB: <b>${fmt(t.in6,0)} %</b></span><span>Headroom: <b>${fmt(C.hr,1)} dB</b></span><span class="sp"></span><span>${all.length} Positionen · ${fmt(kg,0)} kg inkl. Rigging</span></div>
 <table><thead><tr><th>Fläche</th><th class="n">Größe</th><th>Ohrhöhe</th><th class="n">Median</th><th class="n">min / max (90 %)</th><th class="n">±3 dB</th><th class="n">unterversorgt</th></tr></thead><tbody>${C.areas.map((q,i)=>`<tr class="click" data-asel="${q.a.id}"><td><i class="dot" style="background:${ACOL[i%ACOL.length]}"></i>${esc(q.a.n)}</td><td class="n">${fmt(q.a.w*q.a.d,0)} m²</td><td>${q.a.st?'1,7 m stehend':'1,2 m sitzend'}</td><td class="n">${fmt(q.med,1)} dB</td><td class="n">${fmt(q.p5,1)} / ${fmt(q.p95,1)} dB</td><td class="n">${fmt(q.in3,0)} %</td><td class="n">${fmt(q.low,0)} %</td></tr>`).join('')}</tbody></table>
 <table><thead><tr><th>Lautsprecher</th><th>Rolle</th><th>Typ</th><th class="n">Anz.</th><th class="n">x / y</th><th class="n">Höhe</th><th class="n">Drehung / Neigung</th><th class="n">Pegel</th><th class="n">Delay</th><th class="n">Gewicht</th></tr></thead><tbody>${all.map(({s,m})=>`<tr class="click ${S.sel===s.id?'cur':''}" data-ssel="${s.id}"><td>${esc(s.lbl||'')}</td><td>${ROLE[s.role]}</td><td>${esc(sName(m))}</td><td class="n">${s.n||1}</td><td class="n">${fmt(s.x,1)} / ${fmt(s.y,1)} m</td><td class="n">${fmt(s.z,1)} m</td><td class="n">${Math.round(s.rot)}° / ${m.t==='pt'||m.t==='mon'?Math.round(s.tilt)+'°':m.t==='la'?(s.splM==='man'?'Splay manuell':'Splay auto'):'–'}</td><td class="n">${m.t==='sub'||m.t==='mon'?'–':(s.g>0?'+':'')+fmt(s.g,1)+' dB'}</td><td class="n">${fmt(delayOf(s),1)} ms</td><td class="n">${s.n>1?s.n+' × '+fmt(m.kg,1)+' = '+fmt(m.kg*s.n,1):fmt(m.kg,1)} kg</td></tr>`).join('')||'<tr><td colspan="10">Noch keine Lautsprecher.</td></tr>'}</tbody></table>
 ${(()=>{const W=S.spk.map(s=>({s,...wOf(s)})),fl=W.filter(w=>w.flown),tot=W.reduce((q,w)=>q+w.sum,0),tf=fl.reduce((q,w)=>q+w.sum,0);if(!W.length)return '';
  return `<div class="sum"><b>Gewichte & Hängepunkte</b><span>Kabel ${fmt(S.cab.box,1)} kg/Box + ${fmt(S.cab.arr,0)} kg/Array</span><span class="sp"></span><span>Geflogen: <b>${fmt(tf,0)} kg</b></span><span>Gesamt: <b>${fmt(tot,0)} kg</b></span></div>
  <table><thead><tr><th>Position</th><th>Typ</th><th class="n">Boxen</th><th>Flugrahmen / Halterung</th><th class="n">Rahmen</th><th class="n">Verkabelung</th><th class="n">Summe</th></tr></thead><tbody>${W.map(w=>`<tr class="click ${S.sel===w.s.id?'cur':''}" data-ssel="${w.s.id}"><td>${esc(w.s.lbl||'')}</td><td>${esc(sName(w.m))}</td><td class="n">${w.n} × ${fmt(w.m.kg,1)} = ${fmt(w.box,1)} kg</td><td>${w.rig?esc(w.rig.n)+(w.rig.q==='c'?' <span class="chip warn">ca.</span>':''):'Boden / Stativ'}</td><td class="n">${w.rig?fmt(w.rk,1)+' kg':'–'}</td><td class="n">${w.flown?fmt(w.cab,1)+' kg':'–'}</td><td class="n"><b>${fmt(w.sum,1)} kg</b></td></tr>`).join('')}
  <tr class="cur"><td colspan="6">Summe aller Lautsprecher inkl. Rigging und Verkabelung</td><td class="n">${fmt(tot,1)} kg</td></tr></tbody></table>`})()}`;
 save();
}

/* ================= Interaktion Canvas ================= */
let drag=null;
const toW=e=>{const b=$('#cv').getBoundingClientRect();return {x:(e.clientX-b.left-V.ox)/V.sc,y:(e.clientY-b.top-V.oy)/V.sc,px:e.clientX-b.left,py:e.clientY-b.top}};
function hit(p){
 const sel=S.spk.find(s=>s.id===S.sel);
 if(sel&&spk(sel.type).t!=='sub'){const hx=V.X(sel.x)+Math.cos(sel.rot*D2R)*34,hy=V.Y(sel.y)+Math.sin(sel.rot*D2R)*34;if(Math.hypot(p.px-hx,p.py-hy)<10)return {k:'rot',o:sel}}
 for(let i=S.spk.length-1;i>=0;i--){const s=S.spk[i];if(Math.hypot(p.px-V.X(s.x),p.py-V.Y(s.y))<13)return {k:'spk',o:s}}
 const so=selObj();if(so&&so.k!=='spk'){const o=so.o;const cs=[[o.x,o.y,'nw'],[o.x+o.w,o.y,'ne'],[o.x,o.y+o.d,'sw'],[o.x+o.w,o.y+o.d,'se']];for(const [a,b,c] of cs)if(Math.abs(p.px-V.X(a))<9&&Math.abs(p.py-V.Y(b))<9)return {k:'rs',o,c,sk:so.k}}
 for(let i=S.areas.length-1;i>=0;i--){const a=S.areas[i];if(p.x>=a.x&&p.x<=a.x+a.w&&p.y>=a.y&&p.y<=a.y+a.d)return {k:'rect',o:a,sk:'area'}}
 const s=S.stage;if(p.x>=s.x&&p.x<=s.x+s.w&&p.y>=s.y&&p.y<=s.y+s.d)return {k:'rect',o:s,sk:'stage'};
 return null}
const cv=$('#cv');
cv.addEventListener('pointerdown',e=>{if(S.mode==='sys')return;if(S.mode==='mic')return micDown(e);if(S.view!=='top'||!V)return;const p=toW(e);if(S.plan.move&&PLANIMG&&S.plan.on){cv.setPointerCapture(e.pointerId);drag={k:'plan',p0:p,o0:{x:S.plan.x,y:S.plan.y},o:S.plan,moved:false};return}const h=hit(p);
 if(!h){S.sel=null;renderPanel();return}
 cv.setPointerCapture(e.pointerId);
 const id=h.k==='rot'||h.k==='spk'?h.o.id:h.sk==='stage'?'stage':h.o.id;const ch=S.sel!==id;S.sel=id;
 drag={...h,p0:p,o0:{...h.o},moved:false};
 if(ch){if(h.k==='spk'||h.k==='rot')S.tab='lsp';else S.tab='fl';renderPanel()}});
cv.addEventListener('pointermove',e=>{if(S.mode==='sys')return;if(S.mode==='mic')return micMove(e);if(!V)return;const p=toW(e);
 if(!drag){if(S.view!=='top')return;const R=S.room,t=$('#tip');if(t&&CALC&&!S.bass){if(p.x<0||p.y<0||p.x>R.W||p.y>R.D)t.textContent='Maus über den Raum: Pegel an der Stelle';else{const a=S.areas.find(q=>p.x>=q.x&&p.x<=q.x+q.w&&p.y>=q.y&&p.y<=q.y+q.d);const st=S.stage,onS=!a&&p.x>=st.x&&p.x<=st.x+st.w&&p.y>=st.y&&p.y<=st.y+st.d;const v=sumRaw(CALC.full,p.x,p.y,a?earOf(a):onS?st.h+1.7:art().ear)+CALC.G;t.innerHTML=`x ${fmt(p.x,1)} · y ${fmt(p.y,1)} m → <b>${CALC.full.length?fmt(v,1)+' dB':'–'}</b>`}}
  const h=hit(p);cv.style.cursor=!h?'default':h.k==='rot'?'grab':h.k==='rs'?(h.c==='nw'||h.c==='se'?'nwse-resize':'nesw-resize'):'move';return}
 const R=S.room,dx=p.x-drag.p0.x,dy=p.y-drag.p0.y,o=drag.o,o0=drag.o0;drag.moved=true;
 if(drag.k==='plan'){o.x=snap(o0.x+dx);o.y=snap(o0.y+dy);draw();return}
 if(drag.k==='rot'){o.rot=Math.round(Math.atan2(p.y-o.y,p.x-o.x)/D2R)}
 else if(drag.k==='spk'){o.x=snap(clamp(o0.x+dx,0,R.W));o.y=snap(clamp(o0.y+dy,0,R.D))}
 else if(drag.k==='rect'){o.x=snap(clamp(o0.x+dx,0,R.W-o.w));o.y=snap(clamp(o0.y+dy,0,R.D-o.d))}
 else if(drag.k==='rs'){const c=drag.c;let x0=o0.x,y0=o0.y,x1=o0.x+o0.w,y1=o0.y+o0.d;if(c.includes('w'))x0=clamp(o0.x+dx,0,x1-1);if(c.includes('e'))x1=clamp(x1+dx,x0+1,R.W);if(c.includes('n'))y0=clamp(o0.y+dy,0,y1-1);if(c.includes('s'))y1=clamp(y1+dy,y0+1,R.D);o.x=snap(x0);o.y=snap(y0);o.w=snap(x1-x0);o.d=snap(y1-y0)}
 if((drag.k==='spk'||drag.k==='rot')&&o.role==='main'&&S.main.mode==='auto'){S.main.mode='man';toast('Hauptbeschallung auf „Manuell“ gestellt')}
 if((drag.k==='spk'||drag.k==='rot')&&o.auto){o.manual=1}
 refresh(2)});
cv.addEventListener('pointerup',e=>{if(S.mode==='mic')return micUp(e);if(!drag)return;if(drag.k==='plan'){drag=null;renderPanel();return}const mv=drag.moved;drag=null;if(mv){if(S.main.mode==='auto'&&selObj()?.k!=='spk'){buildMain(true)}renderPanel()}});
document.addEventListener('keydown',e=>{if(S.mode!=='room')return;if((e.key==='Delete'||e.key==='Backspace')&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){const so=selObj();if(!so||so.k==='stage')return;if(so.k==='area')S.areas=S.areas.filter(a=>a!==so.o);else S.spk=S.spk.filter(s=>s!==so.o);S.sel=null;e.preventDefault();renderPanel()}});

/* ================= Ereignisse Panel ================= */
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(S.mode==='mic')S.mic.tab=b.dataset.tab;else if(S.mode==='lex')S.lexTab=b.dataset.tab;else if(S.mode==='sys')S.sys.tab=b.dataset.tab;else S.tab=b.dataset.tab;renderPanel()});
const geomChanged=()=>{if(S.main.mode==='auto')buildMain(true)};
document.addEventListener('input',e=>{const el=e.target;
 if(el.dataset.spl!==undefined){const so=selObj();if(!so||so.k!=='spk')return;const s=so.o,m=spk(s.type),v=+el.value;if(el.value===''||!isFinite(v))return;s.spls[+el.dataset.spl]=clamp(Math.round(v),0,m.spl||10);if(s.role==='main'&&S.main.mode==='auto')S.main.mode='man';if(s.auto)s.manual=1;refresh();updSpl();return}
 if(el.dataset.ak){const so=selObj();if(!so||so.k!=='area')return;const k=el.dataset.ak;if(k==='n'){so.o.n=el.value;refresh();return}const v=+el.value;if(el.value===''||!isFinite(v))return;so.o[k]=Math.max(k==='w'||k==='d'?0.5:0,v);refresh();return}
 if(el.dataset.sk){const so=selObj();if(!so||so.k!=='spk')return;const k=el.dataset.sk,s=so.o;if(k==='lbl'){s.lbl=el.value;refresh();return}if(k==='type'){s.type=el.value;if(spk(s.type).t==='la'&&!(s.n>1))s.n=6;if(s.role==='main'){S.main.type=s.type;S.main.mode='man'}renderPanel();return}
  const v=+el.value;if(el.value===''||!isFinite(v))return;s[k]=k==='n'?clamp(Math.round(v),1,24):v;if(k==='n'&&Array.isArray(s.spls)){while(s.spls.length<s.n-1)s.spls.push(s.spls[s.spls.length-1]??2);s.spls.length=Math.max(0,s.n-1);renderPanel();return}if(k==='top'){if(s.role==='main'&&S.main.mode==='auto')S.main.mode='man';refresh();updSpl();return}if(s.auto)s.manual=1;if(s.role==='main'&&S.main.mode==='auto'&&k!=='g'){S.main.mode='man'}document.querySelectorAll(`[data-sk="${k}"]`).forEach(q=>{if(q!==el)q.value=v});refresh();return}
 const k=el.dataset.k;if(!k)return;let v;
 if(el.type==='checkbox')v=el.checked;else if(el.type==='number'||el.type==='range'){v=el.value===''?NaN:+el.value;if(!isFinite(v)&&k!=='Lset')return}else v=el.value;
 set(k,v);
 if(k.startsWith('room.')){S.stage.x=Math.min(S.stage.x,Math.max(0,S.room.W-S.stage.w));S.stage.y=Math.min(S.stage.y,Math.max(0,S.room.D-S.stage.d))}
 if(k==='main.n'||k==='main.z'){S.spk.filter(s=>s.role==='main').forEach(s=>{if(k==='main.n'&&spk(s.type).t==='la')s.n=clamp(Math.round(v),1,24);if(k==='main.z')s.z=v});if(S.main.mode==='auto')S.main.mode='man';renderPanel();return}
 if(k==='main.type'){buildMain(false);renderPanel();return}
 if(k==='Lset'||k==='room.W'||k==='room.D'||k==='room.H'||k.startsWith('stage.')){geomChanged()}
 if(k==='wedge'||k==='bass'){refresh();return}
 if('re' in el.dataset){renderPanel();return}
 refresh()});
document.addEventListener('click',e=>{
 const ar=e.target.closest('[data-art]');if(ar){S.art=ar.dataset.art;S.areas.forEach(a=>a.st=S.art==='messe'||S.art==='konzert');geomChanged();renderPanel();return}
 const sg=e.target.closest('[data-seg] button');if(sg){const k=sg.parentElement.dataset.seg;set(k,sg.dataset.v);
  if(k==='main.mode'&&S.main.mode==='auto'){buildMain(true);toast('Auto-Beschallung berechnet')}
  if(k==='main.cfg')buildMain(S.main.mode==='auto');
  if(k==='brand'&&S.main.mode==='auto')buildMain(true);
  renderPanel();return}
 const sm2=e.target.closest('[data-splm] button');if(sm2){const so=selObj();if(so&&so.k==='spk'){const s=so.o;if(sm2.dataset.v==='man'){const E=(delete s.splM,prep(s).els);s.top=Math.round(E[0].a*2)/2;s.spls=E.slice(1).map(q=>Math.round(q.sp));s.splM='man'}else s.splM='auto';if(s.role==='main'&&S.main.mode==='auto')S.main.mode='man';if(s.auto)s.manual=1;renderPanel()}return}
 const as2=e.target.closest('[data-aseg] button');if(as2){const so=selObj();if(so&&so.k==='area'){so.o.st=as2.dataset.v==='1';geomChanged();renderPanel()}return}
 const vw=e.target.closest('[data-view]');if(vw){S.view=vw.dataset.view;renderTool();refresh();return}
 const rc=e.target.closest('[data-rec]');if(rc){S.main.type=rc.dataset.rec;S.main.mode='man';const m=spk(S.main.type);if(m.t==='la'){const r=recommend().find(q=>q.m.id===m.id);S.main.n=clamp(Math.round(3+(r?r.dist:15)/4.5),3,16);while(S.main.n>3&&S.room.H<S.main.n*m.hel+3.2)S.main.n--;S.main.z=Math.round(clamp(S.room.H-S.main.n*m.hel-0.8,2.5,10)*10)/10}else S.main.z=Math.min(S.room.H-0.5,3);
  S.spk=S.spk.filter(s=>s.role!=='main');buildMain(false);toast(sName(m)+' übernommen');renderPanel();return}
 const asel=e.target.closest('[data-asel]');if(asel){S.sel=asel.dataset.asel;S.tab='fl';renderPanel();return}
 const ssel=e.target.closest('[data-ssel]');if(ssel){S.sel=ssel.dataset.ssel;S.tab='lsp';renderPanel();return}
 const ab=e.target.closest('[data-act]');if(!ab)return;const a=ab.dataset.act,so=selObj();
 if(a==='dlyplan'){const mains=S.spk.filter(q=>q.role==='main'),dls=S.spk.filter(q=>q.role==='dl');if(!mains.length||!dls.length){toast('Im Grundriss fehlen Main oder Delays – erst im Tab „Lautsprecher“ setzen');return}
  const mz=q=>{const m=spk(q.type);return m.t==='la'?q.z+q.n*m.hel/2:q.z};const G={};dls.forEach(q=>{const k=(q.lbl||'').split('.')[0]||q.id;(G[k]=G[k]||[]).push(q)});
  const rows=Object.values(G).map(L=>{const ds=L.map(q=>{const m=mains.reduce((b,p)=>Math.hypot(p.x-q.x,p.y-q.y)<Math.hypot(b.x-q.x,b.y-q.y)?p:b);return Math.hypot(m.x-q.x,m.y-q.y)});return {d:ds.reduce((s,v)=>s+v,0)/ds.length,z:L.reduce((s,q)=>s+q.z,0)/L.length}}).sort((x,y)=>x.d-y.d).slice(0,4);
  S.dly.zm=Math.round(mains.reduce((s,q)=>s+mz(q),0)/mains.length*10)/10;S.dly.ear=art().ear;rows.forEach((r,i)=>{S.dly.L[i].d=Math.round(r.d*10)/10;S.dly.L[i].z=Math.round(r.z*10)/10});S.dly.n=rows.length;renderPanel();toast(rows.length+' Delaylinie(n) aus dem Grundriss übernommen')}
 else if(a==='aadd'){const R=S.room;const n={id:uid(),n:'Fläche '+(S.areas.length+1),x:snap(R.W*0.55),y:snap(R.D*0.3),w:Math.min(6,R.W/3),d:Math.min(5,R.D/3),st:S.art==='messe'||S.art==='konzert'};S.areas.push(n);S.sel=n.id;geomChanged();renderPanel()}
 else if(a==='adel'&&so?.k==='area'){S.areas=S.areas.filter(q=>q!==so.o);S.sel=null;geomChanged();renderPanel()}
 else if(a==='adup'&&so?.k==='area'){const n={...so.o,id:uid(),n:so.o.n+' 2',x:snap(Math.min(S.room.W-so.o.w,so.o.x+1)),y:snap(Math.min(S.room.D-so.o.d,so.o.y+1))};S.areas.push(n);S.sel=n.id;geomChanged();renderPanel()}
 else if(a==='auto'){buildMain(S.main.mode==='auto');toast(S.main.mode==='auto'?'Auto-Beschallung berechnet':'Hauptsystem neu gesetzt');renderPanel()}
 else if(a==='sadd'){const t=$('#addType').value,role=$('#addRole').value,m=spk(t),b=audBox();const isMon=m.t==='mon'||role==='mon';const fr=stageFront();const n={id:uid(),role:isMon?'mon':role,type:t,n:m.t==='la'?6:1,x:snap(isMon?fr.px-fr.ax*1.2:b.cx),y:snap(isMon?fr.py-fr.ay*1.2:b.cy),z:isMon?S.stage.h+0.2:m.t==='sub'?0.4:Math.min(S.room.H-0.5,role==='ff'?S.stage.h:3),rot:isMon?Math.round(Math.atan2(-fr.ay,-fr.ax)/D2R):Math.round(Math.atan2(b.cy-S.stage.y-S.stage.d/2,b.cx-S.stage.x-S.stage.w/2)/D2R),tilt:isMon?-45:m.t==='pt'?10:0,g:0,lbl:(isMon?'Monitor':ROLE[role])+' '+(S.spk.filter(s=>s.role===(isMon?'mon':role)).length+1),manual:1};S.spk.push(n);S.sel=n.id;renderPanel();toast(isMon?'Monitor an der Bühnenkante eingefügt, Blick zum Künstler':'Lautsprecher in der Raummitte eingefügt – an die gewünschte Stelle ziehen')}
 else if(a==='splcopy'&&so?.k==='spk'){S.spk.filter(q=>q!==so.o&&q.type===so.o.type).forEach(q=>{q.splM='man';q.top=so.o.top;q.n=so.o.n;q.spls=[...so.o.spls]});renderPanel();toast('Winkel auf alle '+spk(so.o.type).m+'-Arrays übertragen')}
 else if(a==='splmirror'&&so?.k==='spk'){const s=so.o;delete s.splM;const E=prep(s).els;s.top=Math.round(E[0].a*2)/2;s.spls=E.slice(1).map(q=>Math.round(q.sp));s.splM='man';renderPanel()}
 else if(a==='sclear'){S.spk=S.spk.filter(s=>s.role==='main');S.sel=null;renderPanel()}
 else if(a==='sdel'&&so?.k==='spk'){S.spk=S.spk.filter(s=>s!==so.o);S.sel=null;renderPanel()}
 else if(a==='sdup'&&so?.k==='spk'){const n={...so.o,id:uid(),x:snap(Math.min(S.room.W,so.o.x+1)),lbl:(so.o.lbl||'')+' 2',role:so.o.role==='main'?'fill':so.o.role,manual:1};S.spk.push(n);S.sel=n.id;renderPanel()}
});
$('#hdrReset').addEventListener('click',()=>{const ui=S.ui,md=S.mode;S=DEF();S.ui=ui;S.mode=md;buildMain(true);loadMicPreset('band');document.querySelectorAll('#modeSw button').forEach(q=>q.classList.toggle('on',q.dataset.mode===S.mode));$('#vmic').hidden=true;renderPanel();toast('Neues Projekt')});
new ResizeObserver(()=>draw()).observe($('#vp'));

/* ================= Export ================= */
let DL=null;try{window.claude?.use?.('downloads')?.then(d=>{DL=d}).catch(()=>{})}catch(e){}
async function download(name,blob){if(DL){try{await DL.save({filename:name,data:blob});return}catch(e){if(e&&/declin|cancel|abort/i.test(String(e.code||e.message||'')))return}}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const pdfT=s=>String(s).replace(/→/g,'->').replace(/≥/g,'>=').replace(/−/g,'-').replace(/­/g,'').replace(/[^\x00-\xff€–·°±ÄÖÜäöüß]/g,'');
$('#hdrPdf').addEventListener('click',()=>{try{exportPdf()}catch(err){console.error(err);toast('PDF-Export fehlgeschlagen')}});
function exportPdf(){
 exportAllPdf();return;
 if(S.mode==='mic'){pdfMic();return}
 if(S.mode==='sys'){pdfSys();return}
 const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4'});const W=210;let y=0;
 const head=()=>{[[220,50,90],[142,48,106],[45,45,125]].forEach((c,i)=>{doc.setFillColor(...c);doc.rect(i*W/3,0,W/3+0.5,3,'F')})};head();
 doc.setFont('helvetica','bold');doc.setFontSize(18);doc.setTextColor(16,20,24);doc.text('Make some Noise!',14,16);
 doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(91,101,112);doc.text(pdfT('btl - Gewerk Ton - Raum & Beschallung - erstellt '+new Date().toLocaleString('de-DE')),14,22);
 try{doc.addImage($('#hdrLogo').src,'PNG',W-14-24.3,6,24.3,16)}catch(e){}
 y=32;const nl=n=>{if(y>n){doc.addPage();head();y=16}};
 const kv=(k,v)=>{nl(285);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(91,101,112);doc.text(pdfT(k),14,y);doc.setTextColor(16,20,24);doc.setFont('helvetica','bold');doc.text(pdfT(v),80,y);y+=6};
 const C=CALC,t=C.tot;
 kv('Veranstaltung',art().n+', Zielpegel '+fmt(target(),0)+' dB(A)');kv('Raum',fmt(S.room.W,1)+' x '+fmt(S.room.D,1)+' x '+fmt(S.room.H,1)+' m');kv('Bühne',fmt(S.stage.w,1)+' x '+fmt(S.stage.d,1)+' m, Höhe '+fmt(S.stage.h,1)+' m');
 kv('Publikumsflächen',S.areas.map(a=>a.n+' '+fmt(a.w*a.d,0)+' m²').join(', '));kv('Abdeckung',fmt(t.in3,0)+' % im Ziel +-3 dB, '+fmt(t.in6,0)+' % +-6 dB, Headroom '+fmt(C.hr,1)+' dB');
 const v0=S.view;if(v0!=='top'){S.view='top';draw()}const cvv=$('#cv');const ar=cvv.height/cvv.width,ih=Math.min(120,182*ar);y+=2;doc.addImage(cvv.toDataURL('image/jpeg',0.9),'JPEG',14,y,ih/ar,ih);y+=ih+6;if(v0!=='top'){S.view=v0;draw()}
 doc.setFontSize(9);doc.setFont('helvetica','bold');const xs=[14,42,70,120,135,155,180];['Position','Rolle','Typ','Anz.','x / y','Höhe','Delay'].forEach((h,i)=>doc.text(h,xs[i],y));y+=5;doc.setFont('helvetica','normal');
 S.spk.forEach(s=>{nl(286);const m=spk(s.type);[s.lbl||'',ROLE[s.role],sName(m),String(s.n||1),fmt(s.x,1)+'/'+fmt(s.y,1),fmt(s.z,1)+' m',fmt(delayOf(s),1)+' ms'].forEach((c,i)=>doc.text(pdfT(c).slice(0,30),xs[i],y));y+=5});
 y+=3;nl(260);doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(16,20,24);doc.text('Gewichte & Hängepunkte',14,y);y+=6;doc.setFontSize(9);const xw=[14,42,82,120,150,175];['Position','Typ','Boxen','Rahmen','Kabel','Summe'].forEach((h,i)=>doc.text(h,xw[i],y));y+=5;doc.setFont('helvetica','normal');let tot=0;
 S.spk.forEach(s=>{nl(286);const w=wOf(s);tot+=w.sum;[s.lbl||'',sName(w.m),w.n+' x '+fmt(w.m.kg,1)+' kg',w.rig?fmt(w.rk,1)+' kg'+(w.rig.q==='c'?' ca.':''):'-',w.flown?fmt(w.cab,1)+' kg':'-',fmt(w.sum,1)+' kg'].forEach((c,i)=>doc.text(pdfT(c).slice(0,26),xw[i],y));y+=5});
 doc.setFont('helvetica','bold');doc.text(pdfT('Gesamt inkl. Rigging und Verkabelung: '+fmt(tot,1)+' kg (Kabel '+fmt(S.cab.box,1)+' kg/Box + '+fmt(S.cab.arr,0)+' kg/Array)'),14,y);y+=6;doc.setFont('helvetica','normal');
 y+=3;S.spk.filter(s=>spk(s.type).t==='la').forEach(s=>{nl(280);kv('Splay '+(s.lbl||''),(prep(s).els||[]).slice(1).map(e=>fmt(e.sp,1)).join(' / ')+' Grad')});
 doc.setFontSize(8);doc.setTextColor(91,101,112);doc.text(pdfT('Planungswerte (ca.) - vereinfachtes Modell, Lautsprecherdaten gerundet. Ersetzt keine Herstellersimulation (ArrayCalc, Soundvision).'),14,292);
 download('Beschallung_Raum.pdf',doc.output('blob'));toast('PDF erstellt');
}

/* ================= MIKROFONIERUNG ================= */
// t: dyn | kon | rf (Funk) | di | line ; pat = Richtcharakteristik ; ph = 48 V ; st = Standard-Stativ
const MICS=[
 {id:'sm58',b:'Shure',m:'SM58',t:'dyn',pat:'Niere',st:'groß',u:'Gesang, Ansage'},
 {id:'beta58',b:'Shure',m:'Beta 58A',t:'dyn',pat:'Superniere',st:'groß',u:'Gesang'},
 {id:'sm57',b:'Shure',m:'SM57',t:'dyn',pat:'Niere',st:'klein',u:'Snare, Gitarrenamp'},
 {id:'beta57',b:'Shure',m:'Beta 57A',t:'dyn',pat:'Superniere',st:'klein',u:'Snare, Bläser'},
 {id:'beta52',b:'Shure',m:'Beta 52A',t:'dyn',pat:'Superniere',st:'klein',u:'Kick Out'},
 {id:'beta91',b:'Shure',m:'Beta 91A',t:'kon',pat:'Halbniere (Grenzfläche)',ph:1,st:'–',u:'Kick In'},
 {id:'e604',b:'Sennheiser',m:'e 604',t:'dyn',pat:'Niere',st:'Klemme',u:'Toms, Snare Bottom'},
 {id:'e609',b:'Sennheiser',m:'e 609',t:'dyn',pat:'Superniere',st:'klein',u:'Gitarrenamp'},
 {id:'e906',b:'Sennheiser',m:'e 906',t:'dyn',pat:'Superniere',st:'klein',u:'Gitarrenamp, Snare'},
 {id:'e935',b:'Sennheiser',m:'e 935',t:'dyn',pat:'Niere',st:'groß',u:'Gesang'},
 {id:'md421',b:'Sennheiser',m:'MD 421-II',t:'dyn',pat:'Niere',st:'klein',u:'Toms, Bassamp, Bläser'},
 {id:'re20',b:'Electro-Voice',m:'RE20',t:'dyn',pat:'Niere',st:'klein',u:'Kick, Bassamp, Sprache'},
 {id:'d6',b:'Audix',m:'D6',t:'dyn',pat:'Niere',st:'klein',u:'Kick'},
 {id:'sm81',b:'Shure',m:'SM81',t:'kon',pat:'Niere',ph:1,st:'klein',u:'Hi-Hat, Akustikgitarre'},
 {id:'km184',b:'Neumann',m:'KM 184',t:'kon',pat:'Niere',ph:1,st:'klein',u:'Hi-Hat, Overhead, Akustik'},
 {id:'c414',b:'AKG',m:'C414 XLII',t:'kon',pat:'umschaltbar',ph:1,st:'groß',u:'Overhead, Flügel, Atmo'},
 {id:'e914',b:'Sennheiser',m:'e 914',t:'kon',pat:'Niere',ph:1,st:'groß',u:'Overhead, Hi-Hat'},
 {id:'kms105',b:'Neumann',m:'KMS 105',t:'kon',pat:'Superniere',ph:1,st:'groß',u:'Gesang'},
 {id:'beta98',b:'Shure',m:'Beta 98AMP',t:'kon',pat:'Superniere',ph:1,st:'Klemme',u:'Toms, Bläser'},
 {id:'dpa4099',b:'DPA',m:'4099',t:'kon',pat:'Superniere',ph:1,st:'Klemme',u:'Bläser, Streicher'},
 {id:'mx418',b:'Shure',m:'MX418 Schwanenhals',t:'kon',pat:'Niere',ph:1,st:'Tisch/Pult',u:'Rednerpult, Tisch'},
 {id:'atmo',b:'',m:'Atmo-Kondensator (Paar)',t:'kon',pat:'Niere',ph:1,st:'groß',u:'Publikum, Atmo'},
 {id:'ulxd-sm58',b:'Shure',m:'ULXD2 / SM58',t:'rf',rf:'Hand',pat:'Niere',st:'–',u:'Funk Hand'},
 {id:'ulxd-b58',b:'Shure',m:'ULXD2 / Beta 58A',t:'rf',rf:'Hand',pat:'Superniere',st:'–',u:'Funk Hand Gesang'},
 {id:'ad2-ksm9',b:'Shure',m:'Axient AD2 / KSM9',t:'rf',rf:'Hand',pat:'Niere/Superniere',st:'–',u:'Funk Hand Gesang'},
 {id:'ewdx-skm',b:'Sennheiser',m:'EW-DX SKM / MMD 835',t:'rf',rf:'Hand',pat:'Niere',st:'–',u:'Funk Hand'},
 {id:'ulxd-4088',b:'Shure / DPA',m:'ULXD1 + DPA 4088 Headset',t:'rf',rf:'Body',pat:'Niere',st:'–',u:'Headset Moderation'},
 {id:'ulxd-6066',b:'Shure / DPA',m:'ULXD1 + DPA 6066 Headset',t:'rf',rf:'Body',pat:'Kugel',st:'–',u:'Headset Theater'},
 {id:'ulxd-4060',b:'Shure / DPA',m:'ULXD1 + DPA 4060 Lavalier',t:'rf',rf:'Body',pat:'Kugel',st:'–',u:'Ansteckmikrofon'},
 {id:'ewdx-hsp4',b:'Sennheiser',m:'EW-DX SK + HSP 4 Headset',t:'rf',rf:'Body',pat:'Niere',st:'–',u:'Headset'},
 {id:'ewdx-mke2',b:'Sennheiser',m:'EW-DX SK + MKE 2 Lavalier',t:'rf',rf:'Body',pat:'Kugel',st:'–',u:'Ansteckmikrofon'},
 {id:'ulxd-inst',b:'Shure',m:'ULXD1 Instrumentensender',t:'rf',rf:'Body',pat:'–',st:'–',u:'Gitarre, Bass'},
 {id:'j48',b:'Radial',m:'J48 (aktiv)',t:'di',pat:'–',ph:1,st:'–',u:'Bass, Keys, Akustik'},
 {id:'ar133',b:'BSS',m:'AR-133 (aktiv)',t:'di',pat:'–',ph:1,st:'–',u:'Bass, Keys'},
 {id:'prodi',b:'Radial',m:'ProDI (passiv)',t:'di',pat:'–',st:'–',u:'Keys, Zuspieler'},
 {id:'jdi',b:'Radial',m:'JDI (passiv)',t:'di',pat:'–',st:'–',u:'Bass, Keys'},
 {id:'prod2',b:'Radial',m:'ProD2 (passiv, 2-kanalig)',t:'di',pat:'–',st:'–',u:'Keys L/R, Laptop'},
 {id:'proav2',b:'Radial',m:'ProAV2 (Laptop/AV)',t:'di',pat:'–',st:'–',u:'Laptop, Video'},
 {id:'line',b:'',m:'Line direkt (XLR)',t:'line',pat:'–',st:'–',u:'Playback, Video, DJ-Mixer'}
];
const mic=id=>MICS.find(m=>m.id===id)||MICS[0];
const MTN={dyn:'dynamisch',kon:'Kondensator',rf:'Funk',di:'DI-Box',line:'Line'};
const GRP={drums:['Drums','#DC325A'],bass:['Bass','#e8a317'],git:['Gitarre','#2fa36b'],keys:['Keys','#1eaadc'],vox:['Gesang','#8E306A'],brass:['Bläser','#c070a8'],speech:['Sprache','#5b5bd6'],pb:['Playback / Zuspieler','#7a8691'],amb:['Atmo','#5fd39a']};
const STANDS=['groß','klein','Klemme','Tisch/Pult','Boden','–'];
const OBJK={riser:['Drumriser',2.5,2],kbd:['Keyboard',1.4,0.6],amp:['Amp',0.7,0.4],lect:['Rednerpult',0.7,0.6],table:['Tisch',2,0.8],dj:['DJ-Pult',1.8,0.8],chair:['Stuhl',0.5,0.5],piano:['Flügel',1.6,2.2],riser2:['Podest',2,2]};
const CABLE=[3,5,10,15,20,25,30,50];
// Presets: [Name, Gruppe, Mikrofon, u, v, Drehung (0 = zum Publikum), Ort ('f' = FOH)]  u: 0 links … 1 rechts, v: 0 vorn … 1 hinten
const MP={
 band:{n:'Band (Standard)',obj:[['riser',0.5,0.78],['amp',0.2,0.62,'Bassamp'],['amp',0.8,0.62,'Gitarrenamp'],['kbd',0.15,0.32,'Keys']],sb:[['Stagebox 1',32,0.93,0.95],['Drum-Sub',16,0.68,0.95]],
  ch:[['Kick In','drums','beta91',0.5,0.74,0],['Kick Out','drums','beta52',0.5,0.66,0],['Snare Top','drums','sm57',0.45,0.72,-40],['Snare Bottom','drums','e604',0.455,0.75,-40],['Hi-Hat','drums','km184',0.41,0.73,-60],['Tom 1','drums','e604',0.48,0.82,0],['Tom 2','drums','e604',0.53,0.82,0],['Floor Tom','drums','e604',0.57,0.74,40],['Overhead L','drums','c414',0.43,0.88,0],['Overhead R','drums','c414',0.58,0.88,0],
   ['Bass DI','bass','j48',0.17,0.62,0],['Bass Mic','bass','md421',0.2,0.58,180],['Gitarre 1','git','e609',0.78,0.58,180],['Gitarre 2','git','sm57',0.83,0.58,180],['Keys L','keys','prod2',0.12,0.32,0],['Keys R','keys','prod2',0.18,0.32,0],
   ['Lead Vocal','vox','ulxd-b58',0.5,0.12,0],['Backing Vocal 1','vox','sm58',0.3,0.18,0],['Backing Vocal 2','vox','sm58',0.7,0.18,0],['Backing Vocal 3','vox','sm58',0.15,0.24,0],['Playback L','pb','line',0.95,0.95,0,'f'],['Playback R','pb','line',0.95,0.95,0,'f'],['Ansage Funk','speech','ulxd-sm58',0.05,0.1,0]]},
 konf:{n:'Konferenz',obj:[['lect',0.85,0.25],['table',0.42,0.5,'Podium']],sb:[['Stagebox 1',16,0.95,0.95]],
  ch:[['Rednerpult','speech','mx418',0.85,0.22,0],['Podium 1','speech','mx418',0.3,0.46,0],['Podium 2','speech','mx418',0.38,0.46,0],['Podium 3','speech','mx418',0.46,0.46,0],['Podium 4','speech','mx418',0.54,0.46,0],['Funk Hand 1','speech','ulxd-sm58',0.06,0.08,0],['Funk Hand 2','speech','ulxd-sm58',0.1,0.08,0],['Funk Hand 3','speech','ulxd-sm58',0.14,0.08,0],['Funk Hand 4','speech','ulxd-sm58',0.18,0.08,0],['Headset 1','speech','ulxd-4088',0.6,0.15,0],['Headset 2','speech','ulxd-4088',0.66,0.15,0],['Laptop L','pb','proav2',0.88,0.28,0],['Laptop R','pb','proav2',0.9,0.28,0],['Video L','pb','line',0.95,0.95,0,'f'],['Video R','pb','line',0.95,0.95,0,'f']]},
 gala:{n:'Gala mit Band',obj:[['lect',0.88,0.2],['kbd',0.25,0.6,'Keys'],['riser2',0.5,0.75,'Band-Podest']],sb:[['Stagebox 1',32,0.93,0.95]],
  ch:[['Rednerpult','speech','mx418',0.88,0.17,0],['Funk Hand 1','speech','ulxd-sm58',0.06,0.08,0],['Funk Hand 2','speech','ulxd-sm58',0.1,0.08,0],['Funk Hand 3','speech','ulxd-sm58',0.14,0.08,0],['Funk Hand 4','speech','ulxd-sm58',0.18,0.08,0],['Moderation 1','speech','ulxd-4088',0.4,0.12,0],['Moderation 2','speech','ulxd-4088',0.6,0.12,0],
   ['Keys L','keys','prod2',0.22,0.6,0],['Keys R','keys','prod2',0.28,0.6,0],['Gesang 1','vox','ulxd-b58',0.45,0.3,0],['Gesang 2','vox','ulxd-b58',0.55,0.3,0],['Saxophon','brass','beta98',0.7,0.55,0],['Playback L','pb','line',0.95,0.95,0,'f'],['Playback R','pb','line',0.95,0.95,0,'f'],['Video L','pb','line',0.95,0.95,0,'f'],['Video R','pb','line',0.95,0.95,0,'f']]},
 theater:{n:'Theater / Musical',obj:[],sb:[['Stagebox 1',16,0.95,0.95]],
  ch:[...Array.from({length:12},(_,i)=>['Darsteller '+(i+1),'vox','ulxd-6066',0.1+0.8*(i%6)/5,i<6?0.3:0.55,0]),['Atmo L','amb','atmo',0.2,0.02,0],['Atmo R','amb','atmo',0.8,0.02,0],['Zuspieler L','pb','line',0.95,0.95,0,'f'],['Zuspieler R','pb','line',0.95,0.95,0,'f'],['Funk Hand','speech','ulxd-sm58',0.05,0.1,0]]},
 dj:{n:'DJ',obj:[['dj',0.5,0.6]],sb:[['Stagebox 1',8,0.7,0.8]],
  ch:[['DJ-Mixer L','pb','line',0.47,0.6,0],['DJ-Mixer R','pb','line',0.53,0.6,0],['DJ-Mikrofon','vox','sm58',0.6,0.55,0],['Funk Hand 1','speech','ulxd-sm58',0.05,0.1,0],['Funk Hand 2','speech','ulxd-sm58',0.1,0.1,0],['Playback L','pb','line',0.95,0.95,0,'f'],['Playback R','pb','line',0.95,0.95,0,'f']]},
 messe:{n:'Messestand',obj:[['table',0.5,0.5,'Präsentationstisch']],sb:[['Stagebox 1',8,0.9,0.9]],
  ch:[['Funk Hand 1','speech','ulxd-sm58',0.2,0.2,0],['Funk Hand 2','speech','ulxd-sm58',0.3,0.2,0],['Headset','speech','ulxd-4088',0.5,0.3,0],['Laptop L','pb','proav2',0.48,0.5,0],['Laptop R','pb','proav2',0.52,0.5,0],['Zuspieler L','pb','line',0.95,0.95,0,'f'],['Zuspieler R','pb','line',0.95,0.95,0,'f']]}
};
function stgDim(){const f=stageFront(),s=S.stage;return {W:f.len,D:f.ax?s.w:s.d,f}}
function loadMicPreset(k){const p=MP[k],{W,D}=stgDim();const M=S.mic;
 M.ch=p.ch.map(([n,g,m,u,v,r,loc])=>({id:uid(),n,g,m,lx:snap(u*W),ly:snap(v*D),rot:r||0,st:mic(m).st,ph:mic(m).ph?1:0,sb:'auto',loc:loc==='f'?'foh':'stage',fq:'',nt:''}));
 M.obj=p.obj.map(([k2,u,v,n])=>{const o=OBJK[k2];return {id:uid(),k:k2,n:n||o[0],w:o[1],d:o[2],lx:snap(u*W),ly:snap(v*D)}});
 M.sb=p.sb.map(([n,ins,u,v],i)=>({id:'SB'+(i+1),n,ins,lx:snap(u*W),ly:snap(v*D)}));M.preset=k;M.sel=null;
}
function patch(){const M=S.mic,res={},use={},taken={};M.sb.forEach(b=>{use[b.id]=0;taken[b.id]=new Set()});let over=0;
 const viaFoh=c=>c.loc==='foh'||(mic(c.m).t==='rf'&&M.rfFoh);
 M.ch.forEach(c=>{if(!viaFoh(c)&&taken[c.sb]&&Number.isFinite(c.inp))taken[c.sb].add(c.inp)});
 M.ch.forEach((c,i)=>{const m=mic(c.m);c.no=i+1;
  if(viaFoh(c)){res[c.id]={sb:'FOH',inp:'',len:0,where:m.t==='rf'?'Funk-Rack FOH':'FOH'};return}
  let b=M.sb.find(q=>q.id===c.sb);
  if(!b){const free=M.sb.filter(q=>use[q.id]<q.ins);b=(free.length?free:M.sb).reduce((a,q)=>!a||Math.hypot(q.lx-c.lx,q.ly-c.ly)<Math.hypot(a.lx-c.lx,a.ly-c.ly)?q:a,null)}
  if(!b){res[c.id]={sb:'–',inp:'',len:0,where:'keine Stagebox'};return}
  let inp;if(b.id===c.sb&&Number.isFinite(c.inp))inp=c.inp;else{inp=1;while(taken[b.id].has(inp))inp++;taken[b.id].add(inp)}
  use[b.id]++;if(inp>b.ins)over++;
  const d=Math.abs(b.lx-c.lx)+Math.abs(b.ly-c.ly)+2;const len=m.t==='rf'?0:(CABLE.find(L=>L>=d)||Math.ceil(d/5)*5);
  res[c.id]={sb:b.id,sbn:b.n,inp,len,over:inp>b.ins,where:b.n,fix:b.id===c.sb&&Number.isFinite(c.inp)};});
 return {res,use,over};
}
function material(P){const M=S.mic,L=[];const add=(cat,n,c=1)=>{const r=L.find(x=>x.cat===cat&&x.n===n);if(r)r.c+=c;else L.push({cat,n,c})};
 M.ch.forEach(c=>{const m=mic(c.m);if(m.id==='line'&&!c.mx)return;if(c.mx)add(m.t==='rf'?'Funk':MTN[m.t],c.mx);else if(m.id==='prod2'||m.id==='proav2'){if(!/ R$/.test(c.n))add(MTN[m.t],(m.b?m.b+' ':'')+m.m);}else if(m.id==='atmo'){if(!/ R$/.test(c.n))add(MTN[m.t],m.m)}else add(m.t==='rf'?'Funk':MTN[m.t],(m.b?m.b+' ':'')+m.m);
  if(c.st&&c.st!=='–'&&c.loc!=='foh')add('Stative & Halter',{groß:'Galgenstativ groß',klein:'Galgenstativ klein',Klemme:'Klemme / Halter',['Tisch/Pult']:'Tisch- / Pultfuß',Boden:'Bodenauflage'}[c.st]||c.st);
  const p=P.res[c.id];if(p&&p.len)add('Kabel XLR',p.len+' m');});
 M.sb.forEach(b=>add('Stageboxen',b.ins+'-Kanal'));
 const rf=M.ch.filter(c=>mic(c.m).t==='rf');if(rf.length){add('Funk','Empfänger-Kanäle',rf.length);add('Funk','Antennen-Splitter / -Set',Math.ceil(rf.length/8))}
 const ph=M.ch.filter(c=>c.ph).length;
 const ord=['Funk','dynamisch','Kondensator','DI-Box','Stative & Halter','Kabel XLR','Stageboxen'];L.sort((a,b)=>ord.indexOf(a.cat)-ord.indexOf(b.cat)||String(a.n).localeCompare(String(b.n),'de',{numeric:true}));
 return {L,ph};
}

/* ---- Panel ---- */
function renderMicPanel(){const M=S.mic;
 $('#tabs').innerHTML=[['ch','Input'],['out','Output'],['plot','Stageplot'],['exp','Export']].map(([v,l])=>`<button data-tab="${v}" class="${M.tab===v?'on':''}">${l}</button>`).join('');
 const c=M.ch.find(q=>q.id===M.sel),o=M.obj.find(q=>q.id===M.osel),P=patch();let h='';
 if(M.tab==='ch'){
  h=`<div class="sec"><h3>Signalliste</h3><div class="row"><button class="btn sm pri" data-mact="imp">Excel / CSV importieren</button><button class="btn sm" data-mact="sigx">Als Excel exportieren</button></div>
   <div class="row"><button class="btn sm" data-mact="tpl">Leere Vorlage</button>${LASTMIC?'<button class="btn sm" data-mact="undo">Import rückgängig</button>':''}<button class="btn sm" data-mact="add">+ Kanal</button><button class="btn sm" data-mact="clear">Liste leeren</button></div>
   <p class="hint">${M.preset==='import'&&M.src?'Aktuell: Import aus „'+esc(M.src)+'“. ':''}Die Tabelle wird komplett durchsucht: Blöcke mit „Input“ oder „Output“ als Spalten- oder Zeilenüberschrift (auch nebeneinander, untereinander oder quer), dazu Nummern und Namen darunter bzw. daneben. Mikrofone (SM58, e604, KM184, DI, Funk …) und typische Signale (Kick, Snare, Vox, Playback …) werden auch ohne Überschrift erkannt. Ohne Positionen werden die Wege nach Gruppe auf der Bühne verteilt. Der Export lässt sich wieder importieren.</p></div>
  <div class="sec"><h3>Oder Vorlage</h3><label class="f"><span>Preset</span><select id="mPreset">${Object.entries(MP).map(([k,p])=>`<option value="${k}" ${M.preset===k?'selected':''}>${esc(p.n)}</option>`).join('')}</select><em></em></label>
   <div class="row"><button class="btn sm" data-mact="load">Preset laden</button></div><p class="hint">Preset laden ersetzt Kanäle, Bühnenobjekte und Stageboxen.</p></div>
  <div class="sec"><h3>Input-Kanäle <small>${M.ch.length}</small></h3><div class="clist">${M.ch.map((q,i)=>{const m=mic(q.m);return `<div class="crow ${q.id===M.sel?'on':''}" data-msel="${q.id}"><b>${i+1}</b><i style="background:${GRP[q.g][1]}"></i><span><strong>${esc(q.n)}</strong><small>${esc(q.mx||m.m)}${q.ph?' · 48 V':''}${P.res[q.id]?.sb&&P.res[q.id].sb!=='–'?' · '+esc(P.res[q.id].sb)+(P.res[q.id].inp?'/'+P.res[q.id].inp:''):''}</small></span><button class="btn sm" data-mup="${i}" aria-label="nach oben">▲</button><button class="btn sm" data-mdn="${i}" aria-label="nach unten">▼</button></div>`}).join('')||'<p class="hint">Keine Kanäle.</p>'}</div></div>
  ${c?`<div class="sec"><h3>Kanal ${M.ch.indexOf(c)+1} <small>${esc(c.n)}</small></h3>
   <label class="f"><span>Quelle</span><input type="text" data-mk="n" value="${esc(c.n)}"><em></em></label>
   <label class="f"><span>Gruppe</span><select data-mk="g">${Object.entries(GRP).map(([k,g])=>`<option value="${k}" ${c.g===k?'selected':''}>${g[0]}</option>`).join('')}</select><em></em></label>
   <label class="f"><span>Mikrofon / DI</span><select data-mk="m">${Object.entries(MTN).map(([t,tn])=>`<optgroup label="${tn}">${MICS.filter(m=>m.t===t).map(m=>`<option value="${m.id}" ${c.m===m.id?'selected':''}>${esc((m.b?m.b+' ':'')+m.m)}</option>`).join('')}</optgroup>`).join('')}</select><em></em></label>
   <p class="hint" style="margin-top:0">${c.mx?'Aus Import: „'+esc(c.mx)+'“ – nicht in der Datenbank, als '+esc(MTN[mic(c.m).t])+' eingeordnet. ':''}${esc(MTN[mic(c.m).t])} · ${esc(mic(c.m).pat)} · typisch: ${esc(mic(c.m).u)}</p>
   <label class="f"><span>Stativ / Halter</span><select data-mk="st">${STANDS.map(s2=>`<option ${c.st===s2?'selected':''}>${s2}</option>`).join('')}</select><em></em></label>
   <label class="chk"><input type="checkbox" data-mk="ph" ${c.ph?'checked':''}> Phantomspeisung 48 V</label>
   <div class="f"><span>Ort</span><div class="seg" data-mloc><button type="button" data-v="stage" class="${c.loc!=='foh'?'on':''}">Bühne</button><button type="button" data-v="foh" class="${c.loc==='foh'?'on':''}">FOH</button></div><em></em></div>
   <label class="f"><span>Stagebox-Input</span><input type="number" min="1" step="1" data-mk="inp" value="${Number.isFinite(c.inp)?c.inp:''}" placeholder="auto"><em></em></label>
   <label class="f"><span>Stagebox</span><select data-mk="sb"><option value="auto" ${c.sb==='auto'?'selected':''}>automatisch (nächste)</option>${M.sb.map(b=>`<option value="${b.id}" ${c.sb===b.id?'selected':''}>${esc(b.n)}</option>`).join('')}</select><em></em></label>
   ${mic(c.m).t==='rf'?`<label class="f"><span>Frequenz</span><input type="text" data-mk="fq" value="${esc(c.fq)}" placeholder="z. B. 606,250 MHz"><em></em></label>`:''}
   <label class="f"><span>Richtung</span><div class="rng"><input type="range" data-mk="rot" min="-180" max="180" step="5" value="${c.rot}"><input type="number" data-mk="rot" step="5" value="${c.rot}"></div><em>°</em></label>
   <label class="f"><span>Notiz</span><input type="text" data-mk="nt" value="${esc(c.nt)}" placeholder="Insert, Gate, Besonderheit"><em></em></label>
   <div class="out"><dl><dt>Patch</dt><dd>${esc(P.res[c.id]?.where||'–')}${P.res[c.id]?.inp?' · Input '+P.res[c.id].inp:''}</dd><dt>Kabel</dt><dd>${P.res[c.id]?.len?P.res[c.id].len+' m XLR':'–'}</dd></dl></div>
   <div class="row"><button class="btn sm" data-mact="dup">Duplizieren</button><button class="btn sm" data-mact="del">Löschen</button></div></div>`:'<div class="sec"><p class="hint">Kanal in der Liste oder im Stageplot anklicken, um Mikrofon, Stativ, Patch und Notiz festzulegen.</p></div>'}`;}
 else if(M.tab==='out'){h=outPanel()}
 else if(M.tab==='plot'){
  h=`<div class="sec"><h3>Bühnenobjekte</h3><div class="chips">${Object.entries(OBJK).map(([k,o2])=>`<button data-mobj="${k}">+ ${o2[0]}</button>`).join('')}</div>
   <div class="alist" style="margin-top:8px">${M.obj.map(q=>`<button data-mosel="${q.id}" class="${q.id===M.osel?'on':''}"><i style="background:#3a3870"></i><b>${esc(q.n)}</b><span>${fmt(q.w,1)} × ${fmt(q.d,1)} m</span></button>`).join('')||'<p class="hint">Keine Objekte.</p>'}</div>
   ${o?`<div class="out"><label class="f"><span>Name</span><input type="text" data-mo="n" value="${esc(o.n)}"><em></em></label><label class="f"><span>Breite</span><input type="number" step="0.1" min="0.2" data-mo="w" value="${o.w}"><em>m</em></label><label class="f"><span>Tiefe</span><input type="number" step="0.1" min="0.2" data-mo="d" value="${o.d}"><em>m</em></label><div class="row"><button class="btn sm" data-mact="odel">Objekt löschen</button></div></div>`:''}</div>
  <div class="sec"><h3>Stageboxen</h3>${M.sb.map(b=>`<div class="sbrow"><b>${b.id}</b><input type="text" data-msb="${b.id}.n" value="${esc(b.n)}" aria-label="Name"><select data-msb="${b.id}.ins" aria-label="Eingänge">${[8,12,16,24,32,48,64].map(n=>`<option ${b.ins===n?'selected':''}>${n}</option>`).join('')}</select><em>${P.use[b.id]||0}/${b.ins}</em><button class="btn sm" data-msbdel="${b.id}" aria-label="Löschen">✕</button></div>`).join('')}
   <div class="row"><button class="btn sm" data-mact="sbadd">+ Stagebox</button></div>${P.over?`<p class="hint lock">${P.over} Kanäle passen nicht mehr in die gewählte Stagebox – größere Box oder weitere Stagebox.</p>`:''}</div>
  <div class="sec"><h3>Optionen</h3><label class="chk"><input type="checkbox" data-k="mic.rfFoh" data-re ${M.rfFoh?'checked':''}> Funkempfänger an FOH (keine Stagebox-Inputs)</label><label class="chk"><input type="checkbox" data-k="mic.cables" ${M.cables?'checked':''}> Kabelwege anzeigen</label><label class="chk"><input type="checkbox" data-k="mic.mons" ${M.mons?'checked':''}> Monitore aus „Raum & Beschallung“ anzeigen</label><label class="chk"><input type="checkbox" data-k="mic.names" ${M.names?'checked':''}> Namen im Plot</label>
   <p class="hint">Bühne ${fmt(stgDim().W,1)} × ${fmt(stgDim().D,1)} m aus „Raum & Beschallung“. Publikum ist im Plot unten.</p></div>`;}
 else{const Mt=material(P);
  h=`<div class="sec"><h3>Export</h3><div class="row"><button class="btn sm pri" data-mact="sigx">Signalliste (Excel)</button><button class="btn sm" data-mact="xlsx">Excel – Gesamtprojekt</button><button class="btn sm" data-mact="csv">CSV</button></div><p class="hint">Excel und PDF enthalten immer das ganze Projekt: Raum & Beschallung, Signale und System.</p></div>
  <div class="sec"><h3>Übersicht</h3><div class="out"><dl><dt>Kanäle</dt><dd>${M.ch.length}</dd><dt>Funkstrecken</dt><dd>${M.ch.filter(q=>mic(q.m).t==='rf').length}</dd><dt>Phantomspeisung 48 V</dt><dd>${Mt.ph}</dd><dt>DI-Boxen</dt><dd>${Mt.L.filter(x=>x.cat==='DI-Box').reduce((s2,x)=>s2+x.c,0)}</dd><dt>Stative / Halter</dt><dd>${Mt.L.filter(x=>x.cat==='Stative & Halter').reduce((s2,x)=>s2+x.c,0)}</dd><dt>XLR-Kabel</dt><dd>${Mt.L.filter(x=>x.cat==='Kabel XLR').reduce((s2,x)=>s2+x.c,0)}</dd></dl></div>
   <p class="hint">Kabellängen: Weg Mikrofon → Stagebox rechtwinklig + 2 m Reserve, aufgerundet auf 3/5/10/15/20/25/30/50 m.</p></div>`;}
 $('#panel').innerHTML=h;renderTool();refresh();
}

/* ---- Stageplot ---- */
let MV=null;
function toLocal(x,y){const {W,f}=stgDim();const t=(x-f.px)*(-f.ay)+(y-f.py)*f.ax;return {lx:t+W/2,ly:-((x-f.px)*f.ax+(y-f.py)*f.ay)}}
function drawMic(){
 const host=$('#vp'),cv=$('#cv');if(!host.clientWidth)return;const {x,W,H}=fitCanvas(cv,host);const M=S.mic,{W:SW,D:SD}=stgDim(),P=patch();
 x.fillStyle='#121130';x.fillRect(0,0,W,H);if(M.view==='tiles')return;
 const sc=Math.min((W-60)/(SW+1),(H-150)/(SD+0.6));const ox=(W-SW*sc)/2,oy=78+(H-150-SD*sc)/2;
 const X=v=>ox+v*sc,Y=v=>oy+(SD-v)*sc;MV={X,Y,sc,ox,oy,SD};
 x.fillStyle='#2a2850';x.fillRect(X(0),Y(SD),SW*sc,SD*sc);x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=1;
 for(let m=1;m<SW;m++){x.beginPath();x.moveTo(X(m),Y(SD));x.lineTo(X(m),Y(0));x.stroke()}for(let m=1;m<SD;m++){x.beginPath();x.moveTo(X(0),Y(m));x.lineTo(X(SW),Y(m));x.stroke()}
 x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(X(0),Y(SD),SW*sc,SD*sc);x.strokeStyle='#DC325A';x.lineWidth=4;x.beginPath();x.moveTo(X(0),Y(0));x.lineTo(X(SW),Y(0));x.stroke();
 x.fillStyle='#aab3bd';x.font='800 12px Manrope,sans-serif';x.textAlign='center';x.textBaseline='top';x.fillText('PUBLIKUM',X(SW/2),Y(0)+12);x.textBaseline='bottom';x.fillText('BÜHNE '+fmt(SW,1)+' × '+fmt(SD,1)+' m · Bühnenrückseite',X(SW/2),Y(SD)-6);
 // Objekte
 M.obj.forEach(o=>{const on=o.id===M.osel;x.fillStyle=on?'#4a4890':'#3a3870';x.strokeStyle=on?'#fff':'rgba(255,255,255,.4)';x.lineWidth=on?2:1;x.beginPath();x.roundRect?x.roundRect(X(o.lx-o.w/2),Y(o.ly+o.d/2),o.w*sc,o.d*sc,6):x.rect(X(o.lx-o.w/2),Y(o.ly+o.d/2),o.w*sc,o.d*sc);x.fill();x.stroke();
  x.fillStyle='#cfd4da';x.font='700 11px Manrope,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(o.n,X(o.lx),Y(o.ly)+(o.d*sc>40?-o.d*sc/2+12:0));
  if(on)[[o.lx-o.w/2,o.ly-o.d/2],[o.lx+o.w/2,o.ly-o.d/2],[o.lx-o.w/2,o.ly+o.d/2],[o.lx+o.w/2,o.ly+o.d/2]].forEach(([a,b])=>{x.fillStyle='#fff';x.fillRect(X(a)-5,Y(b)-5,10,10)})});
 // Monitore
 if(M.mons)S.spk.filter(s=>s.role==='mon').forEach(s=>{const p=toLocal(s.x,s.y);const f=stgDim().f;const a=Math.atan2(Math.sin(s.rot*D2R),Math.cos(s.rot*D2R));const loc=Math.atan2(-(Math.cos(a)*f.ax+Math.sin(a)*f.ay),(Math.cos(a)*(-f.ay)+Math.sin(a)*f.ax));
  x.save();x.translate(X(p.lx),Y(p.ly));x.rotate(-loc);x.fillStyle='#2fa36b';x.strokeStyle='#fff';x.lineWidth=1;x.beginPath();x.moveTo(-14,-6);x.lineTo(14,-6);x.lineTo(10,8);x.lineTo(-10,8);x.closePath();x.fill();x.stroke();x.restore();x.fillStyle='#5fd39a';x.font='700 10px Manrope,sans-serif';x.textAlign='center';x.textBaseline='top';x.fillText(s.lbl||'Monitor',X(p.lx),Y(p.ly)+10)});
 // Kabelwege
 const sbOf=id=>M.sb.find(b=>b.id===id);
 if(M.cables)M.ch.forEach(c=>{const r=P.res[c.id],b=r&&sbOf(r.sb);if(!b||!r.len)return;x.strokeStyle=GRP[c.g][1]+'88';x.lineWidth=1.2;x.setLineDash([4,3]);x.beginPath();x.moveTo(X(c.lx),Y(c.ly));x.lineTo(X(b.lx),Y(c.ly));x.lineTo(X(b.lx),Y(b.ly));x.stroke();x.setLineDash([])});
 // Stageboxen
 M.sb.forEach(b=>{x.fillStyle='#0e0d28';x.strokeStyle=b.id===M.sbsel?'#fff':'#DC325A';x.lineWidth=2;x.fillRect(X(b.lx)-22,Y(b.ly)-12,44,24);x.strokeRect(X(b.lx)-22,Y(b.ly)-12,44,24);x.fillStyle='#fff';x.font='800 10px Manrope,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(b.id+' · '+b.ins,X(b.lx),Y(b.ly));
  x.fillStyle='#aab3bd';x.font='600 10px Manrope,sans-serif';x.textBaseline='top';x.fillText(b.n+' ('+(P.use[b.id]||0)+'/'+b.ins+')',X(b.lx),Y(b.ly)+14)});
 // Kanäle
 M.ch.forEach((c,i)=>{if(c.loc==='foh')return;const m=mic(c.m),on=c.id===M.sel,px=X(c.lx),py=Y(c.ly),col=GRP[c.g][1],r=11;
  if(m.t==='dyn'||m.t==='kon'){const a=(c.rot-90)*D2R;x.fillStyle=col+'33';x.beginPath();x.moveTo(px,py);x.arc(px,py,26,a-0.7,a+0.7);x.closePath();x.fill()}
  x.beginPath();if(m.t==='di'){x.rect(px-r,py-r*0.8,2*r,1.6*r)}else if(m.t==='line'){x.moveTo(px,py-r);x.lineTo(px+r,py);x.lineTo(px,py+r);x.lineTo(px-r,py);x.closePath()}else x.arc(px,py,r,0,7);
  x.fillStyle=col;x.fill();x.lineWidth=on?3:1.3;x.strokeStyle=on?'#fff':'rgba(255,255,255,.75)';x.stroke();
  if(m.t==='rf'){x.strokeStyle='#fff';x.lineWidth=1.2;x.beginPath();x.arc(px+r-1,py-r+1,5,-2.4,-0.8);x.stroke()}
  x.fillStyle='#fff';x.font='800 10.5px Manrope,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(i+1,px,py+0.5);
  if(M.names){x.font='600 10px Manrope,sans-serif';const tw=x.measureText(c.n).width+6;x.fillStyle='rgba(14,13,40,.72)';x.fillRect(px-tw/2,py+r+1,tw,13);x.fillStyle='#e9ecef';x.textBaseline='top';x.fillText(c.n,px,py+r+2)}
  if(on&&(m.t==='dyn'||m.t==='kon')){const a=(c.rot-90)*D2R,hx=px+Math.cos(a)*32,hy=py+Math.sin(a)*32;x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.moveTo(px,py);x.lineTo(hx,hy);x.stroke();x.beginPath();x.arc(hx,hy,5,0,7);x.fillStyle='#DC325A';x.fill();x.stroke()}});
 // FOH-Kanäle
 const foh=M.ch.map((c,i)=>({c,i})).filter(q=>q.c.loc==='foh'||(M.rfFoh&&mic(q.c.m).t==='rf'&&false));
 if(foh.length){x.fillStyle='rgba(18,17,48,.85)';const t='An FOH: '+foh.map(q=>(q.i+1)+' '+q.c.n).join(' · ');x.font='600 11px Manrope,sans-serif';x.textAlign='left';x.textBaseline='middle';const tw=Math.min(W-20,x.measureText(t).width+16);x.fillRect(10,H-34,tw,24);x.fillStyle='#cfd4da';x.fillText(t,18,H-22)}
}
function micTiles(){const M=S.mic,P=patch();
 return `<div class="fhead"><b>${M.ch.length} Kanäle</b><span>${esc(MP[M.preset]?.n||'')} · ${M.ch.filter(q=>mic(q.m).t==='rf').length} Funk · ${M.ch.filter(q=>q.ph).length} × 48 V</span></div>
 <div class="mtiles">${M.ch.map((c,i)=>{const m=mic(c.m),r=P.res[c.id];return `<button class="mt ${c.id===M.sel?'on':''}" data-msel="${c.id}" style="--gc:${GRP[c.g][1]}"><b>${i+1}</b><strong>${esc(c.n)}</strong><span>${esc(c.mx||m.m)}</span><em>${c.ph?'<i>48V</i>':''}${m.t==='rf'?'<i>Funk</i>':''}${r?.sb&&r.sb!=='–'?`<i>${esc(r.sb)}${r.inp?'/'+r.inp:''}</i>`:''}</em></button>`}).join('')}</div>
 <div class="chips" style="margin-top:12px">${Object.entries(GRP).filter(([k])=>M.ch.some(c=>c.g===k)).map(([k,g])=>`<span class="lg"><i style="background:${g[1]}"></i>${g[0]}</span>`).join('')}</div>`+outTiles()}
function refreshMic(){const M=S.mic,P=patch(),Mt=material(P);
 const vm=$('#vmic');vm.hidden=M.view!=='tiles';if(M.view==='tiles')vm.innerHTML=micTiles();drawMic();
 $('#hud').hidden=M.view==='tiles';$('#legend').hidden=M.view==='tiles';
 $('#hud').innerHTML=`<b>Stageplot</b> · ${M.ch.length} Kanäle<br>${M.ch.filter(q=>mic(q.m).t==='rf').length} Funk · ${Mt.ph} × 48 V · ${M.sb.length} Stagebox${M.sb.length===1?'':'en'}${P.over?'<br><b style="color:#ff8a8f">Stagebox überbelegt</b>':''}`;
 $('#legend').innerHTML=`<div class="chips">${Object.entries(GRP).filter(([k])=>M.ch.some(c=>c.g===k)).map(([k,g])=>`<span class="lg"><i style="background:${g[1]}"></i>${g[0]}</span>`).join('')}</div><div style="margin-top:4px">● Mikrofon · ■ DI · ◆ Line · Bogen = Funk</div>`;
 if(M.tab==='out'){$('#res').innerHTML=outTable();save();return}
 $('#res').innerHTML=`<div class="sum"><b>Inputliste</b> ${esc(S.proj?.name||'')}<span>${M.ch.length} Kanäle</span><span class="sp"></span><button class="btn sm" data-mact="xlsx">Excel exportieren</button></div>
 <table><thead><tr><th class="n">Kanal</th><th>Quelle</th><th>Gruppe</th><th>Mikrofon / DI</th><th>Charakteristik</th><th>48 V</th><th>Stativ</th><th>Stagebox</th><th class="n">Input</th><th class="n">Kabel</th><th>Funk-Frequenz</th><th>Notiz</th></tr></thead><tbody>
 ${M.ch.map((c,i)=>{const m=mic(c.m),r=P.res[c.id]||{};return `<tr class="click ${c.id===M.sel?'cur':''}" data-msel="${c.id}"><td class="n">${i+1}</td><td><i class="dot" style="background:${GRP[c.g][1]}"></i>${esc(c.n)}</td><td>${GRP[c.g][0]}</td><td>${esc(c.mx||((m.b?m.b+' ':'')+m.m))}</td><td>${esc(m.pat)}</td><td>${c.ph?'ja':''}</td><td>${c.loc==='foh'?'':c.st==='–'?'':esc(c.st)}</td><td>${esc(r.where||'')}${r.over?' <span class="chip bad">voll</span>':''}</td><td class="n">${r.inp||''}</td><td class="n">${r.len?r.len+' m':''}</td><td>${esc(c.fq||'')}</td><td>${esc(c.nt||'')}</td></tr>`}).join('')}</tbody></table>
 <table><thead><tr><th>Materialliste</th><th>Artikel</th><th class="n">Anzahl</th></tr></thead><tbody>${Mt.L.map(r=>`<tr><td>${esc(r.cat)}</td><td>${esc(r.n)}</td><td class="n">${r.c}</td></tr>`).join('')}</tbody></table>`;
 save();
}

/* ---- Interaktion ---- */
let mdrag=null;
const mToL=e=>{const b=$('#cv').getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top;return {px,py,lx:(px-MV.ox)/MV.sc,ly:MV.SD-(py-MV.oy)/MV.sc}};
function mHit(p){const M=S.mic,c=M.ch.find(q=>q.id===M.sel);
 if(c&&c.loc!=='foh'&&(mic(c.m).t==='dyn'||mic(c.m).t==='kon')){const a=(c.rot-90)*D2R;if(Math.hypot(p.px-(MV.X(c.lx)+Math.cos(a)*32),p.py-(MV.Y(c.ly)+Math.sin(a)*32))<9)return {k:'rot',o:c}}
 for(let i=M.ch.length-1;i>=0;i--){const q=M.ch[i];if(q.loc!=='foh'&&Math.hypot(p.px-MV.X(q.lx),p.py-MV.Y(q.ly))<13)return {k:'ch',o:q}}
 for(const b of M.sb)if(Math.abs(p.px-MV.X(b.lx))<23&&Math.abs(p.py-MV.Y(b.ly))<13)return {k:'sb',o:b};
 const o=M.obj.find(q=>q.id===M.osel);if(o)for(const [a,b,cn] of [[o.lx-o.w/2,o.ly-o.d/2,'sw'],[o.lx+o.w/2,o.ly-o.d/2,'se'],[o.lx-o.w/2,o.ly+o.d/2,'nw'],[o.lx+o.w/2,o.ly+o.d/2,'ne']])if(Math.abs(p.px-MV.X(a))<8&&Math.abs(p.py-MV.Y(b))<8)return {k:'rs',o,c:cn};
 for(let i=M.obj.length-1;i>=0;i--){const q=M.obj[i];if(Math.abs(p.lx-q.lx)<=q.w/2&&Math.abs(p.ly-q.ly)<=q.d/2)return {k:'obj',o:q}}
 return null}
function micDown(e){if(!MV||S.mic.view==='tiles')return;const M=S.mic,p=mToL(e),h=mHit(p);
 if(!h){M.sel=null;M.osel=null;M.sbsel=null;renderMicPanel();return}
 cv.setPointerCapture(e.pointerId);mdrag={...h,p0:p,o0:{...h.o},moved:false};
 if(h.k==='ch'||h.k==='rot'){if(M.sel!==h.o.id){M.sel=h.o.id;M.tab='ch';renderMicPanel()}}
 else if(h.k==='obj'||h.k==='rs'){if(M.osel!==h.o.id){M.osel=h.o.id;M.tab='plot';renderMicPanel()}}
 else if(h.k==='sb'){M.sbsel=h.o.id;M.tab='plot';renderMicPanel()}}
function micMove(e){if(!MV)return;const p=mToL(e);
 if(!mdrag){const h=mHit(p);cv.style.cursor=!h?'default':h.k==='rot'?'grab':h.k==='rs'?'nwse-resize':'move';return}
 const {W:SW,D:SD}=stgDim(),dx=p.lx-mdrag.p0.lx,dy=p.ly-mdrag.p0.ly,o=mdrag.o,o0=mdrag.o0;mdrag.moved=true;
 if(mdrag.k==='rot'){o.rot=Math.round(Math.atan2(MV.Y(o.ly)-p.py,p.px-MV.X(o.lx))/D2R*-1+90);if(o.rot>180)o.rot-=360}
 else if(mdrag.k==='rs'){const c=mdrag.c;let x0=o0.lx-o0.w/2,x1=o0.lx+o0.w/2,y0=o0.ly-o0.d/2,y1=o0.ly+o0.d/2;if(c.includes('w'))x0=Math.min(x1-0.2,x0+dx);if(c.includes('e'))x1=Math.max(x0+0.2,x1+dx);if(c.includes('s'))y0=Math.min(y1-0.2,y0+dy);if(c.includes('n'))y1=Math.max(y0+0.2,y1+dy);o.w=snap(x1-x0);o.d=snap(y1-y0);o.lx=snap((x0+x1)/2);o.ly=snap((y0+y1)/2)}
 else{o.lx=snap(clamp(o0.lx+dx,-1,SW+1));o.ly=snap(clamp(o0.ly+dy,-1,SD+0.5))}
 drawMic()}
function micUp(){if(!mdrag)return;const mv=mdrag.moved;mdrag=null;if(mv)renderMicPanel()}

/* ---- Excel ---- */
function micRows(){const M=S.mic,P=patch();return M.ch.map((c,i)=>{const m=mic(c.m),r=P.res[c.id]||{};return [i+1,c.n,GRP[c.g][0],c.mx||((m.b?m.b+' ':'')+m.m),MTN[m.t],m.pat,c.ph?'ja':'',c.loc==='foh'||c.st==='–'?'':c.st,r.where||'',r.inp||'',r.len||'',c.fq||'',c.nt||'',c.loc==='foh'?'FOH':'Bühne',+(+c.lx).toFixed(2),+(+c.ly).toFixed(2),Math.round(c.rot||0),c.id]})}
const MHEAD=['Kanal','Quelle','Gruppe','Mikrofon / DI','Typ','Richtcharakteristik','48 V','Stativ','Stagebox','Input','Kabel (m)','Funk-Frequenz','Notiz','Ort','Bühne x (m)','Bühne y (m)','Richtung (°)','ID'];
function exportXlsx(){exportAllXlsx();return;const M=S.mic,P=patch(),Mt=material(P),X=window.XLSX;const title=(S.proj?.name||'Projekt')+' – Signale';const dt=new Date().toLocaleDateString('de-DE');
 if(!X){exportMicCsv();toast('Excel-Bibliothek nicht geladen – CSV erstellt');return}
 const wb=X.utils.book_new();
 const sheet=(name,head,rows,cols)=>{const aoa=[[title],['btl · Make some Noise! · '+dt],[],head,...rows];const ws=X.utils.aoa_to_sheet(aoa);ws['!cols']=cols.map(w=>({wch:w}));ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:head.length-1}}];ws['!autofilter']={ref:X.utils.encode_range({s:{r:3,c:0},e:{r:3+rows.length,c:head.length-1}})};X.utils.book_append_sheet(wb,ws,name)};
 sheet('Kanalliste',MHEAD,micRows(),[7,24,16,32,13,20,6,12,18,7,10,16,30]);
 const pr=[];M.sb.forEach(b=>{for(let i=1;i<=b.ins;i++){const c=M.ch.find(q=>P.res[q.id]?.sb===b.id&&P.res[q.id].inp===i);pr.push([b.n,i,c?M.ch.indexOf(c)+1:'',c?c.n:'frei',c?mic(c.m).m:'',c&&c.ph?'ja':''])}});
 const fo=M.ch.filter(c=>P.res[c.id]?.sb==='FOH');fo.forEach(c=>pr.push([P.res[c.id].where,'',M.ch.indexOf(c)+1,c.n,mic(c.m).m,c.ph?'ja':'']));
 sheet('Stagebox-Patch',['Stagebox','Input','Pultkanal','Quelle','Mikrofon / DI','48 V'],pr,[18,7,10,24,32,6]);
 sheet('Materialliste',['Kategorie','Artikel','Anzahl'],Mt.L.map(r=>[r.cat,r.n,r.c]),[20,40,9]);
 const rf=M.ch.filter(c=>mic(c.m).t==='rf');sheet('Funk',['Kanal','Quelle','Sender / Mikrofon','Art','Frequenz','Notiz'],rf.map(c=>[M.ch.indexOf(c)+1,c.n,mic(c.m).m,mic(c.m).rf,c.fq||'',c.nt||'']),[7,24,34,8,16,30]);
 const out=X.write(wb,{bookType:'xlsx',type:'array'});download('Signale_'+(S.proj?.name||'Projekt').replace(/[^\wäöüÄÖÜß -]/g,'')+'.xlsx',new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));toast('Excel erstellt');}
function exportMicCsv(){const csv=[MHEAD.join(';'),...micRows().map(r=>r.map(v=>String(v).replace(/;/g,',')).join(';'))].join('\r\n');download('Signale.csv',new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'}));toast('CSV exportiert')}
function pdfMic(){const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4',orientation:'landscape'});const W=297;let y;
 const head=()=>{[[220,50,90],[142,48,106],[45,45,125]].forEach((c,i)=>{doc.setFillColor(...c);doc.rect(i*W/3,0,W/3+0.5,3,'F')})};head();
 doc.setFont('helvetica','bold');doc.setFontSize(18);doc.setTextColor(16,20,24);doc.text('Make some Noise! – Signale',14,16);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(91,101,112);doc.text(pdfT('btl - Gewerk Ton - Stageplot & Kanalliste - '+new Date().toLocaleString('de-DE')),14,22);
 try{doc.addImage($('#hdrLogo').src,'PNG',W-14-24.3,6,24.3,16)}catch(e){}
 const v0=S.mic.view;if(v0==='tiles'){S.mic.view='plot';drawMic()}const cvv=$('#cv');const ar=cvv.height/cvv.width,ih=Math.min(170,269*ar);doc.addImage(cvv.toDataURL('image/jpeg',0.92),'JPEG',14,28,ih/ar,ih);if(v0==='tiles'){S.mic.view=v0;refreshMic()}
 doc.addPage();head();y=14;doc.setFontSize(8);const xs=[12,24,64,90,150,168,180,200,232,244,258];const hd=['Kanal','Quelle','Gruppe','Mikrofon / DI','48 V','Stativ','','Stagebox','Input','Kabel','Frequenz / Notiz'];
 doc.setFont('helvetica','bold');hd.forEach((h,i)=>doc.text(h,xs[i],y));y+=5;doc.setFont('helvetica','normal');
 micRows().forEach(r=>{if(y>200){doc.addPage();head();y=14}[r[0],r[1],r[2],r[3],r[6],r[7],'',r[8],r[9],r[10]?r[10]+' m':'',[r[11],r[12]].filter(Boolean).join(' · ')].forEach((c,i)=>doc.text(pdfT(String(c)).slice(0,i===3?36:i===10?30:22),xs[i],y));y+=4.6});
 y+=5;const Mt=material(patch());doc.setFont('helvetica','bold');doc.setFontSize(11);if(y>185){doc.addPage();head();y=14}doc.text('Materialliste',12,y);y+=5;doc.setFontSize(8);doc.setFont('helvetica','normal');
 Mt.L.forEach(r=>{if(y>200){doc.addPage();head();y=14}doc.text(pdfT(r.cat),12,y);doc.text(pdfT(r.n),60,y);doc.text(String(r.c),150,y);y+=4.4});
 download('Signale_Stageplot.pdf',doc.output('blob'));toast('PDF erstellt')}

/* ---- Ereignisse ---- */
document.addEventListener('click',e=>{if(S.mode!=='mic')return;const M=S.mic;
 const ms=e.target.closest('[data-msel]');if(ms&&!e.target.closest('[data-mup],[data-mdn]')){M.sel=ms.dataset.msel;M.tab='ch';renderMicPanel();return}
 const up=e.target.closest('[data-mup]');if(up){const i=+up.dataset.mup;if(i>0){[M.ch[i-1],M.ch[i]]=[M.ch[i],M.ch[i-1]];renderMicPanel()}return}
 const dn=e.target.closest('[data-mdn]');if(dn){const i=+dn.dataset.mdn;if(i<M.ch.length-1){[M.ch[i+1],M.ch[i]]=[M.ch[i],M.ch[i+1]];renderMicPanel()}return}
 const ob=e.target.closest('[data-mobj]');if(ob){const k=ob.dataset.mobj,o=OBJK[k],{W:SW,D:SD}=stgDim();const n={id:uid(),k,n:o[0],w:o[1],d:o[2],lx:snap(SW/2),ly:snap(SD/2)};M.obj.push(n);M.osel=n.id;renderMicPanel();return}
 const os=e.target.closest('[data-mosel]');if(os){M.osel=os.dataset.mosel;renderMicPanel();return}
 const sd=e.target.closest('[data-msbdel]');if(sd){M.sb=M.sb.filter(b=>b.id!==sd.dataset.msbdel);M.ch.forEach(c=>{if(c.sb===sd.dataset.msbdel)c.sb='auto'});renderMicPanel();return}
 const lc=e.target.closest('[data-mloc] button');if(lc){const c=M.ch.find(q=>q.id===M.sel);if(c){c.loc=lc.dataset.v;renderMicPanel()}return}
 const mv=e.target.closest('[data-mview]');if(mv){M.view=mv.dataset.mview;renderTool();refreshMic();return}
 const a=e.target.closest('[data-mact]');if(!a)return;const act=a.dataset.mact,c=M.ch.find(q=>q.id===M.sel);
 if(act==='imp'){$('#sigIn').click();return}
 if(act==='sigx'){exportSignalsXlsx();return}
 if(act==='tpl'){exportSignalTemplate();return}
 if(act==='undo'&&LASTMIC){S.mic=LASTMIC;LASTMIC=null;renderMicPanel();toast('Import rückgängig gemacht');return}
 if(act==='load'){loadMicPreset($('#mPreset').value);renderMicPanel();toast('Preset geladen')}
 else if(act==='add'){const {W:SW,D:SD}=stgDim();const n={id:uid(),n:'Kanal '+(M.ch.length+1),g:'vox',m:'sm58',lx:snap(SW/2),ly:snap(SD*0.3),rot:0,st:'groß',ph:0,sb:'auto',loc:'stage',fq:'',nt:''};M.ch.push(n);M.sel=n.id;renderMicPanel()}
 else if(act==='clear'){M.ch=[];M.sel=null;renderMicPanel()}
 else if(act==='dup'&&c){const n={...c,id:uid(),n:c.n+' 2',lx:snap(c.lx+0.5)};M.ch.splice(M.ch.indexOf(c)+1,0,n);M.sel=n.id;renderMicPanel()}
 else if(act==='del'&&c){M.ch=M.ch.filter(q=>q!==c);M.sel=null;renderMicPanel()}
 else if(act==='odel'){M.obj=M.obj.filter(q=>q.id!==M.osel);M.osel=null;renderMicPanel()}
 else if(act==='sbadd'){const {W:SW,D:SD}=stgDim();const id='SB'+(Math.max(0,...M.sb.map(b=>+b.id.slice(2)||0))+1);M.sb.push({id,n:'Stagebox '+id.slice(2),ins:16,lx:snap(SW*0.1),ly:snap(SD*0.95)});renderMicPanel()}
 else if(act==='xlsx')exportXlsx();else if(act==='csv')exportMicCsv();
});
document.addEventListener('input',e=>{if(S.mode!=='mic')return;const el=e.target,M=S.mic;
 if(el.dataset.mk){const c=M.ch.find(q=>q.id===M.sel);if(!c)return;const k=el.dataset.mk;
  if(k==='ph'){c.ph=el.checked?1:0;refreshMic();return}
  if(k==='rot'){const v=+el.value;if(!isFinite(v))return;c.rot=v;document.querySelectorAll('[data-mk="rot"]').forEach(q=>{if(q!==el)q.value=v});drawMic();save();return}
  if(k==='inp'){c.inp=el.value===''?NaN:Math.max(1,Math.round(+el.value));refreshMic();return}
  c[k]=el.value;if(k==='m'){c.mx='';const m=mic(c.m);c.st=m.st;c.ph=m.ph?1:0;if(m.t==='line'&&/playback|video|zuspiel/i.test(c.n))c.loc='foh';renderMicPanel();return}
  if(k==='g'||k==='sb'||k==='st'){renderMicPanel();return}refreshMic();return}
 if(el.dataset.mo){const o=M.obj.find(q=>q.id===M.osel);if(!o)return;const k=el.dataset.mo;if(k==='n')o.n=el.value;else{const v=+el.value;if(!isFinite(v)||v<=0)return;o[k]=v}drawMic();save();return}
 if(el.dataset.msb){const [id,k]=el.dataset.msb.split('.');const b=M.sb.find(q=>q.id===id);if(!b)return;b[k]=k==='ins'?+el.value:el.value;renderMicPanel();return}
 if(el.id==='mPreset')return;
},true);
document.addEventListener('keydown',e=>{if(S.mode!=='mic'||!(e.key==='Delete'||e.key==='Backspace')||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;const M=S.mic;
 if(M.sel){M.ch=M.ch.filter(q=>q.id!==M.sel);M.sel=null}else if(M.osel){M.obj=M.obj.filter(q=>q.id!==M.osel);M.osel=null}else return;e.preventDefault();e.stopImmediatePropagation();renderMicPanel()},true);
$('#modeSw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.mode=b.dataset.mode;document.querySelectorAll('#modeSw button').forEach(q=>q.classList.toggle('on',q===b));$('#vmic').hidden=true;renderPanel()});

/* ================= SYSTEM: Pult, Stageboxen, Endstufen ================= */
// in = Eingangskanäle (Mono + 2 × Stereo), mix = Mix-Busse, mat = Matrix, lo/li = lokale Aus-/Eingänge, fam = Stagebox-Familie, p = primär (Yamaha/Midas), q: h = Herstellerangabe, c = ca.
const DESKS=[
 {id:'ya-dm3',b:'Yamaha',m:'DM3',in:18,mix:6,mat:2,li:16,lo:8,net:'Dante 16 × 16',fam:'tio',p:1,q:'h',nt:'16 mono + 1 stereo · DM3 Standard ohne Dante'},
 {id:'ya-dm7c',b:'Yamaha',m:'DM7 Compact',in:72,mix:48,mat:12,li:16,lo:16,net:'Dante 144 × 144',fam:'rio',p:1,q:'h'},
 {id:'ya-dm7',b:'Yamaha',m:'DM7',in:120,mix:48,mat:12,li:32,lo:16,net:'Dante 144 × 144',fam:'rio',p:1,q:'h'},
 {id:'ya-cl1',b:'Yamaha',m:'CL1',in:64,mix:24,mat:8,li:8,lo:8,net:'Dante',fam:'rio',p:1,q:'h',nt:'48 mono + 8 stereo · Serie abgekündigt'},
 {id:'ya-cl3',b:'Yamaha',m:'CL3',in:80,mix:24,mat:8,li:8,lo:8,net:'Dante',fam:'rio',p:1,q:'h',nt:'64 mono + 8 stereo · Serie abgekündigt'},
 {id:'ya-cl5',b:'Yamaha',m:'CL5',in:88,mix:24,mat:8,li:8,lo:8,net:'Dante',fam:'rio',p:1,q:'h',nt:'72 mono + 8 stereo · Serie abgekündigt'},
 {id:'ya-pm3',b:'Yamaha',m:'Rivage PM3 + DSP-RX',in:120,mix:60,mat:24,li:8,lo:8,net:'TWINLANe / Dante',fam:'rivage',p:1,q:'c'},
 {id:'ya-pm5',b:'Yamaha',m:'Rivage PM5 + DSP-RX-EX',in:288,mix:72,mat:36,li:8,lo:8,net:'TWINLANe / Dante',fam:'rivage',p:1,q:'h'},
 {id:'ya-pm7',b:'Yamaha',m:'Rivage PM7 + DSP-RX-EX',in:288,mix:72,mat:36,li:8,lo:8,net:'TWINLANe / Dante',fam:'rivage',p:1,q:'h'},
 {id:'ya-pm10',b:'Yamaha',m:'Rivage PM10 + DSP-RX-EX',in:288,mix:72,mat:36,li:8,lo:8,net:'TWINLANe / Dante',fam:'rivage',p:1,q:'h'},
 {id:'mi-m32r',b:'Midas',m:'M32R',in:40,mix:16,mat:6,li:16,lo:8,net:'AES50 2 × 48',fam:'midas',p:1,q:'c',nt:'32 Kanäle + 8 Aux-Returns'},
 {id:'mi-m32',b:'Midas',m:'M32 Live',in:40,mix:16,mat:6,li:32,lo:16,net:'AES50 2 × 48',fam:'midas',p:1,q:'c'},
 {id:'dg-s21',b:'DiGiCo',m:'S21',in:48,mix:16,mat:8,li:24,lo:12,net:'MADI / DMI',fam:'digico',q:'c'},
 {id:'dg-s31',b:'DiGiCo',m:'S31',in:48,mix:24,mat:8,li:32,lo:16,net:'MADI / DMI',fam:'digico',q:'c'},
 {id:'dg-sd12',b:'DiGiCo',m:'SD12-96',in:96,mix:36,mat:12,li:8,lo:8,net:'MADI / Optocore',fam:'digico',q:'c'},
 {id:'dg-q225',b:'DiGiCo',m:'Quantum 225',in:72,mix:36,mat:12,li:8,lo:8,net:'MADI / Optocore',fam:'digico',q:'c'},
 {id:'dg-q338',b:'DiGiCo',m:'Quantum 338',in:128,mix:64,mat:16,li:8,lo:8,net:'MADI / Optocore',fam:'digico',q:'c'},
 {id:'dg-sd7q',b:'DiGiCo',m:'SD7 Quantum',in:256,mix:128,mat:32,li:8,lo:8,net:'Optocore / MADI',fam:'digico',q:'c'},
 {id:'ah-sq5',b:'Allen & Heath',m:'SQ-5',in:48,mix:12,mat:6,li:16,lo:12,net:'SLink',fam:'ahsq',q:'c'},
 {id:'ah-sq6',b:'Allen & Heath',m:'SQ-6',in:48,mix:12,mat:6,li:24,lo:14,net:'SLink',fam:'ahsq',q:'c'},
 {id:'ah-sq7',b:'Allen & Heath',m:'SQ-7',in:48,mix:12,mat:6,li:32,lo:20,net:'SLink',fam:'ahsq',q:'c'},
 {id:'ah-avantis',b:'Allen & Heath',m:'Avantis',in:64,mix:42,mat:12,li:12,lo:12,net:'gigaACE / SLink',fam:'ahsq',q:'c'},
 {id:'ah-dlive15',b:'Allen & Heath',m:'dLive C1500 + DM32',in:128,mix:48,mat:16,li:32,lo:16,net:'gigaACE / DX',fam:'ahdl',q:'c'},
 {id:'ah-dlive50',b:'Allen & Heath',m:'dLive S5000 + DM64',in:128,mix:48,mat:16,li:64,lo:32,net:'gigaACE / DX',fam:'ahdl',q:'c'}
];
const SBOX=[
 {id:'rio3224',b:'Yamaha',m:'Rio3224-D2',in:32,out:16,f:['rio','rivage'],q:'h'},
 {id:'rio1608',b:'Yamaha',m:'Rio1608-D2',in:16,out:8,f:['rio','rivage','tio'],q:'h'},
 {id:'tio1608',b:'Yamaha',m:'Tio1608-D2',in:16,out:8,f:['tio','rio'],q:'h'},
 {id:'rpio622',b:'Yamaha',m:'RPio622 (6 × RY16-ML-SILK)',in:96,out:0,f:['rivage'],q:'c'},
 {id:'dl16',b:'Midas',m:'DL16',in:16,out:8,f:['midas'],q:'c'},
 {id:'dl32',b:'Midas',m:'DL32',in:32,out:16,f:['midas'],q:'c'},
 {id:'sdrack',b:'DiGiCo',m:'SD-Rack',in:56,out:56,f:['digico'],q:'c'},
 {id:'d2rack',b:'DiGiCo',m:'D2-Rack',in:48,out:16,f:['digico'],q:'c'},
 {id:'sdmini',b:'DiGiCo',m:'SD-MiNi Rack',in:32,out:16,f:['digico'],q:'c'},
 {id:'dqrack',b:'DiGiCo',m:'DQ-Rack',in:16,out:8,f:['digico'],q:'c'},
 {id:'gx4816',b:'Allen & Heath',m:'GX4816',in:48,out:16,f:['ahsq','ahdl'],q:'c'},
 {id:'dx32',b:'Allen & Heath',m:'DX32',in:32,out:32,f:['ahdl'],q:'c'},
 {id:'dx168',b:'Allen & Heath',m:'DX168',in:16,out:8,f:['ahsq','ahdl'],q:'c'},
 {id:'ab168',b:'Allen & Heath',m:'AB168',in:16,out:8,f:['ahsq'],q:'c'}
];
const AMPS=[
 {id:'dnb-d12',b:'d&b audiotechnik',m:'D12',ch:2,ru:3,pw:'2 × 1200 W',p:1,q:'c',nt:'Bestandsgerät, nicht mehr in aktuellen Freigabelisten – Setup im d&b-Handbuch prüfen'},
 {id:'ya-p3500s',b:'Yamaha',m:'P3500S',ch:2,ru:2,pw:'2 × 350 W / 8 Ω, 2 × 525 W / 4 Ω',p:1,q:'c'},
 {id:'cr-xti1002',b:'Crown',m:'XTi 1002',ch:2,ru:2,pw:'2 × 350 W / 8 Ω, 2 × 500 W / 4 Ω',p:1,q:'c'},
 {id:'dnb-d90',b:'d&b audiotechnik',m:'D90',ch:4,ru:2,pw:'4 Kanäle, hohe Leistung',q:'c'},
 {id:'dnb-d80',b:'d&b audiotechnik',m:'D80',ch:4,ru:2,pw:'4 × 4000 W',q:'c'},
 {id:'dnb-d40',b:'d&b audiotechnik',m:'D40',ch:4,ru:2,pw:'4 × 2000 W',q:'c'},
 {id:'dnb-d20',b:'d&b audiotechnik',m:'D20',ch:4,ru:2,pw:'4 × 800 W',q:'c'},
 {id:'dnb-d6',b:'d&b audiotechnik',m:'D6',ch:2,ru:2,pw:'2 × 600 W',q:'c'},
 {id:'dnb-d25',b:'d&b audiotechnik',m:'D25',ch:4,ru:2,pw:'4 Kanäle',q:'c'},
 {id:'dnb-5d',b:'d&b audiotechnik',m:'5D (Installation)',ch:4,ru:1,pw:'4 Kanäle, klein',q:'c'},
 {id:'dnb-10d',b:'d&b audiotechnik',m:'10D (Installation)',ch:4,ru:2,pw:'4 Kanäle',q:'c'},
 {id:'dnb-25d',b:'d&b audiotechnik',m:'25D (Installation)',ch:4,ru:2,pw:'4 Kanäle',q:'c'},
 {id:'dnb-30d',b:'d&b audiotechnik',m:'30D (Installation)',ch:4,ru:2,pw:'4 Kanäle',q:'c'},
 {id:'dnb-40d',b:'d&b audiotechnik',m:'40D (Installation)',ch:4,ru:2,pw:'4 Kanäle, hohe Leistung',q:'c'},
 {id:'la-la2xi',b:'L-Acoustics',m:'LA2Xi',ch:4,ru:1,pw:'4 Kanäle (SE/BTL/PBTL)',q:'c'},
 {id:'la-la4x',b:'L-Acoustics',m:'LA4X',ch:4,ru:2,pw:'4 × 1000 W / 8 Ω',q:'h'},
 {id:'la-la716',b:'L-Acoustics',m:'LA7.16',ch:16,ru:2,pw:'16 Kanäle',q:'c'},
 {id:'la-la8',b:'L-Acoustics',m:'LA8',ch:4,ru:2,pw:'4 × 1800 W',q:'c'},
 {id:'la-la12x',b:'L-Acoustics',m:'LA12X',ch:4,ru:2,pw:'4 × 2600 W / 4 Ω',q:'h'}
];
const amp=id=>AMPS.find(a=>a.id===id)||AMPS[0];
const desk=id=>DESKS.find(d=>d.id===id)||DESKS[0];
const sbx=id=>SBOX.find(b=>b.id===id)||SBOX[0];
// Zuordnung Lautsprecher → freigegebene Endstufen. bpc = Boxen je Kanal, chb = Kanäle je Box, la = L-Acoustics [je Ausgang, je Controller]
const DB_E=['dnb-d40','dnb-d80','dnb-d90','dnb-40d','dnb-d25','dnb-5d','dnb-25d','dnb-10d','dnb-d12','dnb-d20','dnb-d6'];
const DB_M=['dnb-d6','dnb-d12','dnb-d20','dnb-d40','dnb-d80','dnb-10d','dnb-30d'];
const AMPR={
 'dnb-gsl8':{a:['dnb-d80','dnb-d90'],chb:2,q:'h'},'dnb-gsl12':{a:['dnb-d80','dnb-d90'],chb:2,q:'h'},'dnb-slsub':{a:['dnb-d80'],chb:2,q:'h'},'dnb-slgsub':{a:['dnb-d80'],chb:2,q:'h'},
 'dnb-ksl8':{a:['dnb-d80','dnb-d90','dnb-d40','dnb-40d'],chb:2,q:'c'},'dnb-ksl12':{a:['dnb-d80','dnb-d90','dnb-d40','dnb-40d'],chb:2,q:'c'},'dnb-kslsub':{a:['dnb-d80','dnb-d90'],chb:2,q:'h'},'dnb-kslgsub':{a:['dnb-d80','dnb-d90'],chb:2,q:'h'},
 'dnb-ccl8':{a:['dnb-d40','dnb-d80','dnb-d90','dnb-40d','dnb-d25','dnb-d20','dnb-25d','dnb-30d'],bpc:2,q:'h'},'dnb-ccl12':{a:['dnb-d40','dnb-d80','dnb-d90','dnb-40d','dnb-d25','dnb-d20','dnb-25d','dnb-30d'],bpc:2,q:'h'},'dnb-cclsub':{a:['dnb-d40','dnb-d80','dnb-d90','dnb-40d'],bpc:2,q:'h'},
 'dnb-e4':{a:['dnb-d80','dnb-d20','dnb-d12','dnb-d6','dnb-10d','dnb-30d','dnb-5d','dnb-d40'],bpc:4,q:'h'},'dnb-e5':{a:['dnb-d80','dnb-d20','dnb-d12','dnb-d6','dnb-10d','dnb-30d','dnb-5d','dnb-d40'],bpc:4,q:'c'},'dnb-e6':{a:DB_E,bpc:3,q:'c'},
 'dnb-e8':{a:DB_E,bpc:2,q:'c'},'dnb-e12':{a:['dnb-10d','dnb-d25','dnb-25d','dnb-d40','dnb-d80','dnb-d90','dnb-40d','dnb-d12','dnb-d20'],bpc:2,q:'c'},'dnb-e12d':{a:['dnb-10d','dnb-d25','dnb-25d','dnb-d40','dnb-d80','dnb-d90','dnb-40d','dnb-d12','dnb-d20'],bpc:2,q:'c'},
 'dnb-44s':{a:['dnb-5d','dnb-10d','dnb-d6','dnb-d12','dnb-d20','dnb-d40','dnb-d80'],bpc:4,q:'c'},'dnb-v8':{a:['dnb-d80','dnb-d40','dnb-d20','dnb-d12'],bpc:3,q:'c'},'dnb-y8':{a:['dnb-d80','dnb-d40','dnb-d20','dnb-d12','dnb-d6'],bpc:3,q:'c'},
 'dnb-t10':{a:['dnb-d80','dnb-d40','dnb-d20','dnb-d12','dnb-d6'],bpc:4,q:'c'},'dnb-y10p':{a:['dnb-d80','dnb-d40','dnb-d20','dnb-d12','dnb-d6'],bpc:2,q:'c'},'dnb-b22':{a:['dnb-d80','dnb-d40','dnb-d20','dnb-d12'],bpc:1,q:'c'},'dnb-ysub':{a:['dnb-d80','dnb-d40','dnb-d20','dnb-d12','dnb-d6'],bpc:2,q:'c'},
 'dnb-m2':{a:['dnb-d12','dnb-d20','dnb-d40','dnb-d80'],chb:2,q:'c'},'dnb-m4':{a:DB_M,bpc:2,q:'c'},'dnb-m6':{a:DB_M,bpc:2,q:'c'},'dnb-max2':{a:DB_M,bpc:2,q:'c'},
 'la-kara2':{la:{'la-la4x':[2,4],'la-la8':[3,6],'la-la12x':[3,6]},d:'la-la12x',q:'h'},'la-ks21':{la:{'la-la4x':[1,4],'la-la8':[2,6],'la-la12x':[2,8]},d:'la-la12x',q:'h'},
 'la-ks28':{la:{'la-la12x':[1,4]},d:'la-la12x',q:'h'},'la-5xt':{la:{'la-la2xi':[4,16],'la-la4x':[4,16],'la-la716':[3,48],'la-la12x':[6,24]},d:'la-la4x',q:'h'},
 'la-x8':{la:{'la-la4x':[2,8],'la-la8':[3,8],'la-la12x':[3,12]},d:'la-la12x',q:'h'},'la-x12':{la:{'la-la4x':[1,4],'la-la8':[2,8],'la-la12x':[3,12]},d:'la-la12x',q:'c'},
 'la-k2':{la:{'la-la8':[1,2],'la-la12x':[1,3]},d:'la-la12x',q:'c'},'la-kiva2':{la:{'la-la4x':[4,16],'la-la8':[4,16],'la-la12x':[6,24]},d:'la-la4x',q:'c'},
 'la-syva':{la:{'la-la2xi':[1,4],'la-la4x':[1,4],'la-la12x':[2,8]},d:'la-la4x',q:'c'},'la-sb18':{la:{'la-la4x':[1,4],'la-la8':[2,8],'la-la12x':[3,12]},d:'la-la12x',q:'c'}
};
const ACTIVE=['ya-dzr315','ya-dzr12','ya-dxr12','ya-dxl1k','ya-dxs15','ya-dxs18','sb-gl16','sb-gl24'];
function ampRule(m){if(ACTIVE.includes(m.id))return {act:1};const r=AMPR[m.id];if(r){if(r.la)return {...r,a:Object.keys(r.la)};return {...r,d:r.a.includes('dnb-d12')?'dnb-d12':r.a.includes('dnb-d80')&&(m.id.includes('sl')||m.id.includes('ksl')||m.id.includes('gsl'))?'dnb-d80':r.a[0]}}
 // passive Fremdlautsprecher (Seeburg): Standard-Endstufen, 2 × 8 Ω je Kanal, Subs 1 je Kanal
 return {a:['ya-p3500s','cr-xti1002'],bpc:m.t==='sub'?1:2,d:m.t==='sub'?'cr-xti1002':'ya-p3500s',q:'c',gen:1}}
function ampCalc(m,n,aid){const r=ampRule(m);if(r.act)return {act:1};const A=amp(aid),ok=r.a.includes(aid);let amps,chU,per='';
 if(r.la){const t=r.la[aid];if(t){chU=Math.ceil(n/t[0]);amps=Math.max(Math.ceil(n/t[1]),Math.ceil(chU/A.ch));per=t[0]+' je Ausgang, max. '+t[1]+' je Controller'}else{chU=n;amps=Math.ceil(n/A.ch);per='nicht freigegeben'}}
 else if(r.chb&&ok){chU=n*r.chb;amps=Math.ceil(chU/A.ch);per=r.chb+' Kanäle je Box'}
 else{const b=ok?r.bpc||1:1;chU=Math.ceil(n/b);amps=Math.ceil(chU/A.ch);per=ok?b+' Box'+(b>1?'en':'')+' je Kanal':'1 Box je Kanal (nicht freigegeben)'}
 return {amps,chU,chT:amps*A.ch,per,ok,ru:amps*A.ru,A,r}}

function sysIO(){const Sy=S.sys,M=S.mic,P=patch();
 const stIn=M.ch.filter(c=>P.res[c.id]&&P.res[c.id].sb!=='FOH').length,fohIn=M.ch.length-stIn;
 const needIn=Math.ceil((M.ch.length+(+Sy.extra||0))*(1+(+Sy.res||0)/100));
 const mains=S.spk.filter(s=>s.role==='main').length,subs=S.spk.some(s=>s.role==='sub')?1:0,dl=new Set(S.spk.filter(s=>s.role==='dl').map(s=>(s.lbl||'').split('.')[0])).size,ff=S.spk.some(s=>s.role==='ff')?1:0,fill=S.spk.some(s=>s.role==='fill')?1:0,mon=S.spk.filter(s=>s.role==='mon').length+(+Sy.wedge||0);
 const OL=(M.outs||[]),useL=OL.length&&Sy.useOuts!==false;if(useL){const cnt=k=>OL.filter(o=>o.t===k).length;const outs=Object.keys(OUTT).map(k=>[OUTT[k][0],cnt(k),OUTT[k][1],['stream','rec','dol'].includes(k)?'foh':'stage']);
  const mixNeed=cnt('wedge')+cnt('iem')+cnt('side')+cnt('other')+(+Sy.fx||0),matNeed=cnt('sub')+cnt('delay')+cnt('ff')+cnt('fill')+cnt('stream')+cnt('rec')+cnt('dol')+Math.max(0,cnt('main')-3);
  const outT=OL.length,outStage=outs.filter(o=>o[3]==='stage').reduce((s2,o)=>s2+o[1],0);return {P,stIn,fohIn,needIn,outs,mixNeed,matNeed,outT,outStage,nCh:M.ch.length,mon:cnt('wedge'),fromList:1}}
 const outs=[['Main',mains,'Stereo-/Mono-Bus','stage'],['Sub',subs,'Matrix / Aux','stage'],['Delay-Lines',dl,'Matrix','stage'],['Frontfill',ff,'Matrix','stage'],['Fills',fill,'Matrix','stage'],['Monitor-Wedges',mon,'Mix','stage'],['In-Ear (stereo)',(+Sy.iem||0)*2,'Mix','stage'],['Stream',Sy.stream?2:0,'Matrix','foh'],['Aufnahme',Sy.rec?2:0,'Matrix','foh'],['Dolmetscher',Sy.dol?1:0,'Matrix','foh']];
 const mixNeed=mon+(+Sy.iem||0)*2+(+Sy.fx||0),matNeed=subs+dl+ff+fill+(Sy.stream?2:0)+(Sy.rec?2:0)+(Sy.dol?1:0);
 const outT=outs.reduce((s,o)=>s+o[1],0),outStage=outs.filter(o=>o[3]==='stage').reduce((s,o)=>s+o[1],0);
 return {P,stIn,fohIn,needIn,outs,mixNeed,matNeed,outT,outStage,nCh:M.ch.length,mon}}
function deskFit(d,io){const fIn=d.in>=io.needIn,fMix=d.mix>=io.mixNeed,fBus=d.mix+d.mat>=io.mixNeed+io.matNeed;return {fIn,fMix,fBus,ok:fIn&&fMix&&fBus}}
function deskRank(io){const Sy=S.sys;return DESKS.filter(d=>d.p||(d.b==='DiGiCo'&&Sy.dig)||(d.b==='Allen & Heath'&&Sy.ah)).map(d=>{const f=deskFit(d,io);return {d,f,sc:(f.ok?0:1e4)+(d.in-io.needIn)+(d.mix-io.mixNeed)*0.3+(d.p?0:15)+(/abgekündigt/.test(d.nt||'')?4:0)}}).sort((a,b)=>a.sc-b.sc)}
function sysDesk(io){const r=deskRank(io);return S.sys.desk==='auto'?(r[0]?r[0].d:DESKS[0]):desk(S.sys.desk)}
function sbPlan(d,io){const M=S.mic,P=io.P,fam=d.fam,opts=SBOX.filter(b=>b.f.includes(fam));
 const rows=M.sb.map(s=>{const used=P.use[s.id]||0,needI=Math.max(used,1);const auto=opts.filter(b=>b.in>=Math.min(s.ins,Math.max(used,8))).sort((a,b)=>a.in-b.in)[0]||opts.sort((a,b)=>b.in-a.in)[0];const pick=S.sys.sbm[s.id]&&opts.some(b=>b.id===S.sys.sbm[s.id])?sbx(S.sys.sbm[s.id]):auto;return {s,used,pick,auto,opts}});
 const inS=rows.reduce((q,r)=>q+(r.pick?r.pick.in:0),0),outS=rows.reduce((q,r)=>q+(r.pick?r.pick.out:0),0);
 let extra=null;if(io.outStage>outS+0&&opts.length){const miss=io.outStage-outS;extra={miss,box:opts.filter(b=>b.out>=miss).sort((a,b)=>a.in-b.in)[0]||opts.sort((a,b)=>b.out-a.out)[0]}}
 return {rows,inS,outS,extra,opts}}
function ampGroups(){const G={};S.spk.forEach(s=>{const m=spk(s.type);(G[m.id]=G[m.id]||{m,n:0,roles:new Set()}).n+=s.n||1;G[m.id].roles.add(ROLE[s.role]||s.role)});
 return Object.values(G).map(g=>{const r=ampRule(g.m);const aid=r.act?null:(S.sys.amp[g.m.id]&&AMPS.some(a=>a.id===S.sys.amp[g.m.id])?S.sys.amp[g.m.id]:r.d);return {...g,r,aid,c:r.act?{act:1}:ampCalc(g.m,g.n,aid)}})}

/* ---- Panel ---- */
function renderSysPanel(){const Sy=S.sys,io=sysIO(),d=sysDesk(io);
 $('#tabs').innerHTML=[['io','Ein- & Ausgänge'],['desk','Pult & Stagebox'],['amp','Endstufen']].map(([v,l])=>`<button data-tab="${v}" class="${Sy.tab===v?'on':''}">${l}</button>`).join('');
 let h='';
 if(Sy.tab==='io'){h=`<div class="sec"><h3>Eingänge</h3><div class="out"><dl><dt>Kanäle aus der Signalliste</dt><dd>${io.nCh}</dd><dt>davon über Stagebox / an FOH</dt><dd>${io.stIn} / ${io.fohIn}</dd></dl></div>
   ${num('sys.extra','Zusätzliche Inputs','Stk',1,0,64)}${num('sys.res','Reserve','%',5,0,100)}<p class="hint">Zusätzlich z. B. Talkback, Ambience, Reserve-Funk. Benötigt inkl. Reserve: <b>${io.needIn}</b> Eingangskanäle.</p></div>
  <div class="sec"><h3>Ausgänge</h3>${(S.mic.outs||[]).length?`<label class="chk"><input type="checkbox" data-k="sys.useOuts" data-re ${Sy.useOuts!==false?'checked':''}> Outputliste aus „Signale“ verwenden (${S.mic.outs.length} Outputs)</label>`:''}<p class="hint" style="margin-top:0">${io.fromList?'Ausgänge kommen aus der Outputliste (Signale → Output). FX-Sends zählen zusätzlich.':'Lautsprecher-Wege und Monitore kommen aus „Raum & Beschallung“.'}</p>
   ${io.fromList?num('sys.fx','FX-Sends','Stk',1,0,16):`${num('sys.wedge','Weitere Wedge-Mixe','Stk',1,0,32)}${num('sys.iem','In-Ear-Mixe (stereo)','Stk',1,0,32)}${num('sys.fx','FX-Sends','Stk',1,0,16)}
   <label class="chk"><input type="checkbox" data-k="sys.stream" ${Sy.stream?'checked':''}> Stream-Mix (2)</label><label class="chk"><input type="checkbox" data-k="sys.rec" ${Sy.rec?'checked':''}> Aufnahme (2)</label><label class="chk"><input type="checkbox" data-k="sys.dol" ${Sy.dol?'checked':''}> Dolmetscher-Feed (1)</label>
   `}
   <div class="out" id="oIO"></div></div>`;}
 else if(Sy.tab==='desk'){const rk=deskRank(io).slice(0,3);const sp=sbPlan(d,io);
  h=`<div class="sec"><h3>Hersteller</h3><p class="hint" style="margin-top:0">Primär Yamaha (DM3, DM7, DM7 Compact, CL1/3/5, Rivage) und Midas (M32R + DL16).</p>
   <label class="chk"><input type="checkbox" data-k="sys.dig" data-re ${Sy.dig?'checked':''}> DiGiCo einbeziehen</label><label class="chk"><input type="checkbox" data-k="sys.ah" data-re ${Sy.ah?'checked':''}> Allen &amp; Heath einbeziehen</label></div>
  <div class="sec"><h3>Empfehlung <small>${io.needIn} In · ${io.mixNeed} Mix · ${io.matNeed} Matrix</small></h3><div class="libl">${rk.map((r,i)=>`<button data-sdesk="${r.d.id}" class="${d.id===r.d.id?'on':''}"><b>${i+1}. ${esc(r.d.b+' '+r.d.m)}</b><span>${r.d.in} In · ${r.d.mix} Mix · ${r.d.mat} Matrix · ${r.f.ok?'passt':'reicht nicht'}${r.d.nt?' · '+esc(r.d.nt):''}</span></button>`).join('')}</div></div>
  <div class="sec"><h3>Pult</h3><label class="f"><span>Auswahl</span><select data-k="sys.desk" data-re><option value="auto" ${Sy.desk==='auto'?'selected':''}>automatisch (Empfehlung)</option>${['Yamaha','Midas','DiGiCo','Allen & Heath'].map(b=>`<optgroup label="${esc(b)}">${DESKS.filter(x=>x.b===b).map(x=>`<option value="${x.id}" ${Sy.desk===x.id?'selected':''}>${esc(x.m)}</option>`).join('')}</optgroup>`).join('')}</select><em></em></label>
   <div class="out"><dl><dt>${esc(d.b+' '+d.m)}</dt><dd>${d.q==='h'?chip(1,'Herstellerdaten'):chip(0,'ca.-Werte',1)}</dd><dt>Eingangskanäle</dt><dd>${d.in} (${io.needIn} benötigt) ${d.in>=io.needIn?chip(1,'ok'):chip(0,'zu wenig')}</dd><dt>Mix / Matrix</dt><dd>${d.mix} / ${d.mat} (${io.mixNeed} / ${io.matNeed})</dd><dt>Lokal In / Out</dt><dd>${d.li} / ${d.lo}</dd><dt>Netzwerk</dt><dd>${esc(d.net)}</dd></dl></div></div>
  <div class="sec"><h3>Stageboxen <small>aus der Signalliste</small></h3>${sp.rows.map(r=>`<label class="f"><span>${esc(r.s.n)} (${r.used} belegt)</span><select data-ssb="${r.s.id}">${r.opts.map(b=>`<option value="${b.id}" ${r.pick&&r.pick.id===b.id?'selected':''}>${esc(b.m)} · ${b.in}/${b.out}${r.auto&&r.auto.id===b.id?' (Empf.)':''}</option>`).join('')}</select><em></em></label>`).join('')||'<p class="hint">Keine Stageboxen in den Signalen angelegt.</p>'}
   ${sp.extra?`<p class="hint lock">Auf der Bühne fehlen ${sp.extra.miss} Ausgänge (Lautsprecher-Wege, Monitore, IEM). Vorschlag: zusätzlich ${esc(sp.extra.box.m)} (${sp.extra.box.in}/${sp.extra.box.out}) oder Ausgänge lokal am Pult nutzen.</p>`:''}</div>`;}
 else{const G=ampGroups();
  h=`<div class="sec"><h3>Endstufen je Lautsprecher</h3><p class="hint" style="margin-top:0">Primär d&amp;b D12, Yamaha P3500S und Crown XTi 1002. Lautsprecher von d&amp;b und L-Acoustics benötigen die Endstufen des Herstellers (Presets, Schutzschaltung).</p>
   ${G.map(g=>g.r.act?`<div class="out" style="margin-bottom:8px"><dl><dt>${esc(sName(g.m))} × ${g.n}</dt><dd>${chip(1,'aktiv')}</dd></dl><p class="hint" style="margin:4px 0 0">Eingebaute Endstufe – nur Strom und Signal.</p></div>`:`<div class="out" style="margin-bottom:8px"><dl><dt><b>${esc(sName(g.m))} × ${g.n}</b></dt><dd>${esc([...g.roles].join(', '))}</dd></dl>
    <label class="f"><span>Endstufe</span><select data-samp="${g.m.id}">${[['Freigegeben / empfohlen',g.r.a],['Alle weiteren',AMPS.map(a=>a.id).filter(a=>!g.r.a.includes(a))]].map(([l,L])=>`<optgroup label="${l}">${L.map(id=>`<option value="${id}" ${g.aid===id?'selected':''}>${esc(amp(id).b+' '+amp(id).m)}${id===g.r.d?' (Empf.)':''}</option>`).join('')}</optgroup>`).join('')}</select><em></em></label>
    <dl><dt>Benötigt</dt><dd>${g.c.amps} × ${esc(g.c.A.m)} · ${g.c.chU}/${g.c.chT} Kanäle</dd><dt>Belegung</dt><dd>${esc(g.c.per)}</dd></dl>${g.c.ok?'':'<p class="hint lock">Diese Kombination ist für den Lautsprecher nicht freigegeben – Hersteller-Setup prüfen.</p>'}${g.c.A.nt?`<p class="hint" style="margin:4px 0 0">${esc(g.c.A.nt)}</p>`:''}</div>`).join('')||'<p class="hint">Noch keine Lautsprecher in „Raum & Beschallung“.</p>'}</div>`;}
 $('#panel').innerHTML=h;renderTool();refresh();
}

/* ---- Ansicht: Signalfluss ---- */
function refreshSys(){const io=sysIO(),d=sysDesk(io),sp=sbPlan(d,io),G=ampGroups(),M=S.mic;
 const vs=$('#vsys');vs.hidden=false;$('#hud').hidden=true;$('#legend').hidden=true;
 const o=$('#oIO');if(o)o.innerHTML=`<dl>${io.outs.filter(x=>x[1]).map(x=>`<dt>${x[0]} <small>(${x[2]})</small></dt><dd>${x[1]}</dd>`).join('')}<dt><b>Ausgänge gesamt</b></dt><dd>${io.outT}</dd><dt>Mix-Busse benötigt</dt><dd>${io.mixNeed}</dd><dt>Matrix benötigt</dt><dd>${io.matNeed}</dd></dl>`;
 const bar=(v,max,lab)=>`<div class="ub"><div class="ubar2"><i style="width:${Math.min(100,v/Math.max(1,max)*100)}%;background:${v>max?'#e5484d':'var(--grad)'}"></i></div><span>${lab} ${v}/${max}</span></div>`;
 const grpC={};M.ch.forEach(c=>grpC[c.g]=(grpC[c.g]||0)+1);
 const fit=deskFit(d,io);const amps={};G.forEach(g=>{if(g.c&&!g.c.act){amps[g.c.A.id]=(amps[g.c.A.id]||0)+g.c.amps}});
 vs.innerHTML=`<div class="fhead"><b>${esc(d.b+' '+d.m)}</b><span>${io.needIn} Eingänge · ${io.outT} Ausgänge · ${Object.values(amps).reduce((a,b)=>a+b,0)} Endstufen ${fit.ok?'':'· <b style="color:#ff8a8f">Pult reicht nicht</b>'}</span></div>
 <div class="flow">
  <div class="fcol"><h4>Quellen</h4>${Object.entries(grpC).map(([g,n])=>`<div class="fb" style="border-left-color:${GRP[g][1]}"><b>${n}</b> ${GRP[g][0]}</div>`).join('')||'<div class="fb">keine Kanäle</div>'}${+S.sys.extra?`<div class="fb"><b>${S.sys.extra}</b> zusätzlich</div>`:''}</div>
  <div class="fcol"><h4>Stageboxen</h4>${sp.rows.map(r=>`<div class="fb"><b>${esc(r.pick?r.pick.m:'–')}</b><small>${esc(r.s.n)}</small>${r.pick?bar(r.used,r.pick.in,'In'):''}</div>`).join('')}${sp.extra?`<div class="fb warn"><b>+ ${esc(sp.extra.box.m)}</b><small>für ${sp.extra.miss} Bühnen-Ausgänge</small></div>`:''}${io.fohIn?`<div class="fb"><b>${io.fohIn}</b> Inputs an FOH<small>Funk-Rack / Zuspieler</small></div>`:''}</div>
  <div class="fcol main"><h4>Pult</h4><div class="fb big"><b>${esc(d.m)}</b><small>${esc(d.b)} · ${esc(d.net)}</small>${bar(io.needIn,d.in,'Inputs')}${bar(io.mixNeed,d.mix,'Mix')}${bar(io.matNeed,d.mat,'Matrix')}</div></div>
  <div class="fcol"><h4>Ausgänge</h4>${io.outs.filter(x=>x[1]).map(x=>`<div class="fb"><b>${x[1]}</b> ${x[0]}<small>${x[2]}</small></div>`).join('')}</div>
  <div class="fcol"><h4>Endstufen</h4>${Object.entries(amps).map(([id,n])=>`<div class="fb"><b>${n} ×</b> ${esc(amp(id).m)}<small>${esc(amp(id).b)} · ${amp(id).ch} Kanäle</small></div>`).join('')}${G.filter(g=>g.c.act).map(g=>`<div class="fb"><b>aktiv</b> ${esc(g.m.m)}</div>`).join('')}</div>
  <div class="fcol"><h4>Lautsprecher</h4>${G.map(g=>`<div class="fb"><b>${g.n} ×</b> ${esc(g.m.m)}<small>${esc([...g.roles].join(', '))}</small></div>`).join('')}</div>
 </div>`;
 const rk=deskRank(io);
 $('#res').innerHTML=`<div class="sum"><b>Pult-Vergleich</b><span>${io.needIn} In · ${io.mixNeed} Mix · ${io.matNeed} Matrix benötigt</span><span class="sp"></span><span>Gewählt: <b>${esc(d.b+' '+d.m)}</b></span></div>
 <table><thead><tr><th>Pult</th><th class="n">Inputs</th><th class="n">Mix</th><th class="n">Matrix</th><th class="n">Lokal In/Out</th><th>Netzwerk</th><th>Stageboxen</th><th>Bewertung</th></tr></thead><tbody>${rk.map(r=>`<tr class="click ${r.d.id===d.id?'cur':''}" data-sdesk="${r.d.id}"><td>${esc(r.d.b+' '+r.d.m)}${r.d.q==='c'?' <span class="chip warn">ca.</span>':''}</td><td class="n">${r.d.in}</td><td class="n">${r.d.mix}</td><td class="n">${r.d.mat}</td><td class="n">${r.d.li}/${r.d.lo}</td><td>${esc(r.d.net)}</td><td>${esc(SBOX.filter(b=>b.f.includes(r.d.fam)).map(b=>b.m.split(' ')[0]).join(', '))}</td><td>${r.f.ok?chip(1,'passt'):chip(0,[!r.f.fIn&&'Inputs',!r.f.fMix&&'Mix',!r.f.fBus&&'Busse'].filter(Boolean).join(', ')+' zu wenig')}</td></tr>`).join('')}</tbody></table>
 <table><thead><tr><th>Endstufen</th><th class="n">Boxen</th><th>Endstufe</th><th class="n">Anzahl</th><th class="n">Kanäle</th><th>Belegung</th><th class="n">HE</th></tr></thead><tbody>${G.map(g=>g.c.act?`<tr><td>${esc(sName(g.m))}</td><td class="n">${g.n}</td><td colspan="5">aktiv – eingebaute Endstufe</td></tr>`:`<tr><td>${esc(sName(g.m))}</td><td class="n">${g.n}</td><td>${esc(g.c.A.b+' '+g.c.A.m)}${g.c.ok?'':' <span class="chip bad">nicht freigegeben</span>'}</td><td class="n">${g.c.amps}</td><td class="n">${g.c.chU}/${g.c.chT}</td><td>${esc(g.c.per)}${g.r.q==='c'?' <span class="chip warn">ca.</span>':''}</td><td class="n">${g.c.ru}</td></tr>`).join('')}
 <tr class="cur"><td colspan="3">Summe</td><td class="n">${Object.values(amps).reduce((a,b)=>a+b,0)}</td><td></td><td></td><td class="n">${G.reduce((q,g)=>q+(g.c.ru||0),0)} HE</td></tr></tbody></table>`;
 save();
}
function pdfSys(){const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4'});const W=210;let y;const io=sysIO(),d=sysDesk(io),sp=sbPlan(d,io),G=ampGroups();
 [[220,50,90],[142,48,106],[45,45,125]].forEach((c,i)=>{doc.setFillColor(...c);doc.rect(i*W/3,0,W/3+0.5,3,'F')});
 doc.setFont('helvetica','bold');doc.setFontSize(18);doc.setTextColor(16,20,24);doc.text('Make some Noise! – System',14,16);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(91,101,112);doc.text(pdfT('btl - Gewerk Ton - Pult, Stageboxen, Endstufen - '+new Date().toLocaleString('de-DE')),14,22);
 try{doc.addImage($('#hdrLogo').src,'PNG',W-14-24.3,6,24.3,16)}catch(e){}y=32;
 const kv=(k,v)=>{if(y>285){doc.addPage();y=16}doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(91,101,112);doc.text(pdfT(k),14,y);doc.setTextColor(16,20,24);doc.setFont('helvetica','bold');doc.text(pdfT(String(v)),85,y);y+=6};
 const h2=t=>{y+=3;doc.setFont('helvetica','bold');doc.setFontSize(13);doc.setTextColor(16,20,24);doc.text(pdfT(t),14,y);y+=7};
 h2('Ein- und Ausgänge');kv('Eingänge benötigt (inkl. Reserve)',io.needIn+' (Signalliste '+io.nCh+', Stage '+io.stIn+', FOH '+io.fohIn+')');io.outs.filter(x=>x[1]).forEach(x=>kv(x[0],x[1]+' ('+x[2]+')'));kv('Ausgänge gesamt / Mix / Matrix',io.outT+' / '+io.mixNeed+' / '+io.matNeed);
 h2('Pult');kv('Gewählt',d.b+' '+d.m);kv('Inputs / Mix / Matrix',d.in+' / '+d.mix+' / '+d.mat);kv('Lokal In / Out, Netzwerk',d.li+' / '+d.lo+', '+d.net);
 h2('Stageboxen');sp.rows.forEach(r=>kv(r.s.n+' ('+r.used+' belegt)',r.pick?r.pick.b+' '+r.pick.m+' ('+r.pick.in+'/'+r.pick.out+')':'-'));if(sp.extra)kv('Zusätzlich für Ausgänge',sp.extra.box.m);
 h2('Endstufen');G.forEach(g=>kv(sName(g.m)+' x '+g.n,g.c.act?'aktiv':g.c.amps+' x '+g.c.A.b+' '+g.c.A.m+' ('+g.c.chU+'/'+g.c.chT+' Kanäle, '+g.c.ru+' HE)'+(g.c.ok?'':' - nicht freigegeben')));
 doc.setFontSize(8);doc.setTextColor(91,101,112);doc.text(pdfT('Planungswerte - Endstufen-Belegung und Pultdaten teils ca.-Werte; Freigaben im Herstellerhandbuch prüfen.'),14,292);
 download('System_Pult_Endstufen.pdf',doc.output('blob'));toast('PDF erstellt')}

document.addEventListener('click',e=>{if(S.mode!=='sys')return;const sd=e.target.closest('[data-sdesk]');if(sd){S.sys.desk=sd.dataset.sdesk;renderSysPanel();return}});
document.addEventListener('input',e=>{if(S.mode!=='sys')return;const el=e.target;
 if(el.dataset.ssb){S.sys.sbm[el.dataset.ssb]=el.value;renderSysPanel();return}
 if(el.dataset.samp){S.sys.amp[el.dataset.samp]=el.value;renderSysPanel();return}},true);

/* ================= GESAMT-EXPORT (alle Bereiche) ================= */
function capImg(setup){const st={mode:S.mode,view:S.view,mv:S.mic.view};let r=null;try{setup();const c=$('#cv');if(c.width>10)r={url:c.toDataURL('image/jpeg',0.9),ar:c.height/c.width}}catch(e){console.error(e)}S.mode=st.mode;S.view=st.view;S.mic.view=st.mv;return r}
function projData(){
 const C=compute(1),T=target(),a=art(),t=C.tot;
 const io=sysIO(),d=sysDesk(io),sp=sbPlan(d,io),G=ampGroups(),P=io.P,Mt=material(P);
 const W=S.spk.map(s=>({s,...wOf(s)}));const wTot=W.reduce((q,w)=>q+w.sum,0),wFl=W.filter(w=>w.flown).reduce((q,w)=>q+w.sum,0);
 const amps={};G.forEach(g=>{if(g.c&&!g.c.act)amps[g.c.A.id]=(amps[g.c.A.id]||0)+g.c.amps});
 return {C,T,a,t,io,d,sp,G,P,Mt,W,wTot,wFl,amps};
}
function spkRows(){return S.spk.map(s=>{const m=spk(s.type),w=wOf(s);return [s.lbl||'',ROLE[s.role]||s.role,sName(m),TYN[m.t],s.n||1,fmt(s.x,1),fmt(s.y,1),fmt(s.z,1),Math.round(s.rot),m.t==='pt'||m.t==='mon'?Math.round(s.tilt||0):m.t==='la'?(s.splM==='man'?'manuell':'auto'):'',m.t==='sub'||m.t==='mon'?'':fmt(s.g,1),fmt(delayOf(s),1),fmt(w.sum,1)]})}
const SPKHEAD=['Position','Rolle','Lautsprecher','Typ','Anz.','x (m)','y (m)','Höhe (m)','Drehung (°)','Neigung / Splay','Pegel (dB)','Delay (ms)','Gewicht inkl. Rigging (kg)'];
function areaRows(C){return C.areas.map(q=>[q.a.n,fmt(q.a.w,1)+' × '+fmt(q.a.d,1),fmt(q.a.w*q.a.d,0),q.a.st?'stehend 1,7 m':'sitzend 1,2 m',fmt(q.med,1),fmt(q.p5,1)+' / '+fmt(q.p95,1),fmt(q.in3,0)+' %',fmt(q.low,0)+' %'])}
const AREAHEAD=['Fläche','Maße (m)','m²','Ohrhöhe','Median (dB)','min / max 90 % (dB)','±3 dB','unterversorgt'];
function weightRows(W){return W.map(w=>[w.s.lbl||'',sName(w.m),w.n+' × '+fmt(w.m.kg,1),fmt(w.box,1),w.rig?w.rig.n+(w.rig.q==='c'?' (ca.)':''):'Boden / Stativ',w.rig?fmt(w.rk,1):'',w.flown?fmt(w.cab,1):'',fmt(w.sum,1)])}
const WHEAD=['Position','Lautsprecher','Boxen','Boxen (kg)','Flugrahmen / Halterung','Rahmen (kg)','Kabel (kg)','Summe (kg)'];
function patchRows(P){const M=S.mic,r=[];M.sb.forEach(b=>{for(let i=1;i<=b.ins;i++){const c=M.ch.find(q=>P.res[q.id]?.sb===b.id&&P.res[q.id].inp===i);r.push([b.n,i,c?M.ch.indexOf(c)+1:'',c?c.n:'frei',c?mic(c.m).m:'',c&&c.ph?'ja':''])}});M.ch.filter(c=>P.res[c.id]?.sb==='FOH').forEach(c=>r.push([P.res[c.id].where,'',M.ch.indexOf(c)+1,c.n,mic(c.m).m,c.ph?'ja':'']));return r}
function ampRows(G){return G.map(g=>g.c.act?[sName(g.m),g.n,'aktiv (eingebaute Endstufe)','','','','']:[sName(g.m),g.n,g.c.A.b+' '+g.c.A.m+(g.c.ok?'':' (nicht freigegeben)'),g.c.amps,g.c.chU+'/'+g.c.chT,g.c.per,g.c.ru])}
const AMPHEAD=['Lautsprecher','Boxen','Endstufe','Anzahl','Kanäle','Belegung','HE'];

function exportAllPdf(){
 const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4'});const PW=210,PH=297;let y=0;const D=projData();
 const head=()=>{[[220,50,90],[142,48,106],[45,45,125]].forEach((c,i)=>{doc.setFillColor(...c);doc.rect(i*PW/3,0,PW/3+0.5,3,'F')});doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(91,101,112);doc.text(pdfT('btl · Make some Noise! · '+(S.proj?.name||art().n)),14,8);doc.text(pdfT('Seite '+doc.getNumberOfPages()),PW-14,8,{align:'right'})};
 const page=()=>{doc.addPage();head();y=16};const need=h=>{if(y+h>PH-14)page()};
 const h1=t=>{page();doc.setFont('helvetica','bold');doc.setFontSize(16);doc.setTextColor(16,20,24);doc.text(pdfT(t),14,y+2);doc.setFillColor(220,50,90);doc.rect(14,y+4.5,30,0.8,'F');y+=12};
 const h2=t=>{need(14);y+=2;doc.setFont('helvetica','bold');doc.setFontSize(11.5);doc.setTextColor(16,20,24);doc.text(pdfT(t),14,y);y+=6};
 const kv=(k,v)=>{need(6);doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(91,101,112);doc.text(pdfT(k),14,y);doc.setTextColor(16,20,24);doc.setFont('helvetica','bold');const L=doc.splitTextToSize(pdfT(String(v)),110);doc.text(L,82,y);y+=5.2*Math.max(1,L.length)};
 const tbl=(hd,rows,ws)=>{const fs=7.4,lh=4.2;const xs=[14];ws.forEach((w,i)=>xs.push(xs[i]+w));const hdr=()=>{doc.setFillColor(238,240,244);doc.rect(14,y-3.3,xs[xs.length-1]-14,5,'F');doc.setFont('helvetica','bold');doc.setFontSize(fs);doc.setTextColor(16,20,24);hd.forEach((h,i)=>doc.text(doc.splitTextToSize(pdfT(h),ws[i]-1.5)[0],xs[i]+0.8,y));y+=lh+0.6;doc.setFont('helvetica','normal')};
  need(12);hdr();rows.forEach((r,ri)=>{if(y>PH-16){page();hdr()}if(ri%2){doc.setFillColor(248,249,251);doc.rect(14,y-3.2,xs[xs.length-1]-14,lh,'F')}doc.setFontSize(fs);doc.setTextColor(16,20,24);r.forEach((c,i)=>doc.text(doc.splitTextToSize(pdfT(String(c??'')),ws[i]-1.5)[0]||'',xs[i]+0.8,y));y+=lh});y+=3};
 const img=(im,maxH)=>{if(!im)return;const w=182,h=Math.min(maxH,w*im.ar),ww=h/im.ar;need(h+4);doc.addImage(im.url,'JPEG',14+(182-ww)/2,y,ww,h);y+=h+5};
 // Bilder erfassen
 const imTop=capImg(()=>{S.mode='room';S.view='top';compute(1);draw()});
 const imSec=S.spk.some(s=>s.role==='main')?capImg(()=>{S.mode='room';S.view='sec';compute(1);draw()}):null;
 const imPlot=S.mic.ch.length?capImg(()=>{S.mode='mic';S.mic.view='plot';drawMic()}):null;
 refresh();
 // Deckblatt
 head();y=22;doc.setFont('helvetica','bold');doc.setFontSize(22);doc.setTextColor(16,20,24);doc.text(pdfT(S.proj?.name||'Beschallungsplanung'),14,y);
 try{doc.addImage($('#hdrLogo').src,'PNG',PW-14-30,12,30,19.7)}catch(e){}
 y+=7;doc.setFont('helvetica','normal');doc.setFontSize(10.5);doc.setTextColor(91,101,112);doc.text(pdfT('Gewerk Ton · Beschallung, Signale & System · erstellt '+new Date().toLocaleString('de-DE')),14,y);y+=12;
 h2('Projektübersicht');
 kv('Veranstaltung',D.a.n.replace('­','')+' · Zielpegel '+fmt(D.T,0)+' dB(A)');kv('Raum (B × T × H)',fmt(S.room.W,1)+' × '+fmt(S.room.D,1)+' × '+fmt(S.room.H,1)+' m');kv('Bühne',fmt(S.stage.w,1)+' × '+fmt(S.stage.d,1)+' m, Höhe '+fmt(S.stage.h,1)+' m');
 kv('Publikumsflächen',S.areas.map(q=>q.n+' ('+fmt(q.w*q.d,0)+' m²)').join(', ')||'–');
 const mains=S.spk.filter(s=>s.role==='main');kv('Hauptbeschallung',mains.length?mains.length+' × '+(spk(mains[0].type).t==='la'?mains[0].n+' × ':'')+sName(spk(mains[0].type)):'–');
 kv('Abdeckung',fmt(D.t.in3,0)+' % im Ziel ±3 dB, '+fmt(D.t.in6,0)+' % ±6 dB, Headroom '+fmt(D.C.hr,1)+' dB');
 kv('Gewicht Lautsprecher',fmt(D.wTot,0)+' kg gesamt, davon '+fmt(D.wFl,0)+' kg geflogen');
 kv('Signale',S.mic.ch.length+' Kanäle, '+S.mic.ch.filter(c=>mic(c.m).t==='rf').length+' Funk, '+D.Mt.ph+' × 48 V, '+S.mic.sb.length+' Stagebox(en)');
 kv('Pult',D.d.b+' '+D.d.m+' ('+D.io.needIn+' Inputs, '+D.io.mixNeed+' Mix, '+D.io.matNeed+' Matrix benötigt)');
 kv('Endstufen',Object.entries(D.amps).map(([id,n])=>n+' × '+amp(id).m).join(', ')||'–');
 y+=4;doc.setFontSize(8);doc.setTextColor(91,101,112);doc.text(doc.splitTextToSize(pdfT('Inhalt: 1 Raum & Beschallung (Grundriss, Schnitt, Lautsprecher, Splay, Gewichte) · 2 Signale (Stageplot, Kanalliste, Patch, Material, Funk) · 3 System (Ein-/Ausgänge, Pult, Stageboxen, Endstufen)'),182),14,y);
 // 1 Raum & Beschallung
 h1('1  Raum & Beschallung');
 kv('Zielpegel / Headroom-Ziel',fmt(D.T,0)+' dB(A) / '+D.a.hr+' dB');kv('Temperatur / Haas-Vorlauf',S.T+' °C / '+S.haas+' ms');kv('Hauptsystem',(S.main.mode==='auto'?'Auto':'Manuell')+', '+({lr:'L/R',lcr:'L-C-R',mono:'Mono'}[S.main.cfg]));
 img(imTop,120);h2('Publikumsflächen');tbl(AREAHEAD,areaRows(D.C),[34,24,12,26,20,30,16,20]);
 if(imSec){h2('Schnitt Hauptbeschallung');img(imSec,95)}
 h2('Lautsprecher');tbl(SPKHEAD,spkRows(),[17,19,30,15,8,10,10,10,11,15,11,11,15]);
 const arr=S.spk.filter(s=>spk(s.type).t==='la');if(arr.length){h2('Array-Winkel (Splay)');tbl(['Array','Typ','Boxen','Neigung oben','Winkel Box zu Box (oben → unten)','Modus'],arr.map(s=>{const E=prep(s).els||[];return [s.lbl||'',sName(spk(s.type)),s.n,fmt(E[0]?.a,1)+'°',E.slice(1).map(e=>fmt(e.sp,0)).join(' / ')+'°',s.splM==='man'?'manuell':'auto']}),[18,32,12,20,80,20])}
 h2('Gewichte & Hängepunkte');tbl(WHEAD,weightRows(D.W),[20,36,22,16,48,14,12,14]);kv('Summe',fmt(D.wTot,1)+' kg (geflogen '+fmt(D.wFl,1)+' kg) · Kabel '+fmt(S.cab.box,1)+' kg/Box + '+fmt(S.cab.arr,0)+' kg/Array');
 {const R=dlyCalc();if(R.out.length){h2('Delay-Rechner');kv('Main / Ohrhöhe / Referenzpunkt',fmt(R.zm,1)+' m / '+fmt(R.e,1)+' m / '+fmt(R.r,1)+' m hinter der Linie');tbl(['Linie','Abstand','Höhe','Bezug','Laufzeit','Haas','Delay','Samples 48 kHz'],R.out.map(q=>['Linie '+(q.i+1),fmt(q.d,1)+' m',fmt(q.z,1)+' m',q.ref,fmt(q.del-R.h,1)+' ms',fmt(R.h,0)+' ms',fmt(q.del,1)+' ms',q.smp]),[20,22,18,24,24,18,26,30])}}
 // 2 Signale
 h1('2  Signale');
 kv('Vorlage / Kanäle',(MP[S.mic.preset]?.n||'–')+' · '+S.mic.ch.length+' Kanäle');kv('Funkempfänger',S.mic.rfFoh?'an FOH':'über Stagebox');
 img(imPlot,125);
 h2('Inputliste');tbl(['Kanal','Quelle','Gruppe','Mikrofon / DI','48 V','Stativ','Stagebox','Input','Kabel','Frequenz / Notiz'],micRows().map(r=>[r[0],r[1],r[2],r[3],r[6],r[7],r[8],r[9],r[10]?r[10]+' m':'',[r[11],r[12]].filter(Boolean).join(' · ')]),[11,28,18,40,9,14,24,10,11,17]);
 if((S.mic.outs||[]).length){h2('Outputliste');tbl(OHEAD,outRows(),[14,44,30,26,34,14,20])}
 h2('Stagebox-Patch (belegte Inputs)');tbl(['Stagebox','Input','Pultkanal','Quelle','Mikrofon / DI','48 V'],patchRows(D.P).filter(r=>r[3]!=='frei'),[34,14,18,40,60,16]);
 h2('Materialliste');tbl(['Kategorie','Artikel','Anzahl'],D.Mt.L.map(r=>[r.cat,r.n,r.c]),[40,110,32]);
 const rf=S.mic.ch.filter(c=>mic(c.m).t==='rf');if(rf.length){h2('Funk');tbl(['Kanal','Quelle','Sender / Mikrofon','Art','Frequenz','Notiz'],rf.map(c=>[S.mic.ch.indexOf(c)+1,c.n,mic(c.m).m,mic(c.m).rf,c.fq||'',c.nt||'']),[14,34,60,16,28,30])}
 // 3 System
 h1('3  System');
 h2('Ein- und Ausgänge');kv('Eingänge benötigt',D.io.needIn+' (Signalliste '+D.io.nCh+' + '+(+S.sys.extra||0)+' zusätzlich, '+S.sys.res+' % Reserve)');kv('davon Stagebox / FOH',D.io.stIn+' / '+D.io.fohIn);
 tbl(['Ausgang','Anzahl','Bus'],D.io.outs.filter(o=>o[1]).map(o=>[o[0],o[1],o[2]]),[60,30,92]);kv('Ausgänge / Mix / Matrix',D.io.outT+' / '+D.io.mixNeed+' / '+D.io.matNeed);
 h2('Pult');kv('Gewählt',D.d.b+' '+D.d.m+(S.sys.desk==='auto'?' (Empfehlung)':' (manuell)'));kv('Inputs / Mix / Matrix',D.d.in+' / '+D.d.mix+' / '+D.d.mat);kv('Lokal In / Out · Netzwerk',D.d.li+' / '+D.d.lo+' · '+D.d.net);if(D.d.nt)kv('Hinweis',D.d.nt);
 tbl(['Pult','Inputs','Mix','Matrix','Lokal I/O','Bewertung'],deskRank(D.io).slice(0,6).map(r=>[r.d.b+' '+r.d.m,r.d.in,r.d.mix,r.d.mat,r.d.li+'/'+r.d.lo,r.f.ok?'passt':'reicht nicht']),[62,18,16,18,22,46]);
 h2('Stageboxen');tbl(['Stagebox (Signalliste)','belegt','Modell','In / Out'],D.sp.rows.map(r=>[r.s.n,r.used+' / '+r.s.ins,r.pick?r.pick.b+' '+r.pick.m:'–',r.pick?r.pick.in+' / '+r.pick.out:'']),[50,24,76,32]);if(D.sp.extra)kv('Zusätzlich',D.sp.extra.box.m+' für '+D.sp.extra.miss+' Bühnen-Ausgänge');
 h2('Endstufen');tbl(AMPHEAD,ampRows(D.G),[42,14,46,14,16,38,12]);kv('Summe',Object.values(D.amps).reduce((a,b)=>a+b,0)+' Endstufen · '+D.G.reduce((q,g)=>q+(g.c.ru||0),0)+' HE');
 need(14);y+=4;doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(91,101,112);doc.text(doc.splitTextToSize(pdfT('Planungswerte: vereinfachtes Schallmodell, Lautsprecher-, Pult- und Endstufendaten teils ca.-Werte (im Tool gekennzeichnet). Freigaben, Rigging und Simulation (ArrayCalc, Soundvision) beim Hersteller prüfen.'),182),14,y);
 download('Projekt_'+(S.proj?.name||'Beschallung').replace(/[^\wäöüÄÖÜß -]/g,'')+'.pdf',doc.output('blob'));toast('Gesamt-PDF erstellt');
}
function exportAllXlsx(){const X=window.XLSX;if(!X){exportMicCsv();toast('Excel-Bibliothek nicht geladen – CSV der Kanalliste erstellt');return}
 const D=projData(),wb=X.utils.book_new(),title=(S.proj?.name||'Beschallungsplanung'),dt=new Date().toLocaleDateString('de-DE');
 const sheet=(name,head,rows,cols,sub)=>{const aoa=[[title+' – '+name],['btl · Make some Noise! · '+dt+(sub?' · '+sub:'')],[],head,...rows];const ws=X.utils.aoa_to_sheet(aoa);ws['!cols']=cols.map(w=>({wch:w}));ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:Math.max(1,head.length-1)}}];if(rows.length)ws['!autofilter']={ref:X.utils.encode_range({s:{r:3,c:0},e:{r:3+rows.length,c:head.length-1}})};X.utils.book_append_sheet(wb,ws,name.slice(0,31))};
 const ov=[['Veranstaltung',D.a.n.replace('­','')],['Zielpegel',fmt(D.T,0)+' dB(A)'],['Raum (B × T × H)',fmt(S.room.W,1)+' × '+fmt(S.room.D,1)+' × '+fmt(S.room.H,1)+' m'],['Bühne',fmt(S.stage.w,1)+' × '+fmt(S.stage.d,1)+' m, Höhe '+fmt(S.stage.h,1)+' m'],
  ['Abdeckung ±3 dB / ±6 dB',fmt(D.t.in3,0)+' % / '+fmt(D.t.in6,0)+' %'],['Headroom',fmt(D.C.hr,1)+' dB'],['Gewicht gesamt / geflogen',fmt(D.wTot,0)+' kg / '+fmt(D.wFl,0)+' kg'],
  ['Kanäle Signalliste',S.mic.ch.length],['Funkstrecken',S.mic.ch.filter(c=>mic(c.m).t==='rf').length],['Phantomspeisung 48 V',D.Mt.ph],
  ['Eingänge benötigt (inkl. Reserve)',D.io.needIn],['Ausgänge / Mix / Matrix',D.io.outT+' / '+D.io.mixNeed+' / '+D.io.matNeed],['Pult',D.d.b+' '+D.d.m],
  ['Stageboxen',D.sp.rows.map(r=>r.pick?r.pick.m:'–').join(', ')],['Endstufen',Object.entries(D.amps).map(([id,n])=>n+' × '+amp(id).m).join(', ')]];
 sheet('Übersicht',['Kennwert','Wert'],ov,[34,60]);
 sheet('Eingaben',['Bereich','Kennwert','Wert','Einheit','Schlüssel'],einRows(),[14,46,22,8,12],'Werte in Spalte „Wert“ ändern und über Projekte → Excel hochladen wieder einlesen');
 sheet('Flächen',AEHEAD,areaEditRows(D.C),[10,22,8,8,10,10,22,18,16,20],'Werte ändern, Zeilen ergänzen (ohne ID) oder löschen');
 sheet('Lautsprecher',SEHEAD,spkEditRows(),[10,16,16,30,6,8,8,9,11,11,10,18,22],'Werte ändern, Zeilen ergänzen (ohne ID, Lautsprecher wie in der Liste) oder löschen');
 sheet('Delays',DEHEAD,dlyEditRows(),[7,20,16,30,20,24],'Abstände, Höhen und Bezug ändern – Anzahl aktiver Linien im Blatt Eingaben');
 sheet('Array-Splay',['Array','Lautsprecher','Boxen','Box','Zielwinkel (° nach unten)','Winkel zur Box darüber (°)','Modus'],S.spk.filter(s=>spk(s.type).t==='la').flatMap(s=>(prep(s).els||[]).map((e,i)=>[s.lbl||'',sName(spk(s.type)),s.n,i+1,+e.a.toFixed(1),i?Math.round(e.sp):'',s.splM==='man'?'manuell':'auto'])),[12,26,8,6,20,22,10]);
 sheet('Gewichte',WHEAD,[...weightRows(D.W),['Summe','','','','','','',fmt(D.wTot,1)]],[14,28,14,10,44,11,10,11],'Kabel '+fmt(S.cab.box,1)+' kg/Box + '+fmt(S.cab.arr,0)+' kg/Array');
 sheet('Input',MHEAD,micRows(),[7,24,16,32,13,20,6,12,18,7,10,16,30,8,10,10,10,10]);
 sheet('Output',OHEAD,outRows(),[8,26,20,18,20,8,30]);
 sheet('Stagebox-Patch',['Stagebox','Input','Pultkanal','Quelle','Mikrofon / DI','48 V'],patchRows(D.P),[18,7,10,24,32,6]);
 sheet('Materialliste',['Kategorie','Artikel','Anzahl'],D.Mt.L.map(r=>[r.cat,r.n,r.c]),[20,40,9]);
 const rf=S.mic.ch.filter(c=>mic(c.m).t==='rf');sheet('Funk',['Kanal','Quelle','Sender / Mikrofon','Art','Frequenz','Notiz'],rf.map(c=>[S.mic.ch.indexOf(c)+1,c.n,mic(c.m).m,mic(c.m).rf,c.fq||'',c.nt||'']),[7,24,34,8,16,30]);
 sheet('System I-O',['Bereich','Bezeichnung','Anzahl','Bus / Hinweis'],[['Eingang','Signalliste',D.io.nCh,'Stage '+D.io.stIn+' / FOH '+D.io.fohIn],['Eingang','Zusätzlich',+S.sys.extra||0,''],['Eingang','Benötigt inkl. Reserve',D.io.needIn,S.sys.res+' % Reserve'],...D.io.outs.filter(o=>o[1]).map(o=>['Ausgang',o[0],o[1],o[2]]),['Bedarf','Mix-Busse',D.io.mixNeed,''],['Bedarf','Matrix',D.io.matNeed,'']],[12,26,9,24]);
 sheet('Pult & Stageboxen',['Bereich','Gerät','Inputs','Mix','Matrix','Lokal In/Out','Netzwerk / Hinweis'],[['Gewählt',D.d.b+' '+D.d.m,D.d.in,D.d.mix,D.d.mat,D.d.li+'/'+D.d.lo,D.d.net+(D.d.nt?' · '+D.d.nt:'')],...deskRank(D.io).map(r=>['Vergleich',r.d.b+' '+r.d.m,r.d.in,r.d.mix,r.d.mat,r.d.li+'/'+r.d.lo,r.f.ok?'passt':'reicht nicht']),...D.sp.rows.map(r=>['Stagebox: '+r.s.n,r.pick?r.pick.b+' '+r.pick.m:'–',r.pick?r.pick.in:'','','',r.pick?'Out '+r.pick.out:'',r.used+' von '+r.s.ins+' belegt'])],[20,32,8,6,8,12,34]);
 sheet('Endstufen',AMPHEAD,[...ampRows(D.G),['Summe','',Object.entries(D.amps).map(([id,n])=>n+' × '+amp(id).m).join(', '),Object.values(D.amps).reduce((a,b)=>a+b,0),'','',D.G.reduce((q,g)=>q+(g.c.ru||0),0)]],[30,8,34,8,10,34,6]);
 projSheet(X,wb);
 const out=X.write(wb,{bookType:'xlsx',type:'array'});download('Projekt_'+title.replace(/[^\wäöüÄÖÜß -]/g,'')+'.xlsx',new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));toast('Gesamt-Excel erstellt');
}

$('#hdrXlsx').addEventListener('click',()=>{try{exportAllXlsx()}catch(err){console.error(err);toast('Excel-Export fehlgeschlagen')}});
/* ================= SICHERHEIT: Validierung geladener Daten ================= */
// Alle Projektdaten (localStorage, Projektliste, .json-Datei, verstecktes Excel-Blatt) laufen durch cleanState():
// nur bekannte Felder, feste Datentypen, Wertebereiche, erlaubte Listenwerte; IDs nur aus Buchstaben, Ziffern, _ und -.
const BADK=new Set(['__proto__','constructor','prototype']);
const okId=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(v)&&!BADK.has(v);
const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const tStr=(v,max=300)=>(typeof v==='string'?v:typeof v==='number'&&Number.isFinite(v)?String(v):'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').slice(0,max);
const tNum=(v,d,lo=-1e5,hi=1e5)=>{const n=typeof v==='number'?v:(typeof v==='string'&&v.trim()!==''?Number(v):NaN);return Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):d};
const tInt=(v,d,lo,hi)=>{const n=tNum(v,NaN,lo,hi);return Number.isFinite(n)?Math.round(n):d};
const tBool=(v,d)=>typeof v==='boolean'?v:(v===0||v===1)?!!v:d;
const tEnum=(v,L,d)=>L.includes(v)?v:d;
const tTok=(v,d='')=>typeof v==='string'&&/^[A-Za-z0-9_.-]{0,40}$/.test(v)&&!BADK.has(v)?v:d;
const tArr=(v,max)=>Array.isArray(v)?v.slice(0,max).filter(isObj):[];
function cleanState(raw){
 const D=DEF();if(!isObj(raw))return D;const ids=new Map();
 const nid=v=>{if(okId(v)&&!ids.has(v)){ids.set(v,v);return v}const n=uid();if(typeof v==='string'&&v&&!ids.has(v))ids.set(v,n);return n};
 const ref=v=>typeof v==='string'&&ids.has(v)?ids.get(v):null;
 const SPKI=SPK.map(m=>m.id),MICI=MICS.map(m=>m.id);
 const o={...D};
 o.proj={name:tStr(raw.proj?.name,120)};if(okId(raw.proj?.id))o.proj.id=raw.proj.id;
 o.tab=tEnum(raw.tab,['evt','lsp','dly','fl'],'evt');o.art=tEnum(raw.art,Object.keys(ART),D.art);o.Lset=tNum(raw.Lset,NaN,40,140);
 o.brand=tEnum(raw.brand,['alle',...BR],'alle');o.T=tNum(raw.T,D.T,-30,60);o.haas=tNum(raw.haas,D.haas,0,100);
 const r=isObj(raw.room)?raw.room:{};o.room={W:tNum(r.W,D.room.W,2,1000),D:tNum(r.D,D.room.D,2,1000),H:tNum(r.H,D.room.H,2,200)};
 const st=isObj(raw.stage)?raw.stage:{};o.stage={x:tNum(st.x,D.stage.x,0,1000),y:tNum(st.y,D.stage.y,0,1000),w:tNum(st.w,D.stage.w,0.5,1000),d:tNum(st.d,D.stage.d,0.5,1000),h:tNum(st.h,D.stage.h,0,20)};
 o.areas=tArr(raw.areas,200).map(a=>({id:nid(a.id),n:tStr(a.n,120),x:tNum(a.x,0,0,1000),y:tNum(a.y,0,0,1000),w:tNum(a.w,5,0.5,1000),d:tNum(a.d,5,0.5,1000),st:tBool(a.st,false)}));if(!o.areas.length)o.areas=D.areas;
 const mn=isObj(raw.main)?raw.main:{};o.main={mode:tEnum(mn.mode,['auto','man'],'auto'),type:tEnum(mn.type,SPKI,''),cfg:tEnum(mn.cfg,['lr','lcr','mono'],'lr'),n:tInt(mn.n,D.main.n,1,24),z:tNum(mn.z,D.main.z,0,100)};
 o.spk=tArr(raw.spk,300).filter(s=>SPKI.includes(s.type)).map(s=>{const q={id:nid(s.id),role:tEnum(s.role,Object.keys(ROLE),'fill'),type:s.type,n:tInt(s.n,1,1,24),x:tNum(s.x,0,0,1000),y:tNum(s.y,0,0,1000),z:tNum(s.z,3,-10,200),rot:tNum(s.rot,0,-720,720),tilt:tNum(s.tilt,0,-90,90),g:tNum(s.g,0,-60,30),lbl:tStr(s.lbl,80)};
  if(s.splM==='man'||s.splM==='auto')q.splM=s.splM;if(Number.isFinite(s.top))q.top=tNum(s.top,0,-90,90);if(Array.isArray(s.spls))q.spls=s.spls.slice(0,24).map(v=>tNum(v,0,0,20));if(s.manual)q.manual=1;if(s.auto)q.auto=1;return q});
 o.view=tEnum(raw.view,['top','sec'],'top');o.wedge=tBool(raw.wedge,D.wedge);o.bass=tBool(raw.bass,D.bass);
 const cb=isObj(raw.cab)?raw.cab:{};o.cab={box:tNum(cb.box,D.cab.box,0,50),arr:tNum(cb.arr,D.cab.arr,0,500)};
 o.mode=tEnum(raw.mode,['lex','room','mic','sys'],D.mode);o.ui=tEnum(raw.ui,['easy','expert'],'easy');o.lexTab=tEnum(raw.lexTab,['sig','pol'],'sig');
 const p=isObj(raw.plan)?raw.plan:{},P0=D.plan;o.plan={on:tBool(p.on,false),x:tNum(p.x,0,-1000,1000),y:tNum(p.y,0,-1000,1000),w:tNum(p.w,P0.w,0.1,2000),rot:tNum(p.rot,0,-360,360),op:tNum(p.op,P0.op,0,1),sim:tNum(p.sim,P0.sim,0,1),page:tInt(p.page,1,1,9999),pages:tInt(p.pages,1,1,9999),scale:tNum(p.scale,100,1,100000),move:false,name:tStr(p.name,200),mmW:tNum(p.mmW,0,0,1e5),mmH:tNum(p.mmH,0,0,1e5),ar:tNum(p.ar,P0.ar,0.01,100)};
 const dl=isObj(raw.dly)?raw.dly:{},DL0=D.dly;o.dly={n:tInt(dl.n,DL0.n,1,4),zm:tNum(dl.zm,DL0.zm,0,100),ear:tNum(dl.ear,DL0.ear,0,5),ref:tNum(dl.ref,DL0.ref,0,100),L:DL0.L.map((L0,i)=>{const L=isObj(dl.L?.[i])?dl.L[i]:{};return {d:tNum(L.d,L0.d,0,1000),z:tNum(L.z,L0.z,0,100),b:tEnum(L.b,['main','prev'],L0.b)}})};
 const m=isObj(raw.mic)?raw.mic:{},M0=D.mic;const mc={...M0};
 mc.sb=tArr(m.sb,64).map(b=>({id:nid(b.id),n:tStr(b.n,80),ins:tInt(b.ins,16,1,256),lx:tNum(b.lx,0,-100,1000),ly:tNum(b.ly,0,-100,1000)}));
 mc.ch=tArr(m.ch,512).map(c=>{const q={id:nid(c.id),n:tStr(c.n,120),g:tEnum(c.g,Object.keys(GRP),'speech'),m:tEnum(c.m,MICI,'sm58'),mx:tStr(c.mx,120),lx:tNum(c.lx,0,-100,1000),ly:tNum(c.ly,0,-100,1000),rot:tNum(c.rot,0,-720,720),st:tEnum(c.st,STANDS,'–'),ph:c.ph?1:0,sb:'auto',loc:tEnum(c.loc,['stage','foh'],'stage'),fq:tStr(c.fq,60),nt:tStr(c.nt,300),inp:tInt(c.inp,NaN,1,512)};q._sb=c.sb;if(Number.isFinite(c.no))q.no=tInt(c.no,1,1,9999);return q});
 mc.ch.forEach(c=>{const s=c._sb;delete c._sb;c.sb=s==='auto'?'auto':ref(s)&&mc.sb.some(b=>b.id===ref(s))?ref(s):'auto'});
 mc.obj=tArr(m.obj,200).map(b=>({id:nid(b.id),k:tEnum(b.k,Object.keys(OBJK),'riser2'),n:tStr(b.n,80),w:tNum(b.w,1,0.1,100),d:tNum(b.d,1,0.1,100),lx:tNum(b.lx,0,-100,1000),ly:tNum(b.ly,0,-100,1000)}));
 mc.outs=tArr(m.outs,512).map(q=>{const sb=ref(q.sb);return {id:nid(q.id),no:tInt(q.no,NaN,1,9999),n:tStr(q.n,120),t:tEnum(q.t,Object.keys(OUTT),Object.keys(OUTT)[0]),mix:tStr(q.mix,80),sb:sb&&mc.sb.some(b=>b.id===sb)?sb:q.sb==='FOH'?'FOH':tStr(q.sb,80),sbo:tInt(q.sbo,NaN,1,512),nt:tStr(q.nt,300)}});
 mc.tab=tEnum(m.tab,['ch','out','plot','exp'],'ch');mc.preset=tEnum(m.preset,[...Object.keys(MP),'import'],'band');mc.src=tStr(m.src,200);mc.view=tEnum(m.view,['plot','tiles'],'plot');
 ['rfFoh','cables','mons','names'].forEach(k=>mc[k]=tBool(m[k],M0[k]));if(m.init)mc.init=1;
 mc.sel=ref(m.sel);mc.osel=ref(m.osel);mc.sbsel=ref(m.sbsel);mc.qsel=ref(m.qsel);
 if(isObj(m.pol)){const q=m.pol,pp={};pp.mode=tEnum(q.mode,['mic','spk'],'mic');pp.pats=Array.isArray(q.pats)?q.pats.slice(0,8).map(v=>tTok(v)).filter(Boolean):['omni','card','scard','hcard'];pp.mk=tTok(q.mk,'card');pp.sub=tTok(q.sub,'card');pp.spk=tEnum(q.spk,SPKI,'dnb-e8');pp.plane=tEnum(q.plane,['h','v'],'h');
  [['f',1000,20,20000],['src',180,0,360],['ds',0.1,0,100],['dw',1.5,0,100],['sf',1000,20,20000],['n',8,1,24],['splay',4,0,20],['tilt',0,-90,90],['sd',0.8,0,100],['lr',10,0,1000],['mch',0,0,512]].forEach(([k,d,lo,hi])=>{if(k in q)pp[k]=tNum(q[k],d,lo,hi)});mc.pol=pp}
 o.mic=mc;
 const sy=isObj(raw.sys)?raw.sys:{},Y0=D.sys;o.sys={tab:tEnum(sy.tab,['io','desk','amp'],'io'),extra:tInt(sy.extra,Y0.extra,0,512),res:tNum(sy.res,Y0.res,0,200),wedge:tInt(sy.wedge,0,0,128),iem:tInt(sy.iem,0,0,128),fx:tInt(sy.fx,Y0.fx,0,128),stream:tBool(sy.stream,Y0.stream),rec:tBool(sy.rec,Y0.rec),dol:tBool(sy.dol,false),dig:tBool(sy.dig,false),ah:tBool(sy.ah,false),desk:tEnum(sy.desk,['auto',...DESKS.map(d=>d.id)],'auto'),sbm:{},amp:{}};
 if('useOuts' in sy)o.sys.useOuts=tBool(sy.useOuts,true);
 if(isObj(sy.sbm))Object.keys(sy.sbm).forEach(k=>{const id=ref(k);const v=sy.sbm[k];if(id&&SBOX.some(b=>b.id===v))o.sys.sbm[id]=v});
 if(isObj(sy.amp))Object.keys(sy.amp).forEach(k=>{const v=sy.amp[k];if(SPKI.includes(k)&&AMPS.some(a=>a.id===v))o.sys.amp[k]=v});
 o.sel=raw.sel==='stage'?'stage':ref(raw.sel);
 return o}
const okDataImg=u=>typeof u==='string'&&u.length<16e6&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
/* ---------- Dateiprüfung: Größe und Inhalt (Signatur), nicht nur Endung ---------- */
const MB=1024*1024,LIM={json:5*MB,xlsx:20*MB,csv:5*MB,img:20*MB,pdf:50*MB};
async function sniff(f){const b=new Uint8Array(await f.slice(0,1024).arrayBuffer()),h=(...a)=>a.every((v,i)=>b[i]===v),txt=new TextDecoder().decode(b);
 if(h(0x50,0x4B,0x03,0x04))return 'zip';if(h(0xD0,0xCF,0x11,0xE0,0xA1,0xB1,0x1A,0xE1))return 'cfb';if(h(0x89,0x50,0x4E,0x47))return 'png';if(h(0xFF,0xD8,0xFF))return 'jpeg';
 if(h(0x52,0x49,0x46,0x46)&&txt.slice(8,12)==='WEBP')return 'webp';if(txt.includes('%PDF-'))return 'pdf';if(b.indexOf(0)<0)return /^\s*[\[{]/.test(txt.replace(/^﻿/,''))?'json':'text';return 'bin'}
function checkSize(f,lim,what){if(f.size>lim)throw new Error(what+' ist zu groß ('+fmt(f.size/MB,1)+' MB, erlaubt '+fmt(lim/MB,0)+' MB)');if(!f.size)throw new Error('Datei ist leer')}
// ZIP (xlsx, ods): Inhaltsverzeichnis lesen, bevor SheetJS entpackt – schützt vor ZIP-Bomben
function zipCheck(buf){const v=new DataView(buf);let e=-1;for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-65557);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error('Datei ist kein gültiges Excel (ZIP beschädigt)');const n=v.getUint16(e+10,true),cs=v.getUint32(e+12,true),co=v.getUint32(e+16,true);if(n>3000)throw new Error('Excel enthält zu viele Teile');
 let p=co,tot=0;for(let i=0;i<n;i++){if(p+46>buf.byteLength||v.getUint32(p,true)!==0x02014b50)throw new Error('Excel-Inhaltsverzeichnis beschädigt');const comp=v.getUint32(p+20,true),unc=v.getUint32(p+24,true);tot+=unc;if(unc>200*MB||(comp>0&&unc/comp>200&&unc>10*MB))throw new Error('Excel enthält ungewöhnlich stark gepackte Daten');p+=46+v.getUint16(p+28,true)+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
 if(tot>300*MB)throw new Error('Excel ist entpackt zu groß')}
// SheetJS sicher aufrufen: nur Werte, keine Formeln/HTML/Stile, Zeilenlimit, Blattlimit
function readWb(buf){const X=window.XLSX;if(!X)throw new Error('Excel-Bibliothek nicht geladen');const b=new Uint8Array(buf,0,Math.min(4,buf.byteLength));if(b[0]===0x50&&b[1]===0x4B)zipCheck(buf);
 const wb=X.read(buf,{type:'array',cellFormula:false,cellHTML:false,cellStyles:false,cellNF:false,cellDates:false,sheetStubs:false,bookVBA:false,bookDeps:false,bookFiles:false,sheetRows:20000,WTF:false});
 if(!wb||!Array.isArray(wb.SheetNames)||wb.SheetNames.length>200)throw new Error('Excel hat zu viele Blätter');return wb}
/* ================= PROJEKTE: Speichern, Öffnen, Excel-Rücklauf ================= */
const PKEY='noise.projects';let LASTPROJ=null,IMPLOG=null,LOG=[];
const projAll=()=>{const o={};try{const r=JSON.parse(localStorage.getItem(PKEY)||'{}');if(isObj(r))Object.keys(r).forEach(k=>{const p=r[k];if(okId(k)&&isObj(p)&&isObj(p.data))o[k]={name:tStr(p.name,120)||'Projekt',ts:tNum(p.ts,0,0,1e14),art:tStr(p.art,40),data:p.data}})}catch(e){}return o};
const projPut=o=>{try{localStorage.setItem(PKEY,JSON.stringify(o));return true}catch(e){toast('Speichern nicht möglich – Browserspeicher voll?');return false}};
const snapS=()=>JSON.parse(JSON.stringify({...S,sel:null}));
const fileBase=()=>'Projekt_'+(S.proj?.name||'Beschallung').replace(/[^\wäöüÄÖÜß -]/g,'');
function normS(){if(!S.sys)S.sys=DEF().sys;if(!S.proj)S.proj={name:''};if(!S.mic||!Array.isArray(S.mic.ch))S.mic=DEF().mic;if(!Array.isArray(S.mic.outs))S.mic.outs=[];S.plan={...DEF().plan,...(S.plan||{})};S.plan.move=false;if(!S.dly||!Array.isArray(S.dly.L))S.dly=DEF().dly;if(typeof S.Lset!=='number'||!isFinite(S.Lset))S.Lset=NaN;S.cab={...DEF().cab,...(S.cab||{})};S.main={...DEF().main,...(S.main||{})};if(!Array.isArray(S.spk))S.spk=[];if(!Array.isArray(S.areas))S.areas=[]}
function setState(data){const ui=S.ui,md=S.mode;S=cleanState(data);S.ui=ui;S.mode=md;S.sel=null;normS()}
function resanitize(){setState(JSON.parse(JSON.stringify(S)));document.querySelectorAll('#modeSw button').forEach(q=>q.classList.toggle('on',q.dataset.mode===S.mode));renderPanel()}
function loadState(data){setState(data);document.querySelectorAll('#modeSw button').forEach(q=>q.classList.toggle('on',q.dataset.mode===S.mode));$('#vmic').hidden=true;renderPanel();save()}
function projSave(asNew){const nm=(S.proj.name||'').trim()||'Unbenanntes Projekt';S.proj.name=nm;if(asNew||!S.proj.id)S.proj.id=uid();const all=projAll();all[S.proj.id]={name:nm,ts:Date.now(),art:art().n.replace('­',''),data:snapS()};if(projPut(all)){save();toast('Projekt „'+nm+'“ gespeichert');renderProj()}}
function renderProj(){const all=projAll(),L=Object.entries(all).sort((a,b)=>b[1].ts-a[1].ts),cur=S.proj?.id&&all[S.proj.id];
 $('#projBody').innerHTML=`<div class="pgrid"><section><h3>Aktuelles Projekt</h3><label class="pf">Projektname<input id="pName" value="${esc(S.proj?.name||'')}" placeholder="z. B. Firmengala Berlin"></label>
 <div class="row"><button class="btn pri" data-pj="save">Speichern</button><button class="btn" data-pj="saveas">Als neues Projekt speichern</button></div>
 <p class="note">${cur?'Zuletzt gespeichert '+new Date(cur.ts).toLocaleString('de-DE')+'.':'Noch nicht gespeichert.'} Projekte werden in diesem Browser gespeichert. Für einen anderen Rechner: Projektdatei oder Excel exportieren.</p>
 <h3>Exportieren</h3><div class="row"><button class="btn" data-pj="pdf">PDF</button><button class="btn" data-pj="xlsx">Excel</button><button class="btn" data-pj="json">Projektdatei (.json)</button></div>
 <h3>Excel mit Änderungen hochladen</h3><p class="note">Exportierte Excel öffnen und Werte in den Blättern <b>Eingaben, Flächen, Lautsprecher, Delays</b> und <b>Input</b> ändern, Zeilen ergänzen oder löschen. Datei speichern und hier hochladen: Die geänderten Werte werden ins Projekt übernommen. Spalten „ID“ und „Schlüssel“ nicht ändern, Spalten mit „berechnet“ werden neu gerechnet.</p>
 <div class="row"><button class="btn pri" data-pj="up">Excel / Projektdatei hochladen</button>${LASTPROJ?'<button class="btn" data-pj="undo">Rückgängig</button>':''}</div>
 ${IMPLOG?`<div class="implog"><b>Übernommen</b><ul>${IMPLOG.slice(0,60).map(t=>`<li>${esc(t)}</li>`).join('')}${IMPLOG.length>60?`<li>… und ${IMPLOG.length-60} weitere</li>`:''}</ul></div>`:''}
 </section><section><h3>Gespeicherte Projekte <small>${L.length}</small></h3><div class="plist">${L.map(([id,p])=>`<div class="pit ${id===S.proj?.id?'on':''}"><div><b>${esc(p.name)}</b><small>${esc(p.art||'')} · ${new Date(p.ts).toLocaleString('de-DE')}</small></div><button class="btn sm" data-pj="load" data-id="${esc(id)}">Öffnen</button><button class="btn sm dg" data-pj="del" data-id="${esc(id)}">Löschen</button></div>`).join('')||'<p class="note">Noch keine Projekte gespeichert.</p>'}</div></section></div>`}

/* ---------- Excel: editierbare Blätter ---------- */
const EIN=[['Projekt','Projektname','proj.name','','t'],['Veranstaltung','Art: Messestand / Konzert / Konferenz / Produktpräsentation','art','','art'],['Veranstaltung','Zielpegel (leer = Vorschlag)','Lset','dB(A)'],
 ['Raum','Breite','room.W','m'],['Raum','Tiefe','room.D','m'],['Raum','Höhe','room.H','m'],
 ['Bühne','Position x','stage.x','m'],['Bühne','Position y','stage.y','m'],['Bühne','Breite','stage.w','m'],['Bühne','Tiefe','stage.d','m'],['Bühne','Höhe','stage.h','m'],
 ['Umgebung','Temperatur','T','°C'],['Umgebung','Haas-Vorlauf','haas','ms'],['Rigging','Kabel je Box','cab.box','kg'],['Rigging','Kabel je Array','cab.arr','kg'],
 ['Delays','Anzahl Delaylinien (1–4)','dly.n',''],['Delays','Höhe Main','dly.zm','m'],['Delays','Ohrhöhe','dly.ear','m'],['Delays','Referenzpunkt hinter Linie','dly.ref','m'],
 ['System','Zusätzliche Eingänge','sys.extra',''],['System','Reserve Eingänge','sys.res','%']];
const rnd=(v,d)=>isFinite(v)?+(+v).toFixed(d):'';
function einRows(){return EIN.map(([b,n,k,u,t])=>[b,n,t==='t'?(get(k)||''):t==='art'?art().n.replace('­',''):rnd(+get(k),2),u,k])}
function areaEditRows(C){return S.areas.map((a,i)=>{const q=C.areas[i]||{};return [a.id,a.n,a.x,a.y,a.w,a.d,a.st?'stehend':'sitzend',rnd(q.med,1),rnd(q.in3,0),rnd(q.low,0)]})}
const AEHEAD=['ID','Fläche','x (m)','y (m)','Breite (m)','Tiefe (m)','Publikum (sitzend / stehend)','Median (dB) – berechnet','±3 dB (%) – berechnet','unterversorgt (%) – berechnet'];
function spkEditRows(){return S.spk.map(s=>{const m=spk(s.type);return [s.id,s.lbl||'',ROLE[s.role]||s.role,sName(m),s.n||1,s.x,s.y,s.z,Math.round(s.rot),m.t==='pt'||m.t==='mon'?Math.round(s.tilt||0):'',m.t==='sub'||m.t==='mon'?'':rnd(+s.g||0,1),rnd(delayOf(s),1),rnd(wOf(s).sum,1)]})}
const SEHEAD=['ID','Position','Rolle','Lautsprecher','Anz.','x (m)','y (m)','Höhe (m)','Drehung (°)','Neigung (°)','Pegel (dB)','Delay (ms) – berechnet','Gewicht inkl. Rigging (kg) – berechnet'];
function dlyEditRows(){const R=dlyCalc();return S.dly.L.map((L,i)=>{const q=R.out[i];return [i+1,L.d,L.z,i?(L.b==='prev'?'Vorherige':'Main'):'Main',q?rnd(q.del,1):'',q?q.smp:'']})}
const DEHEAD=['Linie','Abstand zum Main (m)','Höhe Delay (m)','Ausrichten auf (Main / Vorherige)','Delay (ms) – berechnet','Samples 48 kHz – berechnet'];
function projSheet(X,wb){const js=JSON.stringify(snapS()),rows=[];for(let i=0;i<js.length;i+=30000)rows.push([js.slice(i,i+30000)]);X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(rows),'_Projekt');wb.Workbook=wb.Workbook||{};wb.Workbook.Sheets=wb.SheetNames.map(n=>({name:n,Hidden:n==='_Projekt'?1:0}))}

/* ---------- Excel einlesen ---------- */
function xTable(wb,name,must){const ws=wb.Sheets[name];if(!ws)return null;const G=window.XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''});let h=-1;for(let r=0;r<Math.min(12,G.length);r++)if((G[r]||[]).some(v=>String(v).trim()===must)){h=r;break}if(h<0)return null;
 const H=G[h].map(v=>String(v).trim());const col=k=>{let i=H.indexOf(k);if(i<0)i=H.findIndex(x=>x&&x.startsWith(k));return i};
 return {rows:G.slice(h+1).filter(r=>(r||[]).some(v=>String(v).trim()!=='')),get:(r,k)=>{const i=col(k);return i<0?undefined:r[i]}}}
const xNum=v=>{if(typeof v==='number')return v;let s=String(v??'').trim().replace(/\s/g,'').replace(/[^\d,.\-]/g,'');if(!s)return NaN;if(s.includes(','))s=s.replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');return parseFloat(s)};
const xStr=v=>String(v??'').trim();
const fv=v=>typeof v==='number'?(isFinite(v)?fmt(v,Number.isInteger(v)?0:2):'leer'):(String(v??'')||'leer');
const chg=(w,what,a,b)=>LOG.push(w+': '+what+' '+fv(a)+' → '+fv(b));
const diff=(a,b)=>!(isFinite(a)&&Math.abs(a-b)<1e-6);
const findSpk=t=>{const k=nrm(t);if(!k)return null;return SPK.find(m=>nrm(sName(m))===k)||SPK.find(m=>nrm(m.m)===k)||SPK.find(m=>m.id===t)||null};
function applyXlsx(wb){let spkCh=false;
 // Eingaben
 const E=xTable(wb,'Eingaben','Schlüssel');if(E)E.rows.forEach(r=>{const k=xStr(E.get(r,'Schlüssel')),def=EIN.find(q=>q[2]===k);if(!def)return;const v=E.get(r,'Wert'),lab=def[0]+' '+def[1].split(' (')[0].split(':')[0];
  if(def[4]==='t'){const nv=xStr(v),ov=get(k)||'';if(nv!==ov){set(k,nv);chg('Eingaben',lab,ov,nv)}return}
  if(def[4]==='art'){const t=nrm(v);if(!t)return;const key=Object.keys(ART).find(a=>nrm(ART[a].n)===t||a===t)||Object.keys(ART).find(a=>nrm(ART[a].n).startsWith(t));if(key&&key!==S.art){chg('Eingaben','Veranstaltung',art().n.replace('­',''),ART[key].n.replace('­',''));S.art=key}return}
  const n=xNum(v),ov=+get(k);if(!isFinite(n)){if(k==='Lset'&&xStr(v)===''&&isFinite(ov)){S.Lset=NaN;chg('Eingaben',lab,ov,'Vorschlag')}return}
  const nv=k==='dly.n'?clamp(Math.round(n),1,4):k.startsWith('room.')?Math.max(2,n):n;if(diff(ov,nv)){set(k,nv);chg('Eingaben',lab,ov,nv)}});
 // Flächen
 const F=xTable(wb,'Flächen','ID');if(F){const out=[];F.rows.forEach(r=>{const id=xStr(F.get(r,'ID')),nm=xStr(F.get(r,'Fläche')),pub=xStr(F.get(r,'Publikum'));const V={x:xNum(F.get(r,'x (m)')),y:xNum(F.get(r,'y (m)')),w:xNum(F.get(r,'Breite (m)')),d:xNum(F.get(r,'Tiefe (m)'))};
  let a=S.areas.find(q=>q.id===id);const isNew=!a;if(isNew){if(!nm||!(V.w>0)||!(V.d>0))return;a={id:uid(),n:nm,x:0,y:0,w:V.w,d:V.d,st:false};LOG.push('Flächen: neu „'+nm+'“')}else if(nm&&nm!==a.n){chg('Fläche '+a.n,'Name',a.n,nm);a.n=nm}
  const lab={x:'x',y:'y',w:'Breite',d:'Tiefe'};Object.keys(V).forEach(k=>{const v=V[k];if(isFinite(v)&&diff(a[k],v)){if(!isNew)chg('Fläche '+a.n,lab[k],a[k],v);a[k]=k==='w'||k==='d'?Math.max(0.5,v):Math.max(0,v)}});
  if(pub){const st=/steh/i.test(pub);if(st!==!!a.st){if(!isNew)chg('Fläche '+a.n,'Publikum',a.st?'stehend':'sitzend',st?'stehend':'sitzend');a.st=st}}out.push(a)});
  if(out.length){S.areas.filter(a=>!out.includes(a)).forEach(a=>LOG.push('Flächen: „'+a.n+'“ entfernt'));S.areas=out}}
 // Lautsprecher
 const L=xTable(wb,'Lautsprecher','ID');if(L){const out=[];L.rows.forEach(r=>{const id=xStr(L.get(r,'ID')),lbl=xStr(L.get(r,'Position')),rt=xStr(L.get(r,'Rolle')),mt=xStr(L.get(r,'Lautsprecher'));
  const role=Object.keys(ROLE).find(k=>nrm(ROLE[k])===nrm(rt)||k===rt);const mm=findSpk(mt);let s=S.spk.find(q=>q.id===id);const isNew=!s;
  if(isNew){if(!mm){if(mt||lbl)LOG.push('Lautsprecher: „'+(lbl||mt)+'“ übersprungen – Modell nicht erkannt');return}s={id:uid(),role:role||'fill',type:mm.id,n:mm.t==='la'?6:1,x:S.room.W/2,y:S.room.D/2,z:mm.t==='sub'?0.4:3,rot:0,tilt:0,g:0,lbl:lbl||ROLE[role||'fill'],manual:1};LOG.push('Lautsprecher: neu „'+s.lbl+'“ ('+sName(mm)+')');spkCh=true}
  const w=s.lbl||'Lautsprecher';
  if(!isNew&&lbl&&lbl!==s.lbl){chg(w,'Bezeichnung',s.lbl,lbl);s.lbl=lbl;spkCh=true}
  if(!isNew&&role&&role!==s.role){chg(w,'Rolle',ROLE[s.role],ROLE[role]);s.role=role;spkCh=true}
  if(!isNew&&mt&&mm&&mm.id!==s.type){chg(w,'Modell',sName(spk(s.type)),sName(mm));s.type=mm.id;if(mm.t==='la'&&!(s.n>1))s.n=6;spkCh=true}else if(!isNew&&mt&&!mm)LOG.push(w+': Modell „'+mt+'“ nicht erkannt – unverändert');
  const m=spk(s.type);const F2=[['n','Anz.','Anzahl'],['x','x (m)','x'],['y','y (m)','y'],['z','Höhe (m)','Höhe'],['rot','Drehung (°)','Drehung'],['tilt','Neigung (°)','Neigung'],['g','Pegel (dB)','Pegel']];
  F2.forEach(([k,h,l])=>{let v=xNum(L.get(r,h));if(!isFinite(v))return;if(k==='n'){if(m.t!=='la')return;v=clamp(Math.round(v),1,24)}if(k==='tilt'&&m.t!=='pt'&&m.t!=='mon')return;if(k==='g'&&(m.t==='sub'||m.t==='mon'))return;if(k==='x')v=clamp(v,0,S.room.W);if(k==='y')v=clamp(v,0,S.room.D);
   if(diff(+s[k],v)){if(!isNew)chg(w,l,+s[k],v);s[k]=v;spkCh=true}});
  if(k2(s))s.manual=1;out.push(s)});
  S.spk.filter(s=>!out.includes(s)).forEach(s=>{LOG.push('Lautsprecher: „'+(s.lbl||'')+'“ entfernt');spkCh=true});S.spk=out;
  if(spkCh){if(S.main.mode==='auto')LOG.push('Hauptbeschallung auf „Manuell“ gestellt, damit die Excel-Werte erhalten bleiben');S.main.mode='man';const mn=S.spk.find(s=>s.role==='main');if(mn)S.main.type=mn.type}}
 // Delays
 const Dl=xTable(wb,'Delays','Linie');if(Dl)Dl.rows.forEach(r=>{const i=parseInt(xStr(Dl.get(r,'Linie')).replace(/\D/g,''),10)-1;if(!(i>=0&&i<4))return;const Ln=S.dly.L[i];
  [['d','Abstand zum Main','Abstand'],['z','Höhe Delay','Höhe']].forEach(([k,h,l])=>{const v=xNum(Dl.get(r,h));if(isFinite(v)&&diff(+Ln[k],v)){chg('Delaylinie '+(i+1),l,+Ln[k],v);Ln[k]=Math.max(0,v)}});
  const b=xStr(Dl.get(r,'Ausrichten auf'));if(b&&i>0){const nb=/vor|linie|prev/i.test(b)?'prev':'main';if(nb!==Ln.b){chg('Delaylinie '+(i+1),'Ausrichten auf',Ln.b==='prev'?'vorherige Linie':'Main',nb==='prev'?'vorherige Linie':'Main');Ln.b=nb}}});
 // Input (Signalliste)
 const I=xTable(wb,'Input','ID');if(I){const M=S.mic,out=[],{W,D}=stgDim();I.rows.forEach(r=>{const id=xStr(I.get(r,'ID')),n=xStr(I.get(r,'Quelle')),mt=xStr(I.get(r,'Mikrofon / DI'));if(!n&&!mt)return;
  let c=M.ch.find(q=>q.id===id);const isNew=!c;const w=()=>'Kanal '+(M.ch.indexOf(c)+1)+' '+c.n;
  if(isNew){const gm=guessMic(mt,n),m=mic(gm.id);c={id:uid(),n:n||mt,g:guessGrp(n,gm.id),m:gm.id,mx:mt&&!gm.ok?mt:'',lx:NaN,ly:NaN,rot:0,st:m.st,ph:m.ph?1:0,sb:'auto',loc:'stage',fq:'',nt:'',inp:NaN};LOG.push('Input: neuer Kanal „'+c.n+'“')}
  else{if(n&&n!==c.n){chg(w(),'Quelle',c.n,n);c.n=n}const cm=mic(c.m),cur=c.mx||((cm.b?cm.b+' ':'')+cm.m);if(mt&&nrm(mt)!==nrm(cur)){const gm=guessMic(mt,c.n);chg(w(),'Mikrofon',cur,mt);c.m=gm.id;c.mx=gm.ok?'':mt}}
  const gt=xStr(I.get(r,'Gruppe'));const gk=gt&&Object.keys(GRP).find(k=>nrm(GRP[k][0])===nrm(gt));if(gk&&gk!==c.g){if(!isNew)chg(w(),'Gruppe',GRP[c.g][0],GRP[gk][0]);c.g=gk}
  const phs=xStr(I.get(r,'48 V'));if(phs||!isNew){const ph=/^(ja|j|x|yes|y|1|48|48v|on|an|true)$/i.test(phs)?1:0;if(ph!==(c.ph?1:0)){if(!isNew)chg(w(),'48 V',c.ph?'ja':'nein',ph?'ja':'nein');c.ph=ph}}
  const stv=xStr(I.get(r,'Stativ'));if(stv&&STANDS.includes(stv)&&stv!==c.st){if(!isNew)chg(w(),'Stativ',c.st,stv);c.st=stv}
  [['fq','Funk-Frequenz','Frequenz'],['nt','Notiz','Notiz']].forEach(([k,h,l])=>{const v=xStr(I.get(r,h));if(v!==(c[k]||'')){if(!isNew)chg(w(),l,c[k]||'',v);c[k]=v}});
  const ort=xStr(I.get(r,'Ort'));if(ort){const loc=/foh|regie/i.test(ort)?'foh':'stage';if(loc!==c.loc){if(!isNew)chg(w(),'Ort',c.loc==='foh'?'FOH':'Bühne',loc==='foh'?'FOH':'Bühne');c.loc=loc}}
  [['lx','Bühne x (m)','Bühne x'],['ly','Bühne y (m)','Bühne y'],['rot','Richtung (°)','Richtung']].forEach(([k,h,l])=>{const v=xNum(I.get(r,h));if(isFinite(v)&&diff(+c[k],v)){if(!isNew)chg(w(),l,+c[k],v);c[k]=v}});
  if(!isFinite(c.lx)||!isFinite(c.ly)){c.lx=snap(W/2);c.ly=snap(D/2)}
  c._no=xNum(I.get(r,'Kanal'));out.push(c)});
  if(out.filter(c=>isFinite(c._no)).length===out.length){const before=out.map(c=>c.id).join();out.sort((a,b)=>a._no-b._no);if(out.map(c=>c.id).join()!==before)LOG.push('Input: Kanalreihenfolge geändert')}out.forEach(c=>delete c._no);
  M.ch.filter(c=>!out.includes(c)).forEach(c=>LOG.push('Input: Kanal „'+c.n+'“ entfernt'));M.ch=out;M.sel=null}
}
function k2(s){return !!s.auto}
function importProjectXlsx(buf,fname){const X=window.XLSX;if(!X){toast('Excel-Bibliothek nicht geladen');return}const wb=readWb(buf);
 const known=['Eingaben','Flächen','Lautsprecher','Delays','Input'].filter(n=>wb.Sheets[n]&&(xTable(wb,n,n==='Eingaben'?'Schlüssel':n==='Delays'?'Linie':'ID')));
 let base=null;const ps=wb.Sheets['_Projekt'];if(ps){try{const js=X.utils.sheet_to_json(ps,{header:1,raw:true,defval:''}).slice(0,400).map(r=>String(r[0]??'')).join('');if(js.length<LIM.json)base=JSON.parse(js)}catch(e){console.error(e)}}
 if(!base&&!known.length){toast('Keine Projekt-Excel aus „Make some Noise!“ erkannt – Signallisten bitte unter „Signale“ importieren');return}
 if(base&&!(isObj(base)&&isObj(base.room)&&Array.isArray(base.areas)))base=null;
 const backup=snapS();if(base)setState(base);LOG=[];applyXlsx(wb);setState(snapS());
 LASTPROJ=backup;IMPLOG=[(base?'Projekt „'+(S.proj?.name||'ohne Namen')+'“ aus „'+fname+'“ geöffnet':'Werte aus „'+fname+'“ ins aktuelle Projekt übernommen')+' · '+LOG.length+' Änderung(en)',...LOG];
 document.querySelectorAll('#modeSw button').forEach(q=>q.classList.toggle('on',q.dataset.mode===S.mode));$('#vmic').hidden=true;renderPanel();save();
 toast(LOG.length?LOG.length+' geänderte Werte übernommen':'Excel geöffnet – keine geänderten Werte gefunden')}
$('#hdrProj').addEventListener('click',()=>{renderProj();$('#projDlg').append($('#toast'));$('#projDlg').showModal()});
$('#projDlg').addEventListener('close',()=>{document.body.append($('#toast'));renderPanel()});
$('#projDlg').addEventListener('input',e=>{if(e.target.id==='pName'){S.proj.name=e.target.value;save()}});
$('#projDlg').addEventListener('click',e=>{const b=e.target.closest('[data-pj]');if(!b)return;const a=b.dataset.pj,id=b.dataset.id;
 if(a==='save')projSave(false);else if(a==='saveas')projSave(true);
 else if(a==='pdf'){try{exportAllPdf()}catch(err){console.error(err);toast('PDF-Export fehlgeschlagen')}}
 else if(a==='xlsx'){try{exportAllXlsx()}catch(err){console.error(err);toast('Excel-Export fehlgeschlagen')}}
 else if(a==='json'){download(fileBase()+'.json',new Blob([JSON.stringify({app:'make-some-noise',v:1,data:snapS()})],{type:'application/json'}));toast('Projektdatei erstellt')}
 else if(a==='up')$('#projIn').click();
 else if(a==='undo'&&LASTPROJ){loadState(LASTPROJ);LASTPROJ=null;IMPLOG=null;renderProj();toast('Rückgängig gemacht')}
 else if(a==='load'){const p=projAll()[id];if(p){LASTPROJ=snapS();loadState(p.data);IMPLOG=null;renderProj();toast('Projekt „'+p.name+'“ geöffnet')}}
 else if(a==='del'){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Wirklich löschen?';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Löschen'}},3000);return}const all=projAll(),nm=all[id]?.name;delete all[id];projPut(all);if(S.proj?.id===id)delete S.proj.id;renderProj();toast('„'+nm+'“ gelöscht')}});
$('#projIn').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const fn=tStr(f.name,200);try{const kind=await sniff(f);
 if(kind==='json'){checkSize(f,LIM.json,'Projektdatei');let o;try{o=JSON.parse(await f.text())}catch(e2){throw new Error('Projektdatei ist kein gültiges JSON')}const d=isObj(o)&&isObj(o.data)?o.data:o;if(!isObj(d)||!isObj(d.room)||!Array.isArray(d.areas))throw new Error('keine Projektdatei von „Make some Noise!“');LASTPROJ=snapS();loadState(d);IMPLOG=['Projektdatei „'+fn+'“ geöffnet (Daten geprüft)'];toast('Projektdatei geöffnet')}
 else if(kind==='zip'||kind==='cfb'){checkSize(f,LIM.xlsx,'Excel');importProjectXlsx(await f.arrayBuffer(),fn)}
 else throw new Error('nur Excel (.xlsx/.xls) oder Projektdatei (.json)');renderProj()}catch(err){console.error(err);toast('Datei konnte nicht gelesen werden: '+tStr(err&&err.message||err,160))}});

/* ================= SIGNALE: Excel-Import / -Export ================= */
const MALIAS=[['ulxd-b58',['ulxdbeta58','ulxd2beta58','ulxd2b58','beta58funk']],['ad2-ksm9',['ksm9','ad2']],['ewdx-hsp4',['hsp4']],['ewdx-mke2',['mke2']],['ewdx-skm',['ewdx','skm','mmd835','835']],['ulxd-4088',['4088']],['ulxd-6066',['6066']],['ulxd-4060',['4060']],['ulxd-inst',['instrumentensender','gitarrensender','instrumentfunk']],['ulxd-sm58',['ulxd','ulx','qlxd','slxd','axient','handsender','funkhand']],
 ['beta58',['beta58']],['beta57',['beta57']],['beta52',['beta52','b52']],['beta91',['beta91','b91']],['beta98',['beta98','b98']],['sm58',['sm58']],['sm57',['sm57']],['sm81',['sm81']],['e604',['e604']],['e609',['e609']],['e906',['e906']],['e935',['e935']],['e914',['e914']],
 ['md421',['md421','421']],['re20',['re20']],['d6',['audixd6']],['km184',['km184','km185','km183']],['c414',['c414','414']],['kms105',['kms105']],['dpa4099',['4099']],['mx418',['mx418','mx412','schwanenhals','gooseneck']],['atmo',['atmo','ambience']],
 ['j48',['j48']],['ar133',['ar133','bss']],['prod2',['prod2']],['proav2',['proav2','laptopdi']],['jdi',['jdi']],['prodi',['prodi']],['line',['linedirekt','lineout','xlrdirekt']]];
// Ähnliche/gängige Modelle → nächstes Modell der Datenbank (Originalname bleibt erhalten)
const MSIM=[['ad2-ksm9',['ksm8','beta87','ksm11','sm86','sm87','neumannkms104','kms104','kk104','kk105','e965','e945','skm9000','sennheiser6000','skm6000','axient']],['ulxd-4088',['4066','4088','hsp2','hse2','me3','ear','dfine','dfacto','headworn','tg100','countrymane6','e6']],['ulxd-4060',['4061','4062','4071','me2','me4','mke1','mke2','wl185','wl93','lav','lavalier','ansteck']],
 ['ewdx-skm',['ew100','ew300','ew500','ewd','ew135','ew145','ew165','e835funk','skm100','skm300','skm500','slx','blx','pgxd','glxd','qlx','xsw']],['ulxd-inst',['ulxd1inst','sk100inst','gitarrenfunk','bassfunk','instfunk']],
 ['sm58',['e835','e845','pga48','pga58','m88','tgv70','om5','om7','n/d767','nd767','ob5','sm48','e825','e840','m80','m81','vocal dyn']],['beta58',['e845s','e945dyn','om6','beta58a']],['sm57',['e905','m201','pga57','i5','audixi5','sm7b','sm7','e908d','tg d57','tgd57','m69']],['beta57',['beta57a','e905','tgi53']],
 ['beta52',['d112','d12','m88tg','e602','e902','d6','tgd71','tg d71','audixd6','beta52a','pga52','m380','d4','audixd4','b52']],['beta91',['91a','e901','spl90','m91','tgd71b','kickin','beta91a','pga56','audixd2']],['e604',['d2','audixd2','e904','e604','beta56','beta56a','tm2','tgd58','tg d58','tgd35','tgd57','d22','c518','c519','md504','tom clip']],
 ['e609',['e609','e906','md409','beta56guitar','i5gtr']],['md421',['421','md441','441','tg d70']],['re20',['re27','re320','sm7b','sm7','pl20','m99']],['sm81',['ksm137','km184','c451','c391','sm137','nt5','nt55','mk012','km183','c1000','pga81','ksm141','e614','mkh40','cm103','sm94','c535']],
 ['km184',['km184','km185','km183','km140','km130','km131','tlm103','u87','u89','c214','c314','ksm32','ksm44','ksm353','c4000','tlm102','tlm170','mkh416','mkh8040','mkh8050','mkh8020','4011','4006','4015','4091','4097']],
 ['c414',['c414','ksm32overhead','c214','u87ai','tlm103oh','oh','overhead']],['beta98',['beta98','98amp','98h','e608','e908','d1','4099','4088inst','tgi57','c519m','ccm','b98']],['mx418',['mx412','mx418','mx415','mx405','mx410','meg14','meg15','gn','gooseneck','schwanenhals','cgn','cs42','dms','bosch','dcn','sennheiseradn','tisch','table mic','tischmic','lectern','pult mic','pultmikro']],
 ['atmo',['atmo','ambience','ambient','audience','publikum']],['j48',['j48','bss','ar133','db10','bassdi','activedi','aktivdi','klarkdi','dn100','adi','ar-133','pandi','palmerpan','pan01','pan02','ld-di','ldsdi','db6']],['prodi',['prodi','jdi','pd1','passivdi','passiv di','klarkteknikdn200','dn200','db6pdi']],
 ['prod2',['prod2','pd2','stereodi','stereo di','2xdi','pan04','db4','dual di','keysdi']],['proav2',['proav2','proav1','usbpro','usb-pro','laptopdi','pcdi','usbdi','jdv','av2']],['line',['line','xlr','direct out','direktout','lineout','direkt','analog in','return','tie','tieline','dante','madi','aes','usb','bluetooth','zuspiel','playback','pb','spdif','click','track']]];
const MSIMN=MSIM.map(([id,al])=>[id,al.map(a=>String(a).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/[^a-z0-9]/g,'')).filter(a=>a.length>=2)]);
const nrm=s=>String(s||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]/g,'');
function guessMic(txt,name){const t=nrm(txt),lo=String(txt||'').toLowerCase(),nm=String(name||'').toLowerCase();
 if(t){for(const [id,al] of MALIAS)if(al.some(a=>t.includes(a)))return {id,ok:1};for(const [id,al] of MSIMN)if(al.some(a=>a.length>=3&&t.includes(a)))return {id,sim:1};
  if(/headset/.test(lo))return {id:'ulxd-4088'};if(/lav|anstecker|lavalier|clip-?on/.test(lo))return {id:'ulxd-4060'};if(/(^|[^a-z])(funk|wireless|handsender|hand)/.test(lo))return {id:'ulxd-sm58'};
  if(/\bdi\b|d\.i\.|di-box|dibox/.test(lo))return {id:/stereo|2ch|2-kanal/.test(lo)?'prod2':/aktiv|active/.test(lo)?'j48':'prodi'};
  if(/line|xlr|direkt|playback|laptop|pc|mac/.test(lo))return {id:'line'};if(/kondens|condenser|cond/.test(lo))return {id:'km184'};if(/dyn/.test(lo))return {id:'sm58'};return {id:'sm58',raw:1}}
 if(/playback|video|zuspiel|click|track|dj/.test(nm))return {id:'line'};if(/laptop|pc|mac/.test(nm))return {id:'proav2'};if(/kick in|bd in/.test(nm))return {id:'beta91'};if(/kick|bd/.test(nm))return {id:'beta52'};
 if(/snare|sn/.test(nm))return {id:'sm57'};if(/tom/.test(nm))return {id:'e604'};if(/hi.?hat|hh/.test(nm))return {id:'km184'};if(/overhead|oh/.test(nm))return {id:'c414'};if(/bass di|keys|key|synth|piano|e-?piano/.test(nm))return {id:'prod2'};
 if(/headset/.test(nm))return {id:'ulxd-4088'};if(/(^|[^a-z])(funk|wireless)/.test(nm))return {id:'ulxd-sm58'};if(/redner|pult|podium/.test(nm))return {id:'mx418'};if(/git|gtr|guitar/.test(nm))return {id:'e609'};return {id:'sm58'}}
function guessGrp(name,m){const n=String(name||'').toLowerCase(),t=mic(m).t;
 if(/kick|bd|snare|sn\b|tom|hi.?hat|hh|overhead|\boh\b|ride|crash|drum|perc|conga|cajon/.test(n))return 'drums';if(/bass|bs\b/.test(n))return 'bass';if(/git|gtr|guitar|acoustic|akustik/.test(n))return 'git';
 if(/key|synth|piano|organ|orgel|rhodes|wurli|kbd/.test(n))return 'keys';if(/sax|trp|trompete|trumpet|pos|trombone|horn|brass|bläser|flöte|flute/.test(n))return 'brass';
 if(/playback|video|zuspiel|click|track|laptop|dj|pc|mac|stream/.test(n))return 'pb';if(/atmo|amb|audience|publikum/.test(n))return 'amb';if(/redner|pult|podium|moderation|mod\b|speech|sprache|ansage|headset|talk/.test(n))return 'speech';
 if(/vox|voc|vocal|gesang|sänger|lead|bv|chor|choir/.test(n))return 'vox';return t==='line'||t==='di'?'pb':'vox'}
const HKEYS=[['inp',/^(sb[ -]?)?inputs?$|^in$|^eingang$|^sb[- ]?in|^box[- ]?in|^stagebox[- ]?in/],['ch',/^(kanal|ch|channel|nr|no|#|kanalnr|pultkanal|input ?(nr|no|#)|in ?#|ch ?#|kanal ?nr)\.?$/],['n',/quelle|name|instrument|bezeichnung|source|signal/],['g',/gruppe|group/],['m',/mikro|mic|abnahme|^di$|mikrofon/],
 ['ph',/48|phantom/],['st',/stativ|stand|halter/],['sb',/stagebox|^box$|rack|stage ?box/],['fq',/freq/],['nt',/notiz|bemerkung|note|kommentar|insert|info/],['x',/bühne x|buehne x|^x \(m\)$|^x$/],['y',/bühne y|buehne y|^y \(m\)$|^y$/],['rot',/richtung|rotation|winkel/],['loc',/^ort$|location|position/]];
const GNAME=Object.fromEntries(Object.entries(GRP).map(([k,g])=>[nrm(g[0]),k]));
let LASTMIC=null;
function importSignals(buf,fname){const X=window.XLSX;if(!X){toast('Excel-Bibliothek nicht geladen');return}
 const wb=readWb(buf);const SC=scanWorkbook(wb);
 if(!SC.inp.recs.length&&!SC.out.recs.length){toast('Keine Inputs/Outputs erkannt – Spalten oder Zeilen z. B. „Input“, „Quelle“, „Mikrofon“, „Output“');return}
 if(!SC.inp.recs.length){const o=outsFromRecs(SC.out.recs);S.mic.outs=o;S.mic.qsel=null;S.mic.tab='out';renderMicPanel();toast(o.length+' Outputs aus „'+SC.out.src+'“ importiert (keine Inputs gefunden)');return}
 const M=S.mic,{W,D}=stgDim();LASTMIC=JSON.parse(JSON.stringify(M));
 const val=(r,k)=>String(r[k]??'').trim();const out=[];let unk=0;const sbN={};
 SC.inp.recs.forEach(r=>{const n=val(r,'n'),mt=val(r,'m');if(!n&&!mt)return;if(/^summe|^total/i.test(n))return;
  const gm=guessMic(mt,n);  const m=mic(gm.id);const gtxt=nrm(val(r,'g'));const g=GNAME[gtxt]||Object.keys(GRP).find(k=>nrm(GRP[k][0]).startsWith(gtxt)&&gtxt)||guessGrp(n,gm.id);
  const phv=val(r,'ph').toLowerCase();const ph=phv?(/^(ja|j|x|yes|y|1|48|48v|on|an|true)$/.test(phv)?1:0):(m.ph?1:0);
  const stv=val(r,'st').toLowerCase();const st=!stv?m.st:/gro|tall|high|galgen gr/.test(stv)?'groß':/klein|short|low|kurz/.test(stv)?'klein':/klemm|clamp|clip/.test(stv)?'Klemme':/tisch|pult|desk|table/.test(stv)?'Tisch/Pult':/boden|floor/.test(stv)?'Boden':/^(-|–|kein|none|nein|0)$/.test(stv)?'–':'groß';
  const sbv=val(r,'sb'),locv=val(r,'loc');const foh=/foh|regie|funk-?rack/i.test(sbv)||/foh/i.test(locv);
  const c={id:uid(),_no:parseInt(val(r,'ch').replace(/\D+/g,''),10),n:n||mt,g,m:gm.id,mx:mt&&!gm.ok?mt:'',lx:NaN,ly:NaN,rot:0,st,ph,sb:'auto',loc:foh?'foh':'stage',fq:val(r,'fq'),nt:val(r,'nt'),inp:NaN};
  const inp=parseInt(val(r,'inp'),10);if(isFinite(inp))c.inp=inp;
  if(sbv&&!foh){sbN[sbv]=Math.max(sbN[sbv]||0,isFinite(inp)?inp:0);c._sb=sbv}
  const xv=parseFloat(val(r,'x').replace(',','.')),yv=parseFloat(val(r,'y').replace(',','.')),rv=parseFloat(val(r,'rot').replace(',','.'));if(isFinite(xv)&&isFinite(yv)){c.lx=xv;c.ly=yv}if(isFinite(rv))c.rot=rv;
  if(!foh&&!sbv&&g==='pb'&&/playback|video|zuspiel/i.test(n))c.loc='foh';
  if(mt&&gm.raw)unk++;out.push(c)});
 if(!out.length){toast('Keine Kanäle gefunden');LASTMIC=null;return}
 if(out.filter(c=>Number.isFinite(c._no)).length>=out.length*0.6)out.sort((a,b)=>(Number.isFinite(a._no)?a._no:1e9)-(Number.isFinite(b._no)?b._no:1e9));out.forEach(c=>delete c._no);
 // Stageboxen
 const names=Object.keys(sbN);const SIZES=[8,12,16,24,32,48,64];
 if(names.length){M.sb=names.map((nm,i)=>{const cnt=out.filter(c=>c._sb===nm).length,need=Math.max(cnt,sbN[nm]);return {id:'SB'+(i+1),n:nm,ins:SIZES.find(s=>s>=need)||64,lx:snap(W*(0.93-i*0.18)),ly:snap(D*0.95)}});out.forEach(c=>{if(c._sb){c.sb='SB'+(names.indexOf(c._sb)+1)}delete c._sb})}
 else{const st=out.filter(c=>c.loc!=='foh').length;M.sb=[{id:'SB1',n:'Stagebox 1',ins:SIZES.find(s=>s>=st)||64,lx:snap(W*0.93),ly:snap(D*0.95)}];out.forEach(c=>delete c._sb)}
 // Positionen nach Gruppe
 const ZN={drums:[0.5,0.8],bass:[0.22,0.66],git:[0.78,0.66],keys:[0.14,0.42],vox:[0.5,0.16],brass:[0.82,0.42],speech:[0.82,0.18],pb:[0.92,0.9],amb:[0.5,0.03]};
 Object.keys(ZN).forEach(g=>{const L=out.filter(c=>c.g===g&&!isFinite(c.lx));const cols=Math.max(1,Math.ceil(Math.sqrt(L.length*1.6)));L.forEach((c,i)=>{const col=i%cols,row=Math.floor(i/cols);c.lx=snap(clamp(ZN[g][0]*W+(col-(cols-1)/2)*0.75,0.3,W-0.3));c.ly=snap(clamp(ZN[g][1]*D-row*0.6,0.1,D-0.2))})});
 out.forEach(c=>{if(!isFinite(c.lx)){c.lx=snap(W/2);c.ly=snap(D/2)}});
 M.ch=out;M.obj=[];if(out.filter(c=>c.g==='drums').length>=3)M.obj.push({id:uid(),k:'riser',n:'Drumriser',w:2.5,d:2,lx:snap(0.5*W),ly:snap(0.8*D)});
 let nO=0;if(SC.out.recs.length){const o=outsFromRecs(SC.out.recs);if(o.length){M.outs=o;nO=o.length;M.qsel=null}}
 M.preset='import';M.sel=null;M.osel=null;M.src=fname;renderMicPanel();
 toast(out.length+' Inputs aus „'+SC.inp.src+'“'+(nO?' und '+nO+' Outputs aus „'+SC.out.src+'“':'')+' importiert'+(SC.inp.mics?' · '+SC.inp.mics+' Mikrofone erkannt':'')+(unk?' · '+unk+' unbekannte(s) Mikrofon(e) – Originalname bleibt erhalten':''));
}
/* ---------- Tabellen-Scanner: sucht „Input“/„Output“ in Zeilen und Spalten ---------- */
const hnorm=v=>String(v??'').trim().toLowerCase().replace(/[:.\s]+$/,'').replace(/\s+/g,' ');
const IN_A=/^(inputs?|input ?-?liste|input ?list|inputs? ?\/ ?kan(ä|a)le|eing(ä|ae)nge|eingangsliste|kanalliste|kan(ä|a)le|channel ?list|channels|signalliste|signal ?list|input ?patch|inputs? ?stage)$/;
const OUT_A=/^(outputs?|output ?-?liste|output ?list|ausg(ä|ae)nge|ausgangsliste|outs|output ?patch|outputs? ?stage|monitor ?-?(liste|mixe|wege)|mixe|wege)$/;
const anchorKind=v=>{const h=hnorm(v);return !h?null:IN_A.test(h)?'in':OUT_A.test(h)?'out':null};
const isNumTxt=v=>/^(ch|in|input|kanal|kan|out|output|nr|no|#|aux|mix)?\s*[.:#-]?\s*\d{1,3}\s*\.?$/i.test(String(v).trim());
const SIGV=/kick|\bbd\b|snare|\bsn\b|\bsd\b|tom|floor|hi.?hat|\bhh\b|over ?head|\boh\b|ride|crash|cymbal|china|\bbass|\bbs\b|git|gtr|guitar|keys?\b|kbd|piano|fl(ü|ue)gel|synth|organ|orgel|rhodes|wurli|hammond|leslie|vox|voc|vocal|gesang|s(ä|ae)nger|lead|\bbv\b|backing|chor|choir|sax|trp|trumpet|trompete|posaune|trombone|\bhorn|brass|bl(ä|ae)ser|fl(ö|oe)te|flute|violin|geige|viola|cello|kontrabass|harfe|harp|perc|conga|bongo|cajon|shaker|timbal|glocken|vibra|marimba|playback|\bpb\b|laptop|notebook|video|zuspiel|click|track|atmo|ambien|audience|publikum|redner|podium|moderat|\bmod\b|headset|funk|wireless|talk ?back|\btb\b|\bdj\b|stream|spare|reserve|ansage|speech|sprache|\bmc\b|host|lectern|handmic|hand ?mic|hand ?funk|lav|ansteck|presenter|speaker \d|referent|diskussion|panel|q ?& ?a|saalmikro|saal|fx ?ret|return|tv|film|einspieler|musik|music|pc\b|mac\b|ipad|handy|phone|zoom|teams|skype|codec|telefon/i;
const isMicTxt=v=>{const g=guessMic(v,'');return !!(g.ok||g.sim)||/\b(sm|beta|e ?\d{3}|md ?\d{3}|km ?\d{3}|c ?\d{3,4}|re ?\d{2}|nt ?\d|tlm|u ?8\d|m ?88|m ?201|mkh|ksm|dpa|di|d\.i|di-?box|funk ?(hand|mic|mikro)?|wireless|headset|lavalier|kondensator|dynamisch|condenser|dynamic)\b/i.test(String(v))};
const isSigTxt=v=>SIGV.test(String(v))&&!isNumTxt(v);
const SKIND=n=>/^\s*outputs?\b|outputliste|output ?list|ausg(ä|ae)ng|monitor ?liste/i.test(n)?'out':/^\s*inputs?\b|inputliste|input ?list|kanalliste|eing(ä|ae)ng|signalliste|channel ?list/i.test(n)?'in':null;
const SEXCL=/patch|material|funk|(ü|ue)bersicht|system|endstufe|verst(ä|ae)rker|lautsprecher|gewicht|fl(ä|ae)che|splay|backline|kontakt|catering|hotel|zeitplan|ablauf/i;
function keyHits(cells,KEYS){let n=0;cells.forEach(v=>{const h=hnorm(v);if(h&&!anchorKind(h)&&h.length<40&&KEYS.some(([,re])=>re.test(h)))n++});return n}
function vTable(G,hr,c0,kind){const row=G[hr]||[];const W=Math.max(row.length,...G.slice(hr+1,hr+10).map(r=>(r||[]).length));
 const colHas=c=>{for(let r=hr+1;r<Math.min(G.length,hr+8);r++)if((G[r]||[])[c])return true;return false};
 let a=c0,b=c0;
 for(let c=c0-1;c>=0;c--){if(anchorKind(row[c])){break}if(!(row[c]||colHas(c)))break;a=c}
 if(a<c0){for(let c=a-1;c>=0;c--){if(!(row[c]||colHas(c)))break;if(anchorKind(row[c])){a=c0;break}}} // angrenzender anderer Block → Anker ist erste Spalte
 for(let c=c0+1;c<W;c++){if(anchorKind(row[c]))break;if(!(row[c]||colHas(c)))break;b=c}
 const rows=[];let empty=0,end=hr;
 for(let r=hr+1;r<G.length;r++){const cells=Array.from({length:b-a+1},(_,i)=>(G[r]||[])[a+i]||'');
  if(!cells.some(Boolean)){if(++empty>=2)break;continue}
  if(cells.some(v=>anchorKind(v)))break;
  const H=KEYS_OF(kind);if(r>hr+1&&keyHits(cells,H)>=3)break; // neue Kopfzeile = neuer Block
  empty=0;rows.push(cells);end=r}
 return {head:Array.from({length:b-a+1},(_,i)=>row[a+i]||''),rows,anchor:c0-a,reg:[hr,a,end,b]}}
function hTable(G,r0,c0){const lab=r=>(G[r]||[])[c0]||'',right=r=>(G[r]||[]).slice(c0+1,c0+8).some(Boolean);let t=r0,u=r0;
 while(t-1>=0&&lab(t-1)&&!anchorKind(lab(t-1))&&right(t-1))t--;
 while(u+1<G.length&&lab(u+1)&&!anchorKind(lab(u+1))&&!isNumTxt(lab(u+1)))u++;
 let e=c0,gap=0;for(let c=c0+1;c<c0+400;c++){let any=false,stop=false;for(let r=t;r<=u;r++){const v=(G[r]||[])[c];if(v){if(anchorKind(v)){stop=true;break}any=true}}if(stop)break;if(any){e=c;gap=0}else if(++gap>=2)break}
 const head=[],rows=[];for(let r=t;r<=u;r++)head.push(lab(r));
 for(let c=c0+1;c<=e;c++){const v=[];for(let r=t;r<=u;r++)v.push((G[r]||[])[c]||'');if(v.some(Boolean))rows.push(v)}
 return {head,rows,anchor:r0-t,reg:[t,c0,u,e]}}
const KEYS_OF=k=>k==='in'?HKEYS:OKEYS;
function anchorTable(G,r,c,kind){const K=KEYS_OF(kind),row=G[r]||[];
 const seg=[];for(let i=c+1;i<Math.min(row.length,c+16);i++){if(anchorKind(row[i]))break;seg.push(row[i])}
 const rowK=keyHits(seg,K);let colK=0;for(let i=Math.max(0,r-3);i<r+9;i++)if(i!==r){const v=(G[i]||[])[c];if(v&&!anchorKind(v)&&keyHits([v],K)&&(G[i]||[]).slice(c+1,c+6).some(Boolean))colK++}
 const R=seg.slice(0,6).filter(Boolean),B=G.slice(r+1,r+7).map(x=>(x||[])[c]).filter(Boolean);
 const fr=(L,f)=>L.length?L.filter(f).length/L.length:0;
 if(rowK>=1&&rowK>=colK)return vTable(G,r,c,kind);
 if(colK>=1&&R.length)return hTable(G,r,c);
 if(!R.length){for(let h=r+1;h<=Math.min(G.length-1,r+3);h++){const cells=(G[h]||[]).slice(Math.max(0,c-1),c+16);if(keyHits(cells,K)>=2||cells.some(v=>anchorKind(v)===kind)){const off=Math.max(0,c-1);let c1=off+cells.findIndex(v=>v);const T=vTable(G,h,c1,kind);T.anchor=-1;T.reg[0]=r;return T}}
  if(B.length)return vTable(G,r,c,kind);return null}
 if(!B.length)return hTable(G,r,c);
 return fr(R,v=>isNumTxt(v)||isSigTxt(v)||isMicTxt(v))>=0.6&&fr(B,isNumTxt)<0.6&&!B.some(v=>isSigTxt(v))?hTable(G,r,c):vTable(G,r,c,kind)}
function tableRecs(T,kind){if(!T||!T.rows.length)return [];const K=KEYS_OF(kind),map={};
 T.head.forEach((h,i)=>{const t=hnorm(h);if(!t)return;let k=null;
  if(i===T.anchor||anchorKind(t)===kind)k=kind==='in'?'inp':'no';else for(const [kk,re] of K)if(re.test(t)&&map[kk]==null){k=kk;break}
  if(k&&map[k]==null)map[k]=i});
 const colv=i=>T.rows.map(r=>r[i]).filter(Boolean),frac=(i,f)=>{const v=colv(i);return v.length?v.filter(f).length/v.length:0};
 if(kind==='in'&&map.inp!=null){const i=map.inp;delete map.inp;if(frac(i,isNumTxt)>=0.6){if(map.ch==null)map.ch=i;else map.inp=i}else if(map.n==null&&frac(i,isMicTxt)<0.5)map.n=i;else if(map.m==null)map.m=i;else if(map.n==null)map.n=i}
 if(kind==='out'&&map.no!=null&&frac(map.no,isNumTxt)<0.6){if(map.n==null)map.n=map.no;delete map.no}
 // Spalten ohne passende Überschrift nach Inhalt zuordnen
 const taken=()=>new Set(Object.values(map));
 const pick=(k,f,min,also)=>{if(map[k]!=null)return;let bi=-1,bs=min;T.head.forEach((h,i)=>{if(taken().has(i)&&!(also&&also.includes(Object.keys(map).find(q=>map[q]===i))))return;const s=frac(i,f);if(s>bs){bs=s;bi=i}});if(bi>=0){const old=Object.keys(map).find(q=>map[q]===bi);if(old)delete map[old];map[k]=bi}};
 if(kind==='in'){pick('m',v=>isMicTxt(v)&&!isSigTxt(v)||(guessMic(v,'').ok),0.45,['nt','g']);pick('n',isSigTxt,0.35,['nt','g']);pick('ch',isNumTxt,0.7);pick('n',v=>!isNumTxt(v),0.8)}
 else{pick('n',v=>guessOutTyp(v)!=='other'&&!isNumTxt(v),0.35,['nt']);pick('no',isNumTxt,0.7);pick('n',v=>!isNumTxt(v),0.8)}
 if(kind==='in'&&map.n==null&&map.m==null)return [];if(kind==='out'&&map.n==null&&map.t==null)return [];
 const recs=[];T.rows.forEach(r=>{const o={};for(const k in map)o[k]=String(r[map[k]]??'').trim();
  if(kind==='in'){if(!o.n&&!o.m)return;if(o.n&&anchorKind(o.n))return;if(o.n&&!o.m&&isNumTxt(o.n))return}else{if(!o.n&&!o.t)return}
  recs.push(o)});return recs}
function freeScan(G){const recs=[];G.forEach(row=>{let n='',m='',ch='';(row||[]).forEach(v=>{if(!v)return;const g=guessMic(v,'');if(!m&&(g.ok||g.sim)&&!SIGV.test(v))m=v;else if(!n&&isSigTxt(v)&&v.length<40)n=v;else if(!ch&&isNumTxt(v))ch=v});if(n||m)recs.push({n,m,ch})});return recs.length>=3?recs:[]}
function scanWorkbook(wb){const X=window.XLSX,T=[];
 wb.SheetNames.forEach(sn=>{const G=X.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:'',raw:false,blankrows:true}).map(r=>(r||[]).map(v=>String(v??'').trim()));const sk=SKIND(sn),regs=[];
  const inReg=(r,c)=>regs.some(([r1,c1,r2,c2])=>r>=r1&&r<=r2&&c>=c1&&c<=c2);
  const add=(Tb,kind,anch)=>{if(!Tb)return;regs.push(Tb.reg);const recs=tableRecs(Tb,kind);if(recs.length)T.push({sn,sk,kind,anch,recs,pos:Tb.reg[0]*1000+Tb.reg[1]})};
  G.forEach((row,r)=>{row.forEach((v,c)=>{if(!v||inReg(r,c))return;const k=anchorKind(v);if(k)add(anchorTable(G,r,c,k),k,1)});
   if(row.some((v,c)=>v&&inReg(r,c)))return;
   const kind=sk||'in',K=KEYS_OF(kind);if(keyHits(row,K)>=2){const c0=row.findIndex((v,c)=>v&&keyHits([v],K));const Tb=vTable(G,r,c0,kind);const hm=Tb.head.map(hnorm);if(kind==='out'||hm.some(h=>HKEYS.find(([k])=>k==='n')[1].test(h)||HKEYS.find(([k])=>k==='m')[1].test(h)))add(Tb,kind,0)}});
  if(!T.some(t=>t.sn===sn&&t.kind==='in')&&sk!=='out'){const f=freeScan(G);if(f.length)T.push({sn,sk,kind:'in',anch:0,free:1,recs:f,pos:0})}});
 const choose=kind=>{let L=T.filter(t=>t.kind===kind&&!(t.free&&T.some(q=>q.kind===kind&&!q.free)));if(!L.length)return {recs:[],src:''};
  const named=L.filter(t=>t.sk===kind);if(named.length)L=named;else{const ok=L.filter(t=>!SEXCL.test(t.sn)&&t.sk!==(kind==='in'?'out':'in'));if(ok.length)L=ok}
  const by={};L.forEach(t=>{(by[t.sn]=by[t.sn]||[]).push(t)});
  const sc=ts=>ts.reduce((a,t)=>a+t.recs.length+(t.anch?5:0),0);const best=Object.keys(by).sort((a,b)=>sc(by[b])-sc(by[a]))[0];
  let ts=by[best];if(ts.some(t=>t.anch))ts=ts.filter(t=>t.anch);ts.sort((a,b)=>a.pos-b.pos);
  const recs=ts.flatMap(t=>t.recs);return {recs,src:best,mics:kind==='in'?recs.filter(r=>r.m&&(guessMic(r.m,'').ok||guessMic(r.m,'').sim)).length:0}};
 return {inp:choose('in'),out:choose('out')}}
function sigSheets(X,wb,title,dt){const P=patch(),Mt=material(P),M=S.mic;
 const sheet=(name,head,rows,cols)=>{const aoa=[[title+' – '+name],['btl · Make some Noise! · Signale · '+dt],[],head,...rows];const ws=X.utils.aoa_to_sheet(aoa);ws['!cols']=cols.map(w=>({wch:w}));ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:head.length-1}}];if(rows.length)ws['!autofilter']={ref:X.utils.encode_range({s:{r:3,c:0},e:{r:3+rows.length,c:head.length-1}})};X.utils.book_append_sheet(wb,ws,name)};
 sheet('Input',MHEAD,micRows(),[7,24,16,32,13,20,6,12,18,7,10,16,30,8,10,10,10,10]);
 sheet('Output',OHEAD,outRows(),[8,26,20,18,20,8,30]);
 sheet('Stagebox-Patch',['Stagebox','Input','Pultkanal','Quelle','Mikrofon / DI','48 V'],patchRows(P),[18,7,10,24,32,6]);
 sheet('Materialliste',['Kategorie','Artikel','Anzahl'],Mt.L.map(r=>[r.cat,r.n,r.c]),[20,40,9]);
 const rf=M.ch.filter(c=>mic(c.m).t==='rf');sheet('Funk',['Kanal','Quelle','Sender / Mikrofon','Art','Frequenz','Notiz'],rf.map(c=>[M.ch.indexOf(c)+1,c.n,c.mx||mic(c.m).m,mic(c.m).rf,c.fq||'',c.nt||'']),[7,24,34,8,16,30])}
function exportSignalsXlsx(){const X=window.XLSX;if(!X){exportMicCsv();return}const title=S.proj?.name||'Signalliste',dt=new Date().toLocaleDateString('de-DE'),wb=X.utils.book_new();sigSheets(X,wb,title,dt);
 const out=X.write(wb,{bookType:'xlsx',type:'array'});download('Signale_'+title.replace(/[^\wäöüÄÖÜß -]/g,'')+'.xlsx',new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));toast('Signalliste als Excel exportiert')}
function exportSignalTemplate(){const X=window.XLSX;if(!X){toast('Excel-Bibliothek nicht geladen');return}const wb=X.utils.book_new();
 const ex=[[1,'Kick In','Drums','Shure Beta 91A','','','ja','','Stagebox 1',1,'','','','Bühne','','',''],[2,'Snare Top','Drums','Shure SM57','','','','klein','Stagebox 1',2,'','','Gate','Bühne','','',''],[3,'Lead Vocal','Gesang','Shure ULXD2 / Beta 58A','','','','','FOH','','','606,250 MHz','','FOH','','',''],[4,'Keys L','Keys','Radial ProD2','','','','','Stagebox 1',3,'','','','Bühne','','',''],[5,'Playback L','Playback / Zuspieler','Line direkt (XLR)','','','','','FOH','','','','','FOH','','','']];
 const ws=X.utils.aoa_to_sheet([['Signalliste – Vorlage'],['Pflicht: Quelle. Mikrofon frei als Text (z. B. SM58, e604, DI, Funk). Stagebox-Name legt Boxen an, „FOH“ = an der Regie. Bühne x/y optional (m, links→rechts / vorn→hinten).'],[],MHEAD,...ex]);ws['!cols']=[7,24,16,32,13,20,6,12,18,7,10,16,30,8,10,10,10].map(w=>({wch:w}));X.utils.book_append_sheet(wb,ws,'Input');
 const wo=X.utils.aoa_to_sheet([['Outputliste – Vorlage'],['Typ wird aus Typ oder Name erkannt: Main, Sub, Delay, Frontfill, Fill, Wedge/Monitor, In-Ear, Sidefill, Stream, Aufnahme, Dolmetscher.'],[],OHEAD,[1,'Main L','Main / PA','','Stagebox 1','',''],[2,'Main R','Main / PA','','Stagebox 1','',''],[3,'Sub','Sub','','Stagebox 1','',''],[4,'Monitor 1 Vocal','Monitor-Wedge','Mix 1','Stagebox 1','',''],[5,'IEM Keys L','In-Ear','Mix 2','FOH','','']]);wo['!cols']=[8,26,20,18,20,8,30].map(w=>({wch:w}));X.utils.book_append_sheet(wb,wo,'Output');
 const out=X.write(wb,{bookType:'xlsx',type:'array'});download('Signalliste_Vorlage.xlsx',new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));toast('Vorlage heruntergeladen')}

/* ================= HINTERGRUNDPLAN (PDF / Bild) ================= */
let PLANIMG=null,PDFDOC=null;
const PDFJS='lib/pdfjs-6.5.438/';let PDFLIB=null; // PDF.js lokal, Bibliothek und Worker in derselben Version
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Laden fehlgeschlagen: '+src));document.head.appendChild(s)})}
async function pdfLib(){if(PDFLIB)return PDFLIB;const u=f=>new URL(PDFJS+f,document.baseURI).href;const lib=await import(u('pdf.min.js'));lib.GlobalWorkerOptions.workerSrc=u('pdf.worker.min.js');if(lib.version!=='6.5.438')throw new Error('PDF.js-Version stimmt nicht');return PDFLIB=lib}
function setPlanImg(url,keep){if(!okDataImg(url)){toast('Bild konnte nicht übernommen werden');return}const im=new Image();im.onload=()=>{PLANIMG=im;const p=S.plan;p.ar=im.height/im.width;if(!keep){p.on=true;p.w=S.room.W;p.x=0;p.y=0;p.rot=0}try{localStorage.setItem('noise.plan',url)}catch(e){toast('Plan zu groß zum Speichern – bleibt bis zum Neuladen der Seite')}renderPanel()};im.src=url}
async function renderPdfPage(){const p=S.plan,pg=await PDFDOC.getPage(clamp(p.page|0,1,PDFDOC.numPages));const v1=pg.getViewport({scale:1});const sc=Math.min(4,2600/Math.max(v1.width,v1.height));const v=pg.getViewport({scale:sc});
 const c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;
 p.mmW=v1.width*25.4/72;p.mmH=v1.height*25.4/72;return c.toDataURL('image/jpeg',0.86)}
async function loadPlanFile(f){const p=S.plan;
 try{const kind=await sniff(f);if(kind==='pdf')checkSize(f,LIM.pdf,'PDF');else if(['png','jpeg','webp'].includes(kind))checkSize(f,LIM.img,'Bild');else throw new Error('nur PDF, PNG, JPG oder WebP');p.name=tStr(f.name,200);
  if(kind==='pdf'){toast('PDF wird gelesen …');const lib=await pdfLib();if(PDFDOC){try{PDFDOC.destroy()}catch(e2){}}PDFDOC=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false,enableXfa:false,maxImageSize:64e6,stopAtErrors:false}).promise;if(PDFDOC.numPages>2000)throw new Error('PDF hat zu viele Seiten');p.pages=PDFDOC.numPages;p.page=1;setPlanImg(await renderPdfPage(),false);toast('Plan geladen'+(p.pages>1?' · Seite 1 von '+p.pages:''))}
  else{p.mmW=0;p.pages=1;const rd=new FileReader();rd.onload=()=>setPlanImg(rd.result,false);rd.onerror=()=>toast('Bild konnte nicht gelesen werden');rd.readAsDataURL(f)}}catch(e){console.error(e);toast('Plan konnte nicht gelesen werden: '+tStr(e&&e.message||e,160))}}
function planBox(){const p=S.plan,h=p.w*(p.ar||0.7),r90=+p.rot===90||+p.rot===270;return {w:p.w,h,bw:r90?h:p.w,bh:r90?p.w:h}}
function drawPlan(x,X,Y,sc){const p=S.plan;if(!PLANIMG||!p.on)return;const b=planBox();x.save();x.globalAlpha=p.op;x.translate(X(p.x+b.bw/2),Y(p.y+b.bh/2));x.rotate(p.rot*D2R);x.drawImage(PLANIMG,-b.w*sc/2,-b.h*sc/2,b.w*sc,b.h*sc);x.restore()}
function planPanel(){const p=S.plan;const has=!!PLANIMG;
 return `<div class="sec"><h3>Hintergrundplan <small>PDF oder Bild</small></h3>
 <div class="row"><button class="btn sm pri" data-pact="up">${has?'Anderen Plan laden':'Plan hochladen (PDF/PNG/JPG)'}</button>${has?'<button class="btn sm" data-pact="del">Entfernen</button>':''}</div>
 ${has?`<p class="hint" style="margin-top:0">${esc(p.name||'Plan')}${p.mmW?' · '+fmt(p.mmW,0)+' × '+fmt(p.mmH,0)+' mm':''}</p>
 <label class="chk"><input type="checkbox" data-k="plan.on" ${p.on?'checked':''}> Plan unter der Simulation anzeigen</label>
 ${p.pages>1?`<label class="f"><span>Seite</span><input type="number" min="1" max="${p.pages}" step="1" data-pk="page" value="${p.page}"><em>/ ${p.pages}</em></label>`:''}
 ${p.mmW?`<label class="f"><span>Maßstab 1 :</span><input type="number" min="1" step="1" data-pk="scale" value="${p.scale||100}"><em></em></label><div class="row"><button class="btn sm" data-pact="scale">Maßstab anwenden</button></div>`:''}
 <label class="f"><span>Breite im Raum</span><input type="number" min="0.5" step="0.1" data-pk="w" value="${fmt(p.w,2).replace(/\./g,'').replace(',','.')}"><em>m</em></label>
 <label class="f"><span>Position x / y</span><div class="rng" style="grid-template-columns:1fr 1fr"><input type="number" step="0.1" data-pk="x" value="${p.x}" aria-label="x"><input type="number" step="0.1" data-pk="y" value="${p.y}" aria-label="y"></div><em>m</em></label>
 <div class="f"><span>Drehung</span><div class="seg" data-seg="plan.rot">${[0,90,180,270].map(r=>`<button type="button" data-v="${r}" class="${+p.rot===r?'on':''}">${r}°</button>`).join('')}</div><em></em></div>
 <label class="f"><span>Deckkraft Plan</span><div class="rng"><input type="range" min="0.1" max="1" step="0.05" data-k="plan.op" value="${p.op}"><input type="number" min="0.1" max="1" step="0.05" data-k="plan.op" value="${p.op}"></div><em></em></label>
 <label class="f"><span>Deckkraft Simulation</span><div class="rng"><input type="range" min="0" max="1" step="0.05" data-k="plan.sim" value="${p.sim}"><input type="number" min="0" max="1" step="0.05" data-k="plan.sim" value="${p.sim}"></div><em></em></label>
 <label class="chk"><input type="checkbox" data-k="plan.move" data-re ${p.move?'checked':''}> Plan mit der Maus verschieben</label>
 <div class="row"><button class="btn sm" data-pact="fit">Raum an Plan anpassen</button><button class="btn sm" data-pact="fitp">Plan an Raum anpassen</button></div>
 <p class="hint">Maßstab anwenden rechnet die Planbreite aus Papiermaß × Maßstab. Alternativ Breite eintragen oder „Plan an Raum anpassen“.</p>`:'<p class="hint">Grundriss der Location als PDF (erste Seite oder Seite wählbar) oder Bild hochladen – er liegt unter der Pegelsimulation und wird im Export mitgedruckt.</p>'}</div>`}
document.addEventListener('click',e=>{const a=e.target.closest('[data-pact]');if(!a)return;const p=S.plan,act=a.dataset.pact;
 if(act==='up')$('#planIn').click();
 else if(act==='del'){PLANIMG=null;PDFDOC=null;p.on=false;p.name='';p.mmW=0;try{localStorage.removeItem('noise.plan')}catch(e2){}renderPanel()}
 else if(act==='scale'&&p.mmW){p.w=Math.round(p.mmW*(p.scale||100)/10)/100;renderPanel()}
 else if(act==='fit'){const b=planBox();S.room.W=Math.round(b.bw*2)/2;S.room.D=Math.round(b.bh*2)/2;p.x=0;p.y=0;if(S.main.mode==='auto')buildMain(true);renderPanel();toast('Raum auf '+fmt(S.room.W,1)+' × '+fmt(S.room.D,1)+' m gesetzt')}
 else if(act==='fitp'){const r90=+p.rot===90||+p.rot===270;p.w=r90?S.room.D:S.room.W;p.x=0;p.y=0;renderPanel()}});
document.addEventListener('input',async e=>{const el=e.target;if(!el.dataset.pk)return;const p=S.plan,k=el.dataset.pk,v=+el.value;if(el.value===''||!isFinite(v))return;
 if(k==='page'){p.page=clamp(Math.round(v),1,p.pages||1);if(PDFDOC){setPlanImg(await renderPdfPage(),true)}return}
 p[k]=v;if(k!=='scale')refresh();save()});

/* ================= OUTPUTLISTE ================= */
const OUTT={main:['Main / PA','Stereo-/Mono-Bus','#DC325A'],sub:['Sub','Matrix / Aux','#2D2D7D'],delay:['Delay','Matrix','#8E306A'],ff:['Frontfill','Matrix','#e8a317'],fill:['Fill / Outfill','Matrix','#1eaadc'],wedge:['Monitor-Wedge','Mix','#2fa36b'],iem:['In-Ear','Mix','#5fd39a'],side:['Sidefill / Drumfill','Mix','#4fc38b'],stream:['Stream / Broadcast','Matrix','#7a8691'],rec:['Aufnahme','Matrix','#9aa4ae'],dol:['Dolmetscher','Matrix','#5b5bd6'],other:['Sonstiges','Mix','#3a3870']};
const OHEAD=['Output','Name','Typ','Mix / Bus','Stagebox','SB-Out','Notiz'];
function guessOutTyp(t){t=String(t||'').toLowerCase();
 if(/in.?ear|\biem\b|\bear\b|\bpsm\b/.test(t))return 'iem';if(/wedge|monitor|\bmon\b|floor|bodenmon/.test(t))return 'wedge';if(/side.?fill|drum.?fill/.test(t))return 'side';if(/front.?fill|\bff\b|lip.?fill/.test(t))return 'ff';
 if(/out.?fill|near.?fill|in.?fill|\bfill\b/.test(t))return 'fill';if(/delay/.test(t))return 'delay';if(/\bsub|\blfe\b|bass.?array/.test(t))return 'sub';if(/stream|broadcast|\bob\b|\btv\b|presse|press|video/.test(t))return 'stream';
 if(/\brec|aufnahme|record|multitrack|mitschnitt/.test(t))return 'rec';if(/dolmetsch|transl|interpret/.test(t))return 'dol';if(/main|\bpa\b|l\/r|links|rechts|\bleft|\bright|center|front|haupt|array|\btop/.test(t))return 'main';return 'other'}
const OKEYS=[['no',/^(outputs?|out|ausgang|ausgänge|nr|no|#|kanal|ch)\.?(\s*(nr|no|#))?$/],['sbo',/sb.?out|stagebox.?out|box.?out|rack.?out/],['n',/name|bezeichnung|ziel|destination|empf|beschreibung|description|signal|quelle|funktion|function/],['t',/^typ|type|^art$|lautsprecher|speaker|gerät|device/],['mix',/mix|bus|aux|send|matrix/],['sb',/stagebox|rack|^box$|stage ?box/],['nt',/notiz|bemerkung|note|kommentar|info/]];
function outsFromRecs(recs){const S2=S.mic.sb,out=[];const val=(r,k)=>String(r[k]??'').trim();
 recs.forEach(r=>{const n=val(r,'n')||val(r,'t')||(val(r,'no')?'Output '+val(r,'no'):'');if(!n||/^summe|^total/i.test(n))return;const sbv=val(r,'sb');const sb=S2.find(b=>nrm(b.n)===nrm(sbv)||nrm(b.id)===nrm(sbv));
  const no=parseInt(val(r,'no').replace(/\D+/g,''),10),sbo=parseInt(val(r,'sbo').replace(/\D+/g,''),10);
  out.push({id:uid(),no:Number.isFinite(no)?no:NaN,n,t:guessOutTyp(val(r,'t')+' '+n+' '+val(r,'mix')),mix:val(r,'mix'),sb:sb?sb.id:/foh|regie|pult|lokal|local/i.test(sbv)?'FOH':sbv,sbo:Number.isFinite(sbo)?sbo:NaN,nt:val(r,'nt')})});
 if(out.filter(o=>Number.isFinite(o.no)).length>=out.length*0.6)out.sort((a,b)=>(Number.isFinite(a.no)?a.no:1e9)-(Number.isFinite(b.no)?b.no:1e9));
 return out}
function outPatch(){const M=S.mic,res={},cnt={};(M.outs||[]).forEach(o=>{const b=M.sb.find(q=>q.id===o.sb);if(b){let n=Number.isFinite(o.sbo)?o.sbo:(cnt[b.id]=(cnt[b.id]||0)+1);if(Number.isFinite(o.sbo))cnt[b.id]=Math.max(cnt[b.id]||0,o.sbo);res[o.id]={where:b.n,out:n}}else res[o.id]={where:o.sb==='FOH'?'Pult lokal (FOH)':o.sb||'Pult lokal',out:Number.isFinite(o.sbo)?o.sbo:''}});return res}
function outRows(){const R=outPatch();return (S.mic.outs||[]).map((o,i)=>[i+1,o.n,OUTT[o.t][0],o.mix||OUTT[o.t][1],R[o.id].where,R[o.id].out,o.nt||''])}
function outsFromRoom(){const L=[],add=(n,t)=>L.push({id:uid(),no:NaN,n,t,mix:'',sb:'',sbo:NaN,nt:''});
 S.spk.filter(s=>s.role==='main').forEach(s=>add(s.lbl||'Main','main'));if(S.spk.some(s=>s.role==='sub'))add('Sub','sub');
 [...new Set(S.spk.filter(s=>s.role==='dl').map(s=>(s.lbl||'Delay').split('.')[0]))].forEach(n=>add(n,'delay'));if(S.spk.some(s=>s.role==='ff'))add('Frontfill','ff');if(S.spk.some(s=>s.role==='fill'))add('Fill','fill');
 S.spk.filter(s=>s.role==='mon').forEach((s,i)=>add(s.lbl||'Monitor '+(i+1),'wedge'));for(let i=1;i<=(+S.sys.iem||0);i++){add('In-Ear '+i+' L','iem');add('In-Ear '+i+' R','iem')}
 if(S.sys.stream){add('Stream L','stream');add('Stream R','stream')}if(S.sys.rec){add('Aufnahme L','rec');add('Aufnahme R','rec')}if(S.sys.dol)add('Dolmetscher','dol');return L}
function outPanel(){const M=S.mic,O=M.outs||[],q=O.find(o=>o.id===M.qsel),R=outPatch();
 return `<div class="sec"><h3>Outputliste <small>${O.length}</small></h3>
  <div class="row"><button class="btn sm pri" data-oact="room">Aus Raum &amp; Beschallung übernehmen</button><button class="btn sm" data-oact="add">+ Output</button><button class="btn sm" data-oact="clear">Liste leeren</button></div>
  <p class="hint">Beim Excel-Import (Tab Input) werden Output-Blöcke automatisch mitgelesen – als eigenes Blatt oder als Bereich „Output“ / „Ausgänge“ auf demselben Blatt (z. B. Output, Name, Typ, Mix/Bus, Stagebox, SB-Out, Notiz).</p>
  <div class="clist">${O.map((o,i)=>`<div class="crow ${o.id===M.qsel?'on':''}" data-qsel="${o.id}"><b>${i+1}</b><i style="background:${OUTT[o.t][2]}"></i><span><strong>${esc(o.n)}</strong><small>${OUTT[o.t][0]} · ${esc(o.mix||OUTT[o.t][1])} · ${esc(R[o.id].where)}${R[o.id].out?'/'+R[o.id].out:''}</small></span><button class="btn sm" data-qup="${i}" aria-label="nach oben">▲</button><button class="btn sm" data-qdn="${i}" aria-label="nach unten">▼</button></div>`).join('')||'<p class="hint">Noch keine Outputs.</p>'}</div></div>
 ${q?`<div class="sec"><h3>Output ${O.indexOf(q)+1} <small>${esc(q.n)}</small></h3>
  <label class="f"><span>Name</span><input type="text" data-ok="n" value="${esc(q.n)}"><em></em></label>
  <label class="f"><span>Typ</span><select data-ok="t">${Object.entries(OUTT).map(([k,v])=>`<option value="${k}" ${q.t===k?'selected':''}>${v[0]}</option>`).join('')}</select><em></em></label>
  <label class="f"><span>Mix / Bus</span><input type="text" data-ok="mix" value="${esc(q.mix)}" placeholder="${OUTT[q.t][1]}"><em></em></label>
  <label class="f"><span>Stagebox</span><select data-ok="sb"><option value="" ${!q.sb?'selected':''}>Pult lokal</option><option value="FOH" ${q.sb==='FOH'?'selected':''}>FOH</option>${M.sb.map(b=>`<option value="${b.id}" ${q.sb===b.id?'selected':''}>${esc(b.n)}</option>`).join('')}${q.sb&&q.sb!=='FOH'&&!M.sb.some(b=>b.id===q.sb)?`<option value="${esc(q.sb)}" selected>${esc(q.sb)}</option>`:''}</select><em></em></label>
  <label class="f"><span>SB-Out</span><input type="number" min="1" step="1" data-ok="sbo" value="${Number.isFinite(q.sbo)?q.sbo:''}" placeholder="auto"><em></em></label>
  <label class="f"><span>Notiz</span><input type="text" data-ok="nt" value="${esc(q.nt)}"><em></em></label>
  <div class="row"><button class="btn sm" data-oact="dup">Duplizieren</button><button class="btn sm" data-oact="del">Löschen</button></div></div>`:''}`}
function outTable(){const O=S.mic.outs||[];return `<div class="sum"><b>Outputliste</b><span>${O.length} Outputs</span><span class="sp"></span><button class="btn sm" data-mact="sigx">Excel exportieren</button></div>
 <table><thead><tr>${OHEAD.map((h,i)=>`<th class="${i===0||i===5?'n':''}">${h}</th>`).join('')}</tr></thead><tbody>${outRows().map((r,i)=>`<tr class="click ${O[i].id===S.mic.qsel?'cur':''}" data-qsel="${O[i].id}"><td class="n">${r[0]}</td><td><i class="dot" style="background:${OUTT[O[i].t][2]}"></i>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td>${esc(r[4])}</td><td class="n">${r[5]}</td><td>${esc(r[6])}</td></tr>`).join('')||'<tr><td colspan="7">Noch keine Outputs – „Aus Raum & Beschallung übernehmen“ oder Excel importieren.</td></tr>'}</tbody></table>`}
function outTiles(){const O=S.mic.outs||[],R=outPatch();if(!O.length)return '';return `<div class="vh" style="margin-top:18px">Outputs</div><div class="mtiles">${O.map((o,i)=>`<button class="mt ${o.id===S.mic.qsel?'on':''}" data-qsel="${o.id}" style="--gc:${OUTT[o.t][2]}"><b>${i+1}</b><strong>${esc(o.n)}</strong><span>${OUTT[o.t][0]}</span><em><i>${esc(o.mix||OUTT[o.t][1])}</i>${R[o.id].out?`<i>${esc(R[o.id].where)}/${R[o.id].out}</i>`:''}</em></button>`).join('')}</div>`}
document.addEventListener('click',e=>{if(S.mode!=='mic')return;const M=S.mic;M.outs=M.outs||[];
 const qs=e.target.closest('[data-qsel]');if(qs&&!e.target.closest('[data-qup],[data-qdn]')){M.qsel=qs.dataset.qsel;M.tab='out';renderMicPanel();return}
 const up=e.target.closest('[data-qup]');if(up){const i=+up.dataset.qup;if(i>0){[M.outs[i-1],M.outs[i]]=[M.outs[i],M.outs[i-1]];renderMicPanel()}return}
 const dn=e.target.closest('[data-qdn]');if(dn){const i=+dn.dataset.qdn;if(i<M.outs.length-1){[M.outs[i+1],M.outs[i]]=[M.outs[i],M.outs[i+1]];renderMicPanel()}return}
 const a=e.target.closest('[data-oact]');if(!a)return;const q=M.outs.find(o=>o.id===M.qsel);
 switch(a.dataset.oact){case 'room':M.outs=outsFromRoom();M.qsel=null;toast(M.outs.length+' Outputs aus Raum & Beschallung übernommen');break;
  case 'add':{const n={id:uid(),no:NaN,n:'Output '+(M.outs.length+1),t:'wedge',mix:'',sb:'',sbo:NaN,nt:''};M.outs.push(n);M.qsel=n.id;break}
  case 'clear':M.outs=[];M.qsel=null;break;
  case 'dup':if(q){const n={...q,id:uid(),n:q.n+' 2',sbo:NaN};M.outs.splice(M.outs.indexOf(q)+1,0,n);M.qsel=n.id}break;
  case 'del':if(q){M.outs=M.outs.filter(o=>o!==q);M.qsel=null}break}
 renderMicPanel()});
document.addEventListener('input',e=>{if(S.mode!=='mic'||!e.target.dataset.ok)return;const el=e.target,M=S.mic,q=(M.outs||[]).find(o=>o.id===M.qsel);if(!q)return;const k=el.dataset.ok;
 if(k==='sbo'){q.sbo=el.value===''?NaN:Math.max(1,Math.round(+el.value))}else q[k]=el.value;if(k==='t'||k==='sb'){renderMicPanel();return}refreshMic()},true);

$('#planIn').addEventListener('change',e=>{const f=e.target.files[0];if(f)loadPlanFile(f);e.target.value=''});
$('#sigIn').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const kind=await sniff(f);if(!['zip','cfb','text'].includes(kind))throw new Error('keine Excel-, ODS- oder CSV-Datei');checkSize(f,kind==='text'?LIM.csv:LIM.xlsx,'Datei');importSignals(await f.arrayBuffer(),tStr(f.name,200));resanitize()}catch(err){console.error(err);toast('Datei konnte nicht gelesen werden: '+tStr(err&&err.message||err,160))}});
/* ================= RICHTCHARAKTERISTIK: Mikrofone & Lautsprecher ================= */
const PFREQ=[63,125,250,500,1000,2000,4000,8000,16000],SFREQ=[31,40,50,63,80,100,125,160];
const fList=P=>spkP(P.spk).t==='sub'?SFREQ:PFREQ;
const fHz=f=>f>=1000?(f/1000).toString().replace('.',',')+' k':String(f);
const dbv=x=>20*lg(Math.max(x,1e-3));
const PATS={omni:['Kugel',1,'#c9d1d9','Atmo, Chor, Headset/Lavalier, Messung – kein Nahbesprechungseffekt, keine Unterdrückung von hinten'],
 wide:['Breite Niere',0.7,'#1eaadc','Flügel, Chor, Ensemble – natürlicher Klang, wenig Nahbesprechungseffekt'],
 card:['Niere',0.5,'#2fa36b','Standard für Gesang und Instrumente – Monitor direkt hinter dem Mikrofon (180°)'],
 scard:['Superniere',0.366,'#e8a317','Gesang auf lauten Bühnen – Wedges seitlich hinten bei ca. 125°'],
 hcard:['Hyperniere',0.25,'#DC325A','maximale Bündelung bei Nahabnahme – Wedges bei ca. 110°'],
 fig8:['Acht',0,'#c070a8','Bändchen, M/S-Stereo, zwei gegenüberliegende Quellen – seitlich (90°) taub'],
 shot:['Keule (Richtrohr)',0.366,'#5fd39a','Film/TV, Theaterrampe, große Distanz – bündelt erst oberhalb ca. 1 kHz stark'],
 bound:['Grenzfläche (Halbniere)',0.5,'#8f8ff0','Kick In, Bühnenboden, Konferenztisch – nur vordere Halbkugel, +6 dB durch die Fläche']};
function patOfMic(m){const p=String(mic(m).pat||'').toLowerCase();if(/grenz/.test(p))return 'bound';if(/superniere/.test(p)&&!/niere\//.test(p))return 'scard';if(/hyper/.test(p))return 'hcard';if(/kugel/.test(p))return 'omni';if(/acht/.test(p))return 'fig8';if(/niere/.test(p)||/umschalt/.test(p))return 'card';return null}
function patAmp(k,th,f){th=Math.abs(Math.atan2(Math.sin(th),Math.cos(th)));const c=Math.cos(th);let A=PATS[k][1];
 if(A<1&&A>0)A=A+(1-A)*clamp(Math.log2(400/f)*0.07,0,0.16); // tiefe Frequenzen: Rückwärtsdämpfung lässt nach
 let r=Math.abs(A+(1-A)*c);if(A<1)r=Math.max(r,0.045); // reale Mikrofone: Unterdrückung praktisch ≤ ca. 27 dB
 if(k==='bound')r=th>Math.PI/2+0.02?0.03:Math.max(0.03,(0.5+0.5*c)*(th>1.45?0.55:1));
 if(k==='shot'){const x=Math.PI*0.25*f/343*(1-c);r*=Math.max(0.1,x<1e-6?1:Math.abs(Math.sin(x)/x))}
 const be=clamp(Math.log2(f/(k==='omni'||k==='bound'?2500:4500))*0.65,0,1.8);if(be>0)r*=Math.pow((1+(k==='fig8'?Math.abs(c):c))/2,be); // Membran bündelt bei hohen Frequenzen
 return Math.max(r,1e-3)}
function patStats(k,f){let ree=0;const N=360,d=Math.PI/N;for(let i=0;i<N;i++){const th=(i+0.5)*d,r=patAmp(k,th,f);ree+=r*r*Math.sin(th)*d}ree/=2;
 let mn=9,mnA=180;for(let a=(k==='bound'?100:60);a<=180;a++){const r=patAmp(k,a*D2R,f);if(r<mn-1e-6){mn=r;mnA=a}}
 return {ree,di:-10*lg(ree),df:Math.sqrt(1/ree),side:dbv(patAmp(k,Math.PI/2,f)),rear:dbv(patAmp(k,Math.PI,f)),nul:mnA,nulDb:dbv(mn)}}

/* ---- Lautsprecher ---- */
const GSPK=[{id:'g-coax',m:'Koax-Punktquelle 90° konisch',t:'pt',h:90,v:90},{id:'g-horn',m:'Hornsystem 90° × 40°',t:'pt',h:90,v:40},{id:'g-horn60',m:'Hornsystem 60° × 40°',t:'pt',h:60,v:40},{id:'g-wide',m:'Breitstrahler 120° × 60°',t:'pt',h:120,v:60},
 {id:'g-col',m:'Säule / Linienstrahler (16 Treiber)',t:'col',h:120,nd:16},{id:'g-la',m:'Line Array (Element 90°)',t:'la',h:90,hel:0.3,spl:10},{id:'g-mon',m:'Bodenmonitor 50° × 70°',t:'mon',h:50,v:70},{id:'g-sub',m:'Subwoofer',t:'sub'}];
const spkP=id=>GSPK.find(s=>s.id===id)||SPK.find(s=>s.id===id)||GSPK[1];
function hornAmp(cov,th,f,fc){const ce=cov+(340-cov)*clamp(Math.log2(fc/f)/3,0,1);const h=Math.min(ce/2,170)*D2R;const n=Math.log(0.5)/Math.log((1+Math.cos(h))/2);const c=Math.cos(th);
 return Math.max(Math.pow(Math.max((1+c)/2,0),n),clamp((ce-180)/160,0,1)*0.45,0.004)}
function polSrcs(P,plane,f){const sp=spkP(P.spk),k=2*Math.PI*f/343,L=[],add=(x,y,aim,g,pat)=>L.push({x,y,aim,g,pat});
 const fcH=(sp.t==='la'?260:520)*Math.pow(90/(sp.h||90),0.8);
 if(sp.t==='sub'){const om=(th)=>0.82+0.18*Math.cos(th)*clamp(f/160,0,1);const d=+P.sd||0.8,cf=P.sub||'single';
  if(cf==='card'){add(0,0,0,[1,0],om);add(-d,0,Math.PI,[-Math.cos(k*d),Math.sin(k*d)],om)}
  else if(cf==='ef'){add(0,0,0,[Math.cos(k*d),-Math.sin(k*d)],om);add(-d,0,0,[1,0],om)}
  else if(cf==='lr'&&plane==='h'){const s=(+P.lr||10)/2;add(0,-s,0,[1,0],om);add(0,s,0,[1,0],om)}
  else add(0,0,0,[1,0],om);return L}
 if(plane==='h'){add(0,0,0,[sp.t==='la'?Math.max(1,+P.n||1):1,0],th=>hornAmp(sp.h||90,th,f,fcH));return L}
 if(sp.t==='la'){const n=clamp(+P.n||8,1,32),hel=sp.hel||0.3,s=(+P.splay||0)*D2R;let a=(+P.tilt||0)*D2R,x=0,y=0;
  for(let i=0;i<n;i++){const ai=a;add(x,y,ai,[1,0],th=>{const u=Math.sin(th),x2=k*hel/2*u;return Math.max(0.004,(Math.abs(x2)<1e-6?1:Math.abs(Math.sin(x2)/x2))*Math.pow(Math.max(0,(1+Math.cos(th))/2),0.6))});
   const an=a-s,am=(a+an)/2;x+=hel*Math.sin(am);y+=-hel*Math.cos(am);a=an}return L}
 if(sp.t==='col'){const nd=sp.nd||16,d=0.09;for(let i=0;i<nd;i++)add(0,-(i-(nd-1)/2)*d,0,[1,0],th=>Math.max(0.05,Math.pow((1+Math.cos(th))/2,0.4)));return L}
 const v=sp.v||60,fcV=(v<=30?300:520)*Math.pow(90/v,0.8);add(0,0,0,[1,0],th=>hornAmp(v,th,f,fcV));return L}
// Fernfeld (Polardiagramm)
function farAmp(S2,th,f){const k=2*Math.PI*f/343;let re=0,im=0;for(const s of S2){const a=s.pat(th-s.aim),ph=k*(s.x*Math.cos(th)+s.y*Math.sin(th));re+=a*(s.g[0]*Math.cos(ph)-s.g[1]*Math.sin(ph));im+=a*(s.g[0]*Math.sin(ph)+s.g[1]*Math.cos(ph))}return Math.hypot(re,im)}
function farCurve(P,plane,f){const S2=polSrcs(P,plane,f),N=360,v=[];let mx=1e-9;for(let i=0;i<N;i++){const a=farAmp(S2,i/N*2*Math.PI,f);v.push(a);if(a>mx)mx=a}return v.map(a=>a/mx)}
function beamW(cur){const N=cur.length;let im=0;cur.forEach((a,i)=>{if(a>cur[im])im=i});const lim=0.5*cur[im];let l=0,r=0;while(l<N/2&&cur[(im-l-1+N)%N]>=lim)l++;while(r<N/2&&cur[(im+r+1)%N]>=lim)r++;return Math.min(360,(l+r+1)*360/N)}

/* ---- Zeichnen ---- */
function cvSetup(cv,ar,fh){const w=Math.max(220,cv.parentElement.clientWidth-2),h=fh||Math.round(w*ar),dp=window.devicePixelRatio||1;cv.width=w*dp;cv.height=h*dp;cv.style.width=w+'px';cv.style.height=h+'px';const x=cv.getContext('2d');x.setTransform(dp,0,0,dp,0,0);return {x,w,h}}
function drawPolarCv(cv,curves,o={}){if(!cv)return;const {x,w,h}=cvSetup(cv,o.ar||1),R=Math.min(w,h)/2-26,cx=w/2,cy=h/2,rg=o.range||30;
 x.clearRect(0,0,w,h);x.font='11px Manrope,sans-serif';x.strokeStyle='rgba(255,255,255,.12)';x.fillStyle='#8f97a3';x.lineWidth=1;
 for(let d=0;d>=-rg;d-=6){const r=R*(1+d/rg);x.beginPath();x.arc(cx,cy,Math.max(r,0.5),0,2*Math.PI);x.stroke();if(d>-rg)x.fillText(d+' dB',cx+3,cy-r+12)}
 for(let a=0;a<360;a+=30){const t=(a-90)*D2R;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(t)*R,cy+Math.sin(t)*R);x.stroke();const lb=a>180?a-360:a;x.textAlign='center';x.fillText(lb+'°',cx+Math.cos(t)*(R+14),cy+Math.sin(t)*(R+14)+4)}
 x.textAlign='left';if(o.front){x.fillStyle='#DC325A';x.font='700 11px Manrope,sans-serif';x.fillText('↑ '+o.front,4,14)}
 curves.forEach(c=>{x.beginPath();for(let i=0;i<=360;i++){const th=i*D2R,a=c.f(th),r=R*clamp(1+dbv(a)/rg,0,1),t=th-Math.PI/2;i?x.lineTo(cx+Math.cos(t)*r,cy+Math.sin(t)*r):x.moveTo(cx+Math.cos(t)*r,cy+Math.sin(t)*r)}
  x.closePath();if(c.fill){x.fillStyle=c.fill;x.fill()}x.strokeStyle=c.c;x.lineWidth=c.lw||2;x.setLineDash(c.dash||[]);x.stroke();x.setLineDash([])});
 if(o.mark!=null){[o.mark,-o.mark].forEach((m,i)=>{if(i&&(m===0||Math.abs(m)===180))return;const t=m*D2R-Math.PI/2,px=cx+Math.cos(t)*R,py=cy+Math.sin(t)*R;x.strokeStyle='#ffffff';x.setLineDash([4,4]);x.beginPath();x.moveTo(cx,cy);x.lineTo(px,py);x.stroke();x.setLineDash([]);
  x.fillStyle=i?'rgba(255,255,255,.35)':'#fff';x.beginPath();x.arc(px,py,i?5:8,0,2*Math.PI);x.fill();if(!i){x.fillStyle='#121130';x.font='700 10px Manrope,sans-serif';x.textAlign='center';x.fillText('M',px,py+3.5);x.textAlign='left'}})}
 cv._pol={cx,cy,R}}
function drawLinesCv(cv,xs,series,o){if(!cv)return;const {x,w,h}=cvSetup(cv,o.ar||0.5),l=40,r=10,t=12,b=26,W=w-l-r,H=h-t-b,[y0,y1]=o.y;
 const X=i=>l+i/(xs.length-1)*W,Y=v=>t+(1-(clamp(v,y0,y1)-y0)/(y1-y0))*H;x.clearRect(0,0,w,h);x.font='11px Manrope,sans-serif';x.fillStyle='#8f97a3';x.strokeStyle='rgba(255,255,255,.1)';
 for(let v=y0;v<=y1;v+=o.step){x.beginPath();x.moveTo(l,Y(v));x.lineTo(l+W,Y(v));x.stroke();x.fillText(v+(o.u||''),2,Y(v)+4)}
 xs.forEach((f,i)=>{x.textAlign='center';x.fillText(fHz(f),X(i),h-8)});x.textAlign='left';
 series.forEach(s=>{x.strokeStyle=s.c;x.lineWidth=s.lw||2;x.setLineDash(s.dash||[]);x.beginPath();s.v.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.stroke();x.setLineDash([]);s.v.forEach((v,i)=>{x.fillStyle=s.c;x.beginPath();x.arc(X(i),Y(v),2.5,0,7);x.fill()})});
 if(o.hi!=null){x.strokeStyle='rgba(255,255,255,.35)';x.setLineDash([3,3]);x.beginPath();x.moveTo(X(o.hi),t);x.lineTo(X(o.hi),t+H);x.stroke();x.setLineDash([])}}
function drawScene(cv,P){if(!cv)return;const {x,w,h}=cvSetup(cv,0.62),cx=w/2,cy=h*0.62,sc=Math.min(w,h)/5.2,ks=P.pats.length?P.pats:['card'];
 x.clearRect(0,0,w,h);const k0=P.mk||ks[0];
 // Aufnahmebereich des gewählten Musters
 x.beginPath();for(let i=0;i<=360;i++){const th=i*D2R,a=patAmp(k0,th,P.f),rr=sc*1.7*clamp(1+dbv(a)/30,0,1),t=th-Math.PI/2;i?x.lineTo(cx+Math.cos(t)*rr,cy+Math.sin(t)*rr):x.moveTo(cx+Math.cos(t)*rr,cy+Math.sin(t)*rr)}x.closePath();x.fillStyle='rgba(220,50,90,.18)';x.fill();x.strokeStyle=PATS[k0][2];x.lineWidth=1.5;x.stroke();
 const ds=+P.ds||0.1,dw=+P.dw||1.5,sy=cy-Math.min(ds*sc*4,sc*1.6)-14,ang=(+P.src)*D2R-Math.PI/2,wx=cx+Math.cos(ang)*Math.min(dw,2.2)*sc,wy=cy+Math.sin(ang)*Math.min(dw,2.2)*sc;
 x.fillStyle='#8E306A';x.beginPath();x.arc(cx,sy,11,0,7);x.fill();x.fillStyle='#fff';x.font='700 11px Manrope,sans-serif';x.textAlign='center';x.fillText('Quelle',cx,sy-16);
 x.save();x.translate(wx,wy);x.rotate(ang+Math.PI/2);x.fillStyle='#2fa36b';x.fillRect(-16,-9,32,18);x.restore();x.fillStyle='#fff';x.fillText('Monitor / Störquelle',wx,wy+(wy>cy?26:-16));
 x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,6,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx,cy-16);x.stroke();x.textAlign='left'}

/* ---- Panel & Ansicht ---- */
function polState(){const M=S.mic;M.pol=Object.assign({mode:'mic',pats:['omni','card','scard','hcard'],f:1000,src:180,mk:'card',ds:0.1,dw:1.5,spk:'dnb-e8',sf:1000,plane:'h',n:8,splay:4,tilt:0,sub:'card',sd:0.8,lr:10},M.pol||{});return M.pol}
function polPanel(){const P=polState(),seg=(k,opts)=>`<div class="seg" data-pseg="${k}">${opts.map(([v,l])=>`<button type="button" data-v="${v}" class="${String(P[k])===String(v)?'on':''}">${l}</button>`).join('')}</div>`;
 let h=`<div class="sec"><h3>Richtcharakteristik</h3><div class="f"><span>Ansicht</span>${seg('mode',[['mic','Mikrofone'],['spk','Lautsprecher']])}<em></em></div></div>`;
 if(P.mode==='mic'){const used=S.mic.ch.filter(c=>patOfMic(c.m));
  h+=`<div class="sec"><h3>Charakteristiken vergleichen</h3><div class="chips">${Object.entries(PATS).map(([k,p])=>`<button data-ppat="${k}" class="${P.pats.includes(k)?'on':''}" style="${P.pats.includes(k)?'box-shadow:inset 0 -3px 0 '+p[2]:''}">${p[0]}</button>`).join('')}</div>
  <label class="f"><span>Mikrofon aus Signalliste</span><select data-po="mch"><option value="">– keins –</option>${used.map(c=>`<option value="${c.id}" ${P.mch===c.id?'selected':''}>${esc(c.n)} · ${esc(mic(c.m).m)}</option>`).join('')}</select><em></em></label>
  <p class="hint" style="margin-top:0">Das gewählte Mikrofon wird dick hervorgehoben und für die Bühnensituation verwendet.</p></div>
  <div class="sec"><h3>Frequenz</h3>${seg('f',PFREQ.map(f=>[f,fHz(f)]))}<p class="hint">Echte Mikrofone sind nicht bei allen Frequenzen gleich: im Bass lässt die Unterdrückung von hinten nach, in den Höhen bündelt die Membran.</p></div>
  <div class="sec"><h3>Bühnensituation</h3>
  <label class="f"><span>Monitor / Störquelle bei</span><div class="rng"><input type="range" min="0" max="180" step="5" data-po="src" value="${P.src}"><input type="number" min="0" max="180" step="5" data-po="src" value="${P.src}"></div><em>°</em></label>
  <label class="f"><span>Abstand Quelle</span><input type="number" min="0.02" max="3" step="0.05" data-po="ds" value="${P.ds}"><em>m</em></label>
  <label class="f"><span>Abstand Monitor</span><input type="number" min="0.3" max="10" step="0.1" data-po="dw" value="${P.dw}"><em>m</em></label>
  <div class="row"><button class="btn sm" data-pbest="1">Monitor in die Nullstelle</button></div>
  <p class="hint">Im Polardiagramm lässt sich die Störquelle mit der Maus verschieben.</p></div>`}
 else{const sp=spkP(P.spk),la=sp.t==='la',sub=sp.t==='sub';
  h+=`<div class="sec"><h3>Lautsprecher</h3><label class="f"><span>Typ / Modell</span><select data-po="spk"><optgroup label="Typische Bauformen">${GSPK.map(s=>`<option value="${s.id}" ${P.spk===s.id?'selected':''}>${esc(s.m)}</option>`).join('')}</optgroup>${[...new Set(SPK.map(s=>s.b))].map(b=>`<optgroup label="${esc(b)}">${SPK.filter(s=>s.b===b).map(s=>`<option value="${s.id}" ${P.spk===s.id?'selected':''}>${esc(s.m)}</option>`).join('')}</optgroup>`).join('')}</select><em></em></label>
  <p class="hint" style="margin-top:0">${esc(spkInfo(sp))}</p></div>
  <div class="sec"><h3>Frequenz</h3>${seg('sf',fList(P).map(f=>[f,fHz(f)]))}</div>
  <div class="sec"><h3>Schallfeld</h3><div class="f"><span>Ebene</span>${seg('plane',[['h','Draufsicht (horizontal)'],['v','Seitenansicht (vertikal)']])}<em></em></div>
  ${la?`<label class="f"><span>Elemente</span><div class="rng"><input type="range" min="1" max="${sp.nmax||24}" step="1" data-po="n" value="${P.n}"><input type="number" min="1" max="${sp.nmax||24}" step="1" data-po="n" value="${P.n}"></div><em>Stk</em></label>
   <label class="f"><span>Splay je Box</span><div class="rng"><input type="range" min="0" max="${sp.spl||10}" step="0.5" data-po="splay" value="${P.splay}"><input type="number" min="0" max="${sp.spl||10}" step="0.5" data-po="splay" value="${P.splay}"></div><em>°</em></label>
   <label class="f"><span>Neigung oberste Box</span><input type="number" min="-15" max="15" step="0.5" data-po="tilt" value="${P.tilt}"><em>°</em></label>
   <p class="hint">Gerades Array (0°) bündelt vertikal sehr stark, Splay verteilt die Energie in die Tiefe des Raums. Bei tiefen Frequenzen ist das Array kürzer als die Wellenlänge und strahlt breit.</p>`:''}
  ${sub?`<p class="hint" style="margin:4px 0">Aufbau</p>${seg('sub',[['single','Einzeln'],['card','Cardioid'],['ef','End-Fire'],['lr','L/R-Paar']])}
   ${P.sub==='lr'?`<label class="f"><span>Abstand L–R</span><input type="number" min="2" max="40" step="0.5" data-po="lr" value="${P.lr}"><em>m</em></label>`:P.sub!=='single'?`<label class="f"><span>Abstand vorn–hinten</span><input type="number" min="0.2" max="3" step="0.05" data-po="sd" value="${P.sd}"><em>m</em></label>`:''}
   <p class="hint">${P.sub==='card'?'Hinteres Gehäuse nach hinten gedreht, verpolt und um den Laufzeitunterschied verzögert: hinten Auslöschung, vorn Addition.':P.sub==='ef'?'Zwei Reihen hintereinander, die vordere verzögert: Addition nach vorn, Auslöschung nach hinten am besten bei Abstand = λ/4 (63 Hz ≈ 1,36 m).':P.sub==='lr'?'Getrennte Subs links und rechts erzeugen Interferenzmuster – laute „Power Alley“ in der Mitte, Löcher daneben. Besser: Sub-Array in der Mitte oder Mono-Sub.':'Ein Subwoofer strahlt im Bass nahezu kugelförmig – auch auf die Bühne.'}</p>`:''}</div>`}
 return h}
function spkInfo(sp){if(sp.t==='sub')return (sp.b?sp.b+' · ':'')+'Subwoofer – strahlt tieffrequent nahezu kugelförmig.'+(sp.card?' Modell mit Cardioid-Technik.':'');
 if(sp.t==='la')return (sp.b?sp.b+' · ':'')+'Line-Array-Element · horizontal '+sp.h+'° · Elementhöhe '+fmt((sp.hel||0.3)*100,0)+' cm · Splay bis '+(sp.spl||10)+'°';
 if(sp.t==='col')return 'Säule aus '+(sp.nd||16)+' Treibern im Abstand 9 cm · horizontal '+sp.h+'° · vertikal je nach Frequenz';
 return (sp.b?sp.b+' · ':'')+'Nennabstrahlwinkel '+sp.h+'° × '+(sp.v||'–')+'° (H × V)'}
function polView(){const P=polState();
 if(P.mode==='mic'){const k0=P.mk,st=k0?patStats(k0,P.f):null,att=k0?dbv(patAmp(k0,P.src*D2R,P.f)):0,om=0;const ds=+P.ds||0.1,dw=+P.dw||1.5,diff=20*lg(dw/ds)-att;
  return `<div class="pol"><div class="pc"><h4>Polardiagramm · ${fHz(P.f)}Hz</h4><canvas id="polC"></canvas><div class="plg">${P.pats.map(k=>`<span><i style="background:${PATS[k][2]}"></i>${PATS[k][0]}</span>`).join('')}${P.mch?`<span><i style="background:#fff"></i><b>${esc(S.mic.ch.find(c=>c.id===P.mch)?.n||'')}</b></span>`:''}</div></div>
  <div class="pcol"><div class="pc"><h4>Bühnensituation${k0?' · '+PATS[k0][0]:''}</h4><canvas id="polS"></canvas>
   ${k0?`<div class="kv"><span>Dämpfung Monitor bei ${P.src}°</span><b>${fmt(att,1)} dB</b><span>Abstand Nutz- zu Störsignal</span><b>${fmt(diff,1)} dB</b><span>Gewinn ggü. Kugel</span><b>${fmt(-att,1)} dB</b><span>Beste Monitorposition</span><b>${st.nulDb<-15?st.nul+'° ('+fmt(st.nulDb,0)+' dB)':'keine ausgeprägte Nullstelle'}</b></div>
   <p class="hint">${esc(PATS[k0][3])}</p>`:'<p class="hint">Mindestens eine Charakteristik wählen.</p>'}</div>
   <div class="pc"><h4>Dämpfung bei ${P.src}° über die Frequenz</h4><canvas id="polF"></canvas></div></div></div>`}
 const sp=spkP(P.spk),cH=farCurve(P,'h',P.sf),cV=farCurve(P,'v',P.sf);
 return `<div class="pol"><div class="pc"><h4>Polardiagramm · ${fHz(P.sf)}Hz</h4><canvas id="polC"></canvas><div class="plg"><span><i style="background:#DC325A"></i>horizontal · ${fmt(beamW(cH),0)}°</span><span><i style="background:#1eaadc"></i>vertikal · ${fmt(beamW(cV),0)}°</span><span>(−6-dB-Winkel · vertikal: rechts = nach unten)</span></div></div>
 <div class="pcol"><div class="pc"><h4>Schallfeld ${P.plane==='h'?'Draufsicht':'Seitenansicht'} · ${fHz(P.sf)}Hz · ${esc(sp.m)}</h4><canvas id="polS"></canvas><div class="plg"><span>0 dB = Pegel auf Achse in 4 m</span>${[[0,'0'],[-6,'−6'],[-12,'−12'],[-18,'−18'],[-24,'−24 dB']].map(([d,l])=>`<span><i style="background:rgb(${scolOf(d).join(',')})"></i>${l}</span>`).join('')}</div></div>
 <div class="pc"><h4>Abstrahlwinkel über die Frequenz (−6 dB)</h4><canvas id="polF"></canvas><div class="plg"><span><i style="background:#DC325A"></i>horizontal</span><span><i style="background:#1eaadc"></i>vertikal</span></div></div></div></div>`}
let PCACHE={};
function polDraw(){const P=polState();
 if(P.mode==='mic'){const ks=P.pats,f=P.f,mc=S.mic.ch.find(c=>c.id===P.mch),mp=mc?patOfMic(mc.m):null;
  const cur=ks.map(k=>({c:PATS[k][2],lw:k===P.mk&&!mp?3:1.8,f:th=>patAmp(k,th,f)}));if(mp)cur.push({c:'#fff',lw:3.5,f:th=>patAmp(mp,th,f),fill:'rgba(255,255,255,.06)'});
  drawPolarCv($('#polC'),cur,{range:30,front:'Quelle (0°)',mark:+P.src});drawScene($('#polS'),P);
  drawLinesCv($('#polF'),PFREQ,(mp?[...new Set([...ks,mp])]:ks).map(k=>({c:k===mp?'#fff':PATS[k][2],lw:k===mp?3:2,v:PFREQ.map(q=>dbv(patAmp(k,P.src*D2R,q)))})),{y:[-36,0],step:6,u:'',ar:0.45,hi:PFREQ.indexOf(f)});return}
 const cH=farCurve(P,'h',P.sf),cV=farCurve(P,'v',P.sf),N=cH.length,ip=(c,th)=>{let i=((th/(2*Math.PI))*N)%N;if(i<0)i+=N;return c[Math.round(i)%N]};
 drawPolarCv($('#polC'),[{c:'#DC325A',lw:2.5,f:th=>ip(cH,th),fill:'rgba(220,50,90,.12)'},{c:'#1eaadc',lw:2.5,f:th=>ip(cV,-th),fill:'rgba(30,170,220,.10)'}],{range:30,front:'vorn (0°)'});
 drawField($('#polS'),P);
 const key=JSON.stringify([P.spk,P.n,P.splay,P.tilt,P.sub,P.sd,P.lr]),FL=fList(P);if(PCACHE.k!==key){PCACHE={k:key,fl:FL,h:FL.map(q=>beamW(farCurve(P,'h',q))),v:FL.map(q=>beamW(farCurve(P,'v',q)))}}
 drawLinesCv($('#polF'),FL,[{c:'#DC325A',v:PCACHE.h},{c:'#1eaadc',v:PCACHE.v}],{y:[0,360],step:60,u:'°',ar:0.45,hi:FL.indexOf(+P.sf)})}
function drawField(cv,P){if(!cv)return;const {x,w,h}=cvSetup(cv,0.62),f=+P.sf,k=2*Math.PI*f/343,S2=polSrcs(P,P.plane,f),sp=spkP(P.spk);
 const L=sp.t==='sub'?(P.sub==='lr'?30:20):sp.t==='la'&&P.plane==='v'?40:20,mW=L,mH=L*0.62,gx=Math.round(w/3),gy=Math.round(h/3),img=x.createImageData(gx,gy);
 const ox=P.sub==='lr'&&sp.t==='sub'?mW*0.15:mW*0.08,oy=P.plane==='v'&&sp.t==='la'?mH*0.18:mH/2; // Quelle links (bzw. oben links bei Array)
 const pr=(px,py)=>{let re=0,im=0;for(const s of S2){const dx=px-s.x,dy=py-s.y,r=Math.max(0.15,Math.hypot(dx,dy)),th=Math.atan2(dy,dx),a=s.pat(th-s.aim)/r,ph=-k*r;re+=a*(s.g[0]*Math.cos(ph)-s.g[1]*Math.sin(ph));im+=a*(s.g[0]*Math.sin(ph)+s.g[1]*Math.cos(ph))}return Math.hypot(re,im)};
 const ref=dbv(pr(4,S2.length?S2.reduce((a,s)=>a+s.y,0)/S2.length:0)),flip=P.plane==='v';
 for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const px=(i+0.5)/gx*mW-ox,py=(flip?-1:1)*((j+0.5)/gy*mH-oy);const d=dbv(pr(px,py))-ref,c=scolOf(clamp(d,-24,6)>0?0:clamp(d,-24,0)),q=(j*gx+i)*4;img.data[q]=c[0];img.data[q+1]=c[1];img.data[q+2]=c[2];img.data[q+3]=255}
 const tmp=document.createElement('canvas');tmp.width=gx;tmp.height=gy;tmp.getContext('2d').putImageData(img,0,0);x.imageSmoothingEnabled=true;x.drawImage(tmp,0,0,w,h);
 const X=v=>(v+ox)/mW*w,Y=v=>((flip?-v:v)+oy)/mH*h;x.strokeStyle='rgba(255,255,255,.25)';x.fillStyle='rgba(255,255,255,.7)';x.font='10px Manrope,sans-serif';
 for(let m=0;m<=mW;m+=5){const xx=X(m);if(xx<0)continue;x.beginPath();x.moveTo(xx,h-10);x.lineTo(xx,h);x.stroke();x.fillText(m+' m',xx+2,h-2)}
 S2.forEach(s=>{x.save();x.translate(X(s.x),Y(s.y));x.rotate(flip?-s.aim:s.aim);x.fillStyle='#fff';x.fillRect(-4,-5,8,10);x.restore()});
 if(flip&&sp.t!=='sub'){x.strokeStyle='rgba(255,255,255,.35)';x.setLineDash([5,4]);x.beginPath();x.moveTo(0,Y(-(sp.t==='la'?6:1.6)));x.lineTo(w,Y(-(sp.t==='la'?6:1.6)));x.stroke();x.setLineDash([]);x.fillText('Ohrhöhe Publikum (Beispiel)',6,Y(-(sp.t==='la'?6:1.6))-4)}}
function polRes(){const P=polState();
 if(P.mode==='mic'){return `<div class="sum"><b>Vergleich der Richtcharakteristiken</b><span>bei ${fHz(P.f)}Hz</span></div><table><thead><tr><th>Charakteristik</th><th class="n">seitlich 90°</th><th class="n">hinten 180°</th><th class="n">Nullstelle</th><th class="n">Bündelungsmaß</th><th class="n">Distanzfaktor</th><th>Monitor / Wedge</th><th>Typischer Einsatz</th></tr></thead><tbody>
  ${Object.entries(PATS).map(([k,p])=>{const s=patStats(k,P.f);return `<tr class="click ${P.mk===k?'cur':''}" data-pmk="${k}"><td><i class="dot" style="background:${p[2]}"></i>${p[0]}</td><td class="n">${fmt(s.side,1)} dB</td><td class="n">${fmt(s.rear,1)} dB</td><td class="n">${s.nulDb<-15?s.nul+'°':'–'}</td><td class="n">${fmt(s.di,1)} dB</td><td class="n">${fmt(s.df,2)}</td><td>${s.nulDb<-15?(s.nul>=170?'hinter dem Mikrofon':s.nul<=95?'seitlich':'seitlich hinten '+s.nul+'°'):'keine Unterdrückung'}</td><td>${esc(p[3].split(' – ')[0])}</td></tr>`}).join('')}</tbody></table>
  <p class="hint" style="padding:6px 10px">Bündelungsmaß: Unterdrückung von diffusem Schall (Raum, PA) gegenüber einer Kugel. Distanzfaktor: um diesen Faktor darf das Mikrofon weiter weg stehen als eine Kugel – bei gleichem Verhältnis von Direkt- zu Raumschall. Modellrechnung, reale Mikrofone weichen ab (Datenblatt).</p>`}
 const sp=spkP(P.spk);return `<div class="sum"><b>Abstrahlverhalten</b><span>${esc((sp.b?sp.b+' ':'')+sp.m)}</span></div><table><thead><tr><th>−6-dB-Winkel</th>${PCACHE.fl.map(f=>`<th class="n">${fHz(f)}Hz</th>`).join('')}</tr></thead><tbody>
  <tr><td>horizontal</td>${PCACHE.h.map(v=>`<td class="n">${fmt(v,0)}°</td>`).join('')}</tr><tr><td>vertikal</td>${PCACHE.v.map(v=>`<td class="n">${fmt(v,0)}°</td>`).join('')}</tr></tbody></table>
  <p class="hint" style="padding:6px 10px">Modellrechnung aus Nennabstrahlwinkel, Bauform und Wellenlänge: Unterhalb der Kontrollfrequenz des Horns bzw. bei Wellenlängen größer als das Gehäuse/Array strahlt jeder Lautsprecher breiter. Für die Detailplanung die Herstellersoftware (d&b ArrayCalc, L-Acoustics Soundvision, Seeburg/Yamaha-Daten) verwenden.</p>`}
function polSet(k,v){const P=polState();if(['f','sf','src','ds','dw','n','splay','tilt','sd','lr'].includes(k))v=+v;P[k]=v;
 if(k==='mch'){const c=S.mic.ch.find(q=>q.id===v),pk=c?patOfMic(c.m):null;if(pk){P.mk=pk;if(!P.pats.includes(pk))P.pats.push(pk)}}
 if(k==='spk'){const sp=spkP(v);if(!fList(P).includes(+P.sf))P.sf=sp.t==='sub'?63:1000;if(sp.t==='la'){P.n=Math.min(P.n||8,sp.nmax||24);P.splay=Math.min(P.splay,sp.spl||10)}if(sp.t==='sub')P.sub=sp.card?'card':'single'}}
document.addEventListener('click',e=>{if(S.mode!=='lex'||S.lexTab!=='pol')return;const P=polState();
 const sg=e.target.closest('[data-pseg] button');if(sg){polSet(sg.parentElement.dataset.pseg,sg.dataset.v);renderPanel();return}
 const pp=e.target.closest('[data-ppat]');if(pp){const k=pp.dataset.ppat;P.pats=P.pats.includes(k)?P.pats.filter(q=>q!==k):[...P.pats,k];if(!P.pats.includes(P.mk))P.mk=P.pats[0]||'';if(!P.mk&&P.pats.length)P.mk=P.pats[0];renderPanel();return}
 const mk=e.target.closest('[data-pmk]');if(mk){P.mk=mk.dataset.pmk;if(!P.pats.includes(P.mk))P.pats.push(P.mk);renderPanel();return}
 const pa=e.target.closest('[data-pbest="1"]');if(pa){const k=P.mk||P.pats[0];if(k){const s=patStats(k,P.f);P.src=s.nulDb<-15?s.nul:180;renderPanel()}}});
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset||el.dataset.po==null)return;if(el.value==='')return;polSet(el.dataset.po,el.value);
 document.querySelectorAll(`[data-po="${el.dataset.po}"]`).forEach(q=>{if(q!==el)q.value=el.value});if(el.tagName==='SELECT'){renderPanel();return}refresh()});
let PDRAG=false;
document.addEventListener('pointerdown',e=>{if(e.target.id!=='polC'||polState().mode!=='mic')return;PDRAG=true;e.target.setPointerCapture(e.pointerId);polPtr(e)});
document.addEventListener('pointermove',e=>{if(PDRAG&&e.target.id==='polC')polPtr(e)});
document.addEventListener('pointerup',()=>{if(PDRAG){PDRAG=false;renderPanel()}});
function polPtr(e){const cv=$('#polC'),g=cv&&cv._pol;if(!g)return;const b=cv.getBoundingClientRect(),dx=e.clientX-b.left-g.cx,dy=e.clientY-b.top-g.cy;let a=Math.round(Math.abs(Math.atan2(dx,-dy))/D2R/5)*5;const P=polState();P.src=a;
 document.querySelectorAll('[data-po="src"]').forEach(q=>q.value=a);refresh()}

/* ================= SIGNAL- & PROTOKOLLARTEN ================= */
const WIKI=[
 {k:'ana',n:'Analoge Signale',d:'Spannungen auf Kupferleitungen – vom winzigen Mikrofonsignal bis zur Lautsprecherleitung.',items:[
  {id:'mic',n:'Mikrofonpegel',sp:[['Pegel','ca. −60 … −20 dBu (dynamisches Mikrofon bei Sprache ≈ −50 dBu)'],['Impedanz','Quelle 150–600 Ω, Eingang ≥ 1,2 kΩ'],['Stecker','XLR-3: Pin 1 Masse, Pin 2 heiß (+), Pin 3 kalt (−)'],['Kabel','symmetrisch, geschirmt, bis ca. 100 m']],t:'Sehr kleines Signal – braucht den Mikrofonvorverstärker (Gain) in Pult oder Stagebox. Die symmetrische Führung unterdrückt Einstreuungen: die Störung liegt auf beiden Adern gleich an und hebt sich im Differenzeingang auf.'},
  {id:'p48',n:'Phantomspeisung 48 V',sp:[['Spannung','+48 V DC auf Pin 2 und 3 gegen Pin 1 (P48, IEC 61938)'],['Strom','max. 10 mA je Kanal'],['Wer braucht sie','Kondensatormikrofone, aktive DI-Boxen, viele Grenzflächen- und Schwanenhalsmikrofone']],t:'Liegt auf beiden Signaladern gleichzeitig und stört dynamische Mikrofone bei symmetrischem Anschluss nicht. Vorsicht bei unsymmetrischen Quellen und älteren Bändchenmikrofonen; vor dem Umstecken ausschalten (Knack).'},
  {id:'inst',n:'Instrumentenpegel (Hi-Z)',sp:[['Pegel','ca. −20 … 0 dBu'],['Impedanz','Quelle hochohmig, Eingang ≥ 1 MΩ'],['Stecker','Klinke 6,3 mm mono (TS), unsymmetrisch'],['Kabel','max. ca. 5–6 m (Kabelkapazität dämpft die Höhen)']],t:'E-Gitarre und E-Bass mit passiven Tonabnehmern. Für den Weg zur Stagebox per DI-Box symmetrieren und an den Mikrofoneingang anpassen.'},
  {id:'di',n:'DI-Box',sp:[['Funktion','unsymmetrisch / hochohmig → symmetrisch / niederohmig'],['Passiv','Übertrager, ohne Speisung (z. B. Radial ProDI, ProD2, JDI)'],['Aktiv','Elektronik, braucht 48 V (z. B. Radial J48, BSS AR-133)'],['Ground Lift','trennt Pin 1 – gegen Brummschleifen']],t:'Passive DI für Keyboards, Laptops und Zuspieler mit kräftigem Pegel; aktive DI für passive Tonabnehmer (Bass, Akustikgitarre) mit schwachem, hochohmigem Signal.'},
  {id:'line',n:'Linepegel',sp:[['Profi','+4 dBu = 1,23 V (Nennpegel)'],['Consumer','−10 dBV = 0,32 V (≈ −7,8 dBu)'],['Maximal','bis ca. +24 dBu (12,3 V) bei Profigeräten'],['Stecker','XLR-3 und Klinke TRS (symmetrisch), Cinch (unsymmetrisch)']],t:'Pegel zwischen Geräten: Pult ↔ Controller / Endstufe, Zuspieler, Effektgeräte. Bei Laptop, Handy, DJ-Mixer ist eine DI-Box oder ein Pegelanpasser sinnvoll (Brumm, Pegel).'},
  {id:'spk',n:'Lautsprecherpegel',sp:[['Spannung','bis über 100 V (1000 W an 8 Ω ≈ 89 V)'],['Impedanz','2–16 Ω'],['Stecker','Speakon NL2 / NL4 / NL8'],['Kabel','Querschnitt nach Leistung und Länge, z. B. 2,5 mm² bis ca. 30 m, 4 mm² darüber']],t:'Leistungssignal von der Endstufe zum passiven Lautsprecher. Zu dünne oder lange Leitungen kosten Pegel und verschlechtern die Bass-Kontrolle (Dämpfungsfaktor).'},
  {id:'ela',n:'100-V-Technik (ELA)',sp:[['Prinzip','konstante Spannung 100 V (auch 70 V), Übertrager im Lautsprecher'],['Vorteil','viele Lautsprecher parallel, lange Leitungen, kleine Querschnitte'],['Einsatz','Messehallen, Festinstallation, Durchsagen']],t:'Die Leistung je Lautsprecher wird über Anzapfungen am Übertrager gewählt. Summe der Anzapfungen höchstens ca. 80 % der Verstärkerleistung. Für Musik-PA unüblich.'},
  {id:'ref',n:'dBu, dBV, dBFS',sp:[['dBu','bezogen auf 0,775 V'],['dBV','bezogen auf 1 V'],['dBFS','digitale Vollaussteuerung = 0 dBFS'],['Abgleich','+18 dBu = 0 dBFS (EBU R68) bzw. +24 dBu (SMPTE)']],t:'Der Abgleich bestimmt, wie viel Headroom zwischen analog und digital bleibt. Im Pult Spitzen bei ca. −18 … −6 dBFS halten.'}]},
 {k:'dig',n:'Digital Punkt-zu-Punkt',d:'Digitale Formate für feste Verbindungen zwischen zwei Geräten – ohne Netzwerk-Switch.',items:[
  {id:'aes3',n:'AES3 (AES/EBU)',sp:[['Kanäle','2 pro Leitung'],['Format','bis 24 bit, bis 192 kHz'],['Kabel','110-Ω-Digitalkabel mit XLR, bis ca. 100 m; AES3id: 75 Ω BNC bis ca. 1000 m'],['Takt','im Datenstrom enthalten']],t:'Klassische digitale Zuspielung an Controller und Endstufen mit AES-Eingang (z. B. d&b D80 / D20 / D12, L-Acoustics LA12X) – erspart eine A/D-Wandlung.'},
  {id:'spdif',n:'S/PDIF',sp:[['Kanäle','2'],['Kabel','75 Ω Cinch (koaxial) oder TOSLINK (optisch), kurze Wege'],['Einsatz','Consumer- und Studiogeräte, Zuspieler']],t:'Consumer-Variante von AES3. Für Bühnenwege ungeeignet – bei Bedarf wandeln.'},
  {id:'adat',n:'ADAT Lightpipe',sp:[['Kanäle','8 bei 44,1/48 kHz, 4 bei 96 kHz (S/MUX)'],['Kabel','TOSLINK optisch, ca. 5–10 m'],['Einsatz','Audio-Interfaces, Preamp-Erweiterungen']],t:'Günstige Mehrkanalverbindung im Studio- und Recording-Umfeld.'},
  {id:'madi',n:'MADI (AES10)',sp:[['Kanäle','64 bei 48 kHz (56 im Legacy-Modus), 32 bei 96 kHz'],['Kabel','75 Ω BNC bis ca. 100 m; Glasfaser Multimode bis ca. 2 km'],['Takt','Word Clock separat empfohlen']],t:'Verbreitet bei DiGiCo, Recording und als Austauschformat zwischen Pulten, z. B. Splits zu Broadcast oder Mitschnitt.'},
  {id:'aes50',n:'AES50 / SuperMAC',sp:[['Kanäle','48 × 48 bei 48 kHz (24 × 24 bei 96 kHz) je Port'],['Kabel','Cat5e geschirmt mit EtherCON, bis 100 m'],['Latenz','sehr gering, konstant'],['Takt','im Link enthalten']],t:'Standard bei Midas (M32R, Pro-Serie, HD96) und Behringer (X32, Wing), z. B. mit Midas DL16 / DL32 als Stagebox. Punkt-zu-Punkt – keine Switches dazwischen.'},
  {id:'ultra',n:'ULTRANET',sp:[['Kanäle','16, nur in eine Richtung'],['Kabel','Cat5 mit EtherCON'],['Einsatz','Behringer P16 Personal-Monitoring, Speisung über das Kabel']],t:'Proprietär (Music Tribe). Kein Ethernet – nicht über Netzwerk-Switches führen.'},
  {id:'twl',n:'TWINLANE (Yamaha Rivage)',sp:[['Kanäle','bis 400 bei 48 kHz'],['Kabel','Glasfaser (opticalCON) oder BNC-Koax'],['Topologie','Ring, redundant']],t:'Proprietäres Netzwerk von Rivage PM zwischen Pult, DSP-Engine und I/O-Racks (RPio). Dante-Geräte über HY-Karten anbinden.'},
  {id:'wc',n:'Word Clock',sp:[['Signal','Rechtecktakt in Höhe der Abtastrate (z. B. 48 kHz)'],['Kabel','75 Ω BNC, am Ende mit 75 Ω abschließen'],['Regel','genau ein Taktmaster im System']],t:'Alle digitalen Geräte müssen synchron laufen, sonst Knackser und Aussetzer. Netzwerkformate verteilen den Takt per PTP.'}]},
 {k:'net',n:'Audio-Netzwerke',d:'Audio über Ethernet: viele Kanäle über ein Kabel, flexibles Routing, Redundanz.',items:[
  {id:'dante',n:'Dante (Audinate)',sp:[['Schicht','IP (Layer 3), Gigabit-Ethernet'],['Kanäle','geräteabhängig, z. B. 16 … 512 je Richtung'],['Latenz','einstellbar, z. B. 0,25 / 0,5 / 1 / 2 / 5 ms'],['Takt','PTPv1, im AES67-Modus PTPv2'],['Redundanz','Primary- und Secondary-Netz']],t:'Weit verbreitet: Yamaha (CL, QL, DM7, Rio, Tio), Funkempfänger (z. B. Shure ULX-D, Axient Digital), Stageboxen, Controller. Managed Switches mit QoS (DSCP), Energy Efficient Ethernet aus; Kupfer bis 100 m je Strecke. Routing im Dante Controller.'},
  {id:'aes67',n:'AES67',sp:[['Art','Interoperabilitäts-Standard (AES, 2013)'],['Transport','RTP über IP, meist Multicast'],['Takt','PTPv2 (IEEE 1588-2008)'],['Format','48 kHz, 16/24 bit, Paketzeit 1 ms']],t:'Gemeinsamer Nenner, über den Dante, Ravenna und andere Systeme Audio austauschen. Geräteerkennung und Steuerung sind nicht einheitlich geregelt.'},
  {id:'ravenna',n:'Ravenna',sp:[['Herkunft','ALC NetworX / Lawo'],['Kompatibel','AES67'],['Einsatz','Broadcast, Studio']],t:'Offene IP-Audio-Technologie, vor allem im Rundfunk.'},
  {id:'avb',n:'AVB / Milan',sp:[['Schicht','Ethernet Layer 2, IEEE 802.1 (TSN)'],['Takt','gPTP (IEEE 802.1AS)'],['Latenz','garantiert, z. B. 2 ms über 7 Switches'],['Switches','nur AVB-/Milan-fähige Switches']],t:'Milan ist das Profil der Avnu Alliance mit garantierter Kompatibilität – u. a. bei L-Acoustics (z. B. LA12X, LA7.16, P1) und Meyer Sound.'},
  {id:'sg',n:'SoundGrid (Waves)',sp:[['Schicht','Ethernet Layer 2'],['Einsatz','Plugin-Server, Mehrspur-Recording']],t:'Über Karten in Pulte (z. B. DiGiCo, Yamaha) eingebunden.'},
  {id:'ah',n:'Allen & Heath (SLink / gigaACE / DX)',sp:[['Medium','Cat5e/6 mit EtherCON'],['Einsatz','Stageboxen wie DX168, DT168, GX4816, AB168'],['Hinweis','Kanalzahl und Abtastrate je nach Pultserie (SQ, Avantis, dLive)']],t:'Proprietäre Verbindungen zwischen Pult/MixRack und Stageboxen. Dante über Optionskarten.'},
  {id:'opto',n:'Optocore (DiGiCo)',sp:[['Medium','Glasfaser, Ringtopologie'],['Einsatz','DiGiCo SD-Racks, große Systeme, lange Wege']],t:'Redundantes Glasfasernetz für Pulte und Racks; MADI als Alternative.'},
  {id:'cab',n:'Netzwerk-Kabel & Glasfaser',sp:[['Cat5e/6/6A','bis 100 m je Strecke, auf der Bühne mit EtherCON'],['Multimode','einige 100 m (Gigabit ca. 550 m)'],['Singlemode','10 km und mehr'],['Stecker','opticalCON DUO/QUAD, LC']],t:'Für Strecken über 100 m oder in störreicher Umgebung (Dimmer, Video) Glasfaser verwenden.'}]},
 {k:'ctrl',n:'Steuerung & Synchronisation',d:'Protokolle, die keine Audiosignale transportieren, sondern Geräte steuern oder synchronisieren.',items:[
  {id:'midi',n:'MIDI',sp:[['Datenrate','31,25 kbit/s'],['Kanäle','16'],['Verbindung','5-pol. DIN bis ca. 15 m, USB-MIDI, RTP-MIDI (Netzwerk)']],t:'Szenenwechsel (Program Change), Fernsteuerung von Effekten und Pulten, Keyboards.'},
  {id:'osc',n:'OSC (Open Sound Control)',sp:[['Transport','UDP/IP über Ethernet oder WLAN'],['Einsatz','Fernsteuerung von Pulten (z. B. X32/M32), Show-Control']],t:'Flexibles, textbasiertes Steuerprotokoll.'},
  {id:'tc',n:'Timecode (LTC / MTC)',sp:[['LTC','SMPTE-Timecode als Audiosignal'],['MTC','über MIDI'],['Bildraten','24, 25, 29,97 (Drop Frame), 30 fps']],t:'Synchronisation von Licht, Video, Ton und Playback. In Europa meist 25 fps.'},
  {id:'ptp',n:'PTP (IEEE 1588)',sp:[['Funktion','Taktverteilung im Netzwerk'],['Varianten','PTPv1 (Dante), PTPv2 (AES67), gPTP (AVB/Milan)'],['Prinzip','Grandmaster wird automatisch gewählt']],t:'Ersetzt im Netzwerk die Word-Clock-Leitung.'},
  {id:'oca',n:'AES70 (OCA)',sp:[['Funktion','Steuer- und Überwachungsprotokoll für Netzwerkgeräte'],['Einsatz','Milan-Geräte, d&b-Remote-Netzwerk']],t:'Herstellerübergreifende Gerätesteuerung.'},
  {id:'gpio',n:'GPIO',sp:[['Funktion','Schaltkontakte (Ein- und Ausgänge)'],['Einsatz','Rotlicht, Talkback, Fernstart von Zuspielern']],t:'Einfachste Form der Gerätesteuerung.'},
  {id:'rs',n:'RS-232 / RS-422 / RS-485',sp:[['Art','serielle Schnittstellen'],['Einsatz','Mediensteuerung, Videotechnik, ältere Geräte']],t:'Häufig in Festinstallationen und Konferenztechnik.'},
  {id:'rem',n:'Hersteller-Software',sp:[['d&b','R1 Remote Control, ArrayCalc'],['L-Acoustics','LA Network Manager, Soundvision'],['Yamaha','ProVisionaire, Yamaha Console File Converter'],['Shure / Sennheiser','Wireless Workbench / WSM']],t:'Überwachung von Endstufen und Funk, Laden von Setups, Frequenzplanung.'}]},
 {k:'rf',n:'Funk & In-Ear',d:'Drahtlose Mikrofone und In-Ear-Monitoring – Frequenzen sind begrenzt und müssen geplant werden.',items:[
  {id:'uhf',n:'UHF-Funkmikrofone',sp:[['Bereich','470–608 und 614–698 MHz (Allgemeinzuteilung, professionelle Produktion)'],['Leistung','max. 50 mW ERP'],['Primärnutzer','DVB-T2 – regional belegte Kanäle meiden'],['Planung','intermodulationsfreie Frequenzliste (Shure WWB, Sennheiser WSM)']],t:'Hauptbereich für professionelle Funkstrecken. Vor jeder Veranstaltung Frequenzen scannen.'},
  {id:'gap',n:'Weitere Frequenzbereiche',sp:[['VHF','174–230 MHz'],['736–753 MHz','Allgemeinzuteilung'],['823–832 MHz','LTE-Duplexlücke, wenige Kanäle'],['863–865 MHz','sehr wenige Kanäle'],['1350–1400 / 1785–1805 MHz','1,4- und 1,8-GHz-Bereich'],['2,4 GHz','ISM – teilt sich das Band mit WLAN']],t:'Stand: Allgemeinzuteilungen der Bundesnetzagentur (u. a. Vfg. 37/2026). Vor dem Einsatz die aktuellen Bedingungen prüfen.'},
  {id:'drf',n:'Analog vs. digital',sp:[['Analog','Kompander, sehr geringe Latenz'],['Digital','keine Kompander-Artefakte, mehr Kanäle pro MHz, Latenz ca. 2–3 ms, Verschlüsselung möglich']],t:'Digitale Systeme (z. B. Shure ULX-D / Axient Digital, Sennheiser EW-DX / 6000) erlauben dichtere Frequenzraster.'},
  {id:'iem',n:'In-Ear-Monitoring',sp:[['Übertragung','Sender → Taschenempfänger, meist Stereo'],['Rechtlich','gilt in Deutschland als drahtloses Mikrofon'],['Planung','Abstand zu Funkmikrofon-Frequenzen, Antennen-Combiner']],t:'IEM-Sender und Mikrofonempfänger räumlich und frequenzmäßig trennen.'},
  {id:'ant',n:'Antennen & Verteilung',sp:[['Diversity','zwei Antennen gegen Feldstärke-Einbrüche'],['Splitter','Antennenverteilung für mehrere Empfänger'],['Richtantennen','Paddle / Helix für Reichweite und Störabstand'],['Kabel','möglichst kurz, dämpfungsarmes Koax']],t:'Sichtverbindung Antenne → Sender, Antennen nicht hinter Metall oder LED-Wänden.'}]}];
const WIKIK={dante:/dante/i,aes50:/aes50/i,madi:/madi/i,twl:/twinlane/i,opto:/optocore/i,ah:/slink|gigaace|dx|dsnake/i};
function wikiUse(){const U={},M=S.mic,ts=M.ch.map(c=>mic(c.m).t);const n=t=>ts.filter(x=>x===t).length;
 if(n('dyn')+n('kon'))U.mic=(n('dyn')+n('kon'))+' Mikrofone';if(M.ch.some(c=>c.ph))U.p48=M.ch.filter(c=>c.ph).length+' × 48 V';if(n('di'))U.di=n('di')+' DI-Boxen';if(n('line'))U.line=n('line')+' Line-Signale';if(n('rf'))U.uhf=n('rf')+' Funkstrecken';
 if((M.outs||[]).some(o=>o.t==='iem'))U.iem=(M.outs||[]).filter(o=>o.t==='iem').length+' In-Ear-Wege';
 try{const d=sysDesk(sysIO());Object.entries(WIKIK).forEach(([k,re])=>{if(re.test(d.net||'')||re.test(d.nt||''))U[k]=d.b+' '+d.m})}catch(e){}return U}
function wikiPanel(){const W2=S.mic.wk||'ana',U=wikiUse();
 return `<div class="sec"><h3>Signal- & Protokollarten</h3><div class="alist">${WIKI.map(c=>`<button data-wk="${c.k}" class="${W2===c.k?'on':''}"><i style="background:${W2===c.k?'#DC325A':'#3a3870'}"></i><b>${esc(c.n)}</b><span>${c.items.length}</span></button>`).join('')}</div></div>
 <div class="sec"><h3>${esc(WIKI.find(c=>c.k===W2).n)}</h3><div class="chips">${WIKI.find(c=>c.k===W2).items.map(i=>`<button data-wi="${i.id}" class="${S.mic.wi===i.id?'on':''}">${esc(i.n)}${U[i.id]?' ●':''}</button>`).join('')}</div><p class="hint">● = kommt in diesem Projekt vor.</p></div>
 ${Object.keys(U).length?`<div class="sec"><h3>In diesem Projekt</h3><div class="out"><dl>${Object.entries(U).map(([k,v])=>{const it=WIKI.flatMap(c=>c.items).find(i=>i.id===k);return `<dt>${esc(it?it.n:k)}</dt><dd>${esc(v)}</dd>`}).join('')}</dl></div></div>`:''}`}
function wikiView(){const W2=S.mic.wk||'ana',C=WIKI.find(c=>c.k===W2),U=wikiUse();
 return `<div class="wk"><h2>${esc(C.n)}</h2><p class="wkd">${esc(C.d)}</p>${W2==='ana'?'<div class="pc"><h4>Pegel im Vergleich (dBu)</h4><canvas id="wkC"></canvas></div>':W2==='rf'?'<div class="pc"><h4>Frequenzbereiche für Funkmikrofone und In-Ear (Deutschland)</h4><canvas id="wkC"></canvas></div>':W2==='dig'||W2==='net'?'<div class="pc"><h4>Kanäle je Verbindung (48 kHz)</h4><canvas id="wkC"></canvas></div>':''}
 <div class="wkg">${C.items.map(i=>`<div class="wkc ${S.mic.wi===i.id?'on':''}" id="wk-${i.id}"><h3>${esc(i.n)}${U[i.id]?`<span class="chip">im Projekt: ${esc(U[i.id])}</span>`:''}</h3><dl>${i.sp.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><p>${esc(i.t)}</p></div>`).join('')}</div></div>`}
function wikiDraw(){const W2=S.mic.wk||'ana',cv=$('#wkC');if(!cv)return;
 if(W2==='ana'){const {x,w,h}=cvSetup(cv,0,230),l=60,r=20,X=v=>l+(v+70)/(115)*(w-l-r);x.clearRect(0,0,w,h);x.font='11px Manrope,sans-serif';
  const B=[['Mikrofon (dyn.)',-60,-30,'#2fa36b'],['Mikrofon (Kond.)',-45,-10,'#1eaadc'],['Instrument (Hi-Z)',-20,0,'#e8a317'],['Line Consumer',-12,-4,'#9aa4ae'],['Line Profi',-6,24,'#8E306A'],['Lautsprecher',20,45,'#DC325A']];
  const bh=(h-34)/B.length;B.forEach(([n,a,b,c],i)=>{const y=6+i*bh;x.fillStyle=c;x.fillRect(X(a),y+3,X(b)-X(a),bh-7);x.fillStyle='#e9ecef';x.textAlign='right';x.fillText(n,X(a)-6,y+bh/2+3)});x.textAlign='center';x.fillStyle='#8f97a3';
  for(let v=-70;v<=45;v+=10){x.fillText(v,X(v),h-6);x.strokeStyle='rgba(255,255,255,.08)';x.beginPath();x.moveTo(X(v),2);x.lineTo(X(v),h-20);x.stroke()}
  [[4,'+4 dBu'],[-7.8,'−10 dBV'],[18,'0 dBFS (EBU)']].forEach(([v,t])=>{x.strokeStyle='#fff';x.setLineDash([3,3]);x.beginPath();x.moveTo(X(v),2);x.lineTo(X(v),h-20);x.stroke();x.setLineDash([]);x.fillStyle='#fff';x.fillText(t,X(v),h-20+0)});x.textAlign='left';return}
 if(W2==='rf'){const {x,w,h}=cvSetup(cv,0,96);x.clearRect(0,0,w,h);x.font='11px Manrope,sans-serif';
  const segs=[[160,880],[1330,1830]],tw=(segs[0][1]-segs[0][0])+(segs[1][1]-segs[1][0]),l=10,r=10,gap=26,W=w-l-r-gap;
  const X=f=>f<=segs[0][1]?l+(f-segs[0][0])/tw*W:l+gap+(segs[0][1]-segs[0][0]+f-segs[1][0])/tw*W;
  const BD=[[174,230,'VHF','#5b5bd6'],[470,608,'UHF 470–608','#DC325A'],[614,698,'614–698','#DC325A'],[736,753,'736–753','#8E306A'],[823,832,'823–832','#e8a317'],[863,865,'863–865','#e8a317'],[1350,1400,'1,4 GHz','#2fa36b'],[1785,1805,'1,8 GHz','#2fa36b']];
  x.fillStyle='#1a1842';x.fillRect(l,24,X(880)-l,30);x.fillRect(X(1330),24,X(1830)-X(1330),30);
  BD.forEach(([a,b,n,c],i)=>{x.fillStyle=c;x.fillRect(X(a),24,Math.max(3,X(b)-X(a)),30);x.fillStyle='#e9ecef';x.fillText(n,X(a),i%2?72:16)});
  x.fillStyle='#8f97a3';[200,300,400,500,600,700,800,1400,1600,1800].forEach(f=>{x.fillText(f+' MHz',X(f)-16,h-4)});x.fillStyle='#fff';x.fillText('//',X(880)+8,44);return}
 const D=W2==='dig'?[['AES3',2],['S/PDIF',2],['ADAT',8],['ULTRANET',16],['AES50',48],['MADI',64],['TWINLANE',400]]:[['AES67 (je Stream)',8],['Dante (DM3)',16],['Dante (DM7)',144],['Dante (Rio3224)',32],['Dante (max. Gerät)',512]];
 const {x,w,h}=cvSetup(cv,0,D.length*30+10);x.clearRect(0,0,w,h);x.font='11px Manrope,sans-serif';const l=120,r=40,bh=(h-10)/D.length,mx=Math.log10(600);
 D.forEach(([n,v],i)=>{const y=5+i*bh,ww=Math.log10(v+1)/mx*(w-l-r);x.fillStyle='#8E306A';x.fillRect(l,y+3,ww,bh-7);x.fillStyle='#e9ecef';x.textAlign='right';x.fillText(n,l-6,y+bh/2+4);x.textAlign='left';x.fillText(v,l+ww+5,y+bh/2+4)})}
function wikiRes(){const W2=S.mic.wk||'ana';
 if(W2==='dig'||W2==='net'){const R=[['Analog (Multicore)','Kupfer, je Kanal ein Paar','1','–','ca. 100 m','≈ 0'],['AES3','110 Ω XLR / 75 Ω BNC','2','bis 192 kHz','100 m / 1000 m','sehr gering'],['ADAT','TOSLINK','8 (4 @ 96 kHz)','bis 96 kHz','ca. 10 m','sehr gering'],['MADI','BNC / Glasfaser','64 (32 @ 96 kHz)','bis 96 kHz','100 m / ca. 2 km','sehr gering'],['AES50','Cat5e EtherCON','48 × 48','bis 96 kHz','100 m','sehr gering'],['TWINLANE','Glasfaser / BNC','bis 400','bis 96 kHz','systemabhängig','gering'],['Dante','Ethernet (IP)','bis 512 × 512 je Gerät','bis 192 kHz','100 m je Strecke','0,25–5 ms'],['AES67','Ethernet (IP)','gerätabhängig','48 kHz','100 m je Strecke','ca. 1–2 ms'],['AVB / Milan','Ethernet (Layer 2)','gerätabhängig','48/96 kHz','100 m je Strecke','2 ms garantiert']];
  return `<div class="sum"><b>Übertragungsformate im Vergleich</b></div><table><thead><tr><th>Format</th><th>Medium</th><th>Kanäle</th><th>Abtastrate</th><th>Reichweite</th><th>Latenz</th></tr></thead><tbody>${R.map(r=>`<tr>${r.map((c,i)=>`<td>${i?esc(c):'<b>'+esc(c)+'</b>'}</td>`).join('')}</tr>`).join('')}</tbody></table>`}
 const C=WIKI.find(c=>c.k===W2);return `<div class="sum"><b>${esc(C.n)}</b><span>${C.items.length} Einträge</span></div><table><thead><tr><th>Art</th>${['','',''].map((_,i)=>`<th>Merkmal ${i+1}</th>`).join('')}</tr></thead><tbody>${C.items.map(i=>`<tr class="click" data-wi="${i.id}"><td><b>${esc(i.n)}</b></td>${[0,1,2].map(j=>`<td>${i.sp[j]?esc(i.sp[j][0]+': '+i.sp[j][1]):''}</td>`).join('')}</tr>`).join('')}</tbody></table>`}
document.addEventListener('click',e=>{if(S.mode!=='lex')return;const a=e.target.closest('[data-wk]');if(a){S.mic.wk=a.dataset.wk;S.mic.wi=null;renderPanel();$('#vmic').scrollTop=0;return}
 const b=e.target.closest('[data-wi]');if(b){S.mic.wi=b.dataset.wi;const c=WIKI.find(q=>q.items.some(i=>i.id===b.dataset.wi));if(c)S.mic.wk=c.k;renderPanel();const el=document.getElementById('wk-'+S.mic.wi);if(el)el.scrollIntoView({block:'center',behavior:'smooth'})}});


/* ================= LEXIKON ================= */
function renderLexPanel(){S.lexTab=S.lexTab||'sig';
 $('#tabs').innerHTML=[['sig','Signal- & Protokollarten'],['pol','Richtcharakteristik']].map(([v,l])=>`<button data-tab="${v}" class="${S.lexTab===v?'on':''}">${l}</button>`).join('');
 $('#panel').innerHTML=S.lexTab==='pol'?polPanel():wikiPanel();renderTool();refresh()}
function refreshLex(){const vm=$('#vmic'),st=vm.scrollTop;vm.hidden=false;const pl=S.lexTab==='pol';vm.innerHTML=pl?polView():wikiView();vm.scrollTop=st;$('#hud').hidden=true;$('#legend').hidden=true;if(pl)polDraw();else wikiDraw();$('#res').innerHTML=pl?polRes():wikiRes();save()}
/* ================= EASY / EXPERT ================= */
// Zuordnung: easy = in beiden Modi sichtbar, expert = nur im Expert-Modus, null = noch nicht einsortiert (überall sichtbar)
const UILVL={lex:'easy',room:'expert',mic:'expert',sys:'expert'};
function setUi(u,t){S.ui=u==='expert'?'expert':'easy';document.body.dataset.ui=S.ui;document.querySelectorAll('#modeSw [data-mode]').forEach(b=>{const l=UILVL[b.dataset.mode];b.dataset.lvl=l||'';b.hidden=S.ui==='easy'&&l==='expert'});if(S.ui==='easy'&&UILVL[S.mode]==='expert'){S.mode='lex';document.querySelectorAll('#modeSw button').forEach(q=>q.classList.toggle('on',q.dataset.mode==='lex'));if(t)renderPanel()}document.querySelectorAll('#uiSw [data-ui]').forEach(b=>b.classList.toggle('on',b.dataset.ui===S.ui));save();if(t)toast(S.ui==='easy'?'Easy-Modus':'Expert-Modus')}
$('#uiSw').addEventListener('click',e=>{const b=e.target.closest('[data-ui]');if(b&&b.dataset.ui!==S.ui)setUi(b.dataset.ui,1)});
try{if(RAWSV&&isObj(RAWSV)&&isObj(RAWSV.room)&&Array.isArray(RAWSV.areas))S=cleanState(RAWSV)}catch(e){console.error(e);S=DEF()}RAWSV=null;
if(!S.spk.length)buildMain(true);
if(!S.sys)S.sys=DEF().sys;
if(!S.proj)S.proj={name:''};
if(!Array.isArray(S.mic.outs))S.mic.outs=[];
S.plan={...DEF().plan,...(S.plan||{})};S.plan.move=false;
try{const u=localStorage.getItem('noise.plan');if(u&&okDataImg(u))setPlanImg(u,true);else if(u)localStorage.removeItem('noise.plan')}catch(e){}
if(!S.mic||!Array.isArray(S.mic.ch)){S.mic=DEF().mic}
if(!S.mic.ch.length&&!S.mic.init){loadMicPreset('band');S.mic.init=1}
if(S.mic&&(S.mic.tab==='wiki'||S.mic.tab==='pol'))S.mic.tab='ch';S.mode='lex';setUi(location.hash==='#expert'?'expert':'easy');addEventListener('hashchange',()=>{const m=location.hash==='#expert'?'expert':location.hash==='#easy'?'easy':null;if(m&&m!==S.ui)setUi(m,1)});document.querySelectorAll('#modeSw button').forEach(q=>q.classList.toggle('on',q.dataset.mode===S.mode));
renderPanel();
}

