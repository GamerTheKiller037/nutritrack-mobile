import { ENV, mapsConfigured } from '../config/env';
import { AppError } from '../utils/errors';
import { cleanText } from '../utils/validators';

export const PLACE_TYPES = [
  { key: 'gym', label: 'Gimnasios', query: 'gimnasio' },
  { key: 'park', label: 'Parques', query: 'parque' },
  { key: 'supermarket', label: 'Supermercados', query: 'supermercado' },
  { key: 'restaurant', label: 'Restaurantes', query: 'restaurante saludable' },
];

const validCoords = ({ latitude, longitude }) => Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;

export async function searchNearby({ latitude, longitude, type }) {
  if (!mapsConfigured) throw new AppError('Falta la clave de Google Maps (.env).');
  if (!PLACE_TYPES.some((t) => t.key === type) || !validCoords({ latitude, longitude })) {
    throw new AppError('Búsqueda no válida.');
  }
  const res = await fetch('https://places.googleapis.com/v1/places:searchNearby', {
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
