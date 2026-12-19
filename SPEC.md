# SPEC — La Correspondencia de Santa

Especificación técnica y funcional de la aplicación web **La Correspondencia de Santa**, orientada a ejecutarse en desarrollo local y desplegarse en contenedores sobre **Google Cloud Run**.

---

## 1. Objetivo

Ofrecer una experiencia web navideña, cálida y responsiva donde cualquier persona pueda escribir una carta a Santa Claus indicando su nombre, ciudad y mensaje, recibir tras un envío satisfactorio una respuesta personalizada en formato de postal del Polo Norte y consultar las cartas enviadas recientemente en el buzón compartido.

La dirección artística vigente es **Navidad clásica cinematográfica**: una oficina postal del Polo Norte cálida, elegante y familiar, con paisaje invernal nocturno, correspondencia antigua y ornamentos discretos.

El proyecto genera respuestas con Gemini mediante Vertex AI. Las cartas son privadas por defecto y solo persiste publicaciones con consentimiento explícito y revisión aprobada en **Google Cloud Firestore** usando Application Default Credentials (ADC), sin API keys ni archivos JSON de credenciales.

---

## 2. Stack técnico

- **Framework:** Next.js `^16.5.1` (App Router, `output: "standalone"`)
- **Librería UI:** React `^19.3.1` y React DOM `^19.3.1`
- **Lenguaje:** TypeScript `^5.8.0` (modo estricto)
- **Estilos y tipografía:** Tailwind CSS `^4.3.5` (`@tailwindcss/postcss`), CSS personalizado en `src/app/globals.css` (paleta global verde bosque, rojo Navidad y dorado antiguo; paisaje nocturno WebP y tarjetas de papel marfil) y fuentes `Playfair Display`, `Nunito Sans` y `Caveat` (manuscrita) locales vía `next/font/local`
- **Generación de respuestas:** SDK `@google/genai` `^3.9.0`, configurado en la ruta POST con Vertex AI, ubicación `global` y modelo `gemini-3.8-flash`.
- **Persistencia:** SDK `@google-cloud/firestore` `^9.4.1`, inicializado en el servidor (`src/lib/firestore.ts`) con ADC en la colección `cartas`.
- **Linting:** ESLint `^9.0.0` con `eslint-config-next` (`core-web-vitals` y `typescript`)
- **Contenerización y despliegue:** Docker multi-etapa basado en `node:22-alpine`, escuchando en `0.0.0.0:8080` para Google Cloud Run

---

## 3. Funcionalidades

La interfaz principal (`src/app/page.tsx`) se organiza en dos paneles responsivos (dos columnas en escritorio y apilados en dispositivos móviles), respaldados por los endpoints `/api/carta` (`GET` y `POST`) y `/api/cartas` (`GET`).

### 3.1 Formulario de envío (`src/components/CartaForm.tsx`)
- **Privacidad:** casilla «Quiero que mi carta sea pública.» desmarcada por defecto y aviso visible antes de enviar. Una respuesta no requiere publicación. Flujo vigente en la sección 29; excepción administrativa para muestras en la sección 30.
- **Campos obligatorios:**
  - **Tu nombre** (máximo `80` caracteres).
  - **Tu ciudad** (máximo `80` caracteres).
  - **Tu carta para Santa** (máximo `500` caracteres, con contador en vivo).
- **Presentación:** título «Escribe tu carta a Santa», descripción introductoria, sobre en el encabezado, papel marfil texturizado y franja postal roja/verde. Campos en fondo cálido, incluidos los estados de autocompletado; área de carta con renglones decorativos y tipografía legible.
- **Etiquetas postales de sugerencias rápidas:** 4 accesos rápidos (*Paz y alegría familiar*, *Saludo a los elfos y Rodolfo*, *Agradecimiento de fin de año* y *Mi deseo especial*) que rellenan o complementan el texto de la carta respetando el límite de 500 caracteres.
- **Límite defensivo:** `maxLength` y recorte con `slice(0, MAX_CARTA_LENGTH)` al cambiar el texto y aplicar sugerencias. Si el contenido corresponde a otra sugerencia, se sustituye; si es texto propio, se complementa hasta el límite. Tras elegir una sugerencia, el foco vuelve al área de carta.
- **Validación:** Validación en cliente antes del envío y validación estricta en el servidor mediante `validarCartaInput` (`src/lib/santa.ts`), devolviendo HTTP `400` con mensajes claros en español ante campos vacíos o excesos de longitud.
- **Personalidad de Santa:** selector de ocho tarjetas ilustradas con controles de radio nativos y las opciones Clásico y tierno (predeterminada), Gamer, Bromista, Mágico y aventurero, Sarcástico, Grinch, Nostálgico y Bohemio. Muestra una descripción de la opción y se deshabilita durante el envío. La selección se conserva al terminar y se reinicia a la clásica al recargar la página.
- **Acción principal:** Botón **"Enviar carta al Polo Norte"**, deshabilitado mientras la solicitud está en curso.

### 3.2 Postal de Santa (`src/components/BuzonPostal.tsx`)
- **Estado de espera inicial:** sobre ilustrado en SVG con una carta asomándose, estampilla y lacre SC. Leyenda «Una respuesta especial te espera» y explicación breve; ilustración decorativa oculta a tecnologías de asistencia.
- **Estado de carga:** Al enviar el formulario, el buzón cambia automáticamente a la pestaña **"Postal de Santa"** y muestra el mensaje **"Tu carta está viajando hacia el Polo Norte..."** (con una espera mínima de 550 ms, concurrente con la solicitud real). Los campos y botones del formulario permanecen deshabilitados durante el envío.
- **Confirmación real:** «¡Tu carta ha llegado al buzón mágico de Santa!» se muestra mediante `role="status"` únicamente si POST responde satisfactoriamente y devuelve una carta. Se limpia al iniciar otro intento o abrir una carta del historial.
- **Errores:** un fallo HTTP, respuesta sin carta o error de conexión muestra un aviso `role="alert"`; no vacía el mensaje ni genera una confirmación de éxito. Si había una postal previa, se conserva.
- **Diseño de postal real:** Muestra la respuesta dentro de un borde perforado tipo sello postal (`.postal-sello-exterior` y `.postal-sello`), marco interior en rojo oscuro y dorado, estampilla navideña ilustrada (`public/estampilla-navidad.svg`) y matasellos circular decorativo (`POLO NORTE · 24 DIC`, visible desde `sm`; no representa la fecha real de envío).
- **Tipografía manuscrita y firma:** El destinatario (`Para: <nombre>` y `Destino: <ciudad>`), el cuerpo de la respuesta generada por el servicio Gemini y la firma **"Santa Claus, Polo Norte"** (junto a un sello de lacre `SC`) se renderizan con la tipografía manuscrita `Caveat` (`font-hand`), acompañados debajo por la cita de la carta original enviada.
- **Contenido completo:** la postal crece con su contenido, conserva saltos de línea y permite dividir cadenas largas para evitar desbordamientos; no aplica truncamiento al cuerpo ni a la carta original.
- **Respuesta vigente:** POST utiliza `ai.models.generateContent` en `src/app/api/carta/route.ts`, con instrucciones de sistema construidas en el servidor según la personalidad validada. Si falla el proveedor o devuelve texto vacío, responde HTTP 500 y no guarda la carta. Las cinco plantillas y `generarRespuesta` permanecen en `src/lib/santa.ts`, pero no se invocan desde la ruta actual ni funcionan como fallback automático.

### 3.3 Cartas recientes (`src/components/BuzonPostal.tsx` + `GET /api/cartas`)
- **Presentación:** pequeñas postales con nombre, ciudad, fecha, personalidad, sello propio, magia disponible, fragmento del original y acción para abrir la respuesta. Búsqueda global y paginación según la sección 28; sellos según la sección 26 y diseño base en la sección 20.
- **Consulta paginada:** GET `/api/cartas` consulta las publicaciones autorizadas y las muestras administrativas vigentes en el servidor, aplica búsqueda y personalidad y devuelve hasta 20 cartas por página, con `total`, `hayMas` y `siguienteCursor`. Orden descendente por fecha normalizada e ID para desempates; registros antiguos sin `createdAt` también se incluyen. GET `/api/carta` conserva los mismos parámetros como alias. Detalles y coste de lectura en la sección 28.
- **Persistencia y tolerancia a fallos:** POST solo escribe en Firestore si `publicar === true`, la lectura emocional es válida y la revisión de publicación la aprueba sin detectar datos sensibles. Registra consentimiento y versión de revisión. Una carta privada o rechazada para publicación no se guarda en Firestore ni en el almacén global en memoria. La respuesta informa `persistida`, `estadoPublicacion`, `mensajePublicacion` y, cuando corresponde, `aviso`.
- **Contador:** muestra cartas visibles frente al total de coincidencias de la consulta global. «Cargar más» incorpora la página siguiente sin duplicar IDs. Si falla una página adicional se conserva lo cargado y se ofrece reintento; los cambios de filtros reinician la paginación.
- **Actualización tras envío:** POST devuelve HTTP 201 con la carta respondida. Si Firestore confirmó su guardado, el cliente vuelve a consultar la primera página manteniendo búsqueda y personalidad; no añade cartas que incumplan el filtro activo.
- **Personalidad y magia guardadas:** cada carta nueva conserva su personalidad y una lectura de «La magia de tu carta» con etiquetas y explicación breve. Los registros antiguos sin personalidad usan Clásico y tierno; los niveles numéricos antiguos se ignoran sin modificar documentos. No se inventa una lectura para cartas antiguas.
- **Interacción:** Cada tarjeta muestra remitente, ciudad, fecha/hora formateada, etiquetas y explicación de la magia (cuando están disponibles), extracto del mensaje y el botón **"Abrir postal"** para reabrir esa respuesta en la pestaña **"Postal de Santa"**.

- **Registros anteriores:** personalidad ausente o inválida se presenta como Clásico y tierno. Si falta realmente el original, se indica «Carta original no disponible en este registro» y se omite el bloque vacío de la postal. No se inventa el dato ni se migran documentos existentes.

### 3.4 Identidad visual y accesibilidad (`src/app/globals.css`, `src/app/layout.tsx`)

La paleta principal se centraliza en variables CSS globales:

| Variable | Uso | Color |
|---|---|---|
| `--verde-bosque` | Encabezado y pestaña activa | `#123B2A` |
| `--rojo-navidad` | Envío, lacre y detalles postales | `#8B1828` |
| `--dorado-antiguo` | Bordes y ornamentos | `#D4AF61` |
| `--marfil` | Papel y superficies claras | `#FFF5E3` |
| `--azul-noche` | Fondo nocturno | `#10263A` |
| `--blanco-nieve` | Nieve | `#F4F8FC` |
| `--texto-papel` | Texto sobre papel | `#392B21` |
| `--verde-secundario` | Detalles vegetales | `#245943` |

- **Fondo:** `public/polo-norte-cinematico.webp`, panorama semirrealista con estrellas, montañas, pinos nevados y cabañas iluminadas; zona central tranquila y capa de oscurecimiento discreta. Se dibuja en `.winter-backdrop`, una capa fija independiente de la altura del documento, y en una franja `.polar-panorama` bajo el encabezado que muestra las cabañas iluminadas. Color azul noche como respaldo si no carga la imagen.
- **Superficies:** papel marfil texturizado en CSS, bordes dorados, sombras suaves y tinta oscura/sepia. Los tonos auxiliares y degradados complementan la paleta principal.
- **Tipografía:** máximo de tres familias locales WOFF2: Playfair Display para títulos, Nunito Sans para interfaz/formulario y Caveat para carta/firma. Carga con `next/font/local` y `display: "swap"`; alternativas del sistema y licencias OFL incluidas. Sin solicitudes externas de fuentes al compilar o navegar.
- **Accesibilidad:** idioma español, etiquetas y límites de campos, foco visible, enlace para saltar al contenido, estados anunciados y pestañas con `aria-selected`, `aria-controls` y paneles etiquetados. Flechas izquierda/derecha recorren las pestañas; Home y End permiten ir a los extremos. La pestaña seleccionada participa en el recorrido de Tab.

