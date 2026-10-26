const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Permitir que Metro resuelva archivos .wasm (expo-sqlite en web)
config.resolver.assetExts.push('wasm');

// expo-sqlite en web usa SharedArrayBuffer: requiere estos encabezados
config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  return middleware(req, res, next);
};

module.exports = config;
