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
• Consulta el estado de tus reportes: recibido, en revisión, en proceso o resuelto.
• Mira en el mapa las incidencias reportadas en tu ciudad.
• Recibe una notificación cuando tu reporte cambia de estado.
• Cancela un reporte mientras todavía no esté en proceso.

Para funcionarios municipales
• Revisa los reportes entrantes y fíltralos por estado.
• Actualiza el estado de cada incidencia y deja registrado su historial.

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
| Capturas de teléfono | Se toman en un dispositivo real con la app terminada | Mínimo 2, entre 320 y 3840 px |

Las imágenes se generan con `npm run brand` a partir del logo vectorial de `scripts/build-brand.mjs`, y los íconos y splash de Android con `npm run assets:android`.

## Seguridad de los datos (resumen para el formulario)

| Dato | ¿Se recoge? | Finalidad | ¿Obligatorio? |
|---|---|---|---|
| Nombre | Sí | Funcionalidad de la app, gestión de la cuenta | Sí |
| Correo electrónico | Sí | Gestión de la cuenta | Sí |
| Ubicación aproximada o precisa | Sí | Funcionalidad de la app (ubicar el reporte) | No |
| Fotos | Sí | Funcionalidad de la app (evidencia del reporte) | No |
| Identificadores del dispositivo (token de notificaciones) | Sí | Funcionalidad de la app (avisos de estado) | No |

- Los datos se transfieren cifrados (HTTPS).
- No se comparten con terceros ni se usan para publicidad.
- El usuario puede pedir la eliminación de su cuenta y sus datos (ver la política de privacidad).
