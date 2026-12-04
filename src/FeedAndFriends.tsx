import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SurfSession, UserProfile } from './types';

interface Props {
  currentUser: UserProfile;
  sessions: SurfSession[];
  suggestedUsers: UserProfile[];
  onToggleFriend: (friendId: string) => void;
  onGiveKudos: (sessionId: string) => void;
}

export function FeedScreen({
  currentUser,
  sessions,
  onGiveKudos,
}: Omit<Props, 'suggestedUsers' | 'onToggleFriend'>) {
  const [onlyFriends, setOnlyFriends] = useState(false);

  const displayedSessions = onlyFriends
    ? sessions.filter((s) => s.userId === currentUser.id || currentUser.friends.includes(s.userId))
    : sessions;

  const formatDuration = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return h > 0 ? `${h}h ${m}min` : `${m} min`;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollPadding}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Text style={styles.title}>Fil d’actualité</Text>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setOnlyFriends(!onlyFriends)}>
          <Ionicons name="filter-outline" size={14} color="#38BDF8" />
          <Text style={styles.filterText}>{onlyFriends ? 'Amis suivis' : 'Tous'}</Text>
        </TouchableOpacity>
      </View>

      {displayedSessions.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{item.userName}</Text>
              <Text style={styles.metaText}>
                {item.userCity} • {item.date}
              </Text>
            </View>
            <View style={styles.spotTag}>
              <Ionicons name="location-outline" size={13} color="#F97316" />
              <Text style={styles.spotBadge}>{item.spotName}</Text>
            </View>
          </View>

          <View style={styles.metricsRow}>
            <View style={styles.metricBlock}>
              <Text style={styles.metricLabel}>Durée</Text>
              <Text style={styles.metricVal}>{formatDuration(item.durationSec)}</Text>
            </View>
            <View style={styles.metricBlock}>
              <Text style={styles.metricLabel}>Ressenti météo</Text>
              <Text style={styles.metricVal}>{item.feelingVsWeather}</Text>
            </View>
          </View>

          <Text style={styles.weatherLine}>Conditions : {item.weatherSummary}</Text>
          <Text style={styles.gpsLine}>Coordonnées : {item.gpsCoords}</Text>

          {item.pollutionObserved ? (
            <View style={styles.pollutionAlert}>
              <View style={styles.alertTitleRow}>
                <Ionicons name="warning-outline" size={15} color="#FCA5A5" />
                <Text style={styles.pollutionTitle}>Pollution signalée sur ce spot</Text>
              </View>
              {item.pollutionDetails ? (
                <Text style={styles.pollutionDesc}>{item.pollutionDetails}</Text>
              ) : null}
            </View>
          ) : (
            <View style={styles.cleanRow}>
              <Ionicons name="leaf-outline" size={14} color="#4ADE80" />
              <Text style={styles.cleanTag}>Aucune pollution constatée</Text>
            </View>
          )}

          <TouchableOpacity style={styles.kudosBtn} onPress={() => onGiveKudos(item.id)}>
            <Ionicons name="thumbs-up-outline" size={14} color="#F97316" />
            <Text style={styles.kudosText}>{item.kudos} Encouragements</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

export function FriendsScreen({
  currentUser,
  suggestedUsers,
  sessions,
  onToggleFriend,
}: Omit<Props, 'onGiveKudos'>) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = suggestedUsers.filter((person) =>
    person.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollPadding}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Communauté</Text>
      <Text style={styles.subInfo}>
        Profil : {currentUser.name} ({currentUser.city}) • {currentUser.friends.length} suivi(s)
      </Text>

      {/* Barre de recherche par nom */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color="#94A3B8" />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un surfeur par nom..."
          placeholderTextColor="#64748B"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color="#64748B" />
          </TouchableOpacity>
        )}
      </View>

      {filteredUsers.length === 0 ? (
        <Text style={styles.emptyText}>Aucun utilisateur trouvé pour « {searchQuery} ».</Text>
      ) : (
        filteredUsers.map((person) => {
          const isFriend = currentUser.friends.includes(person.id);
          const friendSessions = sessions.filter((s) => s.userId === person.id);

          return (
            <View key={person.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.userName}>{person.name}</Text>
                  <Text style={styles.metaText}>
                    {person.city} • Spots : {person.homeSpots.join(', ')}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.addBtn, isFriend && styles.addedBtn]}
                  onPress={() => onToggleFriend(person.id)}
                >
                  <Text style={styles.addBtnText}>{isFriend ? 'Suivi' : 'Suivre'}</Text>
                </TouchableOpacity>
              </View>

              {isFriend && friendSessions.length > 0 && (
                <View style={styles.friendActivity}>
                  <Text style={styles.activityTitle}>Dernière session enregistrée</Text>
                  <Text style={styles.activityDetail}>
                    {friendSessions[0].spotName} • {friendSessions[0].date} ({friendSessions[0].feelingVsWeather})
                  </Text>
                </View>
              )}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', paddingHorizontal: 16, paddingTop: 12 },
  scrollPadding: { paddingBottom: 100 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 22, fontWeight: '800', color: '#F8FAFC' },
  subInfo: { color: '#94A3B8', fontSize: 12, marginTop: 4, marginBottom: 14 },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  filterText: { color: '#38BDF8', fontSize: 12, fontWeight: '600' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 8,
  },
  searchInput: { flex: 1, color: '#F8FAFC', fontSize: 14 },
  emptyText: { color: '#94A3B8', textAlign: 'center', marginTop: 24, fontSize: 14 },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, gap: 8 },
  userName: { color: '#F8FAFC', fontWeight: '700', fontSize: 15 },
  metaText: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
  spotTag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#0F172A', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  spotBadge: { color: '#F97316', fontWeight: '600', fontSize: 11 },
  metricsRow: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  metricBlock: { flex: 1, backgroundColor: '#0F172A', padding: 10, borderRadius: 8 },
  metricLabel: { color: '#94A3B8', fontSize: 11 },
  metricVal: { color: '#F8FAFC', fontWeight: '700', fontSize: 14, marginTop: 2 },
  weatherLine: { color: '#CBD5E1', fontSize: 12, marginBottom: 2 },
  gpsLine: { color: '#64748B', fontSize: 11, marginBottom: 10 },
  pollutionAlert: {
    backgroundColor: '#450A0A',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#991B1B',
  },
  alertTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pollutionTitle: { color: '#FCA5A5', fontWeight: '700', fontSize: 12 },
  pollutionDesc: { color: '#FECACA', fontSize: 12, marginTop: 4 },
  cleanRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  cleanTag: { color: '#4ADE80', fontSize: 12 },
  kudosBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  kudosText: { color: '#F97316', fontWeight: '600', fontSize: 12 },
  addBtn: { backgroundColor: '#F97316', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  addedBtn: { backgroundColor: '#334155' },
  addBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  friendActivity: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#334155' },
  activityTitle: { color: '#38BDF8', fontSize: 11, fontWeight: '700', marginBottom: 2 },
  activityDetail: { color: '#E2E8F0', fontSize: 12 },
});