# Ficha de Google Play

Textos e imágenes para la ficha de CiudadActiva en Play Console (Crecimiento → Presencia en Play Store → Ficha principal).

## Datos de la app

| Campo | Valor |
|---|---|
| Nombre de la app (máx. 30) | CiudadActiva |
| Package name | `com.govtechistmo.ciudadactiva` |
| Idioma predeterminado | Español (Latinoamérica) – es-419 |
| Tipo | App |
| Categoría | Herramientas |
| Precio | Gratis |
| Política de privacidad | `https://ciudadactiva-ec5e3.web.app/privacy-policy.html` |
| Eliminación de la cuenta | `https://ciudadactiva-ec5e3.web.app/privacy-policy.html#eliminar-cuenta` |
| Correo de contacto | carlosmercado30.cm@gmail.com |
| Sitio web | `https://ciudadactiva-ec5e3.web.app` |

## Descripción breve (80 caracteres)

```
Reporta baches, basura y fallas de alumbrado y sigue su atención en tiempo real.
```

## Descripción completa

```
CiudadActiva conecta a los ciudadanos con su municipio. Si ves un bache, una luminaria apagada, basura acumulada o cualquier otra incidencia en tu ciudad, repórtala en segundos y sigue su atención en tiempo real.

Para ciudadanos
• Crea reportes con título, descripción, categoría y ubicación.
• Adjunta una foto como evidencia.
• Consulta el estado de tus reportes: recibido, en revisión, en proceso o resuelto, con su historial de cambios.
• Mira en el mapa las incidencias reportadas en tu ciudad.
• Cancela un reporte mientras todavía no esté en proceso.

Para funcionarios municipales
• Revisa los reportes entrantes y fíltralos por estado.
• Actualiza el estado de cada incidencia y deja registrado su historial.

Para administradores
• Consulta indicadores de reportes por estado y por categoría.
• Asigna roles a las cuentas y gestiona las categorías.

Seguridad
• Inicio de sesión con correo y contraseña.
• Los reportes de la ciudad son visibles para todos, sin mostrar quién los hizo.
• Cada ciudadano solo modifica sus propios reportes.
• Solo el personal autorizado puede cambiar el estado de una incidencia.

CiudadActiva es un proyecto académico de la asignatura Desarrollo de Aplicaciones Móviles. GovTech Istmo S.A. es una empresa ficticia.
```

## Imágenes

| Recurso | Archivo | Requisito de Play Console |
|---|---|---|
| Ícono de la app | `resources/store/play-icon-512.png` | PNG 512 × 512 |
| Gráfico de funciones | `resources/store/feature-graphic.png` | PNG o JPG 1024 × 500 |
| Capturas de teléfono | `resources/store/screenshots/01-inicio-sesion.png` … `08-administracion.png` | Entre 2 y 8, 9:16, entre 320 y 3840 px (son de 1080 × 1920) |

Las imágenes se generan con `npm run brand` a partir del logo vectorial de `scripts/build-brand.mjs`, y los íconos y splash de Android con `npm run assets:android`.

## Seguridad de los datos (resumen para el formulario)

| Dato | ¿Se recoge? | Finalidad | ¿Obligatorio? |
|---|---|---|---|
| Nombre | Sí | Funcionalidad de la app, gestión de la cuenta | Sí |
| Correo electrónico | Sí | Funcionalidad de la app, gestión de la cuenta | Sí |
| IDs de usuario | Sí | Funcionalidad de la app, gestión de la cuenta | Sí |
| Ubicación precisa | Sí | Funcionalidad de la app (ubicar el reporte) | No |
| Fotos | Sí | Funcionalidad de la app (evidencia del reporte) | No |
| Otro contenido generado por el usuario (título y descripción del reporte) | Sí | Funcionalidad de la app | Sí |

- Ningún dato se comparte con terceros ni se trata solo de forma temporal.
- Los datos se transfieren cifrados (HTTPS).
- No hay notificaciones push, analítica ni publicidad.
- Las cuentas se crean con correo y contraseña. La eliminación se solicita por correo, como explica la sección `#eliminar-cuenta` de la política de privacidad.
