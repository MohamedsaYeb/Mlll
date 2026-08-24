import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
  startTransition,
} from "react";
import { motion, AnimatePresence } from "motion/react";
import { dailyHadithData } from "@/data/dailyHadithData";
import {
  detectCalcMethodByLocation,
  detectAsrSchoolByLocation,
} from "@/utils/locationDetection";
import type { CalculationMethod, AsrSchool } from "@/utils/locationDetection";
import {
  calculatePrayerTimes,
  getLocalTimeMinutes,
  getLocalNowForCountdown,
} from "@/utils/prayerTimes";
import type { PrayerItem } from "@/utils/prayerTimes";
import ManualLocationDialog from "@/components/ManualLocationDialog";
import AzkarTabScreen from "@/components/AzkarTabScreen";
import AzkarCounterScreen from "@/components/AzkarCounterScreen";
import SplashScreen from "@/components/SplashScreen";
import HadithBooksScreen from "@/components/HadithBooksScreen";
import { SakeenahAIScreen } from "@/components/SakeenahAIScreen";
import AsmaAlHusnaScreen from "@/components/AsmaAlHusnaScreen";
import { HajjUmrahGatewayScreen } from "@/components/hajj-umrah/HajjUmrahGatewayScreen";
import { IslamicQuizGatewayScreen } from "@/components/islamic-quiz/IslamicQuizGatewayScreen";
import { PrayerCardSpeakerIcon } from "@/components/PrayerCardSpeakerIcon";
import { WeatherDisplay } from "@/components/WeatherDisplay";
import { HadithCard } from "@/components/HadithCard";
import type { AllPrayersPreferences } from "@/types/prayer-settings";
import { loadPrayerPreferences, savePrayerPreferences, prayerKeyToSettingsId } from "@/types/prayer-settings";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Library,
} from "lucide-react";
import {
  PrayerKey,
  TabType,
  AzkarCounterType,
  WeatherData,
} from "@/types/app.types";
import {
  backgrounds,
  prayerReflections,
} from "@/constants/prayerContent";
import {
  ringRadius,
  ringLength,
  TOTAL_SLIDES,
  SWIPE_THRESHOLD_PX,
  SWIPE_VELOCITY_PX,
  DIRECTION_LOCK_PX,
} from "@/constants/uiConstants";
import {
  getCurrentPrayerIndex,
  getCountdownSeconds,
  formatCountdown,
} from "@/utils/timeHelpers";
import {
  HomeIcon,
  AdhkarIcon,
  LocationPin,
} from "@/components/icons/AppIcons";

