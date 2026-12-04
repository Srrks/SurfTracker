import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Switch,
  Modal,
  ActivityIndicator,
} from 'react-native';
import SpotMap from './SpotMap';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { SurfSpot, SurfSession, UserProfile, LiveWeatherData } from './types';
import { fetchLiveWeather } from './liveServices';

interface Props {
  user: UserProfile;
  spots: SurfSpot[];
  onSaveSession: (session: SurfSession) => void;
}

export default function MapAndRecord({ user, spots, onSaveSession }: Props) {
  const mapRef = useRef<MapView | null>(null);
  const [selectedSpot, setSelectedSpot] = useState<SurfSpot>(spots[0]);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  // États météo temps réel (Open-Meteo)
  const [liveWeather, setLiveWeather] = useState<LiveWeatherData | null>(null);
  const [loadingWeather, setLoadingWeather] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<boolean>(false);

  // Chronomètre & session
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [gpsString, setGpsString] = useState('En attente du signal GPS');
  const [showSurvey, setShowSurvey] = useState(false);

  // Formulaire post-session
  const [feeling, setFeeling] = useState<'Mieux que prévu' | 'Conforme' | 'Décevant'>('Conforme');
  const [pollution, setPollution] = useState(false);
  const [pollutionNotes, setPollutionNotes] = useState('');

  const loadSpotWeather = useCallback(async (spot: SurfSpot) => {
    setLoadingWeather(true);
    setWeatherError(false);
    try {
      const data = await fetchLiveWeather(spot.coords.lat, spot.coords.lng);
      setLiveWeather(data);
    } catch {
      setWeatherError(true);
      setLiveWeather(null);
    } finally {
      setLoadingWeather(false);
    }
  }, []);

  useEffect(() => {
    loadSpotWeather(selectedSpot);
  }, [selectedSpot, loadSpotWeather]);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
      }
    })();
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isRecording) {
      interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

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

  const handleSelectSpotFromMap = (spot: SurfSpot) => {
    setSelectedSpot(spot);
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

  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h > 0 ? h + 'h ' : ''}${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
  };

  const startSession = async () => {
    setSeconds(0);
    setIsRecording(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      const loc = await Location.getCurrentPositionAsync({});
      setGpsString(`${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}`);
    } else {
      setGpsString(`${selectedSpot.coords.lat.toFixed(4)}, ${selectedSpot.coords.lng.toFixed(4)}`);
    }
  };

  const stopSession = () => {
    setIsRecording(false);
    setShowSurvey(true);
  };

  const submitSession = () => {
    const now = new Date();
    const formattedDate = `${now.toLocaleDateString('fr-FR')} à ${now.getHours()}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;

    const weatherSummary = liveWeather
      ? `${liveWeather.swellHeight} (${liveWeather.swellDirection}) • ${liveWeather.swellPeriod} • Vent ${liveWeather.windSpeed} ${liveWeather.windDirection} • Air ${liveWeather.airTemp}`
      : `${selectedSpot.swellHeight} • ${selectedSpot.swellPeriod} • ${selectedSpot.wind}`;

    const newSession: SurfSession = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      userCity: user.city,
      spotName: selectedSpot.name,
      date: formattedDate,
      durationSec: seconds > 0 ? seconds : 60,
      gpsCoords: gpsString,
      weatherSummary,
      feelingVsWeather: feeling,
      pollutionObserved: pollution,
      pollutionDetails: pollution ? pollutionNotes : undefined,
      kudos: 1,
    };

    onSaveSession(newSession);
    setShowSurvey(false);
    setPollution(false);
    setPollutionNotes('');
    setSeconds(0);
  };

  return (
    <View style={styles.screenContainer}>
      {/* Carte interactive */}
      <SpotMap
        spots={spots}
        selectedSpot={selectedSpot}
        userLocation={userLocation}
        onSelectSpot={setSelectedSpot}
        />

      {/* Tableau de bord météo & trafic du spot */}
      <ScrollView
        style={styles.detailsSheet}
        contentContainerStyle={styles.detailsContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.spotHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.spotHeader}>{selectedSpot.name}</Text>
            <Text style={styles.coordsText}>
              {selectedSpot.region} • {selectedSpot.coords.lat.toFixed(4)}, {selectedSpot.coords.lng.toFixed(4)}
            </Text>
          </View>

          <TouchableOpacity style={styles.refreshBtn} onPress={() => loadSpotWeather(selectedSpot)}>
            <Ionicons name="refresh" size={16} color="#38BDF8" />
          </TouchableOpacity>

          <View style={styles.surferCountBadge}>
            <Ionicons name="people-outline" size={14} color="#38BDF8" />
            <Text style={styles.surferCountText}>{selectedSpot.activeSurfers}</Text>
          </View>
        </View>

        {/* Indicateur source Open-Meteo */}
        <View style={styles.liveSourceBar}>
          <View style={styles.sourceLeft}>
            <View style={[styles.dot, { backgroundColor: weatherError ? '#EF4444' : '#4ADE80' }]} />
            <Text style={styles.sourceText}>
              {loadingWeather
                ? 'Actualisation Open-Meteo...'
                : weatherError
                ? 'Hors ligne (données de secours)'
                : `Open-Meteo en direct (${liveWeather?.updatedAt})`}
            </Text>
          </View>
          {loadingWeather && <ActivityIndicator size="small" color="#38BDF8" />}
        </View>

        {/* Bloc 1 : Météo Marine */}
        <View style={styles.gridRow}>
          <View style={styles.statBox}>
            <View style={styles.statHeader}>
              <Ionicons name="water-outline" size={14} color="#38BDF8" />
              <Text style={styles.statLabel}>Houle & Direction</Text>
            </View>
            <Text style={styles.statValue}>
              {liveWeather
                ? `${liveWeather.swellHeight} (${liveWeather.swellDirection})`
                : selectedSpot.swellHeight}
            </Text>
            <Text style={styles.statSub}>
              Période : {liveWeather ? liveWeather.swellPeriod : selectedSpot.swellPeriod}
            </Text>
          </View>

          <View style={styles.statBox}>
            <View style={styles.statHeader}>
              <Ionicons name="thermometer-outline" size={14} color="#38BDF8" />
              <Text style={styles.statLabel}>Eau & Vent</Text>
            </View>
            <Text style={styles.statValue}>
              Eau {liveWeather ? liveWeather.waterTemp : selectedSpot.waterTemp}
            </Text>
            <Text style={styles.statSub}>
              {liveWeather
                ? `Vent ${liveWeather.windSpeed} ${liveWeather.windDirection} (raf. ${liveWeather.windGusts})`
                : selectedSpot.wind}
            </Text>
          </View>
        </View>

        {/* Bloc 2 : Météo Classique (Air, Ressenti, Ciel) */}
        <View style={styles.classicWeatherCard}>
          <View style={styles.classicLeft}>
            <Ionicons name="partly-sunny-outline" size={22} color="#F97316" />
            <View>
              <Text style={styles.classicCondition}>
                {liveWeather ? liveWeather.conditionLabel : 'Météo côtière'}
              </Text>
              <Text style={styles.classicSub}>
                Ressenti : {liveWeather ? liveWeather.apparentTemp : '--°C'}
              </Text>
            </View>
          </View>
          <Text style={styles.airTempBig}>
            {liveWeather ? liveWeather.airTemp : '--°C'}
          </Text>
        </View>

        {/* Bloc 3 : Trafic Maritime moyen par catégorie */}
        <View style={styles.trafficBox}>
          <Text style={styles.trafficTitle}>Trafic bateaux moyen observé sur le spot</Text>
          <View style={styles.boatRow}>
            <View style={styles.boatBadge}>
              <Text style={styles.boatLabel}>Pêche</Text>
              <Text style={styles.boatVal}>{selectedSpot.avgBoats.peche}</Text>
            </View>
            <View style={styles.boatBadge}>
              <Text style={styles.boatLabel}>Loisir</Text>
              <Text style={styles.boatVal}>{selectedSpot.avgBoats.loisir}</Text>
            </View>
            <View style={styles.boatBadge}>
              <Text style={styles.boatLabel}>À voiles</Text>
              <Text style={styles.boatVal}>{selectedSpot.avgBoats.voile}</Text>
            </View>
          </View>
        </View>

        {/* Chronomètre & Enregistrement */}
        <View style={styles.recorderCard}>
          <View style={styles.recorderTop}>
            <Text style={styles.recorderTitle}>Chronomètre de session</Text>
            <Text style={styles.timerDisplay}>{formatTime(seconds)}</Text>
          </View>

          {isRecording && <Text style={styles.gpsLive}>Position enregistrée : {gpsString}</Text>}

          {!isRecording ? (
            <TouchableOpacity style={styles.startBtn} onPress={startSession}>
              <Ionicons name="play" size={16} color="#FFFFFF" />
              <Text style={styles.btnText}>Démarrer la session</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.stopBtn} onPress={stopSession}>
              <Ionicons name="stop" size={16} color="#FFFFFF" />
              <Text style={styles.btnText}>Terminer et évaluer</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Modale Bilan Post-Session */}
      <Modal visible={showSurvey} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Bilan de session</Text>
            <Text style={styles.modalSub}>
              {selectedSpot.name} • Durée : {formatTime(seconds)}
            </Text>

            <Text style={styles.label}>Ressenti par rapport aux prévisions météo</Text>
            <View style={styles.feelingRow}>
              {(['Mieux que prévu', 'Conforme', 'Décevant'] as const).map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.feelBtn, feeling === item && styles.feelBtnActive]}
                  onPress={() => setFeeling(item)}
                >
                  <Text style={styles.feelText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.ecoRow}>
              <Text style={styles.label}>Observation de pollution sur zone</Text>
              <Switch value={pollution} onValueChange={setPollution} trackColor={{ true: '#EF4444' }} />
            </View>

            {pollution && (
              <TextInput
                style={styles.input}
                placeholder="Nature de la pollution (plastiques, hydrocarbures...)"
                placeholderTextColor="#64748B"
                value={pollutionNotes}
                onChangeText={setPollutionNotes}
              />
            )}

            <TouchableOpacity style={styles.startBtn} onPress={submitSession}>
              <Text style={styles.btnText}>Publier la session</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: { flex: 1, backgroundColor: '#0F172A' },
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
  detailsSheet: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -14,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  detailsContent: { paddingBottom: 100 },
  spotHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  spotHeader: { fontSize: 17, fontWeight: '700', color: '#F8FAFC' },
  coordsText: { color: '#94A3B8', fontSize: 11, marginTop: 2 },
  refreshBtn: {
    backgroundColor: '#1E293B',
    padding: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  surferCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  surferCountText: { color: '#38BDF8', fontWeight: '700', fontSize: 13 },
  liveSourceBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sourceLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  sourceText: { color: '#94A3B8', fontSize: 11 },
  gridRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  statBox: {
    backgroundColor: '#1E293B',
    padding: 12,
    borderRadius: 12,
    width: '48.5%',
    borderWidth: 1,
    borderColor: '#334155',
  },
  statHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  statLabel: { color: '#94A3B8', fontSize: 11, fontWeight: '600' },
  statValue: { color: '#F8FAFC', fontSize: 15, fontWeight: '700' },
  statSub: { color: '#38BDF8', fontSize: 11, marginTop: 3 },
  classicWeatherCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  classicLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  classicCondition: { color: '#F8FAFC', fontWeight: '700', fontSize: 13 },
  classicSub: { color: '#94A3B8', fontSize: 11, marginTop: 1 },
  airTempBig: { color: '#F8FAFC', fontSize: 20, fontWeight: '800' },
  trafficBox: {
    backgroundColor: '#1E293B',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  trafficTitle: { color: '#94A3B8', fontSize: 11, fontWeight: '600', marginBottom: 8 },
  boatRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  boatBadge: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  boatLabel: { color: '#94A3B8', fontSize: 11 },
  boatVal: { color: '#F8FAFC', fontWeight: '700', fontSize: 14, marginTop: 2 },
  recorderCard: {
    backgroundColor: '#1E293B',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  recorderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  recorderTitle: { color: '#CBD5E1', fontWeight: '600', fontSize: 13 },
  timerDisplay: { fontSize: 22, fontWeight: '800', color: '#F8FAFC', fontVariant: ['tabular-nums'] },
  gpsLive: { color: '#4ADE80', fontSize: 11, marginBottom: 10 },
  startBtn: {
    flexDirection: 'row',
    backgroundColor: '#F97316',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  stopBtn: {
    flexDirection: 'row',
    backgroundColor: '#EF4444',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.85)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#1E293B', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#334155' },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#F8FAFC' },
  modalSub: { color: '#38BDF8', fontSize: 13, marginBottom: 16, marginTop: 2 },
  label: { color: '#E2E8F0', fontWeight: '600', fontSize: 13, marginBottom: 8 },
  feelingRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  feelBtn: { paddingVertical: 10, borderRadius: 8, backgroundColor: '#0F172A', width: '31.5%', alignItems: 'center' },
  feelBtnActive: { backgroundColor: '#0284C7' },
  feelText: { color: '#F8FAFC', fontSize: 11, fontWeight: '600' },
  ecoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  input: {
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
});