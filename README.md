# ReUseCity

Aplicación web para publicar y encontrar objetos reutilizables cercanos mediante avisos geolocalizados.

ReUseCity tiene como objetivo facilitar la reutilización de objetos depositados en la vía pública, reduciendo la generación de residuos y fomentando la economía circular en el entorno urbano.

El proyecto se desarrolla en el marco del Trabajo de Fin de Grado (TFG) de la Universitat Oberta de Catalunya (UOC).

## Demo y repositorio

- [Aplicación web](https://reusecity-mvp.netlify.app/)
- [Repositorio del proyecto](https://github.com/cristinamartinr/reusecity-mvp)

## Funcionalidades principales

### Exploración de avisos

- Pantalla de inicio con acceso a los avisos publicados recientemente.
- Visualización de avisos sobre un mapa interactivo.
- Listado de objetos disponibles.
- Ordenación por proximidad cuando se dispone de la ubicación del usuario.
- Consulta del detalle de cada objeto.
- Navegación inferior adaptada a dispositivos móviles.

### Publicación de avisos

- Formulario de publicación simplificado.
- Fotografía y ubicación como campos obligatorios.
- Título y descripción opcionales.
- Extracción automática de coordenadas GPS mediante metadatos EXIF.
- Obtención de la ubicación mediante la geolocalización del navegador.
- Selección manual de la ubicación sobre el mapa.
- Conversión de imágenes HEIC a JPG en el cliente, sujeta a compatibilidad.
- Normalización JPEG y eliminación de metadatos en cliente mediante canvas y en servidor mediante Sharp.
- Moderación preventiva de fotografías con `omni-moderation-latest` antes de almacenarlas.
- Publicación mediante `POST /api/items/publicar`, con bloqueo preventivo si falla la moderación.
- Redondeo de coordenadas para reducir la precisión de la ubicación publicada.

### Gestión del ciclo de vida de los avisos

Los avisos pueden encontrarse en los siguientes estados:

| Estado | Descripción |
| --- | --- |
| AVAILABLE | Objeto disponible para su recogida. |
| REMOVED | Objeto marcado como retirado. |
| EXPIRED | Aviso cuyo periodo de disponibilidad ha finalizado. |

Los avisos tienen un periodo de vigencia de 24 horas desde su publicación.

La caducidad se gestiona automáticamente mediante tareas programadas en Supabase. La retirada se realiza mediante `POST /api/items/retirar`, condicionada al estado AVAILABLE y a la vigencia del aviso.

### Alertas por zona

- Creación de zonas de interés geográficas.
- Persistencia de las zonas de alerta en Supabase.
- Identificación del usuario mediante autenticación anónima.
- Control de acceso a los datos mediante políticas Row Level Security (RLS).
- Suscripción a notificaciones Web Push.
- Procesamiento automático de notificaciones mediante tareas programadas.
- Gestión de suscripciones y reintentos de envío.

La recepción de notificaciones depende de la compatibilidad del navegador y de los permisos concedidos por el usuario.

### Usabilidad y accesibilidad

- Diseño adaptado a dispositivos móviles y de escritorio.
- Navegación inferior con acceso a las funcionalidades principales.
- Simplificación del proceso de publicación.
- Jerarquía visual de contenidos y acciones.
- Unificación de estilos y elementos de navegación.
- Indicadores de foco en los enlaces de navegación.
- Mensajes informativos, de confirmación y de error.
- Alternativas visuales para imágenes no disponibles.
- Marcadores ampliados y controles de zoom externos al mapa.
- Miniaturas optimizadas mediante Next.js Image y espacios reservados durante la carga.
- Acceso desde la pantalla de inicio en iOS.

## Stack tecnológico

| Tecnología | Finalidad |
| --- | --- |
| Next.js | Framework de desarrollo web y App Router. |
| React | Desarrollo de componentes de interfaz. |
| TypeScript | Desarrollo con tipado estático. |
| Tailwind CSS y CSS | Estilos y diseño de la interfaz. |
| Supabase | Servicios de backend y autenticación. |
| PostgreSQL | Persistencia de datos. |
| Supabase Storage | Almacenamiento de fotografías. |
| Supabase Cron (pg_cron) | Ejecución de tareas programadas. |
| Leaflet | Visualización de mapas interactivos. |
| React Leaflet | Integración de Leaflet con React. |
| OpenStreetMap | Información cartográfica. |
| exifr | Lectura de metadatos EXIF. |
| heic2any | Conversión de imágenes HEIC. |
| Sharp | Normalización de imágenes en servidor. |
| OpenAI Moderation API | Clasificación preventiva de fotografías. |
| web-push | Envío de notificaciones Web Push. |
| Service Worker | Recepción de notificaciones en el navegador. |
| Netlify | Despliegue y ejecución de tareas programadas. |

Las dependencias del proyecto se encuentran definidas en `package.json` y `package-lock.json`.

La versión de Next.js utilizada en la versión funcional final es la 16.4.6.

## Arquitectura

ReUseCity utiliza una arquitectura web basada en servicios gestionados.

La aplicación se desarrolla con Next.js y React, y utiliza Supabase para la persistencia de datos, la autenticación anónima y el almacenamiento de fotografías.

La representación cartográfica se realiza mediante Leaflet y OpenStreetMap.

El despliegue de la aplicación se realiza en Netlify, donde también se ejecutan tareas programadas relacionadas con el procesamiento de notificaciones.

Las operaciones privilegiadas se realizan desde el servidor, evitando exponer las credenciales privadas en el cliente.

## Instalación y ejecución en local

### Requisitos previos

- Node.js compatible con la versión de Next.js utilizada.
- npm.
- Git.
- Un proyecto configurado en Supabase.
- Una clave de OpenAI autorizada para moderación.
- Un secreto HMAC independiente.
- Un par de claves VAPID para las notificaciones Web Push.

### Clonar el repositorio

```bash
git clone https://github.com/cristinamartinr/reusecity-mvp.git
cd reusecity-mvp
```

### Instalar las dependencias

```bash
npm ci
```

### Configurar las variables de entorno

El repositorio incluye un archivo `.env.example` que sirve como plantilla de configuración.

En una instalación nueva, crear una copia de este archivo con el nombre `.env.local` en el directorio raíz del proyecto. Si ya existe un archivo `.env.local`, conservarlo y revisar sus valores sin sobrescribirlo.

En Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

En Linux o macOS:

```bash
cp .env.example .env.local
```

Completar las variables con los valores correspondientes a la infraestructura utilizada.

| Variable | Descripción |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | URL del proyecto Supabase. |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY | Clave pública de acceso a Supabase. |
| NEXT_PUBLIC_VAPID_PUBLIC_KEY | Clave pública VAPID para las suscripciones Web Push. |
| SUPABASE_SECRET_KEY | Clave privada para operaciones de backend. |
| VAPID_PRIVATE_KEY | Clave privada VAPID para el envío de notificaciones. |
| VAPID_SUBJECT | Identificación del emisor de notificaciones. |
| CRON_SECRET_KEY | Clave privada de autorización del procesamiento automático. |
| PUSH_TEST_SECRET | Clave privada para las operaciones internas de prueba. |
| OPENAI_API_KEY | Clave privada restringida a moderación. |
| RATE_LIMIT_SECRET | Secreto HMAC de 32 bytes, representado por 64 caracteres hexadecimales. |

Generar el secreto con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` y guardarlo únicamente en el entorno privado.

Las variables con el prefijo `NEXT_PUBLIC_` pueden estar disponibles en el cliente.

Las claves privadas deben utilizarse exclusivamente desde el servidor.

El archivo `.env.local` está excluido del control de versiones mediante `.gitignore`.

No se deben incorporar credenciales reales al archivo `.env.example`.

### Configuración de Supabase

Para ejecutar una instancia independiente de ReUseCity es necesario crear un nuevo proyecto de Supabase y configurar su infraestructura antes de iniciar la aplicación.

El directorio `supabase/` contiene los siguientes recursos:

- [`schema.sql`](supabase/schema.sql): estructura de las seis tablas, restricciones, índices, funciones, triggers, permisos y políticas RLS y de Storage.
- [`caducidad.sql`](supabase/caducidad.sql): configuración de la tarea programada de caducidad automática.
- `pec4_rate_limit.sql`: migración incremental de contadores y limpieza.
- `pec4_seguridad.sql`: retirada de políticas públicas de escritura.
- `pec4_seguridad_rollback.sql`: reversión de esas políticas.
- [Manual de configuración de Supabase](supabase/README.md): instrucciones detalladas de instalación.

El orden de configuración es el siguiente:

1. Crear un nuevo proyecto de Supabase.
2. Crear el bucket público `item-photos`.
3. Habilitar `pg_cron` y ejecutar `supabase/schema.sql` en el SQL Editor del nuevo proyecto.
4. Habilitar la autenticación anónima.
5. Ejecutar `supabase/caducidad.sql`.
6. Completar las variables de entorno con los valores del nuevo proyecto y realizar las comprobaciones indicadas en el manual.

En instalaciones nuevas, no es necesario ejecutar las migraciones PEC4 por separado: el esquema ya incorpora sus cambios. Para actualizar una instalación existente, seguir el manual de Supabase.

La configuración de las variables de entorno no sustituye la creación del modelo de datos, las funciones y las políticas de seguridad necesarias.

El esquema se ha reconstruido a partir de los metadatos del entorno existente, sin incluir datos personales, fotografías ni credenciales. No debe ejecutarse sobre una instancia de ReUseCity ya configurada. La instalación completa en una instancia nueva queda pendiente de validación.

### Ejecutar en modo desarrollo

```bash
npm run dev
```

Abrir en el navegador:

http://localhost:3000

### Generar una compilación de producción

```bash
npm run build
```

### Ejecutar la versión de producción en local

```bash
npm run start
```

En producción local, los endpoints de escritura requieren la cabecera de IP de Netlify; utilizar `npm run dev` para probarlos localmente.

## Despliegue en Netlify

El despliegue de ReUseCity se realiza mediante la integración del repositorio GitHub con Netlify.

Para configurar una instancia independiente es necesario:

1. Vincular el repositorio con un proyecto de Netlify.
2. Configurar las variables de entorno necesarias para la compilación y la ejecución de la aplicación.
3. Verificar la conexión con Supabase.
4. Generar y desplegar la compilación de producción.
5. Comprobar el funcionamiento de la aplicación y de las tareas programadas.

Las credenciales privadas deben configurarse en el entorno de ejecución de Netlify y no en el código fuente.

La versión PEC4 requiere `OPENAI_API_KEY` y `RATE_LIMIT_SECRET` en el entorno de ejecución. El control de peticiones se ha comprobado en Netlify. No activar las restricciones de escritura de una instalación existente hasta verificar los nuevos endpoints.

### Procesamiento automático de notificaciones

La función programada se encuentra en:

`netlify/functions/procesar-alertas.mts`

Su configuración establece una frecuencia de ejecución de cinco minutos:

```typescript
export const config: Config = {
  schedule: "*/5 * * * *",
};
```

La función realiza una petición HTTP POST al endpoint:

`/api/push/cron`

La comunicación se protege mediante una cabecera de autorización Bearer que utiliza la variable `CRON_SECRET_KEY`.

La URL de la aplicación se obtiene mediante la variable `URL` proporcionada por Netlify.

La programación se define directamente en el código de la función.

### Caducidad automática de avisos

La caducidad de los avisos se gestiona de forma independiente mediante tareas programadas en Supabase.

Estas tareas actualizan el estado de los avisos cuyo periodo de vigencia ha finalizado.

## Estructura del proyecto

A continuación se muestra la estructura de los principales directorios y archivos del proyecto:

```text
reusecity-mvp/
├── app/
│   ├── alertas/
│   ├── api/
│   │   ├── items/
│   │   │   ├── publicar/route.ts
│   │   │   └── retirar/route.ts
│   │   ├── push/
│   │   └── test/
│   ├── item/[id]/
│   ├── lista/
│   ├── mapa/
│   ├── normas/
│   ├── nuevo/
│   ├── prueba-push/
│   │   ├── page.tsx
│   │   └── PruebaPushClient.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── BottomNav.tsx
│   ├── LocationPicker.tsx
│   └── MapClient.tsx
├── docs/
│   ├── CHANGELOG.md
│   └── TEST.md
├── lib/
│   ├── moderation.ts
│   └── rateLimit.ts
├── netlify/
│   └── functions/
│       └── procesar-alertas.mts
├── public/
├── supabase/
│   ├── schema.sql
│   ├── caducidad.sql
│   ├── pec4_rate_limit.sql
│   ├── pec4_seguridad.sql
│   ├── pec4_seguridad_rollback.sql
│   └── README.md
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

El directorio `app` contiene las páginas de la aplicación y las rutas API.

El directorio `components` contiene los componentes reutilizables de la interfaz y los mapas.

El directorio `lib` contiene utilidades y servicios utilizados por la aplicación.

El directorio `netlify` contiene la función programada para el procesamiento automático de notificaciones.

El directorio `public` contiene recursos públicos de la aplicación.

El directorio `docs` contiene la documentación complementaria del proyecto.

El directorio `supabase` contiene los scripts SQL y las instrucciones de configuración de la base de datos.

## Pruebas y validación

Las pruebas funcionales realizadas durante el desarrollo se documentan en:

[Documentación de pruebas funcionales](docs/TEST.md)

Entre los escenarios de prueba se incluyen:

- Publicación de avisos.
- Validación de campos obligatorios y opcionales.
- Procesamiento de imágenes JPG y HEIC.
- Extracción de coordenadas GPS mediante EXIF.
- Geolocalización del navegador.
- Selección manual de la ubicación.
- Visualización de avisos en mapa y listado.
- Consulta del detalle de un objeto.
- Gestión de estados y caducidad automática.
- Persistencia de zonas de alerta.
- Suscripción y envío de notificaciones Web Push.
- Navegación entre las distintas pantallas.
- Comprobaciones visuales en dispositivos móviles y de escritorio.
- Compilación de producción.

Las primeras pruebas exploratorias con usuarios se realizaron durante el MVP inicial. Una nueva evaluación formal de la versión final y el piloto de barrio quedan pendientes.

### Comprobación de disponibilidad de la API

La aplicación dispone de un endpoint de comprobación:

`GET /api/test`

Este endpoint devuelve una respuesta JSON que permite verificar la disponibilidad de la API.

No realiza operaciones sobre la base de datos.

### Herramientas internas de prueba

La aplicación dispone de una pantalla interna para realizar pruebas de suscripción y envío de notificaciones Web Push:

`/prueba-push`

Esta pantalla se encuentra disponible únicamente en modo desarrollo.

En una compilación de producción, el acceso a esta pantalla muestra una página 404.

Las rutas API internas de prueba incorporan comprobaciones del entorno de ejecución y de la clave `PUSH_TEST_SECRET`.

### Compilación de la PEC3

La compilación de producción realizada el 30 de noviembre de 2026 ha finalizado correctamente, incluyendo la validación de TypeScript y la generación de páginas estáticas.

Durante la compilación aparecen los mensajes `Couldn't load fs` y `Couldn't load zlib`, que no impiden completar el proceso.

El origen de estos mensajes queda pendiente de revisión.

También se ha comprobado en producción local la disponibilidad del endpoint `/api/test` y el bloqueo de acceso a la pantalla `/prueba-push`.

### Pruebas PEC4

Se han realizado pruebas de publicación, moderación, retirada, restricciones RLS y control de peticiones, tanto en local como en Netlify según el escenario. Se han completado comprobaciones funcionales en iOS real y evaluaciones Lighthouse. El mapa obtuvo 96/100 inicialmente y 100/100 tras las mejoras de accesibilidad; Explorar pasó de 40/100 a 68/100 en rendimiento. La compilación de producción del 28/12/2026 finalizó correctamente. Véase [TEST.md](docs/TEST.md).

## Datos de prueba

Durante el desarrollo se han utilizado avisos de prueba distribuidos en diferentes ubicaciones geográficas para comprobar el funcionamiento del mapa, el listado y las alertas por proximidad.

Debido a la caducidad automática de los avisos, el contenido disponible puede variar según el momento en el que se acceda a la aplicación.

## Privacidad y seguridad

El diseño de ReUseCity incorpora las siguientes medidas:

- Autenticación anónima para evitar la necesidad de un registro convencional.
- Control de acceso a los datos mediante políticas RLS.
- Redondeo de las coordenadas geográficas.
- Procesamiento de fotografías para evitar el almacenamiento de los metadatos originales.
- Solicitud de permisos para acceder a la ubicación y recibir notificaciones.
- Exclusión de credenciales privadas del repositorio.
- Separación de variables públicas y privadas.
- Protección del endpoint de procesamiento automático mediante una clave privada.
- Restricción de las herramientas internas de prueba al entorno de desarrollo.
- Información sobre normas de uso y privacidad accesible desde la aplicación.

En PEC4 se incorporan moderación de fotografías (no de título o descripción), validación y escritura en servidor y limitación por identificador HMAC-SHA256 de la IP. Se permiten cinco intentos de publicación y diez de retirada por ventana fija de diez minutos, incluidos los inválidos. El exceso devuelve HTTP 429 con Retry-After; los fallos del control devuelven HTTP 503. Los contadores se limpian cada hora cuando su ventana tiene más de 24 horas. Los identificadores son seudonimizados, no anónimos. La fotografía normalizada se envía al proveedor de moderación, sin adjuntar coordenadas ni campos de texto.

Durante la PEC3 se ha revisado la exclusión de archivos de entorno del control de versiones y se han realizado comprobaciones sobre el histórico de Git.

Estas comprobaciones forman parte de las medidas preventivas de seguridad del proyecto y no constituyen una auditoría integral de seguridad.

## Decisiones de diseño

- Priorizar un flujo de publicación rápido y sencillo.
- Utilizar la fotografía y la ubicación como información esencial del aviso.
- Mantener el título y la descripción como campos opcionales.
- Evitar procesos de registro que puedan dificultar la participación.
- Limitar temporalmente la disponibilidad de los avisos.
- Facilitar la exploración de objetos cercanos.
- Priorizar el diseño para dispositivos móviles.
- Centralizar los estilos comunes de navegación.

## Evolución del proyecto

El desarrollo de ReUseCity se ha organizado en diferentes fases:

| Fase | Principales resultados |
| --- | --- |
| MVP inicial | Publicación de avisos, mapa, listado y consulta por proximidad. |
| PEC2 | Persistencia de alertas, autenticación anónima, caducidad automática y notificaciones Web Push. |
| PEC3 | Rediseño de la experiencia de usuario, navegación inferior, nueva pantalla Explorar, simplificación de la publicación y selección manual de ubicación. |
| PEC4 | Moderación preventiva de imágenes, endpoints de escritura, rate limiting, restricciones RLS, accesibilidad del mapa, optimización de miniaturas y validación móvil. |

El histórico de cambios se recoge en:

[Histórico de cambios](docs/CHANGELOG.md)

## Estado del proyecto

Versión académica final PEC4. Cierre funcional y despliegue en producción: 28/12/2026, rama `main`, commit de referencia funcional `cecf508`. Las restricciones de escritura directa se han incorporado al entorno existente.

La aplicación dispone de un prototipo funcional que permite publicar, consultar y localizar objetos reutilizables, así como configurar alertas geográficas y recibir notificaciones.

El desarrollo funcional del TFG se considera cerrado dentro del alcance académico.

## Limitaciones actuales

- Compatibilidad variable con determinados formatos de imagen HEIC.
- Dependencia de los permisos de geolocalización del navegador.
- Dependencia de la compatibilidad del navegador con Web Push.
- Moderación automática limitada a fotografías, susceptible de errores de clasificación y dependiente de un servicio externo.
- Rate limiting por IP: redes compartidas pueden compartir cuota y las ventanas fijas permiten ráfagas en sus límites. No impide todos los abusos ni autentica al autor de una retirada.
- Ausencia de un sistema de edición de avisos.
- Nueva evaluación formal con usuarios sobre la versión final pendiente.
- Evaluación del impacto ambiental y social pendiente.
- Validación de la instalación completa en una nueva instancia de Supabase pendiente.
- Revisión adicional de permisos de tablas y restricciones de tamaño y MIME de Storage pendiente (véase [manual de Supabase](supabase/README.md)).

## Futuras mejoras

- Realización de pruebas de usabilidad con usuarios.
- Evaluación de la experiencia de usuario.
- Desarrollo de un piloto de barrio.
- Definición y evaluación de indicadores de impacto.
- Evaluación y mejora de la moderación, incluida la posible revisión de contenidos textuales.
- Integración de fuentes de datos abiertos.
- Mejora continua de la accesibilidad y el rendimiento.

## Objetivo académico

ReUseCity es un proyecto desarrollado como Trabajo de Fin de Grado de la Universitat Oberta de Catalunya (UOC).

El proyecto combina diferentes ámbitos:

- Desarrollo de aplicaciones web.
- Diseño de interacción y experiencia de usuario.
- Sistemas de información geográfica.
- Datos geolocalizados.
- Economía circular.
- Sostenibilidad urbana.
- Impacto ambiental y social.

## Licencia

Proyecto académico desarrollado en el marco del TFG de la UOC.
