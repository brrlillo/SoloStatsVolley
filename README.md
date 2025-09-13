# soloStats123 · Español (Vóleibol)

Una PWA sencilla para registrar estadísticas de vóleibol en español, con abreviaturas personalizadas.

## Funciones
- Planilla de jugadoras (nombre y número), definición de líbero
- Rotación inicial, indicación de quién saca
- Marcador editable
- Registro de acciones con las siguientes abreviaturas:
  - **Defensa y continuidad**: DefA, AtC, BC, DFree, 2DFree, 3DFree
  - **Ofensivas**: Ace, AtF, Toque, Coloca8, Zag, Coloca
  - **Bloqueos**: Block
  - **Errores**: Err:Saque, Err:Rec, Err:At, Err:Toque, Err:Armada, Err:Zag, Err:Def, Err:Coloca, Err:DFree, Err:2DFree, Err:3DFree, Err:Quien?, Err:FT
- Estadísticas por jugadora y por equipo
- Exportación CSV
- Funciona offline (PWA), instalable en iPad/iPhone/Android/desktop

## Instalación local
1. Abre `index.html` en un navegador moderno o sirve la carpeta con un servidor estático.
2. Para instalación como app, debe servirse con HTTPS (GitHub Pages lo hace automáticamente).

## Publicar en GitHub Pages
1. Crea un repositorio nuevo en GitHub (público o privado con Pages).
2. Sube todos los archivos de esta carpeta (incluyendo `manifest.json` y `service-worker.js`).
3. Ve a **Settings → Pages** y en **Build and deployment** elige **Deploy from a branch**.
4. En **Branch** elige `main` (o `master`) y la carpeta `/ (root)`. Guarda.
5. Espera a que se publique. Verás una URL del sitio. Si dice *not published*, confirma que:
   - Existe `index.html` en la rama seleccionada
   - El repositorio no está vacío
   - No hay errores de permisos
6. Abre la URL y en Safari/Chrome verás el banner **Instalar** o usa *Agregar a pantalla de inicio*.

## Uso rápido
1. Escribe nombres y números, define líbero y rotación (6 números).
2. Pulsa **Iniciar set**.
3. Marca el puntaje y registra acciones. Usa **¿Quién saca?** para recordar el servidor.
4. Exporta CSV cuando quieras.
