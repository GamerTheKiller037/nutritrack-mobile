# Guía paso a paso: nube, pruebas y APK (sin tarjeta)

Esta guía está en orden. Haz las partes de arriba hacia abajo y marca cada casilla.
Nada de esto pide tarjeta. Si alguna página te pide tarjeta, **estás en el lugar equivocado: cancela y regresa a esta guía**.

## Resumen: qué usa la app y qué ya está listo

| Pieza | Para qué sirve | Estado |
|---|---|---|
| Firebase Authentication | Cuenta en la nube (mismo correo y contraseña de la app) | Listo (probado) |
| Cloud Firestore | Respaldo de registros y foto de perfil | Listo, falta pegar las reglas (Parte 2) |
| Firebase Storage | No se usa. Pide tarjeta (plan Blaze). La foto va en Firestore | No hacer |
| Google Analytics 4 | Eventos anónimos de uso | Listo (probado) |
| Google Maps | Mapa, rutas y búsqueda abren Google Maps sin clave | Listo sin clave |
| Places API / Maps SDK con clave | Piden tarjeta | No hacer: la app usa OpenStreetMap para los lugares |
| EAS Build | Genera el APK en la nube | Falta (Parte 4) |

Tu archivo `.env` (en la raíz del proyecto) debe verse así. Los valores reales nunca se suben a GitHub:

```
EXPO_PUBLIC_FIREBASE_API_KEY=AIza...           (ya lo tienes)
EXPO_PUBLIC_FIREBASE_PROJECT_ID=nutritrack-... (ya lo tienes)
EXPO_PUBLIC_GA_MEASUREMENT_ID=G-...            (ya lo tienes)
EXPO_PUBLIC_GA_API_SECRET=...                  (ya lo tienes)
EXPO_PUBLIC_GOOGLE_MAPS_KEY=                   (vacío a propósito: sin tarjeta no hay clave)
```

La línea `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET` ya no se usa. Puede quedarse o borrarse, no afecta.

---

## Parte 1. Correr la app en tu teléfono con Expo Go (para probar rápido)

Expo Go sirve para **probar mientras desarrollas**. El **APK** (Parte 4) es lo que se entrega y se instala sin Expo Go.

- [ ] 1. Instala **Expo Go para SDK 57**. Si la Play Store te da una versión más nueva y al abrir el proyecto dice
  "incompatible", descarga la de SDK 57 desde https://expo.dev/go (elige Android, SDK 57).
- [ ] 2. Abre Expo Go e inicia sesión con tu cuenta de Expo (Expo Go ahora la pide).
- [ ] 3. En la computadora, abre PowerShell en la carpeta del proyecto:

```powershell
cd "C:\Users\Diego\Documents\UNI\CUATRIMESTRE_10\Desarrollo Movil\nutritrack-mobile"
```

- [ ] 4. Solo la primera vez (o si cambió `package.json`), instala dependencias:

```powershell
npm install
```

  Si falla con `ECONNRESET` (la red de la universidad bloquea npm), activa tu VPN o usa el espejo oficial:

```powershell
npm install --registry https://registry.yarnpkg.com/
```

- [ ] 5. Arranca el servidor:

```powershell
npx expo start --tunnel --clear
```

  - `--tunnel`: crea un enlace por internet (ngrok). Sirve cuando la computadora y el teléfono no se "ven" en la
    misma red, como en la universidad.
  - `--clear`: borra la caché de Metro (el empaquetador). Úsalo cuando algo se ve raro o cambiaste el `.env`.
  - En casa, con el teléfono y la compu en el mismo Wi-Fi, basta con `npx expo start`.

- [ ] 6. Escanea el código QR con la cámara del teléfono (o desde Expo Go > "Scan QR code").
- [ ] 7. Para cerrar el servidor: `Ctrl + C` en PowerShell.

Lo que **no funciona en Expo Go** (es normal, sí funciona en el APK): podómetro del sistema en Android
(se usa el acelerómetro en su lugar) y notificaciones push remotas.

