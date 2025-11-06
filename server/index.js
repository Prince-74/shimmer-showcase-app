// index.js - Express server exposing the analysis API (ESM)
import "dotenv/config";
import express from "express";
import multer from "multer";
import cors from "cors";
import { analyzeReport } from "./analyzer.js";

const app = express();
const upload = multer();

app.use(cors());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "report-analyzer", time: new Date().toISOString() });
});

app.post("/api/analyze-report", upload.single("file"), async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    const filename = req.file.originalname || "report.pdf";
    const result = await analyzeReport(req.file.buffer, filename);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err?.message || "Analysis failed" });
  }
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Analyzer API running on http://localhost:${PORT}`);
});
