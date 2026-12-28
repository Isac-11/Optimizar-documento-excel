/* ===== CONFIGURACIÓN =====
   Para agregar una sucursal: copia una línea de SUC y cambia los datos.
   La clave es el nombre de la sucursal tal como viene en la columna "Sucursal Origen"
   del Excel, en minúsculas y sin tildes (ñ = n).
   p  = prefijo de la carta      n  = nombre visible
   f  = firmante                 cp = cargo en carta PAC     ct = cargo en carta de traslado */
const SUC = {
  "chacarilla":   { p:"CHA",  n:"Chacarilla",   f:"Aylin Rojas R.",         cp:"Administrador de Sucursal",  ct:"Administradora de Sucursal" },
  "chorrillos":   { p:"CHR",  n:"Chorrillos",   f:"Gabriela Chávez D.",     cp:"Administradora de Sucursal", ct:"Administradora de Sucursal" },
  "chosica":      { p:"CHO",  n:"Chosica",      f:"Victor Uceda C.",        cp:"Administrador de Sucursal",  ct:"Administrador de Sucursal" },
  "la republica": { p:"LRE",  n:"La República", f:"Darío Carbajal H.",      cp:"Administrador de Sucursal",  ct:"Administrador de Sucursal" },
  "miraflores":   { p:"MIR",  n:"Miraflores",   f:"Giuliana Castellano V.", cp:"Administradora de Sucursal", ct:"Administradora de Sucursal" },
  "pedro miotta": { p:"PMI",  n:"Pedro Miotta", f:"Iván Pacheco A.",        cp:"Administrador de Sucursal",  ct:"Administrador de Sucursal" },
  "puruchuco":    { p:"PURU", n:"Puruchuco",    f:"Elvis Guardamino V.",    cp:"Administrador de Sucursal",  ct:"Administrador de Sucursal" },
  "san juan":     { p:"SJU",  n:"San Juan",     f:"Ángel Gavidia Q.",       cp:"Administrador de Sucursal",  ct:"Administrador de Sucursal" },
  "canete":       { p:"CAN",  n:"Cañete",       f:"Moisés Oblitas R.",      cp:"Administrador de Sucursal",  ct:"Administrador de Sucursal" },
  "san bartolo":  { p:"SBA",  n:"San Bartolo",  f:"Joseph Aucasime V.",     cp:"Administrador de Sucursal",  ct:"Administrador de Sucursal" }
};

// Santa Anita utiliza las mismas plantillas, prefijo y datos de firma de Puruchuco.
// Se conserva "Santa Anita" como nombre visible en los filtros y en la tabla.
SUC["santa anita"] = { ...SUC["puruchuco"], n: "Santa Anita" };

const CIUDAD = { pac: "Surquillo", tra: "Lima" };   // ciudad que aparece junto a la fecha
const DIAS_HABILES = 2;                              // plazo del párrafo de traslado
const MES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","setiembre","octubre","noviembre","diciembre"];
const TIPO = { pac:"PAC", traslado:"Traslado", errado:"Dev. pago errado" };
