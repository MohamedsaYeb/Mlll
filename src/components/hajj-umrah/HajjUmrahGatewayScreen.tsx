import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Compass,
  Luggage,
  ShieldAlert,
  ChevronRight,
  BookOpen,
} from "lucide-react";
import { UmrahGuideTab } from "./UmrahGuideTab";
import { HajjGuideTab } from "./HajjGuideTab";
import { TawafLiveCounterModal } from "./TawafLiveCounterModal";
import { SaiLiveCounterModal } from "./SaiLiveCounterModal";
import { CommonMistakesModal } from "./CommonMistakesModal";
import { HajjPackingChecklistModal } from "./HajjPackingChecklistModal";

interface HajjUmrahGatewayScreenProps {
  onClose: () => void;
}

export const HajjUmrahGatewayScreen: React.FC<HajjUmrahGatewayScreenProps> = ({
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<"umrah" | "hajj">("umrah");
  const [showTawafCounter, setShowTawafCounter] = useState<boolean>(false);
  const [showSaiCounter, setShowSaiCounter] = useState<boolean>(false);
  const [showMistakesModal, setShowMistakesModal] = useState<boolean>(false);
  const [showChecklistModal, setShowChecklistModal] = useState<boolean>(false);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 bg-[#ece7de] overflow-hidden font-sans flex flex-col h-full select-none"
    >
      {/* Ambient background soft glowing shapes */}
      <div className="absolute top-[-15%] right-[-10%] w-[320px] h-[320px] bg-[#b88a4f]/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[280px] h-[280px] bg-[#deab65]/10 rounded-full blur-[110px] pointer-events-none" />

      {/* ── FLOATING TOP HEADER (Sakeenah Pure Cut-Crystal Standard) ── */}
      <div className="fixed top-6 left-5 right-5 flex items-center justify-between z-45 pointer-events-none">
        {/* Right Side (in RTL): Title Capsule */}
        <div className="px-5 h-10 cut-crystal-capsule flex items-center justify-center pointer-events-auto shadow-md">
          <span className="text-[14px] font-bold text-[#2b1a10] whitespace-nowrap pt-0.5">
            مناسك الحج والعمرة
          </span>
        </div>

        {/* Left Side: Quick Tools & Back Button */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => setShowMistakesModal(true)}
            className="w-10 h-10 cut-crystal-capsule rounded-full flex items-center justify-center text-[#2b1a10] active:scale-95 transition-all shadow-md cursor-pointer hover:border-[#b88a4f]/40"
            title="تنبيهات وأخطاء شائعة"
          >
            <ShieldAlert size={18} className="text-[#b88a4f]" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => setShowChecklistModal(true)}
            className="w-10 h-10 cut-crystal-capsule rounded-full flex items-center justify-center text-[#2b1a10] active:scale-95 transition-all shadow-md cursor-pointer hover:border-[#b88a4f]/40"
            title="حقيبة المستلزمات"
          >
            <Luggage size={18} className="text-[#b88a4f]" strokeWidth={2} />
          </button>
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
        {/* ── SEGMENTED TAB SWITCHER (Universal Cut-Crystal Capsule) ── */}
        <div className="p-1 cut-crystal-capsule flex items-center justify-between mb-6 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab("umrah")}
            className={`flex-1 py-2.5 px-3 rounded-full text-[13px] font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "umrah"
                ? "bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white shadow-sm"
                : "text-[#7f6a55] hover:text-[#2b1a10]"
            }`}
          >
            <Compass size={16} />
            <span>دليل العمرة (٤ محطات)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("hajj")}
            className={`flex-1 py-2.5 px-3 rounded-full text-[13px] font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "hajj"
                ? "bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white shadow-sm"
                : "text-[#7f6a55] hover:text-[#2b1a10]"
            }`}
          >
            <BookOpen size={16} />
            <span>دليل الحج (٨ - ١٣ ذو الحجة)</span>
          </button>
        </div>

        {/* Tab Content with Motion */}
        <AnimatePresence mode="wait">
          {activeTab === "umrah" ? (
            <motion.div
              key="umrah"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <UmrahGuideTab
                onOpenLiveTawaf={() => setShowTawafCounter(true)}
                onOpenLiveSai={() => setShowSaiCounter(true)}
                onOpenMistakes={() => setShowMistakesModal(true)}
                onOpenChecklist={() => setShowChecklistModal(true)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="hajj"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <HajjGuideTab
                onOpenLiveTawaf={() => setShowTawafCounter(true)}
                onOpenLiveSai={() => setShowSaiCounter(true)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── MODALS ── */}
      <TawafLiveCounterModal
        isOpen={showTawafCounter}
        onClose={() => setShowTawafCounter(false)}
        onFinish={() => {
          setShowTawafCounter(false);
          setShowSaiCounter(true);
        }}
      />

      <SaiLiveCounterModal
        isOpen={showSaiCounter}
        onClose={() => setShowSaiCounter(false)}
      />

      <CommonMistakesModal
        isOpen={showMistakesModal}
        onClose={() => setShowMistakesModal(false)}
      />

      <HajjPackingChecklistModal
        isOpen={showChecklistModal}
        onClose={() => setShowChecklistModal(false)}
      />
    </div>
  );
};
