import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { ExternalLink, Info, MapPin, Navigation } from 'lucide-react-native';
import Screen from '../../components/Screen';
import ScreenHeader from '../../components/ScreenHeader';
import Button from '../../components/Button';
import Chip from '../../components/Chip';
import EmptyState from '../../components/EmptyState';
import NearbyMap from '../../components/NearbyMap';
import ErrorBoundary from '../../components/ErrorBoundary';
import PressableScale from '../../components/PressableScale';
import { PLACE_TYPES, mapsDirectionsUrl, mapsSearchUrl, searchNearby } from '../../services/placesService';
import { track } from '../../services/analyticsService';
import { toMessage } from '../../utils/errors';
import { mapsConfigured } from '../../config/env';

// Ubicación de ejemplo (centro de Aguascalientes) por si el GPS no responde
const SAMPLE_COORDS = { latitude: 21.8818, longitude: -102.2916 };

function withTimeout(promise, ms) {
  return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);
}
import { colors } from '../../theme';
import { styles as s } from './MapScreen.styles';

export default function MapScreen() {
  const [coords, setCoords] = useState(null);
  const [denied, setDenied] = useState(false);
  const [type, setType] = useState('gym');
  const [places, setPlaces] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [source, setSource] = useState('');

  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');

  const locate = useCallback(async () => {
    setLocating(true);
    setLocError('');
    try {
      const { status } = await withTimeout(Location.requestForegroundPermissionsAsync(), 30000);
      if (status !== 'granted') {
        setDenied(true);
        return;
      }
      setDenied(false);
      const enabled = await withTimeout(Location.hasServicesEnabledAsync(), 5000).catch(() => true);
      if (!enabled) {
        setLocError('El GPS está apagado. Actívalo y toca "Reintentar", o usa la ubicación de ejemplo.');
        return;
      }
      // 1) Última ubicación conocida: inmediata, no bloquea
      const last = await withTimeout(Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000 }), 5000).catch(() => null);
      if (last) setCoords({ latitude: last.coords.latitude, longitude: last.coords.longitude });
      // 2) Ubicación actual con tiempo límite (nunca se queda cargando para siempre)
      try {
        const l = await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }), 12000);
        const next = { latitude: l.coords.latitude, longitude: l.coords.longitude };
        setCoords((prev) => {
          if (!prev) return next;
          const moved = Math.abs(prev.latitude - next.latitude) + Math.abs(prev.longitude - next.longitude);
          return moved > 0.002 ? next : prev;
        });
      } catch (e) {
        if (!last) setLocError('No se pudo obtener tu ubicación a tiempo. Toca "Reintentar" o usa la ubicación de ejemplo.');
      }
    } catch (e) {
      setLocError('No se pudo obtener tu ubicación. Toca "Reintentar" o usa la ubicación de ejemplo.');
    } finally {
      setLocating(false);
    }
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  useEffect(() => {
    if (!coords) return undefined;
    let alive = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        // Tope total de 20 s: si no hay respuesta se muestra un mensaje en lugar del spinner
        const r = await withTimeout(searchNearby({ ...coords, type }), 20000);
        if (!alive) return;
        setPlaces(r.places);
        setSource(r.source);
        setSelected(null);
        track('nearby_search', { place_type: type, results: r.places.length, source: r.source });
      } catch (e) {
        if (alive) {
          setPlaces([]);
          setError(toMessage(e, 'No se pudieron consultar lugares cercanos a tiempo. Cambia de categoría para reintentar o usa el botón de Google Maps.'));
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [coords, type]);

  const current = PLACE_TYPES.find((t) => t.key === type);

  return (
    <Screen>
      <ScreenHeader title="Cerca de ti" subtitle="Gimnasios, parques y lugares para comer mejor." />

      {denied ? (
        <>
          <EmptyState icon={MapPin} title="Necesitamos tu ubicación" text="Solo se usa para buscar lugares cercanos." />
          <Button label="Permitir ubicación" onPress={locate} />
        </>
      ) : (
        <>
          <View style={s.chips}>
            {PLACE_TYPES.map((t) => <Chip key={t.key} label={t.label} active={type === t.key} onPress={() => setType(t.key)} />)}
          </View>

          {coords ? (
            <ErrorBoundary
              fallback={
                <View style={s.info}>
                  <Info size={18} color={colors.muted} />
                  <Text style={s.infoText}>No se pudo mostrar el mapa, pero la lista de lugares sigue disponible abajo.</Text>
                </View>
              }
            >
              <NearbyMap coords={coords} places={places} selectedId={selected} onSelect={setSelected} />
            </ErrorBoundary>
          ) : locating ? (
            <>
              <ActivityIndicator style={s.loading} color={colors.primary} />
              <Text style={s.meta}>Buscando tu ubicación...</Text>
            </>
          ) : null}

          {!coords && locError ? (
            <>
              <View style={s.info}>
                <Info size={18} color={colors.muted} />
                <Text style={s.infoText}>{locError}</Text>
              </View>
              <Button label="Reintentar" icon={MapPin} onPress={locate} style={{ marginBottom: 8 }} />
              <Button label="Usar ubicación de ejemplo" variant="soft" onPress={() => setCoords(SAMPLE_COORDS)} style={{ marginBottom: 12 }} />
            </>
          ) : null}

          {loading ? <ActivityIndicator style={s.loading} color={colors.primary} /> : null}

          {error ? (
            <View style={s.info}>
              <Info size={18} color={colors.muted} />
              <Text style={s.infoText}>{error}</Text>
            </View>
          ) : null}

          {coords ? (
            <Button
              label={`Buscar ${current.query} en Google Maps`}
              icon={ExternalLink}
              variant="soft"
              onPress={() => Linking.openURL(mapsSearchUrl(current.query, coords)).catch(() => {})}
              style={{ marginBottom: 12 }}
            />
          ) : null}

          {coords && !loading && !error && source && !places.length ? (
            <View style={s.info}>
              <Info size={18} color={colors.muted} />
              <Text style={s.infoText}>No se encontraron lugares de este tipo a menos de 3 km. Prueba otra categoría o búscalo en Google Maps.</Text>
            </View>
          ) : null}

          {source && places.length ? <Text style={s.meta}>Lugares: {source} · Mapa: {mapsConfigured ? 'Google Maps' : 'OpenStreetMap'} · Rutas: Google Maps</Text> : null}

          {places.map((p) => (
            <PressableScale key={p.id} style={[s.row, selected === p.id && s.rowActive]} onPress={() => setSelected(p.id)}>
              <View style={{ flex: 1 }}>
                <Text style={s.name}>{p.name}</Text>
                <Text style={s.meta} numberOfLines={2}>{p.address}{p.rating ? ` · ${p.rating.toFixed(1)}/5` : ''}</Text>
              </View>
              <Button label="Ir" icon={Navigation} size="sm" variant="soft" onPress={() => Linking.openURL(mapsDirectionsUrl(p.latitude, p.longitude)).catch(() => {})} />
            </PressableScale>
          ))}
        </>
      )}
    </Screen>
  );
}
