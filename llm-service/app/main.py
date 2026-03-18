from typing import TypedDict

import httpx
import logging
from fastapi import FastAPI, HTTPException
from fastapi.responses import Response
from langchain_community.llms import Ollama
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langgraph.graph import END, StateGraph
from langfuse import Langfuse
from pydantic import BaseModel, Field
from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST

from .config import settings

logging.basicConfig(level=getattr(logging, settings.log_level, logging.INFO))
logger = logging.getLogger("llm-service")

app = FastAPI(title="llm-service")


class Query(BaseModel):
    prompt: str = Field(min_length=1)
    format: str = Field(default="text", pattern="^(text|json)$")


class LLMState(TypedDict):
    prompt: str
    format: str
    result: str
    trace_id: str


def build_chain():
    template = "You are a concise assistant. Return {format}.\nPrompt:\n{prompt}"
    prompt = ChatPromptTemplate.from_template(template)
    llm = Ollama(base_url=settings.llm_base_url, model=settings.llm_model, timeout=settings.llm_timeout)
    return {"prompt": RunnablePassthrough(), "format": RunnablePassthrough()} | prompt | llm | StrOutputParser()


llm_chain = build_chain()
langfuse = (
    Langfuse(
        public_key=settings.langfuse_public,
        secret_key=settings.langfuse_secret,
        host=settings.langfuse_host,
    )
    if settings.langfuse_public and settings.langfuse_secret and settings.langfuse_host
    else None
)


def build_graph():
    graph = StateGraph(LLMState)

    async def run_llm(state: LLMState):
        res = await llm_chain.ainvoke({"prompt": state["prompt"], "format": state["format"]})
        trace_id = ""
        if langfuse:
            trace = langfuse.trace(prompt=state["prompt"], output=res, metadata={"format": state["format"]})
            trace_id = trace.id
        return {"result": res, "trace_id": trace_id}

    graph.add_node("llm", run_llm)
    graph.set_entry_point("llm")
    graph.add_edge("llm", END)
    return graph.compile()


graph_app = build_graph()

llm_requests = Counter("llm_requests_total", "Total LLM requests")
llm_latency = Histogram(
    "llm_request_duration_seconds",
    "LLM request latency",
    buckets=[0.05, 0.1, 0.2, 0.5, 1, 2, 5],
)


@app.get("/healthz")
def health():
    return {"status": "ok", "service": "llm-service"}


@app.post("/api/llm/query")
async def query_llm(body: Query):
    try:
        llm_requests.inc()
        timer = llm_latency.start_timer()
        state = await graph_app.ainvoke({"prompt": body.prompt, "format": body.format})
        timer()
        return {"result": state.get("result"), "trace_id": state.get("trace_id")}
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="LLM timeout")
    except Exception as exc:
        logger.exception("llm error")
        raise HTTPException(status_code=500, detail="LLM processing error") from exc


@app.get("/metrics")
def metrics():
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)
