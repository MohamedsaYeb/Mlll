import React, { useState, useEffect } from "react";
import { X, Check, Luggage, RotateCcw } from "lucide-react";
import { HAJJ_CHECKLIST_DATA } from "../../data/hajjUmrahData";
import { HajjChecklistItem } from "../../types/hajj-umrah.types";

interface HajjPackingChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CHECKLIST_STORAGE_KEY = "sakeenah_hajj_packing_checked";

export const HajjPackingChecklistModal: React.FC<HajjPackingChecklistModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {}
      }
    }
    return [];
  });

  const [activeCategory, setActiveCategory] = useState<string>("all");

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    }
  }, [checkedIds]);

  if (!isOpen) return null;

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleReset = () => {
    if (window.confirm("هل ترغب في إعادة ضبط قائمة المستلزمات؟")) {
      setCheckedIds([]);
    }
  };

  const totalItems = HAJJ_CHECKLIST_DATA.length;
  const completedCount = checkedIds.length;
  const progressPercent = Math.round((completedCount / totalItems) * 100);

  const categories = [
    { id: "all", label: "الكل" },
    { id: "documents", label: "الوثائق والمال" },
    { id: "ihram_clothes", label: "ملابس الإحرام" },
    { id: "medical", label: "الأدوية والإسعافات" },
    { id: "electronics", label: "الأجهزة والشواحن" },
    { id: "spiritual", label: "المستلزمات الشرعية" },
  ];

  const filteredList: HajjChecklistItem[] =
    activeCategory === "all"
      ? (HAJJ_CHECKLIST_DATA as HajjChecklistItem[])
      : (HAJJ_CHECKLIST_DATA.filter((i) => i.category === activeCategory) as HajjChecklistItem[]);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fadeIn select-none font-sans"
    >
      <div className="relative w-full max-w-xl max-h-[88vh] overflow-hidden cut-crystal-panel rounded-[32px] p-6 shadow-2xl flex flex-col text-right border border-[rgba(43,26,16,0.14)] bg-[#ece7de]/95">
        {/* ── TOP HEADER ── */}
        <div className="flex items-center justify-between pb-4 border-b border-[#e6dccf]/60">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#b88a4f]/10 text-[#b88a4f] flex items-center justify-center">
              <Luggage size={18} />
            </div>
            <div>
              <h3 className="font-display font-bold text-[15px] text-[#2b1a10] leading-none">
                حقيبة الحاج والمعتمر
              </h3>
              <p className="text-[10.5px] text-[#7f6a55] font-medium mt-1">
                قائمة تفاعلية بالمستلزمات الضرورية والوثائق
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

        {/* ── PROGRESS BAR ── */}
        <div className="py-3">
          <div className="cut-crystal-satin rounded-2xl p-3 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-[#2b1a10]">
                تم تجهيز {completedCount} من أصل {totalItems} عنصر
              </span>
              <span className="text-[#b88a4f]">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#e6dccf] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#deab65] to-[#b88a4f] rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* ── CATEGORY FILTER CHIPS ── */}
        <div className="pb-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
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

        {/* ── CHECKLIST ITEMS ── */}
        <div className="overflow-y-auto space-y-2 flex-1 pr-1 pl-1 py-1 hide-scrollbar">
          {filteredList.map((item) => {
            const isChecked = checkedIds.includes(item.id);

            return (
              <div
                key={item.id}
                onClick={() => toggleItem(item.id)}
                className={`cut-crystal-panel rounded-2xl p-3.5 flex items-start gap-3 cursor-pointer transition-all shadow-2xs ${
                  isChecked
                    ? "opacity-60 bg-[#f4eee4]/80"
                    : "hover:scale-[1.005]"
                }`}
              >
                <div
                  className={`h-5 w-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    isChecked
                      ? "bg-emerald-600 text-white"
                      : "border border-[#decbb2] bg-white"
                  }`}
                >
                  {isChecked && <Check size={13} strokeWidth={3} />}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[13px] font-bold ${
                        isChecked ? "line-through text-[#7f6a55]" : "text-[#2b1a10]"
                      }`}
                    >
                      {item.title}
                    </span>
                    {item.isCrucial && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-700">
                        ضروري
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <p className="text-[11px] text-[#7f6a55] mt-0.5 font-medium">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* ── FOOTER ── */}
        <div className="pt-3 mt-2 border-t border-[#e6dccf]/60 flex items-center justify-between">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl cut-crystal-capsule text-[11px] font-bold text-[#7f6a55] hover:text-rose-600 cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw size={12} />
            <span>إعادة ضبط القائمة</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl cut-crystal-capsule text-[12px] font-bold text-[#2b1a10] cursor-pointer"
          >
            تم والحفظ
          </button>
        </div>
      </div>
    </div>
  );
};
