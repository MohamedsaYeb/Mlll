import { surahMetadataList } from "../../data/quranTextDb";

// Verified Quranic Verses Cache for quick post-processing and auto-verification
export interface VerifiedVerse {
  surahId: number;
  surahName: string;
  verseNumber: number;
  vocalizedText: string;
  tafsirSummary?: string;
}

// Normalized text helper (removes diacritics, standardizes alef/ya/taa)
export function normalizeArabicText(text: string): string {
  if (!text) return "";
  return text
    // Remove diacritics (tashkeel)
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    // Normalize Alefs
    .replace(/[أإآٱ]/g, "ا")
    // Normalize Yaa
    .replace(/ى/g, "ي")
    // Normalize Taa Marbuta
    .replace(/ة/g, "ه")
    // Remove tatweel
    .replace(/ـ/g, "")
    .trim();
}

// Map of canonical Surah Names to Surah ID
const SURAH_NAME_TO_ID: Record<string, number> = {};
surahMetadataList.forEach((s) => {
  const normName = normalizeArabicText(s.name);
  SURAH_NAME_TO_ID[normName] = s.id;
  // Also support without "ال" prefix
  if (normName.startsWith("ال")) {
    SURAH_NAME_TO_ID[normName.substring(2)] = s.id;
  }
});

