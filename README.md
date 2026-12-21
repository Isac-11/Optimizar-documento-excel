# Generador de cartas · PAC y Traslado de pago

Sitio web estático (HTML + CSS + JavaScript, sin servidor ni dependencias de instalación).
Lee el Excel, filtra por motivo y sucursal, completa los campos amarillos de cada plantilla y genera los PDF.

## Estructura
```
index.html        Página (estructura)
css/styles.css    Estilos (tema azul oscuro; colores en :root)
js/config.js      Sucursales, firmantes, cargos, ciudad, plazo  <- aquí se agregan/cambian sucursales
js/utils.js       Funciones de apoyo (fechas, textos)
js/excel.js       Lectura del Excel, filtros por motivo/sucursal
js/pdf.js         Diseño de la carta en PDF (textos de las plantillas)
js/app.js         Interfaz: adjuntar, tabla de revisión, descargas
js/assets.js      Logo y pie de página incrustados (base64)
assets/           PNG originales del logo y pie
libs/             xlsx, jsPDF y JSZip (funciona sin internet)
vercel.json       Configuración para Vercel
```

## Usar en Visual Studio Code
1. Archivo → Abrir carpeta → esta carpeta.
2. Instala la extensión **Live Server** → clic derecho en `index.html` → *Open with Live Server*.
   (También funciona abriendo `index.html` con doble clic.)

## Subir a Vercel
**Opción A – Vercel CLI**
```
npm i -g vercel
vercel          # primera vez: Framework "Other", directorio raíz "./"
vercel --prod
```
**Opción B – GitHub:** sube la carpeta a un repositorio → vercel.com → *Add New Project* → importa el repo → *Framework Preset: Other* → Deploy.

No hay build: Vercel sirve los archivos tal cual.

## Excel esperado
Columnas mínimas: `Nro Solicitud`, `Suministro`, `Sucursal Origen`.
- **PAC / general:** `Motivo`, `Nombre Persona`, `Correo`, `Distrito`, `Fecha Recep. LDS`.
- **Traslado de pago:** `Remitente`, `Direccion`, `Distrito`, `Correo`, `Fecha Recep. LDS`, `Monto`, `Fecha del monto`.
Si el Excel tiene columna `Motivo`, se filtra por ella; si no, todas las filas se toman según el campo donde lo adjuntes.

## Agregar una sucursal nueva
Edita `js/config.js`, copia una línea de `SUC` y cambia prefijo, firmante y cargo.
La clave debe coincidir con "Sucursal Origen" del Excel en minúsculas y sin tildes.
