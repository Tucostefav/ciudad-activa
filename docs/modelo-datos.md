# Modelo de datos (Cloud Firestore)

Los datos se guardan en colecciones de documentos. No hay claves foráneas reales: un documento se relaciona con otro guardando su `id` en un campo.

## Diagrama entidad-relación

```mermaid
erDiagram
    USERS ||--o{ REPORTS : "crea"
    USERS ||--o{ COMMENTS : "escribe"
    USERS ||--o{ REPORT_STATUS_HISTORY : "registra"
    CATEGORIES ||--o{ REPORTS : "clasifica"
    REPORTS ||--o{ REPORT_STATUS_HISTORY : "tiene"
    REPORTS ||--o{ COMMENTS : "recibe"
    REPORTS ||--o| REPORT_IMAGES : "tiene foto"

    USERS {
        string id PK "uid de Firebase"
        string full_name
        string email
        string role
    }
    CATEGORIES {
        string id PK
        string name
        string description
    }
    REPORTS {
        string id PK
        string owner_uid FK "users.id"
        string owner_name
        string category_id FK "categories.id"
        string title
        string description
        number latitude
        number longitude
        string status
        boolean has_image
        timestamp created_at
        timestamp updated_at
    }
    REPORT_IMAGES {
        string id PK "mismo id del reporte"
        string report_id FK
        string owner_uid FK
        string content_type
        string data "base64"
        number size_bytes
        number width
        number height
        timestamp created_at
    }
    REPORT_STATUS_HISTORY {
        string id PK
        string report_id FK
        string old_status
        string new_status
        string changed_by_user_id FK
        string changed_by_name
        timestamp changed_at
    }
    COMMENTS {
        string id PK
        string report_id FK
        string author_user_id FK
        string body
    }
```

> El id de cada documento de `users` es el `uid` que entrega Firebase Authentication, por eso no hace falta un campo `firebase_uid` aparte. Por la misma razón el dueño del reporte se guarda como `owner_uid` (el uid del ciudadano): es el campo que revisan las reglas de seguridad.

## Diccionario de datos

### `users`

| Campo | Tipo | Oblig. | Descripción / regla |
|---|---|---|---|
| `id` | string (uid) | Sí | Id del documento = uid de Firebase Authentication. |
| `full_name` | string | Sí | Nombre completo del usuario. |
| `email` | string | Sí | Correo con el que se registró. |
| `role` | string | Sí | `citizen`, `officer` o `admin`. Al registrarse siempre es `citizen`; los otros roles los asigna el administrador. |
| `created_at` | number | Sí | Fecha de registro (milisegundos, `Date.now()`). |

### `categories`

| Campo | Tipo | Oblig. | Descripción / regla |
|---|---|---|---|
| `id` | string (id) | Sí | Identificador que genera Firestore. |
| `name` | string | Sí | Nombre de la categoría (Baches, Alumbrado público...). |
| `description` | string | No | Texto de ayuda para el ciudadano. |

### `reports`

| Campo | Tipo | Oblig. | Descripción / regla |
|---|---|---|---|
| `id` | string (id) | Sí | Identificador del documento que genera Firestore. |
| `owner_uid` | string (ref) | Sí | Ciudadano que crea el reporte. Referencia a `users`. Debe ser el uid de quien lo crea. |
| `owner_name` | string | Sí | Copia del nombre del ciudadano (denormalizado para no leer `users` en cada lista). |
| `category_id` | string (ref) | Sí | Tipo de incidencia. Referencia a `categories`. |
| `title` | string | Sí | Resumen corto de la incidencia (máx. 80 caracteres). |
| `description` | string | No | Detalle de la incidencia (máx. 500 caracteres). |
| `latitude` | number | Sí | Coordenada de la ubicación (-90 a 90). |
| `longitude` | number | Sí | Coordenada de la ubicación (-180 a 180). |
| `status` | string | Sí | `received`, `in_review`, `in_progress`, `resolved`, `rejected` o `cancelled`. Siempre nace en `received`. |
| `has_image` | boolean | No | `true` si el reporte tiene foto en `report_images`. No cambia después de creado. |
| `created_at` | timestamp | Sí | Fecha de creación (`serverTimestamp()`). |
| `updated_at` | timestamp | Sí | Fecha del último cambio de estado. |