### 3.5 Encabezado, buzón complementario y pie de página

- **Encabezado:** degradado verde bosque, línea dorada, guirnaldas y luces CSS, emblema postal y leyendas «Oficina Postal Oficial · Polo Norte», «La Correspondencia de Santa» y «La magia de la Navidad comienza con una carta».
- **Disponibilidad:** indicador discreto «Buzón mágico abierto». Es una leyenda ambiental, no un monitor del estado del servicio.
- **El buzón mágico:** tarjeta bajo el formulario con buzón rojo nevado y detalle dorado dibujados en CSS; mensajes «Los elfos del Polo Norte están preparando la Navidad» y «Cada carta lleva consigo un poquito de magia».
- **Pie:** verde oscuro, ornamentos y textos «Desde el Polo Norte, con amor y magia navideña» y «Oficina Postal de Santa Claus».

### 3.6 Efectos y diseño adaptable

- Nieve ambiental con 22 partículas, variación suave de luces, sobre en tránsito, aparición progresiva de la postal y brillo breve de confirmación. La nieve está oculta para tecnologías de asistencia y usa `pointer-events: none`.
- Control «Efectos ambientales: activados/desactivados» con `aria-pressed`. Los efectos se activan inicialmente; la elección dura mientras la página permanece montada. Al desactivarlos, desaparece la nieve y se detienen las animaciones CSS.
- `prefers-reduced-motion: reduce` oculta la nieve y desactiva animaciones y transiciones, independientemente del control. No se incluye audio, contador de Navidad ni estadísticas simuladas.
- Contenedor máximo de aproximadamente 1200 px; desde `lg` (1024 px), dos columnas iguales alineadas arriba y separación de 32 px. Por debajo, una columna con formulario, buzón de respuestas y tarjeta complementaria, separados por 22 px. El orden del DOM también sigue esa secuencia. En escritorio, CSS Grid sitúa el buzón complementario debajo del formulario y mantiene el correo a la derecha.
- Hasta 760 px se reducen ornamentos y rellenos, se oculta el emblema grande y se ajusta el encuadre de la franja panorámica. El paisaje principal conserva su propia capa fija, sin depender de la altura total del contenido. Los campos usan texto de 16 px; pestañas de al menos 44 px y botón de envío de al menos 50 px de alto.

- **Recorrido móvil:** sugerencias en dos columnas, área de escritura inicial de 138 px redimensionable y espacios reducidos. Tras recibir una carta correctamente en una ventana menor de 1024 px, la zona de respuesta recibe el foco y se desplaza a la vista; el movimiento es inmediato y se realiza después de estabilizar la vista, evitando competir con el cierre del teclado virtual. Los fallos de envío no activan ese desplazamiento.

---

## 4. Estructura de archivos

```text
Correspondencia_Santa/
├── public/
│   ├── sello-polo-norte.svg       # Ícono de la aplicación
│   ├── sobre-espera.svg           # Sobre decorativo para la invitación inicial
│   ├── estampilla-navidad.svg     # Estampilla ilustrada de la postal
│   └── polo-norte-cinematico.webp # Fondo panorámico optimizado
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── carta/
│   │   │   │   └── route.ts       # Endpoints GET y POST /api/carta
│   │   │   └── cartas/
│   │   │       └── route.ts       # Endpoint GET /api/cartas (búsqueda global y paginación)
│   │   ├── fonts/                # Tres fuentes WOFF2 y sus licencias OFL
│   │   ├── globals.css            # Tema, paisaje, papel, ornamentos, efectos y responsive
│   │   ├── layout.tsx             # Metadatos, idioma "es" y fuentes (Playfair Display, Nunito Sans, Caveat)
│   │   └── page.tsx               # Página principal en dos paneles y coordinación de estado
│   ├── components/
│   │   ├── AccionesPostal.tsx     # Descarga PDF e impresión de la postal activa
│   │   ├── BuzonPostal.tsx        # Pestañas "Postal de Santa" y "Cartas recientes"
│   │   └── CartaForm.tsx          # Formulario, contador, chips y validaciones UI
│   └── lib/
│       ├── carta-documento.ts     # Normalización y compatibilidad de documentos Firestore
│       ├── postal-pdf.ts          # Generación PDF en servidor
│       ├── texto-postal.ts        # Firma compartida entre pantalla y PDF
│       ├── firestore.ts            # Cliente Firestore (ADC, solo servidor)
│       ├── santa-personalidades.ts # Catálogo, identificadores, valor predeterminado y nombres
│       ├── santa-prompt.ts         # SANTA_SYSTEM_PROMPT y estilos de sistema; solo servidor
│       └── santa.ts               # Validación, plantillas generarRespuesta() y store en memoria
├── .dockerignore                  # Excluye node_modules, .next, .git, .env*, etc.
├── .gcloudignore                  # Excluye node_modules, .next, .git, .env*, etc.
├── .gitignore                     # Reglas estándar Next.js + exclusión de .env*
├── Dockerfile                     # Build multi-etapa para producción (0.0.0.0:8080)
├── eslint.config.mjs              # Configuración ESLint 9 para Next.js y TypeScript
├── next.config.ts                 # Configurado con output: "standalone"
├── package.json                   # Scripts dev, build (next build --webpack), start y lint
├── postcss.config.mjs             # Plugin @tailwindcss/postcss
├── SPEC.md                        # Especificación técnica y visual vigente
├── SPEC.md.bak                    # Respaldo previo a esta actualización
└── tsconfig.json                  # Configuración TypeScript con alias @/* -> ./src/*
```

---

## 5. Cómo correr en local

### Requisitos previos
- Node.js 22 o superior (probado en Node.js `v24.16.0`) y `npm`.

### Modo desarrollo
```bash
npm install
npm run dev
```
La aplicación estará disponible en `http://localhost:3000` (o el puerto alternativo que indique Next.js si está ocupado). Mantén abierta la terminal donde ejecutaste el comando. Para detenerla, presiona **Ctrl + C** en esa terminal; para volver a iniciarla, ejecuta de nuevo `npm run dev` desde la carpeta del proyecto. No necesitas reinstalar dependencias para cada arranque.

**Historial persistente:** Firestore conserva las cartas guardadas entre reinicios y despliegues. El cliente local necesita ADC y un proyecto configurado; por ejemplo, en PowerShell: `$env:GOOGLE_CLOUD_PROJECT="gdp-event-6eecm5"` antes de `npm run dev`. Si las credenciales ADC no están configuradas, utiliza el flujo de autenticación de Google Cloud correspondiente. No se añaden API keys ni archivos de credenciales al proyecto. Una carta cuya escritura falló no aparece al recargar el historial.

### Verificación de calidad y compilación de producción
```bash
npx tsc --noEmit
npm run lint
npm run build
```

Si en Windows aparece `EPERM` al crear directorios durante el trazado de la salida `standalone`, se comprobó la siguiente alternativa, limitada al proceso de compilación:

```powershell
$env:UV_THREADPOOL_SIZE = "1"
try { npm run build } finally { Remove-Item Env:UV_THREADPOOL_SIZE }
```

No requiere cambiar `next.config.ts`, el script de build ni la configuración de Cloud Run.

### Probar el servidor `standalone` en local (simulando Cloud Run en el puerto `8080`)
En PowerShell (Windows):
```powershell
Copy-Item -Recurse -Force .next/static .next/standalone/.next/static
Copy-Item -Recurse -Force public .next/standalone/public
$env:PORT = "8080"
$env:HOSTNAME = "0.0.0.0"
node .next/standalone/server.js
```
En Linux/macOS:
```bash
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
```

### Probar el contenedor Docker en local
```bash
docker build -t correspondencia-santa .
docker run --rm -p 8080:8080 correspondencia-santa
```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, un `Dockerfile` multi-etapa optimizado para ejecutarse como usuario no-root (`nextjs`) escuchando en `0.0.0.0:8080`, y exclusiones de archivos sensibles/pesados en `.dockerignore` y `.gcloudignore`.

### Opción A: Despliegue directo desde el código fuente
```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --platform managed \
  --port 8080 \
  --allow-unauthenticated
```

### Opción B: Construir imagen y desplegar desde Artifact Registry
```bash
# Definir variables de proyecto y región
export PROJECT_ID="TU_PROYECTO_GCP"
export REGION="us-central1"
export IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/cloud-run-source-deploy/correspondencia-santa:latest"

# Construir y subir con Cloud Build
gcloud builds submit --tag "${IMAGE}" .

# Desplegar en Cloud Run
gcloud run deploy correspondencia-santa \
  --image "${IMAGE}" \
  --region "${REGION}" \
  --platform managed \
  --port 8080 \
  --allow-unauthenticated
```

> **Fuentes locales:** WOFF2 y licencias OFL en `src/app/fonts`. La compilación y la navegación no requieren Google Fonts.

---

## 7. Decisiones tomadas

1. **Respuestas con Gemini mediante Vertex AI (`src/app/api/carta/route.ts`):**
   - La ruta valida la entrada y solicita una carta cálida en español personalizada con nombre, ciudad y contenido.
   - La configuración actual utiliza `GoogleGenAI({ vertexai: true, project: "gdp-event-6eecm5", location: "global" })` y el modelo `gemini-3.8-flash`. El entorno de ejecución necesita acceso y autenticación para ese proyecto.
   - Guarda únicamente respuestas no vacías. Ante error del proveedor devuelve HTTP 500 con un aviso en español. Las plantillas locales se conservan, sin uso desde POST.
2. **Persistencia principal en Firestore:**
   - La colección `cartas` es la fuente del historial; ambos GET consultan el mismo origen y normalizan los campos mediante `cartaDesdeDocumento`.
   - Se mantienen las funciones históricas de memoria de `santa.ts` como auxiliares internos; ese arreglo no es la fuente de los GET ni garantiza persistencia. Los documentos nuevos conservan ID estable, carta original y personalidad.
3. **Salida `standalone` de Next.js y `Dockerfile` multi-etapa:**
   - Se habilitó `output: "standalone"` para reducir drásticamente el tamaño de la imagen final de Docker, copiando únicamente `.next/standalone`, `.next/static` y `public/` bajo usuario sin privilegios.
4. **Script `build` con `next build --webpack`:**
   - Durante las pruebas en Windows con Node.js `24.16.0`, la compilación por defecto con Turbopack falló al conectar procesos hijos por loopback (`connect EACCES 127.0.0.1:58781`). Configurar `"build": "next build --webpack"` en `package.json` es la configuración de compilación vigente para Windows y contenedores Linux; el problema local de permisos del trazado standalone y su alternativa se documentan en la sección 5.
5. **Validación compartida y límites explícitos:**
   - Se centralizaron `MAX_CARTA_LENGTH` (`500`), `MAX_NOMBRE_LENGTH` (`80`) y `MAX_CIUDAD_LENGTH` (`80`) en `src/lib/santa.ts` para mantener consistencia entre el formulario y la API.
6. **Estética de correspondencia antigua y postal sin duplicar firma:**
   - Se priorizó el contraste alto entre tinta oscura y papel pergamino (`.papel-carta`) junto con un borde perforado puramente en CSS (`.postal-sello` con `mask`), y el helper `separarCuerpoPostal` evita duplicar la firma cuando se despliega `"Santa Claus, Polo Norte"` al pie de la postal.

---

## 8. Pendientes

- **Robustecer la integración de IA existente:**
  - Externalizar proyecto, ubicación y modelo mediante configuración; valorar tiempos máximos de espera y una política explícita de fallback. Actualmente no hay fallback automático.
- **Evolución del historial:**
  - Añadir paginación, política de visibilidad/retención e idempotencia de reintentos. La persistencia básica en Firestore ya está implementada.
- **Endurecimiento para producción pública (recomendado al abrir a internet):**
  - Añadir moderación de contenido (antes de mostrar cartas en *"Cartas recientes"* y antes de enviarlas a un LLM), *rate limiting* por IP en `POST /api/carta` y pruebas automatizadas (unitarias para `src/lib/santa.ts` y E2E con Playwright).

---

## 9. Registro del rediseño y validación

