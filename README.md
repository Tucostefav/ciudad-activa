# CiudadActiva

**GovTech Istmo S.A.** — Reportes ciudadanos de incidencias urbanas.

App móvil para que los ciudadanos reporten incidencias de su ciudad (baches, alumbrado, basura, etc.) y para que los funcionarios municipales les den seguimiento hasta resolverlas.

Proyecto de la asignatura **Desarrollo de Aplicaciones Móviles (EID 1022)**.

## Roles

| Rol | Valor en la app | Qué puede hacer |
|---|---|---|
| Ciudadano | `citizen` | Crear reportes, seguir su avance y ver en el mapa los reportes de la ciudad. |
| Funcionario municipal | `officer` | Ver los reportes entrantes y cambiar su estado. |
| Administrador | `admin` | Consultar indicadores, asignar roles a las cuentas y gestionar categorías. |

Estados de un reporte: **Recibido → En revisión → En atención → Resuelto** (o **Rechazado**).

## Tecnologías

- Ionic 9 + Angular 21 (modo Material Design) con TypeScript
- Capacitor 8 (Android)
- Firebase: Authentication, Cloud Firestore, Storage, Cloud Messaging y Hosting, usados desde la app con AngularFire
- GitHub Actions para el pipeline y Jira para la gestión

No hay backend propio: la app habla directo con Firebase y la seguridad está en `firestore.rules`. Más detalle en [docs/arquitectura.md](docs/arquitectura.md).

## Requisitos

- Node.js **22.22.3 o superior** (Angular 21 no corre con versiones anteriores)
- Ionic CLI: `npm install -g @ionic/cli`
- Firebase CLI (para reglas y hosting): `npm install -g firebase-tools`
- Android Studio (solo para compilar la app Android)

## Instalación

1. Clonar el repositorio y entrar a la rama de trabajo:
   ```bash
   git clone https://github.com/Tucostefav/ciudad-activa.git
   cd ciudad-activa
   git switch develop
   ```
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Configurar Firebase. Hay dos opciones:
   - Copiar `src/environments/environment.example.ts` como `environment.ts` y `environment.prod.ts` (en este último poner `production: true`) y completar los datos de la app web de Firebase.
   - O copiar `.env.example` como `.env`, completarlo y ejecutar `npm run env`.
4. Levantar la app en el navegador:
   ```bash
   ionic serve
   ```

### Usuarios y roles

- Desde la app cualquiera se registra como **ciudadano**.
- El **administrador** cambia el rol de las demás cuentas desde la pestaña **Admin → Usuarios**. Las reglas no permiten que nadie se cambie el rol a sí mismo.
- El cambio se ve la próxima vez que esa persona inicie sesión, porque el rol se guarda en el teléfono al entrar.
- **Primer administrador:** como nadie puede darse el rol a sí mismo, el primero se asigna una sola vez desde la Consola de Firebase → Firestore → `users/{uid}` → campo `role` = `admin`. Después, ese administrador asigna los demás roles desde la app.

### Trabajar con los emuladores de Firebase

Para probar sin tocar el proyecto real:

```bash
firebase emulators:start --only auth,firestore --project demo-ciudadactiva
```

y poner `useEmulators: true` en `src/environments/environment.ts` (o `FIREBASE_USE_EMULATORS=true` en el `.env` y `npm run env`). La interfaz de los emuladores queda en http://localhost:4000.

## Comandos útiles

| Comando | Qué hace |
|---|---|
| `ionic serve` / `npm start` | Servidor de desarrollo |
| `npm run build` | Compilación de producción en `www/` |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run lint` | Revisión de estilo con ESLint |
| `firebase deploy --only firestore:rules,firestore:indexes --project <id>` | Publica las reglas e índices de Firestore |
| `npm run android:sync` | Compila la web y la copia al proyecto `android/` |
| `npm run android:open` | Abre el proyecto nativo en Android Studio |

### Probar en un teléfono Android

1. Activar las opciones de desarrollador y la depuración USB en el teléfono y conectarlo por cable.
2. Ejecutar `npm run android:sync`.
3. Ejecutar `npm run android:open` y, en Android Studio, elegir el teléfono y pulsar **Run**.

También se puede compilar desde la terminal con `cd android` y `./gradlew assembleDebug`; el APK queda en `android/app/build/outputs/apk/debug/`.

## Estructura

```
src/app/
├── pages/        # pantallas
├── components/   # piezas reutilizables
├── services/     # acceso a Firebase y a la sesión local
├── models/       # interfaces y tipos
└── guards/       # protección de rutas por sesión y rol
docs/             # arquitectura, modelo de datos y diagramas
```

## Forma de trabajo

- `main`: versión estable, protegida. Solo recibe cambios desde `develop` por Pull Request.
- `develop`: integración del sprint.
- `feature/<descripcion>`: una rama por historia, creada desde `develop`. Se integra con un Pull Request revisado por otro integrante.

Al hacer push a `main`, el pipeline (`.github/workflows/deploy.yml`) instala dependencias, corre lint y pruebas, compila y publica la web en Firebase Hosting. Después compila el AAB firmado y lo sube a la pista de pruebas internas de Google Play. El detalle está en la [guía de despliegue](docs/despliegue.md).

### Secretos del pipeline

Se configuran en GitHub → Settings → Secrets and variables → Actions:

| Secreto | Para qué |
|---|---|
| `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_APP_ID` | Generar los archivos de environment en la compilación |
| `FIREBASE_SERVICE_ACCOUNT_CIUDADACTIVA_EC5E3` | Cuenta de servicio para desplegar en Hosting (la crea `firebase init hosting:github`) |
| `ANDROID_KEYSTORE_BASE64` | Keystore de carga en base64 |
| `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` | Datos para firmar el AAB |
| `PLAY_SERVICE_ACCOUNT_JSON` | Cuenta de servicio con permiso para publicar en Google Play |

Variable opcional (pestaña *Variables*): `PLAY_RELEASE_STATUS = draft` mientras la app siga en borrador en Play Console.

## Documentación

- [Arquitectura](docs/arquitectura.md)
- [Modelo de datos y diccionario](docs/modelo-datos.md)
- [Diagramas de la app y navegación](docs/diagramas-app.md)
- [Guía de despliegue (Hosting y Play Store)](docs/despliegue.md)
