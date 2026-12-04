import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UserProfile } from './types';
import { INITIAL_SPOTS } from './mockData';

interface Props {
  onRegister: (user: UserProfile) => void;
}

export default function AuthScreen({ onRegister }: Props) {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [selectedSpots, setSelectedSpots] = useState<string[]>([]);

  const toggleSpot = (spotName: string) => {
    setSelectedSpots((prev) =>
      prev.includes(spotName) ? prev.filter((s) => s !== spotName) : [...prev, spotName]
    );
  };

  const handleCreateAccount = () => {
    if (!name.trim() || !city.trim()) {
      Alert.alert('Informations manquantes', 'Veuillez renseigner votre nom et votre ville.');
      return;
    }
    onRegister({
      id: 'me',
      name: name.trim(),
      city: city.trim(),
      homeSpots: selectedSpots.length > 0 ? selectedSpots : [INITIAL_SPOTS[0].name],
      friends: ['user-2', 'user-3'],
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.brandHeader}>
        <View style={styles.logoBadge}>
          <Ionicons name="compass-outline" size={28} color="#38BDF8" />
        </View>
        <Text style={styles.logo}>SWELLTRACK</Text>
        <Text style={styles.subtitle}>Suivi de sessions, conditions marines et veille écologique</Text>
      </View>

      <Text style={styles.label}>Nom complet</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Camille Laurent"
        placeholderTextColor="#64748B"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Ville de résidence</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Bordeaux, Biarritz, Hossegor"
        placeholderTextColor="#64748B"
        value={city}
        onChangeText={setCity}
      />

      <Text style={styles.label}>Lieux de pratique habituels</Text>
      <View style={styles.spotsList}>
        {INITIAL_SPOTS.slice(0, 6).map((spot) => {
          const active = selectedSpots.includes(spot.name);
          return (
            <TouchableOpacity
              key={spot.id}
              style={[styles.spotChip, active && styles.spotChipActive]}
              onPress={() => toggleSpot(spot.name)}
            >
              <Ionicons
                name={active ? 'checkmark-circle' : 'add-circle-outline'}
                size={18}
                color={active ? '#FFFFFF' : '#94A3B8'}
              />
              <Text style={[styles.spotChipText, active && styles.spotChipTextActive]}>
                {spot.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity style={styles.submitBtn} onPress={handleCreateAccount}>
        <Text style={styles.submitBtnText}>Créer mon compte</Text>
        <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#0F172A', paddingHorizontal: 24, paddingVertical: 20 },
  brandHeader: { alignItems: 'center', marginBottom: 28 },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  logo: { fontSize: 26, fontWeight: '800', color: '#F8FAFC', letterSpacing: 2 },
  subtitle: { fontSize: 13, color: '#94A3B8', textAlign: 'center', marginTop: 4 },
  label: { color: '#E2E8F0', fontWeight: '600', fontSize: 13, marginBottom: 8, marginTop: 14 },
  input: {
    backgroundColor: '#1E293B',
    color: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    fontSize: 15,
  },
  spotsList: { gap: 8 },
  spotChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  spotChipActive: { backgroundColor: '#0369A1', borderColor: '#38BDF8' },
  spotChipText: { color: '#CBD5E1', fontSize: 14 },
  spotChipTextActive: { color: '#FFFFFF', fontWeight: '600' },
  submitBtn: {
    flexDirection: 'row',
    backgroundColor: '#F97316',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 28,
  },
  submitBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});