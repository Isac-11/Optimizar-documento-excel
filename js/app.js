/* Interfaz: adjuntar, filtrar, revisar y descargar */
const files = { f1:null, f2:null };
let rows = [];

// Sucursales en el filtro
Object.entries(SUC).forEach(([k,s])=>{ const o=document.createElement("option"); o.value=k; o.textContent=s.n; $("suc").appendChild(o); });
// La fecha (y el año del Nº de carta, p. ej. ".26") salen de la fecha de la computadora.
// Se refresca al generar, salvo que la hayas cambiado a mano.
let fechaManual = false;
$("fecha").value = iso(new Date());
$("fecha").onchange = ()=>{ fechaManual = !!$("fecha").value; };

// Adjuntar
document.querySelectorAll("[data-pick]").forEach(b=> b.onclick = ()=> $(b.dataset.pick).click());
["f1","f2"].forEach((id,i)=> $(id).onchange = e=>{
  const f=e.target.files[0]; files[id]=f||null;
  const n=$("n"+(i+1)); n.textContent=f?f.name:"Ningún archivo"; n.className="file"+(f?" on":"");
  $("gen").disabled = !(files.f1||files.f2);
});

// Generar: lee el/los Excel y arma la tabla de revisión
$("gen").onclick = async ()=>{
  try{
    if(!fechaManual) $("fecha").value = iso(new Date());
    const res = await buildRows(
      [{file:files.f1, kinds:["traslado","errado"]}, {file:files.f2, kinds:["pac"]}],
      {motivo:$("mot").value, sucursal:$("suc").value});
    rows = res.rows;
    const sk = Object.entries(res.skipped).map(([n,c])=>n+" ("+c+")").join(", ");
    if(!rows.length){ $("res").classList.add("hide"); say($("msg"),"No se encontraron solicitudes con ese filtro."+(sk?" Sin plantilla: "+sk+".":""),"warn"); return; }
    say($("msg"), sk?"Sin plantilla (omitidas): "+sk:"Listo.", sk?"warn":"ok");
    render(); $("res").classList.remove("hide"); $("res").scrollIntoView({behavior:"smooth"});
  }catch(e){ say($("msg"), e.message, "err"); }
};

const esc = s => String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
function fld(r,key,label,type,w){
  return `<label>${label}<input data-id="${r.id}" data-k="${key}" type="${type||"text"}" class="${r[key]?"":"need"}" value="${esc(r[key])}" ${w?`style="width:${w}px"`:""}></label>`;
}
function render(){
  const c={}; rows.forEach(r=>c[r.k]=(c[r.k]||0)+1);
  $("chips").innerHTML = Object.entries(c).map(([k,n])=>`<span class="chip">${TIPO[k]}: ${n}</span>`).join("");
  $("bulk").classList.toggle("hide", !rows.some(r=>r.tpl==="pac"));
  const tb=$("tb"); tb.innerHTML="";
  rows.forEach(r=>{
    const pac=r.tpl==="pac", tr=document.createElement("tr");
    tr.dataset.q = norm([r.sol,r.nombre,r.sum,r.s.n].join(" "));
    const fields = pac ? fld(r,"fcarta","Fecha carta del cliente","date")
      : fld(r,"dir","Dirección","text",230)+fld(r,"freq","Fecha requerimiento","date")+fld(r,"monto","Monto S/","text",80)+fld(r,"fpago","Fecha del pago","date");
    tr.innerHTML = `<td><input type="checkbox" data-sel="${r.id}" ${r.sel?"checked":""}></td><td>${esc(r.sol)}</td><td>${esc(r.nombre)}</td><td>${esc(r.sum)}</td><td>${r.s.n}</td><td><span class="tag">${TIPO[r.k]}</span></td>
      <td><div class="f">${fld(r,"sol","Nº carta","text",90)}${fields}${r.correo?"":fld(r,"correo","Correo","text",170)}</div></td><td><button class="btn sm" data-pdf="${r.id}">PDF</button></td>`;
    tb.appendChild(tr);
  });
  filterRows();
}
function filterRows(){ const q=norm($("q").value); document.querySelectorAll("#tb tr").forEach(tr=> tr.hidden = !!q && !tr.dataset.q.includes(q)); }
$("q").oninput = filterRows;

$("tb").addEventListener("input", e=>{ const t=e.target; if(t.dataset.k){ rows[t.dataset.id][t.dataset.k]=t.value; t.classList.toggle("need",!t.value); } });
$("tb").addEventListener("change", e=>{ if(e.target.dataset.sel!==undefined) rows[e.target.dataset.sel].sel=e.target.checked; });
$("tb").addEventListener("click", e=>{ const b=e.target.closest("[data-pdf]"); if(b) saveOne(rows[b.dataset.pdf]); });
$("all").onchange = e=>{ rows.forEach(r=>r.sel=e.target.checked); document.querySelectorAll("[data-sel]").forEach(c=>c.checked=e.target.checked); };

// Edición rápida: misma fecha de carta para todas las PAC
$("bulkGo").onclick = ()=>{ const v=$("bulkDate").value; if(!v) return; rows.forEach(r=>{ if(r.tpl==="pac") r.fcarta=v; }); render(); say($("msg2"),"Fecha aplicada a todas las PAC.","ok"); };

// Descargas
async function save(name, data){
  let dl=null; try{ if(window.claude && claude.use) dl = await claude.use("downloads"); }catch(e){}
  if(!dl){ // navegador normal (local / Vercel)
    const a=document.createElement("a"); a.href=URL.createObjectURL(data); a.download=name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000); return true;
  }
  try{ await dl.save({filename:name,data}); return true; }
  catch(e){ if(e&&e.code!=="declined") say($("msg2"),"No se pudo guardar: "+(e.message||e.code),"err"); return false; }
}
const selected = ()=> rows.filter(r=>r.sel);
async function saveOne(r){ say($("msg2"),""); await save(fname(r), makePdf(r).output("blob")); }

$("zip").onclick = async ()=>{
  const sel=selected(); if(!sel.length){ say($("msg2"),"Selecciona al menos una carta.","warn"); return; }
  const z=new JSZip(), used={}; let inc=0;
  sel.forEach(r=>{ let n=fname(r); if(used[n]) n=n.replace(".pdf","_"+(++used[n])+".pdf"); else used[n]=1; if(incomplete(r)) inc++; z.file(n, makePdf(r).output("arraybuffer")); });
  const blob=await z.generateAsync({type:"blob"});
  if(await save("Cartas_"+$("fecha").value+".zip", blob)) say($("msg2"), sel.length+" cartas generadas."+(inc?" "+inc+" con campos vacíos (líneas ____ en el PDF).":""), inc?"warn":"ok");
};
$("merge").onclick = async ()=>{
  const sel=selected(); if(!sel.length){ say($("msg2"),"Selecciona al menos una carta.","warn"); return; }
  const inc=sel.filter(incomplete).length;
  if(await save("Cartas_unico_"+$("fecha").value+".pdf", makeMergedPdf(sel).output("blob"))) say($("msg2"), "PDF único con "+sel.length+" cartas."+(inc?" "+inc+" con campos vacíos.":""), inc?"warn":"ok");
};
