import React, { useState } from "react";
import { X, Coins, Scale, Calculator, ArrowLeft, Sparkles, Check } from "lucide-react";
import { calculateZakat, calculateInheritance } from "../server/services/islamic-calculators";
import { ZakatVisualCard, InheritanceVisualCard } from "./IslamicCalculatorsVisualCards";

interface IslamicCalculatorsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendQueryToChat: (queryText: string) => void;
}

export const IslamicCalculatorsModal: React.FC<IslamicCalculatorsModalProps> = ({
  isOpen,
  onClose,
  onSendQueryToChat,
}) => {
  const [activeTab, setActiveTab] = useState<"zakat" | "inheritance">("zakat");

  // Zakat Form State
  const [cash, setCash] = useState<string>("100000");
  const [goldGrams, setGoldGrams] = useState<string>("0");
  const [tradeGoods, setTradeGoods] = useState<string>("0");
  const [debtsOwed, setDebtsOwed] = useState<string>("0");
  const [goldPrice, setGoldPrice] = useState<string>("3850");

  // Inheritance Form State
  const [deceasedGender, setDeceasedGender] = useState<"male" | "female">("male");
  const [totalEstate, setTotalEstate] = useState<string>("600000");
  const [funeralExpenses, setFuneralExpenses] = useState<string>("10000");
  const [debts, setDebts] = useState<string>("0");
  const [wifeCount, setWifeCount] = useState<number>(1);
  const [hasHusband, setHasHusband] = useState<boolean>(false);
  const [sonsCount, setSonsCount] = useState<number>(1);
  const [daughtersCount, setDaughtersCount] = useState<number>(1);
  const [father, setFather] = useState<boolean>(true);
  const [mother, setMother] = useState<boolean>(true);

  // Calculation Results
  const [zakatResult, setZakatResult] = useState<any>(null);
  const [inheritanceResult, setInheritanceResult] = useState<any>(null);

  if (!isOpen) return null;

  const handleComputeZakat = () => {
    const res = calculateZakat({
      cash: parseFloat(cash) || 0,
      goldGrams21k: parseFloat(goldGrams) || 0,
      tradeGoodsValue: parseFloat(tradeGoods) || 0,
      debtsUserOwes: parseFloat(debtsOwed) || 0,
      goldPricePerGram24k: parseFloat(goldPrice) || 3850,
      currencySymbol: "ج.م",
    });
    setZakatResult(res);
  };

  const handleComputeInheritance = () => {
    const res = calculateInheritance({
      deceasedGender,
      totalEstate: parseFloat(totalEstate) || 0,
      funeralExpenses: parseFloat(funeralExpenses) || 0,
      debts: parseFloat(debts) || 0,
      wifeCount: deceasedGender === "male" ? wifeCount : 0,
      husband: deceasedGender === "female" ? hasHusband : false,
      sonsCount,
      daughtersCount,
      father,
      mother,
      currencySymbol: "ج.م",
    });
    setInheritanceResult(res);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-xl max-h-[90vh] overflow-hidden rounded-[28px] border border-[#e6dccf] bg-[#fdfbf7] shadow-2xl flex flex-col text-right">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#2b1a10] via-[#4d3322] to-[#2b1a10] px-6 py-4 text-white flex items-center justify-between shadow-md">
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all text-amber-100"
          >
            <X size={18} />
          </button>
          <div className="flex items-center gap-2">
            <h3 className="font-display font-black text-[17px] text-amber-50">الحاسبة الفقهية الذكية الموثقة</h3>
            <Calculator size={20} className="text-amber-200" />
          </div>
        </div>

        {/* Tab Selection */}
        <div className="p-3 bg-[#f5ebd9]/80 border-b border-[#e6dccf] flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("zakat")}
            className={`flex-1 py-2.5 px-4 rounded-2xl font-display font-bold text-[13.5px] transition-all flex items-center justify-center gap-2 ${
              activeTab === "zakat"
                ? "bg-[#8a602e] text-white shadow-sm"
                : "bg-white/60 text-[#7f6a55] hover:bg-white border border-[#e6dccf]"
            }`}
          >
            <Coins size={16} />
            <span>حاسبة زكاة المال والذهب</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("inheritance")}
            className={`flex-1 py-2.5 px-4 rounded-2xl font-display font-bold text-[13.5px] transition-all flex items-center justify-center gap-2 ${
              activeTab === "inheritance"
                ? "bg-[#8a602e] text-white shadow-sm"
                : "bg-white/60 text-[#7f6a55] hover:bg-white border border-[#e6dccf]"
            }`}
          >
            <Scale size={16} />
            <span>حاسبة تقسيم المواريث</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {activeTab === "zakat" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-right">
                <div>
                  <label className="text-[12px] font-bold text-[#2b1a10] block mb-1">النقد والمدخرات (ج.م):</label>
                  <input
                    type="number"
                    value={cash}
                    onChange={(e) => setCash(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#e6dccf] bg-white text-[14px] font-bold text-[#2b1a10] focus:border-[#8a602e] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-bold text-[#2b1a10] block mb-1">جرامات الذهب (21ك):</label>
                  <input
                    type="number"
                    value={goldGrams}
                    onChange={(e) => setGoldGrams(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#e6dccf] bg-white text-[14px] font-bold text-[#2b1a10] focus:border-[#8a602e] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-right">
                <div>
                  <label className="text-[12px] font-bold text-[#2b1a10] block mb-1">عروض التجارة والبضائع:</label>
                  <input
                    type="number"
                    value={tradeGoods}
                    onChange={(e) => setTradeGoods(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#e6dccf] bg-white text-[14px] font-bold text-[#2b1a10] focus:border-[#8a602e] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-bold text-[#2b1a10] block mb-1">خصم الديون الواجبة عليك:</label>
                  <input
                    type="number"
                    value={debtsOwed}
                    onChange={(e) => setDebtsOwed(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#e6dccf] bg-white text-[14px] font-bold text-[#2b1a10] focus:border-[#8a602e] outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleComputeZakat}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#8a602e] to-[#b88a4f] text-white font-display font-black text-[15px] shadow-md hover:brightness-105 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                <Sparkles size={16} />
                <span>حساب الزكاة شرعاً الآن</span>
              </button>

              {zakatResult && <ZakatVisualCard data={zakatResult} />}
            </div>
          )}

          {activeTab === "inheritance" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-right">
                <div>
                  <label className="text-[12px] font-bold text-[#2b1a10] block mb-1">جنس المتوفى:</label>
                  <select
                    value={deceasedGender}
                    onChange={(e) => setDeceasedGender(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-[#e6dccf] bg-white text-[14px] font-bold text-[#2b1a10] focus:border-[#8a602e] outline-none"
                  >
                    <option value="male">رجل (متوفى)</option>
                    <option value="female">امرأة (متوفاة)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[12px] font-bold text-[#2b1a10] block mb-1">إجمالي التركة (ج.م):</label>
                  <input
                    type="number"
                    value={totalEstate}
                    onChange={(e) => setTotalEstate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#e6dccf] bg-white text-[14px] font-bold text-[#2b1a10] focus:border-[#8a602e] outline-none"
                  />
                </div>
              </div>

              {/* Heirs Quick Toggles */}
              <div className="p-3.5 rounded-2xl bg-[#f4ebd9]/60 border border-[#e6dccf] space-y-3">
                <span className="text-[12px] font-bold text-[#8a602e] block">تحديد الورثة الأحياء وقت الوفاة:</span>

                <div className="grid grid-cols-2 gap-3 text-[13px] font-bold">
                  {deceasedGender === "male" && (
                    <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#e6dccf]">
                      <span>عدد الزوجات:</span>
                      <select
                        value={wifeCount}
                        onChange={(e) => setWifeCount(Number(e.target.value))}
                        className="p-1 rounded-lg border border-[#e6dccf] text-[13px]"
                      >
                        <option value={0}>لا توجد</option>
                        <option value={1}>زوجة واحدة</option>
                        <option value={2}>زوجتان</option>
                        <option value={3}>3 زوجات</option>
                        <option value={4}>4 زوجات</option>
                      </select>
                    </div>
                  )}

                  {deceasedGender === "female" && (
                    <label className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#e6dccf] cursor-pointer">
                      <span>الزوج حي:</span>
                      <input
                        type="checkbox"
                        checked={hasHusband}
                        onChange={(e) => setHasHusband(e.target.checked)}
                        className="accent-[#8a602e] h-4 w-4"
                      />
                    </label>
                  )}

                  <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#e6dccf]">
                    <span>عدد الأبناء (ذكور):</span>
                    <input
                      type="number"
                      min={0}
                      value={sonsCount}
                      onChange={(e) => setSonsCount(Number(e.target.value))}
                      className="w-16 p-1 rounded-lg border border-[#e6dccf] text-center"
                    />
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#e6dccf]">
                    <span>عدد البنات (إناث):</span>
                    <input
                      type="number"
                      min={0}
                      value={daughtersCount}
                      onChange={(e) => setDaughtersCount(Number(e.target.value))}
                      className="w-16 p-1 rounded-lg border border-[#e6dccf] text-center"
                    />
                  </div>

                  <label className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#e6dccf] cursor-pointer">
                    <span>الأب حي:</span>
                    <input
                      type="checkbox"
                      checked={father}
                      onChange={(e) => setFather(e.target.checked)}
                      className="accent-[#8a602e] h-4 w-4"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#e6dccf] cursor-pointer">
                    <span>الأم حية:</span>
                    <input
                      type="checkbox"
                      checked={mother}
                      onChange={(e) => setMother(e.target.checked)}
                      className="accent-[#8a602e] h-4 w-4"
                    />
                  </label>
                </div>
              </div>

              <button
                type="button"
                onClick={handleComputeInheritance}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#2b1a10] to-[#4d3322] text-white font-display font-black text-[15px] shadow-md hover:brightness-105 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                <Sparkles size={16} />
                <span>تقسيم الميراث شرعاً الآن</span>
              </button>

              {inheritanceResult && <InheritanceVisualCard data={inheritanceResult} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
