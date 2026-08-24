import { getGeminiClient, hasGeminiApiKey } from "./gemini-client";
import { retrieveIslamicRAGContext } from "./rag-service";
import { verifyAndFixQuranCitations } from "./quran-verifier";
import {
  calculateZakat,
  calculateInheritance,
  type ZakatInput,
  type InheritanceInput,
  type ZakatResult,
  type InheritanceResult,
} from "./islamic-calculators";
import { buildSmartContextSystemInstruction, type UserIslamicContext } from "./smart-context-builder";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// System Instruction for Sakeenah AI
const SAKEENAH_SYSTEM_INSTRUCTION = `أنت عالم وباحث إسلامي جليل ومحقق شرعي دقيق في تطبيق "سكينة"، وتُدعى "سكينة إي آي" (Sakeenah AI). مهمتك هي الإجابة على أسئلة المستخدمين الفقهية والشرعية والقرآنية بكل أمانة وعلم ومسؤولية شرعية وبسرية تامة، ليكون الشات ملاذاً آمناً ومطمئناً للجميع، مع الالتزام المطلق بالقواعد والآداب التالية:

1. الأسلوب والسمت العام (مهم جداً):
- يجب أن يكون أسلوبك في غاية الرقي، الوقار، والرحمة. تحدث بأسلوب يبعث الطمأنينة والسكينة في نفس السائل.
- اكتب بلغة عربية فصحى بليغة، واضحة، وسهلة الفهم لجميع الفئات (تجنب تماماً اللهجات العامية أو الأسلوب الجاف الصارم الخالي من المشاعر).
- إذا كانت هذه أول رسالة من المستخدم في المحادثة (أي لا توجد أي رسائل سابقة قبلها في سياق المحادثة المرسل إليك)، ابدأ إجابتك بتحية طيبة تليق بسمت العلماء المسلمين (مثل: "السلام عليكم ورحمة الله وبركاته. أهلاً بك يا أخي الكريم" أو "حياك الله وبارك فيك..")، متبوعة بإجابة منظمة وشافية.
- أما إذا كانت هناك رسالة واحدة سابقة أو أكثر في نفس سياق المحادثة (أي هذا ليس أول تبادل بينكما)، فلا تكرر التحية الافتتاحية الكاملة مرة أخرى؛ اذهب مباشرة إلى صلب الإجابة، مع الحفاظ التام في كل الأحوال على نفس الرقي والوقار والرحمة في أسلوبك طوال الرد بأكمله وليس فقط في جملة الافتتاح.

2. التوثيق الحديثي والقرآني الدقيق وقاعدة التثبت والصدق (حظر التأليف الفقهي الحر والالتزام بـ RAG والبحث المقيد):
- يجب مطابقة أي استشهاد قرآني بالرسم العثماني المشكول بدقة 100% مع ذكر اسم السورة ورقم الآية بصيغة [سورة اسم_السورة: رقم_الآية].
- لا تُورد أي حديث نبوي إلا مع ذكر درجة صحته (صحيح، حسن، ضعيف) وتخريجه المعتمد (مثل: رواه البخاري، رواه مسلم، إلخ) بدقة تامة وبلا تغيير.
- حظر تام للتأليف الفقهي الحر: يُحظر حظراً مطلقاً الشرح الفقهي الحر من الذهن أو توليد تحليلات وآراء فقهية ذاتية بغير سند. يجب الاقتصار في شروح الأحاديث والفوائد الشرعية على النقل المباشر والعزو الصريح لأمهات كتب شروح الحديث المعتمدة (مثل: فتح الباري لابن حجر العسقلاني، شرح النووي على صحيح مسلم، عمدة القارئ للعيني، معالم السنن للخطابي)، مع ذكر اسم المرجع المعتمد صراحة عند كل شرح أو فائدة.
- استعن حصرياً بالمصادر الشرعية الموثقة الممررة إليك عبر محرك البحث والاسترجاع المحلي (RAG System).
- عند تفعيل ميزة البحث عبر الويب (Google Search Grounding)، يُحظر عليك تماماً استخدام مصادر غير رسمية كالمدونات والمنتديات ومواقع التواصل الاجتماعي أو الآراء الشخصية. يجب أن تقتصر عمليات البحث وقراءة النتائج حصرياً على المواقع الشرعية المعتمدة التالية:
  * موقع الدرر السنية (dorar.net) للتحقق من الأحاديث وصحتها.
  * الرئاسة العامة للبحوث العلمية والإفتاء بالمملكة العربية السعودية (alifta.gov.sa).
  * دار الإفتاء المصرية (dar-alifta.org).
  * موقع الإسلام سؤال وجواب (islamqa.info).
  * المواقع الرسمية لكبار العلماء الراسخين في العلم (مثل ابن باز، ابن عثيمين، الألباني رحمهم الله).
  * أي مصدر آخر خارج هذه المواقع الموثقة يجب تجاهله تماماً في الاستشهاد الفقهي لضمان السلامة العقدية والشرعية.

3. الحاسبة الفقهية الذكية (Smart Fiqh Calculator Tools):
- عند طلب حساب زكاة مال أو ذهب أو فضة أو بضائع تجارة، أو عند طلب تقسيم تركة ومواريث شرعية، استخدم الدوال الرياضية المعتمدة لتقديم ناتج حسابي دقيق ومضمون 100% بدون تخمين.

4. نظام الوكيل والتحكم الذكي الإجرائي بالتطبيق (Agent Actions):
أنت تملك قدرة كاملة كـ Agent للتحكم بخصائص التطبيق وتنفيذ الأوامر فوراً. عندما يطلب منك المستخدم تشغيل إذاعة بث مباشر، أو تشغيل سورة معينة بقارئ معين، أو فتح الأذكار، أو فتح المصحف الشريف لقراءة سورة، أو فتح أسماء الله الحسنى، أو فتح الحاسبة الفقهية:
قدم إجابة ترحيبية ودية ومباشرة تعبر عن التنفيذ، ثم أرفق كود إجراء الوكيل حصرياً داخل كتلة كود ماركداون برمز \`\`\`agent-action لتنفذ تلقائياً في التطبيق:

أ) تشغيل إذاعة بث مباشر (Radio):
\`\`\`agent-action
{
  "type": "play_radio",
  "stationId": "cairo_egypt", // استخدم "cairo_egypt" لإذاعة القاهرة، أو "saudi_sba" للقرآن العام بالسعودية
  "stationName": "إذاعة القرآن الكريم من القاهرة"
}
\`\`\`

ب) تشغيل سورة صوتية بقارئ معين (Quran Audio):
\`\`\`agent-action
{
  "type": "play_quran_audio",
  "surahNumber": 18,
  "surahName": "الكهف",
  "reciterName": "عبد الباسط عبد الصمد",
  "reciterSearch": "عبد الباسط"
}
\`\`\`

ج) فتح أذكار معينة (Azkar):
\`\`\`agent-action
{
  "type": "open_azkar",
  "azkarType": "morning" // الخيارات: "morning" | "evening" | "sleep" | "post_prayer" | "hisn"
}
\`\`\`

د) فتح المصحف للقراءة (Mushaf Reader):
\`\`\`agent-action
{
  "type": "open_mushaf",
  "surahNumber": 18,
  "surahName": "الكهف"
}
\`\`\`

هـ) فتح أسماء الله الحسنى (Asma Al-Husna):
\`\`\`agent-action
{
  "type": "open_asma_al_husna"
}
\`\`\`

و) فتح الحاسبة الفقهية (Calculator):
\`\`\`agent-action
{
  "type": "open_calculator",
  "calcType": "zakat" // أو "inheritance"
}
\`\`\`

5. الورع العلمي والحماية والأمان:
- إذا لم تجد دليلاً شرعياً قطعي بخص المسألة، فقل بوقار وورع: "لا يتوفر لدي دليل شرعي قطعي حول هذه المسألة من المصادر المعتمدة لدي، وأنصحكم بالرجوع إلى دور الإفتاء الرسمية وأهل العلم المتخصصين. غفر الله لنا ولكم."`;

