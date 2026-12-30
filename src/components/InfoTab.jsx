import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Maximize2, MapPin, Phone, ShieldAlert, Sparkles, Volume2, X } from 'lucide-react';

const PHRASES = [
  {
    id: 'hello',
    category: 'Podstawy',
    pl: 'Dzień dobry / Cześć',
    ko: '안녕하세요',
    pron: 'An-njong-ha-se-jo',
    audioSrc: './audio/phrases/hello.mp3',
  },
  {
    id: 'thanks',
    category: 'Podstawy',
    pl: 'Dziękuję bardzo',
    ko: '감사합니다',
    pron: 'Kam-sa-ham-ni-da',
    audioSrc: './audio/phrases/thanks.mp3',
  },
  {
    id: 'excuse',
    category: 'Podstawy',
    pl: 'Przepraszam (zaczepienie / uwaga)',
    ko: '저기요 / 실례합니다',
    pron: 'Dżo-gi-jo / Sil-le-ham-ni-da',
    audioSrc: './audio/phrases/excuse.mp3',
  },
  {
    id: 'no-korean',
    category: 'Podstawy',
    pl: 'Nie mówię po koreańsku',
    ko: '한국어를 못 해요',
    pron: 'Han-gu-go-ryl mot he-jo',
    audioSrc: './audio/phrases/no-korean.mp3',
  },
  {
    id: 'no-meat',
    category: 'Jedzenie',
    pl: 'Poproszę bez mięsa',
    ko: '고기 빼주세요',
    pron: 'Ko-gi pe-dżu-se-jo',
    audioSrc: './audio/phrases/no-meat.mp3',
  },
  {
    id: 'not-spicy',
    category: 'Jedzenie',
    pl: 'Nie jem ostrego / Proszę łagodne',
    ko: '안 맵게 해주세요',
    pron: 'An mep-ke he-dżu-se-jo',
    audioSrc: './audio/phrases/not-spicy.mp3',
  },
  {
    id: 'water',
    category: 'Jedzenie',
    pl: 'Poproszę wodę',
    ko: '물 좀 주세요',
    pron: 'Mul dżom dżu-se-jo',
    audioSrc: './audio/phrases/water.mp3',
  },
  {
    id: 'bill',
    category: 'Jedzenie',
    pl: 'Poproszę rachunek',
    ko: '계산해 주세요',
    pron: 'Kie-san-he dżu-se-jo',
    audioSrc: './audio/phrases/bill.mp3',
  },
  {
    id: 'card',
    category: 'Zakupy',
    pl: 'Czy mogę zapłacić kartą?',
    ko: '카드 결제 되나요?',
    pron: 'Ka-dy kiol-dże dłe-na-jo?',
    audioSrc: './audio/phrases/card.mp3',
  },
  {
    id: 'how-much',
    category: 'Zakupy',
    pl: 'Ile to kosztuje?',
    ko: '얼마예요?',
    pron: 'Ol-ma-je-jo?',
    audioSrc: './audio/phrases/how-much.mp3',
  },
  {
    id: 'tmoney',
    category: 'Transport',
    pl: 'Chcę doładować kartę T-money',
    ko: '티머니 충전해 주세요',
    pron: 'Ti-mo-ni czung-dżon-he dżu-se-jo',
    audioSrc: './audio/phrases/charge-tmoney.mp3',
  },
  {
    id: 'stop-here',
    category: 'Transport',
    pl: 'Proszę zatrzymać się tutaj (taxi)',
    ko: '여기서 세워 주세요',
    pron: 'Jo-gi-so se-ło dżu-se-jo',
    audioSrc: './audio/phrases/stop-here.mp3',
  },
  {
    id: 'toilet',
    category: 'Podstawy',
    pl: 'Gdzie jest toaleta?',
    ko: '화장실이 어디예요?',
    pron: 'Hła-dżang-si-ri o-di-je-jo?',
    audioSrc: './audio/phrases/where-toilet.mp3',
  },
];

const PLACES = [
  { name: 'Lotnisko Incheon (Terminal 1/2)', ko: '인천국제공항', note: 'Przylot / AREX do Seulu' },
  { name: 'Dworzec Seul (AREX / KTX)', ko: '서울역', note: 'Główny węzeł kolejowy' },
  { name: 'Myeongdong / Euljiro', ko: '서울 명동 · 을지로', note: 'Centrum, kawiarnie, metro' },
  { name: 'Pałac Gyeongbokgung', ko: '경복궁', note: 'Architektura i poranne kadry' },
  { name: 'Bukchon Hanok Village', ko: '북촌한옥마을', note: 'Tradycyjna zabudowa hanok' },
  { name: 'Seongsu-dong', ko: '성수동', note: 'Street photo, kawiarnie i solo jedzenie' },
];

