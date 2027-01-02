# Testing — ReUseCity

Este documento recoge los escenarios de prueba y los resultados obtenidos durante las distintas fases de desarrollo de ReUseCity, desde el MVP inicial hasta la PEC4 del Trabajo de Fin de Grado (TFG).

---

## 1. Objetivo de las pruebas

Las pruebas realizadas tienen como finalidad comprobar el correcto funcionamiento de las funcionalidades desarrolladas y detectar posibles incidencias técnicas y de usabilidad.

Los principales objetivos son:

- Validar el proceso de publicación de avisos.
- Comprobar los mecanismos de obtención de la ubicación.
- Verificar el procesamiento y almacenamiento de fotografías.
- Comprobar la visualización de objetos en mapa y listado.
- Validar la gestión del ciclo de vida de los avisos.
- Comprobar la persistencia de las zonas de alerta.
- Validar el funcionamiento de las notificaciones Web Push.
- Comprobar la navegación y la coherencia visual de la interfaz.
- Identificar limitaciones y oportunidades de mejora.

Las pruebas se organizan según la fase de desarrollo en la que se han realizado.

### Clasificación de resultados

| Resultado | Descripción |
| --- | --- |
| Correcto | El comportamiento observado coincide con el esperado. |
| Parcial | La funcionalidad presenta alguna limitación o incompatibilidad. |
| Incorrecto | El comportamiento observado no coincide con el esperado. |
| Pendiente | La prueba todavía no se ha realizado o validado. |

---

## 2. Pruebas del MVP inicial — Proyecto 3

Las siguientes pruebas corresponden a la versión inicial del MVP.

Se conservan como histórico del desarrollo, aunque algunos de los requisitos funcionales han evolucionado durante el TFG.

### 2.1. Creación de avisos

| Escenario | Resultado |
| --- | --- |
| Crear aviso con foto y ubicación | Correcto |
| Crear aviso solo con foto | Correcto |
| Crear aviso sin foto | Correcto |
| Crear aviso sin coordenadas | Correcto |

- Los avisos con fotografía y ubicación se publicaban correctamente y aparecían en lista, mapa y alertas.
- Los avisos sin fotografía mostraban una imagen alternativa.
- Los avisos sin coordenadas no aparecían en mapa ni alertas.

En esta fase, la fotografía y la ubicación eran campos opcionales.

Este comportamiento se ha modificado posteriormente en la PEC3.

### 2.2. Procesamiento de imágenes

| Escenario | Resultado |
| --- | --- |
| Subida de imagen JPG | Correcto |
| Subida de imagen HEIC | Correcto |
| Extracción de coordenadas EXIF | Correcto |
| Imagen sin metadatos | Correcto |

Las imágenes HEIC utilizadas durante estas pruebas se convertían a JPG antes de almacenarse.

Cuando la imagen contenía coordenadas GPS, la aplicación podía obtener automáticamente la ubicación.

La ausencia de metadatos no impedía continuar con el proceso.

### 2.3. Visualización

| Escenario | Resultado |
| --- | --- |
| Lista ordenada por cercanía | Correcto |
| Cálculo de distancias | Correcto |
| Visualización de avisos con coordenadas en mapa | Correcto |
| Exclusión de avisos sin coordenadas del mapa | Correcto |

### 2.4. Estados de avisos

| Escenario | Resultado |
| --- | --- |
| Aviso caducado no aparece | Correcto |
| Aviso con estado REMOVED no aparece | Correcto |
| Botón "Ya no está" actualiza el estado | Correcto |

### 2.5. Alertas por zona

| Escenario | Resultado |
| --- | --- |
| Creación de zona de interés | Correcto |
| Cálculo de avisos dentro de 300 metros | Correcto |
| Ordenación de avisos cercanos por distancia | Correcto |

En esta fase, las zonas de alerta se almacenaban localmente mediante localStorage.

---

## 3. Datos de prueba

Durante el desarrollo del MVP se han utilizado diferentes conjuntos de datos para comprobar el comportamiento de la aplicación.

