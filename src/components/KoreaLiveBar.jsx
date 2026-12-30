import { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun, Wind } from 'lucide-react';
import WeatherBackdrop from './WeatherBackdrop';

const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=37.5665,54.3520&longitude=126.9780,18.6466&current=temperature_2m,weather_code,wind_speed_10m&timezone=Europe%2FWarsaw';

function describeWeather(code) {
  if (code === 0) return { label: 'Bezchmurnie', Icon: Sun };
  if (code === 1 || code === 2) return { label: 'Pogodnie', Icon: CloudSun };
  if (code === 3) return { label: 'Pochmurno', Icon: Cloud };
  if (code === 45 || code === 48) return { label: 'Mgła', Icon: CloudFog };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { label: 'Deszcz', Icon: CloudRain };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: 'Śnieg', Icon: CloudSnow };
  if (code >= 95) return { label: 'Burza', Icon: CloudLightning };
  return { label: 'Zmiennie', Icon: CloudSun };
}

function formatZoneClock(timeZone, now) {
  const time = new Intl.DateTimeFormat('pl-PL', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(now);
  const date = new Intl.DateTimeFormat('pl-PL', {
    timeZone,
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  }).format(now);
  return { time, date };
}

function getHourOffsetBetween(baseTimeZone, targetTimeZone, now) {
  const toUtcMs = (tz) => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const get = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
    const hour = get('hour') === 24 ? 0 : get('hour');
    return Date.UTC(get('year'), get('month') - 1, get('day'), hour, get('minute'));
  };

  return Math.round((toUtcMs(targetTimeZone) - toUtcMs(baseTimeZone)) / 3600000);
}

function getClocksState() {
  const now = new Date();
  const offsetHours = getHourOffsetBetween('Europe/Warsaw', 'Asia/Seoul', now);
  return {
    korea: formatZoneClock('Asia/Seoul', now),
    gdansk: formatZoneClock('Europe/Warsaw', now),
    offsetLabel: offsetHours >= 0 ? `+${offsetHours}h` : `${offsetHours}h`,
  };
}

