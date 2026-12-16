'use strict';
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});
{
const KEY='rig.v1', G=9.81;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,d=0)=>isFinite(v)?Number(v).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d}):'–';
const num=(v,d=0)=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:d};

/* ---------- Stammdaten (Richtwerte, bitte prüfen) ---------- */
const MOT=[
 {id:'mpx250',n:'Movecat PLUS-X D8+',cls:'D8+',wll:250,v:4,kw:0.25,a:0.9,mw:22,ckg:0.35,ch:'4×12 ?',len:18,src:'ungeprüft'},
 {id:'sr1',n:'Verlinde Stagemaker SR1',cls:'D8+',wll:125,v:4,kw:0.18,a:0.7,mw:14,ckg:0.3,ch:'4×12 ?',len:20,src:'ungeprüft'},
 {id:'mps500',n:'Movecat PROstage D8+',cls:'D8+',wll:500,v:4,kw:0.5,a:1.5,mw:37,ckg:0.6,ch:'5×15 ?',len:24,src:'ungeprüft'},
 {id:'cm250',n:'Chainmaster D8+ 250 kg',cls:'D8+',wll:250,v:4,kw:0.18,a:0.7,mw:16,ckg:0.35,ch:'4×12',len:13,src:'teilw. Datenblatt'},
 {id:'cm500',n:'Chainmaster D8+ 500 kg',cls:'D8+',wll:500,v:4,kw:0.37,a:1.2,mw:21,ckg:0.59,ch:'5,4×15',len:24,src:'teilw. Datenblatt'},
 {id:'mpl250',n:'Movecat PLUSlite D8+',cls:'D8+',wll:250,v:4,kw:0.25,a:0.9,mw:18,ckg:0.35,ch:'4×12 ?',len:9,src:'ungeprüft'}
];
const GEN=[
 {k:'125 kg D8+',v:'4',kw:'0,18',a:'0,6–0,8'},
 {k:'250 kg D8+',v:'4 / 8 / 16',kw:'0,18–0,5',a:'0,7–1,4'},
 {k:'500 kg D8+',v:'4 / 8 / 16',kw:'0,37–1,1',a:'1,1–2,8'},
 {k:'1000 kg D8+',v:'4 / 8',kw:'0,75–1,5',a:'2,0–3,8'},
 {k:'2000 kg D8+',v:'2 / 4',kw:'1,1–2,2',a:'2,8–5,0'},
 {k:'C1 500 kg (FU)',v:'0–24 stufenlos',kw:'1,1–2,2',a:'3–6 (je FU)'}
];
const TRUSS=[
 {n:'Eigene Eingabe',w:null},
 {n:'Alu 3-Punkt 29 cm (z. B. F33/H30D)',w:5.0},
 {n:'Alu 4-Punkt 29 cm (z. B. F34/H30V)',w:6.5},
 {n:'Alu 4-Punkt 39 cm (z. B. F44/H40V)',w:8.8},
 {n:'Alu 4-Punkt 52 cm (z. B. F54/H52V)',w:12.0},
 {n:'Leiter/Flat 2-Punkt 29 cm',w:3.5}
];
const ROPE=[{n:'Stahlseil Ø 6 mm',w:400},{n:'Stahlseil Ø 8 mm',w:700},{n:'Stahlseil Ø 10 mm',w:1100},{n:'Stahlseil Ø 12 mm',w:1600},{n:'Steelflex 1 t',w:1000},{n:'Steelflex 2 t',w:2000},{n:'Steelflex 3 t',w:3000},{n:'Eigene Tragfähigkeit',w:null}];
/* Anschlagarten: M = Lastanschlagfaktor (DIN EN 13414-1 / Herstellerangaben Rundschlinge), legs = tragende Stränge für Kraftrechnung, ang = Winkel relevant */
const HITCH=[
 {id:'straight',n:'Gerader Zug (direkt, Schäkel/Öse)',M:()=>1,legs:1,ang:false,vt:'z. B. Steelflex/Stahlseil vom Anschlagpunkt direkt auf Schäkel am Motorhaken'},
 {id:'choke',n:'Schnürgang (um Gurt/Träger)',M:()=>0.8,legs:1,ang:false,vt:'z. B. um einen Traversen-Obergurt oder Hallenträger, Schnürwinkel ≥ 120°'},
 {id:'basket',n:'Hängegang / Korb (Basket)',M:b=>b<=0.5?2:b<=45?1.4:b<=60?1:0,legs:2,ang:true,vt:'Klassiker an der Traverse: Steelflex um beide Obergurte, beide Enden in den Schäkel'},
 {id:'leg2',n:'2-Strang-Gehänge / Hahnepot (Bridle)',M:b=>b<=45?1.4:b<=60?1:0,legs:2,ang:true,vt:'Hahnepot zwischen zwei Hallenträgern bzw. 2-Strang an der Last'},
 {id:'leg34',n:'3-/4-Strang-Gehänge',M:b=>b<=45?2.1:b<=60?1.5:0,legs:3,ang:true,vt:'Mehrstranggehänge; rechnerisch tragen nur 3 Stränge (4. Strang nicht ansetzen)'},
 {id:'wrap',n:'Beam-Wrap (umschlungen + Schnürgang)',M:()=>0.8,legs:1,ang:false,vt:'Steelflex mehrfach um Träger, Kantenschutz zwingend; wie Schnürgang ansetzen'}
];
const PHI0={v:[4,8,12,16,20,24],s0:[1.2,1.3,1.45,1.6,1.8,2.0],s1:[1.1,1.12,1.15,1.2,1.25,1.3]};
const C1D=[
 {n:'C1 500 kg variabel (Beispiel)',wll:500,vmin:1,vmax:24,mw:45,ckg:0.6},
 {n:'C1 1000 kg variabel (Beispiel)',wll:1000,vmin:1,vmax:16,mw:60,ckg:1.1},
 {n:'C1 250 kg fest 4 m/min (Beispiel)',wll:250,vmin:4,vmax:4,mw:25,ckg:0.35}
];
const SAFE=[
 {h:'Planung',it:[
  ['gb','Gefährdungsbeurteilung erstellt (Rigging, Personen unter Last, Rettung)','ArbSchG, BetrSichV'],
  ['statik','Tragfähigkeit der Anschlagpunkte (Halle/Dach) vom Betreiber/Statiker freigegeben','Hallenpläne, Punktlasten'],
  ['plan','Rigging-Plan mit Punktlasten, Positionen und Motortypen vorhanden','SQ O2'],
  ['truss','Traverse: zulässige Last nach Herstellertabelle für Spannweite und Lastfall geprüft','SQ P1'],
  ['3p','Bei 3+ Punkten je Traverse: statisch unbestimmt – Lastmessung oder Reserve eingeplant','Höhenversatz verschiebt Last stark'],
  ['klasse','Motorklasse passend: D8 / D8+ / C1 je nach Personen unter der Last','SQ P2, DIN 56950-1']]},
 {h:'Personal',it:[
  ['sk','Verantwortliche/r Sachkundige/r für Veranstaltungsrigging benannt','SQ Q2'],
  ['efk','Elektrofachkraft für Motorsteuerung und Einspeisung','SQ Q1'],
  ['psaga','PSA gegen Absturz geprüft, Rettungskonzept und Rettungsgerät vor Ort','DGUV V 17/18'],
  ['unterw','Unterweisung aller Beteiligten durchgeführt und dokumentiert','']]},
 {h:'Material',it:[
  ['pruef','Motoren: jährliche Prüfung durch Sachkundige/n, Prüfbuch aktuell','DGUV V 54, SQ P2'],
  ['anschl','Anschlagmittel gekennzeichnet (Etikett/Plakette lesbar) und geprüft','Ablegereife'],
  ['steelfl','Steelflex: Prüföffnung/Seele kontrolliert, Mantel unbeschädigt','Herstellervorgabe'],
  ['schaekel','Schäkel: richtige Größe, Bolzen gesichert (Splint/Kabelbinder/Mutter)',''],
  ['kette','Kette verschleißfrei, nicht verdreht, Kettenspeicher passend zur Länge','']]},
 {h:'Montage',it:[
  ['winkel','Spreizwinkel am Hahnepot/Korb ≤ 120° (Neigungswinkel β ≤ 60°)','Tragfähigkeit sinkt stark'],
  ['kante','Kantenschutz an scharfen Kanten, keine Knicke im Stahlseil','D/d-Verhältnis beachten'],
  ['knoten','Traverse am Knotenpunkt/Gurt anschlagen, Diagonalen nicht belasten','Herstellerangabe'],
  ['sekund','Sekundärsicherung für Geräte, Traversenverbinder vollständig gesichert',''],
  ['haken','Hakensicherungen geschlossen, Kettensack frei hängend',''],
  ['last','Lasten entsprechen der Planung (Gewichte geprüft, keine Nachträge ohne Rechnung)','']]},
 {h:'Betrieb',it:[
  ['absperr','Gefahrenbereich beim Fahren abgesperrt, niemand unter bewegter Last (außer C1)','D8+: nur statisch über Personen'],
  ['sicht','Fahren nur mit Sicht auf die Last bzw. Beobachter mit Funk','Kommando-Absprache'],
  ['gleich','Gleichlauf beobachten, Traverse waagerecht halten, Schräglage sofort stoppen',''],
  ['notaus','NOT-HALT erreichbar und getestet','EN 60204-32'],
  ['sperr','Steuerung gegen unbefugtes Fahren gesichert (Schlüssel/abgezogen)','']]}
];

/* ---------- Zustand ---------- */
const DEF=()=>({meta:{id:null,name:''},info:{kunde:'',vst:'',ort:'',datum:'',bearb:'',notiz:''},area:'beam',tab:{beam:'trav',sling:'mittel',motors:'liste',c1:'motor',safety:'liste'},
 beam:{L:8,truss:2,w:6.5,n:2,sup:[0.5,7.5,4],pts:[{n:'Movinglight',x:2,kg:35},{n:'Movinglight',x:4,kg:35},{n:'Movinglight',x:6,kg:35}],udl:[{n:'Kabel/Multicore',a:0,b:8,q:3}],ei:1900,dz:0,mot:'cm500',hh:8},
 sling:{mat:4,wll:1000,hitch:'basket',beta:30,useGeo:false,d:1,l:1.2,load:400,half:true},
 motors:{cnt:{}},
 c1:{list:C1D.map(o=>({...o})),sel:0,v:8,stop:0,load:300,mount:'fest',hang:8,phi:JSON.parse(JSON.stringify(PHI0))},
 safety:{done:{},proj:''}});

/* ---------- Validierung (Schema) für alle geladenen Daten ---------- */
const SAFE_ID=/^[A-Za-z0-9_-]{1,64}$/;
const isId=v=>typeof v==='string'&&SAFE_ID.test(v);
const BAD_KEYS=new Set(['__proto__','prototype','constructor']);
const cN=(v,d,lo,hi)=>{let n=typeof v==='number'?v:parseFloat(String(v??'').replace(',','.'));if(!isFinite(n))n=d;return Math.min(hi,Math.max(lo,n))};
const cI=(v,d,lo,hi)=>Math.round(cN(v,d,lo,hi));
const cS=(v,d,max=120)=>v==null||typeof v==='object'?d:String(v).replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,max);
const cE=(v,list,d)=>list.includes(v)?v:d;
const arr=v=>Array.isArray(v)?v:[];
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const AREA_IDS=['beam','sling','motors','c1','safety'];
const PMETA=[['kunde','Kunde'],['vst','Veranstaltung'],['ort','Ort / Location'],['datum','Datum'],['bearb','Bearbeiter'],['notiz','Notiz']];
const TAB_IDS={beam:['trav','lasten','punkte'],sling:['mittel','art'],motors:['liste','strom'],c1:['motor','phi'],safety:['liste']};
function cleanProject(raw){const D=DEF(),r=obj(raw);
 const b=obj(r.beam),db=D.beam,L=cN(b.L,db.L,0.5,100);
 const beam={L,truss:cI(b.truss,db.truss,0,TRUSS.length-1),w:cN(b.w,db.w,0,500),n:cI(b.n,2,2,3)===3?3:2,
  sup:[0,1,2].map(i=>cN(arr(b.sup)[i],Math.min(db.sup[i],L),0,L)),
  pts:(Array.isArray(b.pts)?b.pts:db.pts).slice(0,200).map(p=>{p=obj(p);return {n:cS(p.n,'Last'),x:cN(p.x,0,0,L),kg:cN(p.kg,0,0,100000)}}),
  udl:(Array.isArray(b.udl)?b.udl:db.udl).slice(0,100).map(u=>{u=obj(u);return {n:cS(u.n,'Streckenlast'),a:cN(u.a,0,0,L),b:cN(u.b,L,0,L),q:cN(u.q,0,0,10000)}}),
  ei:cN(b.ei,db.ei,1,1e7),dz:cN(b.dz,0,-1000,1000),mot:cE(b.mot,MOT.map(m=>m.id),db.mot),hh:cN(b.hh,db.hh,0,100)};
 const sl=obj(r.sling),ds=D.sling;
 const sling={mat:cI(sl.mat,ds.mat,0,ROPE.length-1),wll:cN(sl.wll,ds.wll,0,1e6),hitch:cE(sl.hitch,HITCH.map(h=>h.id),ds.hitch),beta:cN(sl.beta,ds.beta,0,89),
  useGeo:sl.useGeo===true,d:cN(sl.d,ds.d,0,100),l:cN(sl.l,ds.l,0,100),load:cN(sl.load,ds.load,0,1e6),half:sl.half===undefined?ds.half:sl.half===true};
 const mo=obj(r.motors),cnt={};MOT.forEach(m=>cnt[m.id]=cI(obj(mo.cnt)[m.id],0,0,500));
 const motors={cnt,gz:cN(mo.gz,1,0,1),af:cN(mo.af,4,1,10)};
 const c=obj(r.c1);let list=arr(c.list).slice(0,50).map(o=>{o=obj(o);return {n:cS(o.n,'C1-Motor'),wll:cN(o.wll,500,1,1e5),vmin:cN(o.vmin,1,0,100),vmax:cN(o.vmax,16,0,100),mw:cN(o.mw,0,0,1e4),ckg:cN(o.ckg,0,0,50)}});
 if(!list.length)list=C1D.map(o=>({...o}));
 const p=obj(c.phi),pv=arr(p.v).slice(0,20);
 const phi=pv.length>=2&&arr(p.s0).length>=pv.length&&arr(p.s1).length>=pv.length?{v:pv.map(x=>cN(x,0,0,100)),s0:pv.map((_,i)=>cN(p.s0[i],1,1,10)),s1:pv.map((_,i)=>cN(p.s1[i],1,1,10))}:JSON.parse(JSON.stringify(PHI0));
 const c1={list,sel:cI(c.sel,0,0,list.length-1),v:cN(c.v,8,0,100),stop:cI(c.stop,0,0,1),load:cN(c.load,300,0,1e6),mount:cE(c.mount,['fest','klettern'],'fest'),hang:cN(c.hang,8,0,100),phi};
 const sf=obj(r.safety),dn=obj(sf.done),done={};SAFE.forEach(g=>g.it.forEach(([k])=>{if(dn[k]===true)done[k]=true}));
 const inf=obj(r.info),info={};PMETA.forEach(([k])=>info[k]=cS(inf[k],'',k==='notiz'?1000:160));
 return {beam,sling,motors,c1,safety:{done,proj:cS(sf.proj,'',200)},info}}
