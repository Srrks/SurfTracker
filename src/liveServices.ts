import { LiveWeatherData } from './types';

function degToCompass(deg?: number | null): string {
  if (deg === undefined || deg === null || Number.isNaN(deg)) return '--';
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
  return dirs[Math.round(deg / 22.5) % 16];
}

function describeWeatherCode(code?: number | null): string {
  if (code === undefined || code === null) return 'Conditions variables';
  if (code === 0) return 'Ciel dégagé';
  if (code <= 3) return 'Partiellement nuageux';
  if (code <= 48) return 'Brouillard / Brume';
  if (code <= 57) return 'Bruine';
  if (code <= 67) return 'Pluie';
  if (code <= 77) return 'Neige';
  if (code <= 82) return 'Averses';
  if (code >= 95) return 'Orage';
  return 'Variable';
}

export async function fetchLiveWeather(lat: number, lng: number): Promise<LiveWeatherData> {
  const marineUrl =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}` +
    `&current=wave_height,wave_period,wave_direction,sea_surface_temperature`;

  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m`;

  const [marineRes, forecastRes] = await Promise.all([fetch(marineUrl), fetch(forecastUrl)]);

  if (!marineRes.ok || !forecastRes.ok) {
    throw new Error('Erreur réseau Open-Meteo');
  }

  const marineJson = await marineRes.json();
  const forecastJson = await forecastRes.json();

  const m = marineJson.current || {};
  const w = forecastJson.current || {};

  const now = new Date();
  const updatedAt = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  return {
    swellHeight: m.wave_height != null ? `${m.wave_height.toFixed(1)} m` : '-- m',
    swellPeriod: m.wave_period != null ? `${Math.round(m.wave_period)} s` : '-- s',
    swellDirection: degToCompass(m.wave_direction),
    waterTemp: m.sea_surface_temperature != null ? `${Math.round(m.sea_surface_temperature)}°C` : '--°C',
    airTemp: w.temperature_2m != null ? `${Math.round(w.temperature_2m)}°C` : '--°C',
    apparentTemp: w.apparent_temperature != null ? `${Math.round(w.apparent_temperature)}°C` : '--°C',
    conditionLabel: describeWeatherCode(w.weather_code),
    windSpeed: w.wind_speed_10m != null ? `${Math.round(w.wind_speed_10m)} km/h` : '-- km/h',
    windGusts: w.wind_gusts_10m != null ? `${Math.round(w.wind_gusts_10m)} km/h` : '-- km/h',
    windDirection: degToCompass(w.wind_direction_10m),
    updatedAt,
  };
}