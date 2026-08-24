import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Trophy,
  BookOpen,
  Heart,
  Award,
  Layers,
  ChevronRight,
  Share2,
  RefreshCw,
  Clock,
  Compass,
} from "lucide-react";
import { CURATED_QUIZ_QUESTIONS, DAILY_KNOWLEDGE_CARDS } from "../../data/islamicQuizQuestions";
import { QuizQuestion, DailyKnowledgeCard, QuizCategory } from "../../types/islamic-quiz.types";
import { QuizActiveSessionModal } from "./QuizActiveSessionModal";
import { SeerahTimelineView } from "./SeerahTimelineView";
import { KnowledgeBadgeGrid } from "./KnowledgeBadgeGrid";
import { ShareableCardModal } from "./ShareableCardModal";

interface IslamicQuizGatewayScreenProps {
  onClose: () => void;
}

const SCORE_STORAGE_KEY = "sakeenah_quiz_user_score";

export const IslamicQuizGatewayScreen: React.FC<IslamicQuizGatewayScreenProps> = ({
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<"quizzes" | "seerah" | "badges">("quizzes");
  const [userScore, setUserScore] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(SCORE_STORAGE_KEY);
      if (saved) {
        try {
          return parseInt(saved, 10) || 120;
        } catch (e) {}
      }
    }
    return 120;
  });

  const [activeQuizQuestions, setActiveQuizQuestions] = useState<QuizQuestion[]>([]);
  const [activeQuizTitle, setActiveQuizTitle] = useState<string>("");
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [shareCard, setShareCard] = useState<DailyKnowledgeCard | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(SCORE_STORAGE_KEY, userScore.toString());
    }
  }, [userScore]);

  const categoriesConfig: {
    id: QuizCategory;
    title: string;
    description: string;
    badgeCount: number;
    icon: any;
    accentColor: string;
  }[] = [
    {
      id: "seerah",
      title: "السيرة النبوية والمغازي",
      description: "محطات حياة الحبيب المصطفى ﷺ من المولد حتى الرفيق الأعلى",
      badgeCount: 5,
      icon: Heart,
      accentColor: "from-[#deab65] to-[#b88a4f]",
    },
    {
      id: "sahaba",
      title: "الصحابة وآل البيت",
      description: "سير العشرة المبشرين بالجنة وخيار أصحاب رسول الله",
      badgeCount: 4,
      icon: Award,
      accentColor: "from-[#80a390] to-[#5a7d6a]",
    },
    {
      id: "quran_sciences",
      title: "علوم القرآن والتفسير",
      description: "أسباب النزول، السور المكية والمدنية، ومعاني الآيات",
      badgeCount: 3,
      icon: BookOpen,
      accentColor: "from-[#7a94a6] to-[#536d7f]",
    },
    {
      id: "fiqh_ibadat",
      title: "الفقه والعبادات الميسرة",
      description: "أحكام الطهارة، الصلاة، الزكاة، الصيام، والحج",
      badgeCount: 3,
      icon: Layers,
      accentColor: "from-[#c29668] to-[#996f43]",
    },
    {
      id: "hadith_sunnah",
      title: "الحديث النبوي الشريف",
      description: "الصحيحان، السنن، ومصطلح أهل الحديث والأثر",
      badgeCount: 3,
      icon: Sparkles,
      accentColor: "from-[#9b85a3] to-[#6d5675]",
    },
  ];

  const handleStartCategoryQuiz = (category: QuizCategory, title: string) => {
    const questions = CURATED_QUIZ_QUESTIONS.filter((q) => q.category === category);
    if (questions.length > 0) {
      setActiveQuizQuestions(questions);
      setActiveQuizTitle(title);
      setIsQuizModalOpen(true);
    }
  };

  const handleStartAiQuiz = async (topic: string = "السيرة النبوية والفقه") => {
    setIsAiLoading(true);
    try {
      const res = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          category: "seerah",
          count: 5,
          level: "medium",
        }),
      });
      const data = await res.json();
      if (data.success && data.questions && data.questions.length > 0) {
        setActiveQuizQuestions(data.questions);
        setActiveQuizTitle("مسابقة الذكاء الاصطناعي الشرعية التفاعلية");
        setIsQuizModalOpen(true);
      } else {
        handleStartCategoryQuiz("seerah", "مسابقة السيرة النبوية");
      }
    } catch (e) {
      handleStartCategoryQuiz("seerah", "مسابقة السيرة النبوية");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleQuizFinish = (pointsEarned: number) => {
    setUserScore((prev) => prev + pointsEarned);
  };

  const dailyCard = DAILY_KNOWLEDGE_CARDS[0];

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 bg-[#ece7de] overflow-hidden font-sans flex flex-col h-full select-none"
    >
      {/* Ambient background soft glowing shapes */}
      <div className="absolute top-[-15%] right-[-10%] w-[320px] h-[320px] bg-[#b88a4f]/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[280px] h-[280px] bg-[#deab65]/10 rounded-full blur-[110px] pointer-events-none" />

      {/* ── FLOATING TOP HEADER ── */}
      <div className="fixed top-6 left-5 right-5 flex items-center justify-between z-45 pointer-events-none">
        {/* Right Side (Title Capsule) */}
        <div className="px-5 h-10 cut-crystal-capsule flex items-center justify-center pointer-events-auto shadow-md">
          <span className="text-[14px] font-bold text-[#2b1a10] whitespace-nowrap pt-0.5">
            مسابقات المعرفة والسيرة
          </span>
        </div>

        {/* Left Side (Score Capsule & Back) */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="px-3.5 h-10 cut-crystal-capsule flex items-center gap-1.5 shadow-md">
            <Trophy size={15} className="text-[#b88a4f]" />
            <span className="text-[13px] font-bold text-[#2b1a10] pt-0.5">
              {userScore}
            </span>
            <span className="text-[10px] text-[#7f6a55] font-bold">نقطة</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 cut-crystal-capsule rounded-full flex items-center justify-center text-[#2b1a10] active:scale-95 transition-all shadow-md cursor-pointer"
            aria-label="رجوع"
          >
            <ChevronRight size={20} className="mr-0.5" />
          </button>
        </div>
      </div>

      {/* ── SCROLLABLE BODY ── */}
      <div className="flex-1 overflow-y-auto px-5 pt-24 pb-28 hide-scrollbar max-w-[480px] sm:max-w-2xl mx-auto w-full relative z-10">
        {/* ── SEGMENTED TAB SWITCHER ── */}
        <div className="p-1 cut-crystal-capsule flex items-center justify-between mb-6 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab("quizzes")}
            className={`flex-1 py-2 px-2.5 rounded-full text-[12px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "quizzes"
                ? "bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white shadow-sm"
                : "text-[#7f6a55] hover:text-[#2b1a10]"
            }`}
          >
            <Sparkles size={14} />
            <span>المسابقات الموثقة</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("seerah")}
            className={`flex-1 py-2 px-2.5 rounded-full text-[12px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "seerah"
                ? "bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white shadow-sm"
                : "text-[#7f6a55] hover:text-[#2b1a10]"
            }`}
          >
            <Compass size={14} />
            <span>معالم السيرة النبوية</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("badges")}
            className={`flex-1 py-2 px-2.5 rounded-full text-[12px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "badges"
                ? "bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white shadow-sm"
                : "text-[#7f6a55] hover:text-[#2b1a10]"
            }`}
          >
            <Award size={14} />
            <span>الأوسمة والرصيد</span>
          </button>
        </div>

        {/* ── TAB CONTENT ── */}
        <AnimatePresence mode="wait">
          {activeTab === "quizzes" && (
            <motion.div
              key="quizzes-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* ── DAILY KNOWLEDGE WISDOM CARD ── */}
              {dailyCard && (
                <div className="cut-crystal-panel rounded-[26px] p-5 space-y-3 shadow-md relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#e6dccf]/40 pb-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#b88a4f]" />
                      <span className="text-[12px] font-bold text-[#b88a4f]">
                        فائدة اليوم المعرفية
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShareCard(dailyCard)}
                      className="cut-crystal-capsule px-2.5 py-1 text-[10.5px] font-bold text-[#7f6a55] flex items-center gap-1 cursor-pointer hover:text-[#2b1a10]"
                    >
                      <Share2 size={12} />
                      <span>مشاركة الفائدة</span>
                    </button>
                  </div>

                  <h3 className="font-display font-bold text-[16px] text-[#2b1a10] leading-snug">
                    {dailyCard.title}
                  </h3>

                  <p className="text-[13px] font-serif font-bold text-[#453123] leading-relaxed bg-[#fbf8f2]/90 p-3.5 rounded-2xl border border-[#e6dccf]/60 text-center">
                    « {dailyCard.content} »
                  </p>

                  <div className="flex items-center justify-between text-[10.5px] text-[#7f6a55] pt-1">
                    <span>{dailyCard.hadithOrAyah ? `المرجع: ${dailyCard.hadithOrAyah.reference}` : "سكينة للعلوم الشرعية"}</span>
                    <span className="bg-[#f4ebd9] text-[#8a602e] px-2 py-0.5 rounded-md font-bold">
                      {dailyCard.subtitle}
                    </span>
                  </div>
                </div>
              )}

              {/* ── AI LIVE SMART GENERATOR BANNER ── */}
              <div className="cut-crystal-panel rounded-[26px] p-5 space-y-3 shadow-md">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-[#deab65]/20 text-[#8a602e] flex items-center justify-center">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-[15px] text-[#2b1a10] leading-none">
                      توليد أسئلة ذكية متجددة
                    </h3>
                    <p className="text-[11px] text-[#7f6a55] font-medium mt-1">
                      أسئلة موثقة من صحيح البخاري ومسلم والتفاسير المعتمدة
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isAiLoading}
                    onClick={() => handleStartAiQuiz("السيرة النبوية والمغازي")}
                    className="flex-1 h-11 rounded-2xl bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white text-[12.5px] font-bold flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isAiLoading ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        <span>جاري التحضير...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        <span>بدء اختبار ذكي فوري</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* ── CATEGORY TRACKS ── */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-display font-bold text-[16px] text-[#2b1a10]">
                    المسارات المعرفية المعتمدة
                  </h3>
                  <span className="text-[11px] text-[#7f6a55] font-bold">
                    اختر المسار للبدء
                  </span>
                </div>

                <div className="space-y-2.5">
                  {categoriesConfig.map((cat) => {
                    const IconComp = cat.icon;
                    const qCount = CURATED_QUIZ_QUESTIONS.filter(
                      (q) => q.category === cat.id
                    ).length;

                    return (
                      <motion.div
                        key={cat.id}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleStartCategoryQuiz(cat.id, cat.title)}
                        className="cut-crystal-panel rounded-[26px] p-4.5 flex items-center justify-between cursor-pointer hover:scale-[1.01] transition-all shadow-xs group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`h-11 w-11 rounded-[16px] bg-gradient-to-br ${cat.accentColor} gem-rim-glow flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform`}
                          >
                            <IconComp size={20} className="text-white" strokeWidth={2} />
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-display font-bold text-[15px] text-[#2b1a10]">
                                {cat.title}
                              </h4>
                              <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-[#f4ebd9] text-[#8a602e]">
                                {qCount} أسئلة
                              </span>
                            </div>
                            <p className="text-[11.5px] text-[#7f6a55] font-medium mt-0.5 line-clamp-1">
                              {cat.description}
                            </p>
                          </div>
                        </div>

                        <div className="w-8 h-8 rounded-full cut-crystal-capsule flex items-center justify-center text-[#7f6a55] group-hover:text-[#2b1a10] shrink-0">
                          <ChevronRight size={16} className="rotate-180" />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "seerah" && (
            <motion.div
              key="seerah-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <SeerahTimelineView />
            </motion.div>
          )}

          {activeTab === "badges" && (
            <motion.div
              key="badges-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <KnowledgeBadgeGrid
                userScore={userScore}
                onStartQuiz={(cat) => handleStartCategoryQuiz(cat, "مسابقة المعرفة")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── MODALS ── */}
      <QuizActiveSessionModal
        isOpen={isQuizModalOpen}
        quizTitle={activeQuizTitle}
        questions={activeQuizQuestions}
        onClose={() => setIsQuizModalOpen(false)}
        onFinish={handleQuizFinish}
      />

      <ShareableCardModal
        isOpen={!!shareCard}
        card={shareCard}
        onClose={() => setShareCard(null)}
      />
    </div>
  );
};
