# Changelog — ReUseCity

Este documento recoge la evolución de ReUseCity desde el desarrollo
del MVP inicial durante el Proyecto 3 hasta las sucesivas fases
del Trabajo de Fin de Grado (TFG).

---

## v0.4 — TFG PEC4: entrega final

Cierre funcional: 28/12/2026. Rama `main`, commit de referencia funcional `cecf508`, despliegue en Netlify.

### Moderación y seguridad

- Publicación y retirada gestionadas mediante endpoints de servidor.
- Normalización JPEG mediante Sharp y moderación preventiva con `omni-moderation-latest` antes del almacenamiento.
- Bloqueo preventivo ante rechazo o fallo del servicio de moderación.
- Restricción de las escrituras directas públicas mediante RLS.
- Control de peticiones mediante identificadores HMAC-SHA256: cinco intentos de publicación y diez de retirada por ventana de diez minutos.
- Actualización de las normas de uso y privacidad y de los scripts de instalación y migración.

### Accesibilidad y rendimiento

- Ampliación de marcadores y controles interactivos, mejora del foco y textos alternativos.
- Traslado de los controles de zoom fuera del mapa (INC-PEC4-01).
- Lighthouse: accesibilidad del mapa de 96 a 100 puntos en la evaluación automática móvil.
- Optimización de miniaturas con Next.js Image y reserva de espacios durante la carga.
- Lighthouse: rendimiento de Explorar de 40 a 68 puntos; transferencia de 16,38 MiB a 607 KiB y CLS de 0,617 a 0.
- Se conserva la primera alternativa de optimización; la segunda obtuvo 67 puntos.

### Validación y despliegue

- Pruebas de moderación, restricciones de escritura, retirada y control de peticiones.
- Validación funcional en Safari sobre iOS real y acceso desde la pantalla de inicio.
- Compilación de producción correcta con Next.js 16.4.6.
- Integración mediante dos pull requests: seguridad y moderación (22/12/2026), accesibilidad y rendimiento (28/12/2026).
- Comprobaciones básicas posteriores al despliegue final.

### Limitaciones pendientes

- Nueva evaluación formal con usuarios, piloto de barrio y medición de impacto.
- Ampliación de compatibilidad HEIC, navegadores y dispositivos; validación específica de Web Push en iOS.
- Auditoría integral de seguridad y accesibilidad, revisión de rendimiento y validación de instalación independiente.

Véase [TEST.md](TEST.md) para el registro de pruebas.

---

## v0.3 — TFG PEC3: mejoras de experiencia de usuario

Fecha de despliegue en producción: 30/11/2026.

### UX-01. Navegación

- Incorporación de una barra de navegación inferior.
- Acceso directo a las funcionalidades principales:
  - Explorar.
  - Publicar.
  - Alertas.
- Adaptación de la navegación a dispositivos móviles y de escritorio.
- Unificación de los enlaces de navegación entre pantallas.
- Centralización de los estilos comunes en globals.css.

### UX-02. Pantalla Explorar

- Rediseño de la pantalla de inicio.
- Mejora de la jerarquía visual de los contenidos.
- Incorporación de accesos directos al mapa y al listado.
- Visualización de los avisos publicados recientemente.
- Rediseño de las tarjetas de objetos.
- Adaptación de la distribución de contenidos al tamaño de pantalla.
- Mejora del comportamiento del mapa al cambiar su tamaño.
- Incorporación del título alternativo "Objeto reutilizable"
  para los avisos publicados sin título.

### UX-03. Publicación de avisos

- Rediseño del formulario de publicación.
- Simplificación del proceso de creación de avisos.
- Fotografía y ubicación como campos obligatorios.
- Título y descripción como campos opcionales.
- Mejora de la selección y previsualización de fotografías.
- Extracción de coordenadas GPS mediante metadatos EXIF.
- Obtención de la ubicación mediante geolocalización del navegador.
- Incorporación de la selección manual de ubicación sobre el mapa.
- Procesamiento de fotografías antes de su almacenamiento.
- Eliminación de los metadatos originales de las imágenes procesadas.
- Mejora de los mensajes informativos, de confirmación y de error.
- Información visible sobre la caducidad de los avisos.

### Accesibilidad y coherencia visual

- Unificación del color de los enlaces de navegación.
- Centralización de estilos reutilizables.
- Incorporación de indicadores de foco para navegación mediante teclado.
- Subrayado de los enlaces de retorno al pasar el ratón.
- Mejora de la legibilidad y la jerarquía visual.
- Revisión de la interfaz en dispositivos móviles y de escritorio.

### Mejoras técnicas

- Incorporación del componente BottomNav.
- Incorporación del componente LocationPicker.
- Mejoras en el componente MapClient.
- Actualización de Next.js a la versión 16.4.6.
- Actualización de dependencias.
- Revisión de vulnerabilidades mediante npm audit.
- Eliminación de estilos redundantes.

