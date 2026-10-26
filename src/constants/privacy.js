export const NOTICE_VERSION = '1.0';
export const NOTICE_UPDATED = '17 de octubre de 2026';

// NOTA: sustituye [NOMBRE DEL EQUIPO] por los datos reales de tu proyecto.
export const NOTICE_SECTIONS = [
  {
    title: '1. Responsable del tratamiento',
    body: 'NutriTrack Mobile, desarrollada por [NOMBRE DEL EQUIPO] con domicilio en Guadalajara, Jalisco, México, es responsable del tratamiento de tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP).',
  },
  {
    title: '2. Datos personales que recabamos',
    body: 'Datos de identificación: nombre y correo electrónico.\n\nDatos sensibles de salud: sexo, edad, peso, estatura, nivel de actividad, objetivo (perder grasa, mantener o ganar músculo) y registros de alimentación.\n\nDatos del dispositivo: pasos y movimiento (sensores) y, de forma opcional, foto de perfil, ubicación y contactos, solo cuando tú lo solicitas y concedes el permiso.',
  },
  {
    title: '3. Finalidades',
    body: 'Usamos tus datos para crear y gestionar tu cuenta, calcular tu requerimiento calórico y de macronutrientes, mostrar tus estadísticas y permitirte compartir tu avance. No utilizamos tus datos para fines publicitarios ni de mercadotecnia.',
  },
  {
    title: '4. Transferencias',
    body: 'No transferimos tus datos personales a terceros. Al escanear un código de barras se envía únicamente ese código (no tus datos) al servicio público Open Food Facts, mediante conexión HTTPS, para consultar la información nutricional del producto. Tus contactos se leen solo en memoria y no se almacenan.',
  },
  {
    title: '5. Medidas de seguridad',
    body: 'Tu contraseña nunca se guarda en texto plano: se almacena con hash y sal únicos. La sesión se guarda en el almacenamiento seguro del dispositivo (Keychain / Keystore). Las consultas a la base de datos son parametrizadas y todas las entradas se validan.',
  },
  {
    title: '6. Derechos ARCO y revocación',
    body: 'Puedes Acceder a tus datos (opción "Exportar mis datos"), Rectificarlos (editando tu perfil), Cancelarlos (opción "Eliminar mi cuenta y datos") y Oponerte a su tratamiento. También puedes revocar tu consentimiento eliminando tu cuenta desde la sección Perfil. Todo se ejecuta dentro de la aplicación.',
  },
  {
    title: '7. Cambios al aviso',
    body: 'Cualquier modificación a este aviso se notificará dentro de la aplicación y se solicitará nuevamente tu consentimiento cuando corresponda.',
  },
];
