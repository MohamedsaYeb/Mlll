import React, { useState } from "react";
import { X, Share2, Copy, Check } from "lucide-react";
import { DailyKnowledgeCard } from "../../types/islamic-quiz.types";

interface ShareableCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: DailyKnowledgeCard | null;
}

export const ShareableCardModal: React.FC<ShareableCardModalProps> = ({
  isOpen,
  onClose,
  card,
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen || !card) return null;

  const shareText = `« ${card.title} »\n${card.subtitle}\n\n${card.content}\n\n${
    card.hadithOrAyah ? `« ${card.hadithOrAyah.arabicText} » [${card.hadithOrAyah.reference}]\n\n` : ""
  }الفوائد والعبر:\n${card.beneficialPoints.map((p) => `• ${p}`).join("\n")}\n\n- من تطبيق سكينة (Sakeenah)`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareApi = () => {
    if (navigator.share) {
      navigator.share({
        title: card.title,
        text: shareText,
      }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fadeIn select-none font-sans"
    >
      <div className="relative w-full max-w-lg overflow-hidden cut-crystal-panel rounded-[32px] p-6 shadow-2xl flex flex-col text-right border border-[rgba(43,26,16,0.14)] bg-[#ece7de]/95">
        {/* ── TOP HEADER ── */}
        <div className="flex items-center justify-between pb-4 border-b border-[#e6dccf]/60">
          <h3 className="font-display font-bold text-[15px] text-[#2b1a10]">
            بطاقة الفائدة والخواطر
          </h3>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="w-8 h-8 cut-crystal-capsule rounded-full flex items-center justify-center text-[#7f6a55] hover:text-[#2b1a10] active:scale-95 transition-transform"
              title="نسخ النص"
            >
              {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
            </button>
            <button
              type="button"
              onClick={handleShareApi}
              className="w-8 h-8 cut-crystal-capsule rounded-full flex items-center justify-center text-[#7f6a55] hover:text-[#2b1a10] active:scale-95 transition-transform"
              title="مشاركة البطاقة"
            >
              <Share2 size={15} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 cut-crystal-capsule rounded-full flex items-center justify-center text-[#2b1a10] active:scale-95 transition-transform"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── CARD CONTENT ── */}
        <div className="py-4 space-y-3 overflow-y-auto max-h-[70vh] hide-scrollbar">
          <div className="cut-crystal-satin rounded-[24px] p-5 space-y-3.5 shadow-xs border border-[#e6dccf]">
            <div className="flex items-center justify-between border-b border-[#e6dccf]/60 pb-2">
              <span className="text-[10.5px] font-bold text-[#8a602e] bg-[#f4ebd9] px-2 py-0.5 rounded-md">
                {card.subtitle}
              </span>
              <span className="text-[10px] font-bold text-[#7f6a55]">سكينة للعلوم الشرعية</span>
            </div>

            <h4 className="font-display font-bold text-[17px] text-[#2b1a10] leading-snug">
              {card.title}
            </h4>

            <p className="text-[12.5px] text-[#453123] leading-relaxed font-medium">
              {card.content}
            </p>

            {card.hadithOrAyah && (
              <div className="rounded-xl bg-white/80 border border-[#e6dccf] p-3 space-y-1 text-center shadow-2xs">
                <p className="font-serif font-bold text-[14px] text-[#2b1a10] leading-relaxed" dir="rtl">
                  « {card.hadithOrAyah.arabicText} »
                </p>
                <span className="text-[10px] font-bold text-[#8a602e]">
                  [{card.hadithOrAyah.reference}]
                </span>
              </div>
            )}

            <div className="space-y-1.5 pt-1">
              <span className="text-[11.5px] font-bold text-[#2b1a10]">الفوائد المستنبطة:</span>
              <ul className="space-y-1">
                {card.beneficialPoints.map((pt, idx) => (
                  <li key={idx} className="text-[11.5px] text-[#543b2b] flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#b88a4f] shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* ── FOOTER ACTIONS ── */}
        <div className="pt-3 border-t border-[#e6dccf]/60 flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 py-2.5 rounded-xl cut-crystal-capsule text-[#7f6a55] font-bold text-[12px] flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
          >
            {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
            <span>{copied ? "تم النسخ" : "نسخ النص"}</span>
          </button>

          <button
            type="button"
            onClick={handleShareApi}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white font-bold text-[12px] shadow-sm flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
          >
            <Share2 size={14} />
            <span>مشاركة سريعة</span>
          </button>
        </div>
      </div>
    </div>
  );
};