### Seguridad y configuración

- Revisión de los archivos excluidos del control de versiones.
- Actualización del fichero .gitignore.
- Exclusión de los archivos de variables de entorno que contienen
  información sensible.
- Incorporación del fichero .env.example como referencia para
  la configuración de nuevos entornos.
- Revisión preventiva de los archivos preparados para su publicación
  en GitHub.
- Restricción de la pantalla /prueba-push al entorno de desarrollo.
- Revisión de los mecanismos de protección de las rutas API
  destinadas a pruebas.
- Revisión de la configuración de la función programada de Netlify
  para el procesamiento de notificaciones.

### Pruebas y validación

- Pruebas funcionales del nuevo formulario de publicación.
- Validación de campos obligatorios y opcionales.
- Pruebas de extracción de coordenadas EXIF.
- Pruebas de geolocalización del navegador.
- Pruebas de selección manual de ubicación.
- Pruebas de procesamiento de imágenes JPG y HEIC.
- Comprobaciones visuales en móvil y escritorio.
- Comprobación de la navegación entre pantallas.
- Compilación de producción completada correctamente.
- Validación de TypeScript completada correctamente.
- Comprobación de la disponibilidad de la ruta /api/test.
- Comprobación de la restricción de acceso a /prueba-push
  en el entorno de producción.
- Realización de pruebas de regresión tras el despliegue.
- Validación del funcionamiento de las notificaciones Web Push
  en producción.

### Despliegue en producción

El 30/11/2026 se realizó el despliegue de la versión correspondiente
a la PEC3 mediante la integración continua entre GitHub y Netlify.

| Concepto | Valor |
| --- | --- |
| Rama | main |
| Commit | 16401e6 |
| Fecha | 30/11/2026 |
| Hora | 15:38 |
| Tiempo de despliegue | 37 segundos |
| Estado | Published |

Tras el despliegue se realizaron pruebas de regresión para comprobar
el funcionamiento de las funcionalidades principales y detectar
posibles incidencias derivadas de los cambios introducidos.

### Corrección de incidencias

#### INC-PEC3-01. Notificaciones de avisos sin título

- Fecha de detección: 30/11/2026.
- Severidad: baja.
- Estado: resuelta y validada en producción.

Durante las pruebas de regresión se detectó que las notificaciones
asociadas a objetos publicados sin título mostraban el valor null
en el cuerpo del mensaje.

Esta incidencia estaba relacionada con la modificación de los
requisitos del formulario de publicación, que permite crear
avisos sin introducir un título ni una descripción.

Se modificó el fichero `lib/sendPushNotification.ts` para:

- Admitir títulos nulos o indefinidos.
- Normalizar los títulos mediante la eliminación de espacios
  al principio y al final del texto.
- Contemplar títulos vacíos.
- Mostrar un mensaje alternativo cuando el objeto no tiene título.
- Mantener el comportamiento anterior para los objetos con título.

El comportamiento resultante es el siguiente:

| Escenario | Mensaje |
| --- | --- |
| Objeto con título | Se ha publicado un objeto: [título] |
| Objeto sin título | Se ha publicado un nuevo objeto en tu zona de interés. |

La corrección se compiló y desplegó correctamente en producción.

| Concepto | Valor |
| --- | --- |
| Rama | main |
| Commit correctivo | d49f7d3 |
| Fecha | 30/11/2026 |
| Hora | 15:55 |
| Estado | Published |

Posteriormente se realizaron dos nuevas publicaciones:

- Un objeto con el título "Cuna".
- Un objeto sin título ni descripción.

En ambos casos se recibieron correctamente las notificaciones
con los mensajes esperados.

Durante estas comprobaciones se observó una diferencia aproximada
de 15 minutos entre la recepción de ambas notificaciones.

El origen de esta diferencia no se ha determinado. Se mantiene
como aspecto susceptible de revisión en las siguientes fases
del proyecto.

### Documentación

- Actualización del README.md.
- Incorporación de instrucciones de instalación y configuración.
- Documentación de las variables de entorno necesarias.
- Actualización de la descripción de la arquitectura.
- Actualización de la documentación de pruebas funcionales.
- Incorporación de las pruebas de regresión en producción.
- Documentación de la incidencia INC-PEC3-01 y su resolución.
- Actualización del histórico de cambios.

Los resultados detallados de las pruebas realizadas se recogen
en el documento [TEST.md](TEST.md).

### Limitaciones y trabajos pendientes

- Compatibilidad variable con determinadas imágenes HEIC.
- Revisión de los tiempos de procesamiento y recepción
  de notificaciones Web Push.
- Identificación del origen de los mensajes de compilación
  "Couldn't load fs" y "Couldn't load zlib", que no impiden
  completar la compilación de producción.
