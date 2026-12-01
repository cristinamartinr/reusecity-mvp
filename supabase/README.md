# ReUseCity – Configuración de Supabase

Este directorio contiene los scripts SQL y las instrucciones necesarias para configurar la base de datos de ReUseCity en un nuevo proyecto de Supabase.

## 1. Contenido del directorio

| Fichero | Descripción |
|---|---|
| `schema.sql` | Estructura de la base de datos, restricciones, índices, funciones, triggers, permisos y políticas de acceso. |
| `caducidad.sql` | Configuración de la tarea programada para la caducidad automática de publicaciones. |
| `README.md` | Instrucciones de instalación y configuración de Supabase. |

## 2. Requisitos previos

- Disponer de una cuenta en Supabase.
- Crear un nuevo proyecto de Supabase.
- Tener acceso al SQL Editor del proyecto.
- Disponer de permisos de administración sobre el proyecto.

No es necesario disponer de una instalación local de PostgreSQL, Docker o Supabase CLI para seguir estas instrucciones.

## 3. Configuración de Storage

Desde el panel de administración de Supabase, acceder al apartado Storage y crear un bucket con la siguiente configuración:

| Propiedad | Valor |
|---|---|
| Nombre | `item-photos` |
| Visibilidad | Pública |
| Límite específico de tamaño | Sin configurar |
| Restricción de tipos MIME | Sin configurar |

Este bucket se utiliza para almacenar las fotografías asociadas a las publicaciones de objetos.

Las políticas de acceso correspondientes se encuentran incluidas en el fichero `schema.sql`.

## 4. Creación de la estructura de la base de datos

1. Acceder al SQL Editor del nuevo proyecto de Supabase.
2. Crear una nueva consulta.
3. Copiar el contenido completo del fichero `schema.sql`.
4. Ejecutar el script.
5. Comprobar que la ejecución finaliza sin errores.

El script incluye las siguientes tablas:

- `item_reports`: publicaciones de objetos.
- `alert_zones`: zonas de interés de los usuarios.
- `push_subscriptions`: suscripciones a notificaciones push.
- `push_notification_jobs`: trabajos de notificación pendientes de procesamiento.
- `push_notification_deliveries`: seguimiento de los envíos individuales de notificaciones.

También incluye las restricciones de integridad, relaciones entre tablas, índices, funciones de procesamiento de notificaciones, triggers, permisos y políticas de seguridad a nivel de fila (RLS).

El script está destinado a una instancia nueva de Supabase y no debe ejecutarse sobre una instancia de ReUseCity ya configurada.

## 5. Configuración de la autenticación

Desde el apartado Authentication del panel de administración de Supabase, habilitar la autenticación anónima (Anonymous Sign-ins).

ReUseCity utiliza este mecanismo para identificar a los usuarios que configuran zonas de interés y suscripciones a notificaciones push, sin necesidad de solicitar un registro convencional mediante correo electrónico y contraseña.

## 6. Configuración de la caducidad automática

Para activar la caducidad automática de las publicaciones:

1. Habilitar la extensión `pg_cron` desde el panel de administración de Supabase.
2. Acceder al SQL Editor.
3. Copiar y ejecutar el contenido del fichero `caducidad.sql`.

Este script configura una tarea programada denominada `reusecity-expire-items`, que se ejecuta cada minuto.

La tarea actualiza el estado de las publicaciones de `AVAILABLE` a `EXPIRED` cuando se alcanza su fecha de caducidad. Las publicaciones marcadas como `REMOVED` no se modifican.

## 7. Configuración de las variables de entorno

Una vez configurado el proyecto de Supabase, obtener los valores correspondientes a las siguientes variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`
- `SUPABASE_SECRET_KEY`

Estos valores deben incorporarse al fichero `.env.local` para la ejecución local de la aplicación o a las variables de entorno de Netlify para su despliegue.

El fichero `.env.example`, disponible en la raíz del repositorio, contiene la relación completa de variables necesarias para el funcionamiento de ReUseCity.

La clave secreta de Supabase debe utilizarse exclusivamente en el servidor y no debe incorporarse al repositorio.

Para completar la configuración de las notificaciones push y su procesamiento automático, consultar el README principal del proyecto.

## 8. Comprobaciones posteriores a la instalación

Una vez completada la configuración, se recomienda verificar:

- La existencia de las cinco tablas de ReUseCity.
- La activación de RLS en todas las tablas.
- La existencia del bucket `item-photos` y sus políticas de acceso.
- La activación de la autenticación anónima.
- La existencia y activación de la tarea programada de caducidad.
- La conexión de la aplicación con el nuevo proyecto de Supabase.
- El funcionamiento de la publicación de objetos, las zonas de interés y las notificaciones push.

Las pruebas funcionales realizadas durante el desarrollo se encuentran documentadas en `docs/TEST.md`.

## 9. Alcance y limitaciones

El fichero `schema.sql` se ha elaborado mediante la extracción de los metadatos de la base de datos utilizada durante el desarrollo de ReUseCity, a fecha de 1 de diciembre de 2026.

Su finalidad es facilitar la reproducción del entorno y documentar la estructura implementada durante el TFG.

No se incluyen datos de usuarios, publicaciones, fotografías, suscripciones reales ni credenciales de acceso.

Durante la revisión de la configuración se han identificado algunos aspectos susceptibles de mejora:

- Restricción de los permisos de las tablas siguiendo el principio de mínimo privilegio.
- Limitación de las operaciones de actualización sobre las publicaciones.
- Configuración de restricciones de tamaño y tipos de archivo en Storage.

Estos aspectos se mantienen como posibles mejoras posteriores, conservando la configuración existente durante la PEC3.

Aunque la aplicación se encuentra desplegada y se han realizado pruebas funcionales sobre el entorno existente, la ejecución completa del procedimiento de instalación en una nueva instancia de Supabase queda pendiente de validación.