### 3.1. Datos geolocalizados

Se han utilizado avisos distribuidos en diferentes zonas:

- San Juan de Aznalfarache.
- Tomares.
- Mairena del Aljarafe.
- Gelves.
- Triana.
- Los Remedios.

Estos datos han permitido comprobar:

- Agrupación de avisos cercanos.
- Separación entre distintas zonas geográficas.
- Cálculo de distancias.
- Ordenación por proximidad.
- Funcionamiento de las alertas por zona.

### 3.2. Casos límite

Durante el desarrollo inicial se crearon avisos específicos:

- `test - sin foto`
- `test - sin coordenadas`
- `test - expirado`
- `test - removed` Estos casos permitieron comprobar el comportamiento de la aplicación ante diferentes situaciones.

Algunos de estos avisos corresponden a requisitos anteriores a la PEC3 y no pueden reproducirse mediante el formulario actual, debido a la incorporación de campos obligatorios.

### 3.3. Disponibilidad de los datos

La incorporación de la caducidad automática implica que los avisos disponibles pueden variar según el momento en el que se acceda a la aplicación.

Por este motivo, determinadas pruebas pueden requerir la creación de nuevos avisos de prueba.

---

## 4. Pruebas funcionales — TFG PEC2

Durante la PEC2 se han realizado pruebas relacionadas con la evolución funcional y técnica de ReUseCity.

### 4.1. Caducidad automática

Se ha comprobado el funcionamiento del periodo de vigencia de los avisos y la actualización automática de su estado.

| Comprobación | Resultado |
| --- | --- |
| Asignación de una fecha de caducidad al publicar | Correcto |
| Actualización automática del estado a EXPIRED | Correcto |
| Exclusión de avisos caducados de la visualización | Correcto |

La caducidad se gestiona mediante tareas programadas en Supabase.

### 4.2. Autenticación y persistencia de alertas

| Comprobación | Resultado |
| --- | --- |
| Identificación mediante autenticación anónima | Correcto |
| Creación de una zona de alerta | Correcto |
| Almacenamiento de zonas en Supabase | Correcto |
| Recuperación de zonas almacenadas | Correcto |

La persistencia de las zonas de alerta sustituye al mecanismo de almacenamiento local utilizado durante el MVP inicial.

### 4.3. Notificaciones Web Push

| Comprobación | Resultado |
| --- | --- |
| Solicitud de permisos de notificación | Correcto |
| Creación de una suscripción Web Push | Correcto |
| Funcionamiento de las rutas API de prueba | Correcto |
| Envío y recepción de notificaciones de prueba | Correcto |
| Procesamiento automático de notificaciones pendientes | Correcto |

La recepción de notificaciones depende de la compatibilidad del navegador y de los permisos concedidos por el usuario.

---

## 5. Pruebas funcionales — TFG PEC3

Durante la PEC3 se han realizado pruebas centradas principalmente en las mejoras de experiencia de usuario, navegación y publicación de avisos.

### 5.1. Navegación y pantalla Explorar

| Comprobación | Resultado |
| --- | --- |
| Acceso a Explorar desde la navegación inferior | Correcto |
| Acceso a Publicar desde la navegación inferior | Correcto |
| Acceso a Alertas desde la navegación inferior | Correcto |
| Acceso al mapa desde Explorar | Correcto |
| Acceso al listado desde Explorar | Correcto |
| Visualización de avisos recientes | Correcto |
| Consulta del detalle de un objeto | Correcto |

### 5.2. Publicación de avisos

| Comprobación | Resultado |
| --- | --- |
| Publicación con fotografía y ubicación | Correcto |
| Validación de fotografía obligatoria | Correcto |
| Validación de ubicación obligatoria | Correcto |
| Publicación sin título | Correcto |
| Publicación sin descripción | Correcto |
| Previsualización de la fotografía | Correcto |

A diferencia del MVP inicial, la fotografía y la ubicación son requisitos obligatorios para publicar un aviso.

