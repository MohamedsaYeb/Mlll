import React, { useState } from "react";
import {
  Coins,
  Scale,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Calculator,
  Percent,
  Layers,
  Sparkles,
} from "lucide-react";
import type { ZakatResult, InheritanceResult } from "../server/services/islamic-calculators";

export const ZakatVisualCard: React.FC<{ data: ZakatResult }> = ({ data }) => {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [customGoldPrice, setCustomGoldPrice] = useState<number>(data.goldNisabThresholdValue / 85);

  const currentNisab = customGoldPrice * 85;
  const isEligible = data.netWealth >= currentNisab;
  const zakatDue = isEligible ? Math.round(data.netWealth * 0.025) : 0;

  return (
    <div className="my-4 overflow-hidden rounded-[24px] border border-[#d4af37]/40 bg-gradient-to-b from-[#fdfbf7] to-[#f9f5ec] shadow-md transition-all hover:border-[#d4af37]">
      {/* Card Header */}
      <div className="bg-gradient-to-r from-[#8a602e] via-[#b88a4f] to-[#8a602e] px-5 py-3.5 text-white flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md">
            <Coins size={20} className="text-amber-200" />
          </div>
          <div>
            <h3 className="font-display font-black text-[15px] text-amber-50">بطاقة حساب الزكاة الشرعية</h3>
            <p className="text-[11px] text-amber-100/90 font-serif">وفق نصاب الذهب والفضة ومذهب جمهور الفقهاء</p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-bold ${
            isEligible
              ? "bg-emerald-500/20 border border-emerald-300/40 text-emerald-100"
              : "bg-amber-500/20 border border-amber-300/40 text-amber-100"
          }`}
        >
          {isEligible ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
          {isEligible ? "تجب الزكاة" : "لم يبلغ النصاب"}
        </span>
      </div>

      {/* Main Calculation Grid */}
      <div className="p-5 space-y-4">
        <div className="grid grid-cols-2 gap-3 text-right">
          {/* Net Wealth */}
          <div className="p-3.5 rounded-2xl bg-white/80 border border-[#e6dccf] shadow-2xs">
            <span className="text-[11.5px] font-bold text-[#8a602e] block mb-1">صافي المال الخاضع:</span>
            <span className="font-display font-black text-[19px] text-[#2b1a10]">
              {data.netWealth.toLocaleString("ar-EG")} <span className="text-[12px] text-[#8a602e] font-serif">{data.currencySymbol}</span>
            </span>
          </div>

          {/* Zakat Due */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 shadow-2xs">
            <span className="text-[11.5px] font-bold text-emerald-800 block mb-1">الزكاة الواجب إخراجها (2.5%):</span>
            <span className="font-display font-black text-[20px] text-emerald-700">
              {zakatDue.toLocaleString("ar-EG")} <span className="text-[12px] text-emerald-800 font-serif">{data.currencySymbol}</span>
            </span>
          </div>
        </div>

        {/* Nisab Reference Indicator */}
        <div className="p-3 rounded-2xl bg-[#f4ebd9]/60 border border-[#e6dccf] text-right flex items-center justify-between text-[12px]">
          <div>
            <span className="font-bold text-[#2b1a10]">نصاب الذهب (85 جرام 24ك): </span>
            <span className="font-black text-[#8a602e]">{Math.round(currentNisab).toLocaleString("ar-EG")} {data.currencySymbol}</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-[#8a602e]">
            <Calculator size={13} />
            <span>سعر الجرام: {Math.round(customGoldPrice)} {data.currencySymbol}</span>
          </div>
        </div>

        {/* Live Gold Price Adjuster */}
        <div className="px-1 text-right">
          <label className="text-[11px] font-bold text-[#7f6a55] block mb-1">
            تعديل سعر جرام الذهب 24ك لحساب النصاب اللحظي:
          </label>
          <input
            type="range"
            min={2000}
            max={6000}
            step={50}
            value={customGoldPrice}
            onChange={(e) => setCustomGoldPrice(Number(e.target.value))}
            className="w-full accent-[#b88a4f] cursor-pointer"
          />
        </div>

        {/* Breakdown Accordion Toggle */}
        <button
          type="button"
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="w-full py-2 px-3 rounded-xl bg-white/60 hover:bg-white border border-[#e6dccf] text-[#8a602e] font-bold text-[12px] flex items-center justify-between transition-all"
        >
          <span className="flex items-center gap-1.5">
            <Layers size={14} />
            تفاصيل توزيع الأصول والتنزيلات
          </span>
          {showBreakdown ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>

        {showBreakdown && (
          <div className="space-y-2 pt-1 text-[12.5px] font-serif border-t border-[#e6dccf] text-right text-[#2b1a10]">
            <div className="flex justify-between py-1 border-b border-[#e6dccf]/40">
              <span>النقد والأرصدة:</span>
              <span className="font-bold">{data.breakdown.cashContribution.toLocaleString("ar-EG")} {data.currencySymbol}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#e6dccf]/40">
              <span>قيمة الذهب والفضة:</span>
              <span className="font-bold">{(data.breakdown.goldContribution + data.breakdown.silverContribution).toLocaleString("ar-EG")} {data.currencySymbol}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#e6dccf]/40">
              <span>عروض التجارة والديون المرجوة:</span>
              <span className="font-bold">{(data.breakdown.tradeContribution + data.breakdown.debtsContribution).toLocaleString("ar-EG")} {data.currencySymbol}</span>
            </div>
            {data.breakdown.deductions > 0 && (
              <div className="flex justify-between py-1 text-red-700 font-bold">
                <span>تنزيل الديون الواجبة السداد:</span>
                <span>- {data.breakdown.deductions.toLocaleString("ar-EG")} {data.currencySymbol}</span>
              </div>
            )}
          </div>
        )}

        {/* Fiqh Proof & Explanation */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#e6dccf] text-right font-serif text-[13px] leading-relaxed text-[#2b1a10] space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-[#8a602e] text-[12px]">
            <BookOpen size={14} />
            <span>الدليل الشرعي والشرح الفقهي:</span>
          </div>
          <p>{data.fiqhExplanation}</p>
          <p className="text-[12px] text-[#7f6a55] italic">{data.quranicProof}</p>
        </div>
      </div>
    </div>
  );
};

export const InheritanceVisualCard: React.FC<{ data: InheritanceResult }> = ({ data }) => {
  return (
    <div className="my-4 overflow-hidden rounded-[24px] border border-[#2b1a10]/20 bg-gradient-to-b from-[#fdfbf7] to-[#f7f2ea] shadow-md transition-all hover:border-[#b88a4f]">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#2b1a10] via-[#4d3322] to-[#2b1a10] px-5 py-3.5 text-white flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md">
            <Scale size={20} className="text-amber-200" />
          </div>
          <div>
            <h3 className="font-display font-black text-[15px] text-amber-50">جدول تقسيم التركة والمواريث</h3>
            <p className="text-[11px] text-amber-100/90 font-serif">وفق أصحاب الفروض والعصبات وقواعد الحجب والعول</p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[11px] bg-amber-500/20 border border-amber-300/30 px-2.5 py-1 rounded-full text-amber-100 font-bold">
          <Sparkles size={12} />
          <span>قسمة شرعية دقيقة</span>
        </div>
      </div>

      {/* Estate Summary Row */}
      <div className="p-4 bg-[#f3ebd9]/70 border-b border-[#e6dccf] grid grid-cols-2 gap-3 text-right">
        <div>
          <span className="text-[11px] font-bold text-[#7f6a55] block">إجمالي التركة:</span>
          <span className="font-display font-black text-[17px] text-[#2b1a10]">
            {data.totalEstate.toLocaleString("ar-EG")} <span className="text-[11px] font-serif text-[#8a602e]">{data.currencySymbol}</span>
          </span>
        </div>
        <div>
          <span className="text-[11px] font-bold text-[#8a602e] block">الصافي الموزع شرعاً:</span>
          <span className="font-display font-black text-[18px] text-emerald-800">
            {data.distributableEstate.toLocaleString("ar-EG")} <span className="text-[11px] font-serif">{data.currencySymbol}</span>
          </span>
        </div>
      </div>

      {/* Heirs Shares Table & Progress */}
      <div className="p-4 space-y-3">
        <h4 className="font-display font-bold text-[13.5px] text-[#2b1a10] text-right">تفاصيل أنصبة الورثة:</h4>
        <div className="space-y-2.5">
          {data.heirShares.map((heir, idx) => (
            <div key={idx} className="p-3 rounded-2xl bg-white border border-[#e6dccf] shadow-2xs space-y-1.5 text-right">
              <div className="flex items-center justify-between text-[13px]">
                <div className="flex items-center gap-2">
                  <span className="font-black text-[#2b1a10]">{heir.heirName}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      heir.status === "فَرْض"
                        ? "bg-blue-50 text-blue-700 border border-blue-200"
                        : heir.status === "عَصَبَة"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : heir.status === "حَجْب"
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {heir.status}
                  </span>
                </div>
                <span className="font-display font-black text-[15px] text-[#8a602e]">
                  {heir.amount.toLocaleString("ar-EG")} {data.currencySymbol}
                </span>
              </div>

              {/* Progress Bar */}
              {heir.percentage > 0 && (
                <div className="w-full bg-[#f0e6d6] rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#b88a4f] to-[#8a602e] h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, heir.percentage)}%` }}
                  />
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] text-[#7f6a55] font-serif">
                <span>{heir.note}</span>
                <span className="font-bold text-[#8a602e]">{heir.fractionText} ({heir.percentage}%)</span>
              </div>
            </div>
          ))}
        </div>

        {/* Quranic Proof Footer */}
        <div className="mt-3 p-3.5 rounded-2xl bg-[#fbf8f3] border border-[#e6dccf] text-right font-serif text-[12.5px] leading-relaxed text-[#2b1a10] space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-[#8a602e]">
            <BookOpen size={13} />
            <span>الأصل الشرعي للمواريث:</span>
          </div>
          <p>{data.quranicProof}</p>
        </div>
      </div>
    </div>
  );
};