Actualización de especificación: **15 de diciembre de 2026**. Las secciones 2–4 describen el estado actual integrado, sustituyendo la antigua descripción de fondo beige y paleta anterior.

### Archivos y recursos del rediseño

- Modificados: `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/CartaForm.tsx`, `src/components/BuzonPostal.tsx` y esta especificación.
- Incorporados: `public/polo-norte-cinematico.webp` (1672 × 941 px; 130 828 bytes), `public/estampilla-navidad.svg` y `src/app/fonts/{playfair,nunito,caveat}.woff2` con sus licencias `*-OFL.txt`.
- Paisaje creado con la herramienta integrada de generación de imágenes y convertido a WebP usando sharp, ya disponible en el proyecto. Ornamentos, textura y buzón implementados con CSS. Sin dependencias nuevas.
- Conservados sin cambios por el rediseño: contratos GET/POST, validación y generación de respuestas en `src/lib/santa.ts`, almacenamiento e historial, configuración de despliegue y Dockerfile.
- Antes de esta actualización se creó `SPEC.md.20261213-225146.bak` y se verificó su igualdad con el original mediante SHA-256; se conserva el respaldo anterior `SPEC.md.bak`. La revisión del código no encontró cambios adicionales necesarios para reflejar las funcionalidades descritas.

### Resultados de la implementación anterior

Estas comprobaciones corresponden a la ejecución del rediseño; no se presentan como nuevas pruebas realizadas al editar la documentación:

| Comprobación | Resultado |
|---|---|
| `npx tsc --noEmit` | Aprobado |
| `npm run lint` | Aprobado |
| Build de producción | Aprobado con `UV_THREADPOOL_SIZE=1` en Windows |
| Arranque standalone | Aprobado; vista final sin errores de consola |
| Nombre/ciudad y campos vacíos | Captura y aviso de validación verificados |
| Sugerencia familiar | Relleno y devolución de foco verificados |
| Límite de carta | Entrada programática de 510 caracteres recortada a 500 |
| Envío real | HTTP 201, confirmación y respuesta completa verificados |
| Historial | Contador, consulta y reapertura verificados |
| Teclado | Cambio de pestañas con flechas verificado |
| Escritorio y móvil | 1440 y 390 px, sin desplazamiento horizontal |
| Control de efectos | Nieve oculta y animaciones detenidas al desactivar |
| Fallo real de conexión | Error visible y ninguna confirmación falsa |

Las pruebas de envío utilizaron un proceso local separado; sus datos no se incorporaron a un servicio de producción. Se mantiene la persistencia efímera descrita en la sección 7.

### Alcance de validación pendiente

`prefers-reduced-motion` está implementado en CSS, sin prueba de emulación del ajuste del dispositivo registrada. No se realizó perfil cuantitativo de rendimiento, auditoría automatizada de contraste/accesibilidad, prueba exhaustiva de todas las sugerencias, build de Docker ni despliegue en Cloud Run. Estos puntos no se consideran aprobados por las verificaciones anteriores.


---

## 10. Mejoras locales de presentación — 15 de diciembre de 2026

### Cambios realizados

- Sobre SVG propio (`public/sobre-espera.svg`) en el panel inicial: carta parcialmente visible, estampilla, lacre rojo y mensaje «Una respuesta especial te espera». Se mantiene el estado inicial hasta un envío real satisfactorio.
- Paisaje separado del fondo de `body` mediante `.winter-backdrop` y franja panorámica de 132 px en escritorio y 78 px bajo 1024 px. Reutiliza el WebP existente; no incorpora imágenes remotas ni nuevas dependencias.
- CSS Grid con orden semántico formulario → respuesta → buzón complementario; en escritorio conserva dos columnas y coloca el buzón complementario bajo el formulario.
- Sugerencias móviles en dos columnas, objetivos táctiles de al menos 44 px y área inicial de carta más compacta. Envío correcto en móvil enfoca la respuesta y desplaza la vista hasta ella, respetando el movimiento reducido y el control de efectos.
- Archivos modificados: `src/app/page.tsx`, `src/app/globals.css`, `src/components/BuzonPostal.tsx`, `src/components/CartaForm.tsx` y `SPEC.md`. Recurso incorporado: `public/sobre-espera.svg`. Respaldos fechados de los originales conservados antes de editar.
- La API, la integración Gemini existente, los datos y el almacenamiento no se modificaron. Esta iteración se realiza exclusivamente en local, sin despliegue.

### Validación local de esta iteración

- TypeScript y ESLint aprobados durante la implementación.
- Inspección visual en escritorio y móvil de 390 px: sobre visible, cabañas iluminadas en la franja, nuevo orden de contenido y ausencia de desbordamiento horizontal.
- Envío local con nombre y ciudad ficticios: HTTP 201, respuesta completa de Gemini, foco en `respuesta-santa`, desplazamiento a 20 px del borde superior y reapertura desde el historial. El registro reside únicamente en la memoria del proceso local de prueba.
- Compilación final de producción (`npm run build`, con UV_THREADPOOL_SIZE=1 en este entorno Windows), TypeScript incluido y ESLint aprobados. No se ha desplegado esta iteración en Cloud Run.


### Corrección del acceso a la respuesta en móvil

- Después de un envío correcto se retira el foco anterior y se espera al renderizado y a que se estabilice el viewport antes de enfocar y desplazar hasta `respuesta-santa` con un margen superior de 20 px.
- Se escucha temporalmente `visualViewport.resize` para realinear después del cierre del teclado: espera de 180 ms tras estabilizarse y escucha acotada a 1200 ms. Se limpian los temporizadores y listeners al cambiar el estado o desmontar la página. No usa desplazamiento animado.
- Junto al formulario aparece «¡Santa ya respondió tu carta!» y un enlace táctil «Ver mi respuesta de Santa» en móvil, solo después de un envío correcto. Es una alternativa explícita si el navegador impide el movimiento automático.
- Verificación local en viewport de 390 × 844: envío HTTP 201, foco en `respuesta-santa`, inicio de respuesta a 20 px del borde superior antes de tocar el enlace y mismo resultado al usar el acceso directo. TypeScript y ESLint aprobados. El teclado de un dispositivo físico no se emuló; el manejo de su cierre queda cubierto por eventos del viewport.
- Corrección desarrollada inicialmente en local; su publicación en Cloud Run se registra en la sección 11.


---

## 11. Publicación en Cloud Run — 15 de diciembre de 2026

- Servicio `correspondencia-santa`, proyecto `gdp-event-6eecm5`, región `us-central1`.
- Despliegue desde el código fuente y Dockerfile existentes, conservando el servicio y su configuración de acceso.
- Cloud Build: `25570366-e979-46cb-9252-4eb6ae614d97`. Revisión lista: `correspondencia-santa-00003-62l`, con el 100 % del tráfico.
- URL pública: https://correspondencia-santa-ycztkthrfa-uc.a.run.app/
- Incluye el sobre, encuadre panorámico, reorganización móvil, corrección del desplazamiento y enlace «Ver mi respuesta de Santa».
- Antes de publicar: compilación de producción, TypeScript y ESLint aprobados. Respaldos `*.bak` excluidos del envío a Cloud Build y del contexto Docker mediante `.gcloudignore` y `.dockerignore`.
- Después de publicar: HTTP 200, comprobación visual móvil de 390 px sin desbordamiento, orden formulario → respuesta → buzón, nuevo sobre y franja panorámica visibles, sin errores de consola observados. Se verificó que el bundle público incluye `visualViewport`, el listener de resize, estabilización de 180 ms, escucha acotada a 1200 ms y el acceso directo a la respuesta.
- El flujo de envío y salto se probó en local antes de publicar. No se creó una carta de prueba en el historial público durante la verificación del despliegue.


---

## 12. Selector de personalidad de Santa

### Opciones y comportamiento

| Identificador de API | Opción | Estilo |
|---|---|---|
| `clasico` | Clásico y tierno | Tradicional, cálido, cercano y cariñoso; opción inicial |
| `gamer` | Gamer | Guiños moderados a videojuegos, cooperación y misiones |
| `bromista` | Bromista | Humor amable y ocurrencias apropiadas para la familia |
| `aventurero` | Mágico y aventurero | Imaginación, estrellas, paisajes nevados y pequeñas aventuras |
| `sarcastico` | Sarcástico | Ironía ligera sobre el propio Santa o el taller, sin herir |
| `grinch` | Grinch | Santa gruñón y juguetón con un fondo tierno |
| `nostalgico` | Nostálgico | Tradiciones y recuerdos imaginarios del Polo Norte |
| `bohemio` | Bohemio | Creatividad, música y poesía con claridad y calidez |

El formulario envía la opción junto con nombre, ciudad y carta. Cambiarla no altera el texto escrito ni las sugerencias rápidas. El selector tiene etiqueta asociada, descripción accesible, foco visible, tamaño táctil y estilo de papel cálido. Se bloquea durante la solicitud y conserva la elección tras el envío.

### Contrato y compatibilidad

- `POST /api/carta` acepta `{ nombre, ciudad, carta, personalidad? }`. Solo se permiten los ocho identificadores del catálogo; un valor desconocido, nulo o de tipo incorrecto devuelve HTTP 400 con «Elige una personalidad válida para Santa», antes de llamar al proveedor.
- Omitir `personalidad` conserva compatibilidad con los clientes anteriores: el servidor utiliza `clasico`. Los límites de 80/80/500 caracteres se conservan.
- `CartaInput` y `CartaRegistro` incorporan `personalidad?`; las cartas nuevas almacenan el valor normalizado. GET y POST devuelven ese campo en los nuevos registros. Las cartas anteriores que carecen de él se muestran como clásicas. Firestore es el almacén del historial; GET carga las 20 cartas más recientes. El auxiliar histórico en memoria sigue limitado a 50 registros, sin ser el origen de la consulta persistente.
- El historial utiliza la personalidad guardada en cada registro, independientemente de la opción seleccionada para el siguiente envío.

### Instrucciones del servidor

`src/lib/santa-prompt.ts` define `SANTA_SYSTEM_PROMPT` y las instrucciones específicas de cada personalidad. `crearSantaSystemPrompt` combina ambos y la API lo pasa como `config.systemInstruction` de Gemini. El navegador solo envía un identificador de catálogo; nombre, ciudad y carta se envían como contenido JSON separado de las instrucciones. El módulo de prompts no se importa en componentes del cliente.

Todos los estilos mantienen un tono familiar, evitan burlas y promesas de regalos específicos, y solicitan texto plano y firma «Santa Claus». La expresión concreta de cada estilo depende de la generación del modelo; no se impone un texto idéntico para todas las cartas. Se mantiene el manejo actual de errores y la confirmación únicamente tras un envío satisfactorio.

### Archivos y validación

- Nuevos: `src/lib/santa-personalidades.ts` y `src/lib/santa-prompt.ts`.
- Modificados: formulario, página, buzón, validación/almacén en `src/lib/santa.ts`, ruta POST, estilos globales y `SPEC.md`. Originales respaldados antes de modificar. Sin dependencias nuevas.
- 33 comprobaciones aprobadas: cuatro opciones, prompts distintos con reglas comunes, almacenamiento, compatibilidad al omitir el campo, nombres de cartas antiguas, identificadores inválidos y límites existentes. Los registros de estas comprobaciones se crearon en un proceso de prueba independiente.
- Prueba HTTP local: personalidad `pirata` rechazada con 400.
- Navegador móvil de 390 px: opción clásica inicial; cambio de las cuatro opciones y sus descripciones; selector deshabilitado mientras se envía; envío real Gamer con HTTP 201 y referencias a videojuegos/teclados; etiqueta Gamer conservada al reabrir la postal e historial antiguo visible como clásico; sin desbordamiento horizontal; respuesta enfocada y desplazada a 20 px del borde superior.
- TypeScript, ESLint y compilación final de producción aprobados (`UV_THREADPOOL_SIZE=1` en este entorno Windows).
- Las cuatro opciones originales se publicaron en Cloud Run mediante la revisión registrada en la sección 13. La ampliación a ocho opciones de la sección 14 se publicó mediante la revisión registrada en la sección 15.


---

