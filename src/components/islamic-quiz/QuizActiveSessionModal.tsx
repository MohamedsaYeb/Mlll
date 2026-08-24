import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  BookOpen,
  ChevronLeft,
  RotateCcw,
  Trophy,
  Award,
} from "lucide-react";
import { QuizQuestion } from "../../types/islamic-quiz.types";

interface QuizActiveSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: QuizQuestion[];
  quizTitle?: string;
  onFinish?: (pointsEarned: number) => void;
}

export const QuizActiveSessionModal: React.FC<QuizActiveSessionModalProps> = ({
  isOpen,
  onClose,
  questions,
  quizTitle = "مسابقة المعرفة الإسلامية",
  onFinish,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState<boolean>(false);
  const [correctAnswersCount, setCorrectAnswersCount] = useState<number>(0);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [earnedPoints, setEarnedPoints] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(0);
      setSelectedOption(null);
      setIsAnswerRevealed(false);
      setCorrectAnswersCount(0);
      setIsFinished(false);
      setEarnedPoints(0);
    }
  }, [isOpen, questions]);

  if (!isOpen || !questions || questions.length === 0) return null;

  const currentQ = questions[currentIndex];
  const totalQuestions = questions.length;

  const triggerHaptic = (type: "success" | "fail") => {
    if (typeof window !== "undefined" && "vibrate" in navigator) {
      try {
        if (type === "success") {
          navigator.vibrate([40, 30, 80]);
        } else {
          navigator.vibrate([100, 50, 100]);
        }
      } catch (e) {}
    }
  };

  const handleSelectOption = (idx: number) => {
    if (isAnswerRevealed) return;
    setSelectedOption(idx);
    setIsAnswerRevealed(true);

    const isCorrect = idx === currentQ.correctOptionIndex;
    if (isCorrect) {
      triggerHaptic("success");
      setCorrectAnswersCount((prev) => prev + 1);
      setEarnedPoints((prev) => prev + 20);
    } else {
      triggerHaptic("fail");
    }
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerRevealed(false);
    } else {
      setIsFinished(true);
      if (onFinish) {
        onFinish(earnedPoints);
      }
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswerRevealed(false);
    setCorrectAnswersCount(0);
    setIsFinished(false);
    setEarnedPoints(0);
  };

  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fadeIn select-none font-sans"
    >
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto cut-crystal-panel rounded-[32px] p-6 shadow-2xl flex flex-col text-right border border-[rgba(43,26,16,0.14)] bg-[#ece7de]/95">
        {/* ── TOP CONTROLS ── */}
        <div className="flex items-center justify-between pb-4 border-b border-[#e6dccf]/60">
          <div className="flex items-center gap-2">
            <h3 className="font-display font-bold text-[15px] text-[#2b1a10]">
              {quizTitle}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1 cut-crystal-capsule flex items-center gap-1.5 shadow-2xs">
              <Trophy size={13} className="text-[#b88a4f]" />
              <span className="text-[11px] font-bold text-[#2b1a10]">
                +{earnedPoints} نقطة
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 cut-crystal-capsule rounded-full flex items-center justify-center text-[#2b1a10] active:scale-95 transition-transform cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── PROGRESS BAR ── */}
        {!isFinished && (
          <div className="py-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#7f6a55] mb-1.5">
              <span>السؤال {currentIndex + 1} من {totalQuestions}</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#e6dccf] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#deab65] to-[#b88a4f] rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* ── BODY ── */}
        {!isFinished ? (
          <div className="space-y-4 py-2">
            {/* Question Card */}
            <div className="cut-crystal-satin rounded-2xl p-5 space-y-2 text-right shadow-xs">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#f4ebd9] text-[#8a602e]">
                  {currentQ.sourceReference}
                </span>
              </div>
              <h4 className="font-display font-bold text-[16px] text-[#2b1a10] leading-relaxed">
                {currentQ.question}
              </h4>
            </div>

            {/* Options List */}
            <div className="space-y-2.5">
              {currentQ.options.map((optionText, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQ.correctOptionIndex;

                let optionStyle = "cut-crystal-panel hover:scale-[1.01]";
                if (isAnswerRevealed) {
                  if (isCorrect) {
                    optionStyle = "bg-emerald-500/15 border-emerald-500/40 text-emerald-950 font-bold shadow-xs";
                  } else if (isSelected && !isCorrect) {
                    optionStyle = "bg-rose-500/15 border-rose-500/40 text-rose-950 shadow-xs";
                  } else {
                    optionStyle = "opacity-40 cut-crystal-panel";
                  }
                }

                return (
                  <motion.div
                    key={idx}
                    whileTap={!isAnswerRevealed ? { scale: 0.98 } : {}}
                    onClick={() => handleSelectOption(idx)}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="h-6 w-6 rounded-full bg-[#f4ebd9] text-[#8a602e] font-bold text-[11px] flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-[13px] font-medium leading-relaxed">
                        {optionText}
                      </span>
                    </div>

                    {isAnswerRevealed && isCorrect && (
                      <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                    )}
                    {isAnswerRevealed && isSelected && !isCorrect && (
                      <XCircle size={18} className="text-rose-600 shrink-0" />
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Explanation card after answer */}
            <AnimatePresence>
              {isAnswerRevealed && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="cut-crystal-satin rounded-2xl p-4 space-y-2 shadow-xs border-r-4 border-r-[#b88a4f]"
                >
                  <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#b88a4f]">
                    <Sparkles size={14} />
                    <span>الشرح والتوثيق الشرعي:</span>
                  </div>
                  <p className="text-[12px] text-[#453123] leading-relaxed">
                    {currentQ.explanation}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Next Button */}
            {isAnswerRevealed && (
              <motion.button
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleNext}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white text-[14px] font-bold flex items-center justify-center gap-2 shadow-md cursor-pointer mt-2"
              >
                <span>
                  {currentIndex < totalQuestions - 1 ? "السؤال التالي" : "عرض النتيجة النهائية"}
                </span>
                <ChevronLeft size={18} />
              </motion.button>
            )}
          </div>
        ) : (
          /* ── FINISHED SUMMARY VIEW ── */
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#deab65] to-[#b88a4f] gem-rim-glow text-white flex items-center justify-center mx-auto shadow-md">
              <Award size={32} />
            </div>

            <div className="space-y-1">
              <h3 className="font-display font-bold text-xl text-[#2b1a10]">
                نتيجة الاختبار
              </h3>
              <p className="text-[12.5px] text-[#7f6a55] font-medium">
                أجبت بشكل صحيح على {correctAnswersCount} من أصل {totalQuestions} أسئلة
              </p>
            </div>

            <div className="cut-crystal-satin rounded-2xl p-4 flex items-center justify-around shadow-xs">
              <div className="text-center">
                <span className="text-[11px] font-bold text-[#7f6a55] block">النقاط المكتسبة</span>
                <span className="font-display font-bold text-2xl text-[#b88a4f]">
                  +{earnedPoints}
                </span>
              </div>
              <div className="h-8 w-px bg-[#e6dccf]" />
              <div className="text-center">
                <span className="text-[11px] font-bold text-[#7f6a55] block">نسبة الدقة</span>
                <span className="font-display font-bold text-2xl text-[#2b1a10]">
                  {Math.round((correctAnswersCount / totalQuestions) * 100)}%
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white text-[13px] font-bold flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>إعادة المسابقة</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl cut-crystal-capsule text-[12px] font-bold text-[#2b1a10] cursor-pointer"
              >
                العودة للرئيسية
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