El título y la descripción se mantienen como campos opcionales para reducir la fricción durante la publicación.

### 5.3. Obtención de la ubicación

| Comprobación | Resultado |
| --- | --- |
| Extracción de coordenadas GPS mediante EXIF | Correcto |
| Obtención de ubicación mediante el navegador | Correcto |
| Selección manual de ubicación sobre el mapa | Correcto |

La aplicación ofrece diferentes mecanismos para establecer la ubicación del objeto.

La disponibilidad de coordenadas EXIF depende de los metadatos presentes en la fotografía seleccionada.

La geolocalización del navegador depende de los permisos concedidos por el usuario.

### 5.4. Procesamiento de imágenes

| Comprobación | Resultado |
| --- | --- |
| Selección y procesamiento de imágenes JPG | Correcto |
| Conversión de imágenes HEIC a JPG | Parcial |
| Procesamiento de imágenes sin coordenadas EXIF | Correcto |
| Ausencia de coordenadas GPS originales en la imagen descargada | Correcto en la prueba realizada |

Durante las pruebas se han identificado limitaciones de compatibilidad con determinadas imágenes HEIC.

Por este motivo, el resultado de esta funcionalidad se considera parcial y se mantiene como aspecto susceptible de mejora.

La ausencia de coordenadas EXIF no impide publicar un aviso, siempre que el usuario establezca la ubicación mediante alguno de los mecanismos alternativos disponibles.

### 5.5. Comportamiento del mapa

| Comprobación | Resultado |
| --- | --- |
| Visualización de avisos geolocalizados | Correcto |
| Comportamiento del mapa al cambiar su tamaño | Correcto |
| Selección de ubicación mediante mapa interactivo | Correcto |

Durante el desarrollo se detectó un comportamiento no deseado del mapa al modificar su tamaño.

Se aplicaron cambios en el componente MapClient y se realizaron nuevas comprobaciones visuales.

### 5.6. Coherencia visual y navegación

Se ha revisado la presentación de los enlaces de navegación en las diferentes pantallas de la aplicación.

| Pantalla | Elemento comprobado | Resultado |
| --- | --- | --- |
| Mapa | Volver | Correcto |
| Lista | Volver | Correcto |
| Alertas | Volver | Correcto |
| Normas y privacidad | Volver | Correcto |
| Publicar | Volver a explorar | Correcto |
| Detalle del objeto | Lista y Mapa | Correcto |

Se ha centralizado el estilo de estos enlaces mediante una clase CSS común.

La comprobación visual realizada el 30/11/2026 confirma la coherencia de los enlaces en las pantallas revisadas.

También se ha incorporado un indicador visual de foco para facilitar la navegación mediante teclado. La comprobación específica mediante teclado queda pendiente.

### 5.7. Compilación de producción

Comando utilizado:

    npm run build

Fecha de la comprobación: 30/11/2026.

Versión de Next.js: 16.4.6.

| Comprobación | Resultado |
| --- | --- |
| Compilación de producción | Correcto |
| Validación de TypeScript | Correcto |
| Generación de páginas estáticas | Correcto |
| Optimización de páginas | Correcto |

Durante la compilación se mostraron los siguientes mensajes:

    Couldn't load fs

    Couldn't load zlib

Estos mensajes no impidieron finalizar correctamente la compilación.

Su origen exacto queda pendiente de revisión.

### 5.8. Correspondencia con las pruebas de la memoria

Los identificadores P01–P18 mantienen la numeración de las tablas de pruebas de la memoria de la PEC3. Los resultados siguientes corresponden a las comprobaciones documentadas en dicha memoria, no a una nueva ejecución de todos los casos.

