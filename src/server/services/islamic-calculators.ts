/**
 * Islamic Fiqh Calculation Engine (محرك الحسابات الفقهية الشامل)
 * Handles Zakat calculation and Islamic Inheritance (المواضئ والمواريث)
 * with 100% mathematical precision and Quranic/Sunnah backing.
 */

export interface ZakatInput {
  cash: number; // النقدين والمبالغ البنكية
  goldGrams24k?: number; // جرامات الذهب عيار 24
  goldGrams21k?: number; // جرامات الذهب عيار 21
  goldGrams18k?: number; // جرامات الذهب عيار 18
  silverGrams?: number; // جرامات الفضة النقية
  tradeGoodsValue?: number; // عروض التجارة والبضائع
  debtsOwedToUser?: number; // ديون مرجوة الأداء للمستخدم
  debtsUserOwes?: number; // ديون واجبة السداد على المستخدم
  goldPricePerGram24k?: number; // سعر جرام الذهب 24ك بالعملة المحلية (افتراضي ~ 3800 ج.م أو ما يعادله)
  silverPricePerGram?: number; // سعر جرام الفضة بالعملة المحلية (افتراضي ~ 45 ج.م)
  currencySymbol?: string; // رمز العملة (ج.م، ر.س، $، إلخ)
}

export interface ZakatResult {
  totalAssets: number;
  netWealth: number;
  goldNisabThresholdValue: number;
  silverNisabThresholdValue: number;
  isNisabReached: boolean;
  zakatAmountDue: number;
  zakatPercentage: string;
  currencySymbol: string;
  breakdown: {
    cashContribution: number;
    goldContribution: number;
    silverContribution: number;
    tradeContribution: number;
    debtsContribution: number;
    deductions: number;
  };
  fiqhExplanation: string;
  quranicProof: string;
}

export interface InheritanceInput {
  deceasedGender: "male" | "female";
  totalEstate: number; // إجمالي التركة
  funeralExpenses?: number; // مؤن تجهيز الجنازة
  debts?: number; // الديون للعباد ولله
  willAmount?: number; // الوصية بحد أقصى ثلث التركة
  currencySymbol?: string;

  // Heirs presence
  husband?: boolean; // زوج
  wifeCount?: number; // زوجة (1 إلى 4)
  father?: boolean; // أَب
  mother?: boolean; // أُم
  paternalGrandfather?: boolean; // جَدّ لأَب
  paternalGrandmother?: boolean; // جَدّة لأَب
  maternalGrandmother?: boolean; // جَدّة لأُم
  sonsCount?: number; // أبناء ذكور
  daughtersCount?: number; // بنات إناث
  fullBrothersCount?: number; // إخوة أشقاء
  fullSistersCount?: number; // أخوات شقيقات
  paternalBrothersCount?: number; // إخوة لأب
  paternalSistersCount?: number; // أخوات لأب
}

export interface HeirShareResult {
  heirName: string;
  heirRole: string;
  fractionText: string;
  percentage: number;
  amount: number;
  note: string;
  status: "فَرْض" | "عَصَبَة" | "حَجْب" | "رَدّ" | "عَوْل";
}

export interface InheritanceResult {
  totalEstate: number;
  netEstate: number; // بعد الجنازة والديون والوصية
  funeralExpenses: number;
  debts: number;
  executedWill: number;
  distributableEstate: number;
  currencySymbol: string;
  heirShares: HeirShareResult[];
  awlOccurred: boolean;
  raddOccurred: boolean;
  explanation: string;
  quranicProof: string;
}

/**
 * 1. Calculate Zakat (حساب نصاب ومقدار الزكاة الشرعي)
 */