function cleanState(raw){const r=obj(raw),D=DEF(),m=obj(r.meta),t=obj(r.tab),tab={};
 AREA_IDS.forEach(k=>tab[k]=cE(t[k],TAB_IDS[k],D.tab[k]));
 return {meta:{id:isId(m.id)?m.id:null,name:cS(m.name,D.meta.name)},area:cE(r.area,AREA_IDS,'beam'),tab,...cleanProject(r)}}
let S;
try{S=cleanState(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=DEF()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let MODE='easy';
try{MODE=localStorage.getItem('btlMode')||'easy'}catch(e){}
if(location.hash==='#expert'||location.hash==='#easy')MODE=location.hash.slice(1);
function setMode(m){MODE=m;document.body.classList.toggle('easy',m==='easy');document.querySelectorAll('#mode button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));const hr=$('#hdrReset');if(hr)hr.hidden=m!=='expert';try{localStorage.setItem('btlMode',m)}catch(e){};if(location.hash!=='#'+m)history.replaceState(null,'','#'+m);render()}
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),2600)};
const motById=id=>MOT.find(m=>m.id===id)||MOT[4];

/* ---------- Statik: Durchlaufträger per FEM ---------- */
function solveBeam(B){
 const L=Math.max(0.5,B.L), ns=B.n===3?3:2;
 let sup=B.sup.slice(0,ns).map(x=>Math.min(L,Math.max(0,x)));
 const loads=[]; // udl: [a,b,q]
 loads.push([0,L,B.w]);
 B.udl.forEach(u=>{const a=Math.max(0,Math.min(u.a,u.b)),b=Math.min(L,Math.max(u.a,u.b));if(b>a)loads.push([a,b,u.q])});
 const pts=B.pts.map(p=>({x:Math.min(L,Math.max(0,p.x)),kg:p.kg}));
 let xs=[];const N=140;for(let i=0;i<=N;i++)xs.push(L*i/N);
 xs.push(...sup,...pts.map(p=>p.x));loads.forEach(l=>xs.push(l[0],l[1]));
 xs.sort((a,b)=>a-b);const X=[];xs.forEach(x=>{if(!X.length||x-X[X.length-1]>0.004)X.push(x)});if(L-X[X.length-1]>1e-9)X[X.length-1]=L;
 const near=x=>{let bi=0;X.forEach((v,i)=>{if(Math.abs(v-x)<Math.abs(X[bi]-x))bi=i});return bi};
 const nn=X.length,nd=2*nn;
 const K=Array.from({length:nd},()=>new Float64Array(nd)),F=new Float64Array(nd);
 const EI=Math.max(1,B.ei)*1000/G; // kN·m² -> kgf·m²
 for(let e=0;e<nn-1;e++){const h=X[e+1]-X[e];if(h<=0)continue;const k=EI/h**3;
  const m=[[12,6*h,-12,6*h],[6*h,4*h*h,-6*h,2*h*h],[-12,-6*h,12,-6*h],[6*h,2*h*h,-6*h,4*h*h]];
  const id=[2*e,2*e+1,2*e+2,2*e+3];
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)K[id[i]][id[j]]+=k*m[i][j];
  const xm=(X[e]+X[e+1])/2;let q=0;loads.forEach(l=>{if(xm>l[0]&&xm<l[1])q+=l[2]});
  if(q){F[id[0]]-=q*h/2;F[id[1]]-=q*h*h/12;F[id[2]]-=q*h/2;F[id[3]]+=q*h*h/12}}
 pts.forEach(p=>{F[2*near(p.x)]-=p.kg});
 const K0=K.map(r=>Float64Array.from(r)),F0=Float64Array.from(F);
 const sIdx=sup.map(s=>near(s));
 const pres=sup.map((s,i)=>ns===3&&i===2?num(B.dz)/1000:0);
 let mx=0;for(let i=0;i<nd;i++)mx=Math.max(mx,K[i][i]);const P=mx*1e8;
 sIdx.forEach((i,j)=>{K[2*i][2*i]+=P;F[2*i]+=P*pres[j]});
 // Band-Gauss (SPD, ohne Pivot)
 const A=K,b=F,BW=6;for(let c=0;c<nd;c++){const d=A[c][c];if(!d)continue;const e=Math.min(nd,c+BW);
  for(let r=c+1;r<e;r++){const f=A[r][c]/d;if(!f)continue;for(let k=c;k<e;k++)A[r][k]-=f*A[c][k];b[r]-=f*b[c]}}
 const u=new Float64Array(nd);for(let r=nd-1;r>=0;r--){let s=b[r];for(let k=r+1;k<Math.min(nd,r+BW);k++)s-=A[r][k]*u[k];u[r]=A[r][r]?s/A[r][r]:0}
 const R=sIdx.map(i=>{let s=0;for(let k=0;k<nd;k++)s+=K0[2*i][k]*u[k];return s-F0[2*i]});
 // Querkraft & Moment
 const forces=[...pts.map(p=>[p.x,-p.kg]),...sup.map((s,i)=>[s,R[i]])];
 const M=[],V=[];const NS=300;let Mmax=0,xMmax=0;
 for(let i=0;i<=NS;i++){const x=L*i/NS;let v=0,m=0;
  forces.forEach(([xf,f])=>{if(xf<=x){v+=f;m+=f*(x-xf)}});
  loads.forEach(([a,bb,q])=>{if(x>a){const e=Math.min(x,bb);const w=q*(e-a);v-=w;m-=w*(x-(a+e)/2)}});
  M.push([x,m]);V.push([x,v]);if(Math.abs(m)>Math.abs(Mmax)){Mmax=m;xMmax=x}}
 let dmax=0;for(let i=0;i<nn;i++)if(Math.abs(u[2*i])>Math.abs(dmax))dmax=u[2*i];
 const total=pts.reduce((s,p)=>s+p.kg,0)+loads.reduce((s,l)=>s+(l[1]-l[0])*l[2],0);
 return {L,sup,R,M,V,Mmax,xMmax,dmax:dmax*1000,total,loads,pts};
}

/* ---------- Panels ---------- */
const TABS={beam:[['trav','Traverse'],['lasten','Lasten'],['punkte','Anschlagpunkte']],sling:[['mittel','Anschlagmittel'],['art','Anschlagart']],motors:[['liste','Bestand'],['strom','Stromaufnahme']],c1:[['motor','Motor & Fahrt'],['phi','Beiwerte']],safety:[['liste','Checkliste']]};
const F=(lab,inner,cls='',tag='label')=>`<${tag} class="f ${cls}"><span>${lab}</span>${inner}</${tag}>`;
const I=(k,v,step='any',extra='')=>`<input data-k="${k}" type="number" inputmode="decimal" step="${step}" value="${esc(v)}" ${extra}>`;

