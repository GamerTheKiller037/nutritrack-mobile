# Guion del video: NutriTrack Mobile (en inglés)

La rúbrica pide el video **en inglés**. Lo que dices está en **negritas con comillas** (en inglés, para leer). Lo que haces en pantalla está en español, en la línea "Mostrar".
Duración aproximada: 7 a 8 minutos.

**Cómo grabar (Poco F8 Pro, HyperOS)**
1. Ajustes > Funciones adicionales (o "Herramientas") > Grabadora de pantalla. Activa "Grabar sonido" con fuente **Micrófono**, calidad 1080p y 30 FPS. Si quieres, activa "Mostrar toques".
2. Desliza el panel de control desde la esquina superior derecha y toca "Grabadora de pantalla" (si no está, toca el lápiz para agregarla). Toca el botón rojo para empezar.
3. Habla cerca del celular, en un lugar callado. Para terminar, toca el botón rojo flotante. El video queda en la Galería (álbum "Grabaciones de pantalla").
4. Las partes de GitHub y Firebase (pasos 6 y 13) son en la laptop: grábalas con la Barra de juegos de Windows (Win + Alt + R para iniciar y detener; queda en Videos > Capturas) o usa capturas de pantalla. Si no quieres unir videos, puedes saltarte esas tomas y solo decir el texto.
5. Si te equivocas, no pasa nada: pausa, repite la frase y recorta después en el editor de la Galería, o graba por partes y únelas en CapCut.

**Antes de grabar**
- Instala el APK más reciente y crea una cuenta de prueba nueva (o ten una lista).
- Ten internet y GPS encendidos.
- Ten a la mano un producto con código de barras (una botella o un paquete de galletas).
- Ten al menos un contacto guardado en el teléfono.
- Opcional: deja abierto GitHub (repo y ramas) y Firebase (Firestore) en la computadora para mostrarlos al final.

---

## 1. Introducción (30 s)
Mostrar: la pantalla de inicio de sesión de la app.

**"Hello, my name is Diego Alberto Rodríguez Vázquez, and this is NutriTrack Mobile, my final project for Mobile Development. NutriTrack is a nutrition tracking app built with React Native and Expo. It calculates your daily calorie needs, lets you log meals and macronutrients, and uses native phone features, third-party APIs and cloud services."**

## 2. Registro y aviso de privacidad (50 s)
Mostrar:
1. Toca "Crear cuenta".
2. Abre el aviso de privacidad y desplázate un poco. Regresa.
3. Llena nombre, correo y contraseña. Marca las dos casillas de consentimiento y registra la cuenta.

**"First, I create an account. The app shows a privacy notice according to Mexican data protection law, and asks for explicit consent before saving sensitive health data. The password must have at least eight characters, with uppercase, lowercase and numbers. Passwords are never stored in plain text: they are hashed with a salt."**

## 3. Perfil y cálculo de calorías (40 s)
Mostrar: llena edad, peso, estatura, sexo, nivel de actividad y meta. Guarda y muestra el resultado de calorías.

**"Next, I complete my profile. With my age, weight, height and activity level, the app calculates my basal metabolic rate with the Mifflin-St Jeor formula, and my total daily energy expenditure. That becomes my daily calorie goal, split into protein, carbs and fat."**

## 4. Diario y registro de comidas (50 s)
Mostrar:
1. Ve al Diario. Muestra el anillo de progreso.
2. Agrega un alimento de la lista y uno escrito a mano.
3. Borra un registro.

**"This is the daily diary. The ring shows how many calories I have left today. I can add food from the catalog or create a custom food. All this data is stored locally in a SQLite database on the phone, and every query uses parameters, so it is protected against SQL injection."**

## 5. Cámara y escáner de código de barras (50 s)
Mostrar:
1. Abre el escáner. Acepta el permiso de cámara si aparece.
2. Escanea el producto. Muestra los datos nutricionales que aparecen.

**"Here is the first native permission: the camera. I scan a product barcode, and the app queries the Open Food Facts API, a free third-party API, to get the product's nutrition facts. The app asks for permission only when it is needed."**