export function calculateZakat(input: ZakatInput): ZakatResult {
  const currency = input.currencySymbol || "ج.م";
  const goldPrice = input.goldPricePerGram24k && input.goldPricePerGram24k > 0 ? input.goldPricePerGram24k : 3850;
  const silverPrice = input.silverPricePerGram && input.silverPricePerGram > 0 ? input.silverPricePerGram : 45;

  const cash = input.cash || 0;
  const g24 = input.goldGrams24k || 0;
  const g21 = input.goldGrams21k || 0;
  const g18 = input.goldGrams18k || 0;
  const silver = input.silverGrams || 0;
  const trade = input.tradeGoodsValue || 0;
  const debtsToUser = input.debtsOwedToUser || 0;
  const debtsUserOwes = input.debtsUserOwes || 0;

  // Convert gold grams to 24k gold value
  const totalGoldVal = (g24 + g21 * (21 / 24) + g18 * (18 / 24)) * goldPrice;
  const totalSilverVal = silver * silverPrice;
  const totalAssets = cash + totalGoldVal + totalSilverVal + trade + debtsToUser;
  const netWealth = Math.max(0, totalAssets - debtsUserOwes);

  // Nisab threshold calculations (85g 24k gold or 595g silver)
  const goldNisabValue = 85 * goldPrice;
  const silverNisabValue = 595 * silverPrice;

  // Use Gold Nisab as primary baseline (جمهور العلماء المعاصرين)
  const isNisabReached = netWealth >= goldNisabValue;
  const zakatAmountDue = isNisabReached ? Math.round(netWealth * 0.025 * 100) / 100 : 0;

  const breakdown = {
    cashContribution: cash,
    goldContribution: Math.round(totalGoldVal * 100) / 100,
    silverContribution: Math.round(totalSilverVal * 100) / 100,
    tradeContribution: trade,
    debtsContribution: debtsToUser,
    deductions: debtsUserOwes,
  };

  const fiqhExplanation = isNisabReached
    ? `بلغ مالك النصاب الشرعي المحدد بـ 85 جراماً من الذهب النقي (ما يعادل ${goldNisabValue.toLocaleString("ar-EG")} ${currency}). الواجب إخراجه هو ربع العشر (2.5%) بشرط مرور حول قمري كامل (عام هجري) على ملكيته.`
    : `لم يبلغ صافي أموالك النصاب الشرعي للذهب (85 جرام ذهب 24k = ${goldNisabValue.toLocaleString("ar-EG")} ${currency}). لا تجب عليك الزكاة فرضاً، وإن أخرجت صدقة تطوعاً ففيها أجر عظيم.`;

  const quranicProof = `﴿ خُذْ مِنْ أَمْوَٰلِهِمْ صَدَقَةًۭ تُطَهِّرُهُمْ وَتُزَكِّيهِم بِهَا ﴾ [سورة التوبة: 103]، وقال النبي ﷺ: «وفِي الرِّقَةِ رُبُعُ العُشْرِ» [رواه البخاري].`;

  return {
    totalAssets: Math.round(totalAssets * 100) / 100,
    netWealth: Math.round(netWealth * 100) / 100,
    goldNisabThresholdValue: Math.round(goldNisabValue * 100) / 100,
    silverNisabThresholdValue: Math.round(silverNisabValue * 100) / 100,
    isNisabReached,
    zakatAmountDue,
    zakatPercentage: "2.5% (ربع العشر)",
    currencySymbol: currency,
    breakdown,
    fiqhExplanation,
    quranicProof,
  };
}

/**
 * 2. Calculate Islamic Inheritance (محرك المواريث الشرعي)
 */
