import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import sakeenahAiRouter from "./routes/sakeenah-ai";
import hadithBooksRouter from "./routes/hadith-books";
import islamicQuizRouter from "./routes/islamic-quiz";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON bodies
  app.use(express.json());

  // API routes
  app.use("/api/sakeenah-ai", sakeenahAiRouter);
  app.use("/api/hadith", hadithBooksRouter);
  app.use("/api/quiz", islamicQuizRouter);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
