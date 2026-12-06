import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import playlistRouter from "./routes/playlist.js";

const app = express();

// Bắt buộc trên Vercel (sau proxy), nếu không express-rate-limit sẽ báo lỗi X-Forwarded-For
app.set("trust proxy", 1);

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/$/, "");
    const localOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized);
    if (allowedOrigins.includes(normalized) || localOrigin) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  },
  methods: ["GET"],
  allowedHeaders: ["Content-Type"]
}));

app.use(express.json({ limit: "10kb" }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Quá nhiều yêu cầu. Vui lòng thử lại sau." }
});

app.get("/health", (_req, res) => {
  res.json({ success: true, status: "ok" });
});

app.use("/api", apiLimiter, playlistRouter);

app.use((err, _req, res, _next) => {
  if (err.message === "Origin is not allowed by CORS") {
    return res.status(403).json({ success: false, message: "Origin không được phép truy cập API." });
  }
  console.error("[Server error]", err);
  return res.status(500).json({ success: false, message: "Lỗi máy chủ." });
});

export default app;