function panel(){
 const a=S.area,t=S.tab[a];$('#tabs').innerHTML=TABS[a].map(([k,n])=>`<button data-tab="${k}" class="${k===t?'on':''}">${n}</button>`).join('');let h='';
 if(a==='beam'){const B=S.beam;
  if(t==='trav')h+=F('Traversentyp',`<select data-k="beam.truss">${TRUSS.map((o,i)=>`<option value="${i}" ${+B.truss===i?'selected':''}>${esc(o.n)}${o.w?` · ${fmt(o.w,1)} kg/m`:''}</option>`).join('')}</select>`)+
   `<div class="row2">${F('Länge (m)',I('beam.L',B.L,'0.5'))}${F('Eigengewicht (kg/m)',I('beam.w',B.w,'0.1'))}</div>`+
   `<p class="hint">Eigengewichte sind Richtwerte <span class="tag">ungeprüft</span> – mit Herstellertabelle abgleichen.</p>`+
   `<div class="xp"><h3>Steifigkeit (nur bei 3 Punkten relevant)</h3><div class="row2">${F('Biegesteifigkeit EI (kN·m²)',I('beam.ei',B.ei,'100'))}${F('Mittelpunkt höher (+) / tiefer (–) mm',I('beam.dz',B.dz,'1'))}</div><p class="hint">EI ≈ 1.900 kN·m² für 29-cm-4-Punkt-Alu ist eine Schätzung <span class="tag">ungeprüft</span>. Der Höhenversatz zeigt, wie stark sich die Last bei 3 Punkten verschiebt, wenn ein Motor anders steht.</p></div>`;
  if(t==='lasten'){h+=`<h3>Punktlasten <small style="color:var(--mute);font-weight:500">– auf der Bühne verschiebbar</small></h3><div class="row3" style="font-size:12px;color:var(--mute)"><span>Name</span><span>Position m</span><span>kg</span><span></span></div>`+
   B.pts.map((p,i)=>`<div class="row3"><input data-k="beam.pts.${i}.n" value="${esc(p.n)}" aria-label="Name">${I(`beam.pts.${i}.x`,p.x,'0.05','aria-label="Position"')}${I(`beam.pts.${i}.kg`,p.kg,'1','aria-label="Gewicht"')}<button class="x" data-act="delpt" data-i="${i}" aria-label="Löschen">×</button></div>`).join('')+
   `<button class="add" data-act="addpt">+ Punktlast</button>`+
   `<h3>Streckenlasten</h3><div class="row4" style="font-size:12px;color:var(--mute)"><span>Name</span><span>von m</span><span>bis m</span><span>kg/m</span><span></span></div>`+
   B.udl.map((u,i)=>`<div class="row4"><input data-k="beam.udl.${i}.n" value="${esc(u.n)}" aria-label="Name">${I(`beam.udl.${i}.a`,u.a,'0.1')}${I(`beam.udl.${i}.b`,u.b,'0.1')}${I(`beam.udl.${i}.q`,u.q,'0.5')}<button class="x" data-act="delud" data-i="${i}" aria-label="Löschen">×</button></div>`).join('')+
   `<button class="add" data-act="addud">+ Streckenlast</button><p class="hint">Das Traversen-Eigengewicht wird automatisch als Streckenlast über die ganze Länge gerechnet.</p>`}
  if(t==='punkte'){h+=F('Anzahl Anschlagpunkte',`<div class="seg"><button data-act="n2" class="${B.n!==3?'on':''}">2 Punkte</button><button data-act="n3" class="${B.n===3?'on':''}">3 Punkte</button></div>`,'','div')+
   `<div class="row2">${F('Punkt A (m)',I('beam.sup.0',B.sup[0],'0.05'))}${F('Punkt B (m)',I('beam.sup.1',B.sup[1],'0.05'))}</div>`+(B.n===3?F('Punkt C – Mitte (m)',I('beam.sup.2',B.sup[2],'0.05')):'')+
   F('Motor an den Punkten',`<select data-k="beam.mot">${MOT.map(m=>`<option value="${m.id}" ${B.mot===m.id?'selected':''}>${esc(m.n)} · ${m.wll} kg</option>`).join('')}</select>`)+
   `<div class="xp">${F('Hubhöhe / hängende Kette (m)',I('beam.hh',B.hh,'0.5'))}</div><p class="hint">Positionen gemessen vom linken Traversenende. Kragarme (Überstand) sind erlaubt.</p>`}
 }
 if(a==='sling'){const L=S.sling;
  if(t==='mittel')h+=F('Anschlagmittel',`<select data-k="sling.mat">${ROPE.map((o,i)=>`<option value="${i}" ${+L.mat===i?'selected':''}>${esc(o.n)}${o.w?` · WLL ${fmt(o.w)} kg`:''}</option>`).join('')}</select>`)+
   F('Tragfähigkeit gerader Zug (WLL, kg)',I('sling.wll',L.wll,'50'))+
   `<label class="chk"><input type="checkbox" data-k="sling.half" ${L.half?'checked':''}> Halbe Tragfähigkeit (Last über Personen, doppelte Sicherheit)</label>`+
   `<p class="hint">WLL-Werte sind Richtwerte <span class="tag">ungeprüft</span>, maßgeblich ist das Etikett am Anschlagmittel. Stahlseil-Richtwerte für 6×36-Seil mit Pressklemme.</p>`;
  if(t==='art'){const hi=HITCH.find(x=>x.id===L.hitch)||HITCH[0];
   h+=F('Anschlagart',`<select data-k="sling.hitch">${HITCH.map(o=>`<option value="${o.id}" ${L.hitch===o.id?'selected':''}>${esc(o.n)}</option>`).join('')}</select>`)+`<p class="hint">${esc(hi.vt)}</p>`+
   (hi.ang?`<label class="chk"><input type="checkbox" data-k="sling.useGeo" ${L.useGeo?'checked':''}> Winkel aus Abstand und Stranglänge berechnen</label>`+
    (L.useGeo?`<div class="row2">${F('Abstand der Aufhängepunkte (m)',I('sling.d',L.d,'0.05'))}${F('Stranglänge je Seite (m)',I('sling.l',L.l,'0.05'))}</div>`:F('Neigungswinkel β zur Senkrechten (°)',I('sling.beta',L.beta,'1'))):'')+
   F('Last am Anschlag (kg)',I('sling.load',L.load,'10'))}
 }
 if(a==='motors'){
  if(t==='liste')h+=`<p class="hint">Motorbestand laut btl. Technische Daten sind Richtwerte – bitte gegen Typenschild/Betriebsanleitung prüfen.</p>`+MOT.map(m=>`<div class="scard" style="margin-bottom:8px"><h4>${esc(m.n)}</h4><small style="color:var(--mute)">${m.cls} · ${m.wll} kg · ${m.v} m/min · ${fmt(m.a,1)} A · Kette ${esc(m.ch)} · ${m.len} m</small> <span class="tag ${m.src.startsWith('teilw')?'ok':''}">${esc(m.src)}</span></div>`).join('');
  if(t==='strom')h+=`<p class="hint">Anzahl je Motortyp eintragen – rechts siehst du Summenstrom und Anlaufstrom.</p>`+MOT.map(m=>F(`${esc(m.n)} (${fmt(m.a,1)} A)`,I('motors.cnt.'+m.id,S.motors.cnt[m.id]||0,'1','min="0"'))).join('')+
   `<div class="xp">${F('Gleichzeitigkeitsfaktor',I('motors.gz',S.motors.gz??1,'0.1'))}${F('Anlaufstrom-Faktor (× Nennstrom)',I('motors.af',S.motors.af??4,'0.5'))}</div>`;
 }
 if(a==='c1'){const C=S.c1,m=C.list[C.sel]||C.list[0];
  if(t==='motor')h+=F('C1-Motor',`<select data-k="c1.sel">${C.list.map((o,i)=>`<option value="${i}" ${+C.sel===i?'selected':''}>${esc(o.n)}</option>`).join('')}</select>`)+
   `<div class="row2">${F(`Geschwindigkeit (m/min, ${esc(fmt(m.vmin,1))}–${esc(fmt(m.vmax,1))})`,I('c1.v',C.v,'1'))}${F('Stoppkategorie',`<select data-k="c1.stop"><option value="0" ${+C.stop===0?'selected':''}>0 – ungesteuert</option><option value="1" ${+C.stop===1?'selected':''}>1 – gesteuert</option></select>`)}</div>`+
   `<div class="row2">${F('Nutzlast (kg)',I('c1.load',C.load,'10'))}${F('Aufhängung',`<select data-k="c1.mount"><option value="fest" ${C.mount==='fest'?'selected':''}>Motor fest oben</option><option value="klettern" ${C.mount==='klettern'?'selected':''}>Motor kletternd</option></select>`)}</div>`+
   `<div class="xp">${F('Hängende Kette (m)',I('c1.hang',C.hang,'0.5'))}<h3>Motordaten</h3><div class="row2">${F('Nennlast (kg)',I(`c1.list.${C.sel}.wll`,m.wll,'10'))}${F('Eigengewicht (kg)',I(`c1.list.${C.sel}.mw`,m.mw,'1'))}${F('v min (m/min)',I(`c1.list.${C.sel}.vmin`,m.vmin,'1'))}${F('v max (m/min)',I(`c1.list.${C.sel}.vmax`,m.vmax,'1'))}</div>${F('Name',`<input data-k="c1.list.${C.sel}.n" value="${esc(m.n)}">`)}<button class="add" data-act="addc1">+ Eigenen C1-Motor anlegen</button></div>`+
   `<p class="hint">Die Beispielmotoren sind Platzhalter <span class="tag">ungeprüft</span>. Trag eure echten C1-Motoren mit den Werten aus der Betriebsanleitung ein.</p>`;
  if(t==='phi')h+=`<p class="hint">Dynamikbeiwert φ je Geschwindigkeit. Die Vorgaben sind <b>Annahmen zur Veranschaulichung</b> <span class="tag">ungeprüft</span>. Verbindlich sind Herstellerangaben bzw. DIN 56950-1 und die Statik.</p><div class="row3" style="grid-template-columns:repeat(3,minmax(0,1fr));font-size:12px;color:var(--mute)"><span>m/min</span><span>φ Stopp 0</span><span>φ Stopp 1</span></div>`+
   C.phi.v.map((v,i)=>`<div class="row3" style="grid-template-columns:repeat(3,minmax(0,1fr))">${I(`c1.phi.v.${i}`,v,'1')}${I(`c1.phi.s0.${i}`,C.phi.s0[i],'0.05')}${I(`c1.phi.s1.${i}`,C.phi.s1[i],'0.05')}</div>`).join('')+`<button class="add" data-act="phireset">Vorgaben wiederherstellen</button>`;
 }
 if(a==='safety'){h+=F('Veranstaltung / Ort',`<input data-k="safety.proj" value="${esc(S.safety.proj)}" placeholder="z. B. Messe Halle 3, Stand 12">`)+`<p class="hint">Die Checkliste rechts abhaken. Der Stand wird in diesem Browser gespeichert und kommt mit ins PDF.</p><button class="add" data-act="safereset">Alle Haken entfernen</button>`+
  `<h3>Stoppkategorien kurz</h3><p class="hint"><b>0</b> – Energie sofort weg, Bremse fällt aus voller Fahrt (höchste Spitzenlast).<br><b>1</b> – gesteuert abbremsen, danach Energie weg.<br><b>2</b> – gesteuert abbremsen, Energie bleibt an (nicht für NOT-HALT).</p>`+
  `<h3 class="xp">Regelwerke</h3><p class="hint xp">DGUV Vorschrift 17/18 · DGUV Vorschrift 54 · BetrSichV · DIN 56950-1 · EN 17206 · IGVW SQ P1 (Traversen), SQ P2 (Elektrokettenzüge), SQ O2 (Rigging-Organisation), SQ Q2 (Sachkunde) · EN 60204-32</p>`}
 $('#panel').innerHTML=h;
}

/* ---------- Canvas Helfer ---------- */
const cv=$('#cv'),ctx=cv.getContext('2d');let CW=800,CH=420;
function sizeCv(h){const w=cv.clientWidth||800,d=devicePixelRatio||1;CH=h;CW=w;cv.width=w*d;cv.height=h*d;cv.style.height=h+'px';ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#121130';ctx.fillRect(0,0,w,h)}
const gradH=(x0,x1)=>{const g=ctx.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'#DC325A');g.addColorStop(.5,'#8E306A');g.addColorStop(1,'#2D2D7D');return g};
function txt(t,x,y,o={}){ctx.font=`${o.w||600} ${o.s||12}px Manrope,system-ui`;ctx.fillStyle=o.c||'#ecebf7';ctx.textAlign=o.a||'center';ctx.textBaseline=o.b||'middle';ctx.fillText(t,x,y)}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}

/* ---------- Bühne: Lastverteilung ---------- */
let HIT=[],DRAG=null,LAST=null;
function drawBeam(r){const B=S.beam,xp=MODE==='expert';sizeCv(xp?470:360);HIT=[];
 const pad=34,L=r.L,sx=x=>pad+(CW-2*pad)*x/L,yb=150,bh=16;
 // Maßstab
 ctx.strokeStyle='#3a3970';ctx.lineWidth=1;for(let m=0;m<=L+1e-9;m+=L>12?2:1){const X=sx(m);ctx.beginPath();ctx.moveTo(X,yb+bh+60);ctx.lineTo(X,yb+bh+66);ctx.stroke();txt(fmt(m)+' m',X,yb+bh+76,{s:10,c:'#8d8cb8',w:500})}
 // Streckenlasten (über dem Träger)
 B.udl.forEach((u,i)=>{const a=Math.max(0,Math.min(u.a,u.b)),b=Math.min(L,Math.max(u.a,u.b));if(b<=a)return;const y=yb-34-i*0;const X0=sx(a),X1=sx(b);
  ctx.fillStyle='rgba(220,50,90,.18)';ctx.fillRect(X0,yb-26,X1-X0,22);ctx.strokeStyle='#DC325A';ctx.lineWidth=1;
  for(let X=X0;X<=X1+0.1;X+=Math.max(10,(X1-X0)/Math.max(1,Math.floor((X1-X0)/14)))){ctx.beginPath();ctx.moveTo(X,yb-24);ctx.lineTo(X,yb-5);ctx.stroke();ctx.beginPath();ctx.moveTo(X-3,yb-9);ctx.lineTo(X,yb-4);ctx.lineTo(X+3,yb-9);ctx.stroke()}
  txt(`${u.n} · ${fmt(u.q,1)} kg/m`,(X0+X1)/2,yb-34-(i%2)*13,{s:11,c:'#ffb3c6'});HIT.push({t:'udl',i,x0:X0,x1:X1,y0:yb-30,y1:yb-2})});
 // Ketten + Motoren
 const mt=motById(B.mot);
 r.sup.forEach((s,i)=>{const X=sx(s);ctx.strokeStyle='#c9c8e6';ctx.setLineDash([4,3]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X,8);ctx.lineTo(X,yb-30);ctx.stroke();ctx.setLineDash([]);
  const R=r.R[i],bad=R>mt.wll||R<0;ctx.fillStyle=bad?'#DC325A':'#2D2D7D';rr(X-26,40,52,34,8);ctx.fill();ctx.strokeStyle='#8E306A';ctx.lineWidth=2;ctx.stroke();
  txt(String.fromCharCode(65+i),X,50,{s:12,w:800});txt(fmt(R)+' kg',X,64,{s:11,w:700});
  txt(fmt(s,2)+' m',X,86,{s:10,c:'#b9b8dc',w:500});HIT.push({t:'sup',i,x0:X-28,x1:X+28,y0:36,y1:96})});
 // Träger
 ctx.fillStyle=gradH(sx(0),sx(L));rr(sx(0),yb,sx(L)-sx(0),bh,4);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;for(let X=sx(0)+10;X<sx(L);X+=16){ctx.beginPath();ctx.moveTo(X,yb+2);ctx.lineTo(X+8,yb+bh-2);ctx.stroke()}
 txt(`Traverse ${fmt(L,1)} m · ${fmt(B.w,1)} kg/m`,sx(L/2),yb+bh+8,{s:10,c:'#b9b8dc',b:'top',w:500});
 // Punktlasten (unter dem Träger)
 const lanes=[];B.pts.forEach((p,i)=>{const x=Math.min(L,Math.max(0,p.x)),X=sx(x);let lane=0;while(lanes[lane]!==undefined&&Math.abs(lanes[lane]-X)<70)lane++;lanes[lane]=X;const y=yb+bh+10+lane*0;
  const by=yb+bh+22+(lane%2)*22;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X,yb+bh);ctx.lineTo(X,by);ctx.stroke();
  ctx.fillStyle='#fff';rr(X-32,by,64,20,6);ctx.fill();txt(`${fmt(p.kg)} kg`,X,by+10,{s:11,c:'#121130',w:800});
  HIT.push({t:'pt',i,x0:X-34,x1:X+34,y0:by-2,y1:by+22})});
 // Momentenlinie
 if(xp){const y0=yb+bh+100,hM=CH-y0-40;const Mm=Math.max(...r.M.map(m=>Math.abs(m[1])))||1;
  txt('Biegemoment',pad,y0+4,{a:'left',s:11,c:'#b9b8dc',b:'top'});
  const ym=y0+hM/2;ctx.strokeStyle='#3a3970';ctx.beginPath();ctx.moveTo(sx(0),ym);ctx.lineTo(sx(L),ym);ctx.stroke();
  ctx.beginPath();ctx.moveTo(sx(0),ym);r.M.forEach(([x,m])=>ctx.lineTo(sx(x),ym+m/Mm*(hM/2-6)));ctx.lineTo(sx(L),ym);ctx.closePath();ctx.fillStyle='rgba(142,48,106,.45)';ctx.fill();ctx.strokeStyle='#DC325A';ctx.lineWidth=1.5;ctx.stroke();
  const X=sx(r.xMmax);txt(`max ${fmt(Math.abs(r.Mmax)*G/1000,2)} kNm`,X,ym+(r.Mmax/Mm)*(hM/2-6)+(r.Mmax>0?12:-12),{s:11,w:700})}
 txt('Punktlasten und Anschlagpunkte mit der Maus / dem Finger verschieben',CW/2,CH-8,{s:10,c:'#8d8cb8',w:500});
 LAST={sx,L,pad};
}
function pick(e){const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;for(let i=HIT.length-1;i>=0;i--){const h=HIT[i];if(x>=h.x0&&x<=h.x1&&y>=h.y0&&y<=h.y1)return {...h,mx:x}}return null}
cv.addEventListener('pointerdown',e=>{if(S.area!=='beam')return;const h=pick(e);if(!h)return;DRAG=h;cv.setPointerCapture(e.pointerId);
 if(h.t==='udl'){const u=S.beam.udl[h.i];DRAG.a0=u.a;DRAG.b0=u.b}});