// Comprehensive Database of Frequently Cited Quranic Verses with 100% Exact Diacritics
const VERIFIED_VERSES_DB: Record<string, VerifiedVerse> = {
  // Al-Fatiha
  "1:1": { surahId: 1, surahName: "الفاتحة", verseNumber: 1, vocalizedText: "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ" },
  "1:2": { surahId: 1, surahName: "الفاتحة", verseNumber: 2, vocalizedText: "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ" },
  "1:3": { surahId: 1, surahName: "الفاتحة", verseNumber: 3, vocalizedText: "ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ" },
  "1:4": { surahId: 1, surahName: "الفاتحة", verseNumber: 4, vocalizedText: "مَـٰلِكِ يَوْمِ ٱلدِّينِ" },
  "1:5": { surahId: 1, surahName: "الفاتحة", verseNumber: 5, vocalizedText: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ" },
  "1:6": { surahId: 1, surahName: "الفاتحة", verseNumber: 6, vocalizedText: "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ" },
  "1:7": { surahId: 1, surahName: "الفاتحة", verseNumber: 7, vocalizedText: "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ" },

  // Al-Baqarah
  "2:153": { surahId: 2, surahName: "البقرة", verseNumber: 153, vocalizedText: "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱسْتَعِينُوا۟ بِٱلصَّبْرِ وَٱلصَّلَوٰةِ ۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّـٰبِرِينَ" },
  "2:155": { surahId: 2, surahName: "البقرة", verseNumber: 155, vocalizedText: "وَلَنَبْلُوَنَّكُم بِشَىْءٍۢ مِّنَ ٱلْخَوْفِ وَٱلْجُوعِ وَنَقْصٍۢ مِّنَ ٱلْأَمْوَٰلِ وَٱلْأَنفُسِ وَٱلثَّمَرَٰتِ ۗ وَبَشِّرِ ٱلصَّـٰبِرِينَ" },
  "2:156": { surahId: 2, surahName: "البقرة", verseNumber: 156, vocalizedText: "ٱلَّذِينَ إِذَآ أَصَـٰبَتْهُم مُّصِيبَةٌۭ قَالُوٓا۟ إِنَّا لِلَّهِ وَإِنَّآ إِلَيْهِ رَٰجِعُونَ" },
  "2:186": { surahId: 2, surahName: "البقرة", verseNumber: 186, vocalizedText: "وَإِذَا سَأَلَكَ عِبَادِى عَنِّى فَإِنِّى قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ ٱلدَّاعِ إِذَا دَعَانِ ۖ فَلْيَسْتَجِيبُوا۟ لِى وَلْيُؤْمِنُوا۟ بِى لَعَلَّهُمْ يَرْشُدُونَ" },
  "2:238": { surahId: 2, surahName: "البقرة", verseNumber: 238, vocalizedText: "حَـٰفِظُوا۟ عَلَى ٱلصَّلَوَٰتِ وَٱلصَّلَوٰةِ ٱلْوُسْطَىٰ وَقُومُوا۟ لِلَّهِ قَـٰنِتِينَ" },
  "2:255": { surahId: 2, surahName: "البقرة", verseNumber: 255, vocalizedText: "ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌۭ وَلَا نَوْمٌۭ ۚ لَّهُۥ مَا فِى ٱلسَّمَـٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍۢ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَـٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ" },
  "2:285": { surahId: 2, surahName: "البقرة", verseNumber: 285, vocalizedText: "ءَامَنَ ٱلرَّسُولُ بِمَآ أُنزِلَ إِلَيْهِ مِن رَّبِّهِۦ وَٱلْمُؤْمِنُونَ ۚ كُلٌّ ءَامَنَ بِٱللَّهِ وَمَلَـٰٓئِكَتِهِۦ وَكُتُبِهِۦ وَرُسُلِهِۦ لَا نُفَرِّقُ بَيْنَ أَحَدٍۢ مِّن رُّسُلِهِۦ ۚ وَقَالُوا۟ سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ ٱلْمَصِيرُ" },
  "2:286": { surahId: 2, surahName: "البقرة", verseNumber: 286, vocalizedText: "لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا ٱكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَآ إِن نَّسِينَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًۭا كَمَا حَمَلْتَهُۥ عَلَى ٱلَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَا ۚ أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَـٰفِرِينَ" },

  // Al Imran
  "3:139": { surahId: 3, surahName: "آل عمران", verseNumber: 139, vocalizedText: "وَلَا تَهِنُوا۟ وَلَا تَحْزَنُوا۟ وَأَنتُمُ ٱلْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ" },
  "3:173": { surahId: 3, surahName: "آل عمران", verseNumber: 173, vocalizedText: "ٱلَّذِينَ قَالَ لَهُمُ ٱلنَّاسُ إِنَّ ٱلنَّاسَ قَدْ جَمَعُوا۟ لَكُمْ فَٱخْشَوْهُمْ فَزَادَهُمْ إِيمَـٰنًۭا وَقَالُوا۟ حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ" },

  // An-Nisa
  "4:103": { surahId: 4, surahName: "النساء", verseNumber: 103, vocalizedText: "إِنَّ ٱلصَّلَوٰةَ كَانَتْ عَلَى ٱلْمُؤْمِنِينَ كِتَـٰبًۭا مَّوْقُوتًۭا" },

  // At-Tawbah
  "9:128": { surahId: 9, surahName: "التوبة", verseNumber: 128, vocalizedText: "لَقَدْ جَآءَكُمْ رَسُولٌۭ مِّنْ أَنفُسِكُمْ عَزِيزٌ عَلَيْهِ مَا عَنِتُّمْ حَرِيصٌ عَلَيْكُم بِٱلْمُؤْمِنِينَ رَءُوفٌۭ رَّحِيمٌۭ" },
  "9:129": { surahId: 9, surahName: "التوبة", verseNumber: 129, vocalizedText: "فَإِن تَوَلَّوْا۟ فَقُلْ حَسْبِىَ ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ ٱلْعَرْشِ ٱلْعَظِيمِ" },

  // Ar-Ra'd
  "13:28": { surahId: 13, surahName: "الرعد", verseNumber: 28, vocalizedText: "ٱلَّذِينَ ءَامَنُوا۟ وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ ٱللَّهِ ۗ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ" },

  // Al-Isra
  "17:78": { surahId: 17, surahName: "الإسراء", verseNumber: 78, vocalizedText: "أَقِمِ ٱلصَّلَوٰةَ لِدُلُوكِ ٱلشَّمْسِ إِلَىٰ غَسَقِ ٱلَّيْلِ وَقُرْءَانَ ٱلْفَجْرِ ۖ إِنَّ قُرْءَانَ ٱلْفَجْرِ كَانَ مَشْهُودًۭا" },

  // Al-Kahf
  "18:10": { surahId: 18, surahName: "الكهف", verseNumber: 10, vocalizedText: "إِذْ أَوَى ٱلْفِتْيَةُ إِلَى ٱلْكَهْفِ فَقَالُوا۟ رَبَّنَآ ءَاتِنَا مِن لَّدُنكَ رَحْمَةًۭ وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًۭا" },

  // Taha
  "20:114": { surahId: 20, surahName: "طه", verseNumber: 114, vocalizedText: "فَتَعَـٰلَى ٱللَّهُ ٱلْمَلِكُ ٱلْحَقُّ ۗ وَلَا تَعْجَلْ بِٱلْقُرْءَانِ مِن قَبْلِ أَن يُقْضَىٰٓ إِلَيْكَ وَحْيُهُۥ ۖ وَقُل رَّبِّ زِدْنِى عِلْمًۭا" },

  // Al-Anbiya
  "21:87": { surahId: 21, surahName: "الأنبياء", verseNumber: 87, vocalizedText: "وَذَا ٱلنُّونِ إِذ ذَّهَبَ مُغَـٰضِبًۭا فَظَنَّ أَن لَّن نَّقْدِرَ عَلَيْهِ فَنَادَىٰ فِى ٱلظُّلُمَـٰتِ أَن لَّآ إِلَـٰهَ إِلَّآ أَنتَ سُبْحَـٰنَكَ إِنِّى كُنتُ مِنَ ٱلظَّـٰلِمِينَ" },

  // Ash-Sharh
  "94:5": { surahId: 94, surahName: "الشرح", verseNumber: 5, vocalizedText: "فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا" },
  "94:6": { surahId: 94, surahName: "الشرح", verseNumber: 6, vocalizedText: "إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا" },

  // Al-Ikhlas
  "112:1": { surahId: 112, surahName: "الإخلاص", verseNumber: 1, vocalizedText: "قُلْ هُوَ ٱللَّهُ أَحَدٌ" },
  "112:2": { surahId: 112, surahName: "الإخلاص", verseNumber: 2, vocalizedText: "ٱللَّهُ ٱلصَّمَدُ" },
  "112:3": { surahId: 112, surahName: "الإخلاص", verseNumber: 3, vocalizedText: "لَمْ يَلِدْ وَلَمْ يُولَدْ" },
  "112:4": { surahId: 112, surahName: "الإخلاص", verseNumber: 4, vocalizedText: "وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ" },

  // Al-Falaq
  "113:1": { surahId: 113, surahName: "الفلق", verseNumber: 1, vocalizedText: "قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ" },

  // An-Nas
  "114:1": { surahId: 114, surahName: "الناس", verseNumber: 1, vocalizedText: "قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ" }
};

/**
 * Find a verified verse by Surah Name and Verse Number
 */
export function getVerifiedVerse(surahName: string, verseNumber: number): VerifiedVerse | null {
  const normName = normalizeArabicText(surahName);
  const surahId = SURAH_NAME_TO_ID[normName];
  if (!surahId) return null;

  const key = `${surahId}:${verseNumber}`;
  if (VERIFIED_VERSES_DB[key]) {
    return VERIFIED_VERSES_DB[key];
  }

  return null;
}

/**
 * Post-Processing Engine:
 * Parses text generated by Gemini, detects Quranic citations or quoted verses,
 * and verifies/replaces them with 100% accurate vocalized Uthmanic Quranic text.
 */
export function verifyAndFixQuranCitations(rawText: string): { verifiedText: string; verificationCount: number } {
  if (!rawText) return { verifiedText: "", verificationCount: 0 };

  let text = rawText;
  let verificationCount = 0;

  // Pattern 1: [السورة: الرقم] or (سورة السورة: الرقم) or [سورة السورة - آية الرقم]
  const citationRegex = /(?:\[|\(|\«|﴿)\s*(?:سورة\s+)?([آأإء-يA-Za-z\s]+?)\s*[:\-–\،]\s*(\d+)\s*(?:\]|\)|\»|﴾)/g;

  text = text.replace(citationRegex, (match, surahName, verseNumStr) => {
    const verseNum = parseInt(verseNumStr, 10);
    const verified = getVerifiedVerse(surahName, verseNum);
    if (verified) {
      verificationCount++;
      return `﴿ ${verified.vocalizedText} ﴾ [سورة ${verified.surahName}: ${verified.verseNumber}]`;
    }
    return match;
  });

  // Pattern 2: Look for quoted text with ﴿...﴾ or {...} followed by citation
  const quoteWithCitationRegex = /﴿\s*([^﴾]+?)\s*﴾\s*\[\s*(?:سورة\s+)?([آأإء-ي\s]+?)\s*[:\-]\s*(\d+)\s*\]/g;
  text = text.replace(quoteWithCitationRegex, (match, quotedContent, surahName, verseNumStr) => {
    const verseNum = parseInt(verseNumStr, 10);
    const verified = getVerifiedVerse(surahName, verseNum);
    if (verified) {
      verificationCount++;
      return `﴿ ${verified.vocalizedText} ﴾ [سورة ${verified.surahName}: ${verified.verseNumber}]`;
    }
    return match;
  });

  return { verifiedText: text, verificationCount };
}
