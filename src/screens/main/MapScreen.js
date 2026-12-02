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
import PressableScale from '../../components/PressableScale';
import { PLACE_TYPES, mapsDirectionsUrl, mapsSearchUrl, searchNearby } from '../../services/placesService';
import { track } from '../../services/analyticsService';
import { toMessage } from '../../utils/errors';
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

  const locate = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return setDenied(true);
      setDenied(false);
      const l = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({ latitude: l.coords.latitude, longitude: l.coords.longitude });
    } catch (e) {
      setError('No se pudo obtener tu ubicación.');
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
        const r = await searchNearby({ ...coords, type });
        if (!alive) return;
        setPlaces(r.places);
        setSource(r.source);
        setSelected(null);
        track('nearby_search', { place_type: type, results: r.places.length, source: r.source });
      } catch (e) {
        if (alive) {
          setPlaces([]);
          setError(toMessage(e, 'No se pudieron consultar lugares cercanos.'));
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

          {coords ? <NearbyMap coords={coords} places={places} selectedId={selected} onSelect={setSelected} /> : <ActivityIndicator style={s.loading} color={colors.primary} />}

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

          {source && places.length ? <Text style={s.meta}>Lugares: {source} · Mapa y rutas: Google Maps</Text> : null}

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
