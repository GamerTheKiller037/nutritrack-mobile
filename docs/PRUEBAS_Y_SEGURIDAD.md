# Pruebas realizadas y mecanismos de seguridad

## 1. Pruebas automáticas y de compilación (1 de diciembre de 2026)

| Prueba | Herramienta | Resultado |
|---|---|---|
| Dependencias compatibles con el SDK | `npx expo install --check` | Sin pendientes (Expo SDK 57.0.34, React Native 0.86.3) |
| Diagnóstico del proyecto | `npx expo-doctor` | 21/21 verificaciones correctas |
| Análisis estático | `npx expo lint` | 0 errores (6 advertencias de estilo) |
| Compilación del bundle Android | `npx expo export --platform android` | Bundle Hermes generado (5 MB) sin errores |
| Consola en web | Navegador, `npx expo start --web` | Sin errores tras navegar por todas las pestañas |

Errores corregidos durante las pruebas:

- `package.json` no declaraba `expo`, `react`, `react-native` ni `main`, por eso la app no abría en Expo Go.
- `ScannerScreen` usaba `FRAME_W` sin importarlo (la pantalla del escáner se cerraba al abrirse).
- Anillo de progreso: advertencias del DOM en web (`collapsable`, `transform-origin`). Se reescribió sin `createAnimatedComponent` sobre SVG.
- Dependencia duplicada de `expo-asset`/`expo-constants` (podía romper el build nativo).
- En web, `Alert.alert` no muestra nada: eliminar cuenta y restaurar respaldo ahora usan `window.confirm`.

## 2. Pruebas funcionales en web (localhost)

Cuenta de prueba local: `prueba@nutritrack.test` (solo para pruebas).

| ID | Caso | Resultado esperado | Resultado |
|---|---|---|---|
| PW-01 | Registro con consentimientos | Entra al Diario | Correcto |
| PW-02 | Agregar alimento (pechuga 100 g a Cena) | Diario muestra 165 kcal y macros | Correcto |
| PW-03 | Pestañas Alimentos, Actividad, Mapa, Contactos, Perfil | Se muestran sin errores | Correcto |
| PW-04 | Mapa con ubicación (Aguascalientes) | Lista de gimnasios desde OpenStreetMap | Correcto (3 resultados) |
| PW-05 | Respaldo en la nube | Documento `backups/{uid}` en Firestore (HTTP 200) | Correcto |
| PW-06 | Eliminar cuenta en web | Pide confirmación antes de borrar | Correcto |
| PW-07 | Login con `' OR 1=1 --` / `x' OR '1'='1` | "Correo o contraseña incorrectos." | Correcto |
| PW-08 | Analítica GA4 | Petición a `mp/collect` (HTTP 204) | Correcto |

## 3. Pruebas en el APK (llenar en el teléfono)

Dispositivo: ____________ Android ____ Build EAS: ____________________

| ID | Caso | Pasos | Esperado | Resultado |
|---|---|---|---|---|
| PI-01 | Instalación | Descargar APK de EAS e instalar | Abre la pantalla de inicio de sesión | |
| PI-02 | Registro y sesión | Crear cuenta, cerrar app, volver a abrir | La sesión se mantiene | |
| PI-03 | Cámara | Perfil > Cámara | Pide permiso y guarda la foto | |
| PI-04 | Galería / almacenamiento | Perfil > Galería | Pide permiso y guarda la foto | |
| PI-05 | Escáner | Alimentos > icono escáner > código de barras | Encuentra el producto (Open Food Facts) | |
| PI-06 | Micrófono | Actividad > Grabar nota > Detener > Reproducir | Pide permiso, graba y reproduce | |
| PI-07 | GPS | Mapa | Pide permiso y muestra lugares cercanos | |
| PI-08 | Contactos | Contactos > Cargar mis contactos | Pide permiso y lista contactos | |
| PI-09 | SMS | Contactos > SMS | Abre Mensajes con el texto listo | |
| PI-10 | Llamadas | Contactos > Llamar | Abre el marcador con el número | |
| PI-11 | Sensores y pasos | Actividad > Iniciar sensores, caminar | Suben los pasos y se guardan por día | |
| PI-12 | Notificaciones | Perfil > Nube > Recordatorios | Pide permiso y programa avisos | |
| PI-13 | Respaldo en la nube | Nube > Respaldar y Restaurar | Se guarda y se restaura | |
| PI-14 | Foto en la nube | Nube > Subir foto / Recuperar foto | Se sube y se recupera | |
| PI-15 | Eliminar cuenta | Perfil > Eliminar mi cuenta | Pide confirmación y borra todo | |

## 4. Mecanismos de seguridad

| Principio | Implementación |
|---|---|
| Validación de entradas | `utils/validators.js`: listas blancas con regex, longitudes máximas, rangos numéricos, `cleanText`. Teléfonos validados (`^\+?[0-9]{7,15}$`) antes de SMS o llamada. |
| Prevención de inyección SQL | Todas las consultas de SQLite son parametrizadas (`?`), incluida la nueva tabla `daily_steps`. Las únicas sentencias sin parámetros son el esquema estático. |
| Contraseñas | Sal aleatoria + SHA-256 iterado; comparación en tiempo constante (`safeEqual`). |
| Sesiones | Token aleatorio de 32 bytes; en la BD solo se guarda su hash; expira a los 7 días; se guarda en SecureStore (Keychain/Keystore). |
| Fuerza bruta | 5 intentos fallidos = bloqueo de 60 s. |
| Enumeración de usuarios | Mensaje genérico y tiempo de respuesta igualado. |
| Autorización | Cada consulta filtra por `user_id`. En la nube, reglas de Firestore por `uid` y límites de tamaño (`docs/CONFIGURACION_NUBE.md`). |
| Datos externos no confiables | Respaldos de la nube, Open Food Facts, Google Places y OpenStreetMap se validan, se limpian y se acotan antes de usarse. La foto descargada se valida como base64 JPEG. |
| Comunicaciones | Solo HTTPS, con tiempo límite (`AbortController`). |
| Secretos | `.env`, `google-services.json`, claves de cuenta de servicio, keystores y builds están en `.gitignore`. Las claves del APK van en variables de entorno de EAS, no en `eas.json`. Se revisó el historial de git: no contiene claves. |
| Claves públicas del cliente | Las `EXPO_PUBLIC_*` se protegen con restricciones de API/paquete en Google Cloud y reglas de Firestore. |
| Permisos mínimos | Llamadas con intent `tel:` (sin `CALL_PHONE`) y SMS con el compositor del sistema (sin `SEND_SMS`): el usuario confirma cada acción. Cada permiso se pide solo al usar la función. |
| Privacidad (LFPDPPP) | Aviso de privacidad v1.2, consentimiento expreso para datos sensibles, derechos ARCO (exportar y eliminar). Analítica anónima y desactivable. Notas de voz y contactos no salen del teléfono. |
| CI | GitHub Actions corre `expo lint` en cada push o PR; el APK se genera en EAS al publicar un tag `v*`. |