| ID | Funcionalidad | Resultado documentado |
| --- | --- | --- |
| P01 | Caducidad automática | Correcto: transición de AVAILABLE a EXPIRED tras 24 horas. |
| P02 | Zonas de interés | Correcto: almacenamiento en Supabase. |
| P03 | Suscripción Web Push | Correcto: registro de la suscripción. |
| P04 | Notificación por proximidad | Correcto: recepción en Google Chrome. |
| P05 | Procesamiento automático | Correcto: envío desde producción. |
| P06 | Seguimiento de entregas | Correcto: identificación de registros de entrega en Supabase. |
| P07 | Revisión de incidencias | Se identificaron dos suscripciones activas, de desarrollo y producción; se eliminó la de desarrollo. |
| P08 | Navegación inferior | Correcto: acceso a Explorar, Publicar y Alertas. |
| P09 | Pantalla Explorar | Correcto: mapa y avisos recientes. |
| P10 | Formulario simplificado | Correcto: título y descripción opcionales. |
| P11 | Lectura de coordenadas EXIF | Correcto: recuperación de coordenadas de una fotografía HEIC. |
| P12 | Geolocalización | Correcto: obtención de ubicación. |
| P13 | Selección manual | Correcto: visualización de la ubicación confirmada. |
| P14 | Persistencia de ubicación | Correcto: almacenamiento en Supabase de la ubicación seleccionada. |
| P15 | Publicación de objetos | Correcto: publicación con fotografía y ubicación. |
| P16 | Visualización del aviso | Correcto: listado, mapa y detalle. |
| P17 | Metadatos de fotografía | Correcto en la prueba realizada: no se encontraron coordenadas GPS originales. |
| P18 | Compatibilidad HEIC | Parcial: algunas imágenes se convierten y otra produjo un error. |

### 5.9. Comprobaciones adicionales en compilación local de producción

El 30/11/2026 se comprobó que `/prueba-push` muestra una página 404 al ejecutar la compilación local de producción y que `/api/test` devuelve `ok: true`. Esta última ruta comprueba la respuesta de la API, no la conectividad con Supabase. No se ha realizado una auditoría exhaustiva de seguridad.

---

## 6. Primeras pruebas exploratorias con usuarios

Durante el desarrollo del MVP inicial se realizaron pruebas exploratorias con dos perfiles de usuario.

Estas pruebas permitieron obtener una primera valoración del flujo de publicación y de la interfaz.

No constituyen la evaluación formal de experiencia de usuario prevista para las siguientes fases del TFG.

### 6.1. Escenarios propuestos

1. Encontrar un objeto cercano.
2. Publicar un objeto.
3. Consultar avisos en una zona guardada.

### 6.2. Perfil 1 — Usuario no técnico

| Campo | Valor |
| --- | --- |
| Edad | 52 años |
| Contexto | Trabajo de campo (encuestas en calle) |
| Escenario | Publicación de un objeto real junto a un contenedor |

**Resultado:** Completó el flujo de publicación sin ayuda.

El aviso se publicó correctamente y no se reportaron incidencias.

**Observaciones:** Percibió la aplicación como intuitiva y sencilla.

No se detectó fricción en los pasos principales del escenario realizado.

### 6.3. Perfil 2 — Usuario técnico

| Campo | Valor |
| --- | --- |
| Edad | 45 años |
| Perfil | Informática |
| Escenario | Navegación general y revisión de interfaz |

**Resultado:** Completó correctamente la navegación e identificó posibles mejoras de experiencia de usuario.

**Observaciones:**

- El enlace "Volver" presentaba poca visibilidad y podía confundirse con texto.
- El botón principal "Publicar" tenía una presencia visual dominante respecto al resto de elementos de la interfaz.

### 6.4. Observaciones generales

Las primeras pruebas permitieron identificar los siguientes aspectos:

- El flujo de publicación resultaba comprensible.
- La fotografía facilitaba la identificación del objeto.
- La relación entre mapa, lista y alertas era comprensible.
- La opción de utilizar la ubicación podía pasar desapercibida.
- Algunos elementos secundarios de navegación necesitaban mayor visibilidad.

Estas observaciones se han tenido en cuenta durante la evolución de la interfaz en la PEC3.

### 6.5. Relación con las mejoras de la PEC3