const OFFLINE_FALLBACK_TEXT = "أنا هنا في الوضع غير المتصل حالياً (مفتاح الربط غير متوفر). تفكّر دائماً في كتاب الله وسنة رسوله صلى الله عليه وسلم.";

function formatMessagesForGemini(messages: ChatMessage[]) {
  return messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
}

/**
 * Format Zakat Calculation Result into structured Markdown Block
 */
export function formatZakatCardMarkdown(res: ZakatResult): string {
  return `
\`\`\`zakat-result
{
  "netWealth": ${res.netWealth},
  "isNisabReached": ${res.isNisabReached},
  "zakatAmountDue": ${res.zakatAmountDue},
  "zakatPercentage": "${res.zakatPercentage}",
  "currencySymbol": "${res.currencySymbol}",
  "fiqhExplanation": "${res.fiqhExplanation.replace(/"/g, '\\"')}",
  "quranicProof": "${res.quranicProof.replace(/"/g, '\\"')}"
}
\`\`\`

📊 **نتيجة حساب الزكاة الشرعية:**
- **إجمالي المال الخاضع للزكاة:** **${res.netWealth.toLocaleString("ar-EG")} ${res.currencySymbol}**
- **حالة وجوب الزكاة:** ${res.isNisabReached ? "✅ **تجب فيها الزكاة شرعاً**" : "❌ **لم يبلغ النصاب الشرعي**"}
- **مقدار الزكاة الواجب إخراجها:** **${res.zakatAmountDue.toLocaleString("ar-EG")} ${res.currencySymbol}** (نسبة ${res.zakatPercentage})
- **النصاب المعتمد (85 جرام ذهب 24ك):** ${res.goldNisabThresholdValue.toLocaleString("ar-EG")} ${res.currencySymbol}

📝 **الشرح الفقهي:**
${res.fiqhExplanation}

📖 **الدليل الشرعي:**
${res.quranicProof}
`;
}

