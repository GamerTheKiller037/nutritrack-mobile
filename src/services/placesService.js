import { ENV, mapsConfigured } from '../config/env';
import { AppError } from '../utils/errors';
import { cleanText } from '../utils/validators';

export const PLACE_TYPES = [
  { key: 'gym', label: 'Gimnasios', query: 'gimnasio', osm: 'nwr["leisure"="fitness_centre"]' },
  { key: 'park', label: 'Parques', query: 'parque', osm: 'nwr["leisure"="park"]["name"]' },
  { key: 'supermarket', label: 'Supermercados', query: 'supermercado', osm: 'nwr["shop"="supermarket"]' },
  { key: 'restaurant', label: 'Restaurantes', query: 'restaurante saludable', osm: 'nwr["amenity"="restaurant"]' },
];

const validCoords = ({ latitude, longitude }) => Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;

// Distancia aproximada (Haversine) para ordenar resultados de OpenStreetMap
function distance(a, b) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function fetchWithTimeout(url, options, ms = 12000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Búsqueda de lugares cercanos.
 * 1) Google Places API (New) si hay clave y la cuenta de Google Cloud tiene facturación.
 * 2) Alternativa gratuita sin clave: OpenStreetMap (Overpass API). Los lugares se muestran
 *    igualmente sobre Google Maps y las rutas se abren con Google Maps URLs.
 */
export async function searchNearby({ latitude, longitude, type }) {
  const t = PLACE_TYPES.find((x) => x.key === type);
  if (!t || !validCoords({ latitude, longitude })) throw new AppError('Búsqueda no válida.');
  if (mapsConfigured) {
    try {
      return { source: 'Google Places', places: await searchGooglePlaces({ latitude, longitude, type }) };
    } catch (e) {
      // Sin facturación o API deshabilitada: se usa la alternativa gratuita
    }
  }
  return { source: 'OpenStreetMap', places: await searchOsm({ latitude, longitude }, t) };
}

const OVERPASS_SERVERS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

function withTimeout(promise, ms) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('timeout')), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

async function queryOverpass(url, query) {
  const attempt = (async () => {
    const res = await fetchWithTimeout(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
          'User-Agent': 'NutriTrackMobile/1.0 (proyecto escolar)',
        },
        body: `data=${encodeURIComponent(query)}`,
      },
      12000
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data?.elements)) throw new Error('respuesta inválida');
    return data;
  })();
  return withTimeout(attempt, 14000);
}

// Devuelve el primer resultado exitoso o null si todos fallan (sin depender de Promise.any)
function firstSuccessful(tasks) {
  return new Promise((resolve) => {
    let pending = tasks.length;
    tasks.forEach((task) => {
      task()
        .then((value) => resolve(value))
        .catch(() => {
          pending -= 1;
          if (pending === 0) resolve(null);
        });
    });
  });
}

async function searchOsm(center, t) {
  const lat = Number(center.latitude).toFixed(6);
  const lon = Number(center.longitude).toFixed(6);
  const query = `[out:json][timeout:10];${t.osm}(around:3000,${lat},${lon});out center 30;`;
  // Servidores públicos de Overpass consultados en paralelo: gana el primero que responda.
  // Cada intento (conexión + lectura) tiene tiempo límite, así nunca se queda cargando.
  const json = await firstSuccessful(OVERPASS_SERVERS.map((url) => () => queryOverpass(url, query)));
  if (!json) throw new AppError('No se pudieron consultar lugares cercanos. Revisa tu conexión e intenta de nuevo.');
  return (json.elements || [])
    .map((el) => {
      const latitude = el.lat ?? el.center?.lat;
      const longitude = el.lon ?? el.center?.lon;
      const tags = el.tags || {};
      const street = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(' ');
      return {
        id: `${el.type}-${el.id}`,
        name: cleanText(tags.name, 80) || t.label.slice(0, -1),
        address: cleanText(street || tags['addr:city'] || '', 120),
        latitude,
        longitude,
        rating: null,
      };
    })
    .filter((p) => typeof p.latitude === 'number' && typeof p.longitude === 'number' && validCoords(p))
    .sort((a, b) => distance(center, a) - distance(center, b))
    .slice(0, 12);
}

async function searchGooglePlaces({ latitude, longitude, type }) {
  const res = await fetchWithTimeout('https://places.googleapis.com/v1/places:searchNearby', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': ENV.googleMapsKey,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.rating',
    },
    body: JSON.stringify({
      includedTypes: [type],
      maxResultCount: 12,
      rankPreference: 'DISTANCE',
      locationRestriction: { circle: { center: { latitude, longitude }, radius: 3000 } },
    }),
  });
  if (!res.ok) throw new AppError('Google Places rechazó la consulta. Revisa que la API esté habilitada y con facturación.');
  const json = await res.json();
  return (json.places || [])
    .filter((p) => p.location && validCoords(p.location))
    .map((p) => ({
      id: String(p.id),
      name: cleanText(p.displayName?.text, 80) || 'Lugar',
      address: cleanText(p.formattedAddress, 120),
      latitude: p.location.latitude,
      longitude: p.location.longitude,
      rating: typeof p.rating === 'number' ? p.rating : null,
    }));
}

export const mapsSearchUrl = (query, { latitude, longitude }) =>
  `https://www.google.com/maps/search/${encodeURIComponent(query)}/@${latitude},${longitude},14z`;

export const mapsDirectionsUrl = (latitude, longitude) =>
  `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
