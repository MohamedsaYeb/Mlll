/**
 * Smart Islamic Context Builder (محرك السياق الذكي وتخصيص المذاهب)
 * Dynamically builds context instructions for Gemini based on user's selected Madhhab,
 * travel state, local time of day, and location.
 */

export type FiqhMadhhab = "general" | "hanafi" | "maliki" | "shafii" | "hanbali";

export interface UserIslamicContext {
  madhhab?: FiqhMadhhab;
  isTravelMode?: boolean;
  userCity?: string;
  customTimeNote?: string;
}

export const MADHHAB_DETAILS: Record<FiqhMadhhab, { name: string; imam: string; desc: string }> = {
  general: {
    name: "الجمهور والمنهج العام",
    imam: "جمهور فقهاء الصحابة والتابعين والأئمة الأربعة",
    desc: "الاعتماد على القول الراجح والدليل المباشر من الكتاب والسنة ومراعاة ما اتفق عليه جمهور الأمة.",
  },
  hanafi: {
    name: "المذهب الحنفي",
    imam: "الإمام أبو حنيفة النعمان بن ثابت (ت 150 هـ)",
    desc: "يعتمد على القياس الدقيق، الاستحسان، ومراعاة العرف والوسع والعموم، وهو أقدم المذاهب المتبوعة.",
  },
  maliki: {
    name: "المذهب المالكي",
    imam: "الإمام مالك بن أنس (ت 179 هـ)",
    desc: "يعتمد على عمل أهل المدينة المنورة، المصالح المرسلة، والمقاصد الشرعية للتشريع.",
  },
  shafii: {
    name: "المذهب الشافعي",
    imam: "الإمام محمد بن إدريس الشافعي (ت 204 هـ)",
    desc: "يعتمد على ضبط أصول الفقه، حجة الحديث الصحيح، ورفض الاستحسان المجرد.",
  },
  hanbali: {
    name: "المذهب الحنبلي",
    imam: "الإمام أحمد بن حنبل (ت 241 هـ)",
    desc: "يعتمد على تعظيم النص القرآني والحديث والآثار المرفوعة، والتحري الشديد للدليل.",
  },
};

/**
 * Automatically determine the spiritual Islamic time context based on current hour
 */
export function getCurrentSpiritualTimeContext(): { timeName: string; spiritualAdvice: string } {
  const hour = new Date().getHours();

  if (hour >= 1 && hour < 4) {
    return {
      timeName: "الثلث الأخير من الليل (وقت السَحَر وقيام الليل)",
      spiritualAdvice: "هذا وقت التنزل الإلهي وإجابة الدعاء ومستقر المستغفرين بالأسحار؛ افتتح الإجابة برقة وروحانية ودعوة لطيفة للاستغفار.",
    };
  } else if (hour >= 4 && hour < 7) {
    return {
      timeName: "وقت الفجر والبكور (أول النهار)",
      spiritualAdvice: "وقت البركة والسكينة والانتشار لمبتغى الرزق؛ استفتح بدعوة بالبركة والنور في هذا الصباح المبارك.",
    };
  } else if (hour >= 7 && hour < 12) {
    return {
      timeName: "وقت الضحى والعمل",
      spiritualAdvice: "وقت صلاة الأوابين والكد والعمل؛ انصح بالتيسير والتيسير في أمور المعاش.",
    };
  } else if (hour >= 12 && hour < 17) {
    return {
      timeName: "وقت الظهيرة والعصر",
      spiritualAdvice: "وقت الصلاة الوسطى وعماد اليوم؛ ذكّر بالاستعانة بالصبر والصلاة.",
    };
  } else if (hour >= 17 && hour < 21) {
    return {
      timeName: "وقت المغرب والعشاء (المساء)",
      spiritualAdvice: "وقت السكون والاجتماع الأسري وذكر الله؛ افتتح بكلمات تثبت السكينة والطمأنينة.",
    };
  } else {
    return {
      timeName: "وقت الهزيع الأول من الليل",
      spiritualAdvice: "وقت الراحة والتأمل في آيات الله؛ انصح بأذكار النوم والهدوء النفسي.",
    };
  }
}

/**
 * Builds system context string to append/inject into Gemini System Instruction
 */
export function buildSmartContextSystemInstruction(ctx?: UserIslamicContext): string {
  if (!ctx) ctx = {};

  const madhhabKey = ctx.madhhab || "general";
  const madhhabInfo = MADHHAB_DETAILS[madhhabKey] || MADHHAB_DETAILS.general;
  const timeContext = getCurrentSpiritualTimeContext();

  let contextPrompt = `\n\n--- 🧭 [تخصيص السياق الفقهي والزماني والمكاني الذكي للمستخدم] ---`;

  // 1. Madhhab Customization
  contextPrompt += `\n- **المذهب الفقهي المعتمد للمستخدم:** ${madhhabInfo.name} (${madhhabInfo.imam}).`;
  if (madhhabKey !== "general") {
    contextPrompt += `\n  *توجيه شرعي:* عند الإجابة على الأسئلة الفقهية والخلافية، ركّز أولاً وبشكل رئيسي على المعتمد والمعمول به في ${madhhabInfo.name}، مع ذكر وجه الدليل الشرعي عنده، ثم الإشارة اللطيفة الموجزة لأقوال جمهور الفقهاء والعلماء لزيادة الفائدة والاتساع الشرعي دون تشويش.`;
  } else {
    contextPrompt += `\n  *توجيه شرعي:* اعتمد القول الراجح لدى جمهور العلماء والأئمة الأربعة مع بيان الدليل الشرعي المباشر من القرآن والسنة.`;
  }

  // 2. Travel & Location Context
  if (ctx.isTravelMode) {
    contextPrompt += `\n- **حالة السفر (فقه السفر ورخص الشريعة):** المستخدم مسافر حالياً (قطع مسافة القصر الشرعية > 85 كم).`;
    contextPrompt += `\n  *توجيه شرعي:* نَبّه المستخدم بلطف عند الحديث عن الصلوات والصيام إلى رخص السفر المقررة شرعاً (قصر الصلاة الرباعية ركعتين، الجمع بين الظهر والعصر وبين المغرب والعشاء جمع تقديم أو تأخير، جواز الفطر في رمضان والقضاء لاحقاً، والمسح على الخفين ثلاثة أيام بلياليها).`;
  }

  // 3. Spiritual Time Context
  contextPrompt += `\n- **السياق الزماني الحالي:** ${timeContext.timeName}.`;
  contextPrompt += `\n  *توجيه إيماني:* ${timeContext.spiritualAdvice}`;

  if (ctx.userCity) {
    contextPrompt += `\n- **الموقع الجغرافي للمستخدم:** ${ctx.userCity}.`;
  }

  contextPrompt += `\n--- نهاية توجيهات السياق الذكي ---\n`;

  return contextPrompt;
}
