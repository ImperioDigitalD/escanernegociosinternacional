# Instrucciones de despliegue
## Escáner Internacional de Negocios — CASTIOLA®

---

## Archivos del proyecto

| Archivo | Descripción |
|---|---|
| `index.html` | La app completa (sube esto a GitHub Pages) |
| `apps-script.gs` | El puente a Google Sheets (copia en Apps Script) |
| `INSTRUCCIONES.md` | Este documento |

---

## Paso 1 — Crear el Google Sheet y configurar Apps Script

1. Ve a [script.google.com](https://script.google.com) e inicia sesión con tu cuenta Google.
2. Haz clic en **Nuevo proyecto**.
3. Borra el código de ejemplo que aparece por defecto.
4. Copia y pega **todo el contenido** del archivo `apps-script.gs`.
5. Guarda con **Ctrl+S** (o Cmd+S) y ponle un nombre al proyecto, por ejemplo: `Escaner Diagnostico Castiola`.

> El script creará automáticamente la hoja "Diagnósticos" con encabezados la primera vez que reciba datos.

---

## Paso 2 — Configurar el TOKEN de seguridad en Apps Script

El script verifica un token secreto para protegerse de envíos no autorizados.

1. En el editor de Apps Script, ve al menú **Extensiones → Configuración del proyecto** (o haz clic en el ícono de engranaje ⚙️ en la barra lateral).
2. En la sección **Propiedades del script**, haz clic en **Agregar propiedad**.
3. Configura:
   - **Clave:** `TOKEN`
   - **Valor:** elige un texto secreto largo, por ejemplo `castiola_escanerXYZ_2024` (puedes inventar el tuyo)
4. Haz clic en **Guardar propiedades del script**.

> Anota este valor — lo necesitarás en el Paso 4.

---

## Paso 3 — Publicar Apps Script como aplicación web

1. En el editor de Apps Script, haz clic en **Implementar → Nueva implementación**.
2. Haz clic en el ícono de engranaje ⚙️ junto a "Seleccionar tipo" y elige **Aplicación web**.
3. Configura:
   - **Descripción:** `v1`
   - **Ejecutar como:** `Yo (tu@email.com)`
   - **Acceso:** `Cualquier persona` (sin cuenta de Google requerida)
4. Haz clic en **Implementar**.
5. Autoriza los permisos que pide Google (acceso a Sheets).
6. **Copia la URL de la aplicación web** — se ve así:
   ```
   https://script.google.com/macros/s/AKfy.../exec
   ```

---

## Paso 4 — Configurar index.html con tu URL y token

1. Abre `index.html` con cualquier editor de texto (VS Code, Notepad++, etc.).
2. Busca las dos constantes al inicio del bloque `<script>` (cerca del final del archivo):

```javascript
const APPS_SCRIPT_URL = 'YOUR_APPS_SCRIPT_URL_HERE';
const SECRET_TOKEN    = 'change_this_secret_token_123';
```

3. Reemplaza los valores:
   - `APPS_SCRIPT_URL`: pega la URL que copiaste en el Paso 3.
   - `SECRET_TOKEN`: escribe **exactamente el mismo texto** que pusiste como valor del TOKEN en el Paso 2.

Ejemplo:
```javascript
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfy.../exec';
const SECRET_TOKEN    = 'castiola_escanerXYZ_2024';
```

4. Guarda el archivo.

---

## Paso 5 — Crear repositorio en GitHub y subir el archivo

1. Ve a [github.com](https://github.com) e inicia sesión (o crea cuenta gratuita).
2. Haz clic en el botón **+** (arriba a la derecha) → **New repository**.
3. Configura:
   - **Repository name:** `escanernegociosinternacional`
   - **Visibility:** Public
   - No marques ninguna opción de inicialización (sin README, sin .gitignore)
4. Haz clic en **Create repository**.
5. En la página que aparece, elige **"uploading an existing file"**.
6. Arrastra y suelta `index.html` en la zona de upload.
7. Escribe un mensaje de commit, por ejemplo: `Add escaner app`.
8. Haz clic en **Commit changes**.

---

## Paso 6 — Activar GitHub Pages

1. En tu repositorio, ve a **Settings** (pestaña superior).
2. En el menú lateral, haz clic en **Pages**.
3. En la sección **Source**, selecciona:
   - Branch: `main`
   - Folder: `/ (root)`
4. Haz clic en **Save**.
5. Espera 1–2 minutos. GitHub Pages mostrará la URL:
   ```
   https://[tu-usuario].github.io/escanernegociosinternacional/
   ```

---

## Paso 7 — Probar que todo funciona

1. Abre la URL de GitHub Pages en tu navegador.
2. Completa el diagnóstico con datos de prueba (nombre: "Test", respuestas aleatorias).
3. Al llegar a la pantalla de resultado:
   - Debe descargarse automáticamente una imagen PNG.
   - Deja un correo de prueba y haz clic en "Enviar".
4. Ve a [sheets.google.com](https://sheets.google.com) y abre el spreadsheet asociado al script.
   - Busca la hoja llamada **"Diagnósticos"**.
   - Deberías ver las filas con los datos del test, niveles coloreados y encabezado dorado.

> Si no aparecen datos en el Sheet, verifica:
> - Que la URL en `APPS_SCRIPT_URL` sea correcta.
> - Que el `SECRET_TOKEN` en `index.html` sea **idéntico** al valor `TOKEN` en Script Properties.
> - Que hayas publicado el script como "Cualquier persona" (no "Cualquier persona con cuenta de Google").

---

## URL final de la app

```
https://[tu-usuario].github.io/escanernegociosinternacional/
```

Reemplaza `[tu-usuario]` con tu nombre de usuario de GitHub.

---

## Solución de problemas frecuentes

| Problema | Solución |
|---|---|
| Los datos no llegan al Sheet | Verifica la URL del script y el TOKEN. Asegúrate que el script está publicado como "Cualquier persona". |
| La imagen no se descarga | Algunos navegadores bloquean descargas automáticas. Prueba en Chrome. En Safari puede requerir un clic manual. |
| El script pide autorización cada vez | Normal en la primera publicación. Autoriza todos los permisos que solicita Google. |
| Error "unauthorized" en el script | El TOKEN en index.html no coincide con el TOKEN en Script Properties. |
| Página en blanco en GitHub Pages | Espera 2–5 minutos. Si persiste, verifica que el archivo se llame exactamente `index.html`. |
| Quiero actualizar la app | Edita `index.html` localmente y súbelo de nuevo a GitHub (reemplaza el archivo existente). |

---

## Actualizar el Apps Script

Si necesitas hacer cambios al script después de publicarlo:

1. Edita el código en Apps Script.
2. Ve a **Implementar → Administrar implementaciones**.
3. Haz clic en el ícono de edición (lápiz).
4. En "Versión", selecciona **"Nueva versión"**.
5. Haz clic en **Implementar**.

> La URL del script no cambia, no necesitas actualizar `index.html`.

---

## Privacidad y seguridad

- El token en `index.html` es visible para quien inspeccione el código fuente. Para mayor seguridad, usa un token largo y aleatorio (más de 32 caracteres).
- Los datos se envían por HTTPS a Google Sheets.
- El script aplica un límite de 10 envíos por minuto para prevenir abuso.
- Los datos de los leads (nombre, email, respuestas) se almacenan únicamente en tu Google Sheet personal.
