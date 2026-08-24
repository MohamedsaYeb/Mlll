import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion } from "../../types/islamic-quiz.types";

export interface GenerateQuizRequest {
  category?: string;
  topic?: string;
  count?: number;
  level?: "easy" | "medium" | "hard";
}

export class QuizGeneratorService {
  private static aiClient: GoogleGenAI | null = null;

  private static getClient(): GoogleGenAI {
    if (!this.aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not configured on the server");
      }
      this.aiClient = new GoogleGenAI({ apiKey });
    }
    return this.aiClient;
  }

  public static async generateCustomQuiz(params: GenerateQuizRequest): Promise<QuizQuestion[]> {
    const ai = this.getClient();
    const count = Math.min(Math.max(params.count || 5, 3), 10);
    const category = params.category || "seerah";
    const topic = params.topic || "السيرة النبوية العطرة وفقه العبادات";
    const level = params.level || "medium";

    const prompt = `أنت عالم وباحث إسلامي متخصص ومحقق في السيرة النبوية والحديث الشريف وعلوم القرآن والفقه الميسر.
المطلوب إنشاء مسابقة إسلامية دقيقة وموثقة تماماً تتكون من ${count} أسئلة باختيار من متعدد حول:
- الموضوع المستهدف: "${topic}"
- التصنيف: "${category}"
- مستوى الصعوبة: "${level}"

شروط صارمة وإلزامية:
1. الأسئلة يجب أن تكون مستندة إلى أصح الأقوال والروايات في صحيح البخاري، صحيح مسلم، السنن الأربعة، وتفاسير القرآن المعتمدة (ابن كثير، الطبري، القرطبي)، وكتب السيرة المعتمدة (ابن هشام، زاد المعاد).
2. الابتعاد التام عن المسائل الخلافية الشاذة أو الأحاديث الضعيفة والموضوعة.
3. لكل سؤال: نص السؤال مشكول وواضح، 4 خيارات تماماً (إحداها صحيحة قطعية و 3 مموهات خاطئة)، مؤشر الخيار الصحيح (0 أو 1 أو 2 أو 3)، شرح فائدة السؤال وتخريج المرجع والمصدر بدقة.
4. يجب أن يكون الناتج باللغة العربية الفصحى الأنيقة المتوافقة مع هوية تطبيق سكينة.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "أنت محقق وباحث في العلوم الشرعية الإسلامية وتلتزم بصحيح السنة والقرآن الكريم دون أي تحريف أو أحاديث ضعيفة.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "قائمة الأسئلة المولدة للمسابقة الإسلامية",
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              category: { type: Type.STRING },
              categoryArabic: { type: Type.STRING },
              level: { type: Type.STRING, enum: ["easy", "medium", "hard"] },
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "4 خيارات للإجابة بالضبط",
              },
              correctOptionIndex: { type: Type.INTEGER, description: "رقم الخيار الصحيح من 0 إلى 3" },
              explanation: { type: Type.STRING, description: "شرح وسياق الإجابة الصحيحة" },
              sourceReference: { type: Type.STRING, description: "المرجع والتخريج الدقيق من كتب الحديث أو التفسير" },
            },
            required: ["id", "category", "categoryArabic", "level", "question", "options", "correctOptionIndex", "explanation", "sourceReference"],
          },
        },
      },
    });

    if (!response.text) {
      throw new Error("لم يتم استلام رد من نموذج الذكاء الاصطناعي");
    }

    const rawParsed = JSON.parse(response.text);
    return rawParsed.map((item: any, idx: number) => ({
      id: item.id || `gen_q_${Date.now()}_${idx}`,
      category: item.category || category,
      categoryArabic: item.categoryArabic || "الثقافة الإسلامية",
      level: item.level || level,
      question: item.question,
      options: Array.isArray(item.options) && item.options.length === 4 
        ? item.options 
        : [item.options?.[0] || 'الخيار 1', item.options?.[1] || 'الخيار 2', item.options?.[2] || 'الخيار 3', item.options?.[3] || 'الخيار 4'],
      correctOptionIndex: typeof item.correctOptionIndex === 'number' && item.correctOptionIndex >= 0 && item.correctOptionIndex <= 3 
        ? item.correctOptionIndex 
        : 0,
      explanation: item.explanation || "إجابة موثقة من المصادر الإسلامية المعتمدة.",
      sourceReference: item.sourceReference || "المصادر الشرعية المعتمدة",
    }));
  }
}