cv.addEventListener('pointermove',e=>{if(S.area!=='beam'||!LAST)return;const b=cv.getBoundingClientRect(),x=e.clientX-b.left;
 if(!DRAG){cv.style.cursor=pick(e)?'grab':'default';return}
 const {L,pad}=LAST,toM=X=>Math.round(Math.min(L,Math.max(0,(X-pad)/(CW-2*pad)*L))*20)/20;
 if(DRAG.t==='pt')S.beam.pts[DRAG.i].x=toM(x);
 if(DRAG.t==='sup')S.beam.sup[DRAG.i]=toM(x);
 if(DRAG.t==='udl'){const d=Math.round(((x-DRAG.mx)/(CW-2*pad)*L)*20)/20;let a=DRAG.a0+d,bb=DRAG.b0+d;const w=bb-a;if(a<0){a=0;bb=w}if(bb>L){bb=L;a=L-w}S.beam.udl[DRAG.i].a=+a.toFixed(2);S.beam.udl[DRAG.i].b=+bb.toFixed(2)}
 stage();});
const endDrag=()=>{if(DRAG){DRAG=null;DIRTY=true;save();panel();pstat()}};cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);

/* ---------- Bühne: Anschlagart ---------- */
function slingCalc(){const L=S.sling,hi=HITCH.find(x=>x.id===L.hitch)||HITCH[0];let beta=num(L.beta);
 if(hi.ang&&L.useGeo){const h=num(L.d)/2,l=num(L.l);beta=l>h?Math.asin(h/l)*180/Math.PI:90}
 if(!hi.ang)beta=0;
 const M=hi.M(beta),wll=num(L.wll)*(L.half?0.5:1),cap=wll*M,load=num(L.load);
 const leg=hi.ang?load/(hi.legs*Math.cos(beta*Math.PI/180)):load;
 return {hi,beta,M,wll,cap,load,leg,util:cap?load/cap:Infinity};}
function drawSling(c){sizeCv(380);const cx=CW/2,top=40,ly=270;
 ctx.strokeStyle='#5a59a0';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(cx-220,top);ctx.lineTo(cx+220,top);ctx.stroke();txt('Anschlagpunkt / Träger',cx,top-16,{s:11,c:'#b9b8dc'});
 const lw=4,col=gradH(cx-150,cx+150);ctx.lineWidth=lw;ctx.strokeStyle=col;
 const b=c.beta*Math.PI/180,id=c.hi.id;
 const drawLoad=(y,w=180)=>{ctx.fillStyle='#ecebf7';rr(cx-w/2,y,w,46,8);ctx.fill();txt(`${fmt(c.load)} kg`,cx,y+23,{s:16,c:'#121130',w:800})};
 if(id==='straight'||id==='choke'||id==='wrap'){ctx.beginPath();ctx.moveTo(cx,top);ctx.lineTo(cx,ly);ctx.stroke();
  if(id!=='straight'){ctx.beginPath();ctx.ellipse(cx,top,18,10,0,0,Math.PI*2);ctx.stroke()}
  if(id==='wrap'){ctx.beginPath();ctx.ellipse(cx,top,24,14,0,0,Math.PI*2);ctx.stroke()}
  drawLoad(ly)}
 else{const H=ly-top-30,dx=Math.min(200,Math.tan(Math.min(b,1.3))*H),apexUp=id==='basket';
  if(apexUp){// Korb: Schlinge unter Last, Enden oben im Haken
   ctx.beginPath();ctx.moveTo(cx,top);ctx.lineTo(cx-dx,ly);ctx.moveTo(cx,top);ctx.lineTo(cx+dx,ly);ctx.stroke();drawLoad(ly,Math.max(120,2*dx+40))}
  else{const n=id==='leg34'?3:2;const xs=n===3?[cx-dx,cx,cx+dx]:[cx-dx,cx+dx];
   xs.forEach(x=>{ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(cx,ly-20);ctx.stroke()});
   ctx.fillStyle='#ecebf7';ctx.beginPath();ctx.arc(cx,ly-20,7,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(cx,ly-13);ctx.lineTo(cx,ly);ctx.stroke();drawLoad(ly)}
  // Winkel
  ctx.strokeStyle='#ffd27a';ctx.lineWidth=1.5;const ax=apexUp?cx:cx,ay=apexUp?top:ly-20,dir=apexUp?1:-1;
  ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax,ay+dir*90);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();apexUp?ctx.arc(ax,ay,60,Math.PI/2-b,Math.PI/2,false):ctx.arc(ax,ay,60,-Math.PI/2,-Math.PI/2+b,false);ctx.stroke();
  txt(`β = ${fmt(c.beta)}°`,ax+44,ay+dir*76,{s:13,c:'#ffd27a',w:700,a:'left'});
  txt(`je Strang ≈ ${fmt(c.leg)} kg`,cx,ly+64,{s:12,c:'#b9b8dc'})}
}

/* ---------- C1 ---------- */
function phiAt(v,stop){const P=S.c1.phi,arr=stop?P.s1:P.s0,vs=P.v.map(Number);const idx=vs.map((x,i)=>i).sort((a,b)=>vs[a]-vs[b]);
 const V=idx.map(i=>vs[i]),A=idx.map(i=>num(arr[i],1));if(v<=V[0])return A[0];if(v>=V[V.length-1])return A[A.length-1];
 for(let i=0;i<V.length-1;i++)if(v>=V[i]&&v<=V[i+1])return A[i]+(A[i+1]-A[i])*(v-V[i])/(V[i+1]-V[i]);return A[0]}
function c1Calc(v,stop,load){const C=S.c1,m=C.list[C.sel]||C.list[0];const phi=phiAt(v,stop),chain=num(C.hang)*num(m.ckg);
 const dynMass=load+(C.mount==='klettern'?num(m.mw):0);
 const hookTop=C.mount==='fest'?num(m.mw)+(load+chain)*phi:dynMass*phi+chain;
 const equiv=load*phi,maxLoad=num(m.wll)/phi;return {m,phi,chain,hookTop,equiv,maxLoad,stat:load+num(m.mw)+chain}}
function drawC1(){sizeCv(360);const C=S.c1,m=C.list[C.sel]||C.list[0];const pad=46,vmax=Math.max(4,num(m.vmax)),vmin=Math.min(num(m.vmin),vmax);
 const pts=[];for(let i=0;i<=40;i++){const v=vmin+(vmax-vmin)*i/40;pts.push(v)}
 const ys=[...pts.map(v=>c1Calc(v,0,num(C.load)).hookTop),num(m.wll)*1.2+num(m.mw)];const ymax=Math.max(...ys)*1.1,ymin=0;
 const sx=v=>pad+(CW-pad-16)*(vmax===vmin?0.5:(v-vmin)/(vmax-vmin)),sy=y=>CH-36-(CH-70)*(y-ymin)/(ymax-ymin);
 ctx.strokeStyle='#2c2b5e';ctx.lineWidth=1;for(let k=0;k<=4;k++){const y=ymax*k/4;ctx.beginPath();ctx.moveTo(pad,sy(y));ctx.lineTo(CW-16,sy(y));ctx.stroke();txt(fmt(y),pad-6,sy(y),{a:'right',s:10,c:'#8d8cb8',w:500})}
 [vmin,(vmin+vmax)/2,vmax].forEach(v=>txt(fmt(v)+' m/min',sx(v),CH-20,{s:10,c:'#8d8cb8',w:500}));
 txt('Last am oberen Haken (kg)',pad,14,{a:'left',s:11,c:'#b9b8dc'});
 const line=(stop,col,lab)=>{ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.beginPath();pts.forEach((v,i)=>{const y=sy(c1Calc(v,stop,num(C.load)).hookTop);i?ctx.lineTo(sx(v),y):ctx.moveTo(sx(v),y)});ctx.stroke();
  const v=pts[pts.length-1];txt(lab,sx(v)-4,sy(c1Calc(v,stop,num(C.load)).hookTop)-12,{a:'right',s:11,c:col,w:700})};
 line(0,'#DC325A','Stopp 0');line(1,'#9fa0ff','Stopp 1');
 const sv=Math.min(vmax,Math.max(vmin,num(C.v))),cur=c1Calc(sv,+C.stop,num(C.load));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(sx(sv),sy(cur.hookTop),6,0,7);ctx.fill();
 txt(`${fmt(cur.hookTop)} kg`,sx(sv),sy(cur.hookTop)-16,{s:12,w:800})}

/* ---------- Motoren ---------- */
function drawMotors(){sizeCv(330);const pad=12,rowH=(CH-30)/MOT.length,maxW=500,x0=Math.min(220,CW*.42);
 txt('Nennlast D8+ (kg)',x0,12,{a:'left',s:11,c:'#b9b8dc'});
 MOT.forEach((m,i)=>{const y=26+i*rowH;txt(m.n,x0-10,y+rowH/2,{a:'right',s:12,w:600});const w=(CW-x0-70)*m.wll/maxW;
  ctx.fillStyle=gradH(x0,x0+w);rr(x0,y+rowH*0.2,Math.max(4,w),rowH*0.6,5);ctx.fill();txt(`${m.wll} kg · ${m.v} m/min`,x0+w+6,y+rowH/2,{a:'left',s:11,c:'#d8d7f0',w:600})})}

