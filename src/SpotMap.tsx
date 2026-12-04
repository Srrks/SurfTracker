import React, { useRef } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { SurfSpot } from './types';

interface Props {
  spots: SurfSpot[];
  selectedSpot: SurfSpot;
  userLocation: { latitude: number; longitude: number } | null;
  onSelectSpot: (spot: SurfSpot) => void;
}

export default function SpotMap({ spots, selectedSpot, userLocation, onSelectSpot }: Props) {
  const mapRef = useRef<MapView | null>(null);

  const centerOnUser = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.35,
          longitudeDelta: 0.35,
        },
        600
      );
    }
  };

  const handlePress = (spot: SurfSpot) => {
    onSelectSpot(spot);
    mapRef.current?.animateToRegion(
      {
        latitude: spot.coords.lat,
        longitude: spot.coords.lng,
        latitudeDelta: 0.16,
        longitudeDelta: 0.16,
      },
      500
    );
  };

  return (
    <View style={styles.mapWrapper}>
      <MapView
        ref={mapRef}
        style={styles.map}
        showsUserLocation={true}
        showsMyLocationButton={false}
        initialRegion={{
          latitude: 44.5,
          longitude: -1.4,
          latitudeDelta: 3.2,
          longitudeDelta: 3.2,
        }}
      >
        {spots.map((spot) => (
          <Marker
            key={spot.id}
            coordinate={{ latitude: spot.coords.lat, longitude: spot.coords.lng }}
            title={spot.name}
            description={`${spot.region} • ${spot.activeSurfers} surfeurs`}
            pinColor={spot.id === selectedSpot.id ? '#F97316' : '#0284C7'}
            onPress={() => handlePress(spot)}
          />
        ))}
      </MapView>

      <TouchableOpacity style={styles.locateBtn} onPress={centerOnUser}>
        <Ionicons name="locate" size={20} color="#F8FAFC" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  mapWrapper: { height: '42%', width: '100%', position: 'relative' },
  map: { flex: 1 },
  locateBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#0F172A',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
});