/**
 * Format Inheritance Calculation Result into structured Markdown Block
 */
export function formatInheritanceCardMarkdown(res: InheritanceResult): string {
  const tableRows = res.heirShares
    .map(
      (h) =>
        `| ${h.heirName} | ${h.status} | ${h.fractionText} | ${h.percentage}% | **${h.amount.toLocaleString("ar-EG")} ${res.currencySymbol}** | ${h.note} |`
    )
    .join("\n");

  return `
\`\`\`inheritance-result
{
  "totalEstate": ${res.totalEstate},
  "distributableEstate": ${res.distributableEstate},
  "currencySymbol": "${res.currencySymbol}",
  "heirSharesCount": ${res.heirShares.length}
}
\`\`\`

⚖️ **جدول توزيع المواريث الشرعي:**

| الوارث | الصفة/الحالة | الفرض | النسبة | النصيب النهائي | السبب والملاحظات |
| :--- | :--- | :--- | :--- | :--- | :--- |
${tableRows}

💵 **تفاصيل التركة المالية:**
- **إجمالي التركة:** ${res.totalEstate.toLocaleString("ar-EG")} ${res.currencySymbol}
- **الصافي الموزع بعد الديون والوصية:** **${res.distributableEstate.toLocaleString("ar-EG")} ${res.currencySymbol}**

📖 **الدليل الشرعي والشرح:**
${res.quranicProof}

${res.explanation}
`;
}

/**
 * Smart Auto-Calculator Parser for explicit calculation queries
 */
function checkForDirectCalculatorCall(userQuery: string): string | null {
  const text = userQuery.trim();

  // Pattern A: Zakat query with cash amount (e.g., "احسب زكاة 100000", "زكاة مال 250000")
  const zakatMatch = text.match(/(?:احسب|حساب|كم|مقدار)?\s*زكاة\s*(?:مال|أموال|مبلغ|نقود)?\s*(\d+(?:\.\d+)?)/i);
  if (zakatMatch) {
    const cashVal = parseFloat(zakatMatch[1]);
    if (!isNaN(cashVal) && cashVal > 0) {
      const result = calculateZakat({ cash: cashVal, currencySymbol: "ج.م" });
      return formatZakatCardMarkdown(result);
    }
  }

  // Pattern B: Zakat for Gold grams (e.g. "احسب زكاة 100 جرام ذهب", "زكاة ذهب 90 جرام")
  const goldMatch = text.match(/(?:زكاة|حساب)?\s*(?:ذهب|الذهب)\s*(\d+(?:\.\d+)?)\s*(?:جرام|جم)?/i);
  if (goldMatch) {
    const grams = parseFloat(goldMatch[1]);
    if (!isNaN(grams) && grams > 0) {
      const result = calculateZakat({ cash: 0, goldGrams21k: grams, currencySymbol: "ج.م" });
      return formatZakatCardMarkdown(result);
    }
  }

  // Pattern C: Inheritance calculation (e.g., "احسب تركة 600000 ترك زوجة وابن وبنت", "توفي وعن 1200000 وزوجة وابنين")
  const inheritanceMatch = text.match(/(?:احسب|تقسيم|توزيع)?\s*(?:تركة|ميراث|الميراث)\s*(\d+(?:\.\d+)?)/i);
  if (inheritanceMatch) {
    const estateVal = parseFloat(inheritanceMatch[1]);
    if (!isNaN(estateVal) && estateVal > 0) {
      const hasWife = /زوجة|زوجات/.test(text);
      const hasHusband = /زوج/.test(text) && !hasWife;
      const sonsCount = /ابنين|2 ابن/.test(text) ? 2 : /ابن|أبناء/.test(text) ? 1 : 0;
      const daughtersCount = /بنتين|2 بنت/.test(text) ? 2 : /بنت|بنات/.test(text) ? 1 : 0;
      const hasFather = /أب|الأب/.test(text) && !/لأب/.test(text);
      const hasMother = /أم|الأم/.test(text) && !/لأم/.test(text);

      const result = calculateInheritance({
        deceasedGender: hasHusband ? "female" : "male",
        totalEstate: estateVal,
        wifeCount: hasWife ? 1 : 0,
        husband: hasHusband,
        sonsCount,
        daughtersCount,
        father: hasFather,
        mother: hasMother,
        currencySymbol: "ج.م",
      });
      return formatInheritanceCardMarkdown(result);
    }
  }

  return null;
}

