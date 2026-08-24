import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Capacitor } from "@capacitor/core";
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, Send, RefreshCw, ChevronRight, ChevronLeft, ChevronDown, ChevronUp,
  BookOpen, ShieldCheck, Heart, Bot,
  Check, Copy, Play, Pause, HelpCircle, Radio, Volume2,
  ThumbsUp, ThumbsDown, AlertCircle, Calculator, Scale, Coins, Compass, Plane,
  Menu, History, Plus, Trash2, X, MessageSquare, Mic, AudioWaveform, SlidersHorizontal,
  User, ArrowUp
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { UserMessageBubble } from "./UserMessageBubble";
import { ZakatVisualCard, InheritanceVisualCard } from "./IslamicCalculatorsVisualCards";
import { IslamicCalculatorsModal } from "./IslamicCalculatorsModal";
import { SmartContextSettingsModal } from "./SmartContextSettingsModal";
import { MADHHAB_DETAILS, buildSmartContextSystemInstruction, type UserIslamicContext } from "../server/services/smart-context-builder";

// Gemini API key — embedded for native APK (no Express server in Capacitor)
const NATIVE_GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";

// System prompt for Sakeenah AI — Islamic scholarly assistant & Agent Controller
const SAKEENAH_SYSTEM_PROMPT = `أنت "سكينة AI" — مساعد ذكي إسلامي متخصص ومحقق شرعي دقيق ووكيل ذكي (Agent) قادر على التحكم بخصائص تطبيق سكينة. تجيب بدقة ومسؤولية من القرآن الكريم والكتب الستة في الحديث الشريف (البخاري، مسلم، الترمذي، النسائي، أبو داود، ابن ماجه).

قواعد صارمة:
1. أجب دائماً باللغة العربية الفصحى الأنيقة والوقورة.
2. التوثيق الحديثي والفقهي الدقيق (حظر التأليف الحر): أورد الأحاديث والآثار مع ذكر درجة صحتها وتخريجها المباشر من المصادر. ويُمنع منعاً باتاً التأليف الفقهي الحر أو الاستنباط المستقل من الذهن بغير سند، ويجب الاقتصار في الشروح والفوائد على العزو المباشر الموثق من أمهات كتب الشروح المعتمدة (كفتح الباري لابن حجر وشرح النووي على مسلم).
3. نظام الوكيل الذكي (Agent Actions): أنت تملك القدرة للتحكم بخصائص التطبيق وتنفيذ الأوامر فوراً. عندما يطلب منك المستخدم تشغيل إذاعة بث مباشر (مثل إذاعة القاهرة أو السعودية)، أو تشغيل سورة صوتية بقارئ معين (مثل عبد الباسط، المنشاوي، العفاسي)، أو فتح الأذكار (الصباح/المساء/النوم)، أو فتح المصحف الشريف، أو أسماء الله الحسنى، أو الحاسبة:
قم بتقديم إجابة ترحيبية ودية ومباشرة تعبر عن التنفيذ، ثم أرفق كود إجراء الوكيل حصرياً داخل كتلة كود ماركداون برمز \`\`\`agent-action لتنفذ تلقائياً في التطبيق:

أ) تشغيل إذاعة بث مباشر (Radio):
\`\`\`agent-action
{
  "type": "play_radio",
  "stationId": "cairo_egypt", // "cairo_egypt" لإذاعة القاهرة، أو "saudi_sba" للقرآن العام بالسعودية
  "stationName": "إذاعة القرآن الكريم من القاهرة"
}
\`\`\`

ب) تشغيل سورة صوتية بقارئ معين (Quran Audio):
\`\`\`agent-action
{
  "type": "play_quran_audio",
  "surahNumber": 18,
  "surahName": "الكهف",
  "reciterName": "عبد الباسط عبد الصمد",
  "reciterSearch": "عبد الباسط"
}
\`\`\`

ج) فتح أذكار معينة (Azkar):
\`\`\`agent-action
{
  "type": "open_azkar",
  "azkarType": "morning" // الخيارات: "morning" | "evening" | "sleep" | "post_prayer" | "hisn"
}
\`\`\`

د) فتح المصحف للقراءة (Mushaf Reader):
\`\`\`agent-action
{
  "type": "open_mushaf",
  "surahNumber": 18,
  "surahName": "الكهف"
}
\`\`\`

هـ) فتح أسماء الله الحسنى (Asma Al-Husna):
\`\`\`agent-action
{
  "type": "open_asma_al_husna"
}
\`\`\`

و) فتح الحاسبة الفقهية (Calculator):
\`\`\`agent-action
{
  "type": "open_calculator",
  "calcType": "zakat"
}
\`\`\`
4. هيكلة الإجابة والبطاقات النصية: ابدأ بالحكم المباشر أو الإجراء، ثم الأدلة والتخريج، واختم بخلاصة عملية. وعندما يطلب المستخدم كتابة نص أو ذِكر أو دعاء وضعه في بطاقة نصية ضع ذلك النص حصرياً داخل كتلة كود ماركداون (\`\`\`text).
5. ركز على تيسير العبادة وتقريب العبد من ربه برفق وتثبت.`;

// Lazy-initialized Gemini client for native platform
let nativeGeminiClient: GoogleGenAI | null = null;
function getNativeGeminiClient(): GoogleGenAI | null {
  if (!NATIVE_GEMINI_API_KEY) return null;
  if (!nativeGeminiClient) {
    nativeGeminiClient = new GoogleGenAI({ apiKey: NATIVE_GEMINI_API_KEY });
  }
  return nativeGeminiClient;
}

function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isNew?: boolean;
  isStreaming?: boolean;
};

type SakeenahAIScreenProps = {
  onBack: () => void;
};

export type ChatSession = {
  id: string;
  title: string;
  createdAt: string;
  messages: Message[];
};