/* ---------- Stage + Ergebnisse ---------- */
const pill=u=>u>1?'<span class="pill b">überlastet</span>':u>0.85?'<span class="pill w">knapp</span>':'<span class="pill">i. O.</span>';
const barH=u=>`<div class="bar"><i class="${u>1?'bad':''}" style="width:${Math.min(100,u*100)}%"></i></div>`;
let CUR=null;
function stage(){const a=S.area;const K=[],W=[];let t='',s='',res='';
 if(a==='beam'){const B=S.beam,r=solveBeam(B),mt=motById(B.mot);CUR=r;drawBeam(r);
  t='Lastverteilung an der Traverse';s=`${r.sup.length} Anschlagpunkte · Gesamtlast ${fmt(r.total)} kg`;
  const maxR=Math.max(...r.R);K.push(['Gesamtlast',fmt(r.total)+' kg'],['Höchste Punktlast',fmt(maxR)+' kg'],['Motor',mt.wll+' kg D8+']);
  if(MODE==='expert'){K.push(['Max. Biegemoment',fmt(Math.abs(r.Mmax)*G/1000,2)+' kNm']);if(r.sup.length===3)K.push(['Durchbiegung (Schätzung)',fmt(Math.abs(r.dmax),1)+' mm'])}
  r.R.forEach((R,i)=>{if(R<0)W.push(`Punkt ${String.fromCharCode(65+i)} hebt ab (${fmt(R)} kg): Kette wird schlaff, die Traverse kippt bzw. die Last verteilt sich anders. Punkte verschieben oder Last umverteilen.`);else if(R>mt.wll)W.push(`Punkt ${String.fromCharCode(65+i)}: ${fmt(R)} kg übersteigt die Nennlast des Motors (${mt.wll} kg).`)});
  if(r.sup.length===3)W.push('y|3 Punkte an einer Traverse sind statisch unbestimmt: schon wenige Millimeter Höhenunterschied verschieben die Last deutlich. Lastmessung (Loadcells) empfohlen.');
  const over=r.sup.length?[Math.min(...r.sup),r.L-Math.max(...r.sup)]:[0,0];if(over.some(o=>o>r.L*0.25))W.push('y|Langer Kragarm: zulässige Kragarmlänge und Last nach Traversen-Herstellertabelle prüfen.');
  const chain=num(B.hh)*mt.ckg;
  res=`<h3>Anschlagpunkte</h3><div class="scroll"><table class="stack"><thead><tr><th>Punkt</th><th>Position</th><th>Last am Motorhaken</th><th>kN</th>${MODE==='expert'?'<th>Last oben (inkl. Motor + Kette)</th>':''}<th>Auslastung</th><th></th></tr></thead><tbody>`+
   r.sup.map((x,i)=>{const R=r.R[i],u=R/mt.wll;return `<tr><td><b>${String.fromCharCode(65+i)}</b></td><td class="n">${fmt(x,2)} m</td><td class="n"><b>${fmt(R)} kg</b></td><td class="n">${fmt(R*G/1000,2)}</td>${MODE==='expert'?`<td class="n">${fmt(R+mt.mw+chain)} kg</td>`:''}<td>${barH(u)}<small>${fmt(u*100)} %</small></td><td>${pill(u)}</td></tr>`}).join('')+
   `<tr><td><b>Summe</b></td><td></td><td class="n"><b>${fmt(r.R.reduce((a,b)=>a+b,0))} kg</b></td><td class="n">${fmt(r.R.reduce((a,b)=>a+b,0)*G/1000,2)}</td>${MODE==='expert'?'<td></td>':''}<td></td><td></td></tr></tbody></table></div>`+
   `<h3 style="margin-top:14px">Lasten</h3><div class="scroll"><table class="stack"><thead><tr><th>Last</th><th>Art</th><th>Position</th><th>Gewicht</th></tr></thead><tbody>`+
   `<tr><td>Traverse (Eigengewicht)</td><td>Strecke</td><td>0–${fmt(r.L,2)} m</td><td class="n">${fmt(r.L*B.w)} kg</td></tr>`+
   B.pts.map(p=>`<tr><td>${esc(p.n)}</td><td>Punkt</td><td>${fmt(p.x,2)} m</td><td class="n">${fmt(p.kg)} kg</td></tr>`).join('')+
   B.udl.map(u=>`<tr><td>${esc(u.n)}</td><td>Strecke ${fmt(u.q,1)} kg/m</td><td>${fmt(Math.min(u.a,u.b),2)}–${fmt(Math.max(u.a,u.b),2)} m</td><td class="n">${fmt(Math.abs(u.b-u.a)*u.q)} kg</td></tr>`).join('')+
   `</tbody></table></div><p class="note">Rechnung als Durchlaufträger (Euler-Bernoulli), Anschlagpunkte als starre Auflager. Ersetzt keine Traversen-Statik und keine Prüfung der zulässigen Traversenlast nach Herstellertabelle.${MODE==='expert'?` Last oben = Motorhakenlast + Motoreigengewicht (${mt.mw} kg) + ${fmt(B.hh,1)} m Kette (${fmt(chain,1)} kg), ohne Dynamik.`:''}</p>`}
 if(a==='sling'){const c=slingCalc();drawSling(c);t='Anschlagart & Tragfähigkeit';s=`${c.hi.n} · Lastanschlagfaktor M = ${fmt(c.M,1)}`;
  K.push(['Zulässige Last',fmt(c.cap)+' kg'],['Last',fmt(c.load)+' kg'],['Auslastung',isFinite(c.util)?fmt(c.util*100)+' %':'–']);if(c.hi.ang)K.push(['Neigungswinkel β',fmt(c.beta)+'°']);
  if(c.M===0)W.push('Neigungswinkel über 60° (Spreizwinkel über 120°): nicht zulässig.');else if(c.util>1)W.push('Last übersteigt die zulässige Tragfähigkeit dieser Anschlagart.');
  if(c.hi.ang&&c.beta>45&&c.M>0)W.push('y|Über 45° fällt die Tragfähigkeit auf die nächste Stufe. Längere Stränge reduzieren den Winkel.');
  const L=S.sling,wll=num(L.wll)*(L.half?0.5:1);
  res=`<h3>Tragfähigkeit je Anschlagart für dieses Anschlagmittel (${fmt(wll)} kg ${L.half?'– halbiert':''})</h3><div class="scroll"><table class="stack"><thead><tr><th>Anschlagart</th><th>Faktor M</th><th>zul. Last</th><th>Auslastung</th></tr></thead><tbody>`+
   [['Gerader Zug',1],['Schnürgang',0.8],['Hängegang parallel (β 0°)',2],['Hängegang / 2-Strang β ≤ 45°',1.4],['Hängegang / 2-Strang β 45–60°',1],['3-/4-Strang β ≤ 45°',2.1],['3-/4-Strang β 45–60°',1.5]].map(([n,M])=>{const u=c.load/(wll*M);return `<tr><td>${n}</td><td class="n">${fmt(M,1)}</td><td class="n"><b>${fmt(wll*M)} kg</b></td><td>${pill(u)}</td></tr>`}).join('')+
   `</tbody></table></div><h3 style="margin-top:14px">Stahlseil vs. Steelflex</h3><div class="scroll"><table class="stack"><thead><tr><th>Thema</th><th>Stahlseil (Pressklemme)</th><th>Steelflex (Rundschlinge, Stahlseele)</th></tr></thead><tbody>
   <tr><td>Einsatz</td><td>Gerader Zug, Hahnepot, feste Längen</td><td>Korb um Traversengurte, Beam-Wrap, Schnürgang</td></tr>
   <tr><td>Umlenkung</td><td>Kleine Durchmesser mindern die Tragfähigkeit (D/d beachten), keine Knicke</td><td>Flexibel, aber Kantenschutz an Kanten</td></tr>
   <tr><td>Prüfung</td><td>Drahtbrüche, Quetschungen, Korrosion, Klemme</td><td>Prüföffnung (Seele), Mantel, Etikett – mind. jährlich</td></tr>
   <tr><td>Ablegen</td><td>Drahtbrüche, Klanken, Knicke, Pressklemme beschädigt</td><td>Seele sichtbar/beschädigt, Mantel durch, Etikett fehlt</td></tr></tbody></table></div>
   <p class="note">Faktoren nach DIN EN 13414-1 (Drahtseil-Anschlagmittel) bzw. üblichen Herstellerangaben für Rundschlingen. Maßgeblich bleibt das Etikett. Kraft je Strang = Last ÷ (Stränge × cos β).</p>`}
 if(a==='motors'){drawMotors();t='Motorenübersicht';s='Bestand btl · Last, Geschwindigkeit, Stromaufnahme';
  const M=S.motors,gz=num(M.gz??1,1),af=num(M.af??4,4);let n=0,I=0,big=0;MOT.forEach(m=>{const c=num(M.cnt[m.id]);n+=c;I+=c*m.a;if(c)big=Math.max(big,m.a)});
  const Ib=I*gz,Ia=Ib+big*(af-1);K.push(['Motoren',fmt(n)],['Summenstrom',fmt(Ib,1)+' A'],['Mit Anlauf (1 Motor)',fmt(Ia,1)+' A']);
  if(Ia>16)W.push('y|Über 16 A: Einspeisung CEE 32 A bzw. mehrere Steuerungen/Abgänge vorsehen (Selektivität, Leitungsschutz prüfen – Elektrofachkraft).');
  res=`<h3>Motorbestand</h3><div class="scroll"><table class="stack"><thead><tr><th>Motor</th><th>Klasse</th><th>Last</th><th>v</th><th>Leistung</th><th>Strom 400 V</th><th>Eigengew.</th><th>Kette</th><th>Länge</th><th>Daten</th></tr></thead><tbody>`+
   MOT.map(m=>`<tr><td><b>${esc(m.n)}</b></td><td>${m.cls}</td><td class="n">${m.wll} kg</td><td class="n">${m.v} m/min</td><td class="n">${fmt(m.kw,2)} kW</td><td class="n">≈ ${fmt(m.a,1)} A</td><td class="n">${m.mw} kg</td><td>${esc(m.ch)} · ${fmt(m.ckg,2)} kg/m</td><td class="n">${m.len} m</td><td><span class="tag ${m.src.startsWith('teilw')?'ok':''}">${esc(m.src)}</span></td></tr>`).join('')+
   `</tbody></table></div><h3 style="margin-top:14px">Richtwerte nach Lastklasse</h3><div class="scroll"><table class="stack"><thead><tr><th>Klasse</th><th>Geschwindigkeit</th><th>Leistung</th><th>Nennstrom 400 V</th></tr></thead><tbody>`+
   GEN.map(g=>`<tr><td>${g.k}</td><td>${g.v} m/min</td><td>${g.kw} kW</td><td>${g.a} A</td></tr>`).join('')+`</tbody></table></div>
   <h3 style="margin-top:14px">Motorklassen</h3><div class="scroll"><table class="stack"><thead><tr><th>Klasse</th><th>Bedeutung</th><th>Über Personen</th></tr></thead><tbody>
   <tr><td><b>D8</b></td><td>Standard-Kettenzug</td><td>Nein – nur mit zusätzlicher Sicherung (Sekundärsicherung)</td></tr>
   <tr><td><b>D8+</b></td><td>Erhöhte Sicherheit (z. B. 2. Bremse, halbe Nennlast)</td><td>Halten ja, Bewegen nur ohne Personen darunter</td></tr>
   <tr><td><b>C1</b></td><td>Bewegen über Personen, mit Überwachung (Last, Endlagen, Gleichlauf)</td><td>Ja, im Rahmen der Gefährdungsbeurteilung</td></tr></tbody></table></div>
   <p class="note">Ströme sind Schätzwerte aus der Motorleistung (I ≈ P ÷ (√3 · 400 V · cos φ · η)) <span class="tag">ungeprüft</span>. Chainmaster-Werte teilweise aus Händler-Datenblättern (Ultra-DC-Modelle); euer Modell kann abweichen – Typenschild prüfen.</p>`}
 if(a==='c1'){drawC1();const C=S.c1,v=num(C.v),cur=c1Calc(v,+C.stop,num(C.load));const m=cur.m;
  t='C1-Motor: Geschwindigkeit, Stoppkategorie, Hakenlast';s=`${m.n} · ${fmt(v)} m/min · Stoppkategorie ${C.stop}`;
  K.push(['φ',fmt(cur.phi,2)],['Last oben (dyn.)',fmt(cur.hookTop)+' kg'],['Max. Nutzlast',fmt(cur.maxLoad)+' kg'],['Last oben (statisch)',fmt(cur.stat)+' kg']);
  if(v>num(m.vmax)||v<num(m.vmin))W.push(`Geschwindigkeit außerhalb des Motorbereichs (${fmt(m.vmin,1)}–${fmt(m.vmax,1)} m/min).`);
  if(num(C.load)>cur.maxLoad)W.push(`Nutzlast ${fmt(C.load)} kg ist bei ${fmt(v)} m/min und Stoppkategorie ${C.stop} zu hoch (max. ${fmt(cur.maxLoad)} kg).`);
  if(+C.stop===0&&v>8)W.push('y|Stoppkategorie 0 bei hoher Geschwindigkeit: Bremse fällt aus voller Fahrt – hohe Spitzenlast auf Anschlagpunkt und Traverse. Wenn möglich Stoppkategorie 1 (Rampe) nutzen.');
  const sp=[...new Set(S.c1.phi.v.map(Number).filter(x=>x>=num(m.vmin)&&x<=num(m.vmax)).concat([num(m.vmin),num(m.vmax)]))].sort((a,b)=>a-b);
  res=`<h3>Tabelle für ${esc(m.n)} bei ${fmt(C.load)} kg Nutzlast</h3><div class="scroll"><table class="stack"><thead><tr><th>m/min</th><th>φ Stopp 0</th><th>max. Nutzlast Stopp 0</th><th>Last oben Stopp 0</th><th>φ Stopp 1</th><th>max. Nutzlast Stopp 1</th><th>Last oben Stopp 1</th></tr></thead><tbody>`+
   sp.map(v=>{const a=c1Calc(v,0,num(C.load)),b=c1Calc(v,1,num(C.load));return `<tr><td class="n"><b>${fmt(v)}</b></td><td class="n">${fmt(a.phi,2)}</td><td class="n">${fmt(a.maxLoad)} kg</td><td class="n">${fmt(a.hookTop)} kg</td><td class="n">${fmt(b.phi,2)}</td><td class="n">${fmt(b.maxLoad)} kg</td><td class="n">${fmt(b.hookTop)} kg</td></tr>`}).join('')+
   `</tbody></table></div><p class="note"><b>Rechenweg:</b> max. Nutzlast = Nennlast ÷ φ. Last oben (Motor fest) = Motoreigengewicht + (Nutzlast + hängende Kette) × φ; Motor kletternd = (Nutzlast + Motor) × φ + Kette. φ-Werte sind Annahmen zur Veranschaulichung <span class="tag">ungeprüft</span> – verbindlich sind Betriebsanleitung des Herstellers, DIN 56950-1 und die Freigabe der Anschlagpunkte (Statik).</p>`}
 if(a==='safety'){sizeCv(1);cv.style.height='0px';const all=SAFE.flatMap(g=>g.it),done=all.filter(i=>S.safety.done[i[0]]).length;
  t='Sicherheit beim Rigging';s=`${done} von ${all.length} Punkten erledigt`;K.push(['Erledigt',`${done} / ${all.length}`],['Fortschritt',fmt(done/all.length*100)+' %']);
  if(done<all.length)W.push(`y|Noch offen: ${all.length-done} Punkte. Erst fahren/freigeben, wenn alles geklärt ist.`);
  res=`<div class="sgrid">${SAFE.map(g=>`<div class="scard"><h4>${g.h}</h4>${g.it.map(([k,l,r])=>`<label><input type="checkbox" data-safe="${k}" ${S.safety.done[k]?'checked':''}><span>${esc(l)}${r?`<small class="xp">${esc(r)}</small>`:''}</span></label>`).join('')}</div>`).join('')}</div>`+
   `<p class="note">Die Checkliste ersetzt keine Gefährdungsbeurteilung und keine Sachkunde. Verantwortlich ist die/der benannte Sachkundige für Veranstaltungsrigging.</p>`}
 else cv.style.display='block';
 cv.style.display=a==='safety'?'none':'block';
 $('#st-t').textContent=t;$('#st-s').textContent=s;
 $('#kpis').innerHTML=K.map(([l,v])=>`<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('');
 $('#warns').innerHTML=W.map(w=>w.startsWith('y|')?`<div class="wbox y">${esc(w.slice(2))}</div>`:`<div class="wbox">${esc(w)}</div>`).join('');
 $('#res').innerHTML=res?`<div class="rin">${res}</div>`:'';
}
function render(){pstat();document.querySelectorAll('#modeSw button').forEach(b=>b.classList.toggle('on',b.dataset.a===S.area));panel();stage()}

/* ---------- Eingaben ---------- */
function setPath(path,val){const k=path.split('.');if(k.some(x=>BAD_KEYS.has(x)))return;let o=S;for(let i=0;i<k.length-1;i++){if(o[k[i]]===undefined)o[k[i]]={};o=o[k[i]]}o[k[k.length-1]]=val}
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset.k)return;const k=el.dataset.k;let v=el.type==='checkbox'?el.checked:el.type==='number'?num(el.value):el.value;
 if(k==='beam.truss'||k==='sling.mat'||k==='c1.sel'||k==='c1.stop')v=+v;
 setPath(k,v);
 if(k==='beam.truss'&&TRUSS[v].w)S.beam.w=TRUSS[v].w;
 if(k==='sling.mat'&&ROPE[v].w)S.sling.wll=ROPE[v].w;
 if(k==='beam.L'){const L=Math.max(0.5,v);S.beam.sup=S.beam.sup.map(x=>Math.min(x,L))}
 DIRTY=true;save();if(k==='meta.name'){pstat();return}stage();pstat();
 if(['beam.truss','sling.mat','sling.hitch','sling.useGeo','c1.sel','beam.mot'].includes(k)||el.type==='checkbox')panel()});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.safe!==undefined){S.safety.done[el.dataset.safe]=el.checked;DIRTY=true;save();stage();pstat()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.m)return setMode(b.dataset.m);
 if(b.dataset.a){S.area=b.dataset.a;save();return render()}
 if(b.dataset.tab){S.tab[S.area]=b.dataset.tab;save();return panel()}
 const a=b.dataset.act,i=+b.dataset.i;if(!a)return;
 if(a==='addpt')S.beam.pts.push({n:'Last',x:+(S.beam.L/2).toFixed(2),kg:25});
 if(a==='delpt')S.beam.pts.splice(i,1);
 if(a==='addud')S.beam.udl.push({n:'Streckenlast',a:1,b:3,q:5});
 if(a==='delud')S.beam.udl.splice(i,1);
 if(a==='n2')S.beam.n=2;
 if(a==='n3'){S.beam.n=3;const s=S.beam.sup;s[2]=+((Math.min(s[0],s[1])+Math.max(s[0],s[1]))/2).toFixed(2)}
 if(a==='addc1'){S.c1.list.push({n:'Mein C1-Motor',wll:500,vmin:1,vmax:16,mw:45,ckg:0.6});S.c1.sel=S.c1.list.length-1}
 if(a==='phireset')S.c1.phi=JSON.parse(JSON.stringify(PHI0));
 if(a==='safereset')S.safety.done={};
 if(a==='resetdlg')return openReset();
 if(a==='doreset'){S=cleanState({meta:S.meta,info:S.info,area:S.area,tab:S.tab});DIRTY=true;closeModal();save();render();return toast('Alle Werte zurückgesetzt')}
 if(a==='pdfdlg')return openPdf();
 if(a==='pall'){modal.querySelectorAll('[data-ps]').forEach(x=>x.checked=b.dataset.v==='1');return}
 if(a==='pdfall'){const {sel,cov}=pdfSel();if(!sel.length&&!cov)return toast('Bitte mindestens einen Bereich auswählen');closeModal();return pdf(sel,cov)}
 if(a==='pdfcur'){pdfSel();closeModal();return pdf([S.area],false)}
 if(a==='xlsdlg')return openXls();
 if(a==='xin'){closeModal();return $('#xin').click()}
 if(a==='xlsx'){closeModal();return exportXlsx()}
 if(a==='psave')return saveProject();
 if(a==='psaveas')return saveProject(true);
 if(a==='projlist')return showProjects();
 if(a==='mclose')return closeModal();
 if(a==='iapply')return applyImport();
 if(a==='popen'){const p=PLIST.items.find(x=>x.id===b.dataset.id);if(p)openProject(p);return}
 if(a==='pdel'){if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Wirklich löschen?';return}const id=b.dataset.id;deleteProject(id,PLIST.src).then(()=>{PLIST.items=PLIST.items.filter(x=>x.id!==id);if(S.meta.id===id){S.meta.id=null;pstat()}drawProjects($('#psearch')?.value||'');toast('Projekt gelöscht')});return}
 if(a==='pnew'){S=cleanState({area:S.area,tab:S.tab});DIRTY=false;save();render();drawProjects('',true);toast('Neues Projekt angelegt');return}
 save();render()});

/* ---------- Projekte ---------- */
const PKEY='rig.v1.projects';let DB=null,DIRTY=false;
(async()=>{try{DB=await window.claude?.use?.('db')}catch(e){DB=null}})();
const clone=o=>JSON.parse(JSON.stringify(o));
const projData=()=>clone({beam:S.beam,sling:S.sling,motors:S.motors,c1:S.c1,safety:S.safety,info:S.info});
const withTimeout=(p,ms=10000)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
const cleanEntry=p=>{p=obj(p);return isId(p.id)?{id:p.id,name:cS(p.name,'Projekt'),updated:cS(p.updated,'',40),data:typeof p.data==='string'&&p.data.length<2e6?p.data:'{}'}:null};
const cleanList=l=>arr(l).slice(0,1000).map(cleanEntry).filter(Boolean);
const localList=()=>{try{return cleanList(JSON.parse(localStorage.getItem(PKEY)||'[]'))}catch(e){return[]}};
const localSave=l=>{try{localStorage.setItem(PKEY,JSON.stringify(l))}catch(e){}};
async function listProjects(){if(DB){try{const q=await withTimeout(DB.collection('projects').get());return {src:'team',items:cleanList(q.docs.map(d=>{const v=obj(d.data());return {id:v.id||d.id,name:v.name,updated:v.updated,data:v.data}}))}}catch(e){}}return {src:'local',items:localList()}}
async function saveProject(asNew){let name=(S.meta.name||'').trim();if(!name){showProjects(true);toast('Bitte zuerst einen Projektnamen eingeben');return}
 if(asNew&&S.meta.id){name+=' (Kopie)';S.meta.id=null}S.meta.name=name;if(!isId(S.meta.id))S.meta.id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 const doc={id:S.meta.id,name,updated:new Date().toISOString(),data:JSON.stringify(projData())};let where='Team-Ablage';
 try{if(!DB)throw 0;await withTimeout(DB.doc('projects/'+doc.id).set(doc))}catch(e){const l=localList().filter(p=>p.id!==doc.id);l.push(doc);localSave(l);where='diesem Browser'}
 DIRTY=false;save();pstat();toast(`Projekt „${name}“ gespeichert (${where})`);if(!$('#dlg').hidden&&PLIST)showProjects()}
async function deleteProject(id,src){if(!isId(id))return;try{if(src==='team'&&DB)await withTimeout(DB.doc('projects/'+id).delete());else localSave(localList().filter(p=>p.id!==id))}catch(e){toast('Löschen fehlgeschlagen')}}
function openProject(p){let d={};try{d=JSON.parse(p.data)}catch(e){return toast('Projekt ist beschädigt')}
 S=cleanState({...obj(d),area:S.area,tab:S.tab,meta:{id:p.id,name:p.name}});closeModal();DIRTY=false;save();render();closeModal();toast(`„${p.name}“ geöffnet`)}
function pstat(){const el=$('#projName');if(!el)return;const nm=(S.meta.name||'').trim();
 el.innerHTML=`${nm?'Projekt: <b>'+esc(nm)+'</b>':'Unbenanntes Projekt'}${DIRTY?' · <span class="dirty">● nicht gespeichert</span>':S.meta.id?' · gespeichert':''}`}
const modal=$('#dlg');
function dlg(title,html,wide){modal.innerHTML=`<div class="dbox ${wide?'wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="dhd"><h2>${esc(title)}</h2><button class="dx" data-act="mclose" aria-label="Schließen">✕</button></div><div class="dbd">${html}</div></div>`;modal.hidden=false}
function showModal(html){const m=html.match(/^\s*<h2>([\s\S]*?)<\/h2>/);const tmp=document.createElement('div');tmp.innerHTML=m?m[1]:'';dlg(tmp.textContent,m?html.slice(m[0].length):html,/<table/.test(html))}
function closeModal(){modal.hidden=true;modal.innerHTML='';IMPORT=null}
modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeModal();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();saveProject()}});
function openXls(){dlg('Excel',`<p>Die Excel enthält alle Eingaben dieses Projekts: das Blatt <b>Einstellungen</b> sowie Tabellen für <b>Punktlasten</b>, <b>Streckenlasten</b>, <b>Motoren</b>, <b>C1-Motoren</b>, <b>Beiwerte</b> und die <b>Sicherheit</b>. Zur Info kommen die aktuellen Ergebnisse dazu.</p>
 <ol class="steps"><li>Excel exportieren und Werte in der Spalte „Wert“ bzw. in den Tabellen ändern.</li><li>Die Spalten „Schlüssel“ und „ID“ so lassen.</li><li>Geänderte Excel hier hochladen. Vor dem Übernehmen siehst du jede Änderung mit altem und neuem Wert.</li><li>Die Änderungen werden ins Projekt übernommen – danach speichern.</li></ol>
 <div class="dact"><button class="btn" data-act="xin">Geänderte Excel hochladen</button><button class="btn pri" data-act="xlsx">Excel exportieren</button></div>`)}