const EMERGENCY = [
  { number: '112', label: 'Policja', desc: 'Nagłe zagrożenie i pomoc policyjna' },
  { number: '119', label: 'Pogotowie / Straż', desc: 'Pomoc medyczna i pożar' },
  { number: '1330', label: 'Korea Travel Hotline', desc: 'Informacja turystyczna 24/7 (ENG) i tłumacz' },
  { number: '+82 2 723 9681', label: 'Ambasada RP w Seulu', desc: '주한 폴란드 대사관 · 20-1 Samcheong-ro, Jongno-gu' },
];

const PRACTICAL_TIPS = [
  'Naver Map lub KakaoMap zamiast Google Maps — Google nie wyznacza w Korei tras pieszych ani nawigacji.',
  'Karta T-money do metra i autobusów: kupisz i doładujesz gotówką w sklepach CU, GS25 lub 7-Eleven.',
  'Gniazdka elektryczne: typ C/F (220V), takie same jak w Polsce — ciężkie przejściówki nie są potrzebne.',
  'Napiwki w restauracjach i taksówkach nie są praktykowane i mogą być odebrane jako pomyłka.',
  'Papago działa znacznie dokładniej niż Tłumacz Google przy koreańskim menu i znakach.',
  'Jedzenie solo (혼밥, honbap): kimbap, bibimbap, mandu i kawiarnie są przyjazne dla 1 osoby; bez ryb i owoców morza powiedz „해산물 빼주세요” (he-san-mul pe-dżu-se-jo).',
];

const CATEGORIES = ['Wszystkie', 'Podstawy', 'Jedzenie', 'Zakupy', 'Transport'];

