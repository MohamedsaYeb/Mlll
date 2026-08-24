import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { HAJJ_DAYS_STEPS, HAJJ_TYPES_COMPARISON } from "../../data/hajjUmrahData";
import {
  Calendar,
  Sparkles,
  Tent,
  Sun,
  Flame,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Lightbulb,
  Info,
} from "lucide-react";

interface HajjGuideTabProps {
  onOpenLiveTawaf: () => void;
  onOpenLiveSai: () => void;
}

export const HajjGuideTab: React.FC<HajjGuideTabProps> = () => {
  const [selectedHajjType, setSelectedHajjType] = useState<string>("hajj_tamattu");
  const [expandedDayId, setExpandedDayId] = useState<string>("hajj_day_8");
  const [activeSubTab, setActiveSubTab] = useState<"days" | "types">("days");

  const getRulingBadge = (ruling: string) => {
    switch (ruling) {
      case "ركن":
        return "bg-rose-500/10 text-rose-700 border-rose-200/80";
      case "واجب":
        return "bg-[#deab65]/20 text-[#8a602e] border-[#decbb2]";
      default:
        return "bg-emerald-500/10 text-emerald-700 border-emerald-200/80";
    }
  };

  const currentTypeData = HAJJ_TYPES_COMPARISON.find((t) => t.type === selectedHajjType);

  return (
    <div className="space-y-4 text-right">
      {/* ── SUB NAVIGATION CAPSULE ── */}
      <div className="p-1 cut-crystal-capsule flex items-center justify-between mb-4 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveSubTab("days")}
          className={`flex-1 py-2 px-2.5 rounded-full text-[12px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === "days"
              ? "bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white shadow-sm"
              : "text-[#7f6a55] hover:text-[#2b1a10]"
          }`}
        >
          <Calendar size={14} />
          <span>خطوات الحج يوماً بيوم</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("types")}
          className={`flex-1 py-2 px-2.5 rounded-full text-[12px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === "types"
              ? "bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white shadow-sm"
              : "text-[#7f6a55] hover:text-[#2b1a10]"
          }`}
        >
          <Info size={14} />
          <span>أنواع الحج الثلاثة</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === "types" ? (
          /* ── HAJJ TYPES COMPARISON SECTION ── */
          <motion.div
            key="types-section"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="cut-crystal-panel rounded-[26px] p-5 space-y-2.5 shadow-md">
              <span className="text-[12px] font-bold text-[#b88a4f]">
                الفرق الميسر بين أنواع الحج للمبتدئين
              </span>
              <p className="text-[12.5px] text-[#543b2b] leading-relaxed font-medium">
                شرع الله الحج على ثلاثة أوجه تيسيراً وتوسعة على عباده. والفرق الجوهري يكمن في كيفية الجمع بين العمرة والحج، وهل يتحلل الحاج بينهما أم يبقى على إحرامه.
              </p>
            </div>

            {/* Types Selector Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {HAJJ_TYPES_COMPARISON.map((ht) => {
                const isSelected = selectedHajjType === ht.type;
                return (
                  <div
                    key={ht.type}
                    onClick={() => setSelectedHajjType(ht.type)}
                    className={`cut-crystal-panel rounded-[22px] p-3.5 cursor-pointer transition-all shadow-xs ${
                      isSelected
                        ? "border-[#b88a4f] bg-gradient-to-br from-[#fbf8f2] to-[#f4edd9] shadow-md ring-2 ring-[#deab65]/30"
                        : "hover:scale-[1.01]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-display font-bold text-[14.5px] text-[#2b1a10]">
                        {ht.name}
                      </h4>
                      <span
                        className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full ${
                          isSelected
                            ? "bg-[#deab65] text-[#2b1a10]"
                            : "bg-[#f4ebd9] text-[#73522a]"
                        }`}
                      >
                        {ht.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7f6a55] font-medium leading-snug">
                      {ht.subtitle}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Selected Type Full Details */}
            {currentTypeData && (
              <div className="cut-crystal-panel rounded-[26px] p-5 space-y-4 shadow-md">
                <div className="flex items-center gap-2 border-b border-[#e6dccf]/40 pb-2.5">
                  <Sparkles size={16} className="text-[#b88a4f]" />
                  <h4 className="font-display font-bold text-[16px] text-[#2b1a10]">
                    تفاصيل {currentTypeData.name}
                  </h4>
                </div>

                <p className="text-[12.5px] text-[#453123] leading-relaxed font-medium">
                  {currentTypeData.description}
                </p>

                {/* Key Benefits */}
                <div className="cut-crystal-satin rounded-2xl p-4 space-y-2 shadow-xs">
                  <span className="text-[12px] font-bold text-[#b88a4f] block">
                    أهم المزايا والخصائص:
                  </span>
                  <p className="text-[12px] text-[#2b1a10] leading-relaxed">
                    {currentTypeData.pros}
                  </p>
                </div>

                {/* Practical Steps for this type */}
                <div className="space-y-2 pt-1">
                  <span className="text-[12px] font-bold text-[#2b1a10] block">
                    تسلسل خطوات {currentTypeData.name}:
                  </span>
                  <div className="space-y-2">
                    {currentTypeData.summaryList.map((st, stIdx) => (
                      <div
                        key={stIdx}
                        className="flex items-start gap-2.5 text-[12px] text-[#453123] bg-white/70 p-2.5 rounded-xl border border-[#e6dccf]/50"
                      >
                        <span className="h-5 w-5 rounded-full bg-[#f4ebd9] text-[#8a602e] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                          {stIdx + 1}
                        </span>
                        <span className="font-medium">{st}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          /* ── DAYS TIMELINE SECTION (8 - 13 DHUL HIJJAH) ── */
          <motion.div
            key="days-section"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <div className="cut-crystal-panel rounded-[26px] p-4.5 space-y-1.5 shadow-sm">
              <span className="text-[12px] font-bold text-[#b88a4f]">
                رحلة المشاعر المقدسة يوماً بيوم
              </span>
              <p className="text-[11.5px] text-[#7f6a55] font-medium leading-relaxed">
                من يوم التروية بمنى إلى ختام أيام التشريق وطواف الوداع بمكة المكرمة
              </p>
            </div>

            {HAJJ_DAYS_STEPS.map((day, dIdx) => {
              const isExpanded = expandedDayId === day.id;

              return (
                <div
                  key={day.id}
                  className="cut-crystal-panel rounded-[26px] overflow-hidden shadow-sm transition-all duration-300"
                >
                  {/* Day Header */}
                  <div
                    onClick={() => setExpandedDayId(isExpanded ? "" : day.id)}
                    className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 rounded-[16px] bg-gradient-to-br from-[#deab65] to-[#b88a4f] gem-rim-glow border border-[#c49a62] flex items-center justify-center shrink-0 shadow-xs">
                        <span className="font-display font-black text-white text-[15px]">
                          {day.dayNumber}
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-[#b88a4f]">
                            {day.dayNameArabic}
                          </span>
                          <h4 className="font-display font-bold text-[15px] text-[#2b1a10]">
                            {day.title}
                          </h4>
                          <span
                            className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${getRulingBadge(
                              day.ruling
                            )}`}
                          >
                            {day.ruling}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#7f6a55] font-medium mt-0.5 line-clamp-1">
                          {day.summary}
                        </p>
                      </div>
                    </div>

                    <div className="w-8 h-8 rounded-full cut-crystal-capsule flex items-center justify-center text-[#7f6a55] shrink-0">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </div>
                  </div>

                  {/* Expanded Content */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-1 border-t border-[#e6dccf]/40 space-y-4">
                          {/* Step Actions */}
                          <div className="space-y-2 pt-2">
                            <span className="text-[12px] font-bold text-[#2b1a10] flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#b88a4f]" />
                              <span>أعمال هذا اليوم المبارك:</span>
                            </span>
                            <div className="space-y-2">
                              {day.detailedSteps.map((step, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="flex items-start gap-2.5 text-[12px] text-[#453123] leading-relaxed"
                                >
                                  <span className="h-5 w-5 rounded-full bg-[#f4ebd9] text-[#8a602e] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                                    {sIdx + 1}
                                  </span>
                                  <span>{step}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Authentic Duas */}
                          {day.authenticDuas.length > 0 && (
                            <div className="cut-crystal-satin rounded-2xl p-4 space-y-3 shadow-xs">
                              <div className="flex items-center gap-1.5 border-b border-[#e6dccf]/40 pb-2">
                                <Sparkles size={15} className="text-[#b88a4f]" />
                                <span className="text-[12px] font-bold text-[#2b1a10]">
                                  أدعية وأذكار هذا اليوم
                                </span>
                              </div>

                              <div className="space-y-2.5">
                                {day.authenticDuas.map((dua, duaIdx) => (
                                  <div
                                    key={duaIdx}
                                    className="bg-white/80 border border-[#e6dccf]/60 rounded-xl p-3 space-y-1.5 shadow-2xs"
                                  >
                                    <span className="text-[11px] font-bold text-[#b88a4f] block">
                                      {dua.title}
                                    </span>
                                    <p
                                      className="text-[14px] font-serif font-bold text-[#2b1a10] leading-relaxed text-center py-1"
                                      dir="rtl"
                                    >
                                      « {dua.arabicText} »
                                    </p>
                                    <div className="text-[10px] text-[#7f6a55] pt-1 border-t border-[#f4ebd9]">
                                      المرجع: {dua.reference}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Common Mistakes */}
                          {day.commonMistakes.length > 0 && (
                            <div className="rounded-2xl border border-rose-200/80 bg-rose-50/60 p-3.5 space-y-1.5 text-xs">
                              <div className="flex items-center gap-1.5 text-rose-850 font-bold">
                                <AlertTriangle size={15} className="text-rose-600" />
                                <span>تنبيهات وأخطاء متكررة:</span>
                              </div>
                              <ul className="list-disc list-inside space-y-1 text-rose-950/85 text-[11.5px] leading-relaxed">
                                {day.commonMistakes.map((mistake, mIdx) => (
                                  <li key={mIdx}>{mistake}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Tips */}
                          {day.practicalTips.length > 0 && (
                            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-3.5 space-y-1.5 text-xs">
                              <div className="flex items-center gap-1.5 text-[#8a602e] font-bold">
                                <Lightbulb size={15} className="text-[#b88a4f]" />
                                <span>إرشادات عملية للحاج:</span>
                              </div>
                              <ul className="list-disc list-inside space-y-1 text-[#543b2b] text-[11.5px] leading-relaxed">
                                {day.practicalTips.map((tip, tIdx) => (
                                  <li key={tIdx}>{tip}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