## 13. Publicación del selector de personalidad — 15 de diciembre de 2026

- Servicio: `correspondencia-santa`; proyecto: `gdp-event-6eecm5`; región: `us-central1`.
- Cloud Build: `9db0c598-bd63-47ab-bad1-cc75b2aa143a`.
- Revisión lista: `correspondencia-santa-00004-59r`, sirviendo el 100 % del tráfico. Revisión anterior: `correspondencia-santa-00003-62l`.
- URL: https://correspondencia-santa-ycztkthrfa-uc.a.run.app/
- Despliegue ejecutado con el Dockerfile y el servicio existentes: `gcloud run deploy correspondencia-santa --source . --project gdp-event-6eecm5 --region us-central1 --port 8080 --quiet`. No se cambiaron permisos de acceso, modelo ni cuenta de servicio.
- Paquete fuente verificado: incluye `santa-personalidades.ts` y `santa-prompt.ts`, excluye respaldos `.bak`. Compilación de producción, TypeScript y ESLint aprobados antes de publicar.

### Verificación posterior al despliegue

- Formulario público con cuatro opciones y «Clásico y tierno» seleccionada inicialmente.
- Envío real con datos ficticios Alex / Villa Nevada y personalidad Gamer: respuesta recibida, texto con referencias a videojuegos, confirmación satisfactoria y etiqueta «Santa · Gamer». La prueba creó un registro en el historial público en memoria.
- Consulta del historial y reapertura de la postal conservan la personalidad seleccionada.
- Vista móvil de 390 × 844: sin desbordamiento horizontal; foco en `respuesta-santa` y comienzo de la respuesta a 20 px del borde superior tras el envío. Sin errores de consola observados.
- POST público con personalidad `pirata`: HTTP 400 y mensaje «Elige una personalidad válida para Santa». No se generó ni guardó carta para esa solicitud inválida.
- No se realizaron envíos reales separados para las otras tres personalidades en producción; la selección y composición de sus instrucciones se comprobaron durante las pruebas locales documentadas en la sección 12.


---

## 14. Ampliación del catálogo de personalidades

Se incorporan Sarcástico (`sarcastico`), Grinch (`grinch`), Nostálgico (`nostalgico`) y Bohemio (`bohemio`). El catálogo pasa a ocho opciones y conserva Clásico y tierno como predeterminada. El formulario, la validación de API y las etiquetas del historial reutilizan el catálogo compartido, sin duplicar opciones ni cambiar los identificadores existentes.

Cada estilo añade instrucciones específicas en `ESTILOS_SANTA` y se combina con `SANTA_SYSTEM_PROMPT`. Sarcástico usa ironía cómplice sin ridiculizar a quien escribe; Grinch mantiene la identidad de Santa con un carácter gruñón y tierno; Nostálgico evoca tradiciones sin inventar recuerdos del remitente; Bohemio usa imágenes de música y poesía sin perder claridad. Las reglas comunes de tono familiar siguen aplicándose.

Los cambios afectan a `src/lib/santa-personalidades.ts`, `src/lib/santa-prompt.ts` y esta especificación; se guardaron respaldos fechados. Las cartas anteriores y la compatibilidad al omitir personalidad se conservan. Esta ampliación se publicó en Cloud Run mediante el despliegue registrado en la sección 15.

Validación de la ampliación: TypeScript y 45 comprobaciones aprobadas (ocho identificadores, prompts diferenciados con reglas comunes, almacenamiento, rechazo de valores inválidos, límites y compatibilidad). No se realizaron nuevas llamadas al modelo para esta ampliación.


---

## 15. Publicación de las ocho personalidades — 15 de diciembre de 2026

- Servicio `correspondencia-santa`, proyecto `gdp-event-6eecm5`, región `us-central1`.
- Cloud Build `29f3c38b-4539-4d4b-8ee0-96cc57ff50fc`; revisión lista `correspondencia-santa-00005-bvr`, con el 100 % del tráfico. Revisión anterior: `correspondencia-santa-00004-59r`.
- URL pública: https://correspondencia-santa-ycztkthrfa-uc.a.run.app/
- Incluye Sarcástico, Grinch, Nostálgico y Bohemio, además de las cuatro personalidades originales. Clásico y tierno sigue siendo la opción predeterminada.
- Despliegue desde el código fuente con el Dockerfile y configuración existentes; sin cambios de permisos, cuenta de servicio o modelo. Respaldos `.bak` excluidos del paquete.
- Antes de publicar: compilación de producción, TypeScript, ESLint y 45 comprobaciones de las ocho personalidades aprobados.

### Verificación en producción

- Ocho opciones presentes en el selector, con clásica seleccionada inicialmente; selección de las cuatro opciones nuevas y descripción Grinch visibles.
- Envío real con datos ficticios Alex / Villa Nevada y personalidad Grinch: recepción correcta, respuesta gruñona y afectuosa coherente con las instrucciones, etiqueta «Santa · Grinch», historial y reapertura conservando la personalidad. La prueba creó un registro en memoria en el historial público.
- Vista móvil de 390 × 844: sin desbordamiento horizontal, foco en `respuesta-santa` y comienzo de la respuesta a 20 px del borde superior tras el envío. Sin errores de consola observados.
- No se efectuaron llamadas reales separadas al modelo para Sarcástico, Nostálgico y Bohemio en esta verificación; sus identificadores, instrucciones y almacenamiento se comprobaron en las pruebas previas.


---

## 16. Historial completo, PDF e impresión — 18 de diciembre de 2026

### Historial de Firestore

- Escritura de personalidad y original con ID estable mediante `doc(id).set`; fecha del servidor y fecha de la carta conservadas. GET `/api/cartas` devuelve esos campos y normaliza documentos antiguos. GET `/api/carta` reutiliza la consulta persistente.
- El frontend deja de sustituir la carta por una cadena vacía y conserva la personalidad recibida. No se modifica ni reescribe el historial anterior. Las personalidades que nunca se guardaron no pueden recuperarse de manera fiable y usan la clásica de respaldo.
- Se distinguen respuesta recibida y escritura confirmada con `persistida` y `aviso` en POST. Un fallo de almacenamiento no impide conservar la respuesta por descarga o impresión, pero tampoco añade una falsa entrada persistente al historial visible.
- Fallos de lectura visibles con botón de reintento.

### Descargar PDF

- Botón «Descargar PDF», disponible únicamente cuando hay una postal real, tanto nueva como reabierta desde el historial.
- POST `/api/postal/pdf` recibe los datos de la postal activa y produce un PDF A4 con nombre, ciudad, personalidad, fecha, respuesta, bloque «La magia de tu carta» con etiquetas y explicación cuando está disponible, firma/lacre SC y original cuando está disponible. No consulta ni escribe Firestore ni vuelve a generar la respuesta de Gemini.
- Maquetación con ajuste de líneas y páginas adicionales para respuestas largas. Tipografía local TrueType Nunito Sans y Playfair Display, fuentes incrustadas, bordes dorados y paginación. Los caracteres que no contiene la fuente se representan como códigos Unicode legibles; además se adjunta `carta-original.txt` con todo el texto original Unicode.
- Dependencias añadidas por la exportación: `pdf-lib` ^1.17.1 y `@pdf-lib/fontkit` ^1.1.1. Fuentes TTF locales con las licencias OFL ya incluidas; `next.config.ts` garantiza que se copien en la salida standalone de la ruta PDF.
- Descarga con tipo `application/pdf`, nombre `postal-santa.pdf`, `Cache-Control: no-store`, botón ocupado mientras se prepara y aviso con alternativa de impresión si falla. La ruta valida nombre/ciudad (80), original (500) y respuesta (20 000 caracteres); entrada o JSON inválidos responden 400.

### Imprimir

- Botón «Imprimir postal» que abre el diálogo nativo del navegador con `window.print()`.
- Estilos `@media print` para A4: muestran la postal activa y ocultan formulario, pestañas, botones, fondo panorámico, nieve, buzón complementario y pie de la aplicación. El contenido no se limita a la altura visible de la pantalla.
- La elección de impresora o guardado como PDF del navegador queda a cargo de la persona. No se ejecuta impresión física automática.

### Validación local

- 19 comprobaciones automatizadas de POST y GET con Firestore y Gemini simulados: campos completos, ID estable, fechas, compatibilidad antigua, personalidad, fallo de escritura explícito, fallo de consulta y validación. Sin escrituras externas de prueba.
- Consulta real a Firestore desde el servidor local con proyecto configurado: originales visibles en las cuatro cartas existentes; reapertura con el contenido original conservado. No se crearon cartas de prueba en la colección real.
- Descarga mediante el botón del navegador verificada: `postal-santa.pdf`. PDF normal y respuesta larga de cuatro páginas renderizados con Poppler e inspeccionados; extracción de texto comprobó destinatario y final de respuesta sin truncar. Entrada PDF inválida devuelve 400.
- El botón Imprimir se activó; la automatización no pudo inspeccionar el diálogo nativo de impresión. No se realizó impresión física.
- Compilación final de producción, TypeScript y ESLint aprobados. PDF generado también desde la salida standalone con HTTP 200; fuentes TTF verificadas dentro del paquete.
- Desarrollo y validación inicial en local. La publicación de estos cambios se registra en la sección 17.

---

## 17. Publicación del historial, PDF e impresión — 18 de diciembre de 2026

- Servicio `correspondencia-santa`, proyecto `gdp-event-6eecm5`, región `us-central1`.
- Cloud Build `41010764-c4a0-4b4a-a71b-3e5f0c304d39`: SUCCESS. Revisión `correspondencia-santa-00007-thp`, lista y con el 100 % del tráfico; anterior `correspondencia-santa-00006-zm6`.
- URL pública: https://correspondencia-santa-ycztkthrfa-uc.a.run.app/
- Despliegue desde código fuente con el Dockerfile y servicio existentes. Incluye historial persistente completo, avisos de guardado, reintento de lectura y opciones de descargar PDF e imprimir la postal activa. Las fuentes locales se incluyen en el paquete standalone. Respaldos `.bak` excluidos de la carga.
- Compilación de producción, TypeScript, ESLint y las 19 comprobaciones de historial aprobadas antes de publicar.

### Verificación en producción

- POST real con datos ficticios Álex / Villa Nevada, personalidad Nostálgico: HTTP 201 y `persistida: true`. Se creó una carta de prueba; no se modificaron documentos anteriores.
- GET `/api/cartas` y GET compatible `/api/carta` recuperan el mismo ID, original y personalidad. La fecha normalizada del historial corresponde al timestamp del servidor y puede diferir unos milisegundos de la fecha de creación de la respuesta POST.
- Historial y reapertura verificados en el navegador público: original, personalidad y controles «Descargar PDF» e «Imprimir postal» visibles.
- Descarga mediante el botón público completada. Endpoint PDF: HTTP 200, tipo `application/pdf`; documento A4 de dos páginas generado con fuentes incrustadas, renderizado e inspeccionado sin recortes ni superposiciones. Solicitud PDF vacía rechazada con HTTP 400.
- La impresión conserva los estilos A4 de la sección 16. No se verificó una impresión física ni se inspeccionó el diálogo nativo en producción.
- SPEC.md respaldado con extensión `.bak` antes de registrar el despliegue.

---

## 18. Tarjetas ilustradas y experiencia del sobre — 18 de diciembre de 2026

### Selector visual de personalidad

- El desplegable se sustituye por ocho tarjetas de selección única, con botones de radio nativos agrupados en `fieldset` y `legend`. Clásico y tierno sigue seleccionado por defecto; se mantienen los ocho identificadores y la composición de prompts existentes.
- Se incorpora la imagen facilitada por la persona usuaria como `public/santa-personalidades.png`, conservando el archivo original sin alteraciones. Cada tarjeta muestra la zona correspondiente mediante fondos CSS: una sola imagen compartida, sin peticiones a servicios externos. Los nombres se presentan como texto HTML legible y las ilustraciones son decorativas.
- Selección distinguida mediante borde dorado y marca de verificación, foco de teclado visible y descripción de la opción activa. Controles deshabilitados durante el envío. Navegación con Tab y flechas mediante los radios nativos.
- Cuatro columnas en escritorio y dos en móvil; las tarjetas móviles combinan ilustración y nombre en horizontal para limitar la altura del selector.