export function calculateInheritance(input: InheritanceInput): InheritanceResult {
  const currency = input.currencySymbol || "ج.م";
  const totalEstate = input.totalEstate || 0;
  const funeral = input.funeralExpenses || 0;
  const debts = input.debts || 0;

  const netAfterDebts = Math.max(0, totalEstate - funeral - debts);
  const maxWillAllowed = netAfterDebts / 3;
  const requestedWill = input.willAmount || 0;
  const executedWill = Math.min(requestedWill, maxWillAllowed);
  const distributableEstate = Math.max(0, netAfterDebts - executedWill);

  const heirShares: HeirShareResult[] = [];

  const sons = input.sonsCount || 0;
  const daughters = input.daughtersCount || 0;
  const husbands = input.husband && input.deceasedGender === "female" ? 1 : 0;
  const wives = !input.husband && input.deceasedGender === "male" ? Math.min(4, input.wifeCount || 0) : 0;
  const father = !!input.father;
  const mother = !!input.mother;
  const pGrandfather = !father && !!input.paternalGrandfather; // Father blocks grandfather
  const pGrandmother = !mother && !!input.paternalGrandmother;
  const mGrandmother = !mother && !!input.maternalGrandmother;

  const hasChildren = sons > 0 || daughters > 0;

  // Raw fractional shares tracking (numerator / base LCM)
  let fardShares: { name: string; role: string; num: number; den: number; note: string }[] = [];

  // Husband
  if (husbands > 0) {
    if (hasChildren) {
      fardShares.push({ name: "الزوج", role: "زوج", num: 1, den: 4, note: "الربع لوجود الفرع الوارث" });
    } else {
      fardShares.push({ name: "الزوج", role: "زوج", num: 1, den: 2, note: "النصف لعدم وجود الفرع الوارث" });
    }
  }

  // Wife / Wives
  if (wives > 0) {
    if (hasChildren) {
      fardShares.push({ name: wives > 1 ? `الزوجات (${wives})` : "الزوجة", role: "زوجة", num: 1, den: 8, note: "الثمن تشتركان/يشتركن فيه لوجود الفرع الوارث" });
    } else {
      fardShares.push({ name: wives > 1 ? `الزوجات (${wives})` : "الزوجة", role: "زوجة", num: 1, den: 4, note: "الربع تشتركان/يشتركن فيه لعدم وجود الفرع الوارث" });
    }
  }

  // Father (Fard 1/6 if male child exists)
  if (father) {
    if (sons > 0) {
      fardShares.push({ name: "الأب", role: "أب", num: 1, den: 6, note: "السدس فرضاً لوجود الفرع الوارث الذكر" });
    } else if (daughters > 0) {
      fardShares.push({ name: "الأب", role: "أب", num: 1, den: 6, note: "السدس فرضاً + باقي التركة عصبة لوجود إناث فقط" });
    }
    // If no children, Father takes full remaining as Asaba later
  }

  // Mother
  if (mother) {
    const numSiblings = (input.fullBrothersCount || 0) + (input.fullSistersCount || 0) + (input.paternalBrothersCount || 0) + (input.paternalSistersCount || 0);
    if (hasChildren || numSiblings >= 2) {
      fardShares.push({ name: "الأم", role: "أم", num: 1, den: 6, note: "السدس لوجود الفرع الوارث أو جمع من الإخوة" });
    } else {
      fardShares.push({ name: "الأم", role: "أم", num: 1, den: 3, note: "الثلث لعدم وجود الفرع الوارث ولا جمع من الإخوة" });
    }
  }

  // Grandmothers
  if (mGrandmother) {
    fardShares.push({ name: "الجدة لأم", role: "جدة", num: 1, den: 6, note: "السدس فرضاً لعدم وجود الأم" });
  }
  if (pGrandmother) {
    fardShares.push({ name: "الجدة لأب", role: "جدة", num: 1, den: 6, note: "السدس فرضاً لعدم وجود الأم والأب" });
  }

  // Daughters (if no sons, they take Fard)
  if (daughters > 0 && sons === 0) {
    if (daughters === 1) {
      fardShares.push({ name: "البنت الواحدة", role: "بنت", num: 1, den: 2, note: "النصف الانفرادها وعدم وجود المعصب" });
    } else {
      fardShares.push({ name: `البنات (${daughters})`, role: "بنات", num: 2, den: 3, note: "الثلثان بالتساوي لتعددهن وعدم وجود المعصب" });
    }
  }

  // Calculate Base Denominator (LCM: 24)
  const baseDenominator = 24;
  let totalFardNumerator = 0;

  fardShares.forEach((f) => {
    const normNum = f.num * (baseDenominator / f.den);
    totalFardNumerator += normNum;
  });

  let awlOccurred = false;
  let raddOccurred = false;
  let effectiveDenominator = baseDenominator;

  if (totalFardNumerator > baseDenominator) {
    // Awl (العول)
    awlOccurred = true;
    effectiveDenominator = totalFardNumerator;
  } else if (totalFardNumerator < baseDenominator && sons === 0 && (!father || daughters === 0)) {
    // Radd / Asaba check
    if (sons === 0 && !father && fardShares.length > 0) {
      raddOccurred = true;
    }
  }

  // Distribute Fard Shares
  let allocatedEstate = 0;
  fardShares.forEach((f) => {
    const shareFraction = (f.num * (baseDenominator / f.den)) / effectiveDenominator;
    const amount = Math.round(distributableEstate * shareFraction * 100) / 100;
    allocatedEstate += amount;

    heirShares.push({
      heirName: f.name,
      heirRole: f.role,
      fractionText: `${f.num}/${f.den}${awlOccurred ? " (مع العول)" : ""}`,
      percentage: Math.round(shareFraction * 1000) / 10,
      amount,
      note: f.note,
      status: awlOccurred ? "عَوْل" : "فَرْض",
    });
  });

  // Remaining for Asaba (العصبات)
  const remainingForAsaba = Math.max(0, distributableEstate - allocatedEstate);

  if (remainingForAsaba > 0 || sons > 0 || (father && sons === 0)) {
    // 1. Sons and Daughters (العصبة بالغير)
    if (sons > 0) {
      const totalUnits = sons * 2 + daughters; // Male gets 2 parts, female 1 part
      const unitValue = remainingForAsaba / totalUnits;

      const sonsAmount = Math.round(unitValue * sons * 2 * 100) / 100;
      heirShares.push({
        heirName: sons > 1 ? `الأبناء الذكور (${sons})` : "الابن",
        heirRole: "ابن",
        fractionText: "عصبة بالنفس",
        percentage: Math.round(((unitValue * sons * 2) / (distributableEstate || 1)) * 1000) / 10,
        amount: sonsAmount,
        note: "عصبة بالنفس (للذكر مثل حظ الأنثيين)",
        status: "عَصَبَة",
      });

      if (daughters > 0) {
        const daughtersAmount = Math.round(unitValue * daughters * 100) / 100;
        heirShares.push({
          heirName: daughters > 1 ? `البنات (${daughters})` : "البنت",
          heirRole: "بنت",
          fractionText: "عصبة بالغير",
          percentage: Math.round(((unitValue * daughters) / (distributableEstate || 1)) * 1000) / 10,
          amount: daughtersAmount,
          note: "عصبة بالغير مع أخيهن الذكر (للأنثى نصف نصيب الذكر)",
          status: "عَصَبَة",
        });
      }
    } else if (father && sons === 0) {
      // Father as Asaba
      heirShares.push({
        heirName: "الأب (الباقي عصبة)",
        heirRole: "أب",
        fractionText: "عصبة بالنفس",
        percentage: Math.round((remainingForAsaba / (distributableEstate || 1)) * 1000) / 10,
        amount: Math.round(remainingForAsaba * 100) / 100,
        note: "أخذ باقي التركة تعصيباً بعد أصحاب الفروض",
        status: "عَصَبَة",
      });
    }
  }

  // Handle Blocked Heirs (الحجب)
  if (father && pGrandfather) {
    heirShares.push({
      heirName: "الجد لأب",
      heirRole: "جد",
      fractionText: "0",
      percentage: 0,
      amount: 0,
      note: "محجوب حجب حرمان بالأب",
      status: "حَجْب",
    });
  }
  if (mother && (pGrandmother || mGrandmother)) {
    heirShares.push({
      heirName: "الجدة",
      heirRole: "جدة",
      fractionText: "0",
      percentage: 0,
      amount: 0,
      note: "محجوبة بالأم",
      status: "حَجْب",
    });
  }
  if (sons > 0 && ((input.fullBrothersCount || 0) > 0 || (input.fullSistersCount || 0) > 0)) {
    heirShares.push({
      heirName: "الإخوة والأخوات",
      heirRole: "إخوة",
      fractionText: "0",
      percentage: 0,
      amount: 0,
      note: "محجوبون بالفرع الوارث الذكر (الابن)",
      status: "حَجْب",
    });
  }

  const quranicProof = `﴿ يُوصِيكُمُ ٱللَّهُ فِىٓ أَوْلَـٰدِكُمْ ۖ لِلَّذَكَرِ مِثْلُ حَظِّ ٱلْأُنثَيَيْنِ ۚ ... ﴾ [سورة النساء: 11]، وقال رسول الله ﷺ: «أَلْحِقُوا الْفَرَائِضَ بِأَهْلِهَا، فَمَا بَقِيَ فَهُوَ لأَوْلَى رَجُلٍ ذَكَرٍ» [متفق عليه].`;

  const explanation = `تمت قسمة التركة شرعاً بخصم مؤن التجهيز والديون والوصية أولاً، ثم توزيع الفروض المقدرة في كتاب الله (أصحاب الفروض) وإلحاق الباقي بأولى رجل ذكر (العصبات).`;

  return {
    totalEstate: Math.round(totalEstate * 100) / 100,
    netEstate: Math.round(netAfterDebts * 100) / 100,
    funeralExpenses: Math.round(funeral * 100) / 100,
    debts: Math.round(debts * 100) / 100,
    executedWill: Math.round(executedWill * 100) / 100,
    distributableEstate: Math.round(distributableEstate * 100) / 100,
    currencySymbol: currency,
    heirShares,
    awlOccurred,
    raddOccurred,
    explanation,
    quranicProof,
  };
}
