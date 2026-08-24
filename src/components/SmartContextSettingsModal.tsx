import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Check, BookOpen, Compass } from "lucide-react";
import {
  MADHHAB_DETAILS,
  FiqhMadhhab,
  UserIslamicContext,
} from "../server/services/smart-context-builder";

interface SmartContextSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: UserIslamicContext;
  onSaveContext: (updated: UserIslamicContext) => void;
}

export function SmartContextSettingsModal({
  isOpen,
  onClose,
  context,
  onSaveContext,
}: SmartContextSettingsModalProps) {
  const [selectedMadhhab, setSelectedMadhhab] = React.useState<FiqhMadhhab>(
    context.madhhab || "general"
  );
  const [isTravelMode, setIsTravelMode] = React.useState<boolean>(
    !!context.isTravelMode
  );

  React.useEffect(() => {
    if (isOpen) {
      setSelectedMadhhab(context.madhhab || "general");
      setIsTravelMode(!!context.isTravelMode);
    }
  }, [isOpen, context]);

  const handleSave = () => {
    onSaveContext({
      ...context,
      madhhab: selectedMadhhab,
      isTravelMode,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-lg overflow-hidden rounded-[28px] bg-[#fbf9f5] border border-[#2b1a10]/10 shadow-2xl z-10 max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#2b1a10]/8">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#deab65]/20 text-[#2b1a10]">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#2b1a10]">تخصيص الفتوى والمذهب الفقهي</h3>
                  <p className="text-xs text-[#7f6a55]">اختر المذهب الذي ترغب في تلقي الإجابات الفقهية وفقاً لأصوله</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#7f6a55] hover:bg-[#2b1a10]/5 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-4">
              {/* Madhahib Cards */}
              <div className="space-y-2.5">
                {(Object.keys(MADHHAB_DETAILS) as FiqhMadhhab[]).map((mKey) => {
                  const item = MADHHAB_DETAILS[mKey];
                  const isSelected = selectedMadhhab === mKey;
                  return (
                    <div
                      key={mKey}
                      onClick={() => setSelectedMadhhab(mKey)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#deab65]/15 border-[#deab65] shadow-sm"
                          : "bg-white/60 border-[#2b1a10]/8 hover:border-[#2b1a10]/20"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-[#2b1a10]">{item.name}</span>
                            <span className="text-[11px] text-[#b88a4f] font-medium">({item.imam})</span>
                          </div>
                          <p className="text-xs text-[#7f6a55] leading-relaxed">{item.desc}</p>
                        </div>
                        <div
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                            isSelected
                              ? "bg-[#2b1a10] border-[#2b1a10] text-[#fff9f1]"
                              : "border-[#2b1a10]/20"
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Travel Mode Switch */}
              <div className="pt-2">
                <div
                  onClick={() => setIsTravelMode(!isTravelMode)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                    isTravelMode
                      ? "bg-[#deab65]/15 border-[#deab65]"
                      : "bg-white/60 border-[#2b1a10]/8"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#deab65]/20 text-[#2b1a10]">
                      <Compass className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#2b1a10]">حالة السفر (رخص السفر)</p>
                      <p className="text-xs text-[#7f6a55]">تضمين أحكام ورخص السفر في الصلوات والصيام</p>
                    </div>
                  </div>
                  <div
                    className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
                      isTravelMode
                        ? "bg-[#2b1a10] border-[#2b1a10] text-[#fff9f1]"
                        : "border-[#2b1a10]/20"
                    }`}
                  >
                    {isTravelMode && <Check className="h-3 w-3" />}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-[#2b1a10]/8 flex items-center justify-end gap-2 bg-[#f4f0e9]/50">
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-[#7f6a55] hover:text-[#2b1a10] transition-colors"
              >
                إلغاء
              </button>
              <button
                onClick={handleSave}
                className="px-5 py-2 text-xs font-bold text-[#fff9f1] bg-[#2b1a10] hover:bg-[#3d2417] rounded-full transition-all shadow-md active:scale-95"
              >
                حفظ التفضيلات
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
