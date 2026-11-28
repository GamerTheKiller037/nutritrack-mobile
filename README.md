# NutriTrack Mobile

React Native + Expo. Control nutricional personal (BMR/TDEE, diario, macros, sensores).

## Instalación

```bash
npx expo install react-native-safe-area-context react-native-screens react-native-svg \
  @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs \
  lucide-react-native expo-sqlite expo-secure-store expo-crypto expo-status-bar \
  expo-camera expo-image-picker expo-contacts expo-sensors expo-location expo-haptics \
  expo-battery expo-network expo-device expo-local-authentication
npx expo start --tunnel -c
```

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
  screens/main/             Diario, Alimentos, Escáner, Actividad, Contactos, Perfil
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

## APIs de terceros (3) y servicios en la nube (6)

| Tipo | Elemento | Dónde está |
|---|---|---|
| API | Google Maps / Places | `services/placesService.js`, pestaña Mapa |
| API | Google Analytics 4 | `services/analyticsService.js` |
| API | Firebase (Auth, Firestore, Storage) | `services/cloud/*` |
| Servicio | Autenticación en la nube | `cloud/cloudAuth.js` (Firebase Auth) |
| Servicio | Base de datos en la nube | `cloud/cloudBackup.js` (Firestore) |
| Servicio | Almacenamiento en la nube | `cloud/cloudBackup.js` (Cloud Storage) |
| Servicio | Notificaciones | `services/notificationService.js` |
| Servicio | Análisis y monitoreo | Google Analytics |
| Servicio | CI/CD | `.github/workflows/eas-build.yml` + EAS Build |

Configuración paso a paso: `docs/CONFIGURACION_NUBE.md`.
