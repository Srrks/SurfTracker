import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SurfSpot } from './types';

interface Props {
  spots: SurfSpot[];
  selectedSpot: SurfSpot;
  userLocation: { latitude: number; longitude: number } | null;
  onSelectSpot: (spot: SurfSpot) => void;
}

export default function SpotMap({ spots, selectedSpot, onSelectSpot }: Props) {
  const { lat, lng } = selectedSpot.coords;
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.08}%2C${lat - 0.05}%2C${lng + 0.08}%2C${lat + 0.05}&layer=mapnik&marker=${lat}%2C${lng}`;

  return (
    <View style={styles.webMapWrapper}>
      <View style={styles.iframeContainer}>
        {React.createElement('iframe', {
          src: osmUrl,
          style: { border: 0, width: '100%', height: '100%' },
          title: selectedSpot.name,
        })}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.spotSelectorBar}
        contentContainerStyle={styles.spotSelectorContent}
      >
        {spots.map((spot) => {
          const active = spot.id === selectedSpot.id;
          return (
            <TouchableOpacity
              key={spot.id}
              style={[styles.spotPill, active && styles.spotPillActive]}
              onPress={() => onSelectSpot(spot)}
            >
              <Text style={[styles.spotPillText, active && styles.spotPillTextActive]}>
                {spot.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  webMapWrapper: { height: '44%', width: '100%', backgroundColor: '#0F172A' },
  iframeContainer: { flex: 1, width: '100%' },
  spotSelectorBar: { maxHeight: 46, backgroundColor: '#0F172A', borderTopWidth: 1, borderTopColor: '#1E293B' },
  spotSelectorContent: { paddingHorizontal: 12, alignItems: 'center', gap: 8 },
  spotPill: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  spotPillActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
  spotPillText: { color: '#CBD5E1', fontSize: 12, fontWeight: '600' },
  spotPillTextActive: { color: '#FFFFFF' },
});