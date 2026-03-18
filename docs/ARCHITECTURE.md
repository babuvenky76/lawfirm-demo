# Lawfirm Demo Platform – OSS Stack Choices (Production-leaning)

This project is now focused on a law-firm AI workbench (lawfirm-demo). Use these open-source components per layer for production deployments:

- **Orchestration/Agents:** LangGraph (preferred for deterministic state machines) atop LangChain.  
- **Retrieval/RAG:** LlamaIndex for indexes/routers; fall back to native LangChain retrievers for simple cases.  
- **Serving:** vLLM (OpenAI-compatible) for high-throughput inference; keep Ollama for local dev.  
- **Observability:** Langfuse OSS for traces/prompts/versions; keep OpenTelemetry export path for logs/metrics.  
- **Reliability:** Temporal workflows for durable multi-step agent runs; optional in this MVP.  
- **Vector Store:** Qdrant (already in compose) as the default store.  
- **Streaming:** Kafka/Redpanda for telemetry/events if/when real-time flows are added.  

How to apply in this repo (incrementally):
1) Replace `llm-service` model client with LangGraph chain nodes; keep FastAPI surface stable.  
2) Add LlamaIndex adapters in `langchain-layer/` for retrieval; store vectors in Qdrant.  
3) Swap Ollama with vLLM by pointing `LLM_BASE_URL` to a vLLM gateway; leave Ollama for local.  
4) Add Langfuse SDK to backend and llm-service; emit trace IDs back to the UI.  
5) Introduce Temporal only when workflows need retries/compensation; keep API contract unchanged.  

All configuration stays in `.env`/`.env_example`; logging levels via `LOG_LEVEL*`. Keep files under 500 LOC and guard every external call with friendly errors.***
