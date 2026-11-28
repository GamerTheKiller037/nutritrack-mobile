# Configuración de APIs y servicios en la nube

Todo es opcional: si una clave falta, esa función se desactiva y la app sigue funcionando.
Copia `.env.example` como `.env`, llena los valores y reinicia con `npx expo start -c`.
Agrega `.env` a tu `.gitignore`.

## 1. Firebase (Auth + Firestore + Storage)

1. console.firebase.google.com > Crear proyecto.
2. Configuración del proyecto > General > "Agregar app" > Web (</>). Copia:
   - `apiKey` -> EXPO_PUBLIC_FIREBASE_API_KEY
   - `projectId` -> EXPO_PUBLIC_FIREBASE_PROJECT_ID
   - `storageBucket` -> EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET
3. Authentication > Comenzar > Método de acceso > habilita **Correo electrónico/contraseña**.
4. Firestore Database > Crear base de datos > Reglas, pega:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /backups/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

5. Storage > Comenzar (Google puede exigir el plan Blaze con tarjeta; hay cuota gratuita).
   Reglas:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{uid}/{file} {
      allow read, delete: if request.auth != null && request.auth.uid == uid;
      allow create, update: if request.auth != null && request.auth.uid == uid
        && request.resource.size < 5 * 1024 * 1024
        && request.resource.contentType.matches('image/.*');
    }
  }
}
```

Cada usuario solo puede leer y escribir sus propios datos (autorización por `uid`).

## 2. Google Analytics 4

1. analytics.google.com > Crear propiedad > Flujo de datos **Web**.
2. Copia el ID de medición (G-XXXXXXX) -> EXPO_PUBLIC_GA_MEASUREMENT_ID.
3. En el flujo: "Secretos de API de Measurement Protocol" > Crear -> EXPO_PUBLIC_GA_API_SECRET.
4. Revisa Informes > Tiempo real. Eventos: sign_up, login, screen_view, food_added,
   barcode_scanned, nearby_search, cloud_backup, cloud_restore.

## 3. Google Maps / Places

1. console.cloud.google.com > selecciona tu proyecto (puede ser el de Firebase).
2. APIs y servicios > Biblioteca: habilita **Maps SDK for Android** y **Places API (New)**.
   Requiere cuenta de facturación (hay crédito mensual gratuito).
3. Credenciales > Crear clave de API -> EXPO_PUBLIC_GOOGLE_MAPS_KEY.
4. Restringe la clave: aplicaciones Android (paquete `com.nutritrack.mobile` + SHA-1 de tu build)
   y solo esas dos APIs.

Sin clave o sin facturación, el mapa funciona en Expo Go y el botón
"Buscar en Google Maps" sigue disponible.

## 4. Notificaciones

- Recordatorios locales: funcionan en Expo Go y en el APK.
- Push remoto de prueba: requiere el APK, dispositivo físico, `eas init` (projectId) y
  credenciales FCM (google-services.json de Firebase, que EAS te pide al compilar).

## 5. CI/CD (GitHub Actions + EAS Build)

1. Sube el proyecto a GitHub (rama `main`).
2. expo.dev > Account settings > Access tokens > crea un token.
3. GitHub > Settings > Secrets and variables > Actions > `EXPO_TOKEN`.
4. Cada push a `main` lanza `.github/workflows/eas-build.yml` y genera el APK.

## Claves en el APK

En el build, las variables salen de `eas.json` (perfil `preview` > `env`). Reemplaza `PEGA_AQUI`.
No publiques el repositorio con claves reales. Las claves `EXPO_PUBLIC_*` viajan dentro de la app,
por eso se protegen con restricciones por paquete/API y reglas de seguridad, no ocultándolas.
