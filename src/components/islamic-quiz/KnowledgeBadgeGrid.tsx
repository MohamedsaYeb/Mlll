import React from "react";
import { KNOWLEDGE_BADGES } from "../../data/islamicQuizQuestions";
import { Trophy, Award, Lock } from "lucide-react";
import { QuizCategory } from "../../types/islamic-quiz.types";

interface KnowledgeBadgeGridProps {
  userScore: number;
  onStartQuiz?: (category: QuizCategory) => void;
}

export const KnowledgeBadgeGrid: React.FC<KnowledgeBadgeGridProps> = ({
  userScore,
}) => {
  return (
    <div className="space-y-4 text-right">
      {/* ── TOTAL SCORE BANNER (Sakeenah Gemstone Glow Standard) ── */}
      <div className="cut-crystal-panel rounded-[26px] p-5 space-y-2 shadow-md">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[12px] font-bold text-[#b88a4f]">
              رصيدك المعرفي التراكمي
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-black text-3xl text-[#2b1a10]">
                {userScore}
              </span>
              <span className="text-[11px] text-[#7f6a55] font-bold">نقطة علمية</span>
            </div>
          </div>

          <div className="h-14 w-14 rounded-[18px] bg-gradient-to-br from-[#deab65] to-[#b88a4f] gem-rim-glow border border-[#c49a62] flex items-center justify-center text-white shadow-xs">
            <Trophy size={26} />
          </div>
        </div>

        <p className="text-[11.5px] text-[#7f6a55] leading-relaxed font-medium pt-1 border-t border-[#e6dccf]/40">
          كل إجابة صحيحة في المسابقات الموثقة تمنحك ٢٠ نقطة وتفتح أوسمة علمية جديدة تعكس مستواك.
        </p>
      </div>

      {/* ── BADGES GRID ── */}
      <div className="space-y-3 pt-1">
        <h4 className="font-display font-bold text-[16px] text-[#2b1a10] px-1">
          أوسمة وطبقات طلبة العلم
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {KNOWLEDGE_BADGES.map((badge) => {
            const isUnlocked = userScore >= badge.requiredScore;

            return (
              <div
                key={badge.id}
                className={`cut-crystal-panel rounded-[22px] p-4 flex items-start gap-3 transition-all shadow-xs ${
                  isUnlocked
                    ? ""
                    : "opacity-60 bg-[#f7f2ea]/70"
                }`}
              >
                <div
                  className={`h-11 w-11 rounded-[15px] flex items-center justify-center shrink-0 ${
                    isUnlocked
                      ? "bg-gradient-to-br from-[#deab65] to-[#b88a4f] gem-rim-glow border border-[#c49a62] text-white shadow-2xs"
                      : "bg-[#e8ded1] text-[#7f6a55]"
                  }`}
                >
                  {isUnlocked ? <Award size={20} /> : <Lock size={18} />}
                </div>

                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <h5 className="font-display font-bold text-[14px] text-[#2b1a10]">
                      {badge.title}
                    </h5>
                    <span
                      className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full ${
                        isUnlocked
                          ? "bg-emerald-500/10 text-emerald-700"
                          : "bg-[#e6dccf] text-[#7f6a55]"
                      }`}
                    >
                      {isUnlocked ? "مُكتسب" : `${badge.requiredScore} نقطة`}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#7f6a55] leading-relaxed font-medium">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