| Observación inicial | Mejora incorporada |
| --- | --- |
| Baja visibilidad del enlace Volver | Unificación de estilos y color de navegación |
| Jerarquía visual mejorable | Rediseño de la pantalla Explorar |
| Acceso a funcionalidades principales | Navegación inferior |
| Visibilidad de la geolocalización | Rediseño del formulario de publicación |
| Necesidad de simplificar la publicación | Priorización de fotografía y ubicación |

La incorporación de estas mejoras no implica que su impacto sobre la experiencia de usuario haya sido validado formalmente.

---

## 7. Validaciones pendientes

### 7.1. Evaluación de experiencia de usuario

Queda pendiente realizar una evaluación formal con usuarios sobre la versión evolucionada de ReUseCity.

Se pretende analizar:

- Facilidad de aprendizaje.
- Comprensión de la interfaz.
- Facilidad de navegación.
- Tiempo necesario para completar tareas.
- Errores y dificultades durante la interacción.
- Satisfacción de los usuarios.

### 7.2. Piloto de barrio

Se contempla la realización de un piloto en un entorno urbano real para observar el comportamiento de la aplicación y su posible contribución a la reutilización de objetos.

### 7.3. Evaluación de impacto

Queda pendiente la recogida de datos que permitan evaluar los indicadores de impacto definidos en el TFG.

La retirada de un aviso no constituye por sí sola una evidencia de que el objeto haya sido efectivamente reutilizado.

### 7.4. Comprobaciones pendientes adicionales

Queda pendiente repetir específicamente la caducidad automática sobre la versión desplegada en la PEC3, comprobar la navegación mediante teclado, ampliar las pruebas de compatibilidad HEIC y analizar los tiempos de entrega de las notificaciones. No se ha realizado una revisión exhaustiva de los logs de la función programada ni de todas las rutas de prueba en producción.

---

## 8. Pruebas de regresión en producción — 30/11/2026

La versión de la PEC3 se publicó automáticamente en Netlify a las 15:38 (hora local), desde la rama `main`, commit `16401e6`. El despliegue finalizó en 37 segundos. Posteriormente se publicó la corrección `d49f7d3` a las 15:55.

Las siguientes comprobaciones corresponden a la revisión manual realizada en producción. Los resultados generales se recogen según la confirmación de la autora; las notificaciones y los despliegues cuentan además con capturas de pantalla.

| ID | Prueba | Resultado esperado | Resultado obtenido |
| --- | --- | --- | --- |
| R01 | Página de inicio | Mostrar la nueva pantalla Explorar. | Correcto |
| R02 | Navegación inferior | Acceder a las secciones principales. | Correcto |
| R03 | Mapa | Consultar avisos geolocalizados. | Correcto |
| R04 | Listado | Consultar avisos disponibles. | Correcto |
| R05 | Publicación | Crear un aviso con fotografía y ubicación. | Correcto |
| R06 | Selección manual | Confirmar una ubicación en el mapa. | Correcto |
| R07 | Detalle | Consultar los datos del aviso. | Correcto |
| R08 | Alertas | Configurar una zona de interés. | Correcto |
| R09 | Web Push | Recibir una notificación por proximidad con un mensaje adecuado. | Parcial inicialmente: se recibió la notificación, pero el mensaje mostraba `null`. Corregido y validado mediante R13 y R14. |
| R10 | Visualización móvil | Consultar la interfaz desde un dispositivo móvil. | Correcto |
| R11 | Restricción de `/prueba-push` | No mostrar la pantalla de pruebas en producción. | Correcto según comprobación manual. |
| R12 | `/api/test` | Obtener una respuesta con `ok: true`. | Correcto según comprobación manual. |

### 8.1. Incidencia INC-PEC3-01 — Mensaje push de objetos sin título