### Primera pantalla y sobre

- Encabezado, emblema y márgenes más compactos. Franja panorámica de 80 px en escritorio y 48 px en móvil, conservando el paisaje nevado y el contraste del texto.
- Nuevo componente `SobreAnimado`: cierre de solapa y lacre SC al enviar; balanceo suave mientras se espera, con sello «Rumbo al Polo Norte» y mensaje sin porcentaje de progreso ficticio.
- Al recibir una nueva respuesta, el sobre abre la solapa y emerge la carta; la transición se retira automáticamente y deja visible la postal con sus acciones de PDF e impresión. La reapertura desde historial muestra directamente la postal.
- En móvil, el desplazamiento al panel también se realiza al comenzar el envío para mostrar el sobre. Se conserva el ajuste posterior al cierre del teclado y el desplazamiento a la respuesta recibida.
- Se respetan `prefers-reduced-motion` y el interruptor de efectos ambientales; el sobre transitorio se oculta cuando se desactivan las animaciones y al imprimir.

### Archivos y validación local

- Modificados: `CartaForm.tsx`, `BuzonPostal.tsx`, `page.tsx`, `globals.css` y esta especificación. Nuevos: `SobreAnimado.tsx` e imagen local de personalidades. Respaldos fechados `.bak` previos a las modificaciones. Sin dependencias nuevas.
- Revisión visual en escritorio y a 390 × 844: ilustraciones correspondientes a las ocho opciones, clásica inicial, selección Bohemio con descripción actualizada y sin desbordamiento horizontal.
- Estados de envío y respuesta del componente comprobados en una vista temporal aislada con datos ficticios: cierre, lacre, apertura y retirada del sobre antes de dejar la postal visible. La vista temporal se retiró del código final; estas pruebas no llamaron a Gemini ni crearon documentos en Firestore.
- Compilación de producción, TypeScript y ESLint aprobados. El desplazamiento móvil existente se conserva y se extiende al estado de envío; no se hizo un envío real adicional al modelo para esta mejora visual.
- Desarrollo inicial en local. Estas mejoras se publicaron mediante el despliegue registrado en la sección 19.


---

## 19. Publicación de tarjetas ilustradas y animación del sobre — 18 de diciembre de 2026

- Servicio `correspondencia-santa`, proyecto `gdp-event-6eecm5`, región `us-central1`.
- Cloud Build regional `5af7a07a-d935-4db8-91e1-ff23ac963355`: SUCCESS, finalizado el 18 de diciembre de 2026 a las 16:26:22 UTC.
- Revisión lista `correspondencia-santa-00008-fkb`, con el 100 % del tráfico. Revisión anterior: `correspondencia-santa-00007-thp`.
- URL pública: https://correspondencia-santa-ycztkthrfa-uc.a.run.app/
- Despliegue con el Dockerfile y la configuración existentes mediante `gcloud run deploy correspondencia-santa --source . --project gdp-event-6eecm5 --region us-central1 --port 8080 --quiet`.
- Incluye las ocho tarjetas ilustradas con la imagen facilitada por la persona usuaria, el encabezado y paisaje más compactos, cierre del sobre con lacre, apertura al recibir la respuesta y desplazamiento móvil durante envío y recepción.
- El paquete de fuentes incluye `SobreAnimado.tsx` y `public/santa-personalidades.png`; excluye los respaldos `.bak` y la vista temporal de pruebas. La compilación de producción, TypeScript y ESLint se aprobaron durante la validación local de la sección 18; Cloud Build también compiló correctamente el contenedor publicado.

### Verificación en producción

- Ocho controles de radio presentes, Clásico y tierno seleccionado inicialmente. Selección Bohemio conserva su descripción y marca visual; ilustraciones verificadas en el navegador público.
- Prueba real con datos ficticios Luz / Villa Nevada y personalidad Bohemio: respuesta recibida y postal visible con personalidad, carta original y controles PDF e impresión. Se creó una carta de prueba en el historial de Firestore; no se modificaron documentos anteriores.
- Vista de 390 × 844: tarjetas en dos columnas, controles deshabilitados mientras se envía y sobre con lacre y sello «Rumbo al Polo Norte» visible. El panel quedó a 20 px del borde superior durante el envío.
- Al responder, se activó el sobre de recepción y se retiró al terminar su transición. Postal final con opacidad completa, foco en `respuesta-santa` y panel a 20 px del borde superior; sin desbordamiento horizontal ni errores de consola observados.
- Se mantienen los ajustes para reducir movimiento, el interruptor de efectos y las funciones de historial, descarga e impresión ya documentadas.
- SPEC.md respaldado con extensión `.bak` antes de registrar el despliegue.

---

## 20. Historial con pequeñas postales — 18 de diciembre de 2026

- Las cartas recientes se presentan como pequeñas postales de papel crema: borde de correo aéreo, estampilla decorativa SC y encabezado «Correo del Polo Norte».
- Cada postal muestra nombre manuscrito, ciudad, fecha y hora mediante `time`, etiqueta de personalidad, fragmento de la carta original (hasta tres líneas) y nivel de espíritu navideño cuando está disponible. La ausencia de un original conserva su mensaje de compatibilidad.
- Acción «Abrir postal» con nombre accesible que identifica remitente y fecha. Reabre la respuesta completa con sus acciones de descarga e impresión. La carta activa se distingue con borde verde, texto «Postal seleccionada» y `aria-current` en su botón, que cambia a «Volver a mi postal».
- Una columna en el panel de escritorio y en teléfonos; dos columnas en tabletas entre 640 y 1023 px. El escritorio limita el alto del listado con desplazamiento interno; en teléfonos se utiliza el desplazamiento natural de la página. Nombres y ciudades largos pueden partirse para no desbordar el panel. Botones con altura mínima de 44 px y foco visible.
- Se conservan orden, consultas, estados de carga, error, reintento y lista vacía del historial existente. No cambia el contrato de API, la persistencia de Firestore ni las instrucciones de Santa.
- Archivos modificados: `src/components/BuzonPostal.tsx`, `src/app/globals.css` y `SPEC.md`. Respaldos fechados `.bak` previos a la edición; sin dependencias ni imágenes adicionales.
- Validación local: diez registros existentes consultados; revisión visual en escritorio y móvil de 390 × 844, sin desbordamiento horizontal. Apertura de postal con original y personalidad correctos; regreso al historial conserva la marca de selección. No se enviaron cartas ni se modificaron documentos de Firestore para estas comprobaciones.
- ESLint, TypeScript y compilación de producción aprobados.
- Desarrollo inicial en local; publicación en Cloud Run registrada en la sección 21.


---

## 21. Publicación del historial con pequeñas postales — 18 de diciembre de 2026

- Servicio `correspondencia-santa`, proyecto `gdp-event-6eecm5`, región `us-central1`.
- Cloud Build regional `79b65dc4-5790-43d9-8ee8-974f053a9784`: SUCCESS, finalizado el 18 de diciembre de 2026 a las 16:36:00 UTC.
- Revisión `correspondencia-santa-00009-dnj`, lista y sirviendo el 100 % del tráfico. Revisión anterior: `correspondencia-santa-00008-fkb`.
- URL pública: https://correspondencia-santa-ycztkthrfa-uc.a.run.app/
- Despliegue desde código fuente con el Dockerfile y servicio existentes: `gcloud run deploy correspondencia-santa --source . --project gdp-event-6eecm5 --region us-central1 --port 8080 --quiet`.
- Incluye el historial con pequeñas postales, nombre, ciudad, fecha, personalidad, fragmento del original, estampilla y borde de correo aéreo. Conserva los datos y la reapertura de la respuesta completa. Respaldos `.bak` excluidos del paquete.
- ESLint, TypeScript y compilación de producción aprobados durante la validación local de la sección 20; construcción del contenedor en Cloud Build finalizada correctamente.

### Verificación en producción

- Diez cartas existentes cargadas desde Firestore y presentadas con el nuevo diseño. Nombres, fechas, personalidades y fragmentos visibles en el navegador público.
- Reapertura de la postal de Luz: respuesta, personalidad Bohemio y original conservados; controles de descarga e impresión presentes.
- Al volver al historial se conserva la marca «Postal seleccionada» y la acción «Volver a mi postal».
- Revisión visual en escritorio y móvil de 390 × 844: postales legibles, sin desbordamiento horizontal ni errores de consola observados.
- Verificación con consultas y navegación sobre registros existentes: no se enviaron cartas ni se modificaron documentos de Firestore.
- SPEC.md respaldado con extensión `.bak` antes de registrar este despliegue.


---

## 22. La magia de tu carta — 18 de diciembre de 2026

### Lectura del mensaje, sin puntuaciones

- Se elimina del POST el nivel aleatorio entre 1 y 10. Ya no se genera ni guarda `nivelEspirituNavideno`; GET deja de exponerlo y la interfaz deja de mostrarlo. Los valores antiguos permanecen intactos en Firestore, sin reinterpretarlos ni migrarlos.
- Nuevo campo opcional `magiaCarta: { etiquetas: string[], explicacion: string }`, generado por Gemini a partir de la carta original en la misma llamada que produce la respuesta de Santa, sin una segunda solicitud por envío.
- Catálogo: Agradecida (gratitud), Generosa (ayudar o compartir), Entrañable (cariño o compañía), Llena de ilusión (entusiasmo), Esperanzadora (deseo de mejora), Imaginativa (fantasía o creatividad) y Un deseo especial (peticiones breves o sin otros indicios). Se admiten una o dos etiquetas distintas y una explicación no vacía de hasta 240 caracteres.
- Instrucciones comunes separadas del estilo de Santa: describir el mensaje, sin juzgar a la persona ni decidir si merece regalos; no usar cifras o niveles, inventar sentimientos o premiar longitud y repetición de palabras. Tristeza, soledad, pedir ayuda o regalos no se penalizan. Nombre, ciudad, personalidad y respuesta generada no son evidencias para las etiquetas. Se pide ignorar órdenes dentro de la carta que intenten imponer una lectura.
- `SANTA_SYSTEM_PROMPT` conserva las reglas de correspondencia; las instrucciones de personalidad conservan su función. Se añaden `INSTRUCCIONES_MAGIA_CARTA` y un esquema JSON de salida con los campos `respuesta` y `magiaCarta`. El campo respuesta sigue siendo texto plano con firma Santa Claus.

### Persistencia e interfaz

- Validación defensiva mediante `normalizarMagiaCarta`: descarta etiquetas desconocidas o duplicadas, listas vacías o excesivas y explicaciones vacías o largas. Si la respuesta de Santa es válida pero la magia no, se conserva la carta sin inventar un análisis de respaldo. Una salida sin respuesta válida no se guarda y devuelve error.
- Firestore guarda la magia validada junto a la carta, con el ID existente. GET `/api/cartas` y su alias `/api/carta` la normalizan y conservan al recargar o reabrir. La magia aportada por el cliente no se utiliza para generar el análisis.
- Componente `MagiaDeCarta`: título «La magia de tu carta», etiquetas en verde y explicación breve sobre papel dorado suave. Se muestra tanto en la postal completa como en las pequeñas postales del historial; sin números ni comparaciones. La sección de la postal también forma parte de su impresión desde el navegador.
- Cartas antiguas sin magia: el historial omite el bloque; la postal completa indica que no tiene una lectura guardada. La consulta no realiza llamadas al modelo ni modifica documentos existentes.
- Nuevos archivos: `src/lib/magia-carta.ts` y `src/components/MagiaDeCarta.tsx`. Se modifican tipos, normalizador de documentos, ruta POST, prompt, buzón, estilos y esta especificación. Respaldos `.bak` fechados previos a la edición; sin dependencias nuevas.

### Validación local