Para la versión web: `npx expo start --web`.

---

## Parte 2. Firebase (solo falta pegar las reglas)

Ya tienes proyecto, Authentication y Firestore funcionando. Solo falta esto:

- [ ] 1. Entra a https://console.firebase.google.com y abre tu proyecto `nutritrack-...`.
- [ ] 2. Menú izquierdo: **Compilación > Firestore Database**. Pestaña **Reglas**.
- [ ] 3. Borra todo lo que haya, pega esto y pulsa **Publicar**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /backups/{uid} {
      allow read, delete: if request.auth != null && request.auth.uid == uid;
      allow create, update: if request.auth != null && request.auth.uid == uid
        && request.resource.data.payload is string
        && request.resource.data.payload.size() < 900000;
    }
    match /photos/{uid} {
      allow read, delete: if request.auth != null && request.auth.uid == uid;
      allow create, update: if request.auth != null && request.auth.uid == uid
        && request.resource.data.contentType == 'image/jpeg'
        && request.resource.data.data is string
        && request.resource.data.data.size() < 300000;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

Qué significan: cada usuario solo puede leer y escribir **sus propios** documentos (`uid`), con límite de tamaño;
todo lo demás está cerrado. Esto va en el documento como mecanismo de seguridad.

- [ ] 4. **No** entres a **Storage** ni actives el plan **Blaze**. Ahí es donde pide tarjeta y no se necesita.

Comprobación: en la app, Perfil > "Nube, recordatorios y analítica" > "Respaldar ahora" y "Subir foto de perfil a la nube"
deben decir que se guardó.

---

## Parte 3. Google Analytics 4 y Google Maps (ya resuelto)

- GA4: ya tienes `G-...` y el secreto en el `.env`. Para verlo: https://analytics.google.com > Informes > **Tiempo real**
  mientras usas la app.
- Google Maps: **no hagas nada más**. Sin tarjeta, Google no da clave del SDK de mapas. La app muestra los lugares cercanos
  (de OpenStreetMap) y los botones "Ir" y "Buscar en Google Maps" abren la app de Google Maps. En Expo Go el mapa
  interactivo sí aparece porque Expo Go trae su propia clave; en el APK se ve la lista en su lugar.

---

## Parte 4. Generar el APK con EAS (lo que se entrega)

EAS compila el APK en los servidores de Expo. El plan gratuito alcanza.

### 4.1 Entrar a tu cuenta de Expo

Si `eas login` dice "Your username, email, or password was incorrect", casi siempre es porque la cuenta se creó con
**"Continuar con Google" o GitHub** y no tiene contraseña. Usa la opción A (no necesita contraseña).

**Opción A (recomendada): token de acceso**

- [ ] 1. En el navegador entra a https://expo.dev/login y entra como lo hiciste la primera vez (con Google si así fue).
  Si nunca creaste cuenta, créala en https://expo.dev/signup.
- [ ] 2. Arriba a la derecha, tu avatar > **Account settings > Access tokens > Create token**. Nombre: `pc-diego`.
  Copia el token (solo se muestra una vez).
- [ ] 3. En PowerShell, en la carpeta del proyecto, pega esto cambiando `TU_TOKEN`:

```powershell
$env:EXPO_TOKEN = "TU_TOKEN"
```

- [ ] 4. Comprueba que ya entraste (debe mostrar tu usuario):

```powershell
npx eas-cli@latest whoami
```

  El token dura mientras esa ventana de PowerShell siga abierta. Si la cierras, repite el paso 3.

**Opción B: contraseña**

- [ ] 1. En https://expo.dev/login pulsa **Forgot password?** y crea una contraseña nueva con el correo de tu cuenta.
- [ ] 2. `npx eas-cli@latest login` y escribe tu usuario o correo y la contraseña nueva.

### 4.2 Ligar el proyecto y subir las claves

- [ ] 1. Liga el proyecto a tu cuenta. Responde **Y** (sí) si pregunta si crea el proyecto:

```powershell
npx eas-cli@latest init
```

  Esto agrega un `projectId` a `app.json`. No es secreto.

- [ ] 2. Sube las claves a EAS (el `.env` no viaja al build; estas variables lo sustituyen). Cambia `TU_VALOR` por el
  valor que tienes en tu `.env`:

```powershell
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_FIREBASE_API_KEY --value "TU_VALOR" --visibility sensitive
```

```powershell
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_FIREBASE_PROJECT_ID --value "TU_VALOR" --visibility plaintext
```

```powershell
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_GA_MEASUREMENT_ID --value "TU_VALOR" --visibility plaintext
```

```powershell
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_GA_API_SECRET --value "TU_VALOR" --visibility sensitive
```

### 4.3 Compilar e instalar

- [ ] 1. Lanza el build:

```powershell
npx eas-cli@latest build -p android --profile preview
```

  Preguntas que puede hacer y qué contestar:
  - "Generate a new Android Keystore?" -> **Y** (EAS guarda la llave de firma por ti).
  - "Would you like to automatically create an EAS project?" -> **Y**.

- [ ] 2. Espera 10 a 20 minutos. Al final la terminal muestra un enlace `https://expo.dev/accounts/.../builds/...`
  y un QR. **Guarda ese enlace: es el "enlace del build" que pide el documento.**
- [ ] 3. En el teléfono abre el enlace (o escanea el QR), pulsa **Install** y abre el `.apk` descargado.
  Android pedirá permitir "Instalar apps desconocidas" para el navegador: actívalo.
- [ ] 4. Llena la tabla de pruebas PI-01 a PI-15 de `docs/PRUEBAS_Y_SEGURIDAD.md` con el modelo de tu teléfono
  y la versión de Android (Ajustes > Acerca del teléfono).

Las advertencias `npm warn deprecated ...` que salen al instalar eas-cli son normales y no afectan.

---

## Parte 5 (opcional). Push remoto con FCM

Solo si quieres probar "Enviar push de prueba" en el APK. Es gratis, pero son más pasos; los recordatorios locales
funcionan sin esto.

- [ ] 1. Firebase > engrane > **Configuración del proyecto > General > Agregar app > Android**.
  Paquete: `com.nutritrack.mobile`. Descarga `google-services.json` y ponlo en la raíz del proyecto
  (está en `.gitignore`, no se sube).
- [ ] 2. Súbelo a EAS:

```powershell
npx eas-cli@latest env:create --environment preview --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json --visibility secret
```

- [ ] 3. Firebase > **Configuración del proyecto > Cuentas de servicio > Generar nueva clave privada**. Guarda el JSON
  **fuera** del proyecto.
- [ ] 4. `npx eas-cli@latest credentials -p android` > Google Service Account > Push Notifications (FCM V1) >
  Upload a new service account key > elige ese JSON.
- [ ] 5. Vuelve a correr el build de la Parte 4.3.

---

## Parte 6 (opcional). CI/CD en GitHub

Ya está configurado en `.github/workflows/eas-build.yml`:

- Cada push o PR a `master` o `develop` corre `expo lint` (CI).
- Cada tag `v*` (por ejemplo `v1.0.0`) manda a compilar el APK en EAS (CD).

Para que el paso del APK funcione:

- [ ] 1. Usa el mismo tipo de token de la Parte 4.1 (puedes crear otro llamado `github`).
- [ ] 2. GitHub > repositorio `nutritrack-mobile` > **Settings > Secrets and variables > Actions > New repository secret**.
  Nombre: `EXPO_TOKEN`. Valor: el token.

## GitFlow del repositorio

- `master`: versiones entregadas, con tag (`v1.0.0`).
- `develop`: integración de cambios.
- `feature/...` o `fix/...`: se crean desde `develop` y regresan por Pull Request.
