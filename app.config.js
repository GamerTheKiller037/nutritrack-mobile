// Extiende app.json: inyecta la clave de Google Maps (Android) desde variables de entorno.
module.exports = ({ config }) => {
  const mapsKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;
  if (!mapsKey) return config;
  return {
    ...config,
    android: {
      ...config.android,
      config: { ...(config.android && config.android.config), googleMaps: { apiKey: mapsKey } },
    },
  };
};
