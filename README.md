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


## Exportación a Word
- Cada fila permite descargar la carta individual en PDF o Word (.docx).
- El botón "ZIP de Word" descarga las cartas seleccionadas en archivos DOCX dentro de un ZIP.
- Los documentos Word declaran la fuente `Plusjakartasans`, tamaño 12 pt, siguiendo los archivos de referencia entregados.
- El PDF registra e incrusta Plus Jakarta Sans Regular y Bold en cada documento generado, para aproximar la misma tipografía en ambos formatos.
- Para ver la tipografía exactamente igual, Plus Jakarta Sans debe estar instalada en Windows. Si no está instalada, Word aplicará una fuente de sustitución.
- La librería `docx` se carga desde un CDN, por lo que se necesita conexión a Internet para generar DOCX.

- La carga de las fuentes TTF del PDF se realiza desde jsDelivr al generar el documento; se necesita conexión a Internet.


## Corrección Word: una sola página
- Se quitaron los saltos de página manuales que separaban la firma/cargo.
- Se redujo el espacio antes de la firma y el espaciado entre párrafos.
- Se ajustaron los márgenes a los valores de las plantillas originales.
- Se conserva Plusjakartasans a 12 pt y el encabezado/pie de página.

Si un contenido excepcionalmente largo supera el área imprimible, Word puede paginarlo automáticamente; las plantillas estándar PAC y Traslado ya no fuerzan una segunda página.


### Santa Anita

Santa Anita reutiliza la misma configuración de plantilla que Puruchuco para PAC y Traslado/Devolución de pago. En la tabla y el filtro se conserva el nombre visible “Santa Anita”; las cartas utilizan el prefijo, firmante y cargos configurados para Puruchuco.
