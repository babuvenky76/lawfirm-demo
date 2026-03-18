# Backend (Express)

- Env-driven config: see `../.env_example`.
- JWT auth (demo user from env), CORS to `CLIENT_ORIGIN`.
- LLM proxy to FastAPI service; returns `trace_id` when Langfuse enabled.
- Prometheus metrics at `/metrics` (`app_requests_total`, latency histogram).
- Seed data: 100 benchmark prompts -> Mongo collection `benchmark_prompts`.

Run:
```bash
cd backend
npm install
node src/server.js
```

Seed Mongo:
```bash
cd backend
MONGO_URL="mongodb://mongo:27017/lawfirmdemo" npm run seed
```