## 6. Galería, foto de perfil y nube (50 s)
Mostrar:
1. En Perfil, cambia la foto eligiendo una imagen de la galería.
2. En Perfil toca "Nube, recordatorios y analítica" y luego "Respaldar ahora". Si quieres, muestra Firestore en la computadora con el documento creado.

**"Now the storage permission. I pick a profile picture from the gallery. The photo is compressed and uploaded to the cloud. For cloud services I use Firebase: Firebase Authentication for the cloud account, Cloud Firestore to back up my diary, and Firestore again to store my profile photo. I can back up and restore my data at any time."**

## 7. Micrófono: nota de voz (30 s)
Mostrar: en la pantalla Actividad, graba una nota de voz corta, detenla y reprodúcela.

**"The microphone permission is used to record voice notes about my meals. I record a short note and play it back."**

## 8. Sensores: pasos y movimiento (40 s)
Mostrar: pantalla Actividad. Camina unos pasos con el teléfono en la mano y muestra que el contador sube. Muestra el acelerómetro y el giroscopio moviendo el teléfono.

**"This screen uses the phone's sensors. The pedometer counts my steps per day, and the accelerometer and gyroscope detect movement in real time. Steps are saved by day, so I can see my history."**

## 9. GPS y mapa (50 s)
Mostrar:
1. Abre Mapa. Acepta el permiso de ubicación.
2. Cambia entre gimnasios, parques y lugares para comer. Toca un lugar y luego "Ir".

**"Next is the location permission. The map shows gyms, parks and healthy places near me. The places come from the OpenStreetMap API, and the Go button opens directions in Google Maps. If GPS is off or slow, the app never freezes: it shows a message with a retry button."**

## 10. Contactos, SMS y llamadas (50 s)
Mostrar:
1. Abre Contactos y acepta el permiso.
2. En un contacto toca "SMS". Muestra que se abre el mensaje con tu resumen. No es necesario enviarlo.
3. Regresa y toca "Llamar" para que se abra el marcador. Cuelga sin llamar.

**"The last group of permissions: contacts, SMS and phone calls. I choose a contact from my phone, and I can share my daily progress by text message or call them directly from the app."**

## 11. Notificaciones y analítica (30 s)
Mostrar: en Perfil toca "Nube, recordatorios y analítica" y activa "Recordatorios de comidas" (acepta el permiso de notificaciones).

**"The app also uses push notifications through the Expo push service, to remind me to log my meals and drink water. And it sends anonymous usage events to Google Analytics 4, so I can measure which features are used most."**

## 12. Seguridad (50 s)
Mostrar:
1. Cierra sesión (Perfil > Cerrar sesión). En inicio de sesión, escribe en el correo: `' OR 1=1 --` e intenta entrar. Muestra el mensaje de error.
2. Vuelve a entrar con tu cuenta. En Crear cuenta o en el nombre de un alimento escribe `<script>alert(1)</script>` y muestra que se rechaza o se guarda solo como texto.

**"Security was a priority. Every input is validated with whitelists and length limits. Here I try a SQL injection attack in the login form, and the app rejects it. Here I try a script injection, and it is treated as plain text. API keys are not in the source code: they are stored as environment variables in EAS. And if an unexpected error happens, the app shows a recovery screen instead of crashing."**

## 13. Repositorio y versiones (30 s)
Mostrar (en la computadora): el repositorio en GitHub, las ramas `master` y `develop`, los tags `v1.0.0` y `v1.1.0`, y la sección Releases con el APK.

**"The code is on GitHub. I used GitFlow, with a master branch for releases and a develop branch for daily work, and I tagged each release. The Android APK was built in the cloud with EAS Build and is published as a GitHub release."**

## 14. Cierre (20 s)
Mostrar: regresa al Diario de la app.

**"To sum up, NutriTrack uses seven native permissions, four third-party APIs (Open Food Facts, OpenStreetMap, Google Maps and Google Analytics) and four cloud services (Firebase Authentication, Cloud Firestore, Expo push notifications and EAS Build). Thank you for watching."**
