import { PrayerKey } from "@/types/app.types";
import type { CalculationMethod, AsrSchool } from "@/utils/locationDetection";

export const backgrounds: Record<PrayerKey, string> = {
  fajr: "linear-gradient(180deg, #121c2b 0%, #1f2d42 40%, #3d2f24 80%, #ece7de 100%)",
  sunrise: "linear-gradient(180deg, #2b1f1a 0%, #523522 40%, #7d532f 75%, #ece7de 100%)",
  dhuhr: "linear-gradient(180deg, #1c262b 0%, #2f434a 40%, #5c523d 75%, #ece7de 100%)",
  asr: "linear-gradient(180deg, #241c14 0%, #4a3420 40%, #6e4e2b 75%, #ece7de 100%)",
  maghrib: "linear-gradient(180deg, #26131b 0%, #4a1e28 40%, #5e3325 75%, #ece7de 100%)",
  isha: "linear-gradient(180deg, #0e1218 0%, #171f2b 40%, #28252a 80%, #ece7de 100%)",
};

interface Reflection {
  text: string;
  source: string;
  isQuran: boolean;
}

export const prayerReflections: Record<PrayerKey, Reflection> = {
  fajr: {
    text: "وَقُرْآنَ الْفَجْرِ ۖ إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا",
    source: "سورة الإسراء 78",
    isQuran: true,
  },
  sunrise: {
    text: "مَن صَلَّى الصُّبْحَ فَهُوَ فِي ذِمَّةِ اللَّهِ",
    source: "رواه مسلم",
    isQuran: false,
  },
  dhuhr: {
    text: "الصَّلَاةُ نُورٌ",
    source: "رواه مسلم",
    isQuran: false,
  },
  asr: {
    text: "حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ",
    source: "سورة البقرة 238",
    isQuran: true,
  },
  maghrib: {
    text: "أَقِمِ الصَّلَاةَ لِدُلُوكِ الشَّمْسِ إِلَىٰ غَسَقِ اللَّيْلِ",
    source: "سورة الإسراء 78",
    isQuran: true,
  },
  isha: {
    text: "وَمِنَ اللَّيْلِ فَسَبِّحْهُ وَأَدْبَارَ السُّجُودِ",
    source: "سورة ق 40",
    isQuran: true,
  },
};

export const calcMethodLabels: Record<CalculationMethod, string> = {
  EGYPTIAN: "الهيئة المصرية العامة",
  UMM_AL_QURA: "أم القرى",
  ISNA: "ISNA",
  KARACHI: "كاراتشي",
  MWL: "رابطة العالم الإسلامي",
};

export const asrSchoolLabels: Record<AsrSchool, string> = {
  STANDARD: "الجمهور (الشافعي، المالكي، الحنبلي)",
  HANAFI: "حنفي",
};
