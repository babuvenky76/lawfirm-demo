import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGO_URL || "mongodb://localhost:27017/lawfirmdemo";
const dbName = uri.split("/").pop() || "lawfirmdemo";

const practiceAreas = [
  "contracts",
  "litigation",
  "compliance",
  "employment",
  "privacy",
  "ip",
  "real_estate",
  "m_a",
  "regulatory",
  "data_security",
];

const intents = [
  "clause_extraction",
  "risk_classification",
  "obligation_summary",
  "deadline_identification",
  "party_normalization",
  "governing_law_detection",
  "change_of_control_check",
  "data_processing_check",
  "termination_rights_summary",
  "redline_generation",
];

const formats = ["json", "text"];

function makePrompt(idx) {
  const area = practiceAreas[idx % practiceAreas.length];
  const intent = intents[idx % intents.length];
  const format = formats[idx % formats.length];
  const priority = ["P1", "P2", "P3"][idx % 3];
  const tags = [area, intent, "legal", format];
  const prompt = `Legal ${intent.replaceAll("_", " ")} #${idx + 1} in ${area}: Return ${format} with concise findings and citations to clause references.`;
  const schema = {
    domain: "legal",
    practice_area: area,
    intent,
    required_fields: ["summary", "risks", "actions"],
    optional_fields: ["citations", "confidence", "deadlines"],
  };
  return {
    prompt_id: `LEGAL-${idx + 1}`,
    domain: "legal",
    practice_area: area,
    intent,
    format,
    priority,
    prompt,
    schema,
    tags,
    created_at: new Date(),
    updated_at: new Date(),
  };
}

async function run() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);
  const col = db.collection("benchmark_prompts");
  await col.deleteMany({});
  const docs = Array.from({ length: 100 }, (_, i) => makePrompt(i));
  await col.insertMany(docs);
  console.log(`Seeded ${docs.length} records into ${dbName}.benchmark_prompts`);
  await client.close();
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