- Validación específica de la navegación mediante teclado.
- Validación formal de la experiencia de usuario.
- Realización del piloto de barrio.
- Evaluación de indicadores de impacto ambiental y social.
- Incorporación de mecanismos de moderación preventiva de contenidos.

---

## v0.2 — TFG PEC2: evolución funcional y técnica

### Gestión del ciclo de vida de los avisos

- Incorporación del estado EXPIRED.
- Establecimiento de un periodo de vigencia de 24 horas.
- Implementación de la caducidad automática de avisos.
- Configuración de tareas programadas mediante pg_cron en Supabase.
- Adaptación de la visualización de avisos a su estado y vigencia.

### Autenticación y seguridad

- Incorporación de autenticación anónima mediante Supabase Auth.
- Identificación del usuario sin necesidad de registro convencional.
- Configuración de políticas Row Level Security (RLS).
- Control de acceso a los datos asociados a cada usuario.

### Alertas por zona

- Migración de la persistencia de zonas desde localStorage a Supabase.
- Asociación de las zonas de alerta al usuario autenticado de forma anónima.
- Recuperación de las zonas de interés almacenadas en base de datos.
- Mantenimiento del cálculo de proximidad geográfica.

### Notificaciones Web Push

- Implementación de suscripciones a notificaciones Web Push.
- Configuración de claves VAPID.
- Incorporación de un Service Worker.
- Solicitud de permisos de notificación al usuario.
- Implementación de rutas API para la gestión de notificaciones.
- Procesamiento automático de notificaciones pendientes.
- Configuración de tareas programadas en Netlify.
- Gestión de reintentos de envío.

### Mejoras técnicas

- Ampliación del modelo de datos en Supabase.
- Incorporación de servicios de backend para las notificaciones.
- Actualización de dependencias.
- Corrección de vulnerabilidades detectadas.
- Evolución de la arquitectura inicial del MVP.

### Pruebas y validación

- Comprobación de la caducidad automática de avisos.
- Validación de la autenticación anónima.
- Comprobación de la persistencia de zonas de alerta.
- Pruebas de funcionamiento de las rutas API.
- Pruebas de suscripción a notificaciones Web Push.
- Pruebas de envío y recepción de notificaciones.
- Comprobación del procesamiento automático de notificaciones.

### Decisiones de diseño

- Mantener un acceso a la aplicación sin registro convencional.
- Sustituir la persistencia local por almacenamiento en backend.
- Automatizar la gestión del ciclo de vida de los avisos.
- Facilitar la recepción de alertas sin necesidad de consultar
  continuamente la aplicación.
- Mantener una arquitectura basada en servicios gestionados.

---

## v0.1-testing — Base para pruebas funcionales

### Funcionalidad

- Implementación de alertas por zona con geolocalización.
- Cálculo de distancia entre usuario y avisos (Haversine).
- Filtrado de avisos dentro de un radio de 300 metros.
- Exclusión de avisos caducados en frontend.
- Persistencia de zonas en localStorage.

### Datos y testing

- Generación de dataset de prueba con:
  - Clusters cercanos (< 50 m).
  - Avisos dentro de 300 m.
  - Avisos distribuidos en distintas zonas (Sevilla y Aljarafe).
- Validación de comportamiento realista en mapa y lista.

### UX/UI

- Mejora de la pantalla `/lista`:
  - Orden por proximidad.
  - Visualización de distancia.
  - Mejora de espaciado y legibilidad.

- Mejora de la pantalla `/alertas`:
  - Cards alineadas con `/lista`.
  - Indicador de número de avisos cercanos.
  - Mejora de copy ("Mostrando avisos dentro de X m").

- Mejora de la pantalla `/nuevo`:
  - Botón visible para selección de foto.
  - Eliminación de fricción en subida de imágenes.

- Añadido fallback de imagen para avisos sin foto.

### Accesibilidad y contraste

- Corrección de problemas de visibilidad en modo oscuro (Chrome).
- Ajuste de contraste en botones e inputs.

### Decisiones de diseño

- Eliminación de login para reducir fricción en el MVP.
- Enfoque mobile-first.
- Uso de la distancia como eje principal de interacción.
- Persistencia local para alertas en lugar de backend.

---

## v0.0-initial — MVP base

### Funcionalidad inicial

- Creación de avisos con título, descripción, foto y ubicación.
- Subida de imágenes a Supabase Storage.
- Listado de avisos desde base de datos.
- Mapa con visualización básica de avisos.
- Estados de aviso (AVAILABLE, REMOVED).

### Arquitectura

- Frontend en Next.js (App Router + TypeScript).
- Backend en Supabase (Postgres + Storage).
- Deploy en Netlify.

### Objetivo

- Validar el flujo completo: crear → almacenar → visualizar.