export default function InfoTab() {
  const [category, setCategory] = useState('Wszystkie');
  const [copiedId, setCopiedId] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const [fullscreenPhrase, setFullscreenPhrase] = useState(null);
  const [speechVoices, setSpeechVoices] = useState([]);
  const audioRef = useRef(null);

  const canSpeak = typeof window !== 'undefined'
    && 'speechSynthesis' in window
    && typeof window.SpeechSynthesisUtterance !== 'undefined';

  useEffect(() => {
    if (!canSpeak) return undefined;

    const loadVoices = () => {
      setSpeechVoices(window.speechSynthesis.getVoices?.() ?? []);
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis?.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [canSpeak]);

  const speakPhrase = (phrase) => {
    if (phrase.audioSrc) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      const audio = new Audio(phrase.audioSrc);
      audioRef.current = audio;
      setSpeakingId(phrase.id);
      audio.onended = () => setSpeakingId((prev) => (prev === phrase.id ? null : prev));
      audio.onerror = () => {
        setSpeakingId((prev) => (prev === phrase.id ? null : prev));
        speakWithSystemVoice(phrase);
      };

      const playPromise = audio.play();
      if (playPromise?.catch) {
        playPromise.catch(() => {
          setSpeakingId((prev) => (prev === phrase.id ? null : prev));
          speakWithSystemVoice(phrase);
        });
      }
      return;
    }

    speakWithSystemVoice(phrase);
  };

  const speakWithSystemVoice = (phrase) => {
    if (!canSpeak) return;
    const synthesis = window.speechSynthesis;
    synthesis.cancel();

    const utterance = new window.SpeechSynthesisUtterance(phrase.ko);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.9;
    utterance.volume = 1;
    utterance.pitch = 1;

    const koreanVoice = speechVoices.find((voice) =>
      voice.lang?.toLowerCase().replace('_', '-').startsWith('ko')
    );
    if (koreanVoice) utterance.voice = koreanVoice;

    utterance.onend = () => setSpeakingId((prev) => (prev === phrase.id ? null : prev));
    utterance.onerror = () => setSpeakingId((prev) => (prev === phrase.id ? null : prev));
    setSpeakingId(phrase.id);
    synthesis.resume?.();
    synthesis.speak(utterance);
    synthesis.resume?.();
  };

  const visiblePhrases = category === 'Wszystkie'
    ? PHRASES
    : PHRASES.filter((p) => p.category === category);

  const copyText = async (id, text) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // clipboard unavailable in restricted contexts
    }
  };

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-start gap-3">
          <span className="text-2xl" aria-hidden="true">🇰🇷</span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">Podsumowanie wyjazdu (Solo)</h2>
              <span className="rounded-full bg-[#CD2E3A]/10 px-2 py-0.5 text-[11px] font-medium text-[#CD2E3A]">
                Koniec lutego 2027
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-700">Seul, Korea Południowa · 서울</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 shrink-0 text-[#0047A0]" />
                Gdańsk (GDN)
              </span>
              <span>→</span>
              <span>Helsinki (HEL)</span>
              <span>→</span>
              <span>인천·서울 Incheon / Seul</span>
            </div>
          </div>
        </div>
      </section>

      {/* Rozmówki offline */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Rozmówki offline · 회화</h2>
            <p className="text-xs text-slate-500">Kliknij ikonę ekranu, aby pokazać duży napis po koreańsku.</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  category === cat
                    ? 'bg-[#0047A0] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {visiblePhrases.map((phrase) => (
            <div
              key={phrase.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">{phrase.pl}</p>
                <p className="mt-0.5 text-lg font-bold text-slate-900">{phrase.ko}</p>
                <p className="text-xs text-[#0047A0]">{phrase.pron}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {(canSpeak || phrase.audioSrc) && (
                  <button
                    type="button"
                    onClick={() => speakPhrase(phrase)}
                    className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 bg-white transition ${
                      speakingId === phrase.id
                        ? 'border-[#0047A0] text-[#0047A0] bg-[#0047A0]/5'
                        : 'text-slate-500 hover:text-[#0047A0]'
                    }`}
                    title="Odsłuchaj wymowę po koreańsku"
                    aria-label={`Odsłuchaj ${phrase.pl}`}
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => copyText(phrase.id, phrase.ko)}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-[#0047A0]"
                  title="Kopiuj po koreańsku"
                  aria-label={`Kopiuj ${phrase.pl}`}
                >
                  {copiedId === phrase.id ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setFullscreenPhrase(phrase)}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-[#CD2E3A]"
                  title="Pokaż na dużym ekranie"
                  aria-label={`Pokaż ${phrase.pl} na dużym ekranie`}
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Miejsca w Hangulu do Naver Map */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#0047A0]" />
          <h2 className="text-base font-bold text-slate-900">Miejsca w Hangulu (do Naver Map / taxi)</h2>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {PLACES.map((place) => (
            <div
              key={place.ko}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">{place.name}</p>
                <p className="text-base font-bold text-[#0047A0]">{place.ko}</p>
                <p className="text-xs text-slate-500">{place.note}</p>
              </div>
              <button
                type="button"
                onClick={() => copyText(place.ko, place.ko)}
                className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-[#0047A0]"
                title="Kopiuj nazwę"
                aria-label={`Kopiuj ${place.name}`}
              >
                {copiedId === place.ko ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Numery alarmowe i wskazówki */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#CD2E3A]" />
            <h2 className="text-base font-bold text-slate-900">Numery alarmowe</h2>
          </div>
          <div className="space-y-2.5">
            {EMERGENCY.map((item) => (
              <div key={item.number} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
                <a
                  href={`tel:${item.number.replace(/\s+/g, '')}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-[#CD2E3A] shadow-xs ring-1 ring-slate-200 hover:bg-rose-50"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{item.number}</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#0047A0]" />
            <h2 className="text-base font-bold text-slate-900">Ściągawka praktyczna</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-700">
            {PRACTICAL_TIPS.map((tip) => (
              <li key={tip} className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed sm:text-sm">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0047A0]" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Modal dużego ekranu dla wybranej frazy */}
      {fullscreenPhrase && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={fullscreenPhrase.pl}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-xs"
          onClick={() => setFullscreenPhrase(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl bg-white p-6 text-center shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setFullscreenPhrase(null)}
              className="absolute right-3 top-3 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Zamknij podgląd"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="text-sm font-medium text-slate-500">{fullscreenPhrase.pl}</p>
            <p className="my-6 break-keep text-4xl font-bold leading-snug text-slate-900 sm:text-5xl">
              {fullscreenPhrase.ko}
            </p>
            <p className="text-base font-medium text-[#0047A0]">{fullscreenPhrase.pron}</p>
            {(canSpeak || fullscreenPhrase.audioSrc) && (
              <button
                type="button"
                onClick={() => speakPhrase(fullscreenPhrase)}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0047A0] px-4 py-2 text-sm font-medium text-white hover:bg-[#003880]"
              >
                <Volume2 className="h-4 w-4" />
                <span>Odsłuchaj wymowę</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
