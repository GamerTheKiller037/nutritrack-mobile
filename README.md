# NutriTrack Mobile

React Native + Expo. Control nutricional personal (BMR/TDEE, diario, macros, sensores).

## Instalación y ejecución

Requisitos: Node.js 20 o superior y la app **Expo Go para SDK 57** en el teléfono
(si la tienda ya ofrece una versión más nueva, descarga la de SDK 57 desde https://expo.dev/go).

```bash
npm install
cp .env.example .env        # opcional: llena las claves (ver docs/CONFIGURACION_NUBE.md)
npx expo start --tunnel -c  # escanea el QR con Expo Go
npx expo start --web        # versión web
```

APK: `npx eas-cli@latest build -p android --profile preview` (las claves van en variables de EAS, no en el repo).

## Estructura

```
App.js                      Entrada: providers + navegación
src/
  theme/                    Colores, espaciado, tipografía
  constants/                Alimentos, opciones, texto del aviso de privacidad
  utils/                    validators, security (hash), nutrition, date, errors
  db/                       SQLite: esquema y helpers parametrizados
  services/                 Lógica de negocio (auth, perfil, entradas, permisos...)
  context/                  AuthContext, NutritionContext
  hooks/                    useMotionSensors, useShake
  components/               UI reutilizable + ui.styles.js
  navigation/               RootNavigator, MainTabs
  screens/auth/             Login, Registro, Aviso de Privacidad
  screens/main/             Diario, Alimentos, Escáner, Actividad, Mapa, Contactos, Perfil, Nube
```

## Mapa de seguridad (principios de codificación segura)

| Principio | Implementación |
|---|---|
| Validación de entradas | `utils/validators.js`: listas blancas (regex), longitudes máximas, rangos numéricos, `cleanText` |
| Protección de datos confidenciales | Contraseña con sal + hash SHA-256 iterado; sesión en SecureStore (Keychain/Keystore) |
| Prevención de inyección | Consultas preparadas con `?` en `db/database.js` y todos los servicios; entradas con formato inválido ni llegan a la BD |
| Autenticación y autorización | Login + token de sesión aleatorio (se guarda su hash); toda consulta filtra por `user_id` |
| Gestión de sesiones | Expiración a 7 días, cierre de sesión invalida el token |
| Fuerza bruta | 5 intentos fallidos => bloqueo de 60 s (persistente en BD) |
| Enumeración de usuarios | Mensaje genérico en login + tiempo de respuesta equilibrado |
| Comunicaciones seguras | Solo HTTPS (Open Food Facts), código de barras validado `^\d{8,14}$`, timeout |
| Terceros | Datos externos saneados y acotados antes de guardarse |
| Privacidad (LFPDPPP) | Aviso, consentimiento expreso separado para datos sensibles, ARCO (exportar/eliminar) |

## Pruebas de inyección sugeridas

- Login: `' OR 1=1 --` / `admin'; DROP TABLE users; --` => "Correo o contraseña incorrectos."
- Registro: nombre `Robert'); DROP TABLE users;--` => rechazado por validación.
- Buscador y registro manual: cualquier texto se trata como dato, nunca como SQL.

## Permisos nativos

| Permiso | Dónde se usa |
|---|---|
| Cámara | Foto de perfil y escáner de código de barras (Perfil, Alimentos) |
| Micrófono | Nota de voz con `expo-audio` (Actividad) |
| GPS / ubicación | Lugares cercanos (Mapa) y lectura de coordenadas (Actividad) |
| Almacenamiento / galería | Elegir foto de perfil (Perfil) |
| Contactos | Lista para invitar y compartir (Contactos) |
| SMS | Invitación con `expo-sms` (compositor del sistema, el usuario confirma) |
| Llamadas | Botón Llamar con intent `tel:` (marcador del sistema, sin `CALL_PHONE`) |
| Sensores | Podómetro, acelerómetro, giroscopio, magnetómetro, barómetro; pasos por día en SQLite |
| Otros | Biometría, notificaciones, vibración, batería, red, datos del dispositivo |

## APIs de terceros (3) y servicios en la nube

| Tipo | Elemento | Dónde está |
|---|---|---|
| API | Google Maps (mapa + Maps URLs; Places si hay facturación, si no OpenStreetMap) | `services/placesService.js`, pestaña Mapa |
| API | Google Analytics 4 | `services/analyticsService.js` |
| API | Firebase (Auth, Firestore) | `services/cloud/*` |
| Servicio | Autenticación en la nube | `cloud/cloudAuth.js` (Firebase Auth) |
| Servicio | Base de datos en la nube | `cloud/cloudBackup.js` (Firestore `backups/{uid}`) |
| Servicio | Almacenamiento en la nube | `cloud/cloudBackup.js` (foto reducida en Firestore `photos/{uid}`, plan gratuito) |
| Servicio | Notificaciones push | `services/notificationService.js` (Expo Push + FCM) |
| Servicio | Análisis y monitoreo | Google Analytics |
| Servicio | CI/CD | `.github/workflows/eas-build.yml` + EAS Build |

Configuración paso a paso: `docs/CONFIGURACION_NUBE.md`. Pruebas y seguridad: `docs/PRUEBAS_Y_SEGURIDAD.md`.