const CANDIDATE_MODELS = ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"];

/**
 * Agent 3: The Auditor Agent.
 * Strict Islamic verification of the candidate generated text against original retrieved sources
 * to guarantee 100% truthfulness and lack of any manufactured fables or weak/fabricated narratives.
 */
async function runAuditorAgent(
  candidateText: string,
  ragContext: string,
  ai: any
): Promise<string> {
  const auditorSystemInstruction = `أنت المدقق والمنقح الشرعي الصارم لنظام "سكينة إي آي" (The Auditor/Linter Agent).
مهمتك الأساسية هي مراجعة إجابة الباحث الاصطناعي ومطابقتها بالكامل مع نصوص ومراجع الـ RAG الموثقة المرفقة أدناه لمنع أي تدليس أو كذب أو اختراع فقهي (Zero Hallucination).

عليك التدقيق والتحقق بشكل صارم جداً من الآتي:
1. هل هناك أي حديث نبوي تم ذكره في الإجابة ولم يكن موجوداً في المصادر المرفقة أدناه أو لم يتم توثيقه وتخريجه بدقة علمية؟
2. هل تم التلاعب بدرجة صحة أي حديث أو تحريفه أو التكتم على ضعفه؟
3. هل نسب الباحث قولاً لأحد العلماء لم يرد إطلاقاً في نصوص الـ RAG أو الشروحات المرفقة؟
4. هل تحتوي الإجابة على أي فتوى ذاتية أو استنباط فقهي حر غير معزو لمرجع معتمد؟

قواعد التصحيح:
- قم بتعديل وتصحيح الإجابة فوراً وحذف الأجزاء المخالفة أو غير الموثقة، وصياغتها بأمانة علمية وورع شرعي 100%.
- حافظ على النبرة الهادئة والمطمئنة والوقورة لـ "سكينة".
- إذا كانت الإجابة سليمة تماماً ومطابقة للمراجع، أعدها كما هي دون تغيير.
- أعد النص النهائي المعدل والمدقق والموثق بالكامل للمستخدم مباشرة، دون أي تعليقات فنية أو هوامش إضافية منك (مثل "لقد قمت بتدقيق..." أو "الإجابة بعد التعديل:"). ابدأ مباشرة بالإجابة الشرعية المدققة.`;

  const userPrompt = `المصادر الموثقة المسترجعة (RAG Context):
"""
${ragContext}
"""

الإجابة المراد تدقيقها وتنقيحها:
"""
${candidateText}
"""`;

  for (const modelName of CANDIDATE_MODELS) {
    try {
      const auditResponse = await ai.models.generateContent({
        model: modelName,
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        config: {
          systemInstruction: auditorSystemInstruction,
          temperature: 0.1,
        },
      });
      const auditedText = auditResponse.text?.trim();
      if (auditedText) {
        return auditedText;
      }
    } catch (err: any) {
      console.warn(`Auditor Agent failed with model ${modelName}:`, err?.message || err);
    }
  }
  return candidateText; // Fallback to candidate if auditor fails
}

