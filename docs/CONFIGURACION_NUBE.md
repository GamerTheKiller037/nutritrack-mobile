# Configuración de APIs y servicios en la nube (sin tarjeta)

Todo es opcional: si una clave falta, esa función se desactiva y la app sigue funcionando.
Todo lo de esta guía funciona en planes **gratuitos** (Firebase Spark, GA4, EAS Free). Ningún paso pide tarjeta,
salvo el mapa dentro del APK (paso 4), que es opcional.

| Lo que pide la rúbrica | Cómo se cumple sin facturación |
|---|---|
| API Google Maps | Mapa con `react-native-maps` (Google) + rutas y búsquedas con **Google Maps URLs** (no requieren clave). Lugares cercanos: Places API (New) si hay facturación; si no, **OpenStreetMap (Overpass)** gratis, mostrados sobre el mapa de Google. |
| API Google Analytics | GA4 con Measurement Protocol (HTTPS). Gratis. |
| API Firebase | Authentication + Cloud Firestore por REST. Plan Spark gratis. |
| Servicio Cloud Storage | Firebase Storage exige el plan Blaze en proyectos nuevos. La foto de perfil se reduce a 320 px y se guarda en **Cloud Firestore** (colección `photos/{uid}`), protegida por reglas por usuario. |
| Servicio Push | Expo Push Service + Firebase Cloud Messaging (FCM es gratis en Spark). |

---

## 1. Firebase (Authentication + Firestore)

1. Entra a https://console.firebase.google.com con tu cuenta de Google y pulsa **Crear un proyecto**.
   Nombre: `nutritrack-mobile`. Cuando pregunte por Google Analytics puedes desactivarlo (GA4 se configura aparte en el paso 3).