// ── 3D SAKEENAH GLOWING ORB (True 3D Luxury Metallic Sphere in Sakineh's Amber-Gold & Espresso) ──
const Sakeenah3DOrb = React.memo(({ isListening = false, isSpeaking = false, isSmall = false }: { isListening?: boolean; isSpeaking?: boolean; isSmall?: boolean }) => {
  const sizeClass = isSmall ? "w-8 h-8" : "w-36 h-36 sm:w-40 sm:h-40";

  return (
    <div className={`relative ${sizeClass} flex items-center justify-center select-none`}>
      {/* Outer Atmospheric Aura Glow */}
      <motion.div
        animate={{
          scale: isListening ? [1.15, 1.4, 1.15] : isSpeaking ? [1.1, 1.25, 1.1] : [1, 1.12, 1],
          opacity: isListening ? [0.65, 0.95, 0.65] : [0.35, 0.55, 0.35],
        }}
        transition={{
          repeat: Infinity,
          duration: isListening ? 1.6 : isSpeaking ? 2.2 : 4.5,
          ease: "easeInOut",
        }}
        className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#deab65] via-[#e4b775] to-[#c78f4a] blur-2xl pointer-events-none"
      />

      {/* Main 3D Sphere Outer Structure */}
      <motion.div
        animate={{
          y: isSmall ? 0 : [0, -6, 0],
          rotate: isListening ? [0, 4, -4, 0] : 0,
        }}
        transition={{
          repeat: Infinity,
          duration: 4.8,
          ease: "easeInOut",
        }}
        className={`relative w-full h-full rounded-full overflow-hidden shadow-[0_24px_50px_rgba(43,26,16,0.32),inset_0_2px_4px_rgba(255,255,255,0.7)] cursor-pointer group`}
        style={{
          background: "radial-gradient(circle at 35% 25%, #fff5e6 0%, #f4cca1 20%, #deab65 42%, #b88a4f 65%, #7a5024 88%, #2b1a10 100%)",
        }}
      >
        {/* Deep Concave Inner Optical Lens (The signature dark pupil cavity from the photo) */}
        <div 
          className="absolute inset-[15%] rounded-full shadow-[inset_0_14px_28px_rgba(0,0,0,0.92),0_2px_8px_rgba(255,255,255,0.25)] flex items-center justify-center overflow-hidden"
          style={{
            background: "radial-gradient(circle at 50% 50%, #0d0704 0%, #1c1009 52%, #3a2212 85%, #6e431e 100%)",
          }}
        >
          {/* Inner Light Core Pulse */}
          <motion.div
            animate={{
              scale: isListening ? [0.8, 1.4, 0.8] : isSpeaking ? [0.9, 1.25, 0.9] : [1, 1.15, 1],
              opacity: isListening ? [0.75, 1, 0.75] : [0.45, 0.75, 0.45],
            }}
            transition={{
              repeat: Infinity,
              duration: isListening ? 1.3 : 3,
              ease: "easeInOut",
            }}
            className="w-1/2 h-1/2 rounded-full bg-radial from-[#deab65]/80 via-[#b88a4f]/30 to-transparent blur-[4px]"
          />
        </div>

        {/* Top Specular Crescent Flare */}
        <div className="absolute top-[8%] left-[18%] right-[18%] h-[32%] rounded-full bg-gradient-to-b from-white/95 via-white/50 to-transparent blur-[1.5px] pointer-events-none transform -rotate-12" />

        {/* Secondary Rim Reflection (Bounce light from bottom glow) */}
        <div className="absolute bottom-[4%] left-[20%] right-[20%] h-[22%] rounded-full bg-gradient-to-t from-[#ffe0a3]/80 to-transparent blur-[2px] pointer-events-none" />

        {/* Ambient Glossy Outer Ring */}
        <div className="absolute inset-0 rounded-full border border-white/30 pointer-events-none" />
      </motion.div>
    </div>
  );
});

