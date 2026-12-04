export interface UserProfile {
  id: string;
  name: string;
  city: string;
  homeSpots: string[];
  friends: string[];
}

export interface BoatTraffic {
  peche: number;
  loisir: number;
  voile: number;
}

export interface LiveWeatherData {
  swellHeight: string;
  swellPeriod: string;
  swellDirection: string;
  waterTemp: string;
  airTemp: string;
  apparentTemp: string;
  conditionLabel: string;
  windSpeed: string;
  windGusts: string;
  windDirection: string;
  updatedAt: string;
}

export interface SurfSpot {
  id: string;
  name: string;
  region: string;
  coords: { lat: number; lng: number };
  swellHeight: string;
  swellPeriod: string;
  wind: string;
  waterTemp: string;
  activeSurfers: number;
  avgBoats: BoatTraffic;
}

export interface SurfSession {
  id: string;
  userId: string;
  userName: string;
  userCity: string;
  spotName: string;
  date: string;
  durationSec: number;
  gpsCoords: string;
  weatherSummary: string;
  feelingVsWeather: 'Mieux que prévu' | 'Conforme' | 'Décevant';
  pollutionObserved: boolean;
  pollutionDetails?: string;
  kudos: number;
}