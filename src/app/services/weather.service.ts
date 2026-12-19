import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, map, of, timeout } from 'rxjs';
import { LocalStorageService } from './local-storage.service';

export type WeatherEffect = 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm';

export interface MadisonWeather {
  tempF: number;
  weatherCode: number;
  label: string;
  effect: WeatherEffect;
  isDay: boolean;
  windMph: number;
  precipitation: number;
  fetchedAt: number;
  isFallback?: boolean;
}

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
    is_day?: number;
    precipitation?: number;
    wind_speed_10m?: number;
  };
}

interface WmoMapping {
  label: string;
  effect: WeatherEffect;
}

const WEATHER_CACHE_KEY = 'madison_weather_cache_v1';
const AMBIENT_ENABLED_KEY = 'ambient_weather_enabled_v1';
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes
const REQUEST_TIMEOUT_MS = 5000;

const MADISON_WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast' +
  '?latitude=43.0731&longitude=-89.4012' +
  '&current=temperature_2m,weather_code,is_day,precipitation,wind_speed_10m' +
  '&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America/Chicago';

const WMO_CODE_MAP: Record<number, WmoMapping> = {
  0: { label: 'Clear Sky', effect: 'clear' },
  1: { label: 'Mostly Clear', effect: 'clear' },
  2: { label: 'Partly Cloudy', effect: 'cloudy' },
  3: { label: 'Overcast', effect: 'cloudy' },
  45: { label: 'Foggy', effect: 'fog' },
  48: { label: 'Freezing Fog', effect: 'fog' },
  51: { label: 'Light Drizzle', effect: 'rain' },
  53: { label: 'Drizzle', effect: 'rain' },
  55: { label: 'Dense Drizzle', effect: 'rain' },
  56: { label: 'Freezing Drizzle', effect: 'rain' },
  57: { label: 'Freezing Drizzle', effect: 'rain' },
  61: { label: 'Light Rain', effect: 'rain' },
  63: { label: 'Rain', effect: 'rain' },
  65: { label: 'Heavy Rain', effect: 'rain' },
  66: { label: 'Freezing Rain', effect: 'rain' },
  67: { label: 'Freezing Rain', effect: 'rain' },
  71: { label: 'Light Snow', effect: 'snow' },
  73: { label: 'Snow', effect: 'snow' },
  75: { label: 'Heavy Snow', effect: 'snow' },
  77: { label: 'Snow Grains', effect: 'snow' },
  80: { label: 'Rain Showers', effect: 'rain' },
  81: { label: 'Rain Showers', effect: 'rain' },
  82: { label: 'Heavy Showers', effect: 'rain' },
  85: { label: 'Snow Showers', effect: 'snow' },
  86: { label: 'Heavy Snow Showers', effect: 'snow' },
  95: { label: 'Thunderstorm', effect: 'storm' },
  96: { label: 'Thunderstorm / Hail', effect: 'storm' },
  99: { label: 'Severe Thunderstorm', effect: 'storm' }
};

