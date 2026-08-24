import React, { useState } from "react";
import { X, AlertTriangle, CheckCircle2, BookOpen, ShieldAlert } from "lucide-react";
import { COMMON_MISTAKES_DATA } from "../../data/hajjUmrahData";

interface CommonMistakesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommonMistakesModal: React.FC<CommonMistakesModalProps> = ({ isOpen, onClose }) => {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  if (!isOpen) return null;

  const categories = [
    { id: "all", label: "الكل" },
    { id: "ihram", label: "الإحرام والميقات" },
    { id: "tawaf", label: "الطواف" },
    { id: "sai", label: "السعي" },
    { id: "arafah", label: "عرفة ومزدلفة" },
    { id: "ramy", label: "الرمي والتحلل" },
  ];

  const filteredMistakes = activeCategory === "all"
    ? COMMON_MISTAKES_DATA
    : COMMON_MISTAKES_DATA.filter((m) => m.category === activeCategory);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fadeIn select-none font-sans"
    >
      <div className="relative w-full max-w-xl max-h-[88vh] overflow-hidden cut-crystal-panel rounded-[32px] p-6 shadow-2xl flex flex-col text-right border border-[rgba(43,26,16,0.14)] bg-[#ece7de]/95">
        {/* ── TOP HEADER ── */}
        <div className="flex items-center justify-between pb-4 border-b border-[#e6dccf]/60">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-rose-500/10 text-rose-700 flex items-center justify-center">
              <ShieldAlert size={18} />
            </div>
            <div>
              <h3 className="font-display font-bold text-[15px] text-[#2b1a10] leading-none">
                أخطاء وتنبيهات شائعة في النسك
              </h3>
              <p className="text-[10.5px] text-[#7f6a55] font-medium mt-1">
                تصحيح المفاهيم بأدلة الكتاب والسنة المعتمدة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 cut-crystal-capsule rounded-full flex items-center justify-center text-[#2b1a10] active:scale-95 transition-transform cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* ── CATEGORY FILTER CHIPS ── */}
        <div className="py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#2b1a10] text-[#fdfcfb] shadow-xs"
                    : "cut-crystal-capsule text-[#7f6a55] hover:text-[#2b1a10]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* ── LIST ── */}
        <div className="overflow-y-auto space-y-3.5 flex-1 pr-1 pl-1 py-1 hide-scrollbar">
          {filteredMistakes.map((item) => (
            <div
              key={item.id}
              className="cut-crystal-panel rounded-[22px] p-4 space-y-3 shadow-xs"
            >
              {/* Mistake Header */}
              <div className="flex items-start gap-2.5">
                <div className="h-6 w-6 rounded-lg bg-rose-500/10 text-rose-700 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle size={14} />
                </div>
                <div>
                  <h4 className="font-display font-bold text-[14.5px] text-rose-900">
                    {item.mistakeTitle}
                  </h4>
                  <p className="text-[12px] text-[#5e4736] mt-0.5 leading-relaxed font-medium">
                    {item.mistakeDescription}
                  </p>
                </div>
              </div>

              {/* Correction */}
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 flex items-start gap-2 text-[12px] text-emerald-950">
                <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="font-bold text-emerald-900 ml-1">الصواب الشرعي:</span>
                  <span>{item.correction}</span>
                </div>
              </div>

              {/* Evidence */}
              <div className="rounded-xl bg-[#f7f2ea] border border-[#e6dccf]/60 p-2.5 text-[11px] text-[#5e4736] flex items-start gap-2">
                <BookOpen size={13} className="text-[#b88a4f] shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="font-bold text-[#2b1a10] ml-1">الدليل:</span>
                  <span className="font-serif">{item.evidence}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── FOOTER ── */}
        <div className="pt-3 mt-2 border-t border-[#e6dccf]/60 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl cut-crystal-capsule text-[12px] font-bold text-[#2b1a10] cursor-pointer"
          >
            إغلاق التنبيهات
          </button>
        </div>
      </div>
    </div>
  );
};