`cancelled` es el borrado lógico: el ciudadano cancela su reporte en lugar de borrarlo, así se conserva el historial.

### `report_images`

Foto de la incidencia (HU-11). Hay como máximo una por reporte y su id es el mismo del reporte.

| Campo | Tipo | Oblig. | Descripción / regla |
|---|---|---|---|
| `id` | string (id) | Sí | Igual al id del reporte. |
| `report_id` | string (ref) | Sí | Reporte al que pertenece la foto. |
| `owner_uid` | string (ref) | Sí | Ciudadano que subió la foto. Debe ser el dueño del reporte. |
| `content_type` | string | Sí | Tipo de imagen. La app siempre guarda `image/jpeg`. |
| `data` | string | Sí | La imagen en base64, ya reducida (máx. 1024 px y 700 KB). |
| `size_bytes` | number | Sí | Peso real de la imagen. |
| `width`, `height` | number | Sí | Tamaño en píxeles después de reducirla. |
| `created_at` | timestamp | Sí | Fecha en que se guardó (`serverTimestamp()`). |

> **Por qué la foto está en Firestore y no en Storage.** La guía de la Fase 3 usa Firebase Storage, pero desde 2024 Storage exige el plan Blaze (con tarjeta) y el proyecto se mantiene en el plan gratuito Spark. Por eso la foto se reduce en el teléfono y se guarda en base64 en una colección aparte. Está separada de `reports` para que las listas no descarguen las fotos: la foto se lee una sola vez, al abrir el detalle. El límite es 700 KB (y no los 5 MB de la guía) porque un documento de Firestore no puede pasar de 1 MiB y el base64 ocupa un tercio más.

### `report_status_history`

| Campo | Tipo | Oblig. | Descripción / regla |
|---|---|---|---|
| `id` | string (id) | Sí | Identificador del documento. |
| `report_id` | string (ref) | Sí | Reporte al que pertenece el cambio. |
| `old_status` | string | Sí | Estado anterior. |
| `new_status` | string | Sí | Estado al que pasó el reporte. |
| `changed_by_user_id` | string (ref) | Sí | Funcionario que hizo el cambio. Debe ser el uid de quien escribe. |
| `changed_by_name` | string | Sí | Nombre del funcionario (denormalizado). |
| `changed_at` | timestamp | Sí | Momento del cambio (`serverTimestamp()`). |

El cambio de estado y su registro en el historial se guardan en un mismo `writeBatch`: o se guardan los dos o ninguno.

### Índices

Las consultas que filtran por un campo y ordenan por otro necesitan índice compuesto (están en `firestore.indexes.json` y se publican con `firebase deploy --only firestore:indexes`):

| Colección | Campos |
|---|---|
| `reports` | `owner_uid` ASC, `created_at` DESC |
| `report_status_history` | `report_id` ASC, `changed_at` ASC |

### `comments`

| Campo | Tipo | Oblig. | Descripción / regla |
|---|---|---|---|
| `id` | string (id) | Sí | Identificador del documento. |
| `report_id` | string (ref) | Sí | Reporte comentado. |
| `author_user_id` | string (ref) | Sí | Autor del comentario. |
| `body` | string | Sí | Texto del comentario. |

## Reglas de seguridad

Las reglas están en [`firestore.rules`](../firestore.rules).

- Toda lectura exige usuario autenticado.
- `users`: cada quien lee su propio perfil; el funcionario y el administrador pueden leer los de todos. Cada quien crea solo su propio perfil y únicamente con rol `citizen`. Puede editar sus datos pero no cambiarse el rol. El `admin` cambia solo el campo `role` de otro usuario, con un valor válido, y nunca el suyo, para que el sistema no se quede sin administrador. Los perfiles no se borran desde la app.
- `reports`:
  - **Leer:** cualquier usuario con sesión, porque el mapa muestra los reportes de toda la ciudad. La app no le muestra a otros ciudadanos quién hizo el reporte (sí al dueño, al funcionario y al administrador), aunque `owner_name` va dentro del documento. La lista "Mis reportes" sigue filtrando por `owner_uid`.
  - **Crear:** solo a su propio nombre (`owner_uid`), en estado `received` y con título, categoría y coordenadas válidas.
  - **Actualizar:** solo pueden cambiar `status` y `updated_at`. El funcionario puede poner cualquier estado válido; el dueño solo puede pasarlo a `cancelled` y únicamente si está en `received` o `in_review`.
  - **Borrar:** nadie (se usa borrado lógico).