| Campo | Descripción |
| --- | --- |
| Fecha | 30/11/2026 |
| Severidad | Baja |
| Detección | Publicación sin título ni descripción en producción. |
| Resultado observado | La notificación recibida a las 15:45 mostraba «Se ha publicado un objeto: null». |
| Causa | La función de envío interpolaba directamente el título, que ahora es opcional. |
| Fichero | `lib/sendPushNotification.ts` |
| Corrección | Se amplió el tipo del título para admitir valores nulos o indefinidos, se normalizó mediante `trim()` y se añadió un mensaje alternativo para títulos ausentes o vacíos. |
| Compilación | `npm run build` finalizó correctamente, incluida la validación TypeScript. |
| Commit | `d49f7d3` — fix: adaptar notificaciones push a objetos sin titulo |
| Despliegue | Netlify, publicado a las 15:55. |
| Estado | Cerrada tras validar ambos escenarios en producción. |

No se modificaron los mecanismos de selección de destinatarios, envío, configuración VAPID ni tratamiento de errores.

### 8.2. Validación de la corrección

Se publicaron dos avisos dentro de una zona de interés: uno con el título «Cuna» y otro correspondiente a una lavadora, sin título ni descripción.

| ID | Prueba | Resultado esperado | Resultado obtenido |
| --- | --- | --- | --- |
| R13 | Notificación de objeto con título | Se ha publicado un objeto: Cuna | Correcto. Recibida a las 16:15. |
| R14 | Notificación de objeto sin título ni descripción | Se ha publicado un nuevo objeto en tu zona de interés. | Correcto. Recibida a las 16:00. |
| R15 | Visualización en listado | Mostrar «Cuna» y «Objeto reutilizable» respectivamente. | Correcto. Ambos avisos aparecen con los títulos esperados. |

Las dos notificaciones se recibieron en Google Chrome. Se conservan capturas de los despliegues, del mensaje inicial incorrecto, del listado y de ambos mensajes corregidos para la documentación del TFG.

La función programada está configurada para ejecutarse cada cinco minutos. Se observó una diferencia aproximada de 15 minutos entre la recepción de las dos notificaciones. No se ha determinado la causa de esta diferencia ni se garantiza una entrega en cinco minutos. Se mantiene como aspecto pendiente de análisis.

---

## 9. Pruebas funcionales y técnicas — TFG PEC4

### 9.1. Registro de pruebas y evidencias

Se conserva la numeración original de las evidencias. Los resultados confirmados se distinguen de los casos cuyo inventario de capturas permite identificar el escenario, pero cuyo detalle debe contrastarse con la evidencia original. Las capturas se conservan en la documentación académica de la PEC4; una selección se incluye en el Anexo III de la memoria.

| ID | Escenario | Resultado o evidencia identificada |
| --- | --- | --- |
| P19 | Avisos por proximidad | Correcto en las zonas probadas; no demuestra cobertura exhaustiva. |
| P20 | Publicación con imagen aceptada | Correcto: publicación y registro en Supabase. |
| P21 | Imagen rechazada | Correcto: HTTP 422 y ausencia del aviso en base de datos. |
| P22 | Fallo de moderación simulado | Correcto: bloqueo preventivo mediante clave inválida; no simula todos los fallos posibles. |
| P23 | Inserción directa | Evidencia identificada de bloqueo. |
| P24 | Subida directa a Storage | Evidencia identificada de bloqueo. |
| P25 | Actualización directa | Evidencia identificada de bloqueo RLS. |
| P26 | Retirada mediante servidor | Correcto: retirada y cambio de estado. |
| P27 | Retirada de aviso no disponible | Correcto en la comprobación de aviso caducado: HTTP 409. |
| P31 | Límite de publicación | Evidencias de intentos, límite y contador. |
| P32 | Límite de retirada | Evidencias de intentos, límite y contador. |
| P33 | Fin de ventana temporal | Evidencias de recuperación de API y nuevos contadores. |
| P34 | Errores del control de peticiones | Evidencias de respuestas de publicación y retirada y consulta Supabase. |
| P35 | Publicación en Netlify | Evidencia de publicación. |
| P36 | Control de peticiones en Netlify | Evidencias de límite y contador. |
| P37 | Manipulación de cabeceras | Evidencias de prueba y contador; resultado detallado por revisar. |
| P38 | Respuesta API | Evidencia denominada respuesta OK y consulta Supabase. |
| P39 | Rechazo de fotografía | Evidencias de rechazo y consulta Supabase. |
| P40 | Límite de retirada en Netlify | Evidencias de límite y contador. |
| P41 | Publicación en producción | Evidencias de publicación y consulta Supabase. |
| P42 | Retirada en producción | Evidencias de retirada y consulta Supabase. |
| P43 | Publicación | Evidencias de publicación correcta y consulta Supabase. |
| P44 | Retirada | Evidencias de retirada correcta y consulta Supabase. |
| P45 | Conversión de imagen a JPEG | Evidencias de archivo original, previsualización, publicación y conversión; no acredita compatibilidad HEIC universal. |

