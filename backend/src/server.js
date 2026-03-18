import express from "express";
import morgan from "morgan";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import client from "prom-client";
import cfg from "./config.js";
import logger from "./logger.js";
import authRoute from "./routes/auth.js";
import llmRoute from "./routes/llm.js";
import { HttpError, notFound } from "./errors.js";

const app = express();

app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(
  morgan("combined", {
    stream: { write: (msg) => logger.info(msg.trim()) },
    skip: () => cfg.env === "test",
  })
);

// Prometheus metrics
const register = new client.Registry();
client.collectDefaultMetrics({ register });
const httpReqs = new client.Counter({
  name: "app_requests_total",
  help: "Total API requests",
  labelNames: ["route", "method", "status"],
});
const httpLatency = new client.Histogram({
  name: "app_request_duration_seconds",
  help: "API latency",
  buckets: [0.05, 0.1, 0.2, 0.5, 1, 2, 5],
  labelNames: ["route", "method"],
});
register.registerMetric(httpReqs);
register.registerMetric(httpLatency);

app.use((req, res, next) => {
  const end = httpLatency.startTimer({ route: req.path, method: req.method });
  res.on("finish", () => {
    httpReqs.inc({ route: req.path, method: req.method, status: res.statusCode });
    end();
  });
  next();
});
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", cfg.clientOrigin);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.get("/healthz", (_req, res) => res.json({ status: "ok", service: "backend" }));
app.get("/metrics", async (_req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

app.use("/api/auth", authRoute);

app.use("/api/llm", (req, _res, next) => {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return next(new HttpError(401, "Missing token"));
  try {
    jwt.verify(auth.replace("Bearer ", ""), cfg.jwtSecret);
    next();
  } catch {
    next(new HttpError(401, "Invalid token"));
  }
}, llmRoute);

app.use((_req, _res, next) => next(notFound()));

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  const payload = {
    error: err.message || "Internal error",
    details: err.details,
  };
  if (status >= 500) logger.error({ err }, "server error");
  res.status(status).json(payload);
});

app.listen(cfg.apiPort, () => {
  logger.info({ port: cfg.apiPort }, "backend up");
});
