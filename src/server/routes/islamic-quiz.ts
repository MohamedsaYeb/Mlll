import { Router, Request, Response } from "express";
import { QuizGeneratorService } from "../services/quiz-generator-service";
import { CURATED_QUIZ_QUESTIONS } from "../../data/islamicQuizQuestions";

const router = Router();

// GET /api/quiz/offline-pool -> Retrieve offline curated question bank
router.get("/offline-pool", (req: Request, res: Response) => {
  try {
    const { category, level } = req.query;
    let pool = [...CURATED_QUIZ_QUESTIONS];

    if (category && typeof category === "string") {
      pool = pool.filter((q) => q.category === category);
    }
    if (level && typeof level === "string") {
      pool = pool.filter((q) => q.level === level);
    }

    res.json({
      success: true,
      count: pool.length,
      questions: pool,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error?.message || "Internal server error" });
  }
});

// POST /api/quiz/generate -> Generate dynamic AI quiz
router.post("/generate", async (req: Request, res: Response) => {
  try {
    const { category, topic, count, level } = req.body;
    const questions = await QuizGeneratorService.generateCustomQuiz({
      category,
      topic,
      count,
      level,
    });

    res.json({
      success: true,
      source: "gemini_ai",
      count: questions.length,
      questions,
    });
  } catch (error: any) {
    console.error("AI Quiz generation error, falling back to curated pool:", error);
    // Graceful fallback to curated offline questions
    const fallbackQuestions = CURATED_QUIZ_QUESTIONS.slice(0, 5);
    res.json({
      success: true,
      source: "curated_fallback",
      count: fallbackQuestions.length,
      questions: fallbackQuestions,
      warning: "تم استخدام بنك الأسئلة الموثق محلياً لعدم توفر مفتاح الذكاء الاصطناعي أو انقطاع الاتصال.",
    });
  }
});

export default router;