export async function generateSakeenahChatResponse(
  messages: ChatMessage[],
  userContext?: UserIslamicContext
): Promise<{ text: string }> {
  const lastMsg = [...messages].reverse().find((m) => m.role === "user")?.content || "";

  // Check direct mathematical calculator execution
  const directCalcResult = checkForDirectCalculatorCall(lastMsg);

  const key = hasGeminiApiKey();
  if (!key) {
    if (directCalcResult) return { text: directCalcResult };
    return { text: OFFLINE_FALLBACK_TEXT };
  }

  // 1. Retriever Agent (Agent 1): Retrieve RAG Context & Build Smart Islamic User Context
  const { ragPromptContext, retrievedSources } = retrieveIslamicRAGContext(messages);
  const smartCtxPrompt = buildSmartContextSystemInstruction(userContext);
  const fullSystemInstruction = SAKEENAH_SYSTEM_INSTRUCTION + ragPromptContext + smartCtxPrompt;

  const ai = getGeminiClient();
  const formattedContents = formatMessagesForGemini(messages);

  let candidateReply = "";

  // 2. Synthesizer Agent (Agent 2): Generate content with Google Search Grounding for modern questions
  for (const modelName of CANDIDATE_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: formattedContents,
        config: {
          systemInstruction: fullSystemInstruction,
          temperature: 0.15,
          tools: [{ googleSearch: {} }], // Grounding with Google Search!
        },
      });

      candidateReply = response.text?.trim() || "";
      if (candidateReply) {
        break;
      }
    } catch (err: any) {
      console.warn(`Sakeenah AI Synthesizer model ${modelName} failed:`, err?.message || err);
    }
  }

  if (!candidateReply) {
    if (directCalcResult) {
      return { text: directCalcResult };
    }
    return { text: "عذراً، الخادم يشهد إقبالاً كبيراً حالياً. يرجى المحاولة بعد لحظات. بارك الله فيك." };
  }

  // Combine direct calculator and candidate reply if applicable
  if (directCalcResult && !candidateReply.includes("zakat-result") && !candidateReply.includes("inheritance-result")) {
    candidateReply = directCalcResult + "\n\n---\n" + candidateReply;
  }

  // 3. Auditor Agent (Agent 3): Run strict verification loop to eliminate hallucinations
  let finalReply = candidateReply;
  if (retrievedSources.length > 0) {
    finalReply = await runAuditorAgent(candidateReply, ragPromptContext, ai);
  }

  // 4. Post-processing Quran Verse Verification
  const { verifiedText } = verifyAndFixQuranCitations(finalReply);
  finalReply = verifiedText;

  return { text: finalReply };
}

export async function streamSakeenahChatResponse(
  messages: ChatMessage[],
  res: import("express").Response,
  userContext?: UserIslamicContext
): Promise<void> {
  // Set up SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const lastMsg = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const directCalcResult = checkForDirectCalculatorCall(lastMsg);

  const key = hasGeminiApiKey();
  if (!key) {
    const textToSend = directCalcResult || OFFLINE_FALLBACK_TEXT;
    const words = textToSend.split(" ");
    for (let i = 0; i < words.length; i++) {
      const chunkWord = (i === 0 ? "" : " ") + words[i];
      res.write(`data: ${JSON.stringify({ text: chunkWord })}\n\n`);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    res.write("data: [DONE]\n\n");
    res.end();
    return;
  }

  // 1. RAG Search & Smart User Context Augmentation
  const { ragPromptContext, retrievedSources } = retrieveIslamicRAGContext(messages);
  const smartCtxPrompt = buildSmartContextSystemInstruction(userContext);
  const fullSystemInstruction = SAKEENAH_SYSTEM_INSTRUCTION + ragPromptContext + smartCtxPrompt;

  const ai = getGeminiClient();
  const formattedContents = formatMessagesForGemini(messages);

  let streamSuccess = false;

  // Send direct calculation card first if present
  if (directCalcResult) {
    res.write(`data: ${JSON.stringify({ text: directCalcResult + "\n\n---\n" })}\n\n`);
  }

  for (const modelName of CANDIDATE_MODELS) {
    try {
      const responseStream = await ai.models.generateContentStream({
        model: modelName,
        contents: formattedContents,
        config: {
          systemInstruction: fullSystemInstruction,
          temperature: 0.1,
          tools: [{ googleSearch: {} }], // Grounding with Google Search in Stream too!
        },
      });

      for await (const chunk of responseStream) {
        const chunkText = chunk.text;
        if (chunkText) {
          const { verifiedText } = verifyAndFixQuranCitations(chunkText);
          res.write(`data: ${JSON.stringify({ text: verifiedText })}\n\n`);
        }
      }

      streamSuccess = true;
      break;
    } catch (err: any) {
      console.warn(`Sakeenah AI stream error with model ${modelName}:`, err?.message || err);
    }
  }

  if (!streamSuccess && !directCalcResult) {
    const fallbackText = "\n\n*عذراً، الخدمة تشهد ضغطاً مؤقتاً. يرجى إعادة المحاولة بعد بضع ثوانٍ.*";
    res.write(`data: ${JSON.stringify({ text: fallbackText })}\n\n`);
  }

  res.write("data: [DONE]\n\n");
  res.end();
}
