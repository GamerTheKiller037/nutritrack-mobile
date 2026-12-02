// Extiende app.json con valores que NO deben estar en el repositorio:
// - Clave de Google Maps (Android) desde la variable EXPO_PUBLIC_GOOGLE_MAPS_KEY (.env o variables de EAS).
// - google-services.json (FCM para push) desde la variable de archivo GOOGLE_SERVICES_JSON de EAS,
//   o desde ./google-services.json en local (ignorado por git).
const fs = require('fs');
const path = require('path');

module.exports = ({ config }) => {
  const mapsKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;
  const localServices = path.join(__dirname, 'google-services.json');
  const googleServicesFile = process.env.GOOGLE_SERVICES_JSON || (fs.existsSync(localServices) ? './google-services.json' : undefined);

  const android = { ...config.android };
  if (mapsKey) android.config = { ...(android.config || {}), googleMaps: { apiKey: mapsKey } };
  if (googleServicesFile) android.googleServicesFile = googleServicesFile;

  return { ...config, android };
};
