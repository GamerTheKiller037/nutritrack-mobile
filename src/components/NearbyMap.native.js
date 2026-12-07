import React, { useState } from 'react';
import { Platform, View } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { mapsConfigured } from '../config/env';
import ErrorBoundary from './ErrorBoundary';
import OsmMap from './OsmMap';
import { mapStyles as s } from './ui.styles';
import { colors } from '../theme';

/**
 * Mapa de lugares cercanos.
 * - Con clave de Google Maps (o dentro de Expo Go, que trae la suya): Google Maps (react-native-maps).
 * - Sin clave (APK gratuito): mapa de OpenStreetMap en WebView, sin clave y sin tarjeta.
 * Si Google Maps falla al dibujarse, se cambia solo al mapa gratuito; nunca cierra la app.
 */
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
const useGoogle = Platform.OS === 'ios' || mapsConfigured || isExpoGo;

function GoogleMap({ coords, places, selectedId, onSelect }) {
  // Carga diferida: el módulo nativo de Google Maps solo se toca si de verdad se va a usar
  const { default: MapView, Marker, PROVIDER_GOOGLE } = require('react-native-maps');
  return (
    <View style={s.wrap}>
      <MapView
        style={s.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={{ latitude: coords.latitude, longitude: coords.longitude, latitudeDelta: 0.04, longitudeDelta: 0.04 }}
        showsUserLocation
      >
        {places.map((p) => (
          <Marker
            key={p.id}
            coordinate={{ latitude: p.latitude, longitude: p.longitude }}
            title={p.name}
            description={p.address}
            pinColor={p.id === selectedId ? colors.primaryDark : colors.primary}
            onPress={() => onSelect(p.id)}
          />
        ))}
      </MapView>
    </View>
  );
}

export default function NearbyMap(props) {
  const [googleFailed, setGoogleFailed] = useState(false);
  if (!useGoogle || googleFailed) return <OsmMap {...props} />;
  return (
    <ErrorBoundary fallback={<OsmMap {...props} />} onError={() => setGoogleFailed(true)}>
      <GoogleMap {...props} />
    </ErrorBoundary>
  );
}