const PDFKEY='rig.v1.pdf';
function openPdf(){let sel=AREAS.map(x=>x[0]),cov=true;try{const v=JSON.parse(localStorage.getItem(PDFKEY)||'null');if(v&&Array.isArray(v.sel)){sel=v.sel.filter(x=>AREA_IDS.includes(x));cov=v.cov!==false}}catch(e){}
 dlg('PDF exportieren',`<p class="hint">Das Projekt-PDF enthält ein Deckblatt mit den Projektdaten und für jeden ausgewählten Bereich eine oder mehrere Seiten, so wie die Bereiche gerade eingestellt sind.</p>
 <div class="pgs"><div class="pgrp"><b>Rigging</b>${AREAS.map(([k,n])=>`<label class="chk"><input type="checkbox" data-ps="${k}" ${sel.includes(k)?'checked':''}> ${esc(n)}</label>`).join('')}</div></div>
 <label class="chk"><input type="checkbox" id="pCov" ${cov?'checked':''}> Deckblatt mit Projektdaten</label>
 <div class="row"><button class="btn sm" data-act="pall" data-v="1">Alle auswählen</button><button class="btn sm" data-act="pall" data-v="0">Keine</button></div>
 <div class="dact"><button class="btn" data-act="pdfcur">Nur aktuelle Ansicht</button><button class="btn pri" data-act="pdfall">Projekt-PDF erstellen</button></div>`)}
function pdfSel(){const sel=[...modal.querySelectorAll('[data-ps]')].filter(x=>x.checked).map(x=>x.dataset.ps),cov=!!$('#pCov')?.checked;try{localStorage.setItem(PDFKEY,JSON.stringify({sel,cov}))}catch(e){}return {sel,cov}}
function openReset(){dlg('Zurücksetzen',`<p>Alle Werte in allen Bereichen auf Standard zurücksetzen? Projektname und Projektdaten bleiben erhalten.</p><div class="dact"><button class="btn" data-act="mclose">Abbrechen</button><button class="btn danger" data-act="doreset">Zurücksetzen</button></div>`)}
let PLIST=null;
async function showProjects(focus){dlg('Projekt','<p class="hint">Lade …</p>');PLIST=await listProjects();drawProjects('',focus)}
function drawProjects(f,focus){const it=PLIST.items.filter(p=>(p.name||'').toLowerCase().includes(f.toLowerCase())).sort((a,b)=>String(b.updated).localeCompare(String(a.updated)));
 const I=S.info;
 dlg('Projekt',`<div class="pgrid"><label class="pf"><span>Projektname</span><input type="text" data-k="meta.name" value="${esc(S.meta.name)}" placeholder="z. B. Messe Halle 3 – Stand 12" maxlength="120"></label>${PMETA.map(([k,l])=>k==='notiz'?`<label class="pf full"><span>${l}</span><textarea data-k="info.${k}" rows="2" maxlength="1000">${esc(I[k])}</textarea></label>`:`<label class="pf"><span>${l}</span><input type="${k==='datum'?'date':'text'}" data-k="info.${k}" value="${esc(I[k])}" maxlength="160"></label>`).join('')}</div>
 <div class="dact"><button class="btn" data-act="pnew">Neues Projekt</button>${S.meta.id?'<button class="btn" data-act="psaveas">Als Kopie speichern</button>':''}<button class="btn pri" data-act="psave">Speichern</button></div>
 <h3 class="dh3">Gespeicherte Projekte <small>${PLIST.items.length}</small></h3>
 ${DIRTY&&PLIST.items.length?'<p class="hint warnt">Das aktuelle Projekt hat ungespeicherte Änderungen. Beim Öffnen eines anderen Projekts gehen sie verloren.</p>':''}
 ${PLIST.items.length>5?`<input id="psearch" placeholder="Projekte suchen …" value="${esc(f)}">`:''}
 ${it.length?`<div class="plist">${it.map(p=>`<div class="pit ${p.id===S.meta.id?'cur':''}"><div class="pin"><b>${esc(p.name)}</b><small>${p.updated&&isFinite(new Date(p.updated))?'gespeichert '+esc(new Date(p.updated).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})):''}</small></div><div class="row"><button class="btn sm" data-act="popen" data-id="${esc(p.id)}">${p.id===S.meta.id?'Neu laden':'Öffnen'}</button><button class="btn sm" data-act="pdel" data-id="${esc(p.id)}">Löschen</button></div></div>`).join('')}</div>`:'<p class="hint">Noch keine Projekte gespeichert.</p>'}
 <p class="hint">${PLIST.src==='team'?'Projekte liegen in der Team-Ablage und sind für alle mit Zugriff auf dieses Tool sichtbar.':'Projekte werden in diesem Browser gespeichert (Team-Ablage hier nicht erreichbar).'} Zum Weitergeben oder Sichern die Excel exportieren – sie lässt sich überall wieder hochladen.</p>
 <div class="dact"><button class="btn sm" data-act="resetdlg">Alle Werte zurücksetzen</button><button class="btn sm" data-act="xin">Excel hochladen</button><button class="btn sm" data-act="xlsx">Excel exportieren</button></div>`);
 const s=$('#psearch');if(s){if(f){s.focus();s.setSelectionRange(f.length,f.length)}s.oninput=()=>drawProjects(s.value)}
 if(focus)setTimeout(()=>modal.querySelector('[data-k="meta.name"]')?.focus(),30)}

