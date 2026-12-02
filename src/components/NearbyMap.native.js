import React from 'react';
import { Platform, View } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { mapsConfigured } from '../config/env';
import NearbyMapFallback from './NearbyMap';
import { mapStyles as s } from './ui.styles';
import { colors } from '../theme';

// En Android, Google Maps necesita una clave en el APK. Expo Go ya trae la suya.
// Sin clave, se muestra la lista (con rutas en Google Maps) en lugar de un mapa en blanco.
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
const canRenderMap = Platform.OS !== 'android' || mapsConfigured || isExpoGo;

export default function NearbyMap({ coords, places, selectedId, onSelect }) {
  if (!canRenderMap) return <NearbyMapFallback message="Agrega la clave de Google Maps al build para ver el mapa. La lista y las rutas funcionan igual." />;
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
            pinColor={p.id === selectedId ? colors.primary : undefined}
            onPress={() => onSelect(p.id)}
          />
        ))}
      </MapView>
    </View>
  );
}