function createFallbackWeather(): MadisonWeather {
  const hour = new Date().getHours();
  const isDay = hour >= 7 && hour < 19;
  return {
    tempF: 32,
    weatherCode: 3,
    label: 'Overcast',
    effect: 'cloudy',
    isDay,
    windMph: 8,
    precipitation: 0,
    fetchedAt: Date.now(),
    isFallback: true
  };
}

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private readonly weatherSubject = new BehaviorSubject<MadisonWeather>(this.loadInitialWeather());
  readonly weather$: Observable<MadisonWeather> = this.weatherSubject.asObservable();

  private readonly ambientEnabledSubject = new BehaviorSubject<boolean>(this.loadAmbientPreference());
  readonly ambientEnabled$: Observable<boolean> = this.ambientEnabledSubject.asObservable();

  private fetchStarted = false;

  constructor(
    private readonly http: HttpClient,
    private readonly storage: LocalStorageService
  ) {}

  ensureLoaded(): void {
    if (this.fetchStarted) return;
    this.fetchStarted = true;

    const cached = this.readValidCache();
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      this.weatherSubject.next(cached);
      return;
    }

    this.http
      .get<OpenMeteoResponse>(MADISON_WEATHER_URL)
      .pipe(
        timeout(REQUEST_TIMEOUT_MS),
        map((res) => this.parseResponse(res)),
        catchError(() => of(cached ?? createFallbackWeather()))
      )
      .subscribe((weather) => {
        this.weatherSubject.next(weather);
        if (!weather.isFallback) {
          this.writeCache(weather);
        }
      });
  }

  toggleAmbient(): void {
    this.setAmbientEnabled(!this.ambientEnabledSubject.value);
  }

  setAmbientEnabled(enabled: boolean): void {
    this.ambientEnabledSubject.next(enabled);
    this.storage.setItem(AMBIENT_ENABLED_KEY, enabled);
  }

  getWeatherSnapshot(): MadisonWeather {
    return this.weatherSubject.value;
  }

  getAmbientEnabledSnapshot(): boolean {
    return this.ambientEnabledSubject.value;
  }

  private parseResponse(response: OpenMeteoResponse | null | undefined): MadisonWeather {
    const current = response?.current;
    if (
      !current ||
      typeof current.temperature_2m !== 'number' ||
      !Number.isFinite(current.temperature_2m) ||
      typeof current.weather_code !== 'number' ||
      !Number.isFinite(current.weather_code)
    ) {
      return createFallbackWeather();
    }

    const code = Math.round(current.weather_code);
    const mapped = WMO_CODE_MAP[code] ?? { label: 'Overcast', effect: 'cloudy' as WeatherEffect };
    const isDay = current.is_day === 1;
    const windMph =
      typeof current.wind_speed_10m === 'number' && Number.isFinite(current.wind_speed_10m)
        ? Math.max(0, current.wind_speed_10m)
        : 0;
    const precipitation =
      typeof current.precipitation === 'number' && Number.isFinite(current.precipitation)
        ? Math.max(0, current.precipitation)
        : 0;

    return {
      tempF: Math.round(current.temperature_2m),
      weatherCode: code,
      label: mapped.label,
      effect: mapped.effect,
      isDay,
      windMph,
      precipitation,
      fetchedAt: Date.now()
    };
  }

  private loadInitialWeather(): MadisonWeather {
    return this.readValidCache() ?? createFallbackWeather();
  }

  private readValidCache(): MadisonWeather | null {
    const parsed = this.storage.getItem<Partial<MadisonWeather>>(WEATHER_CACHE_KEY);
    if (!parsed) return null;
    if (
      typeof parsed.tempF === 'number' &&
      Number.isFinite(parsed.tempF) &&
      typeof parsed.weatherCode === 'number' &&
      typeof parsed.label === 'string' &&
      typeof parsed.effect === 'string' &&
      typeof parsed.isDay === 'boolean' &&
      typeof parsed.fetchedAt === 'number'
    ) {
      return {
        tempF: parsed.tempF,
        weatherCode: parsed.weatherCode,
        label: parsed.label,
        effect: parsed.effect as WeatherEffect,
        isDay: parsed.isDay,
        windMph: typeof parsed.windMph === 'number' ? parsed.windMph : 0,
        precipitation: typeof parsed.precipitation === 'number' ? parsed.precipitation : 0,
        fetchedAt: parsed.fetchedAt
      };
    }
    return null;
  }

  private writeCache(weather: MadisonWeather): void {
    this.storage.setItem(WEATHER_CACHE_KEY, weather);
  }

  private loadAmbientPreference(): boolean {
    const stored = this.storage.getItem<boolean>(AMBIENT_ENABLED_KEY);
    return stored === null ? true : stored !== false;
  }
}