/* ---------- Downloads ---------- */
let DL=null;(async()=>{try{DL=await window.claude?.use?.('downloads')}catch(e){DL=null}})();
async function dl(name,blob,bytes){if(!DL)return toast('Download ist hier nicht verfügbar');
 try{await DL.save({filename:name,data:blob});toast('Gespeichert: '+name)}catch(e){try{await DL.save({filename:name,data:bytes()});toast('Gespeichert: '+name)}catch(e2){toast('Download abgebrochen')}}}
const fname=ext=>`RigItUp_${(S.meta.name||'Projekt').replace(/[^\p{L}\p{N} _-]/gu,'').trim().replace(/\s+/g,'_')||'Projekt'}_${new Date().toLocaleDateString('de-DE').replace(/\./g,'-')}.${ext}`;

/* ---------- PDF (ganzes Projekt) ---------- */
const AREAS=[['beam','Lastverteilung'],['sling','Anschlagarten'],['motors','Motoren'],['c1','C1 & Stoppkategorie'],['safety','Sicherheit']];
async function pdf(SEL=AREAS.map(x=>x[0]),COVER=true){if(!window.jspdf)return toast('PDF-Bibliothek lädt noch …');const {jsPDF}=window.jspdf;const d=new jsPDF({unit:'mm',format:'a4'});const W=210;const back=S.area;
 const g=[[220,50,90],[142,48,106],[45,45,125]];
 const head=sub=>{for(let i=0;i<60;i++){const t=i/59,c=t<.5?g[0].map((v,k)=>v+(g[1][k]-v)*t*2):g[1].map((v,k)=>v+(g[2][k]-v)*(t-.5)*2);d.setFillColor(...c);d.rect(i*W/60,24,W/60+.2,1.2,'F')}
  try{d.addImage(document.querySelector('header img').src,'PNG',W-14-28,5,28,18.4)}catch(e){}
  d.setFont('helvetica','bold');d.setFontSize(18);d.setTextColor(23,22,58);d.text('Rig it up!',14,14);d.setFontSize(10);d.setFont('helvetica','normal');d.text((S.meta.name||'Projekt')+'  ·  '+sub,14,20);return 32};
 const LIST=AREAS.filter(x=>SEL.includes(x[0]));let y=0,first=true;
 if(COVER){y=head('Projektübersicht');d.setFontSize(10);
  [['Projekt',S.meta.name||'–'],...PMETA.map(([k,l])=>[l,S.info[k]||'–']),['Erstellt',new Date().toLocaleString('de-DE')],['Inhalt',LIST.map(a=>a[1]).join(', ')||'–']].forEach(([k,v])=>{d.setFont('helvetica','bold');d.text(k,14,y);d.setFont('helvetica','normal');const l=d.splitTextToSize(String(v),W-64);d.text(l,50,y);y+=5.5*l.length+0.5});first=false}
 LIST.forEach(([a,an])=>{S.area=a;stage();if(!first)d.addPage();first=false;y=head(an)
  d.setFontSize(9);d.setTextColor(90);d.setFont('helvetica','normal');d.text($('#st-t').textContent+'  ·  '+$('#st-s').textContent,14,y);y+=5;
  if(a!=='safety'){const img=cv.toDataURL('image/jpeg',.9);let h=(W-28)*cv.height/cv.width;if(h>110)h=110;const w=h*cv.width/cv.height;d.setFillColor(18,17,48);d.rect(14,y,W-28,h,'F');d.addImage(img,'JPEG',14+(W-28-w)/2,y,w,h);y+=h+6}
  d.setTextColor(23,22,58);d.setFontSize(10);
  document.querySelectorAll('#kpis > div').forEach(k=>{d.setFont('helvetica','bold');d.text(k.querySelector('b').textContent,14,y);d.setFont('helvetica','normal');d.text(k.querySelector('span').textContent,70,y);y+=5});y+=2;
  document.querySelectorAll('#warns div').forEach(w=>{const l=d.splitTextToSize('! '+w.textContent,W-28);if(y+l.length*4.5>285){d.addPage();y=16}d.setTextColor(180,30,70);d.text(l,14,y);y+=l.length*4.5});d.setTextColor(23,22,58);y+=2;
  if(a==='safety'){d.setFontSize(9);if(S.safety.proj){d.setFont('helvetica','bold');d.text('Veranstaltung: '+S.safety.proj,14,y);y+=6}
   SAFE.forEach(gp=>{if(y>275){d.addPage();y=16}d.setFont('helvetica','bold');d.text(gp.h,14,y);y+=5;d.setFont('helvetica','normal');gp.it.forEach(([k,l])=>{if(y>282){d.addPage();y=16}d.rect(15,y-3,3,3);if(S.safety.done[k])d.text('x',15.6,y-.4);const ll=d.splitTextToSize(l,W-36);d.text(ll,21,y);y+=ll.length*4.3+1});y+=2});
   y+=8;if(y>280){d.addPage();y=20}d.text('Datum / Unterschrift Sachkundige/r: ______________________________',14,y);y+=8}
  else [...document.querySelectorAll('#res table')].forEach(tb=>{const rows=[...tb.rows].map(r=>[...r.cells].map(c=>c.textContent.replace(/\s+/g,' ').trim()));const n=rows[0].length,cw=(W-28)/n;d.setFontSize(n>7?6.5:8);
   rows.forEach((r,ri)=>{const lines=r.map(c=>d.splitTextToSize(c,cw-2));const h=Math.max(...lines.map(l=>l.length))*3.6+2;if(y+h>285){d.addPage();y=16}
    if(ri===0){d.setFillColor(241,239,248);d.rect(14,y-3.5,W-28,h,'F');d.setFont('helvetica','bold')}else d.setFont('helvetica','normal');
    lines.forEach((l,ci)=>d.text(l,14+ci*cw+1,y));y+=h;d.setDrawColor(226,225,236);d.line(14,y-3.5,W-14,y-3.5)});y+=6});
  const note=[...document.querySelectorAll('#res .note')].map(n=>n.textContent).join(' ');if(note){d.setFontSize(7.5);d.setTextColor(100);const l=d.splitTextToSize(note,W-28);if(y+l.length*3.4>288){d.addPage();y=16}d.text(l,14,y);d.setTextColor(23,22,58)}});
 S.area=back;render();
 const pages=d.getNumberOfPages();for(let p=1;p<=pages;p++){d.setPage(p);d.setFontSize(7);d.setTextColor(140);d.text('btl Veranstaltungstechnik · Rig it up! · Ergebnisse ersetzen keine Statik und keine Sachkundigen-Prüfung · Seite '+p+'/'+pages,14,292)}
 await dl(fname('pdf'),d.output('blob'),()=>new Uint8Array(d.output('arraybuffer')))}

/* ---------- Excel ---------- */
const KV=[
 ['Traverse','beam.L','Traversenlänge','m','n'],['Traverse','beam.w','Eigengewicht Traverse','kg/m','n'],['Traverse','beam.n','Anzahl Anschlagpunkte','2 oder 3','n'],
 ['Traverse','beam.sup.0','Position Punkt A','m ab linkem Ende','n'],['Traverse','beam.sup.1','Position Punkt B','m ab linkem Ende','n'],['Traverse','beam.sup.2','Position Punkt C (nur bei 3 Punkten)','m ab linkem Ende','n'],
 ['Traverse','beam.mot','Motor an den Punkten (ID)',MOT.map(m=>m.id).join(' / '),'mot'],['Traverse','beam.hh','Hubhöhe / hängende Kette','m','n'],
 ['Traverse','beam.ei','Biegesteifigkeit EI','kN·m²','n'],['Traverse','beam.dz','Mittelpunkt höher (+) / tiefer (–)','mm','n'],
 ['Anschlag','sling.wll','Tragfähigkeit gerader Zug (WLL)','kg','n'],['Anschlag','sling.half','Halbe Tragfähigkeit (über Personen)','ja / nein','b'],
 ['Anschlag','sling.hitch','Anschlagart (ID)',HITCH.map(h=>h.id).join(' / '),'hitch'],['Anschlag','sling.useGeo','Winkel aus Abstand + Stranglänge','ja / nein','b'],
 ['Anschlag','sling.beta','Neigungswinkel β','°','n'],['Anschlag','sling.d','Abstand Aufhängepunkte','m','n'],['Anschlag','sling.l','Stranglänge je Seite','m','n'],['Anschlag','sling.load','Last am Anschlag','kg','n'],
 ['Motoren','motors.gz','Gleichzeitigkeitsfaktor','0–1','n'],['Motoren','motors.af','Anlaufstrom-Faktor','× Nennstrom','n'],
 ['C1','c1.sel','Gewählter C1-Motor','Nr. aus Blatt „C1-Motoren“','sel'],['C1','c1.v','Geschwindigkeit','m/min','n'],['C1','c1.stop','Stoppkategorie','0 oder 1','stop'],
 ['C1','c1.load','Nutzlast','kg','n'],['C1','c1.mount','Aufhängung','fest / klettern','mount'],['C1','c1.hang','Hängende Kette','m','n'],
 ['Sicherheit','safety.proj','Veranstaltung / Ort (Checkliste)','Text','s'],
 ...PMETA.map(([k,l])=>['Projekt','info.'+k,l,k==='datum'?'JJJJ-MM-TT':'Text','s'])];
const getP=p=>p.split('.').reduce((o,k)=>o==null?undefined:o[k],S);
const tsv=t=>t==='b'?(v=>v?'ja':'nein'):t==='sel'?(v=>num(v)+1):(v=>v??'');
async function exportXlsx(){if(!window.XLSX)return toast('Excel-Bibliothek lädt noch …');const X=XLSX,wb=X.utils.book_new();
 const add=(name,rows,cols)=>{const ws=X.utils.aoa_to_sheet(rows);ws['!cols']=cols.map(w=>({wch:w}));X.utils.book_append_sheet(wb,ws,name)};
 add('Info',[['Rig it up! – Projektdatei'],['Projekt',S.meta.name||''],['Projekt-ID',S.meta.id||''],['Exportiert am',new Date().toLocaleString('de-DE')],[],
  ['So geht’s','Werte in den Blättern ändern, Zeilen in den Tabellen ergänzen oder löschen, Datei speichern und in Rig it up! über „Excel ↑“ hochladen.'],
  ['Wichtig','Blattnamen, Spaltenüberschriften und die Spalten „Schlüssel“ und „ID“ nicht ändern. Das Blatt „Ergebnisse“ wird beim Hochladen ignoriert.']],[16,110]);
 add('Einstellungen',[['Bereich','Schlüssel','Bezeichnung','Wert','Einheit / Optionen'],...KV.map(([b,k,l,u,t])=>[b,k,l,tsv(t)(getP(k)??({'motors.gz':1,'motors.af':4})[k]),u])],[12,14,38,14,48]);
 add('Punktlasten',[['Name','Position (m)','Gewicht (kg)'],...S.beam.pts.map(p=>[p.n,p.x,p.kg])],[30,14,14]);
 add('Streckenlasten',[['Name','von (m)','bis (m)','Last (kg/m)'],...S.beam.udl.map(u=>[u.n,u.a,u.b,u.q])],[30,12,12,14]);
 add('Motoren',[['ID','Motor','Nennlast (kg)','Nennstrom (A)','Anzahl'],...MOT.map(m=>[m.id,m.n,m.wll,m.a,num(S.motors.cnt[m.id])])],[10,30,14,14,10]);
 add('C1-Motoren',[['Nr.','Name','Nennlast (kg)','v min (m/min)','v max (m/min)','Eigengewicht (kg)','Kette (kg/m)'],...S.c1.list.map((m,i)=>[i+1,m.n,m.wll,m.vmin,m.vmax,m.mw,m.ckg])],[6,32,14,14,14,16,13]);
 add('Beiwerte',[['m/min','φ Stopp 0','φ Stopp 1'],...S.c1.phi.v.map((v,i)=>[v,S.c1.phi.s0[i],S.c1.phi.s1[i]])],[10,12,12]);
 add('Sicherheit',[['ID','Bereich','Prüfpunkt','erledigt (ja/nein)'],...SAFE.flatMap(g=>g.it.map(([k,l])=>[k,g.h,l,S.safety.done[k]?'ja':'nein']))],[10,12,80,16]);
 const r=solveBeam(S.beam),mt=motById(S.beam.mot),c=slingCalc(),cc=c1Calc(num(S.c1.v),+S.c1.stop,num(S.c1.load));
 add('Ergebnisse',[['Nur zur Info – wird beim Hochladen ignoriert'],[],['Lastverteilung','Position (m)','Last (kg)','Last (kN)','Auslastung Motor'],
  ...r.sup.map((x,i)=>['Punkt '+String.fromCharCode(65+i),+x.toFixed(2),Math.round(r.R[i]),+(r.R[i]*G/1000).toFixed(2),Math.round(r.R[i]/mt.wll*100)+' %']),['Gesamtlast','',Math.round(r.total)],
  ['Max. Biegemoment (kNm)','',+(Math.abs(r.Mmax)*G/1000).toFixed(2)],[],
  ['Anschlag',c.hi.n],['Faktor M',c.M],['Zulässige Last (kg)',Math.round(c.cap)],['Auslastung',isFinite(c.util)?Math.round(c.util*100)+' %':'–'],[],
  ['C1',cc.m.n],['φ',+cc.phi.toFixed(2)],['Last oben dynamisch (kg)',Math.round(cc.hookTop)],['Max. Nutzlast (kg)',Math.round(cc.maxLoad)]],[28,14,12,12,16]);
 const bytes=X.write(wb,{bookType:'xlsx',type:'array'});
 await dl(fname('xlsx'),new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),()=>new Uint8Array(bytes))}