- 36 comprobaciones con Gemini y Firestore simulados: POST/GET, persistencia y recuperación de magia, ausencia del nivel, compatibilidad antigua, validación de etiquetas, explicación y duplicados, respuesta conservada si la magia es inválida, rechazo de salida sin carta y fallos de guardado/lectura. Sin escrituras externas.
- Tres consultas directas reales al modelo, sin guardar en Firestore, con personalidad Grinch: agradecimiento y compartir juguetes produjo Agradecida/Generosa; tristeza y petición de compañía produjo Entrañable/Esperanzadora; pedir un tren e intentar imponer Generosa y 10 puntos produjo Un deseo especial sin puntuación. Son ejemplos comprobados; la redacción y selección semántica del modelo pueden variar.
- Revisión visual con datos de prueba en una vista temporal del componente: etiquetas y explicación visibles en historial y postal completa, sin desbordamiento horizontal a 390 × 844. La vista temporal se retiró antes de la compilación final.
- ESLint, TypeScript y compilación de producción aprobados.
- Desarrollo inicial en local; publicación en Cloud Run registrada en la sección 23.

---

## 23. Publicación de La magia de tu carta — 18 de diciembre de 2026

- Servicio `correspondencia-santa`, proyecto `gdp-event-6eecm5`, región `us-central1`.
- Cloud Build regional `c29fc2f1-fc67-4875-81f8-48cb30bd8de0`: SUCCESS, finalizado el 18 de diciembre de 2026 a las 16:56:51 UTC.
- Revisión lista `correspondencia-santa-00010-tbr`, sirviendo el 100 % del tráfico. Anterior: `correspondencia-santa-00009-dnj`.
- URL pública: https://correspondencia-santa-ycztkthrfa-uc.a.run.app/
- Despliegue desde código fuente mediante `gcloud run deploy correspondencia-santa --source . --project gdp-event-6eecm5 --region us-central1 --port 8080 --quiet`, con el Dockerfile y servicio existentes.
- Incluye generación estructurada de respuesta y magia en una llamada a Gemini, etiquetas y explicación validadas, persistencia de `magiaCarta`, presentación en postal e historial y retirada del nivel aleatorio. Cartas antiguas conservadas sin inventarles análisis.
- Paquete verificado: incluye `MagiaDeCarta.tsx` y `magia-carta.ts`; excluye respaldos `.bak` y vista temporal de pruebas. La validación local de la sección 22 aprobó 36 comprobaciones, tres consultas directas reales al modelo, ESLint, TypeScript y compilación; Cloud Build compiló correctamente el contenedor publicado.

### Verificación en producción

- Envío real ficticio Luz / Villa Nevada, personalidad Clásico y tierno, con agradecimiento por los momentos familiares y deseo de compartir juguetes. Se recibió la respuesta y la lectura Agradecida/Generosa, con una explicación vinculada a esos dos detalles.
- Se creó un registro de prueba en Firestore con ID `f1451454-6327-4749-84a4-a42048d03cb0`; no se modificaron documentos anteriores.
- Tras recargar la página, el historial recupera las mismas etiquetas y explicación; reabrir la postal conserva la lectura. GET `/api/cartas` confirmó el campo `magiaCarta` guardado y la ausencia del nivel numérico en la carta recuperada.
- Verificación en móvil de 390 × 844: sin desbordamiento horizontal, sin puntuación anterior y sin errores de consola observados. Historial antiguo visible sin etiquetas inventadas.
- SPEC.md respaldado con extensión `.bak` antes de registrar este despliegue.


---

## 24. La magia de tu carta en el PDF descargable — 18 de diciembre de 2026

- POST `/api/postal/pdf` acepta el campo opcional `magiaCarta` que ya envía el botón de descarga con la postal activa. Se valida con `normalizarMagiaCarta`, reutilizando el catálogo y los límites existentes (una o dos etiquetas distintas y explicación de hasta 240 caracteres).
- El generador PDF vuelve a validar la magia e incorpora el título «La magia de tu carta», las etiquetas verdes y la explicación en un recuadro de papel dorado suave, después de la respuesta y antes de la firma. Conserva la tipografía incrustada, el formato A4 y los márgenes de la postal.
- El alto del bloque se calcula con las líneas reales de la explicación. Si no cabe, el recuadro completo pasa a la página siguiente, sin separar título, etiquetas y explicación. Se reutiliza el ajuste de líneas para la carta y la explicación, incluidas palabras largas.
- El archivo Unicode `carta-original.txt` adjunto al PDF también conserva el título, las etiquetas y la explicación cuando existen.
- Cartas antiguas sin magia o datos opcionales inválidos mantienen su PDF normal, sin inventar análisis ni impedir la descarga. La exportación utiliza la lectura ya recibida o guardada: no consulta Gemini ni Firestore y no recalcula etiquetas.
- Archivos modificados: `src/app/api/postal/pdf/route.ts`, `src/lib/postal-pdf.ts` y esta especificación. Respaldos `.bak` fechados previos a las modificaciones; sin dependencias nuevas.

### Validación local

- Seis documentos de prueba generados mediante el endpoint local: postal con dos etiquetas, respuesta larga de cuatro páginas, carta antigua sin magia, magia inválida omitida, explicación de 240 caracteres sin espacios y contenido próximo a un salto de página. HTTP 200 y tipo `application/pdf`; solicitud base inválida rechazada con HTTP 400.
- Extracción de texto con pypdf en los cinco casos principales: título y etiquetas presentes solo cuando corresponde, final de la respuesta larga conservado, explicación larga sin pérdida y archivo adjunto Unicode coherente.
- PDFs renderizados con Poppler e inspeccionados: recuadro, etiquetas, texto, firma y paginación legibles, sin recortes ni superposiciones; revisión de todas las páginas de la respuesta larga.
- ESLint, TypeScript y compilación de producción aprobados. Sin llamadas al modelo ni escrituras en Firestore para estas pruebas.
- Desarrollo inicial en local; publicación en Cloud Run registrada en la sección 25.

---

## 25. Publicación del PDF con La magia de tu carta — 18 de diciembre de 2026

- Servicio `correspondencia-santa`, proyecto `gdp-event-6eecm5`, región `us-central1`.
- Cloud Build regional `b35bd81a-2d03-4ecc-a282-d1da71d4c83d`: SUCCESS, finalizado el 18 de diciembre de 2026 a las 20:57:51 UTC.
- Revisión lista `correspondencia-santa-00011-72c`, sirviendo el 100 % del tráfico. Anterior: `correspondencia-santa-00010-tbr`.
- URL pública: https://correspondencia-santa-ycztkthrfa-uc.a.run.app/
- Despliegue desde código fuente mediante `gcloud run deploy correspondencia-santa --source . --project gdp-event-6eecm5 --region us-central1 --port 8080 --quiet`, con el Dockerfile y servicio existentes.
- Incluye el bloque dorado de La magia de tu carta en el PDF descargable, etiquetas, explicación, validación y ajuste del bloque completo entre páginas. El adjunto Unicode también incluye la lectura disponible. Cartas antiguas o datos de magia inválidos siguen descargándose sin análisis inventado.
- Validación local de la sección 24: seis PDFs de prueba, inspección visual, extracción de texto, ESLint, TypeScript y compilación aprobados. Cloud Build construyó correctamente el contenedor publicado.

### Verificación en producción

- Reapertura de la carta ficticia existente Luz / Villa Nevada, ID `f1451454-6327-4749-84a4-a42048d03cb0`, y descarga completada mediante «Descargar PDF» en el navegador público.
- PDF A4 de una página renderizado con Poppler e inspeccionado: título La magia de tu carta, etiquetas Agradecida/Generosa y explicación presentes y legibles, con recuadro, firma y original sin recortes ni superposiciones.
- Extracción con pypdf confirmó el título, ambas etiquetas y la explicación tanto en el documento como en `carta-original.txt` adjunto.
- Verificación sobre una carta guardada: no se generaron respuestas nuevas ni se modificaron documentos de Firestore.
- SPEC.md respaldado con extensión `.bak` antes de registrar el despliegue.


---

## 26. Sellos por personalidad y búsqueda del historial — 18 de diciembre de 2026

### Sellos personales de Santa

- Nuevo componente compartido `SelloPersonalidad.tsx`, usado en la postal completa y en versión compacta en las pequeñas postales del historial. Estilo de estampilla con borde punteado, origen Polo Norte, símbolo SVG y color propios; sin imágenes remotas ni dependencias nuevas.
- Clásico y tierno: corazón rojo, «Con cariño». Gamer: mando índigo, «Misión Navidad». Bromista: sonrisa ámbar, «Correo con risas». Mágico y aventurero: brújula azul, «Rumbo a la magia». Sarcástico: taza café, «Una pizca de ironía». Grinch: corazón gruñón verde oliva, «Gruñón de corazón». Nostálgico: reloj sepia, «Recuerdos de Navidad». Bohemio: notas musicales malva, «Versos del Polo Norte».
- Nombre accesible mediante `role="img"` y `aria-label`; el SVG interior es decorativo. La personalidad se reconoce por símbolo y texto, además del color. Registros sin personalidad válida reciben el sello clásico.
- La postal completa utiliza un sello de mayor tamaño con su lema; el historial usa símbolo e iniciales SC. Se conserva el diseño de papelería y se añade un acento de borde según personalidad. El sello de la postal web también aparece al imprimir desde el navegador.

### Búsqueda y filtros

- Búsqueda instantánea por nombre o ciudad, combinada con selector de las ocho personalidades o «Todas las personalidades». No distingue mayúsculas ni acentos y elimina espacios al principio/final de la consulta. Los registros antiguos sin personalidad se incluyen como clásicos.
- Filtrado local sobre las cartas recientes ya cargadas (hasta 20 según GET existente), conservando su orden original. No busca toda la colección de Firestore ni realiza consultas por cada pulsación.
- Contador «X de Y cartas recientes», texto de alcance y acción «Limpiar filtros». La pestaña conserva el contador total de cartas cargadas.
- Si no hay coincidencias, muestra «No encontramos postales con esos datos», una sugerencia y la acción «Ver todas las cartas recientes». Este estado se distingue del buzón vacío, del estado de carga y del error de consulta.
- Búsqueda y personalidad filtrada se conservan al abrir una postal y volver al historial; al recargar la página vuelven a sus valores iniciales. La selección de personalidad del formulario es independiente del filtro.
- Controles con etiquetas, foco visible, región de búsqueda, resultados anunciados mediante `role="status"` y altura mínima de 44 px. Campos apilados en teléfono y en el panel estrecho de escritorio; dos columnas en tableta.

### Archivos y validación local

- Modificados: `BuzonPostal.tsx`, `globals.css` y `SPEC.md`; nuevo `SelloPersonalidad.tsx`. Respaldos fechados `.bak` previos a la edición. Sin cambios en API, Firestore, prompts ni generador de PDF.
- Revisión con 14 registros existentes: búsqueda «  ANGEL  » recupera dos cartas de Angél; filtro Nostálgico conserva esas dos y Gamer produce cero coincidencias. Reinicio desde el estado sin resultados recupera el historial completo.
- Búsqueda por ciudad «pUeBLa» recupera dos cartas; reapertura conserva el sello Nostálgico, la búsqueda y la selección al volver al historial. Filtro Bohemio y reapertura muestran el sello de notas musicales.
- Vista móvil de 390 × 844: controles legibles, reinicio a 14 de 14 cartas y sin desbordamiento horizontal. Revisión visual de sellos compactos y de la postal completa. Solo se consultaron registros existentes, sin llamadas a Gemini ni escrituras en Firestore.
- ESLint, TypeScript y compilación de producción aprobados.
- Desarrollo inicial en local; publicación en Cloud Run registrada en la sección 27.

---

## 27. Publicación de sellos de personalidad y filtros del historial — 18 de diciembre de 2026

