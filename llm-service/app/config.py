import os

class Settings:
    app_env: str = os.getenv("APP_ENV", "local")
    log_level: str = os.getenv("LOG_LEVEL_LLM", os.getenv("LOG_LEVEL", "INFO")).upper()
    llm_provider: str = os.getenv("LLM_PROVIDER", "ollama")
    llm_model: str = os.getenv("LLM_MODEL", "llama3")
    llm_base_url: str = os.getenv("LLM_BASE_URL", "http://ollama:11434")
    llm_timeout: float = float(os.getenv("LLM_TIMEOUT_S", "60"))
    langfuse_public: str = os.getenv("LANGFUSE_PUBLIC_KEY", "")
    langfuse_secret: str = os.getenv("LANGFUSE_SECRET_KEY", "")
    langfuse_host: str = os.getenv("LANGFUSE_HOST", "")

settings = Settings()
