import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(express.static(path.join(__dirname, "public")));

app.get("/healthz", (_req, res) => res.json({ status: "ok", service: "frontend" }));

const port = process.env.PORT || 4300;
app.listen(port, () => {
  console.log(`frontend listening on ${port}`);
});
