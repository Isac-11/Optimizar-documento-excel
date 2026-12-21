const $ = id => document.getElementById(id);
const norm = s => String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim().toLowerCase();
const clean = v => String(v == null ? "" : v).replace(/\s+/g," ").trim();
const pad2 = n => String(n).padStart(2,"0");
const iso = d => d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate());
const titleCase = s => String(s||"").toLowerCase().replace(/(^|[\s'-])([a-záéíóúñü])/g,(m,a,b)=>a+b.toUpperCase());
const safe = s => norm(s).replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");
function longDate(v, withYear){ if(!v) return ""; const [y,m,d]=v.split("-").map(Number); return pad2(d)+" de "+MES[m-1]+(withYear?" de "+y:""); }
// Fechas del Excel: número de serie, Date o texto dd/mm/aaaa -> "aaaa-mm-dd"
function toIso(v){
  if(typeof v==="number"){ const d=new Date(Math.round((v-25569)*86400000)); return d.getUTCFullYear()+"-"+pad2(d.getUTCMonth()+1)+"-"+pad2(d.getUTCDate()); }
  if(v instanceof Date) return iso(v);
  const m=String(v).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m? m[3]+"-"+pad2(m[2])+"-"+pad2(m[1]) : "";
}
function say(el, text, cls){ el.textContent=text; el.className="msg "+(cls||""); }