No se han identificado evidencias con los identificadores P28–P30 en el inventario facilitado; no se asigna un resultado a estos casos.

### 9.2. Accesibilidad e incidencia INC-PEC4-01

- Detección: 23/12/2026. Los marcadores ampliados podían solaparse con los controles de zoom.
- Corrección: traslado de los controles fuera del mapa.
- Validación: funcionamiento visual de los controles en escritorio y móvil; evaluación automática final del mapa de 100/100 frente a 96/100 inicial.
- Estado: resuelta el 28/12/2026.

La puntuación automática no acredita conformidad completa con WCAG. Quedan pendientes comprobaciones manuales adicionales.

### 9.3. Rendimiento de Explorar

Evaluación Lighthouse móvil sobre compilación local de producción:

| Indicador | Inicial | Iteración 1 (seleccionada) | Iteración 2 |
| --- | --- | --- | --- |
| Rendimiento | 40 | 68 | 67 |
| FCP | 1,8 s | 1,8 s | 1,8 s |
| LCP | 84 s | 5,8 s | 5,4 s |
| TBT | 430 ms | 410 ms | 480 ms |
| CLS | 0,617 | 0 | 0 |
| Speed Index | 3,5 s | 2,4 s | 2,4 s |
| Transferencia | 16,38 MiB | 607 KiB | 606 KiB |

Se mantiene la primera iteración por su simplicidad y ausencia de mejora global clara en la segunda. Los resultados corresponden a las condiciones de las evaluaciones realizadas.

### 9.4. Validación móvil y despliegue

Se comprobaron en un dispositivo iOS real la navegación, geolocalización, publicación, retirada, consulta por proximidad y acceso desde la pantalla de inicio. No se acredita una nueva validación de recepción Web Push en iOS.

El 28/12/2026 finalizó correctamente `npm run build`, incluida la comprobación TypeScript. Persistieron los avisos no bloqueantes relativos a fs y zlib. Se integraron las mejoras finales en `main` (`cecf508`) y se realizaron comprobaciones básicas tras el despliegue en Netlify, confirmadas por la autora.

---

## 10. Conclusiones

Las pruebas realizadas durante las distintas fases del desarrollo han permitido comprobar el funcionamiento de las principales funcionalidades de ReUseCity.

La evolución del MVP ha incorporado mecanismos de persistencia, autenticación anónima, caducidad automática y notificaciones, así como mejoras en la navegación y el proceso de publicación.

Las comprobaciones realizadas durante la PEC3 y PEC4 muestran que las principales funcionalidades desarrolladas son operativas en los escenarios probados.

Se mantienen algunas limitaciones técnicas, especialmente relacionadas con la compatibilidad de determinados formatos de imagen.

La evaluación formal de la experiencia de usuario, las pruebas en un entorno urbano real y la medición del impacto constituyen las siguientes fases de validación del proyecto.

Las pruebas de regresión en producción permitieron detectar y corregir una incidencia derivada de la simplificación del formulario. La recepción de notificaciones con y sin título quedó validada tras el despliegue correctivo.
