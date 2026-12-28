/* Lectura del Excel y armado de las filas a generar */
async function readExcel(file){
  const wb = XLSX.read(await file.arrayBuffer(), {type:"array"});
  const order = [...wb.SheetNames].sort((a,b)=>(a==="BASE"?-1:0)-(b==="BASE"?-1:0));
  for(const n of order){
    const a = XLSX.utils.sheet_to_json(wb.Sheets[n], {header:1, raw:true, defval:""});
    const h = a.findIndex(r=>r.includes("Nro Solicitud") && r.includes("Suministro") && r.includes("Sucursal Origen"));
    if(h<0) continue;
    const H = a[h], iSol = H.indexOf("Nro Solicitud");
    return a.slice(h+1).filter(r=>r[iSol]!=="").map(r=>{ const o={}; H.forEach((k,i)=>o[k]=r[i]); return o; });
  }
  throw new Error("No encontré las columnas 'Nro Solicitud', 'Suministro' y 'Sucursal Origen' en "+file.name);
}
function classify(m){
  const x = norm(m);
  if(x.includes("traslado de pago")) return "traslado";
  if(x.includes("pago automatico") || /\bpac\b/.test(x)) return "pac";
  if(x.includes("devolucion de pago errado")) return "errado";
  return null;
}
/* jobs: [{file, kinds}] ; opts: {motivo, sucursal} -> {rows, skipped} */
async function buildRows(jobs, opts){
  const rows=[], skipped={}; let id=0;
  for(const {file,kinds} of jobs){
    if(!file) continue;
    for(const r of await readExcel(file)){
      const k = ("Motivo" in r) ? classify(r["Motivo"]) : kinds[0];
      if(!k || !kinds.includes(k)) continue;
      if(opts.motivo!=="all" && opts.motivo!==k) continue;
      const key = norm(r["Sucursal Origen"]), s = SUC[key];
      if(opts.sucursal!=="all" && key!==opts.sucursal) continue;
      if(!s){ const n=clean(r["Sucursal Origen"])||"(vacía)"; skipped[n]=(skipped[n]||0)+1; continue; }
      const tpl = k==="pac" ? "pac" : "tra";
      const nom = clean(r["Nombre Persona"]||r["Remitente"]), mn = parseFloat(r["Monto"]);
      const fRecep = toIso(r["Fecha Recep. LDS"]);
      rows.push({
        id:id++, k, tpl, s, sel:true,
        sol: clean(r["Nro Solicitud"]),
        nombre: tpl==="pac" ? titleCase(nom) : nom.toUpperCase(),
        correo: clean(r["Correo"]),
        sum: clean(r["Suministro"]).replace(/\.0$/,""),
        dist: tpl==="pac" ? titleCase(clean(r["Distrito"])) : clean(r["Distrito"]).toUpperCase(),
        dir: clean(r["Direccion"]||r["Dirección"]),
        monto: isNaN(mn) ? "" : mn.toFixed(2),
        fpago: toIso(r["Fecha del monto"]),
        freq: fRecep,      // traslado: fecha del requerimiento
        fcarta: fRecep     // PAC: fecha de la carta del cliente (editable)
      });
    }
  }
  return {rows, skipped};
}
