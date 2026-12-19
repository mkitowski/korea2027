import { useEffect, useState } from 'react';
import { Clock, Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun, Wind } from 'lucide-react';

const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=37.5665,33.4996&longitude=126.9780,126.5312&current=temperature_2m,weather_code,wind_speed_10m&timezone=Asia%2FSeoul';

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

function getKoreaTime() {
  const now = new Date();
  const time = new Intl.DateTimeFormat('pl-PL', {
    timeZone: 'Asia/Seoul',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(now);
  const date = new Intl.DateTimeFormat('pl-PL', {
    timeZone: 'Asia/Seoul',
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  }).format(now);
  return { time, date };
}

export default function KoreaLiveBar() {
  const [koreaTime, setKoreaTime] = useState(getKoreaTime);
  const [weather, setWeather] = useState(null);
  const [weatherError, setWeatherError] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setKoreaTime(getKoreaTime()), 1000);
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
          jeju: data[1].current,
        });
        setWeatherError(false);
      } catch {
        if (active) setWeatherError(true);
      }
    };

    loadWeather();
    const interval = setInterval(loadWeather, 15 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const renderWeatherCard = (city, hangul, current) => {
    if (weatherError) {
      return (
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {city} <span className="text-slate-400">{hangul}</span>
            </p>
            <p className="text-xs text-slate-400">Brak danych pogodowych</p>
          </div>
        </div>
      );
    }

    if (!current) {
      return (
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {city} <span className="text-slate-400">{hangul}</span>
            </p>
            <p className="text-xs text-slate-400">Ładowanie pogody...</p>
          </div>
        </div>
      );
    }

    const { label, Icon } = describeWeather(current.weather_code);
    const temp = Math.round(current.temperature_2m);
    const wind = Math.round(current.wind_speed_10m);

    return (
      <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 shadow-xs">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {city} <span className="text-slate-400">{hangul}</span>
          </p>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="text-lg font-bold text-slate-900">{temp}°C</span>
            <span className="text-xs text-slate-600">{label}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Icon className="h-5 w-5 text-[#0047A0]" />
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
            <Wind className="h-3 w-3" />
            {wind} km/h
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="mb-5 grid gap-3 sm:grid-cols-3">
      <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 shadow-xs">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Czas w Korei <span className="text-slate-400">KST (UTC+9)</span>
          </p>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="font-mono text-lg font-bold text-[#0047A0]">{koreaTime.time}</span>
            <span className="text-xs text-slate-500">{koreaTime.date}</span>
          </div>
        </div>
        <Clock className="h-5 w-5 text-[#CD2E3A]" />
      </div>

      {renderWeatherCard('Seul', '서울', weather?.seoul)}
      {renderWeatherCard('Jeju', '제주', weather?.jeju)}
    </div>
  );
}