- `report_images` (cumple el papel de `storage.rules`):
  - **Leer:** cualquier usuario con sesión, igual que el reporte.
  - **Crear:** solo junto con el reporte (en el mismo lote), a nombre de quien escribe, en un reporte suyo marcado con `has_image`. Solo imágenes (`image/jpeg`, `image/png` o `image/webp`), de máximo 700 KB y sin campos extra.
  - **Actualizar y borrar:** nadie.
- `report_status_history`: lo crea solo el funcionario a su propio nombre; lo lee cualquier usuario con sesión, igual que el reporte. No se modifica ni se borra.
- `categories`: cualquier usuario con sesión las lee; solo el `admin` las crea y las edita desde el panel, con `name` (1 a 40 caracteres) y `description` opcional (hasta 120), sin otros campos. No se borran, porque los reportes guardan su id.
- Cualquier colección no declarada queda cerrada.

La función `role()` de las reglas lee el rol desde `users/{uid}` del usuario que hace la petición. Así el rol lo decide Firestore y no el teléfono: aunque alguien modifique la app, no puede darse permisos que no tiene.

### Cómo se probaron

Con los emuladores (`firebase emulators:start --only auth,firestore`) se probaron estos casos:

| Caso | Resultado esperado |
|---|---|
| Crear su propio perfil con rol `admin` | Rechazado |
| Crear su propio perfil con rol `citizen` | Permitido |
| Cambiar su nombre | Permitido |
| Cambiarse el rol a `admin` | Rechazado |
| Crear el perfil de otro usuario | Rechazado |
| Un ciudadano lee el perfil de otro usuario | Rechazado |
| El funcionario lee el perfil de un ciudadano | Permitido |
| El `admin` lista todos los usuarios | Permitido |
| El `admin` hace funcionario a un ciudadano (y lo devuelve a ciudadano) | Permitido |
| El `admin` pone un rol que no existe | Rechazado |
| El `admin` cambia el nombre de otro usuario | Rechazado |
| El `admin` se quita a sí mismo el rol | Rechazado |
| El funcionario cambia el rol de otro usuario | Rechazado |
| Un ciudadano lista todos los usuarios | Rechazado |
| Borrar un perfil | Rechazado |
| El `admin` crea y edita una categoría | Permitido |
| El `admin` crea una categoría sin nombre, con más de 40 caracteres o con un campo extra | Rechazado |
| El `admin` borra una categoría | Rechazado |
| El funcionario o un ciudadano escriben en `categories` | Rechazado |
| Ciudadano crea un reporte propio en `received` | Permitido |
| Ciudadano crea un reporte ya `resolved` | Rechazado |
| Ciudadano crea un reporte a nombre de otro | Rechazado |
| Crear un reporte sin título | Rechazado |
| Ciudadano lista sus reportes (`where owner_uid`) | Permitido |
| Otro ciudadano lee un reporte ajeno | Permitido |
| Ciudadano cambia su reporte a `in_progress` | Rechazado |
| Otro ciudadano cancela un reporte ajeno | Rechazado |
| Funcionario lista todos los reportes | Permitido |
| Funcionario cambia el estado y escribe el historial (batch) | Permitido |
| Funcionario cambia el título | Rechazado |
| Funcionario pone un estado que no existe | Rechazado |
| Ciudadano escribe en el historial | Rechazado |
| Ciudadano lee el historial de su reporte | Permitido |
| Ciudadano cancela su reporte en `in_review` | Permitido |
| Borrado físico de un reporte | Rechazado |
| Crear un reporte con foto JPEG (mismo lote) | Permitido |
| Subir un archivo que no es imagen (`application/pdf`) | Rechazado |
| Subir una imagen de más de 700 KB | Rechazado |
| Guardar la foto a nombre de otro usuario | Rechazado |
| Poner una foto en el reporte de otra persona | Rechazado |
| Otro ciudadano lee la foto de un reporte ajeno | Permitido |
| Funcionario lee la foto de un reporte | Permitido |
| Cambiar o borrar una foto ya guardada | Rechazado |
