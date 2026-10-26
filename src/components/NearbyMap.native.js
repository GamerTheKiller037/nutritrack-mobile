import React from 'react';
import { Platform, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { mapStyles as s } from './ui.styles';
import { colors } from '../theme';

export default function NearbyMap({ coords, places, selectedId, onSelect }) {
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