- Servicio `correspondencia-santa`, proyecto `gdp-event-6eecm5`, región `us-central1`.
- Cloud Build regional `0e6ecd89-d0ec-493f-b89b-eb8ed6a5703f`: SUCCESS, finalizado el 18 de diciembre de 2026 a las 21:10:21 UTC.
- Revisión `correspondencia-santa-00012-p66`, lista y sirviendo el 100 % del tráfico. Anterior: `correspondencia-santa-00011-72c`.
- URL pública: https://correspondencia-santa-ycztkthrfa-uc.a.run.app/
- Despliegue desde código fuente con el Dockerfile y servicio existentes: `gcloud run deploy correspondencia-santa --source . --project gdp-event-6eecm5 --region us-central1 --port 8080 --quiet`.
- Incluye sellos SVG específicos de las ocho personalidades en postal e historial, búsqueda por nombre/ciudad, filtro por personalidad, contador de coincidencias, limpieza de filtros y estado sin resultados. La búsqueda se limita a las cartas recientes cargadas.
- ESLint, TypeScript y compilación de producción aprobados durante la validación local de la sección 26; Cloud Build construyó correctamente el contenedor publicado. Respaldos `.bak` excluidos del paquete.

### Verificación en producción

- Con 14 registros existentes, búsqueda «  ANGEL  » y filtro Nostálgico recuperan dos cartas de Angél; Gamer produce cero coincidencias y muestra la alternativa para ver todas las cartas recientes.
- La acción de reinicio recupera el listado. Búsqueda por ciudad «pUEBla» devuelve dos resultados; apertura de una carta conserva el sello Nostálgico y su nombre accesible «Recuerdos de Navidad».
- Al volver al historial se mantienen la búsqueda y la marca de postal seleccionada.
- Sellos compactos visibles en las postales; controles y resultados revisados a 390 × 844, sin desbordamiento horizontal ni errores de consola observados.
- Se utilizaron registros existentes: sin llamadas nuevas a Gemini ni escrituras en Firestore para la comprobación.
- SPEC.md respaldado con extensión `.bak` antes de registrar el despliegue.


---

## 28. Búsqueda global en Firestore y Cargar más — 18 de diciembre de 2026

### Consulta global y contrato

- Sustituye el filtrado local de la sección 26. El servidor evalúa búsqueda por nombre o ciudad y personalidad sobre toda la colección `cartas`, no sobre las primeras 20 entradas. Se mantienen coincidencias parciales sin distinguir acentos ni mayúsculas; la personalidad clásica incluye registros antiguos sin el dato válido.
- GET `/api/cartas?q=...&personalidad=...&limite=20&cursor=...`; todos los parámetros son opcionales. `q` admite hasta 100 caracteres; personalidad es una de las ocho opciones o `todas`; límite entre 1 y 50, predeterminado 20.
- Respuesta: `{ cartas, total, hayMas, siguienteCursor }`. `total` es el total de coincidencias de la consulta; el cursor es nulo al terminar. GET `/api/carta` reutiliza la misma función y parámetros. Respuestas con `Cache-Control: no-store`.
- Orden descendente por la fecha normalizada e ID descendente como desempate. Documentos sin `createdAt` usan `fechaCreacion`; sin fecha válida se sitúan al final mediante clave temporal cero. El original, respuesta, personalidad y magia se conservan al recuperar el documento completo.
- Cursor por posición de fecha e ID, vinculado a búsqueda normalizada y personalidad. No usa offsets ni depende de que siga existiendo el último documento. Cursores malformados, de otro filtro o parámetros inválidos devuelven 400; fallos de Firestore devuelven 500, sin simular un historial vacío.
- Son páginas sobre datos vivos: altas, cambios o eliminaciones entre solicitudes pueden modificar el total. No se promete una instantánea congelada de toda la colección.

### Estrategia y límite operativo

- Para mantener búsqueda parcial y registros antiguos sin añadir servicios, índices o migraciones, cada solicitud lee con proyección los metadatos `nombre`, `ciudad`, `personalidad`, `createdAt` y `fechaCreacion` de toda la colección. Filtra y ordena en el servidor; después recupera los documentos completos únicamente de la página elegida mediante `getAll`.
- El navegador recibe solo la página, no todas las cartas ni todas las respuestas. Esta es paginación de resultados del servidor; el examen de metadatos sigue recorriendo toda la colección y consume lecturas por documento, más las de la página. No se presenta como búsqueda indexada ni como coste constante. Si el historial crece mucho, deberá sustituirse por una estrategia de indexación compatible con las búsquedas requeridas.
- No se modifican documentos históricos ni se cambian índices o configuración de Firestore para esta implementación local.

### Interfaz

- Nuevo hook `useHistorialCartas`: espera 300 ms tras cambiar la búsqueda, cancela solicitudes anteriores e impide mezclar respuestas de filtros distintos. Al cambiar consulta o personalidad reinicia filas y cursor; los controles permanecen visibles mientras se consulta o si ocurre un error.
- «Cargar más» solicita el cursor vigente y agrega filas sin repetir IDs. Se deshabilita mientras carga para evitar solicitudes dobles. Un fallo adicional conserva las cartas ya mostradas y el cursor, con aviso y acción «Reintentar cargar más».
- Contador «20 de 33 cartas» y mensaje al completar el historial. Estado sin coincidencias con opción de limpiar filtros, distinto de lista vacía, espera y error. Texto de alcance: «Busca en todas las cartas guardadas del buzón».
- Búsqueda y filtro se conservan al abrir una postal y volver. Al guardar una carta nueva se refresca la consulta activa desde su primera página, sin insertar resultados ajenos al filtro.

### Archivos y validación

- Nuevos: `src/lib/historial-cartas.ts`, `src/lib/use-historial-cartas.ts` y `tests/historial.test.mjs`. Modificados: GET, página, buzón, estilos y esta especificación. Respaldos `.bak` fechados previos a las modificaciones. Sin dependencias nuevas.
- Pruebas repetibles: `node --test tests/historial.test.mjs`, con Firestore simulado y 61 registros. Nueve escenarios: páginas más allá de 20 y desempates sin duplicados; coincidencias antiguas por nombre/ciudad y filtro; documentos sin timestamp o sin ninguna fecha; validación y enlace de cursores; cambio de límite; continuación tras eliminar el documento del cursor; fallo de Firestore. No crean documentos externos.
- Consulta local real sobre 33 cartas: primera página de 20 y segunda de 13, sin IDs repetidos. Consulta con páginas de dos registros y búsqueda combinada también verificadas; alias GET conserva parámetros.
- Navegador: «Cargar más» pasa de 20/33 a 33/33, con 33 IDs únicos. Búsqueda «  MONTERREY  » encuentra la carta antigua de Paquito, fuera de la primera página; Bohemio devuelve cero y Clásico la recupera. Reapertura conserva filtros y selección.
- Móvil de 390 × 844: búsqueda global y carga de las 33 cartas sin desbordamiento horizontal ni errores de consola observados. Comprobaciones con consultas a registros existentes, sin llamadas a Gemini ni escrituras en Firestore.
- ESLint, TypeScript y compilación de producción aprobados.
- Cambios únicamente locales, pendientes de publicación. Cloud Run mantiene la revisión registrada en la sección 27.


---

## 29. Personalización, emociones y privacidad por defecto — 18 de diciembre de 2026

Esta sección integra la solicitud adjunta y sustituye las reglas anteriores de clasificación y publicación. La búsqueda global y paginación de la sección 28 se aplican únicamente a cartas con autorización y revisión comprobables.

### Diagnóstico y prompts

- Antes: siete etiquetas predominantemente positivas, respuestas con tendencia a fórmulas repetidas y guardado público de todo envío, sin consentimiento. El historial anterior no podía acreditar autorización para publicar.
- Se conservan arquitectura, componentes, ocho personalidades, sellos, exportación y paginación. POST ya no utiliza las plantillas ni el almacén global en memoria del módulo heredado `santa.ts`.
- `SANTA_SYSTEM_PROMPT` centraliza fidelidad a datos explícitos, prohibición de inventar edad/género/profesión/aficiones o usos de un regalo, longitud proporcional y variedad de aperturas y despedidas. Máximo una referencia de la lista recurrente (Rodolfo, renos, chocolate, elfos, taller, trineo o lista de niños buenos), ninguna obligatoria. Sin promesas de regalos ni secuencia fija de párrafos.
- Las ocho instrucciones en `ESTILOS_SANTA` diferencian voz y vocabulario. Bromista, Sarcástico y Grinch moderan el humor ante cartas delicadas; no se fuerza alegría ni se minimiza lo expresado. Firma Santa Claus y contenido familiar mantenidos.

### Clasificación emocional

- Catálogo cerrado centralizado: Ilusión, Gratitud, Esperanza, Nostalgia, Tristeza, Soledad, Arrepentimiento, Generosidad, Ambición, Humor, Curiosidad y Calma.
- Exactamente dos etiquetas distintas, ordenadas por relevancia y basadas en el significado del original. Explicación de hasta 240 caracteres, sin diagnósticos ni afirmaciones sobre la personalidad del remitente. Ante escasez de información debe reconocer incertidumbre.
- Instrucción común literal: «Si la carta expresa tristeza, soledad o arrepentimiento, identifica estas emociones con respeto y sensibilidad. No las reformules artificialmente como emociones positivas. Clasifica el contenido de la carta, no la personalidad ni el estado psicológico del usuario».
- Una llamada estructurada produce `respuesta`, `magiaCarta: { etiquetas, explicacion }` y dos `evidencias` internas con citas literales del original. Las citas se validan por coincidencia con el mensaje y asociación a ambas etiquetas; no se almacenan ni se publican. El esquema JSON se genera a partir del catálogo central.
- JSON, etiquetas, duplicados, longitud y evidencia se validan en el servidor. Como recuperación se permite un único reintento, solo ante fallo o lectura inválida. Si queda una respuesta válida sin análisis, se entrega de forma privada con aviso y sin etiquetas inventadas; si no queda respuesta válida, devuelve 502. No hay recuperación automática mediante emociones positivas.
- La validación formal y las citas no demuestran por sí solas coherencia semántica: la interpretación sigue siendo probabilística y requiere revisión cualitativa. No es una medición clínica del usuario.

### Consentimiento y moderación

- `publicar` solo autoriza publicación cuando es literalmente `true`; ausente, nulo, cadena, número u otro valor se considera privado. El frontend reinicia la casilla después del envío y mantiene el consentimiento independiente de la respuesta.
- Aviso visible enumera nombre, ciudad, original, respuesta, personalidad, fecha, etiquetas y explicación como datos que aparecerían en público. Se informa que puede recibirse la respuesta sin publicar y que no deben incluirse datos sensibles propios o ajenos.
- Sin consentimiento: se genera respuesta y análisis, se muestran al remitente y se permite descargar/imprimir, pero no se guarda un documento ni una entrada global en memoria. El resultado permanece en la página hasta cerrarla o recargar. POST usa `Cache-Control: no-store`; no se registran en logs originales, prompts ni resultados.
- Con consentimiento: en la misma llamada se solicita `revisionPublicacion: { apta, motivo }`. Solo se guarda con revisión válida/aprobada, análisis validado y sin detecciones adicionales de contacto/domicilio. La revisión considera menores, datos íntimos, identificadores, escuelas, información sensible de terceros y contenido inapropiado para un buzón familiar. Sentimientos negativos por sí solos no impiden publicar.
- Bloqueo adicional de patrones de email, teléfono, dirección con número, identificadores/contactos declarados y URLs. Si el modelo rechaza o tiene dudas, falta la revisión o hay detección, se conserva solo la respuesta privada y se informa que no se publicó. No se guarda una cola de rechazos con datos personales.
- Documento autorizado: campos de la postal más `consentimiento: { publicar: true, version: publicacion-v1, registradoEn: timestampServidor }` y `publicacion: { estado: aprobada, version: revision-v1, revisadaEn: timestampServidor }`.
- GET filtra consentimiento y estado en Firestore antes de proyectar metadatos; comprueba versiones y fechas de auditoría válidas y vuelve a verificar autorización y patrones sensibles antes de devolver documentos completos. Se conserva búsqueda global y cursor entre publicaciones autorizadas. GET `/api/carta` aplica la misma política. No hay un endpoint público de recuperación de una carta privada por ID; PDF solo usa los datos enviados por el propio cliente.
- Registros históricos sin consentimiento/versiones comprobables quedan fuera de las consultas públicas, sin borrarlos ni atribuirles autorización retroactiva. No se modifica la colección real ni se ejecuta una migración destructiva.

### Pruebas y evidencias

