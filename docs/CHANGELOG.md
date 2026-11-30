# Changelog — ReUseCity

Este documento recoge la evolución de ReUseCity desde el desarrollo
del MVP inicial durante el Proyecto 3 hasta las sucesivas fases
del Trabajo de Fin de Grado (TFG).

---

## v0.3 — TFG PEC3: mejoras de experiencia de usuario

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

### Documentación

- Actualización del README.md.
- Actualización de la documentación de pruebas funcionales.
- Actualización del histórico de cambios.

### Limitaciones y trabajos pendientes

- Compatibilidad variable con determinadas imágenes HEIC.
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