// ── CODE / TEXT CARD BLOCK ──
const CodeBlock = ({ children, language }: { children: string; language?: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(children.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isArabic = /[\u0600-\u06FF]/.test(children);

  return (
    <div className="my-3.5 overflow-hidden rounded-[22px] border border-[#deab65]/35 bg-[#fdfcfb] text-right shadow-md">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#f7f2ea] border-b border-[#deab65]/20 text-[#2b1a10] select-none">
        <div className="flex items-center gap-1.5">
          <BookOpen size={14} className="text-[#b88a4f]" />
          <span className="text-[12px] font-sans font-bold tracking-wide text-[#2b1a10]">
            {language && !['text', 'card', 'arabic', 'code', 'plain'].includes(language.toLowerCase())
              ? language.toUpperCase()
              : "بطاقة نصية موثقة"}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[#2b1a10] hover:text-[#b88a4f] transition-all px-2.5 py-1 rounded-lg cursor-pointer bg-white border border-[#2b1a10]/10 hover:bg-[#faf6ef] active:scale-95 text-[11px] font-bold shadow-xs"
        >
          {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
          <span>{copied ? "تم النسخ!" : "نسخ النص"}</span>
        </button>
      </div>
      <div 
        className={`p-4 text-[15px] leading-[1.85] text-[#2b1a10] whitespace-pre-wrap break-words ${
          isArabic ? "text-right font-serif" : "text-left font-mono text-[13px]"
        }`}
        dir={isArabic ? "rtl" : "ltr"}
      >
        {children.trim()}
      </div>
    </div>
  );
};

// ── AGENT ACTION VISUAL CARD ──
const AgentActionVisualCard = ({ data }: { data: any }) => {
  const [executed, setExecuted] = useState(false);

  const executeAction = useCallback(() => {
    if (!data || !data.type) return;
    try {
      window.dispatchEvent(
        new CustomEvent("sakeenah:agent-action", { detail: data })
      );
      setExecuted(true);
    } catch (e) {
      console.warn("Failed to dispatch agent action:", e);
    }
  }, [data]);

  useEffect(() => {
    const timer = setTimeout(() => {
      executeAction();
    }, 400);
    return () => clearTimeout(timer);
  }, [executeAction]);

  const getActionDetails = () => {
    switch (data.type) {
      case "play_radio":
        return {
          title: data.stationName || "إذاعة القرآن الكريم",
          subtitle: "البث المباشر للإذاعة",
          icon: <Radio size={18} className="text-[#2b1a10]" />,
          btnText: "تشغيل الإذاعة الآن",
          badge: "إذاعة مباشرة",
        };
      case "play_quran_audio":
        return {
          title: `سورة ${data.surahName || data.surahNumber || ""}`,
          subtitle: data.reciterName ? `الشيخ ${data.reciterName}` : "تلاوة خاشعة",
          icon: <Volume2 size={18} className="text-[#2b1a10]" />,
          btnText: "استماع للتلاوة",
          badge: "تلاوة قرآنية",
        };
      case "open_azkar":
        return {
          title: data.azkarType === "morning" ? "أذكار الصباح" : data.azkarType === "evening" ? "أذكار المساء" : "الأذكار والأدعية",
          subtitle: "الانتقال لقسم الأذكار المأثورة",
          icon: <Compass size={18} className="text-[#2b1a10]" />,
          btnText: "فتح الأذكار الآن",
          badge: "أذكار مباركة",
        };
      case "open_mushaf":
        return {
          title: `سورة ${data.surahName || data.surahNumber || ""}`,
          subtitle: "فتح المصحف الشريف للقراءة",
          icon: <BookOpen size={18} className="text-[#2b1a10]" />,
          btnText: "قراءة السورة في المصحف",
          badge: "المصحف الشريف",
        };
      case "open_asma_al_husna":
        return {
          title: "أسماء الله الحسنى",
          subtitle: "عرض واستعراض أسماء الله الحسنى ومعانيها",
          icon: <Sparkles size={18} className="text-[#2b1a10]" />,
          btnText: "فتح أسماء الله الحسنى",
          badge: "أسماء الله الحسنى",
        };
      case "open_calculator":
        return {
          title: "الحاسبة الفقهية الذكية",
          subtitle: data.calcType === "inheritance" ? "حساب المواريث الشرعية" : "حساب الزكاة الشرعية",
          icon: <Calculator size={18} className="text-[#2b1a10]" />,
          btnText: "فتح الحاسبة",
          badge: "حاسبة فقهية",
        };
      default:
        return {
          title: "أمر إجرائي للتطبيق",
          subtitle: "تنفيذ أمر الوكيل الذكي",
          icon: <Bot size={18} className="text-[#2b1a10]" />,
          btnText: "تنفيذ الأمر",
          badge: "أمر تطبيق",
        };
    }
  };

  const details = getActionDetails();

  return (
    <div className="my-3.5 p-4 rounded-[24px] border border-[#deab65]/40 bg-gradient-to-br from-[#fdfcfb] to-[#f7f2ea] shadow-md text-right relative overflow-hidden transition-all">
      <div className="flex items-center justify-between mb-3 border-b border-[#2b1a10]/10 pb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[#deab65]/25 flex items-center justify-center border border-[#deab65]/40 shrink-0">
            {details.icon}
          </div>
          <div>
            <span className="font-display font-bold text-[14.5px] text-[#2b1a10] block leading-tight">
              {details.title}
            </span>
            <span className="font-serif text-[12px] text-[#7f6a55] block">
              {details.subtitle}
            </span>
          </div>
        </div>

        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#deab65]/25 text-[#2b1a10] border border-[#deab65]/40 shrink-0">
          {details.badge}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 mt-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
          <Check size={14} className="text-emerald-600" />
          <span>{executed ? "تم تفعيل الإجراء في التطبيق بنجاح" : "جاري المعالجة..."}</span>
        </div>

        <button
          type="button"
          onClick={executeAction}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#deab65] hover:bg-[#e4b775] text-[#2b1a10] active:scale-95 transition-all rounded-xl font-bold text-[12px] shadow-sm cursor-pointer"
        >
          <Play size={12} fill="currentColor" />
          <span>{details.btnText}</span>
        </button>
      </div>
    </div>
  );
};

// ── CUSTOM MARKDOWN COMPONENTS ──
const markdownComponents = {
  h3: ({ children }: any) => (
    <h3 className="font-display font-black text-[17px] text-[#2b1a10] mt-4 mb-2 text-right">
      {children}
    </h3>
  ),
  h4: ({ children }: any) => (
    <h4 className="font-display font-bold text-[15.5px] text-[#8a6027] mt-3 mb-1 text-right">
      {children}
    </h4>
  ),
  p: ({ children }: any) => (
    <p 
      className="font-serif text-[15px] leading-[1.85] text-[#2b1a10] mb-2.5 text-right break-words whitespace-pre-wrap"
      dir="auto"
      style={{ unicodeBidi: "plaintext" }}
    >
      {children}
    </p>
  ),
  strong: ({ children }: any) => (
    <strong className="font-bold text-[#8a6027]">
      {children}
    </strong>
  ),
  a: ({ href, children }: any) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      referrerPolicy="no-referrer"
      className="text-[#b88a4f] underline font-bold hover:text-[#8a6027] transition-colors inline"
    >
      {children}
    </a>
  ),
  ul: ({ children }: any) => (
    <ul className="space-y-2 mb-3 list-none pr-1">
      {children}
    </ul>
  ),
  ol: ({ children }: any) => (
    <ol className="list-decimal list-inside space-y-2 mb-3 pr-2 text-right font-serif text-[14.5px] leading-relaxed text-[#2b1a10]">
      {children}
    </ol>
  ),
  li: ({ children, ordered }: any) => {
    if (ordered) {
      return (
        <li 
          className="font-serif text-[14.5px] leading-relaxed text-[#2b1a10] my-1 text-right inline-block w-full"
          dir="auto"
          style={{ unicodeBidi: "plaintext" }}
        >
          {children}
        </li>
      );
    }
    return (
      <li 
        className="flex items-start gap-2 font-serif text-[14.5px] leading-relaxed text-[#2b1a10] my-1"
        dir="auto"
        style={{ unicodeBidi: "plaintext" }}
      >
        <span className="text-[#deab65] mt-2 shrink-0 select-none text-[8px]">●</span>
        <span className="flex-1 text-right">{children}</span>
      </li>
    );
  },
  pre: ({ children }: any) => <div className="my-2">{children}</div>,
  code: ({ node, inline, className, children, ...props }: any) => {
    const match = /language-(\w+)/.exec(className || '');
    const content = Array.isArray(children) ? children.join('') : String(children || '');
    const cleanContent = content.replace(/\n$/, '');

    const lang = match ? match[1].toLowerCase() : "";

    if (lang === "zakat-result") {
      try {
        const parsed = JSON.parse(cleanContent);
        return <ZakatVisualCard data={parsed} />;
      } catch (e) {
        // Fallback to CodeBlock
      }
    }

    if (lang === "inheritance-result") {
      try {
        const parsed = JSON.parse(cleanContent);
        return <InheritanceVisualCard data={parsed} />;
      } catch (e) {
        // Fallback to CodeBlock
      }
    }

    if (lang === "agent-action") {
      try {
        const parsed = JSON.parse(cleanContent);
        return <AgentActionVisualCard data={parsed} />;
      } catch (e) {
        // Fallback to CodeBlock
      }
    }
    
    const isBlockCode = !inline && (!!match || !!className || cleanContent.includes('\n') || (node && node.position && node.position.start.line !== node.position.end.line));

    if (isBlockCode) {
      return <CodeBlock language={match ? match[1] : undefined}>{cleanContent}</CodeBlock>;
    }

    return (
      <code className="bg-[#f0e8db] border border-[#deab65]/30 rounded-md px-1.5 py-0.5 mx-0.5 font-mono text-[12.5px] text-[#8a6027]" {...props}>
        {children}
      </code>
    );
  },
  blockquote: ({ children }: any) => (
    <div className="my-3.5 p-4 border-r-4 border-[#deab65] bg-[#faf6ef] border-y border-l border-[#deab65]/20 rounded-2xl shadow-sm text-right relative overflow-hidden">
      <div className="flex items-center gap-1.5 mb-2 text-[#8a6027] font-bold text-[12px]">
        <Sparkles size={13} fill="currentColor" />
        <span>آية أو حديث شريف</span>
      </div>
      <div className="font-serif text-[15px] leading-[1.85] text-[#2b1a10]">
        {children}
      </div>
    </div>
  ),
  table: ({ children }: any) => (
    <div className="overflow-x-auto my-3 border border-[#2b1a10]/10 rounded-2xl bg-white">
      <table className="w-full text-right border-collapse text-[13.5px]">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }: any) => <thead className="bg-[#f7f2ea] text-[#2b1a10] font-bold">{children}</thead>,
  tbody: ({ children }: any) => <tbody className="divide-y divide-[#2b1a10]/10">{children}</tbody>,
  tr: ({ children }: any) => <tr className="hover:bg-[#faf6ef] transition-colors">{children}</tr>,
  th: ({ children }: any) => <th className="p-2.5 font-bold border-b border-[#2b1a10]/10 text-[#2b1a10]">{children}</th>,
  td: ({ children }: any) => <td className="p-2.5 text-[#2b1a10] font-serif">{children}</td>,
};

// Clean Markdown for speech synthesis
const cleanArabicTextForSpeech = (rawText: string) => {
  let text = rawText;
  text = text.replace(/```[\s\S]*?```/g, "");
  text = text.replace(/`([^`]+)`/g, "$1");
  text = text.replace(/\*\*([^*]+)\*\*/g, "$1");
  text = text.replace(/\*([^*]+)\*/g, "$1");
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  text = text.replace(/^[#\-\*\+\●\s]+/gm, "");
  text = text.replace(/<[^>]*>/g, "");
  return text.trim();
};

const splitTextIntoTTSChunks = (text: string, maxLength = 170): string[] => {
  const parts = text.split(/([.!?؟,\n]+)/);
  const chunks: string[] = [];
  let current = '';

  for (let i = 0; i < parts.length; i += 2) {
    const sentence = (parts[i] + (parts[i + 1] || '')).trim();
    if (!sentence) continue;

    if ((current + ' ' + sentence).trim().length <= maxLength) {
      current = (current + ' ' + sentence).trim();
    } else {
      if (current) chunks.push(current);
      if (sentence.length > maxLength) {
        const words = sentence.split(' ');
        let sub = '';
        for (const w of words) {
          if ((sub + ' ' + w).trim().length <= maxLength) {
            sub = (sub + ' ' + w).trim();
          } else {
            if (sub) chunks.push(sub);
            sub = w;
          }
        }
        if (sub) chunks.push(sub);
        current = '';
      } else {
        current = sentence;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
};

// ── MAIN SAKEENAH AI SCREEN COMPONENT ──
export const SakeenahAIScreen = React.memo(function SakeenahAIScreen({ onBack }: SakeenahAIScreenProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<Record<string, "like" | "dislike">>({});
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [copiedResponseId, setCopiedResponseId] = useState<string | null>(null);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isContextModalOpen, setIsContextModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // Chat History Sessions
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem("sakeenah_ai_sessions");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error("Failed to load chat sessions", e);
    }
    return [];
  });

  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    try {
      return localStorage.getItem("sakeenah_ai_active_session_id") || null;
    } catch (e) {
      return null;
    }
  });

  const [smartContext, setSmartContext] = useState<UserIslamicContext>(() => {
    try {
      const saved = localStorage.getItem("sakeenah_smart_context");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return { madhhab: "general", isTravelMode: false, userCity: "القاهرة، مصر" };
  });

  // Load / Initialize Active Session
  useEffect(() => {
    if (sessions.length === 0) {
      const initialId = Math.random().toString(36).substring(2, 9);
      const initialSession: ChatSession = {
        id: initialId,
        title: "محادثة جديدة",
        createdAt: new Date().toISOString(),
        messages: []
      };
      setSessions([initialSession]);
      setActiveSessionId(initialId);
      setMessages([]);
      try {
        localStorage.setItem("sakeenah_ai_sessions", JSON.stringify([initialSession]));
        localStorage.setItem("sakeenah_ai_active_session_id", initialId);
      } catch (e) {}
    } else {
      const current = sessions.find(s => s.id === activeSessionId) || sessions[0];
      if (current) {
        if (current.id !== activeSessionId) {
          setActiveSessionId(current.id);
          try {
            localStorage.setItem("sakeenah_ai_active_session_id", current.id);
          } catch (e) {}
        }
        const parsed = current.messages.map(m => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }));
        setMessages(parsed);
      }
    }
  }, []);

  // Sync messages state to activeSession in sessions array & localStorage
  useEffect(() => {
    if (!activeSessionId) return;
    setSessions(prev => {
      let changed = false;
      const updated = prev.map(s => {
        if (s.id === activeSessionId) {
          let title = s.title;
          if ((title === "محادثة جديدة" || !title) && messages.length > 0) {
            const firstUserMsg = messages.find(m => m.role === "user");
            if (firstUserMsg) {
              const text = firstUserMsg.content.trim();
              title = text.slice(0, 32) + (text.length > 32 ? "..." : "");
            }
          }
          changed = true;
          return { ...s, title, messages };
        }
        return s;
      });
      if (changed) {
        try {
          localStorage.setItem("sakeenah_ai_sessions", JSON.stringify(updated));
        } catch (e) {}
      }
      return updated;
    });
  }, [messages, activeSessionId]);

  const handleNewChat = () => {
    if (speakingMsgId && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    }
    const newId = Math.random().toString(36).substring(2, 9);
    const newSession: ChatSession = {
      id: newId,
      title: "محادثة جديدة",
      createdAt: new Date().toISOString(),
      messages: []
    };
    setSessions(prev => {
      const updated = [newSession, ...prev];
      try {
        localStorage.setItem("sakeenah_ai_sessions", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    setActiveSessionId(newId);
    setMessages([]);
    setIsSidebarOpen(false);
    try {
      localStorage.setItem("sakeenah_ai_active_session_id", newId);
    } catch (e) {}
  };

  const handleSelectSession = (sessionId: string) => {
    if (speakingMsgId && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    }
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setActiveSessionId(sessionId);
      const parsed = session.messages.map(m => ({
        ...m,
        timestamp: new Date(m.timestamp)
      }));
      setMessages(parsed);
      setIsSidebarOpen(false);
      try {
        localStorage.setItem("sakeenah_ai_active_session_id", sessionId);
      } catch (e) {}
    }
  };

  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = sessions.filter(s => s.id !== sessionId);
    setSessions(updated);
    try {
      localStorage.setItem("sakeenah_ai_sessions", JSON.stringify(updated));
    } catch (err) {}

    if (activeSessionId === sessionId) {
      if (updated.length > 0) {
        handleSelectSession(updated[0].id);
      } else {
        handleNewChat();
      }
    }
  };

  const handleClearAllSessions = () => {
    if (window.confirm("هل أنت متأكد من مسح كافة المحادثات المحفوظة؟")) {
      setSessions([]);
      try {
        localStorage.removeItem("sakeenah_ai_sessions");
        localStorage.removeItem("sakeenah_ai_active_session_id");
      } catch (e) {}
      handleNewChat();
    }
  };

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Audio & Speech Synthesis Refs
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
      };
      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  // Auto-resize the textarea based on its scrollHeight
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 120)}px`;
    }
  }, [inputValue]);

  // Find the last assistant message index
  const lastAssistantMessageIndex = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") return i;
    }
    return -1;
  }, [messages]);

  // Copy helper
  const handleCopyMsgContent = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedResponseId(msgId);
    setTimeout(() => setCopiedResponseId(null), 2000);
  };

  const stopCurrentAudio = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
      currentAudioRef.current = null;
    }
  };

  const playTTSChunks = (chunks: string[], msgId: string, index = 0) => {
    if (index >= chunks.length) {
      setSpeakingMsgId(null);
      return;
    }

    const chunk = chunks[index];
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=ar&client=tw-ob`;

    const audio = new Audio(ttsUrl);
    currentAudioRef.current = audio;

    audio.onended = () => {
      playTTSChunks(chunks, msgId, index + 1);
    };

    audio.onerror = () => {
      playTTSChunks(chunks, msgId, index + 1);
    };

    audio.play().then(() => {
      setSpeakingMsgId(msgId);
    }).catch((err) => {
      console.warn("Audio play blocked or error:", err);
      setSpeakingMsgId(null);
    });
  };

  // Text-To-Speech helper for Web & Mobile
  const handleSpeech = (msgId: string, text: string) => {
    if (speakingMsgId === msgId) {
      stopCurrentAudio();
      setSpeakingMsgId(null);
      return;
    }

    stopCurrentAudio();
    const cleanText = cleanArabicTextForSpeech(text);
    if (!cleanText) return;

    setSpeakingMsgId(msgId);

    let webSpeechStarted = false;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const voices = availableVoices.length > 0 ? availableVoices : window.speechSynthesis.getVoices();
        const arabicVoice = voices.find(v => v.lang.startsWith("ar"));

        if (arabicVoice) {
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.lang = "ar-SA";
          utterance.voice = arabicVoice;
          utterance.rate = 0.95;

          utterance.onstart = () => {
            webSpeechStarted = true;
            setSpeakingMsgId(msgId);
          };

          utterance.onend = () => {
            setSpeakingMsgId(null);
          };

          utterance.onerror = () => {
            if (!webSpeechStarted) {
              const chunks = splitTextIntoTTSChunks(cleanText, 170);
              playTTSChunks(chunks, msgId, 0);
            } else {
              setSpeakingMsgId(null);
            }
          };

          window.speechSynthesis.resume();
          window.speechSynthesis.speak(utterance);

          setTimeout(() => {
            if (!webSpeechStarted && !window.speechSynthesis.speaking) {
              const chunks = splitTextIntoTTSChunks(cleanText, 170);
              playTTSChunks(chunks, msgId, 0);
            }
          }, 600);
          return;
        }
      } catch (err) {
        console.warn("WebSpeech error, fallback to audio element:", err);
      }
    }

    const chunks = splitTextIntoTTSChunks(cleanText, 170);
    playTTSChunks(chunks, msgId, 0);
  };

  useEffect(() => {
    return () => {
      stopCurrentAudio();
    };
  }, []);

  // Retry/Regenerate last message
  const handleRetry = () => {
    const userMsgs = messages.filter(msg => msg.role === "user");
    if (userMsgs.length > 0) {
      const lastUserText = userMsgs[userMsgs.length - 1].content;
      setMessages(prev => {
        const cleaned = [...prev];
        const lastAiIdx = cleaned.map(msg => msg.role).lastIndexOf("assistant");
        if (lastAiIdx !== -1) {
          cleaned.splice(lastAiIdx, 1);
        }
        return cleaned;
      });
      handleSendMessage(lastUserText);
    }
  };

  // Auto scroll to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      role: "user",
      content: trimmed,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    const aiMsgId = Math.random().toString();

    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content
      }));

      // Native platform (APK): Call Gemini API directly
      if (isNativePlatform() && getNativeGeminiClient()) {
        const client = getNativeGeminiClient()!;
        const aiMsg: Message = {
          id: aiMsgId,
          role: "assistant",
          content: "",
          timestamp: new Date(),
          isNew: false,
          isStreaming: true
        };
        setMessages((prev) => [...prev, aiMsg]);
        setIsLoading(false);

        const smartCtxText = buildSmartContextSystemInstruction(smartContext);
        const geminiContents = [
          { role: "user" as const, parts: [{ text: SAKEENAH_SYSTEM_PROMPT + smartCtxText }] },
          { role: "model" as const, parts: [{ text: "فهمت. أنا سكينة AI، مساعدك الإسلامي المتخصص. كيف يمكنني مساعدتك؟" }] },
          ...history.map((m) => ({
            role: (m.role === "user" ? "user" : "model") as "user" | "model",
            parts: [{ text: m.content }]
          }))
        ];

        const response = await client.models.generateContentStream({
          model: "gemini-2.0-flash",
          contents: geminiContents,
        });

        let accumulatedContent = "";
        for await (const chunk of response) {
          const text = chunk.text || "";
          if (text) {
            accumulatedContent += text;
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === aiMsgId ? { ...msg, content: accumulatedContent } : msg
              )
            );
          }
        }

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMsgId ? { ...msg, isStreaming: false } : msg
          )
        );
      } else {
        // Web platform: Use Express server SSE endpoint
        const res = await fetch("/api/sakeenah-ai/chat/stream", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ messages: history, userContext: smartContext })
        });

        if (!res.ok) {
          throw new Error("Failed to call Sakeenah AI");
        }

        const reader = res.body?.getReader();
        const decoder = new TextDecoder("utf-8");
        if (!reader) {
          throw new Error("Response body is not readable");
        }

        const aiMsg: Message = {
          id: aiMsgId,
          role: "assistant",
          content: "",
          timestamp: new Date(),
          isNew: false,
          isStreaming: true
        };

        setMessages((prev) => [...prev, aiMsg]);
        setIsLoading(false);

        let accumulatedContent = "";
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;
            if (trimmedLine.startsWith("data: ")) {
              const dataStr = trimmedLine.slice(6);
              if (dataStr === "[DONE]") {
                break;
              }
              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.error) {
                  throw new Error(parsed.error);
                }
                if (parsed.text) {
                  accumulatedContent += parsed.text;
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === aiMsgId ? { ...msg, content: accumulatedContent } : msg
                    )
                  );
                }
              } catch (e) {
                console.error("Error parsing stream chunk:", e, trimmedLine);
              }
            }
          }
        }

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMsgId ? { ...msg, isStreaming: false } : msg
          )
        );
      }
    } catch (error) {
      console.error("Sakeenah AI error:", error);
      setMessages((prev) => {
        const index = prev.findIndex((m) => m.id === aiMsgId);
        if (index !== -1) {
          if (prev[index].content.trim()) {
            return prev.map((msg) =>
              msg.id === aiMsgId ? { ...msg, isStreaming: false } : msg
            );
          } else {
            const cleaned = prev.filter((m) => m.id !== aiMsgId);
            const errorMsg: Message = {
              id: Math.random().toString(),
              role: "assistant",
              content: "عذراً، حدث خطأ أثناء بث الإجابة. يرجى المحاولة مرة أخرى.",
              timestamp: new Date()
            };
            return [...cleaned, errorMsg];
          }
        } else {
          const errorMsg: Message = {
            id: Math.random().toString(),
            role: "assistant",
            content: "عذراً، لم أتمكن من الاتصال بالخادم الشرعي حالياً. يرجى التأكد من اتصالك بالإنترنت والمحاولة مجدداً.",
            timestamp: new Date()
          };
          return [...prev, errorMsg];
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (speakingMsgId && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    }
    setMessages([]);
  };

  const toggleVoiceInput = () => {
    setIsListening(prev => !prev);
    if (!isListening) {
      setTimeout(() => {
        setIsListening(false);
      }, 3500);
    }
  };

  const sampleSuggestions = [
    { text: "شغل لي إذاعة القرآن من القاهرة", icon: <Radio size={13} className="text-[#8a6027]" /> },
    { text: "ما حكم صلاة قيام الليل بالتفصيل؟", icon: <ShieldCheck size={13} className="text-[#8a6027]" /> },
    { text: "افتح أذكار الصباح المأثورة", icon: <Compass size={13} className="text-[#8a6027]" /> },
    { text: "احسب زكاة المال المودع بالبنك", icon: <Calculator size={13} className="text-[#8a6027]" /> },
  ];

  return (
    <div 
      dir="rtl" 
      className="mx-auto w-full max-w-[430px] h-screen relative flex flex-col justify-between overflow-hidden font-sans select-none text-[#2b1a10] bg-[#fdfcfb]"
    >
      {/* ── ATMOSPHERIC WARM GLOW SYSTEM (Radiating upwards in Sakineh's official golden-amber glow over the cream canvas) ── */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Soft upper cream atmosphere */}
        <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-[#fdfcfb] to-transparent" />
        
        {/* Signature Radiant Bottom Ambient Dome Glow (Replacing the red glow in photo with Sakineh's official Gold/Amber light) */}
        <div 
          className="absolute -bottom-20 inset-x-[-15%] h-[68%] opacity-85 transition-opacity duration-700 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse 95% 75% at 50% 98%, rgba(222, 171, 101, 0.48) 0%, rgba(228, 183, 117, 0.32) 35%, rgba(245, 233, 217, 0.20) 70%, transparent 100%)",
            filter: "blur(42px)",
          }}
        />

        {/* Ambient Side Accent Glows */}
        <div className="absolute bottom-[20%] right-[-12%] w-[260px] h-[260px] rounded-full bg-[#deab65]/20 blur-[75px] pointer-events-none" />
        <div className="absolute bottom-[10%] left-[-12%] w-[240px] h-[240px] rounded-full bg-[#e4b775]/25 blur-[75px] pointer-events-none" />
      </div>

      {/* ── TOP STATUS & CONTROLS BAR (Clean Minimalist Header matching reference layout) ── */}
      <header className="pt-4 pb-2 px-5 flex items-center justify-between z-30 relative shrink-0">
        {/* Left: Hamburger Menu Button */}
        <button
          type="button"
          onClick={() => setIsSidebarOpen(true)}
          className="w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#2b1a10] flex items-center justify-center active:scale-95 transition-all cursor-pointer border border-[#2b1a10]/10 shadow-sm backdrop-blur-md"
          aria-label="القائمة وسجل المحادثات"
          title="القائمة وسجل المحادثات"
        >
          <Menu size={20} strokeWidth={2.2} />
        </button>

        {/* Center: Brand Indicator or Clean Space */}
        <div className="flex items-center gap-1.5 opacity-90">
          {messages.length > 0 ? (
            <div className="flex items-center gap-2 bg-white/85 px-3.5 py-1.5 rounded-full border border-[#2b1a10]/10 shadow-sm backdrop-blur-md">
              <Sakeenah3DOrb isSmall />
              <span className="font-display font-black text-[14px] text-[#2b1a10]">سَكِينَة AI</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-[#8a6027] font-serif font-bold tracking-wider">
              <Sparkles size={13} className="text-[#deab65]" fill="currentColor" />
              <span>المجلس الشرعي الذكي</span>
            </div>
          )}
        </div>

        {/* Right: Profile / Context Settings & Return */}
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleNewChat}
              className="w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#2b1a10] flex items-center justify-center active:scale-95 transition-all cursor-pointer border border-[#2b1a10]/10 shadow-sm backdrop-blur-md"
              title="محادثة جديدة"
            >
              <Plus size={18} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsContextModalOpen(true)}
            className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-[#deab65] to-[#b88a4f] shadow-sm flex items-center justify-center active:scale-95 transition-all cursor-pointer border border-white"
            title="إعدادات المذهب والسياق"
          >
            <div className="w-full h-full rounded-full bg-[#fdfcfb] flex items-center justify-center overflow-hidden text-[#8a6027]">
              <SlidersHorizontal size={16} />
            </div>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#2b1a10] flex items-center justify-center active:scale-95 transition-all cursor-pointer border border-[#2b1a10]/10 shadow-sm backdrop-blur-md"
            title="رجوع"
          >
            <ChevronLeft size={20} className="rotate-180" />
          </button>
        </div>
      </header>

      {/* ── MAIN CONTENT AREA ── */}
      <main className="flex-1 flex flex-col justify-between relative z-20 overflow-hidden px-4">
        {messages.length === 0 ? (
          /* ── LUXURY HERO VIEW (Identical layout to reference image, rendered in Sakineh's Cream & Gold aesthetic) ── */
          <div className="flex-1 flex flex-col items-center justify-center px-2 py-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center text-center w-full max-w-[340px]"
            >
              {/* 1. CENTRAL 3D GLOWING SAKEENAH ORB */}
              <div className="mb-8 mt-2 cursor-pointer" onClick={toggleVoiceInput}>
                <Sakeenah3DOrb isListening={isListening} />
              </div>

              {/* 2. SUBTITLE ("Hello, Tanvir!" style in elegant Arabic) */}
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="text-[#7f6a55] text-[15px] font-sans font-medium tracking-wide mb-2.5"
              >
                السلام عليكم، مرحباً بك
              </motion.p>

              {/* 3. MAIN DISPLAY HEADLINE ("How Can I Help You Today?" style in bold Arabic typography) */}
              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="text-[#2b1a10] text-[27px] sm:text-[31px] font-display font-black leading-[1.28] tracking-tight mb-8"
              >
                كيف يمكنني مساعدتك اليوم؟
              </motion.h1>

              {/* Quick Prompt Suggestion Pills */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.5 }}
                className="grid grid-cols-2 gap-2 w-full mt-2"
              >
                {sampleSuggestions.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(item.text)}
                    className="p-3 rounded-2xl bg-white/75 hover:bg-white text-[#2b1a10] text-[12px] font-medium border border-[#2b1a10]/10 hover:border-[#deab65]/50 transition-all text-right flex items-center gap-2 active:scale-97 shadow-xs backdrop-blur-sm cursor-pointer"
                  >
                    <span className="shrink-0 p-1 rounded-full bg-[#deab65]/20">{item.icon}</span>
                    <span className="line-clamp-2 leading-snug">{item.text}</span>
                  </button>
                ))}
              </motion.div>
            </motion.div>
          </div>
        ) : (
          /* ── ACTIVE CONVERSATION STREAMING VIEW ── */
          <div 
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto overflow-x-hidden space-y-4 px-1 py-4 scroll-smooth"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {messages.map((msg, index) => {
              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="flex justify-start w-full">
                    <UserMessageBubble 
                      content={msg.content} 
                    />
                  </div>
                );
              }

              const isSpeaking = speakingMsgId === msg.id;
              const isLastAssistant = index === lastAssistantMessageIndex;

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex gap-3 w-full"
                >
                  {/* AI Avatar */}
                  <div className="shrink-0 mt-1">
                    <Sakeenah3DOrb isSmall isSpeaking={isSpeaking} />
                  </div>

                  {/* AI Response Bubble */}
                  <div className="flex-1 min-w-0">
                    <div className="rounded-[24px] rounded-tr-sm bg-white/90 border border-[#2b1a10]/10 p-4 text-[#2b1a10] shadow-sm backdrop-blur-md relative">
                      {msg.isStreaming && !msg.content ? (
                        <div className="flex items-center gap-2 text-[#8a6027] py-2 font-serif text-[14px]">
                          <span className="w-2 h-2 rounded-full bg-[#deab65] animate-ping" />
                          <span>جاري صياغة وتحقيق الإجابة الشرعية...</span>
                        </div>
                      ) : (
                        <div className="prose prose-stone max-w-none text-[#2b1a10]">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={markdownComponents as any}
                          >
                            {msg.content}
                          </ReactMarkdown>
                          {msg.isStreaming && (
                            <span className="inline-block w-2 h-4 bg-[#deab65] animate-pulse ml-1 align-middle" />
                          )}
                        </div>
                      )}

                      {/* Message Action Bar (Copy, TTS, Like, Retry) */}
                      {!msg.isStreaming && msg.content && (
                        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#2b1a10]/10 text-xs text-[#7f6a55]">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleCopyMsgContent(msg.id, msg.content)}
                              className="p-1.5 rounded-lg hover:bg-[#2b1a10]/5 text-[#7f6a55] hover:text-[#2b1a10] transition-colors cursor-pointer"
                              title="نسخ الإجابة"
                            >
                              {copiedResponseId === msg.id ? (
                                <Check size={14} className="text-emerald-600" />
                              ) : (
                                <Copy size={14} />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSpeech(msg.id, msg.content)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                isSpeaking 
                                  ? "bg-[#deab65]/25 text-[#8a6027]" 
                                  : "hover:bg-[#2b1a10]/5 text-[#7f6a55] hover:text-[#2b1a10]"
                              }`}
                              title={isSpeaking ? "إيقاف القراءة الصوتية" : "استماع للإجابة صوتياً"}
                            >
                              {isSpeaking ? (
                                <Pause size={14} className="animate-pulse text-[#8a6027]" />
                              ) : (
                                <Volume2 size={14} />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => setFeedback(prev => ({ ...prev, [msg.id]: prev[msg.id] === "like" ? undefined as any : "like" }))}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                feedback[msg.id] === "like"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "hover:bg-[#2b1a10]/5 text-[#7f6a55] hover:text-[#2b1a10]"
                              }`}
                              title="إجابة مفيدة"
                            >
                              <ThumbsUp size={14} />
                            </button>

                            <button
                              type="button"
                              onClick={() => setFeedback(prev => ({ ...prev, [msg.id]: prev[msg.id] === "dislike" ? undefined as any : "dislike" }))}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                feedback[msg.id] === "dislike"
                                  ? "bg-rose-100 text-rose-700"
                                  : "hover:bg-[#2b1a10]/5 text-[#7f6a55] hover:text-[#2b1a10]"
                              }`}
                              title="إجابة غير دقيقة"
                            >
                              <ThumbsDown size={14} />
                            </button>
                          </div>

                          {isLastAssistant && (
                            <button
                              type="button"
                              onClick={handleRetry}
                              className="flex items-center gap-1 text-[11px] font-bold text-[#8a6027] hover:text-[#2b1a10] px-2 py-1 rounded-lg hover:bg-[#2b1a10]/5 transition-colors cursor-pointer"
                            >
                              <RefreshCw size={12} />
                              <span>إعادة صياغة</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* ── BOTTOM PILL INPUT FIELD (Faithfully styled like the reference photo, but using Sakineh's luxury cut-crystal cream styling) ── */}
        <div className="pb-5 pt-2 relative z-30 shrink-0">
          <div className="relative w-full">
            {/* Ambient Backing Glow specifically beneath the input */}
            <div className="absolute -inset-1 rounded-full bg-[#deab65]/30 blur-lg pointer-events-none" />

            <div className="relative flex items-center justify-between rounded-full bg-white/90 border border-[#2b1a10]/15 shadow-[0_10px_25px_rgba(43,26,16,0.12),inset_0_1px_0_rgba(255,255,255,1)] px-4 py-2.5 backdrop-blur-xl transition-all focus-within:border-[#deab65] focus-within:shadow-[0_12px_28px_rgba(222,171,101,0.25)]">
              {/* Text Input Area */}
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(inputValue);
                  }
                }}
                placeholder="اسأل أي شيء..."
                rows={1}
                className="w-full bg-transparent text-[#2b1a10] placeholder-[#7f6a55]/70 text-[15px] font-sans focus:outline-none resize-none overflow-hidden max-h-28 pr-1 pl-2"
                style={{ direction: "rtl" }}
              />

              {/* Action Buttons inside the Pill */}
              <div className="flex items-center gap-2 shrink-0">
                {inputValue.trim() ? (
                  <button
                    type="button"
                    onClick={() => handleSendMessage(inputValue)}
                    disabled={isLoading}
                    className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#deab65] to-[#c78f4a] hover:from-[#e4b775] hover:to-[#deab65] text-[#2b1a10] flex items-center justify-center active:scale-95 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                    title="إرسال"
                  >
                    <ArrowUp size={18} strokeWidth={2.6} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isListening
                        ? "bg-rose-500 text-white animate-pulse shadow-md"
                        : "bg-transparent text-[#7f6a55] hover:text-[#2b1a10] hover:bg-[#2b1a10]/5"
                    }`}
                    title="تسجيل صوتي"
                  >
                    <AudioWaveform size={20} strokeWidth={2.2} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── SESSIONS / HISTORY DRAWER SIDEBAR ── */}
      <AnimatePresence>
        {isSidebarOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs cursor-pointer"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 280 }}
              className="relative w-full max-w-[320px] h-full bg-[#fdfcfb] border-l border-[#2b1a10]/10 shadow-2xl flex flex-col justify-between z-10 text-[#2b1a10]"
            >
              {/* Header */}
              <div className="p-5 border-b border-[#2b1a10]/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History size={18} className="text-[#8a6027]" />
                  <span className="font-display font-bold text-[16px] text-[#2b1a10]">سجل المحادثات</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#2b1a10]/5 hover:bg-[#2b1a10]/10 text-[#2b1a10] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* New Chat Button */}
              <div className="p-4">
                <button
                  type="button"
                  onClick={handleNewChat}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#deab65] hover:bg-[#e4b775] text-[#2b1a10] font-bold text-[14px] shadow-sm transition-all active:scale-98 cursor-pointer"
                >
                  <Plus size={18} />
                  <span>بدء محادثة جديدة</span>
                </button>
              </div>

              {/* Sessions List */}
              <div className="flex-1 overflow-y-auto px-4 space-y-2">
                {sessions.length === 0 ? (
                  <div className="text-center py-10 text-[#7f6a55] text-[13px] font-serif">
                    لا توجد محادثات سابقة
                  </div>
                ) : (
                  sessions.map((session) => {
                    const isActive = session.id === activeSessionId;
                    return (
                      <div
                        key={session.id}
                        onClick={() => handleSelectSession(session.id)}
                        className={`group p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                          isActive
                            ? "bg-[#deab65]/20 border-[#deab65]/50 text-[#2b1a10] shadow-xs"
                            : "bg-white border-[#2b1a10]/8 hover:border-[#deab65]/30 text-[#7f6a55] hover:text-[#2b1a10]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MessageSquare size={16} className={isActive ? "text-[#8a6027]" : "text-[#7f6a55]"} />
                          <span className="text-[13px] font-medium truncate max-w-[180px]">
                            {session.title || "محادثة جديدة"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteSession(session.id, e)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 transition-opacity cursor-pointer"
                          title="حذف المحادثة"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Clear All Footer */}
              {sessions.length > 1 && (
                <div className="p-4 border-t border-[#2b1a10]/10">
                  <button
                    type="button"
                    onClick={handleClearAllSessions}
                    className="w-full py-2.5 text-[12px] font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Trash2 size={14} />
                    <span>مسح كافة المحادثات</span>
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODALS (Calculators & Smart Context) ── */}
      <IslamicCalculatorsModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
        onSendQueryToChat={(q) => {
          setIsCalculatorOpen(false);
          handleSendMessage(q);
        }}
      />

      <SmartContextSettingsModal
        isOpen={isContextModalOpen}
        onClose={() => setIsContextModalOpen(false)}
        context={smartContext}
        onSaveContext={(updated) => {
          setSmartContext(updated);
          try {
            localStorage.setItem("sakeenah_smart_context", JSON.stringify(updated));
          } catch (e) {}
        }}
      />
    </div>
  );
});
