/* Dibujo de la carta en PDF (réplica de las plantillas Word) */
function drawLetter(d, r, o){
  const L=3, W=15, B="__________", LH=0.56, BLUE=[17,85,204];
  const fe = o.fecha, pac = r.tpl==="pac";
  if(pac){ d.addImage(IMG.hp,"PNG",0,0,21.03,3.02); d.addImage(IMG.ft,"PNG",4.1,26.5,12.79,0.76); }
  else d.addImage(IMG.ht,"PNG",0,0,23.19,3.41);
  let y=3.9; d.setFontSize(11);
  const S=(t,x={})=>Object.assign({t},x), dat=t=>S(t,{hl:1}), lnk=(t,u)=>S(t,{c:BLUE,u});
  const setf=s=>{ d.setFont("Plusjakartasans",s.b?"bold":"normal"); d.setTextColor(...(s.c||[0,0,0])); };
  const words=segs=>{ const ws=[[]]; segs.forEach(s=>s.t.split(" ").forEach((p,i)=>{ if(i>0)ws.push([]); if(p)ws[ws.length-1].push(Object.assign({},s,{t:p})); })); return ws.filter(w=>w.length); };
  const ww=w=>w.reduce((a,s)=>(setf(s),a+d.getTextWidth(s.t)),0);
  function rich(segs,op={}){
    const ws=words(segs); d.setFont("Plusjakartasans","normal"); const sp=d.getTextWidth(" "), x0=op.x||L;
    const lines=[]; let cur=[], cw=0;
    ws.forEach(w=>{ const wd=ww(w); if(cur.length&&cw+sp+wd>W){lines.push(cur);cur=[];cw=0} cw+=(cur.length?sp:0)+wd; cur.push(w); });
    if(cur.length) lines.push(cur);
    lines.forEach((ln,i)=>{
      let gap=sp; if(op.just&&i<lines.length-1&&ln.length>1) gap=(W-ln.reduce((a,w)=>a+ww(w),0))/(ln.length-1);
      let x=x0;
      ln.forEach((w,wi)=>{ w.forEach((s,si)=>{ setf(s); const tw=d.getTextWidth(s.t), nx=ln[wi+1], ext=si===w.length-1&&nx&&nx[0].hl?gap:0;
        if(s.hl&&o.hl){ d.setFillColor(255,242,0); d.rect(x,y-0.36,tw+ext,0.5,"F"); }
        if(s.u) d.textWithLink(s.t,x,y,{url:s.u}); else d.text(s.t,x,y);
        // Subrayado visual para datos específicos de la carta.
        if(s.ul){
          d.setDrawColor(...(s.c||[0,0,0]));
          d.setLineWidth(0.015);
          d.line(x, y+0.045, x+tw, y+0.045);
        }
        x+=tw; }); x+=gap; });
      y+=LH; });
    y+=(op.after==null?1:op.after)*LH;
  }
  const P=(segs,after)=>rich(segs,{just:1,after});
  const yy=String(fe.slice(0,4)).slice(-2);
  rich([S(r.s.p+"."+(r.sol||"0")+"."+yy,{b:1})],{after:1});
  rich([S((pac?CIUDAD.pac:CIUDAD.tra)+", "),dat(longDate(fe,1))],{after:1});
  rich([S("Señor(a)")],{after:0}); rich([S(r.nombre,{b:1,hl:1})],{after:0});
  if(pac){
    if(r.correo) rich([S("Correo de notificación: "),Object.assign(lnk(r.correo,"mailto:"+r.correo),{hl:1})],{after:0});
    y+=LH*2;
  } else {
    rich([dat(r.dir||B)],{after:0});
    rich([Object.assign(dat(r.dist),{ul:1})],{after:0});
    rich([S("Correo: "),Object.assign(lnk(r.correo||B,r.correo?"mailto:"+r.correo:undefined),{hl:1})],{after:1});
  }
  const asu = pac ? "Desafiliación del Pago Automático en cuenta" : "Regularización de pago errado";
  rich([S("Asunto")],{after:0}); y-=LH; rich([S(":")],{x:5.6,after:0}); y-=LH; rich([S(asu)],{x:6.75,after:pac?0:1});
  rich([S("Referencia")],{after:0}); y-=LH; rich([S(":")],{x:5.6,after:0}); y-=LH; rich([S("Suministro "),dat(r.sum)],{x:6.75,after:pac?2:1});
  rich([S("Estimado Cliente")],{after:1});
  if(pac){
    P([S("Mediante la presente, damos respuesta a su carta de fecha "),dat(r.fcarta?longDate(r.fcarta):B),S(" del año en curso, mediante la cual solicita la desafiliación del pago automático en cuenta correspondiente al suministro "),dat("N° "+r.sum+".")]);
    P([S("En atención a su requerimiento, le informamos que se ha procedido con la desafiliación solicitada. A partir de la próxima facturación, podrá realizar el pago de su servicio a través de nuestros centros autorizados de recaudación, entidades bancarias, billetera electrónica y sucursales.")]);
    P([S("Para su comodidad, adjuntamos el siguiente enlace donde podrá ubicar el agente más cercano a su domicilio: "),lnk("https://www.luzdelsur.pe/es/Sucursales","https://www.luzdelsur.pe/es/Sucursales"),S(".")]);
  } else {
    P([S("Sirva la presente a fin de informarle que con fecha "),dat(r.freq?longDate(r.freq,1):B),S(", ingresó un requerimiento de un usuario, el cual solicitó el reintegro del monto de "),dat("S/ "+(r.monto||B)),S(" que por error pagó "),dat("el día "+(r.fpago?longDate(r.fpago,1):B)),S(" al suministro "),dat(r.sum),S(", que está a su nombre.")]);
    P([
      S("De no tener alguna observación respecto a lo mencionado, en un plazo de "+DIAS_HABILES+" días hábiles luego de recibida la presente procederemos a revertir el pago antes indicado para atender la solicitud antes señalada; caso contrario favor de presentar "),
      S("el sustento del pago",{ul:1}),
      S(" por nuestros canales de atención.")
    ]);
  }
  P([S("Para cualquier consulta adicional puede contactarnos por nuestra Central de Atención al Cliente FONOLUZ 617-5000, por el correo electrónico a "),lnk("fonoluz@luzdelsur.com.pe","mailto:fonoluz@luzdelsur.com.pe"),S(" o escribirnos por Chat en nuestra Página Web "),lnk("www.luzdelsur.pe","https://www.luzdelsur.pe"),S(".")]);
  if(y>22.5){ d.addPage(); y=3.9; }
  rich([S("Atentamente,")],{after:5});
  rich([S(r.s.f)],{after:0}); rich([S(pac?r.s.cp:r.s.ct)],{after:0}); rich([S("Departamento Canal Presencial")],{after:0});
}
const newDoc = () => new window.jspdf.jsPDF({unit:"cm", format:"a4"});
const pdfOpts = () => ({ hl:$("hl").checked, fecha:$("fecha").value||iso(new Date()) });
function makePdf(r){ const d=newDoc(); drawLetter(d,r,pdfOpts()); return d; }
function makeMergedPdf(list){ const d=newDoc(), o=pdfOpts(); list.forEach((r,i)=>{ if(i) d.addPage(); drawLetter(d,r,o); }); return d; }
const fname = r => (r.tpl==="pac"?"PAC":"Traslado")+"_"+r.s.p+"_"+r.sol+"_"+safe(r.nombre)+".pdf";
const incomplete = r => !(r.tpl==="pac" ? r.fcarta : (r.dir && r.monto && r.fpago));
