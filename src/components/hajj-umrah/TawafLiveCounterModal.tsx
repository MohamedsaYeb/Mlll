import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Lock,
  Unlock,
  RotateCcw,
  Sparkles,
  Volume2,
  CheckCircle2,
  AlertCircle,
  Footprints,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

interface TawafLiveCounterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFinish?: () => void;
}

export const TawafLiveCounterModal: React.FC<TawafLiveCounterModalProps> = ({
  isOpen,
  onClose,
  onFinish,
}) => {
  const [currentLap, setCurrentLap] = useState<number>(1);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [takbeerPulsing, setTakbeerPulsing] = useState<boolean>(false);

  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (isOpen && !isCompleted) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, isCompleted]);

  const triggerHaptic = (intensity: "light" | "heavy" = "light") => {
    if (typeof window !== "undefined" && "vibrate" in navigator) {
      try {
        if (intensity === "heavy") {
          navigator.vibrate([100, 50, 150]);
        } else {
          navigator.vibrate(50);
        }
      } catch (e) {}
    }
  };

  const handleNextLap = () => {
    if (isLocked) return;
    if (currentLap < 7) {
      triggerHaptic("light");
      setCurrentLap((prev) => prev + 1);
    } else {
      triggerHaptic("heavy");
      setIsCompleted(true);
    }
  };

  const handlePrevLap = () => {
    if (isLocked) return;
    if (currentLap > 1) {
      triggerHaptic("light");
      setCurrentLap((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    if (isLocked) return;
    setCurrentLap(1);
    setIsCompleted(false);
    setElapsedSeconds(0);
  };

  const handleSayTakbeer = () => {
    triggerHaptic("light");
    setTakbeerPulsing(true);
    setTimeout(() => setTakbeerPulsing(false), 1200);
  };

  if (!isOpen) return null;

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progressPercent = ((currentLap - 1) / 7) * 100;

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fadeIn select-none font-sans"
    >
      <div className="relative w-full max-w-[420px] max-h-[92vh] overflow-y-auto cut-crystal-panel rounded-[32px] p-6 shadow-2xl flex flex-col text-right border border-[rgba(43,26,16,0.14)] bg-[#ece7de]/95">
        {/* ── TOP FLOATING MODAL CONTROLS ── */}
        <div className="flex items-center justify-between pb-4 border-b border-[#e6dccf]/60">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-bold text-[#2b1a10]">
              عداد الطواف الميداني
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsLocked(!isLocked)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                isLocked
                  ? "bg-rose-500 text-white"
                  : "cut-crystal-capsule text-[#7f6a55]"
              }`}
            >
              {isLocked ? <Lock size={13} /> : <Unlock size={13} />}
              <span>{isLocked ? "مُقفل" : "قفل اللمس"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 cut-crystal-capsule rounded-full flex items-center justify-center text-[#2b1a10] active:scale-95 transition-transform cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── BODY CONTENT ── */}
        {!isCompleted ? (
          <div className="py-4 space-y-5">
            {/* Lap Counter Display */}
            <div className="flex flex-col items-center justify-center pt-2">
              <div className="relative flex items-center justify-center w-36 h-36 rounded-full bg-gradient-to-br from-[#fcfaf7] to-[#f4ecd8] border border-[#e6dccf] shadow-inner">
                {/* Outer Ring */}
                <div className="text-center">
                  <span className="text-[11px] font-bold text-[#b88a4f] block">
                    الشَّوْط
                  </span>
                  <span className="text-[52px] font-display font-black text-[#2b1a10] leading-none">
                    {currentLap}
                  </span>
                  <span className="text-[11px] font-bold text-[#7f6a55] block mt-0.5">
                    من ٧ أشواط
                  </span>
                </div>
              </div>

              {/* Progress dots */}
              <div className="flex items-center gap-2 mt-4">
                {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                  <div
                    key={num}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      num === currentLap
                        ? "w-7 bg-[#b88a4f]"
                        : num < currentLap
                        ? "w-2.5 bg-emerald-600"
                        : "w-2.5 bg-[#e6dccf]"
                    }`}
                  />
                ))}
              </div>

              <div className="text-[11px] text-[#7f6a55] font-bold mt-2">
                الوقت المنقضي: {formatTime(elapsedSeconds)}
              </div>
            </div>

            {/* Dua Guidance Card */}
            <div className="cut-crystal-satin rounded-2xl p-4 space-y-2 text-center shadow-xs">
              <span className="text-[11px] font-bold text-[#b88a4f] block">
                الدعاء المأثور بين الركن اليماني والحجر الأسود:
              </span>
              <p className="text-[14px] font-serif font-bold text-[#2b1a10] leading-relaxed">
                « رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ »
              </p>
              <p className="text-[10.5px] text-[#7f6a55] font-medium pt-1 border-t border-[#e6dccf]/40">
                وفي سائر الطواف يدعو بما شاء من خيري الدنيا والآخرة وذكر الله وقراءة القرآن
              </p>
            </div>

            {/* Quick Takbeer button at start of each lap */}
            <button
              type="button"
              onClick={handleSayTakbeer}
              className={`w-full py-2.5 px-4 rounded-xl border border-[#decbb2] text-[12px] font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                takbeerPulsing
                  ? "bg-emerald-600 text-white scale-[0.99]"
                  : "bg-white/80 text-[#8a602e] hover:bg-white"
              }`}
            >
              <Sparkles size={14} className={takbeerPulsing ? "text-white" : "text-[#b88a4f]"} />
              <span>عند محاذاة الحجر الأسود: « بِسْمِ اللَّهِ، وَاللَّهُ أَكْبَرُ »</span>
            </button>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <motion.button
                whileTap={{ scale: 0.97 }}
                disabled={isLocked}
                onClick={handleNextLap}
                className="w-full h-13 rounded-2xl bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white text-[15px] font-bold flex items-center justify-center gap-2 shadow-md shadow-amber-900/15 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>
                  {currentLap < 7 ? "اكتمال الشوط والانتقال للتالي" : "إتمام الطواف المبارك"}
                </span>
                <ChevronLeft size={18} />
              </motion.button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isLocked || currentLap === 1}
                  onClick={handlePrevLap}
                  className="flex-1 py-2 rounded-xl cut-crystal-capsule text-[11.5px] font-bold text-[#7f6a55] disabled:opacity-40 cursor-pointer"
                >
                  الرجوع شوطاً
                </button>
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={handleReset}
                  className="py-2 px-3 rounded-xl cut-crystal-capsule text-[11.5px] font-bold text-[#7f6a55] hover:text-rose-600 disabled:opacity-40 cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw size={13} />
                  <span>إعادة</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Completed View */
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 size={32} />
            </div>

            <div className="space-y-1">
              <h3 className="font-display font-bold text-lg text-[#2b1a10]">
                تقبل الله طوافكم وسعيكم
              </h3>
              <p className="text-[12px] text-[#7f6a55] font-medium">
                أتممتم ٧ أشواط مباركة في زمن {formatTime(elapsedSeconds)}
              </p>
            </div>

            <div className="cut-crystal-satin rounded-2xl p-4 text-right space-y-2 shadow-xs">
              <span className="text-[12px] font-bold text-[#b88a4f] block">
                الخطوة التالية المباشرة:
              </span>
              <ul className="space-y-1.5 text-[12px] text-[#453123]">
                <li className="flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#b88a4f] mt-1.5 shrink-0" />
                  <span>صلاة ركعتي الطواف خلف مقام إبراهيم (أو في أي موضع بالمسجد الحرام).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#b88a4f] mt-1.5 shrink-0" />
                  <span>الشرب من ماء زمزم والتضلع منه والدعاء.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#b88a4f] mt-1.5 shrink-0" />
                  <span>التوجه إلى الصفا لبدء السعي.</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2 pt-2">
              {onFinish && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={onFinish}
                  className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#deab65] to-[#b88a4f] text-white text-[14px] font-bold flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <span>الانتقال المباشر لعداد السعي</span>
                  <ChevronLeft size={18} />
                </motion.button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl cut-crystal-capsule text-[12px] font-bold text-[#2b1a10] cursor-pointer"
              >
                إغلاق العداد
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