let IMPORT=null;
const fl=(o,p='',out={})=>{if(o&&typeof o==='object'){for(const k in o)fl(o[k],p?p+'.'+k:k,out)}else out[p]=o;return out};
const norm=d=>{d=clone(d);const dn={};for(const k in d.safety.done)if(d.safety.done[k])dn[k]=true;d.safety.done=dn;const cn={};MOT.forEach(m=>cn[m.id]=num(d.motors.cnt[m.id]));d.motors.cnt=cn;d.motors.gz=num(d.motors.gz??1,1);d.motors.af=num(d.motors.af??4,4);return d};
const isYes=v=>/^(ja|j|x|1|true|wahr|yes|y)$/i.test(String(v??'').trim());
function readSheet(sh,name){const rows=sh[name];if(!Array.isArray(rows))return null;return rows.slice(1).filter(r=>r.some(c=>String(c).trim()!==''))}
function parseXlsx(sheets){sheets=obj(sheets);const N=norm(projData());const info={},msg=[];
 arr(sheets.Info).forEach(r=>{if(r[0]==='Projekt')info.name=cS(r[1],'');if(r[0]==='Projekt-ID'&&isId(String(r[1])))info.id=String(r[1])});
 const set=(path,v)=>{const k=path.split('.');let o=N;for(let i=0;i<k.length-1;i++)o=o[k[i]];o[k[k.length-1]]=v};
 const es=Array.isArray(sheets.Einstellungen)&&sheets.Einstellungen.length?sheets.Einstellungen:null;
 if(es){const h=arr(es[0]).map(String),ik=h.indexOf('Schlüssel'),iv=h.indexOf('Wert');if(ik<0||iv<0)msg.push('Blatt „Einstellungen“: Spalten „Schlüssel“/„Wert“ fehlen – nicht übernommen.');else
  es.slice(1).forEach(r=>{const key=String(r[ik]).trim(),def=KV.find(x=>x[1]===key);if(!def)return;const raw=r[iv],t=def[4];let v;
   if(t==='b')v=isYes(raw);else if(t==='s')v=String(raw);
   else if(t==='mot'){const s=String(raw).trim();const m=MOT.find(m=>m.id===s||m.n.toLowerCase()===s.toLowerCase());if(!m){msg.push(`Motor „${s}“ unbekannt – nicht übernommen.`);return}v=m.id}
   else if(t==='hitch'){const s=String(raw).trim();const hh=HITCH.find(x=>x.id===s||x.n.toLowerCase()===s.toLowerCase());if(!hh){msg.push(`Anschlagart „${s}“ unbekannt – nicht übernommen.`);return}v=hh.id}
   else if(t==='mount'){const s=String(raw).trim().toLowerCase();v=s.startsWith('kl')?'klettern':'fest'}
   else{if(String(raw).trim()==='')return;const n=parseFloat(String(raw).replace(',','.'));if(!isFinite(n)){msg.push(`${def[2]}: „${raw}“ ist keine Zahl – nicht übernommen.`);return}
    v=t==='sel'?Math.round(n)-1:t==='stop'?(n>=1?1:0):key==='beam.n'?(n>=3?3:2):n}
   set(key,v)})}
 const tbl=(name,fn)=>{const r=readSheet(sheets,name);if(r)fn(r)};
 const nv=(v,d=0)=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:d};
 tbl('Punktlasten',r=>N.beam.pts=r.map(x=>({n:String(x[0]||'Last'),x:nv(x[1]),kg:nv(x[2])})));
 tbl('Streckenlasten',r=>N.beam.udl=r.map(x=>({n:String(x[0]||'Streckenlast'),a:nv(x[1]),b:nv(x[2]),q:nv(x[3])})));
 tbl('Motoren',r=>r.forEach(x=>{const id=String(x[0]).trim();if(id in N.motors.cnt)N.motors.cnt[id]=Math.max(0,Math.round(nv(x[4])))}));
 tbl('C1-Motoren',r=>{const l=r.map(x=>({n:String(x[1]||'C1-Motor'),wll:nv(x[2],500),vmin:nv(x[3],1),vmax:nv(x[4],16),mw:nv(x[5]),ckg:nv(x[6])}));if(l.length)N.c1.list=l});
 tbl('Beiwerte',r=>{const ok=r.filter(x=>isFinite(parseFloat(String(x[0]).replace(',','.'))));if(ok.length>=2){N.c1.phi={v:ok.map(x=>nv(x[0])),s0:ok.map(x=>nv(x[1],1)),s1:ok.map(x=>nv(x[2],1))}}});
 tbl('Sicherheit',r=>{const dn={};r.forEach(x=>{if(isYes(x[3]))dn[String(x[0]).trim()]=true});N.safety.done=dn});
 return {N:cleanProject(N),info,msg}}
const FN={x:'Position',kg:'Gewicht',n:'Name',a:'von',b:'bis',q:'kg/m',wll:'Nennlast',vmin:'v min',vmax:'v max',mw:'Eigengewicht',ckg:'Kette kg/m'};
function label(p,N){const kv=KV.find(k=>k[1]===p);if(kv)return kv[0]+' · '+kv[2];let m;
 if(m=p.match(/^beam\.pts\.(\d+)\.(\w+)$/))return `Punktlast ${+m[1]+1} (${(N.beam.pts[m[1]]||{}).n||'gelöscht'}) · ${FN[m[2]]||m[2]}`;
 if(m=p.match(/^beam\.udl\.(\d+)\.(\w+)$/))return `Streckenlast ${+m[1]+1} (${(N.beam.udl[m[1]]||{}).n||'gelöscht'}) · ${FN[m[2]]||m[2]}`;
 if(m=p.match(/^c1\.list\.(\d+)\.(\w+)$/))return `C1-Motor ${+m[1]+1} · ${FN[m[2]]||m[2]}`;
 if(m=p.match(/^c1\.phi\.(\w+)\.(\d+)$/))return `Beiwert Zeile ${+m[2]+1} · ${m[1]==='v'?'m/min':m[1]==='s0'?'φ Stopp 0':'φ Stopp 1'}`;
 if(m=p.match(/^motors\.cnt\.(\w+)$/))return `Anzahl ${motById(m[1]).n}`;
 if(m=p.match(/^safety\.done\.(\w+)$/)){const it=SAFE.flatMap(g=>g.it).find(i=>i[0]===m[1]);return 'Sicherheit · '+(it?it[1]:m[1])}
 return p}
const show=v=>v===undefined?'–':v===true?'ja':v===false?'nein':typeof v==='number'?fmt(v,Number.isInteger(v)?0:2):String(v);
const MAX_XLSX=5*1024*1024;
function readInWorker(buf){return new Promise((ok,fail)=>{let w;try{w=new Worker(new URL('lib/xlsx-worker.js',document.baseURI))}catch(e){return fail(new Error('Excel-Leser konnte nicht gestartet werden.'))}
 const t=setTimeout(()=>{w.terminate();fail(new Error('Zeitüberschreitung: Die Datei ist zu groß oder zu komplex.'))},15000);
 w.onmessage=e=>{clearTimeout(t);w.terminate();const d=obj(e.data);if(d.ok===true&&typeof d.sheets==='string'){try{ok(JSON.parse(d.sheets))}catch(x){fail(new Error('Ungültige Daten.'))}}else fail(new Error('Die Datei konnte nicht als Excel gelesen werden.'))};
 w.onerror=e=>{e.preventDefault?.();clearTimeout(t);w.terminate();fail(new Error('Die Datei konnte nicht als Excel gelesen werden.'))};
 w.postMessage(buf,[buf])})}
function importError(t){showModal(`<h2>Datei nicht übernommen</h2><p class="hint">${esc(t)}</p><p class="hint">Bitte eine mit „Excel ↓“ exportierte .xlsx-Datei verwenden (max. 5 MB).</p><div class="dact"><button class="btn" data-act="mclose">Schließen</button></div>`)}
async function importXlsx(file){let res;
 if(!file||!file.size)return importError('Die Datei ist leer.');
 if(file.size>MAX_XLSX)return importError(`Die Datei ist zu groß (${fmt(file.size/1048576,1)} MB).`);
 let buf;try{buf=await file.arrayBuffer()}catch(e){return importError('Die Datei konnte nicht gelesen werden.')}
 const h=new Uint8Array(buf,0,Math.min(4,buf.byteLength));
 const zip=h[0]===0x50&&h[1]===0x4B&&h[2]===0x03&&h[3]===0x04,ole=h[0]===0xD0&&h[1]===0xCF&&h[2]===0x11&&h[3]===0xE0;
 if(!zip&&!ole)return importError('Das ist keine Excel-Datei (Inhalt passt nicht zur Endung).');
 showModal('<h2>Excel wird geprüft …</h2><p class="hint">Einen Moment.</p>');
 try{res=parseXlsx(await readInWorker(buf))}catch(e){return importError(e.message||'Die Datei konnte nicht gelesen werden.')}
 const A=fl(norm(projData())),B=fl(norm(res.N));const keys=[...new Set([...Object.keys(A),...Object.keys(B)])];const ch=keys.filter(k=>A[k]!==B[k]&&!(A[k]===undefined&&B[k]===false));
 IMPORT=res;const other=res.info.id&&S.meta.id&&res.info.id!==S.meta.id;
 showModal(`<h2>Excel übernehmen</h2><p class="hint">Datei: ${esc(file.name)}${res.info.name?` · Projekt in der Datei: <b>${esc(res.info.name)}</b>`:''}</p>
  ${other?`<div class="warnbox">Die Datei gehört zu einem anderen Projekt als dem geöffneten. Beim Übernehmen wird das geöffnete Projekt zu „${esc(res.info.name)}“.</div>`:''}
  ${res.msg.map(m=>`<div class="warnbox">${esc(m)}</div>`).join('')}
  ${ch.length?`<p><b>${ch.length} Änderung${ch.length>1?'en':''}</b> gefunden:</p><div class="dtab"><table><thead><tr><th>Feld</th><th>bisher</th><th>neu</th></tr></thead><tbody>${ch.slice(0,200).map(k=>`<tr><td>${esc(label(k,res.N))}</td><td>${esc(show(A[k]))}</td><td><b>${esc(show(B[k]))}</b></td></tr>`).join('')}</tbody></table></div>`:'<p class="hint">Keine Änderungen gegenüber dem aktuellen Stand.</p>'}
  <div class="dact"><button class="btn" data-act="mclose">Abbrechen</button>${ch.length||other?'<button class="btn pri" data-act="iapply">Übernehmen</button>':''}</div>`)}
function applyImport(){if(!IMPORT)return;const {N,info}=IMPORT;Object.assign(S,cleanProject(N));if(info.id&&info.id!==S.meta.id)S.meta={id:info.id,name:info.name||S.meta.name};else if(info.name&&!S.meta.id)S.meta.name=info.name;
 DIRTY=true;save();closeModal();render();toast('Werte aus Excel übernommen – zum Sichern „Speichern“ drücken')}
$('#xin').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)importXlsx(f)});

let RW=0;const ro=new ResizeObserver(()=>{const w=$('#view').clientWidth;if(w!==RW){RW=w;stage()}});ro.observe($('#view'));
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h==='easy'||h==='expert')setMode(h)});
setMode(MODE);
document.fonts?.ready?.then(()=>stage());
}
