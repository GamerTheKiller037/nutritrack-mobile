export const NOTICE_VERSION = '1.2';
export const NOTICE_UPDATED = '1 de diciembre de 2026';

export const NOTICE_SECTIONS = [
  {
    title: '1. Responsable del tratamiento',
    body: 'NutriTrack Mobile, desarrollada por Diego Alberto Rodríguez Vázquez, con domicilio en Aguascalientes, Aguascalientes, México, es responsable del tratamiento de tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP).',
  },
  {
    title: '2. Datos personales que recabamos',
    body: 'Datos de identificación: nombre y correo electrónico.\n\nDatos sensibles de salud: sexo, edad, peso, estatura, nivel de actividad, objetivo (perder grasa, mantener o ganar músculo) y registros de alimentación.\n\nDatos del dispositivo: pasos y movimiento (sensores) y, de forma opcional, foto de perfil, notas de voz, ubicación y contactos, solo cuando tú lo solicitas y concedes el permiso. Las notas de voz se quedan en tu teléfono. Los SMS y llamadas se hacen con las apps del sistema y tú confirmas cada envío o llamada.',
  },
  {
    title: '3. Finalidades',
    body: 'Usamos tus datos para crear y gestionar tu cuenta, calcular tu requerimiento calórico y de macronutrientes, mostrar tus estadísticas y permitirte compartir tu avance. No utilizamos tus datos para fines publicitarios ni de mercadotecnia.',
  },
  {
    title: '4. Transferencias y servicios de terceros',
    body: 'No vendemos ni cedemos tus datos. Para ofrecerte funciones opcionales utilizamos estos proveedores mediante conexión HTTPS:\n\n- Google Firebase (autenticación y base de datos Cloud Firestore): solo si usas "Respaldo en la nube". Se envían tu correo, perfil físico, registros de alimentos y, si lo eliges, tu foto de perfil reducida.\n- Google Analytics: eventos anónimos de uso (pantallas visitadas, alimentos agregados). Nunca incluyen nombre, correo ni datos de salud. Puedes desactivarlo en Perfil > Nube y avisos.\n- Google Maps y OpenStreetMap: tu ubicación aproximada se envía solo cuando abres la pestaña Mapa, para mostrar lugares cercanos.\n- Open Food Facts: únicamente el código de barras que escaneas.\n- Expo Push Service: token del dispositivo para notificaciones de prueba.\n\nTus contactos se leen solo en memoria y no se almacenan.',
  },
  {
    title: '5. Medidas de seguridad',
    body: 'Tu contraseña nunca se guarda en texto plano: se almacena con hash y sal únicos. La sesión y los tokens de la nube se guardan en el almacenamiento seguro del dispositivo (Keychain / Keystore). Las consultas a la base de datos son parametrizadas y todas las entradas, incluidos los datos descargados de la nube, se validan.',
  },
  {
    title: '6. Derechos ARCO y revocación',
    body: 'Puedes Acceder a tus datos (opción "Exportar mis datos"), Rectificarlos (editando tu perfil), Cancelarlos (opción "Eliminar mi cuenta y datos", que también borra la copia en la nube) y Oponerte a su tratamiento. También puedes revocar tu consentimiento eliminando tu cuenta desde la sección Perfil. Todo se ejecuta dentro de la aplicación.',
  },
  {
    title: '7. Cambios al aviso',
    body: 'Cualquier modificación a este aviso se notificará dentro de la aplicación y se solicitará nuevamente tu consentimiento cuando corresponda.',
  },
];
