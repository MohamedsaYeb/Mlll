import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { UMRAH_STEPS } from "../../data/hajjUmrahData";
import {
  Sparkles,
  Footprints,
  ArrowLeftRight,
  Scissors,
  Compass,
  AlertTriangle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
} from "lucide-react";

interface UmrahGuideTabProps {
  onOpenLiveTawaf: () => void;
  onOpenLiveSai: () => void;
  onOpenMistakes: () => void;
  onOpenChecklist: () => void;
}

export const UmrahGuideTab: React.FC<UmrahGuideTabProps> = ({
  onOpenLiveTawaf,
  onOpenLiveSai,
  onOpenMistakes,
  onOpenChecklist,
}) => {
  const [expandedStepId, setExpandedStepId] = useState<string>("umrah_step_1");

  const getStageIcon = (stage: string) => {
    switch (stage) {
      case "ihram":
        return <Compass size={22} className="text-white" strokeWidth={2} />;
      case "tawaf":
        return <Footprints size={22} className="text-white" strokeWidth={2} />;
      case "sai":
        return <ArrowLeftRight size={22} className="text-white" strokeWidth={2} />;
      case "tahallul":
        return <Scissors size={22} className="text-white" strokeWidth={2} />;
      default:
        return <Sparkles size={22} className="text-white" strokeWidth={2} />;
    }
  };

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

  return (
    <div className="space-y-4 text-right">
      {/* ── LIVE INTERACTIVE COUNTER SHORTCUTS ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Tawaf Live Counter Button */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onOpenLiveTawaf}
          className="p-4 cut-crystal-panel rounded-[26px] hover:scale-[1.01] transition-all shadow-md flex items-center justify-between group cursor-pointer text-right min-h-[88px]"
        >
          <div className="flex-1 pl-2 space-y-0.5">
            <div className="flex items-center gap-1.5 justify-start">
              <span className="text-[10px] font-bold bg-[#deab65]/20 text-[#8a602e] px-2 py-0.5 rounded-md">
                ميداني مباشر
              </span>
              <h3 className="text-[15.5px] font-bold text-[#2b1a10] leading-tight">
                عداد الطواف التفاعلي
              </h3>
            </div>
            <p className="text-[11.5px] text-[#7f6a55] font-bold leading-snug">
              ٧ أشواط مع قفل اللمس، الاهتزاز، ودعاء الركنين
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-gradient-to-br from-[#deab65] to-[#b88a4f] gem-rim-glow border border-[#c49a62] group-hover:scale-105 transition-transform duration-300">
            <Footprints size={22} className="text-white drop-shadow-sm" strokeWidth={2} />
          </div>
        </motion.button>

        {/* Sai Live Counter Button */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onOpenLiveSai}
          className="p-4 cut-crystal-panel rounded-[26px] hover:scale-[1.01] transition-all shadow-md flex items-center justify-between group cursor-pointer text-right min-h-[88px]"
        >
          <div className="flex-1 pl-2 space-y-0.5">
            <div className="flex items-center gap-1.5 justify-start">
              <span className="text-[10px] font-bold bg-[#80a390]/20 text-[#3d5e4b] px-2 py-0.5 rounded-md">
                ميداني مباشر
              </span>
              <h3 className="text-[15.5px] font-bold text-[#2b1a10] leading-tight">
                عداد السعي التفاعلي
              </h3>
            </div>
            <p className="text-[11.5px] text-[#7f6a55] font-bold leading-snug">
              تتبع الصفا والمروة وتنبيه الهرولة بين العلمين
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-gradient-to-br from-[#80a390] to-[#5a7d6a] gem-rim-glow border border-[#6e907e] group-hover:scale-105 transition-transform duration-300">
            <ArrowLeftRight size={22} className="text-white drop-shadow-sm" strokeWidth={2} />
          </div>
        </motion.button>
      </div>

      {/* ── 4 STAGES OVERVIEW CARD ── */}
      <div className="cut-crystal-panel rounded-[26px] p-5 space-y-3.5 shadow-md">
        <div className="flex items-center justify-between border-b border-[#e6dccf]/40 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-[#b88a4f]">
              أركان وواجبات العمرة
            </span>
          </div>
          <span className="text-[10.5px] font-bold text-[#7f6a55]/90 bg-[#f7f2ea] px-2.5 py-1 rounded-full border border-[#e6dccf]/50">
            المدة التقريبية: ساعتان
          </span>
        </div>

        <p className="text-[12.5px] text-[#543b2b] leading-relaxed font-medium">
          تتكون العمرة من أربع محطات متتابعة تؤدى بنية التقرب لله عز وجل: تبدأ بالإحرام من الميقات، ثم طواف ٧ أشواط حول الكعبة المشرفة، ثم سعي ٧ أشواط بين الصفا والمروة، وتختم بالحلق أو التقصير.
        </p>

        {/* 4 Steps Visual Flow Chips */}
        <div className="grid grid-cols-4 gap-2 pt-1">
          {["الإحرام", "الطواف", "السعي", "التحلل"].map((stepName, idx) => (
            <div
              key={idx}
              className="cut-crystal-satin rounded-2xl p-2.5 text-center space-y-0.5 shadow-xs"
            >
              <span className="text-[10px] font-bold text-[#b88a4f] block">
                {idx + 1}
              </span>
              <p className="font-bold text-[12px] text-[#2b1a10]">{stepName}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── STEP-BY-STEP DETAILED ACCORDIONS ── */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display font-bold text-[16px] text-[#2b1a10]">
            المناسك خطوة بخطوة
          </h3>
          <span className="text-[11px] text-[#7f6a55] font-bold">
            اضغط على المحطة للتفاصيل
          </span>
        </div>

        {UMRAH_STEPS.map((step, sIdx) => {
          const isExpanded = expandedStepId === step.id;

          return (
            <div
              key={step.id}
              className="cut-crystal-panel rounded-[26px] overflow-hidden shadow-sm transition-all duration-300"
            >
              {/* Accordion Header */}
              <div
                onClick={() => setExpandedStepId(isExpanded ? "" : step.id)}
                className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-11 w-11 rounded-[16px] bg-gradient-to-br from-[#deab65] to-[#b88a4f] gem-rim-glow border border-[#c49a62] flex items-center justify-center shrink-0 shadow-xs">
                    {getStageIcon(step.stage)}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-[#b88a4f]">
                        المحطة {sIdx + 1}
                      </span>
                      <h4 className="font-display font-bold text-[15.5px] text-[#2b1a10]">
                        {step.title}
                      </h4>
                      <span
                        className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${getRulingBadge(
                          step.ruling
                        )}`}
                      >
                        {step.ruling}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#7f6a55] font-medium mt-0.5 line-clamp-1">
                      {step.summary}
                    </p>
                  </div>
                </div>

                <div className="w-8 h-8 rounded-full cut-crystal-capsule flex items-center justify-center text-[#7f6a55] shrink-0">
                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </div>

              {/* Expanded Details */}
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
                      {/* Detailed Steps */}
                      <div className="space-y-2 pt-2">
                        <span className="text-[12px] font-bold text-[#2b1a10] flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#b88a4f]" />
                          <span>الخطوات العملية بالتسلسل:</span>
                        </span>
                        <div className="space-y-2">
                          {step.detailedSteps.map((detail, dIdx) => (
                            <div
                              key={dIdx}
                              className="flex items-start gap-2.5 text-[12px] text-[#453123] leading-relaxed"
                            >
                              <span className="h-5 w-5 rounded-full bg-[#f4ebd9] text-[#8a602e] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                                {dIdx + 1}
                              </span>
                              <span>{detail}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Authentic Duas */}
                      {step.authenticDuas.length > 0 && (
                        <div className="cut-crystal-satin rounded-2xl p-4 space-y-3 shadow-xs">
                          <div className="flex items-center gap-1.5 border-b border-[#e6dccf]/40 pb-2">
                            <Sparkles size={15} className="text-[#b88a4f]" />
                            <span className="text-[12px] font-bold text-[#2b1a10]">
                              الأدعية والسنن المأثورة
                            </span>
                          </div>

                          <div className="space-y-2.5">
                            {step.authenticDuas.map((dua, duaIdx) => (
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

                      {/* Common Mistakes Warning */}
                      {step.commonMistakes.length > 0 && (
                        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/60 p-3.5 space-y-1.5 text-xs">
                          <div className="flex items-center gap-1.5 text-rose-850 font-bold">
                            <AlertTriangle size={15} className="text-rose-600" />
                            <span>تنبيهات وأخطاء شائعة:</span>
                          </div>
                          <ul className="list-disc list-inside space-y-1 text-rose-950/85 text-[11.5px] leading-relaxed">
                            {step.commonMistakes.map((mistake, mIdx) => (
                              <li key={mIdx}>{mistake}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Practical Tips */}
                      {step.practicalTips.length > 0 && (
                        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-3.5 space-y-1.5 text-xs">
                          <div className="flex items-center gap-1.5 text-[#8a602e] font-bold">
                            <Lightbulb size={15} className="text-[#b88a4f]" />
                            <span>إرشادات وتوجيهات عملية:</span>
                          </div>
                          <ul className="list-disc list-inside space-y-1 text-[#543b2b] text-[11.5px] leading-relaxed">
                            {step.practicalTips.map((tip, tIdx) => (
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
      </div>
    </div>
  );
};