const ALL_PRAYER_KEYS: PrayerKey[] = [
  "fajr",
  "sunrise",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

export default function App() {
  /* ── State ── */
  const [now, setNow] = useState(() => new Date());
  const [currentSlide, setCurrentSlide] = useState(0);
  const [previewPrayerKey, setPreviewPrayerKey] = useState<PrayerKey | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("main");
  const [showLocationDialog, setShowLocationDialog] = useState(false);
  const [showAzkarCounter, setShowAzkarCounter] = useState(false);
  const [showAsmaAlHusna, setShowAsmaAlHusna] = useState(false);
  const [showHajjUmrah, setShowHajjUmrah] = useState(false);
  const [showIslamicQuiz, setShowIslamicQuiz] = useState(false);
  const [azkarCounterType, setAzkarCounterType] =
    useState<AzkarCounterType>("morning");
  const [hisnCategory, setHisnCategory] = useState<string>("");

  const [booksHideNav, setBooksHideNav] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  /* ── Per-Prayer Notification Preferences ── */
  const [prayerPrefs, setPrayerPrefs] = useState<AllPrayersPreferences>(() => loadPrayerPreferences());
  const [isSecondaryTimesExpanded, setIsSecondaryTimesExpanded] = useState(false);

  const [isAutoLocation, setIsAutoLocation] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("app_isAutoLocation");
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  const [cityName, setCityName] = useState<string>(() => {
    try {
      return localStorage.getItem("app_cityName") || "القاهرة، مصر";
    } catch {
      return "القاهرة، مصر";
    }
  });

  const [cityLat, setCityLat] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("app_cityLat");
      return saved ? parseFloat(saved) : 30.0444;
    } catch {
      return 30.0444;
    }
  });

  const [cityLon, setCityLon] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("app_cityLon");
      return saved ? parseFloat(saved) : 31.2357;
    } catch {
      return 31.2357;
    }
  });

  const [calcMethod, setCalcMethod] = useState<CalculationMethod>(() => {
    try {
      const saved = localStorage.getItem("app_calcMethod") as CalculationMethod;
      return saved || "EGYPTIAN";
    } catch {
      return "EGYPTIAN";
    }
  });

  const [asrSchool, setAsrSchool] = useState<AsrSchool>(() => {
    try {
      const saved = localStorage.getItem("app_asrSchool") as AsrSchool;
      return saved || "STANDARD";
    } catch {
      return "STANDARD";
    }
  });

  const [weather, setWeather] = useState<WeatherData | null>(null);

  /* ── Effects ── */
  useEffect(() => {
    let isMounted = true;
    async function fetchWeather() {
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${cityLat}&longitude=${cityLon}&current_weather=true`,
        );
        const data = await res.json();
        if (isMounted && data.current_weather) {
          setWeather({
            temp: Math.round(data.current_weather.temperature),
            conditionCode: data.current_weather.weathercode,
            isDay: data.current_weather.is_day === 1,
          });
        }
      } catch (e) {
        console.warn("Failed to fetch weather", e);
      }
    }
    fetchWeather();
    return () => {
      isMounted = false;
    };
  }, [cityLat, cityLon]);

  /* ── Dynamic prayer schedule ── */
  const prayerSchedule = useMemo<PrayerItem[]>(
    () => calculatePrayerTimes(now, cityLat, cityLon, calcMethod, asrSchool),
    [
      now.getDate(),
      now.getMonth(),
      now.getFullYear(),
      cityLat,
      cityLon,
      calcMethod,
      asrSchool,
    ],
  );

  /* ── Auto location & calculation method detection ── */
  const handleCitySelected = useCallback(
    (name: string, lat: number, lon: number) => {
      setCityName(name);
      setCityLat(lat);
      setCityLon(lon);
      localStorage.setItem("app_cityName", name);
      localStorage.setItem("app_cityLat", lat.toString());
      localStorage.setItem("app_cityLon", lon.toString());

      const detectedMethod = detectCalcMethodByLocation(lat, lon);
      const detectedSchool = detectAsrSchoolByLocation(lat, lon);
      setCalcMethod(detectedMethod);
      setAsrSchool(detectedSchool);
      localStorage.setItem("app_calcMethod", detectedMethod);
      localStorage.setItem("app_asrSchool", detectedSchool);
    },
    [],
  );

  const handleRetryGPS = useCallback(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          setCityLat(lat);
          setCityLon(lon);
          localStorage.setItem("app_cityLat", lat.toString());
          localStorage.setItem("app_cityLon", lon.toString());

          const detectedMethod = detectCalcMethodByLocation(lat, lon);
          const detectedSchool = detectAsrSchoolByLocation(lat, lon);
          setCalcMethod(detectedMethod);
          setAsrSchool(detectedSchool);
          localStorage.setItem("app_calcMethod", detectedMethod);
          localStorage.setItem("app_asrSchool", detectedSchool);

          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=ar`,
            );
            const data = await res.json();
            if (data && data.address) {
              const city =
                data.address.city ||
                data.address.town ||
                data.address.state ||
                "موقعي الحالي";
              const country = data.address.country || "";
              const full = country ? `${city}، ${country}` : city;
              setCityName(full);
              localStorage.setItem("app_cityName", full);
            }
          } catch {
            setCityName("موقعي الحالي");
          }
        },
        () => {},
      );
    }
  }, []);

  /* ── 1-second interval for clock ── */
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  /* ── Scroll listener ── */
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* ── Computed prayer state ── */
  const state = useMemo(() => {
    const nowMinutes = getLocalTimeMinutes(now);
    const dateStrings = {
      hijriDate: new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now),
      gregorianDate: new Intl.DateTimeFormat("ar-EG", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(now),
    };

    const currentIndex = getCurrentPrayerIndex(nowMinutes, prayerSchedule);
    const current = prayerSchedule[currentIndex];
    const nextIndex = (currentIndex + 1) % prayerSchedule.length;
    const next = prayerSchedule[nextIndex];

    const localNow = getLocalNowForCountdown(now);
    const remainingSeconds = getCountdownSeconds(localNow, next.minutes);
    const countdownLabel = formatCountdown(remainingSeconds);

    let windowMinutes = next.minutes - current.minutes;
    if (windowMinutes <= 0) windowMinutes += 24 * 60;
    const totalWindowSec = windowMinutes * 60;
    const progress = Math.max(
      0,
      Math.min(1, 1 - remainingSeconds / totalWindowSec),
    );

    const augmentedSchedule = prayerSchedule.map((p, idx) => ({
      ...p,
      isActive: idx === currentIndex,
    }));

    return {
      current,
      next,
      progress,
      countdownLabel,
      hijriDate: dateStrings.hijriDate,
      gregorianDate: dateStrings.gregorianDate,
      background: backgrounds[current.key],
      reflection: prayerReflections[current.key],
      heroPrayerName: current.name,
      nowMinutes,
      augmentedSchedule,
    };
  }, [now, prayerSchedule]);

  /* ── Displayed prayer resolution ── */
  const displayedPrayerKey: PrayerKey = useMemo(() => {
    if (previewPrayerKey !== null) return previewPrayerKey;
    return state.current.key;
  }, [previewPrayerKey, state.current.key]);

  const displayedPrayerItem = useMemo(
    () =>
      prayerSchedule.find((p) => p.key === displayedPrayerKey) || state.current,
    [prayerSchedule, displayedPrayerKey, state.current],
  );
  const displayedBackground = backgrounds[displayedPrayerKey];
  const displayedReflection = prayerReflections[displayedPrayerKey];

  const handleNextPrayerPreview = useCallback(() => {
    const currentIndex = ALL_PRAYER_KEYS.indexOf(displayedPrayerKey);
    const nextIndex = (currentIndex + 1) % ALL_PRAYER_KEYS.length;
    setPreviewPrayerKey(ALL_PRAYER_KEYS[nextIndex]);
  }, [displayedPrayerKey]);

  const handlePrevPrayerPreview = useCallback(() => {
    const currentIndex = ALL_PRAYER_KEYS.indexOf(displayedPrayerKey);
    const prevIndex =
      (currentIndex - 1 + ALL_PRAYER_KEYS.length) % ALL_PRAYER_KEYS.length;
    setPreviewPrayerKey(ALL_PRAYER_KEYS[prevIndex]);
  }, [displayedPrayerKey]);

  const handleResetToCurrentPrayer = useCallback(() => {
    setPreviewPrayerKey(null);
  }, []);

  /* ── Secondary prayer times calculation ── */
  const secondaryTimes = useMemo(() => {
    const sunriseP = prayerSchedule.find((p) => p.key === "sunrise");
    const maghribP = prayerSchedule.find((p) => p.key === "maghrib");
    const fajrP = prayerSchedule.find((p) => p.key === "fajr");

    if (!sunriseP || !maghribP || !fajrP) {
      return { duha: "--:--", midnight: "--:--", tahajjud: "--:--" };
    }

    const formatMin = (totalMins: number) => {
      let m = Math.round(totalMins) % (24 * 60);
      if (m < 0) m += 24 * 60;
      const h24 = Math.floor(m / 60);
      const mins = m % 60;
      const h12 = h24 % 12 || 12;
      const mm = mins < 10 ? `0${mins}` : `${mins}`;
      return `${h12}:${mm}`;
    };

    const duhaMins = sunriseP.minutes + 15;
    let nightDuration = fajrP.minutes - maghribP.minutes;
    if (nightDuration < 0) nightDuration += 24 * 60;

    const midnightMins = maghribP.minutes + nightDuration / 2;
    const tahajjudMins = maghribP.minutes + (nightDuration * 2) / 3;

    return {
      duha: formatMin(duhaMins),
      midnight: formatMin(midnightMins),
      tahajjud: formatMin(tahajjudMins),
    };
  }, [prayerSchedule]);

  /* ── Daily Hadith for today ── */
  const todayHadith = useMemo(() => {
    return dailyHadithData.getTodayHadith();
  }, []);

  /* ── Touch gestures for card carousel ── */
  const touchState = useRef({
    startX: 0,
    startY: 0,
    startTime: 0,
    isDragging: false,
    isHorizontal: null as boolean | null,
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    touchState.current = {
      startX: e.touches[0].clientX,
      startY: e.touches[0].clientY,
      startTime: Date.now(),
      isDragging: true,
      isHorizontal: null,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchState.current.isDragging) return;
    const dx = e.touches[0].clientX - touchState.current.startX;
    const dy = e.touches[0].clientY - touchState.current.startY;

    if (touchState.current.isHorizontal === null) {
      if (
        Math.abs(dx) > DIRECTION_LOCK_PX ||
        Math.abs(dy) > DIRECTION_LOCK_PX
      ) {
        touchState.current.isHorizontal = Math.abs(dx) > Math.abs(dy);
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchState.current.isDragging) return;
    const dx = e.changedTouches[0].clientX - touchState.current.startX;
    const dt = Date.now() - touchState.current.startTime;
    const velocity = Math.abs(dx) / dt;

    if (touchState.current.isHorizontal) {
      if (
        Math.abs(dx) > SWIPE_THRESHOLD_PX ||
        velocity > SWIPE_VELOCITY_PX
      ) {
        if (dx > 0) {
          goToSlide(Math.max(0, currentSlide - 1));
        } else {
          goToSlide(Math.min(TOTAL_SLIDES - 1, currentSlide + 1));
        }
      }
    }
    touchState.current.isDragging = false;
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    if (containerRef.current) {
      const width = containerRef.current.clientWidth;
      containerRef.current.scrollTo({
        left: -(index * width),
        behavior: "smooth",
      });
    }
  };

  /* ── Subscreen Handlers ── */
  const handleOpenAzkarCounter = useCallback((type: AzkarCounterType) => {
    setAzkarCounterType(type);
    setShowAzkarCounter(true);
  }, []);

  const handleOpenHisnCategory = useCallback((category: string) => {
    setHisnCategory(category);
    setAzkarCounterType("hisn");
    setShowAzkarCounter(true);
  }, []);

  const handleOpenAsmaAlHusna = useCallback(() => {
    setShowAsmaAlHusna(true);
  }, []);

  const handleCloseAsmaAlHusna = useCallback(() => {
    setShowAsmaAlHusna(false);
  }, []);

  const handleOpenHajjUmrah = useCallback(() => {
    setShowHajjUmrah(true);
  }, []);

  const handleCloseHajjUmrah = useCallback(() => {
    setShowHajjUmrah(false);
  }, []);

  const handleOpenIslamicQuiz = useCallback(() => {
    setShowIslamicQuiz(true);
  }, []);

  const handleCloseIslamicQuiz = useCallback(() => {
    setShowIslamicQuiz(false);
  }, []);

  const handleBackToMain = useCallback(() => {
    startTransition(() => {
      setActiveTab("main");
    });
  }, []);

  // Speaker button toggle for prayer sound
  const handleTogglePrayerSound = useCallback((prayerKey: PrayerKey) => {
    const sid = prayerKeyToSettingsId(prayerKey);
    if (!sid) return;
    setPrayerPrefs((prev) => {
      const currentPref = prev[sid];
      const isEnabled = currentPref ? currentPref.enabled : true;
      const updated = {
        ...prev,
        [sid]: {
          ...currentPref,
          enabled: !isEnabled,
        },
      };
      savePrayerPreferences(updated);
      return updated;
    });
  }, []);

  return (
    <div
      className="relative min-h-screen bg-[#ece7de] text-[#2b1a10] selection:bg-[#deab65] selection:text-[#2b1a10]"
      dir="rtl"
    >
      {/* ── Splash Screen (2.5s) ── */}
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      {/* ── Asma Al-Husna Gateway Screen ── */}
      {showAsmaAlHusna && (
        <AsmaAlHusnaScreen onClose={handleCloseAsmaAlHusna} />
      )}

      {/* ── Hajj & Umrah Gateway Screen ── */}
      {showHajjUmrah && (
        <HajjUmrahGatewayScreen onClose={handleCloseHajjUmrah} />
      )}

      {/* ── Islamic Quiz Gateway Screen ── */}
      {showIslamicQuiz && (
        <IslamicQuizGatewayScreen onClose={handleCloseIslamicQuiz} />
      )}

      {/* ── Location Dialog Overlay ── */}
      <ManualLocationDialog
        isOpen={showLocationDialog}
        onClose={() => setShowLocationDialog(false)}
        onCitySelected={handleCitySelected}
        onAutoLocationRequest={() => {
          setIsAutoLocation(true);
          handleRetryGPS();
        }}
        isAutoLocation={isAutoLocation}
        setIsAutoLocation={setIsAutoLocation}
        currentCityName={cityName}
        currentLat={cityLat}
        currentLon={cityLon}
      />

      {/* ── Screens Container ── */}
      <div className="relative w-full min-h-screen">
        {/* TAB: MAIN (Prayer Screen) */}
        <div
          className={
            activeTab === "main" && !showAzkarCounter ? "block" : "hidden"
          }
        >
          <section className="relative isolate min-h-[72vh] overflow-hidden">
            {/* Dynamic Animated Prayer Background with Luxury Gradient */}
            <AnimatePresence mode="wait">
              <motion.div
                key={displayedPrayerKey}
                style={{ background: displayedBackground }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="absolute inset-0 h-full w-full pointer-events-none -z-10"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-[#ece7de] pointer-events-none -z-10" />

            <div className="relative mx-auto w-full max-w-[390px] px-4 pb-7 pt-6">
              {/* ── Fixed Floating Glassmorphic Header ── */}
              <AnimatePresence>
                {isScrolled && (
                  <motion.div
                    initial={{ opacity: 0, y: -20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    className="fixed top-4 left-0 right-0 z-50 mx-auto w-full max-w-[390px] px-4 flex items-center justify-center pointer-events-none"
                  >
                    <div className="pointer-events-auto cut-crystal-capsule px-6 h-10 rounded-full shadow-md flex items-center justify-center text-[#2b1a10]">
                      <span className="text-[17px] font-display font-black leading-none pt-[1px]">
                        سَكِينَة
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <header
                className="mb-8 flex items-center justify-between text-[#fff9f1] transition-all duration-300 ease-in-out"
                style={{
                  opacity: isScrolled ? 0 : 1,
                  pointerEvents: isScrolled ? "none" : "auto",
                  transform: isScrolled
                    ? "translateY(-10px) scale(0.95)"
                    : "translateY(0) scale(1)",
                }}
              >
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowLocationDialog(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm transition-all hover:bg-white/20 text-xs font-bold text-white shadow-sm"
                  >
                    <LocationPin />
                    <span>{cityName.split("،")[0]}</span>
                  </button>
                </div>
                <div className="text-left">
                  <p className="text-[10px] tracking-[0.24em] text-white/70 font-bold">
                    SAKINAH
                  </p>
                  <h1 className="text-[29px] font-display font-black leading-none">
                    سَكِينَة
                  </h1>
                </div>
              </header>

              <div className="flex flex-col text-[#fff9f1]">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col items-start gap-0.5">
                    <WeatherDisplay weather={weather} />
                    <button
                      onClick={() => setShowLocationDialog(true)}
                      className="flex items-center gap-1.5 text-xs font-bold text-white/90 hover:text-white transition-colors drop-shadow-sm"
                    >
                      <LocationPin />
                      <span>{cityName}</span>
                      <svg
                        viewBox="0 0 24 24"
                        className="h-3 w-3 opacity-70"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      >
                        <path d="M6 9L12 15L18 9" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* ── Prayer Background Carousel / Navigation Switcher ── */}
                <div className="mt-8 flex flex-col items-center justify-center">
                  <div className="flex items-center justify-between w-full max-w-[350px] px-1 gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrevPrayerPreview}
                      className="w-7 h-7 rounded-full bg-black/30 hover:bg-black/50 active:scale-90 flex items-center justify-center transition-all text-white/90 border border-white/15 backdrop-blur-md cursor-pointer shadow-sm hover:border-[#deab65]/50 shrink-0"
                      title="الصلاة السابقة"
                      aria-label="الصلاة السابقة"
                    >
                      <ChevronRight size={14} className="translate-x-[0.5px]" />
                    </button>

                    {/* Prayer selector pills */}
                    <div className="flex items-center justify-center gap-1 bg-black/30 backdrop-blur-md px-2 py-1 rounded-full border border-white/15 shadow-inner overflow-x-auto hide-scrollbar max-w-[270px]">
                      {ALL_PRAYER_KEYS.map((key) => {
                        const pItem = prayerSchedule.find((p) => p.key === key);
                        const isSelected = key === displayedPrayerKey;
                        const isRealCurrent = key === state.current.key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setPreviewPrayerKey(key)}
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all relative cursor-pointer ${
                              isSelected
                                ? "bg-[#deab65] text-[#2b1a10] shadow-sm font-black scale-105"
                                : "text-white/75 hover:text-white hover:bg-white/10"
                            }`}
                          >
                            <span>{pItem?.name || key}</span>
                            {isRealCurrent && !isSelected && (
                              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#deab65]"></span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleNextPrayerPreview}
                      className="w-7 h-7 rounded-full bg-black/30 hover:bg-black/50 active:scale-90 flex items-center justify-center transition-all text-white/90 border border-white/15 backdrop-blur-md cursor-pointer shadow-sm hover:border-[#deab65]/50 shrink-0"
                      title="الصلاة التالية"
                      aria-label="الصلاة التالية"
                    >
                      <ChevronLeft size={14} className="translate-x-[-0.5px]" />
                    </button>
                  </div>

                  {previewPrayerKey !== null &&
                    previewPrayerKey !== state.current.key && (
                      <motion.button
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        type="button"
                        onClick={handleResetToCurrentPrayer}
                        className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#fff9f1] bg-black/45 hover:bg-black/65 border border-[#deab65]/50 px-3 py-1 rounded-full backdrop-blur-md transition-all active:scale-95 shadow-sm cursor-pointer"
                      >
                        <RotateCcw size={11} className="text-[#deab65]" />
                        <span>
                          معاينة ({displayedPrayerItem.name}) — انقر للعودة للصلاة الحالية
                        </span>
                      </motion.button>
                    )}
                </div>

                {/* ── Dynamic Verse Reflection matching displayed prayer ── */}
                <div className="mt-6 mb-2 flex flex-col items-center justify-center text-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={displayedPrayerKey}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                      className="flex flex-col items-center max-w-[340px] space-y-3"
                    >
                      <p
                        className={`leading-relaxed drop-shadow-sm ${displayedReflection.isQuran ? "text-[18px] text-[#f4ecd8] font-medium font-serif" : "text-[15px] text-white/90 font-bold"}`}
                        style={
                          displayedReflection.isQuran
                            ? { lineHeight: "1.7" }
                            : {}
                        }
                      >
                        {displayedReflection.isQuran
                          ? `﴿ ${displayedReflection.text} ﴾`
                          : `« ${displayedReflection.text} »`}
                      </p>
                      <p className="text-[10px] font-bold text-white/80 tracking-wide bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm border border-white/10">
                        {displayedReflection.source}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* ===== SLIDER ===== */}
              <div
                ref={containerRef}
                className="mt-14 overflow-x-auto snap-x snap-mandatory flex hide-scrollbar pb-8 -mb-8 items-center"
                dir="rtl"
                onScroll={(e) => {
                  const target = e.currentTarget;
                  const slideWidth = target.clientWidth;
                  if (slideWidth > 0) {
                    const newIndex = Math.round(
                      Math.abs(target.scrollLeft) / slideWidth,
                    );
                    if (
                      newIndex !== currentSlide &&
                      newIndex >= 0 &&
                      newIndex < TOTAL_SLIDES
                    ) {
                      setCurrentSlide(newIndex);
                    }
                  }
                }}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                {/* ── Slide 1: Main Countdown Dial Ring ── */}
                <div className="w-full flex-shrink-0 snap-center flex flex-col items-center justify-center min-w-full">
                  <div className="relative flex h-[286px] w-[286px] items-center justify-center">
                    <svg
                      className="h-full w-full -rotate-90"
                      viewBox="0 0 286 286"
                    >
                      <circle
                        cx="143"
                        cy="143"
                        r={ringRadius}
                        stroke="rgba(255, 255, 255, 0.22)"
                        strokeWidth="1.5"
                        fill="none"
                      />
                      <circle
                        cx="143"
                        cy="143"
                        r={ringRadius}
                        stroke="rgba(222, 171, 101, 0.95)"
                        strokeWidth="2.5"
                        strokeDasharray={ringLength}
                        strokeDashoffset={
                          ringLength - ringLength * state.progress
                        }
                        strokeLinecap="round"
                        fill="none"
                        className="transition-all duration-1000 ease-linear"
                      />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-[#fff9f1]">
                      <p className="text-[13px] font-bold text-white/80 mb-1">
                        متبقي على صلاة {state.next.name}
                      </p>
                      <p
                        className="text-[44px] font-bold tracking-tight text-white leading-none font-mono tabular-nums drop-shadow-md"
                        dir="ltr"
                      >
                        {state.countdownLabel}
                      </p>
                      <p className="text-[12px] font-semibold text-white/70 mt-2">
                        {state.hijriDate}
                      </p>
                    </div>
                  </div>
                </div>

                {/* ── Slide 2: Daily Hadith Card ── */}
                <div className="w-full flex-shrink-0 snap-center flex items-center justify-center min-w-full px-2">
                  <HadithCard todayHadith={todayHadith} />
                </div>
              </div>

              {/* Slider Dots Indicator */}
              <div className="mt-8 flex justify-center items-center gap-1.5">
                {[0, 1].map((idx) => (
                  <button
                    key={idx}
                    onClick={() => goToSlide(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      currentSlide === idx
                        ? "w-6 bg-[#deab65]"
                        : "w-1.5 bg-black/20 hover:bg-black/30"
                    }`}
                    aria-label={`انتقل إلى الشريحة ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════════════════════════
              PRAYER SCHEDULE LIST
              ═══════════════════════════════════════════════════════════════ */}
          <section className="mx-auto w-full max-w-[390px] px-4 pt-4 pb-28">
            <div className="flex flex-col space-y-1">
              {state.augmentedSchedule.map((prayer) => {
                const isSelected = prayer.key === displayedPrayerKey;
                const isHighlighted = prayer.isActive;
                return (
                  <div
                    key={prayer.key}
                    onClick={() => setPreviewPrayerKey(prayer.key)}
                    className={`flex items-center justify-between px-4 py-3.5 rounded-[20px] transition-all cursor-pointer select-none ${
                      isSelected
                        ? "bg-[#b88a4f]/25 border border-[#b88a4f]/40 shadow-[0_4px_16px_rgba(184,138,79,0.1)]"
                        : isHighlighted
                        ? "bg-[#b88a4f]/15 border border-[#b88a4f]/25 shadow-[0_2px_8px_rgba(184,138,79,0.05)]"
                        : "bg-transparent border border-transparent hover:bg-[#f7f2ea]/40"
                    }`}
                  >
                    {/* Right Column: Prayer Name */}
                    <div className="w-1/3 flex items-center justify-start">
                      <span
                        className={`text-[15px] transition-colors ${
                          isSelected
                            ? "text-[#b88a4f] font-black"
                            : isHighlighted
                            ? "text-[#b88a4f] font-bold"
                            : "text-[#2b1a10]"
                        }`}
                      >
                        {prayer.name}
                      </span>
                    </div>

                    {/* Centered Column: Speaker Toggle Icon */}
                    <div
                      className="w-1/3 flex justify-center items-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <PrayerCardSpeakerIcon
                        mode={(() => {
                          const sid = prayerKeyToSettingsId(prayer.key);
                          return sid && prayerPrefs[sid] ? prayerPrefs[sid].mode : 'beep';
                        })()}
                        enabled={(() => {
                          const sid = prayerKeyToSettingsId(prayer.key);
                          return sid ? prayerPrefs[sid]?.enabled ?? true : true;
                        })()}
                        isActive={prayer.isActive}
                        onClick={() => handleTogglePrayerSound(prayer.key)}
                      />
                    </div>

                    {/* Left Column: Time Display */}
                    <div className="w-1/3 flex items-center justify-end">
                      <p
                        className={`text-[15px] font-bold tabular-nums tracking-tight transition-colors ${
                          isSelected || isHighlighted
                            ? "text-[#b88a4f]"
                            : "text-[#2b1a10]"
                        }`}
                        dir="rtl"
                      >
                        {prayer.time}
                        <span
                          className={`mr-1 text-[11px] font-bold ${
                            isSelected || isHighlighted
                              ? "text-[#b88a4f]"
                              : "text-[#7f6a55]"
                          }`}
                        >
                          {prayer.meridiem}
                        </span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Collapsible Separator with Line & Text */}
            <div className="relative flex items-center justify-center my-6">
              <div
                className="absolute inset-0 flex items-center"
                aria-hidden="true"
              >
                <div className="w-full border-t border-[#e6dccf]/70"></div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setIsSecondaryTimesExpanded(!isSecondaryTimesExpanded)
                }
                className="relative flex items-center gap-1.5 bg-[#ece7de] px-4 text-[#7f6a55] hover:text-[#2b1a10] transition-colors cursor-pointer text-[13px] font-bold select-none focus:outline-none"
              >
                <span>أوقات أخرى</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-300 text-[#7f6a55] ${
                    isSecondaryTimesExpanded ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            {/* List of Other Times */}
            <AnimatePresence>
              {isSecondaryTimesExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-4 px-4 pb-2 pt-1 text-[#2b1a10]">
                    <div className="flex items-center justify-between">
                      <span className="text-[14.5px] font-bold">الضحى</span>
                      <span className="text-[14.5px] font-bold tabular-nums tracking-tight text-[#b88a4f]">
                        {secondaryTimes.duha}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[14.5px] font-bold">
                        منتصف الليل
                      </span>
                      <span className="text-[14.5px] font-bold tabular-nums tracking-tight text-[#b88a4f]">
                        {secondaryTimes.midnight}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[14.5px] font-bold">
                        الثلث الأخير من الليل
                      </span>
                      <span className="text-[14.5px] font-bold tabular-nums tracking-tight text-[#b88a4f]">
                        {secondaryTimes.tahajjud}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>

        {/* TAB: AZKAR */}
        <div
          className={
            activeTab === "azkar" && !showAzkarCounter ? "block w-full overflow-x-hidden" : "hidden"
          }
        >
          <AzkarTabScreen
            onOpenAzkarCounter={handleOpenAzkarCounter}
            onOpenHisnCategory={handleOpenHisnCategory}
            onOpenAsmaAlHusna={handleOpenAsmaAlHusna}
            onOpenHajjUmrah={handleOpenHajjUmrah}
            onOpenIslamicQuiz={handleOpenIslamicQuiz}
          />
        </div>

        {/* TAB: HADITH BOOKS */}
        <div
          className={
            activeTab === "hadith" && !showAzkarCounter
              ? "block relative w-full h-full min-h-screen"
              : "hidden"
          }
        >
          <HadithBooksScreen
            onBack={handleBackToMain}
            onHideNavChange={setBooksHideNav}
          />
        </div>

        {/* TAB: SAKEENAH AI */}
        <div className={activeTab === "sakeenah-ai" && !showAzkarCounter ? "block relative w-full h-screen overflow-hidden" : "hidden"}>
          <SakeenahAIScreen onBack={handleBackToMain} />
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          AZKAR COUNTER FULLSCREEN OVERLAY
          ═══════════════════════════════════════════════════════════════ */}
      {showAzkarCounter && (
        <AzkarCounterScreen
          azkarType={azkarCounterType}
          hisnCategory={hisnCategory}
          onClose={() => setShowAzkarCounter(false)}
        />
      )}

      {/* ═══════════════════════════════════════════════════════════════
          FLOATING BOTTOM NAVIGATION
          ═══════════════════════════════════════════════════════════════ */}
      {!showAzkarCounter &&
        !(activeTab === "hadith" && booksHideNav) &&
        !showAsmaAlHusna &&
        !showHajjUmrah &&
        !showIslamicQuiz &&
        activeTab !== "sakeenah-ai" && (
          <nav className="fixed inset-x-0 bottom-5 z-40 flex justify-center pointer-events-none px-2">
            <div className="pointer-events-auto flex items-center gap-1 rounded-[32px] cut-crystal-capsule px-2 py-1.5 shadow-lg max-w-full">
              {[
                { id: "main", label: "الرئيسية", icon: <HomeIcon /> },
                {
                  id: "hadith",
                  label: "الكتب",
                  icon: (
                    <Library
                      className="h-[17px] w-[17px] text-current"
                      strokeWidth={2}
                    />
                  ),
                },
                { id: "azkar", label: "الأذكار", icon: <AdhkarIcon /> },
                {
                  id: "sakeenah-ai",
                  label: "سكينة AI",
                  icon: <Sparkles className="h-[17px] w-[17px] text-current" strokeWidth={2} />,
                },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      startTransition(() => {
                        setActiveTab(tab.id as TabType);
                      });
                    }}
                    className={`relative flex items-center gap-1.5 rounded-[22px] transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "px-4 py-2 text-[#2b1a10]"
                        : "px-3 py-2 text-[#7f6a55] hover:bg-[#2b1a10]/5"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeTabIndicator"
                        className="absolute inset-0 rounded-[22px] bg-[#2b1a10]/10 shadow-inner"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 30,
                        }}
                      />
                    )}
                    <span className="relative z-10 flex items-center justify-center shrink-0">
                      {tab.icon}
                    </span>
                    <AnimatePresence mode="popLayout">
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: "auto" }}
                          exit={{ opacity: 0, width: 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 30,
                          }}
                          className="relative z-10 overflow-hidden flex items-center"
                        >
                          <span className="text-xs sm:text-[13px] font-bold whitespace-nowrap pr-0.5">
                            {tab.label}
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
    </div>
  );
}
