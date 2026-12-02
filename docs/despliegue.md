# Guía de despliegue

CiudadActiva se publica de forma automática con GitHub Actions. El archivo del pipeline es `.github/workflows/deploy.yml`.

## Qué hace el pipeline

| Evento | Job | Qué hace |
|---|---|---|
| Pull Request hacia `develop` o `main` | `web` | Instala dependencias, corre lint y pruebas unitarias y compila. Sirve como control de calidad antes de fusionar. |
| Push a `main` | `web` | Lo mismo y, al final, publica la web en Firebase Hosting. |
| Push a `main` | `android` | Espera a que `web` termine bien, compila la web, la copia al proyecto nativo, genera el AAB firmado y lo sube a la pista de pruebas internas de Google Play. |

```mermaid
flowchart LR
  A([push a main]) --> B[GitHub Actions]
  B --> C[Job web: lint, pruebas, build]
  C --> D[Firebase Hosting]
  C --> E[Job android: cap sync]
  E --> F[Gradle: AAB firmado]
  F --> G[upload-google-play]
  G --> H([Play Store: pista interna])
  H --> I([Evaluadores instalan y prueban])
```

Un solo push a `main` actualiza la web y publica una versión nueva de la app. Nadie compila ni sube archivos a mano.

## Versión de la app

- `versionName` se fija en `android/app/build.gradle` (por ejemplo `1.0.0`).
- `versionCode` lo pone el pipeline con el número de ejecución de GitHub Actions (`github.run_number`). Google Play rechaza dos versiones con el mismo `versionCode`, así que cada publicación sube sola.

## Firma del AAB

Google Play solo recibe Android App Bundles (AAB) firmados.

- La firma se hace con un **keystore de carga** (`.jks`) que se crea una sola vez con `keytool`.
- El keystore **nunca** se sube al repositorio (`.gitignore` excluye `*.jks` y `*.keystore`). Se guarda como secreto de GitHub en base64 y el equipo conserva una copia en un lugar seguro.
- En Play Console queda activada la **firma de apps de Google Play**: Google custodia la clave final y nosotros firmamos con la clave de carga. Si la clave de carga se pierde, se puede solicitar un cambio a Google.
- `android/app/build.gradle` lee los datos de firma desde variables de entorno. Si no existen (por ejemplo, en la PC de un integrante), `bundleRelease` genera un AAB sin firmar y no falla.

## Configuración que se hace una sola vez

1. **Keystore de carga**
   ```powershell
   keytool -genkey -v -keystore ciudadactiva-upload.jks -alias ciudadactiva -keyalg RSA -keysize 2048 -validity 10000
   ```
2. **App en Play Console**: crear la app CiudadActiva (español, gratis) y dejar activada la firma de apps de Google Play.
3. **Primera versión manual**: Google exige que la primera versión se suba desde Play Console (Prueba interna → Crear versión). Se compila en local con:
   ```powershell
   npm run android:sync
   cd android
   ./gradlew bundleRelease
   ```
   con las variables `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` y `ANDROID_KEY_PASSWORD` definidas. El archivo queda en `android/app/build/outputs/bundle/release/app-release.aab`.
4. **Evaluadores**: en Prueba interna → Verificadores, crear la lista con los correos del equipo y del docente y compartir el enlace de participación.
5. **Cuenta de servicio de Google Play**
   - En Google Cloud Console (proyecto `ciudadactiva-ec5e3`), activar *Google Play Android Developer API*.
   - Crear una cuenta de servicio y generar una clave JSON.
   - En Play Console → Usuarios y permisos, invitar el correo de la cuenta de servicio con permiso para publicar en pistas de prueba de CiudadActiva.
6. **Secretos en GitHub** (Settings → Secrets and variables → Actions):

   | Secreto | Contenido |
   |---|---|
   | `ANDROID_KEYSTORE_BASE64` | El keystore en base64 |
   | `ANDROID_KEYSTORE_PASSWORD` | Contraseña del keystore |
   | `ANDROID_KEY_ALIAS` | Alias de la clave (`ciudadactiva`) |
   | `ANDROID_KEY_PASSWORD` | Contraseña de la clave |
   | `PLAY_SERVICE_ACCOUNT_JSON` | Contenido del JSON de la cuenta de servicio |

   Para obtener el base64 del keystore en Windows:
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("ruta\ciudadactiva-upload.jks")) | Set-Clipboard
   ```
7. **Variable opcional** (pestaña *Variables*): mientras la app siga en estado borrador en Play Console, crear `PLAY_RELEASE_STATUS` con el valor `draft`. Cuando la app ya tenga su primera versión publicada, se borra y el pipeline publica con estado `completed`.

## Pistas de Google Play

| Pista | Uso |
|---|---|
| `internal` | Pruebas internas: disponible en minutos y sin revisión completa. Es la que usa el proyecto. |
| `closed` | Grupo cerrado de evaluadores. |
| `open` | Beta abierta. |
| `production` | Publicación general. |

## Preguntas frecuentes

- **¿Cómo se publica una versión nueva?** Se fusiona `develop` en `main` por Pull Request. El pipeline compila, sube el `versionCode` y publica.
- **¿Dónde están las claves?** En los secretos cifrados de GitHub. El repositorio no contiene keystores, contraseñas ni cuentas de servicio.
- **¿Qué pasa si fallan las pruebas?** El job `android` depende de `web`; si `web` falla, no se publica nada.
