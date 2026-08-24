import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SEERAH_TIMELINE_MILESTONES } from "../../data/seerahTimelineData";
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  Heart,
  CheckCircle2,
} from "lucide-react";

export const SeerahTimelineView: React.FC = () => {
  const [selectedEra, setSelectedEra] = useState<string>("all");
  const [expandedMilestoneId, setExpandedMilestoneId] = useState<string>("s1");

  const eras = [
    { id: "all", label: "كافة المحطات" },
    { id: "birth_to_prophethood", label: "المولد والنشأة" },
    { id: "meccan_era", label: "العهد المكي والبعثة" },
    { id: "hijrah_and_madinah", label: "الهجرة والعهد المدني" },
    { id: "battles_and_treaties", label: "الغزوات والفتوح" },
    { id: "farewell_and_demise", label: "حجة الوداع والوفاة" },
  ];

  const filteredMilestones = selectedEra === "all"
    ? SEERAH_TIMELINE_MILESTONES
    : SEERAH_TIMELINE_MILESTONES.filter((m) => m.era === selectedEra);

  return (
    <div className="space-y-4 text-right">
      {/* ── INTRO BANNER ── */}
      <div className="cut-crystal-panel rounded-[26px] p-5 space-y-2.5 shadow-md">
        <div className="flex items-center gap-2">
          <Heart size={18} className="text-[#b88a4f] fill-[#b88a4f]/20" />
          <h3 className="font-display font-bold text-[16px] text-[#2b1a10]">
            الرحلة الخالدة: معالم السيرة النبوية العطرة
          </h3>
        </div>
        <p className="text-[12.5px] text-[#543b2b] leading-relaxed font-medium">
          تتبع أبرز المحطات التاريخية والمواقف الإيمانية في حياة الحبيب المصطفى ﷺ، وتعلّم الدروس والعبر المستفادة التي تنير درب كل مسلم.
        </p>
      </div>

      {/* ── ERA FILTER CHIPS ── */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {eras.map((era) => {
          const isSelected = selectedEra === era.id;
          return (
            <button
              key={era.id}
              type="button"
              onClick={() => setSelectedEra(era.id)}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? "bg-[#2b1a10] text-[#fdfcfb] shadow-xs"
                  : "cut-crystal-capsule text-[#7f6a55] hover:text-[#2b1a10]"
              }`}
            >
              {era.label}
            </button>
          );
        })}
      </div>

      {/* ── MILESTONES TIMELINE ── */}
      <div className="relative border-r-2 border-[#b88a4f]/30 mr-3 pr-4 space-y-4 pt-1">
        {filteredMilestones.map((milestone) => {
          const isExpanded = expandedMilestoneId === milestone.id;

          return (
            <div key={milestone.id} className="relative">
              {/* Timeline Marker Dot */}
              <div className="absolute -right-[23px] top-5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#b88a4f] shadow-xs ring-2 ring-[#deab65]/40" />

              {/* Milestone Card */}
              <div
                className={`cut-crystal-panel rounded-[26px] overflow-hidden transition-all duration-300 shadow-xs ${
                  isExpanded ? "ring-1 ring-[#b88a4f]/30" : ""
                }`}
              >
                {/* Header */}
                <div
                  onClick={() => setExpandedMilestoneId(isExpanded ? "" : milestone.id)}
                  className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[#b88a4f] bg-[#f4ebd9] px-2 py-0.5 rounded-full">
                        {milestone.yearHijriOrGregorian}
                      </span>
                      <span className="text-[10px] text-[#7f6a55] font-bold">
                        {milestone.eraArabic}
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-[15px] text-[#2b1a10]">
                      {milestone.title}
                    </h4>
                    <p className="text-[11.5px] text-[#7f6a55] font-medium line-clamp-1">
                      {milestone.summary}
                    </p>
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
                      <div className="px-5 pb-5 pt-1 border-t border-[#e6dccf]/40 space-y-3.5">
                        <p className="text-[12.5px] text-[#453123] leading-relaxed font-medium">
                          {milestone.detailedText}
                        </p>

                        {/* Quranic Ayah / Hadith */}
                        {milestone.quranicAyahOrHadith && (
                          <div className="cut-crystal-satin rounded-2xl p-3.5 space-y-1.5 text-center shadow-xs">
                            <p className="font-serif font-bold text-[14px] text-[#2b1a10] leading-relaxed" dir="rtl">
                              « {milestone.quranicAyahOrHadith.text} »
                            </p>
                            <span className="text-[10px] font-bold text-[#8a602e] block">
                              [{milestone.quranicAyahOrHadith.source}]
                            </span>
                          </div>
                        )}

                        {/* Lessons */}
                        <div className="space-y-1.5 pt-1">
                          <span className="font-bold text-[12px] text-[#2b1a10] flex items-center gap-1.5">
                            <Sparkles size={14} className="text-[#b88a4f]" />
                            <span>الدروس والعبر المستفادة:</span>
                          </span>
                          <ul className="space-y-1.5">
                            {milestone.keyLessons.map((lesson, lIdx) => (
                              <li
                                key={lIdx}
                                className="flex items-start gap-2 text-[12px] text-[#453123] leading-relaxed"
                              >
                                <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                                <span>{lesson}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