export default function KoreaLiveBar({ mode = 'all' }) {
  const [clocks, setClocks] = useState(getClocksState);
  const [weather, setWeather] = useState(null);
  const [localWeatherCode, setLocalWeatherCode] = useState(null);
  const [weatherError, setWeatherError] = useState(false);
  const [showBackdrop, setShowBackdrop] = useState(false);
  const hideTimerRef = useRef(null);
  const lastWakeRef = useRef(0);

  const triggerBackdrop = useCallback(() => {
    const nowMs = Date.now();
    if (nowMs - lastWakeRef.current < 1500) return;
    lastWakeRef.current = nowMs;
    setShowBackdrop(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setShowBackdrop(false);
    }, 3800);
  }, []);

  useEffect(() => () => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setClocks(getClocksState()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const loadWeather = async () => {
      try {
        const res = await fetch(WEATHER_URL);
        if (!res.ok) throw new Error('Weather fetch failed');
        const data = await res.json();
        if (!active || !Array.isArray(data) || data.length < 2) return;
        setWeather({
          seoul: data[0].current,
          gdansk: data[1].current,
        });
        setWeatherError(false);
        if (mode !== 'desktop') {
          triggerBackdrop();
        }
      } catch {
        if (active) setWeatherError(true);
      }
    };

    const loadCurrentLocationWeather = async () => {
      if (!navigator.geolocation || !navigator.permissions?.query) return;
      try {
        const perm = await navigator.permissions.query({ name: 'geolocation' });
        if (perm.state !== 'granted') return;
        navigator.geolocation.getCurrentPosition(async ({ coords }) => {
          try {
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude.toFixed(4)}&longitude=${coords.longitude.toFixed(4)}&current=weather_code`;
            const res = await fetch(url);
            if (!res.ok) return;
            const json = await res.json();
            if (active && json?.current?.weather_code !== undefined) {
              setLocalWeatherCode(json.current.weather_code);
            }
          } catch {
            // fallback to timezone-based city weather
          }
        });
      } catch {
        // ignore permissions API errors
      }
    };

    loadWeather();
    loadCurrentLocationWeather();
    const interval = setInterval(loadWeather, 15 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [mode, triggerBackdrop]);

  useEffect(() => {
    if (mode === 'desktop') return undefined;

    const handleWake = () => {
      if (document.visibilityState === 'visible') {
        triggerBackdrop();
      }
    };

    document.addEventListener('visibilitychange', handleWake);
    window.addEventListener('focus', handleWake);
    return () => {
      document.removeEventListener('visibilitychange', handleWake);
      window.removeEventListener('focus', handleWake);
    };
  }, [mode, triggerBackdrop]);

  const resolvedLocalCode = (() => {
    if (localWeatherCode !== null) return localWeatherCode;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const isKorea = tz.startsWith('Asia/Seoul');
    return isKorea ? (weather?.seoul?.weather_code ?? null) : (weather?.gdansk?.weather_code ?? null);
  })();

  const renderWeatherCard = (city, hangul, current) => {
    if (weatherError) {
      return (
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 shadow-xs sm:px-3.5 sm:py-2.5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {city} <span className="text-slate-400">{hangul}</span>
            </p>
            <p className="text-[11px] text-slate-400 sm:text-xs">Brak danych</p>
          </div>
        </div>
      );
    }

    if (!current) {
      return (
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 shadow-xs sm:px-3.5 sm:py-2.5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {city} <span className="text-slate-400">{hangul}</span>
            </p>
            <p className="text-[11px] text-slate-400 sm:text-xs">Ładowanie...</p>
          </div>
        </div>
      );
    }

    const { label, Icon } = describeWeather(current.weather_code);
    const temp = Math.round(current.temperature_2m);
    const wind = Math.round(current.wind_speed_10m);

    return (
      <div
        onClick={triggerBackdrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') triggerBackdrop(); }}
        className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 shadow-xs transition hover:border-sky-200 sm:px-3.5 sm:py-2.5"
        title="Pokaż animację pogody"
      >
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-slate-500">
            {city} <span className="text-slate-400">{hangul}</span>
          </p>
          <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
            <span className="text-base font-bold text-slate-900 sm:text-lg">{temp}°C</span>
            <span className="truncate text-[11px] text-slate-600 sm:text-xs">{label}</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-0.5 sm:gap-1">
          <Icon className="h-4 w-4 text-[#0047A0] sm:h-5 sm:w-5" />
          <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-400 sm:gap-1 sm:text-[11px]">
            <Wind className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
            {wind} km/h
          </span>
        </div>
      </div>
    );
  };

  return (
    <>
      {mode !== 'desktop' && (
        <WeatherBackdrop
          visible={showBackdrop && resolvedLocalCode !== null}
          weatherCode={resolvedLocalCode}
        />
      )}
      {mode !== 'desktop' && (
        <div className="grid grid-cols-4 border-t border-slate-100 px-1 py-1.5 sm:hidden">
        <div className="flex min-w-0 items-center justify-center gap-1 border-r border-slate-100 px-1">
          <Clock className="h-3.5 w-3.5 shrink-0 text-[#CD2E3A]" />
          <div className="min-w-0 text-center">
            <p className="text-[9px] font-medium text-slate-400">🇰🇷 Seul</p>
            <p className="font-mono text-xs font-bold text-[#0047A0]">{clocks.korea.time.slice(0, 5)}</p>
          </div>
        </div>
        {(() => {
          const current = weather?.seoul;
          if (!current) {
            return (
              <div className="flex min-w-0 items-center justify-center px-1 text-center">
                <div>
                  <p className="text-[9px] font-medium text-slate-400">Seul</p>
                  <p className="text-[11px] text-slate-400">--°C</p>
                </div>
              </div>
            );
          }
          const { Icon } = describeWeather(current.weather_code);
          return (
            <div className="flex min-w-0 items-center justify-center gap-1 px-1 text-center">
              <Icon className="h-3.5 w-3.5 shrink-0 text-[#0047A0]" />
              <div className="min-w-0">
                <p className="text-[9px] font-medium text-slate-400">Seul</p>
                <p className="text-xs font-bold text-slate-900">{Math.round(current.temperature_2m)}°C</p>
              </div>
            </div>
          );
        })()}
        <div className="flex min-w-0 items-center justify-center gap-1 border-l-2 border-slate-300 bg-slate-50 px-1">
          <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <div className="min-w-0 text-center">
            <p className="text-[9px] font-medium text-slate-400">🇵🇱 Polska</p>
            <p className="font-mono text-xs font-bold text-slate-800">{clocks.gdansk.time.slice(0, 5)}</p>
          </div>
        </div>
        {(() => {
          const current = weather?.gdansk;
          if (!current) {
            return (
              <div className="flex min-w-0 items-center justify-center px-1 text-center">
                <div>
                  <p className="text-[9px] font-medium text-slate-400">Gdańsk</p>
                  <p className="text-[11px] text-slate-400">--°C</p>
                </div>
              </div>
            );
          }
          const { Icon } = describeWeather(current.weather_code);
          return (
            <div className="flex min-w-0 items-center justify-center gap-1 px-1 text-center">
              <Icon className="h-3.5 w-3.5 shrink-0 text-[#0047A0]" />
              <div className="min-w-0">
                <p className="text-[9px] font-medium text-slate-400">Gdańsk</p>
                <p className="text-xs font-bold text-slate-900">{Math.round(current.temperature_2m)}°C</p>
              </div>
            </div>
          );
        })()}
        </div>
      )}

      {mode !== 'header' && (
        <div className="mb-4 hidden grid-cols-2 gap-2.5 sm:mb-5 sm:grid lg:grid-cols-4 sm:gap-3">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 shadow-xs sm:px-3.5 sm:py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-500">
              🇰🇷 Czas w Korei <span className="text-slate-400">KST ({clocks.offsetLabel})</span>
            </p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0">
              <span className="font-mono text-base font-bold text-[#0047A0] sm:text-lg">{clocks.korea.time}</span>
              <span className="text-[11px] text-slate-500 sm:text-xs">{clocks.korea.date}</span>
            </div>
          </div>
          <Clock className="h-4 w-4 shrink-0 text-[#CD2E3A] sm:h-5 sm:w-5" />
        </div>

        {renderWeatherCard('Seul', '서울', weather?.seoul)}

        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 shadow-xs sm:px-3.5 sm:py-2.5 lg:border-l-2 lg:border-l-slate-300 lg:pl-4">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-500">
              🇵🇱 Czas w Polsce
            </p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0">
              <span className="font-mono text-base font-bold text-slate-800 sm:text-lg">{clocks.gdansk.time}</span>
              <span className="text-[11px] text-slate-500 sm:text-xs">{clocks.gdansk.date}</span>
            </div>
          </div>
          <Clock className="h-4 w-4 shrink-0 text-slate-400 sm:h-5 sm:w-5" />
        </div>

        {renderWeatherCard('Gdańsk', 'PL', weather?.gdansk)}
        </div>
      )}
    </>
  );
}
