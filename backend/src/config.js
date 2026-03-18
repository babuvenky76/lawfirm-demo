import dotenv from "dotenv";

dotenv.config();

const cfg = {
  env: process.env.APP_ENV || "local",
  apiPort: parseInt(process.env.API_PORT || "8080", 10),
  mongoUrl: process.env.MONGO_URL || "mongodb://mongo:27017/lawfirmdemo",
  jwtSecret: process.env.JWT_SECRET || "",
  demoUser: {
    email: process.env.DEMO_USER_EMAIL || "demo@example.com",
    password: process.env.DEMO_USER_PASSWORD || "demo-pass",
  },
  llm: {
    url: process.env.LLM_URL || `http://llm:${process.env.LLM_API_PORT || "8100"}`,
  },
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:4300",
  logLevel: process.env.LOG_LEVEL_BACKEND || process.env.LOG_LEVEL || "info",
};

if (!cfg.jwtSecret) {
  throw new Error("JWT_SECRET must be set");
}

export default cfg;
