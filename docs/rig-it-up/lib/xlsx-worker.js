/* Rig it up! – isolierter Excel-Leser.
   Läuft in einem eigenen Worker: Fehler, Endlosschleifen (ReDoS) oder Prototype Pollution
   aus manipulierten Dateien bleiben im Worker und erreichen die Seite nicht. */
'use strict';
importScripts('xlsx.full.min.js');
const SHEETS=['Info','Einstellungen','Punktlasten','Streckenlasten','Motoren','C1-Motoren','Beiwerte','Sicherheit'];
const MAX_ROWS=1000,MAX_COLS=20,MAX_STR=300;
self.onmessage=e=>{
  try{
    const wb=XLSX.read(new Uint8Array(e.data),{type:'array',sheets:SHEETS,cellFormula:false,cellHTML:false,cellStyles:false,cellNF:false,cellDates:false,bookVBA:false,bookFiles:false,WTF:false});
    const out={};
    for(const name of SHEETS){
      const ws=wb.Sheets[name];if(!ws||!ws['!ref'])continue;
      const r=XLSX.utils.decode_range(ws['!ref']);
      r.s.r=Math.max(0,r.s.r);r.s.c=Math.max(0,r.s.c);
      r.e.r=Math.min(r.e.r,r.s.r+MAX_ROWS-1);r.e.c=Math.min(r.e.c,r.s.c+MAX_COLS-1);
      ws['!ref']=XLSX.utils.encode_range(r);
      const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:true,blankrows:false});
      out[name]=rows.slice(0,MAX_ROWS).map(row=>Array.from(row).slice(0,MAX_COLS).map(c=>
        typeof c==='number'&&isFinite(c)?c:typeof c==='boolean'?(c?'ja':'nein'):String(c==null?'':c).slice(0,MAX_STR)));
    }
    self.postMessage({ok:true,sheets:JSON.stringify(out)});
  }catch(err){self.postMessage({ok:false,error:String(err&&err.message||err).slice(0,200)})}
};
