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
      <td><div class="f">${fld(r,"sol","Nº carta","text",90)}${fields}${r.correo?"":fld(r,"correo","Correo","text",170)}</div></td><td><button class="btn sm" data-pdf="${r.id}">PDF</button> <button class="btn sm word-btn" data-word="${r.id}">Word</button></td>`;
    tb.appendChild(tr);
  });
  filterRows();
}
function filterRows(){ const q=norm($("q").value); document.querySelectorAll("#tb tr").forEach(tr=> tr.hidden = !!q && !tr.dataset.q.includes(q)); }
$("q").oninput = filterRows;

$("tb").addEventListener("input", e=>{ const t=e.target; if(t.dataset.k){ rows[t.dataset.id][t.dataset.k]=t.value; t.classList.toggle("need",!t.value); } });
$("tb").addEventListener("change", e=>{ if(e.target.dataset.sel!==undefined) rows[e.target.dataset.sel].sel=e.target.checked; });
$("tb").addEventListener("click", e=>{
  const pdfButton = e.target.closest("[data-pdf]");
  if(pdfButton){ saveOne(rows[pdfButton.dataset.pdf]); return; }
  const wordButton = e.target.closest("[data-word]");
  if(wordButton) saveOneWord(rows[wordButton.dataset.word]);
});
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
async function saveOne(r){
  try{
    say($("msg2"), "Preparando PDF con Plus Jakarta Sans...");
    const pdf = await makePdf(r);
    await save(fname(r), pdf.output("blob"));
    say($("msg2"), "PDF generado correctamente.", "ok");
  }catch(error){
    console.error(error);
    say($("msg2"), "No se pudo cargar la fuente para el PDF. Revisa tu conexión a Internet: " + (error.message || error), "err");
  }
}


// ==========================================
// DOCUMENTOS WORD (.DOCX)
// Mantiene la familia tipográfica de las plantillas:
// Plusjakartasans (24 medios puntos = 12 pt).
// ==========================================
const WORD_FONT = "Plusjakartasans";

function dataUrlBytes(dataUrl){
  const base64 = dataUrl.split(",")[1] || "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function wordRun(text, options = {}){
  return new docx.TextRun({
    text: String(text ?? ""),
    font: WORD_FONT,
    size: 24,
    color: "222222",
    ...options
  });
}

function wordParagraph(children, options = {}){
  return new docx.Paragraph({
    alignment: docx.AlignmentType.JUSTIFIED,
    spacing: { after: 105, line: 276 },
    children: Array.isArray(children) ? children : [wordRun(children)],
    ...options
  });
}

function wordLink(text){
  return wordRun(text, { color: "1155CC", underline: { color: "1155CC" } });
}

async function makeWord(r){
  const pac = r.tpl === "pac";
  const fecha = $("fecha").value || iso(new Date());
  const headerData = dataUrlBytes(pac ? IMG.hp : IMG.ht);
  const headerWidth = 794;
  const headerHeight = pac ? 114 : 117;

  const header = new docx.Header({
    children: [
      new docx.Paragraph({
        spacing: { before: 0, after: 0 },
        indent: { left: -1701, right: -1701 },
        children: [
          new docx.ImageRun({
            type: "png",
            data: headerData,
            transformation: { width: headerWidth, height: headerHeight }
          })
        ]
      })
    ]
  });

  const footers = {};
  if(pac){
    footers.default = new docx.Footer({
      children: [
        new docx.Paragraph({
          alignment: docx.AlignmentType.CENTER,
          spacing: { before: 0, after: 0 },
          children: [
            new docx.ImageRun({
              type: "png",
              data: dataUrlBytes(IMG.ft),
              transformation: { width: 430, height: 26 }
            })
          ]
        })
      ]
    });
  }

  const children = [];
  const add = (text, opts={}) => children.push(wordParagraph(
    Array.isArray(text) ? text : [wordRun(text, opts.run || {})],
    opts.paragraph || {}
  ));
  const addGap = (after=180) => children.push(new docx.Paragraph({
    spacing: { after },
    children: [wordRun("")]
  }));

  // Código y fecha
  add(r.s.p + "." + (r.sol || "0") + "." + String(fecha.slice(0,4)).slice(-2), {
    run: { bold: true },
    paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { before: 80, after: 260 } }
  });
  add((pac ? CIUDAD.pac : CIUDAD.tra) + ", " + longDate(fecha, 1), {
    paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { after: 260 } }
  });

  // Destinatario
  add("Señor (a)", { paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { after: 0 } } });
  add(r.nombre, {
    run: { bold: true },
    paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { after: 0 } }
  });

  if(pac){
    if(r.correo){
      add([
        wordRun("Correo de notificación: "),
        wordLink(r.correo)
      ], { paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { after: 0 } } });
    }
    addGap(220);
  } else {
    add(r.dir || "__________", { paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { after: 0 } } });
    add([
      wordRun(r.dist || "__________", { underline: {} })
    ], { paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { after: 0 } } });
    add([
      wordRun("Correo: "),
      wordLink(r.correo || "__________")
    ], { paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { after: 220 } } });
  }

  // Asunto y referencia
  add([
    wordRun("Asunto       :       "),
    wordRun(pac ? "Desafiliación del Pago Automático en cuenta" : "Regularización de pago errado")
  ], { paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { after: 0 } } });
  add([
    wordRun("Referencia :       Suministro "),
    wordRun(r.sum)
  ], { paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { after: 260 } } });

  add("Estimado Cliente", { paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { after: 250 } } });

  if(pac){
    add([
      wordRun("Mediante la presente, damos respuesta a su carta de fecha "),
      wordRun(r.fcarta ? longDate(r.fcarta) : "__________"),
      wordRun(" del año en curso, mediante la cual solicita la desafiliación del pago automático en cuenta correspondiente al suministro N° "),
      wordRun(r.sum + ".")
    ]);
    add("En atención a su requerimiento, le informamos que se ha procedido con la desafiliación solicitada. A partir de la próxima facturación, podrá realizar el pago de su servicio a través de nuestros centros autorizados de recaudación, entidades bancarias, billetera electrónica y sucursales.");
    add([
      wordRun("Para su comodidad, adjuntamos el siguiente enlace donde podrá ubicar el agente más cercano a su domicilio: "),
      wordLink("https://www.luzdelsur.pe/es/Sucursales"),
      wordRun(".")
    ]);
  } else {
    add([
      wordRun("Sirva la presente a fin de informarle que con fecha "),
      wordRun(r.freq ? longDate(r.freq, 1) : "__________"),
      wordRun(", ingresó un requerimiento de un usuario, el cual solicitó el reintegro del monto de S/ "),
      wordRun(r.monto || "__________"),
      wordRun(" que por error pagó el día "),
      wordRun(r.fpago ? longDate(r.fpago, 1) : "__________"),
      wordRun(" al suministro "),
      wordRun(r.sum),
      wordRun(", que está a su nombre.")
    ]);
    add([
      wordRun("De no tener alguna observación respecto a lo mencionado, en un plazo de " + DIAS_HABILES + " días hábiles luego de recibida la presente procederemos a revertir el pago antes indicado para atender la solicitud antes señalada; caso contrario favor de presentar "),
      wordRun("el sustento del pago", { underline: {} }),
      wordRun(" por nuestros canales de atención.")
    ]);
  }

  add([
    wordRun("Para cualquier consulta adicional puede contactarnos por nuestra Central de Atención al Cliente FONOLUZ 617-5000, por el correo electrónico a "),
    wordLink("fonoluz@luzdelsur.com.pe"),
    wordRun(" o escribirnos por Chat en nuestra Página Web "),
    wordLink("www.luzdelsur.pe"),
    wordRun(".")
  ]);

  add("Atentamente,", { paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { before: 0, after: 360 }, keepNext: true } });
  // Firma y cargo continúan en la misma página; no insertar saltos manuales.
  add(r.s.f, {
    run: { bold: false },
    paragraph: {
      alignment: docx.AlignmentType.LEFT,
      spacing: { after: 0 },
      keepNext: true
    }
  });
  add(pac ? r.s.cp : r.s.ct, {
    paragraph: {
      alignment: docx.AlignmentType.LEFT,
      spacing: { after: 0 },
      keepNext: true
    }
  });
  add("Departamento Canal Presencial", { paragraph: { alignment: docx.AlignmentType.LEFT, spacing: { after: 0 } } });

  const pageSize = pac
    ? { width: 11907, height: 16840 }
    : { width: 12240, height: 15840 };

  const document = new docx.Document({
    styles: {
      default: {
        document: {
          run: { font: WORD_FONT, size: 24, color: "222222" },
          paragraph: { spacing: { after: 105, line: 276 } }
        }
      }
    },
    sections: [{
      properties: {
        page: {
          size: pageSize,
          margin: {
            top: 1985,
            right: 1701,
            bottom: 1985,
            left: 1701,
            header: 720,
            footer: 720
          }
        }
      },
      headers: { default: header },
      footers,
      children
    }]
  });

  return await docx.Packer.toBlob(document);
}

const fnameWord = r =>
  (r.tpl === "pac" ? "PAC" : "Traslado") + "_" +
  r.s.p + "_" + r.sol + "_" + safe(r.nombre) + ".docx";

async function saveOneWord(r){
  try{
    say($("msg2"), "Generando documento Word...");
    const blob = await makeWord(r);
    await save(fnameWord(r), blob);
    say($("msg2"), "Documento Word generado correctamente.", "ok");
  }catch(error){
    console.error(error);
    say($("msg2"), "Error al generar Word: " + (error.message || error), "err");
  }
}


$("zip").onclick = async ()=>{
  const sel=selected(); if(!sel.length){ say($("msg2"),"Selecciona al menos una carta.","warn"); return; }
  const z=new JSZip(), used={}; let inc=0;
  try{
    for(const r of sel){
      let n=fname(r);
      if(used[n]) n=n.replace(".pdf","_"+(++used[n])+".pdf"); else used[n]=1;
      if(incomplete(r)) inc++;
      const pdf = await makePdf(r);
      z.file(n, pdf.output("arraybuffer"));
    }
  }catch(error){
    console.error(error);
    say($("msg2"), "No se pudo generar el ZIP PDF: " + (error.message || error), "err");
    return;
  }
  const blob=await z.generateAsync({type:"blob"});
  if(await save("Cartas_"+$("fecha").value+".zip", blob)) say($("msg2"), sel.length+" cartas generadas."+(inc?" "+inc+" con campos vacíos (líneas ____ en el PDF).":""), inc?"warn":"ok");
};

$("zipWord").onclick = async ()=>{
  const sel = selected();
  if(!sel.length){ say($("msg2"), "Selecciona al menos una carta.", "warn"); return; }
  try{
    say($("msg2"), "Generando documentos Word...");
    const z = new JSZip(), used = {};
    for(const r of sel){
      let name = fnameWord(r);
      if(used[name]){
        const count = ++used[name];
        name = name.replace(".docx", "_" + count + ".docx");
      }else used[name] = 1;
      z.file(name, await makeWord(r));
    }
    const blob = await z.generateAsync({ type: "blob" });
    if(await save("Cartas_Word_" + $("fecha").value + ".zip", blob)){
      say($("msg2"), sel.length + " documentos Word generados.", "ok");
    }
  }catch(error){
    console.error(error);
    say($("msg2"), "Error al generar ZIP Word: " + (error.message || error), "err");
  }
};

$("merge").onclick = async ()=>{
  const sel=selected(); if(!sel.length){ say($("msg2"),"Selecciona al menos una carta.","warn"); return; }
  const inc=sel.filter(incomplete).length;
  try{
    const pdf = await makeMergedPdf(sel);
    if(await save("Cartas_unico_"+$("fecha").value+".pdf", pdf.output("blob"))) say($("msg2"), "PDF único con "+sel.length+" cartas."+(inc?" "+inc+" con campos vacíos.":""), inc?"warn":"ok");
  }catch(error){
    console.error(error);
    say($("msg2"), "No se pudo generar el PDF combinado: " + (error.message || error), "err");
  }
};
