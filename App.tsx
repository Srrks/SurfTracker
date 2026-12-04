import React, { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { UserProfile, SurfSession } from './src/types';
import { INITIAL_SPOTS, INITIAL_SESSIONS, SUGGESTED_USERS } from './src/mockData';
import AuthScreen from './src/AuthScreen';
import MapAndRecord from './src/MapAndRecord';
import { FeedScreen, FriendsScreen } from './src/FeedAndFriends';

function MainApp() {
  const insets = useSafeAreaInsets();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'feed' | 'map' | 'friends'>('feed');
  const [sessions, setSessions] = useState<SurfSession[]>(INITIAL_SESSIONS);

  if (!currentUser) {
    return (
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
        <AuthScreen onRegister={(user) => setCurrentUser(user)} />
      </View>
    );
  }

  const handleSaveSession = (newSession: SurfSession) => {
    setSessions([newSession, ...sessions]);
    setActiveTab('feed');
  };

  const handleToggleFriend = (friendId: string) => {
    setCurrentUser((prev) => {
      if (!prev) return null;
      const exists = prev.friends.includes(friendId);
      return {
        ...prev,
        friends: exists ? prev.friends.filter((id) => id !== friendId) : [...prev.friends, friendId],
      };
    });
  };

  const handleGiveKudos = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, kudos: s.kudos + 1 } : s))
    );
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      <View style={styles.content}>
        {activeTab === 'feed' && (
          <FeedScreen currentUser={currentUser} sessions={sessions} onGiveKudos={handleGiveKudos} />
        )}
        {activeTab === 'map' && (
          <MapAndRecord user={currentUser} spots={INITIAL_SPOTS} onSaveSession={handleSaveSession} />
        )}
        {activeTab === 'friends' && (
          <FriendsScreen
            currentUser={currentUser}
            suggestedUsers={SUGGESTED_USERS}
            sessions={sessions}
            onToggleFriend={handleToggleFriend}
          />
        )}
      </View>

      {/* Îlot central flottant au-dessus de la barre système inférieure */}
      <View style={[styles.floatingDockWrapper, { bottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.floatingDock}>
          <TouchableOpacity
            style={[styles.dockItem, activeTab === 'feed' && styles.dockItemActive]}
            onPress={() => setActiveTab('feed')}
          >
            <Ionicons
              name={activeTab === 'feed' ? 'newspaper' : 'newspaper-outline'}
              size={18}
              color={activeTab === 'feed' ? '#FFFFFF' : '#94A3B8'}
            />
            <Text style={[styles.dockLabel, activeTab === 'feed' && styles.dockLabelActive]}>Fil</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dockItem, activeTab === 'map' && styles.dockItemActive]}
            onPress={() => setActiveTab('map')}
          >
            <Ionicons
              name={activeTab === 'map' ? 'map' : 'map-outline'}
              size={18}
              color={activeTab === 'map' ? '#FFFFFF' : '#94A3B8'}
            />
            <Text style={[styles.dockLabel, activeTab === 'map' && styles.dockLabelActive]}>Carte</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dockItem, activeTab === 'friends' && styles.dockItemActive]}
            onPress={() => setActiveTab('friends')}
          >
            <Ionicons
              name={activeTab === 'friends' ? 'people' : 'people-outline'}
              size={18}
              color={activeTab === 'friends' ? '#FFFFFF' : '#94A3B8'}
            />
            <Text style={[styles.dockLabel, activeTab === 'friends' && styles.dockLabelActive]}>Amis</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0F172A' },
  content: { flex: 1 },
  floatingDockWrapper: {
    position: 'absolute',
    left: 24,
    right: 24,
    alignItems: 'center',
  },
  floatingDock: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 28,
    padding: 6,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
    width: '100%',
    maxWidth: 340,
    justifyContent: 'space-between',
  },
  dockItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 22,
  },
  dockItemActive: {
    backgroundColor: '#F97316',
  },
  dockLabel: {
    color: '#94A3B8',
    fontWeight: '600',
    fontSize: 13,
  },
  dockLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});