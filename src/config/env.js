// Las variables EXPO_PUBLIC_* se leen del archivo .env (o de eas.json en el build).
// Deben referenciarse literalmente para que Expo las incruste en el bundle.
export const ENV = {
  firebaseApiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  firebaseProjectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  firebaseBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  gaMeasurementId: process.env.EXPO_PUBLIC_GA_MEASUREMENT_ID || '',
  gaApiSecret: process.env.EXPO_PUBLIC_GA_API_SECRET || '',
  googleMapsKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY || '',
};

export const cloudConfigured = !!(ENV.firebaseApiKey && ENV.firebaseProjectId);
export const storageConfigured = cloudConfigured && !!ENV.firebaseBucket;
export const analyticsConfigured = !!(ENV.gaMeasurementId && ENV.gaApiSecret);
export const mapsConfigured = !!ENV.googleMapsKey;