2. En la rueda de **Configuración del proyecto > General**, baja a **Tus apps** y pulsa el icono **Web (`</>`)**.
   Apodo: `nutritrack-web`. No marques Hosting. Pulsa **Registrar app** y copia del bloque `firebaseConfig`:
   - `apiKey` -> `EXPO_PUBLIC_FIREBASE_API_KEY`
   - `projectId` -> `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
3. Menú **Compilación > Authentication > Comenzar > Método de acceso**: habilita **Correo electrónico/contraseña** y guarda.
4. Menú **Compilación > Firestore Database > Crear base de datos**. Ubicación `nam5 (us-central)`, modo **producción**.
5. Pestaña **Reglas** de Firestore, pega esto y pulsa **Publicar**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Respaldo de registros: solo el dueño puede leerlo o escribirlo
    match /backups/{uid} {
      allow read, delete: if request.auth != null && request.auth.uid == uid;
      allow create, update: if request.auth != null && request.auth.uid == uid
        && request.resource.data.payload is string
        && request.resource.data.payload.size() < 900000;
    }
    // Foto de perfil reducida (sustituye a Cloud Storage en el plan gratuito)
    match /photos/{uid} {
      allow read, delete: if request.auth != null && request.auth.uid == uid;
      allow create, update: if request.auth != null && request.auth.uid == uid
        && request.resource.data.contentType == 'image/jpeg'
        && request.resource.data.data is string
        && request.resource.data.data.size() < 300000;
    }
    // Todo lo demás está cerrado
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

6. (Recomendado) Restringe la clave: https://console.cloud.google.com > selecciona el proyecto de Firebase >
   **APIs y servicios > Credenciales** > abre la clave "Browser key (auto created by Firebase)" >
   **Restricciones de API** > Restringir clave > marca **Identity Toolkit API**, **Token Service API** y **Cloud Firestore API** > Guardar.

## 2. Push con FCM (gratis)

1. En Firebase, **Configuración del proyecto > General > Agregar app > Android**.
   Paquete: `com.nutritrack.mobile`. Descarga **google-services.json** y déjalo en la raíz del proyecto
   (está en `.gitignore`, no se sube a GitHub).
2. **Configuración del proyecto > Cuentas de servicio > Generar nueva clave privada**. Se descarga un JSON.
   Guárdalo fuera del proyecto (no lo subas nunca).
3. Súbelo a EAS (paso 5): `npx eas-cli@latest credentials -p android` > *Google Service Account* >
   *Manage your Google Service Account Key for Push Notifications (FCM V1)* > *Upload a new service account key*.

Las notificaciones locales (recordatorios) funcionan sin esto. El push remoto solo funciona en el APK, no en Expo Go.

## 3. Google Analytics 4

1. https://analytics.google.com > **Administrar > Crear > Propiedad**. Nombre `NutriTrack`, zona horaria México.
2. Al elegir plataforma, selecciona **Web**, URL `nutritrack.example.com` (cualquier dominio sirve), nombre `NutriTrack app`.
3. Copia el **ID de medición** (`G-XXXXXXX`) -> `EXPO_PUBLIC_GA_MEASUREMENT_ID`.
4. En el mismo flujo de datos: **Secretos de la API de Measurement Protocol > Crear** -> `EXPO_PUBLIC_GA_API_SECRET`.
5. Prueba en **Informes > Tiempo real**. Eventos: `sign_up`, `login`, `screen_view`, `food_added`,
   `barcode_scanned`, `nearby_search`, `cloud_backup`, `cloud_restore`, `cloud_photo_upload`.

## 4. Google Maps (opcional)

- **En Expo Go** el mapa de Google ya funciona sin clave (Expo Go trae la suya).
- **En el APK** el mapa de Google necesita una clave de **Maps SDK for Android**. Google exige vincular una cuenta de
  facturación (tarjeta) al proyecto aunque el uso del SDK móvil no tenga costo. Si no quieres poner tarjeta, no pongas
  clave: el APK muestra la lista de lugares (OpenStreetMap) y los botones "Ir" y "Buscar en Google Maps" abren la app de
  Google Maps. La app nunca se cierra por falta de clave.
- Si sí tienes facturación: https://console.cloud.google.com > **APIs y servicios > Biblioteca** > habilita
  **Maps SDK for Android** (y, si quieres, **Places API (New)**). **Credenciales > Crear credenciales > Clave de API** ->
  `EXPO_PUBLIC_GOOGLE_MAPS_KEY`. Restríngela a *Apps para Android* con el paquete `com.nutritrack.mobile` y la huella
  SHA-1 que muestra `npx eas-cli@latest credentials -p android`.

## 5. EAS Build (APK) sin poner claves en el repositorio

1. Crea cuenta gratis en https://expo.dev/signup.
2. En la carpeta del proyecto:

```powershell
npx eas-cli@latest login
npx eas-cli@latest init
```

   `init` agrega `extra.eas.projectId` a `app.json` (no es secreto, sí se sube).
3. Crea las variables del entorno `preview` (una por línea; `sensitive` las oculta en el panel):

```powershell
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_FIREBASE_API_KEY --value "TU_VALOR" --visibility sensitive
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_FIREBASE_PROJECT_ID --value "TU_VALOR" --visibility plaintext
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_GA_MEASUREMENT_ID --value "TU_VALOR" --visibility plaintext
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_GA_API_SECRET --value "TU_VALOR" --visibility sensitive
npx eas-cli@latest env:create --environment preview --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json --visibility secret
```

   (Solo si tienes clave de Maps:)

```powershell
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_GOOGLE_MAPS_KEY --value "TU_VALOR" --visibility sensitive
```

4. Compila el APK:

```powershell
npx eas-cli@latest build -p android --profile preview
```

   Al terminar (10 a 20 min) la terminal muestra el enlace del build y un QR. Ábrelo en el teléfono, descarga el `.apk`
   e instálalo (Android pedirá permitir "instalar apps desconocidas").

Las claves `EXPO_PUBLIC_*` viajan dentro de la app compilada, así que se protegen con **restricciones de API** y
**reglas de seguridad** (pasos 1.5, 1.6 y 4), no ocultándolas. Lo que nunca debe estar en el repositorio: `.env`,
`google-services.json`, la clave de la cuenta de servicio y cualquier keystore.

## 6. CI/CD (GitHub Actions + EAS)

1. expo.dev > **Account settings > Access tokens > Create token**.
2. GitHub > repositorio > **Settings > Secrets and variables > Actions > New repository secret**: `EXPO_TOKEN`.
3. `.github/workflows/eas-build.yml`:
   - En cada push o PR a `master` o `develop`: instala dependencias y corre `expo lint` (CI).
   - Al publicar un tag `v*` (por ejemplo `v1.0.0`) o con *Run workflow*: lanza el APK en EAS (CD).

## 7. GitFlow

- `master`: versiones entregables, cada una con tag (`v1.0.0`).
- `develop`: integración.
- `feature/*` o `fix/*`: se abren desde `develop` y vuelven por Pull Request.

```powershell
git checkout develop
git checkout -b feature/nueva-funcion
```