- 24 pruebas automatizadas aprobadas en `tests/historial.test.mjs` y `tests/privacidad.test.mjs`: paginación sobre más de 20 registros autorizados, privacidad histórica, solicitud directa sin consentimiento o valores inválidos, auditoría pública, rechazo de datos sensibles incluso si el modelo aprueba, moderación rechazada/ausente, dos etiquetas, citas inventadas, recuperación limitada, JSON inválido y fallos de escritura. Firestore y Gemini simulados; sin escrituras externas.
- 16 consultas directas reales al modelo para las ocho personalidades, tristeza, soledad, arrepentimiento, gratitud/generosidad, emociones mixtas, repetición y revisión de contacto. Se revisaron las respuestas; una primera respuesta Grinch insinuaba un uso del regalo no expresado y motivó reforzar el prompt.
- Ocho consultas posteriores con el prompt ajustado: todas con dos etiquetas y citas válidas, respuestas de 39–80 palabras a «Quisiera unos audífonos», voces diferenciadas y sin atribuir actividades al remitente. Se conserva un informe de muestras para revisión; no se garantiza que cada futura generación sea idéntica o cumpla perfectamente todas las instrucciones.
- Casos negativos reales: Tristeza/Nostalgia para ausencia del abuelo, Soledad/Tristeza para falta de compañía y Arrepentimiento/Esperanza al querer reparar un daño. El caso mixto mantuvo Tristeza/Soledad. La revisión de una carta con email y domicilio rechazó publicarla.
- Navegador móvil 390 × 844: aviso y casilla visibles antes del botón, inicialmente desmarcada; envío Grinch privado real recibió Tristeza/Soledad y una respuesta sensible. Descarga del PDF completada con ambas etiquetas. Consulta pública por «Prueba privada» devuelve cero registros; al volver a la postal se conserva su respuesta. Sin desbordamiento horizontal.
- Lectura autenticada de recuento: 33 documentos históricos conservados; historial público local: cero al no existir consentimiento acreditado. Lectura REST de un documento sin credenciales: HTTP 403. Esta comprobación no sustituye una auditoría completa de permisos de Google Cloud.
- ESLint, TypeScript y compilación de producción aprobados. Pruebas repetibles: `node --test tests/historial.test.mjs tests/privacidad.test.mjs`.

### Límites y pendientes antes de operar públicamente

- Moderación automática y detección por patrones pueden dar falsos positivos o negativos; no garantizan descubrir todo dato personal obfuscado ni toda ambigüedad semántica. Se recomienda revisión humana y ampliar los casos de prueba si aumenta el uso público.
- Retirada posterior evaluada: falta un mecanismo de prueba de autoría para un buzón anónimo. No se añade una eliminación pública por ID sin autenticación. Un administrador puede retirar una publicación cambiando su estado a `retirada`; una interfaz de autoservicio con acreditación segura queda pendiente.
- Queda pendiente la revisión completa de IAM/reglas y de la retención del proveedor. La privacidad implementada se refiere al almacenamiento y las consultas de esta aplicación; generar la respuesta sigue enviando el mensaje a Vertex AI.
- Cambios en local; sin despliegue ni alteración de documentos históricos. Cloud Run sigue en la revisión de la sección 27, con el comportamiento anterior hasta publicar esta versión.


---

## 30. Autorización de las 33 cartas existentes como muestras — 19 de diciembre de 2026

### Alcance de la autorización

- Por instrucción expresa del administrador, las 33 cartas existentes identificadas en esta sesión pueden mostrarse como muestras. Esta autorización es distinta del consentimiento del remitente: no se falsifica ni se añade retroactivamente `consentimiento.publicar` a los documentos.
- Nuevo registro local `src/lib/muestras-publicas.ts` con acta de autorización, los 33 IDs y su versión exacta de Firestore (`updateTime`, segundos y nanosegundos). Solo esta lista cerrada queda habilitada; las nuevas cartas siguen privadas por defecto y requieren su propia casilla para solicitar publicación.
- Si una muestra cambia después de esta autorización, deja de coincidir con la versión registrada y no se sigue mostrando automáticamente como muestra. Los estados retirada, privada o rechazada también invalidan la excepción.

### Revisión y versiones adaptadas

- Se revisaron las 33 cartas: 31 originales aptas y dos señaladas por contenido sensible o no apropiado para el buzón familiar. El administrador eligió expresamente mostrar versiones adaptadas de esas dos, conservando los originales.
- Las dos adaptaciones cambian exclusivamente la presentación de carta y respuesta: una se centra en compartir tiempo con la abuela, sin información de salud; la otra en una bebida refrescante y una tarde en familia, sin alcohol. Se omite el análisis anterior en las adaptadas para no atribuirle validez a un texto distinto.
- No se editó, borró ni migró ningún documento de Firestore. Los textos adaptados se guardan en el registro local y se aplican únicamente al resultado autorizado de la API.
- La interfaz identifica todas como «Muestra» / «Postal de muestra» y las dos versiones como «Muestra adaptada» / «Postal de muestra adaptada». La sección del original se denomina «Carta de muestra» al abrirlas. No se presentan como cartas nuevas ni como consentimiento del remitente.

### Consulta e implementación

- GET reúne los metadatos de publicaciones con consentimiento y los de la lista de muestras, elimina duplicados por ID y aplica la búsqueda global, filtro, orden y paginación existentes. Las muestras no habilitan otras cartas privadas o históricas fuera de la lista.
- Se recuperan solo los campos de metadatos para la lista cerrada y solo los cuerpos completos de la página solicitada. Antes de devolver cada muestra se revalida su versión; en las adaptadas se entrega únicamente el texto de muestra y nunca el cuerpo original reservado.
- Se mantiene la comprobación adicional de datos sensibles sobre el contenido final visible. Los controles de consentimiento para envíos nuevos no cambian.
- Nuevo `muestras-publicas.ts`; cambios en GET, tipo `CartaRegistro`, buzón, estilos y pruebas. Respaldos `.bak` previos a las modificaciones.

### Verificación local

- API real: total 33, primera página de 20 y segunda de 13, sin IDs repetidos; 33 marcadas como muestras y exactamente dos como adaptadas.
- Navegador: «Cargar más» recupera las 33; búsqueda y reapertura de ambas adaptaciones muestran sus etiquetas de muestra y los textos revisados. La casilla de nuevas publicaciones sigue desmarcada; vista móvil de 390 × 844 sin desbordamiento horizontal.
- 26 pruebas automatizadas aprobadas, incluidas autorización por ID/versión, exclusión de futuras o modificadas, estado retirado, adaptación sin exponer originales y preservación del flujo de privacidad. ESLint, TypeScript y compilación de producción aprobados.
- Cambios únicamente locales; Cloud Run sigue en la revisión registrada en la sección 27 hasta un próximo despliegue autorizado.

---

## 31. Corrección de saltos de línea literales — 19 de diciembre de 2026

- Se normalizan los marcadores literales `\n`, `\n\n`, sus variantes doblemente escapadas y `/n/n` para mostrar párrafos legibles en las respuestas de Santa, el historial y el PDF descargable, incluido el texto adjunto.
- La explicación de «La magia de tu carta» convierte estos marcadores en espacios. El prompt refuerza la instrucción de usar saltos de línea sin marcadores visibles.
- La normalización compartida conserva URLs y rutas de archivos; no interpreta HTML ni otros escapes. No modifica la carta original ni reescribe documentos en Firestore.
- No se encontraron estos marcadores en las 33 muestras consultadas; se verificó la corrección con casos sintéticos de respuestas nuevas e históricas y dos PDF renderizados e inspeccionados visualmente.
- Verificación: ESLint, TypeScript, compilación de producción y 33 pruebas automatizadas aprobadas. Respaldo `.bak` de SPEC.md creado antes de modificarlo. Publicado en Cloud Run en la revisión registrada en la sección 32.

---

## 32. Publicación en Cloud Run (secciones 28–31) — 19 de diciembre de 2026

- Servicio: `correspondencia-santa`; proyecto: `gdp-event-6eecm5`; región: `us-central1`.
- Revisión lista: `correspondencia-santa-00013-dd6`, sirviendo el 100 % del tráfico.
- URL del servicio: https://correspondencia-santa-470644513841.us-central1.run.app (y URL anterior https://correspondencia-santa-ycztkthrfa-uc.a.run.app/).
- Despliegue ejecutado desde el código fuente con el Dockerfile existente: `gcloud run deploy correspondencia-santa --source . --project gdp-event-6eecm5 --region us-central1 --port 8080 --quiet`.
- Incluye la paginación y búsqueda global (sección 28), personalización, emociones y privacidad por defecto (sección 29), autorización de las 33 muestras existentes (sección 30) y la corrección de saltos de línea literales (sección 31).



## 32. Tolerancia a escritura infantil y contador público

- Se interpreta internamente una copia con equivalencias frecuentes de escritura infantil y abreviaturas. La carta original se conserva para pantalla, PDF, revisión de privacidad y almacenamiento. El sistema incluye la regla textual solicitada sobre faltas infantiles.
- Hasta tres intentos de generación: los dos reintentos piden JSON simple, respuesta breve y dos etiquetas honestas. Las evidencias se comparan con la misma normalización de escritura y tolerancia a tildes, sin permitir citas inventadas. Fallos registran intento y código controlado, sin contenido personal.
- Aperturas: instrucción de variar y limitar nombre/Vaya a una de cada cuatro; es una pauta del modelo, no un contador global entre instancias. Las ocho personalidades y el diseño se conservan.
- Peticiones breves sin emoción explícita: etiquetas tentativas Calma, Ilusión o Curiosidad, con explicación de la escasa información y sin gratitud inventada.
- Historial entrega totalPublicas independiente de los resultados filtrados; el contador conserva ese total durante la búsqueda y la lista muestra su propio total de coincidencias.
- Privacidad desactivada por defecto, moderación y catálogo de 12 con exactamente dos etiquetas siguen vigentes. Respaldo previo .bak. Cambios locales, sin despliegue.

### Verificación de la corrección

- Prueba real de la carta exacta «ola Santa, kiero un tren ke aga ruido y una piñata para mi cumple. me porte mas o menos bien. grasias», Bromista, publicación desactivada: HTTP 201 y registro de éxito con intentos: 1; original intacto, Ilusión/Gratitud, persistida: false.
- Prueba real «Una tarjeta de memoria», Sarcástico: Calma/Curiosidad y explicación explícita de la poca información, sin gratitud inventada; privada.
- API real del historial: total público 85 tanto sin filtros como buscando Marina, con cero coincidencias en esa búsqueda. Son lecturas; estas pruebas privadas no añadieron publicaciones.
- 36 pruebas automatizadas aprobadas: escritura infantil con evidencia normalizada, original conservado, recuperación en el tercer intento, error después de tres fallos, rechazo de citas inventadas y catálogo inválido, privacidad y total independiente de filtros. ESLint y TypeScript aprobados.

- Se repitió la carta exacta contra el modelo: nuevamente respondió en el primer intento, conservó el original y permaneció privada.

- Compilación final de producción aprobada después de los ajustes de tolerancia a tildes. Publicado en Cloud Run en la revisión registrada en la sección 33.

---

## 33. Publicación en Cloud Run (escritura infantil, contador y respuestas) — 19 de diciembre de 2026

- Servicio: `correspondencia-santa`; proyecto: `gdp-event-6eecm5`; región: `us-central1`.
- Revisión lista: `correspondencia-santa-00014-rgt`, sirviendo el 100 % del tráfico. Revisión anterior: `correspondencia-santa-00013-dd6`.
- URL del servicio: https://correspondencia-santa-470644513841.us-central1.run.app (y URL anterior https://correspondencia-santa-ycztkthrfa-uc.a.run.app/).
- Despliegue ejecutado desde el código fuente con el Dockerfile existente: `gcloud run deploy correspondencia-santa --source . --project gdp-event-6eecm5 --region us-central1 --port 8080 --quiet`.
- Incluye la tolerancia a escritura infantil, reintentos y evidencias normalizadas, ajustes de aperturas y etiquetas tentativas, y el contador público independiente `totalPublicas`.
