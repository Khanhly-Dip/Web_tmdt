from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from config import get_settings
from urllib.parse import urlsplit
from agent_debug import agent_debug_log

settings = get_settings()

# #region agent log
def _redact_db_url(url: str) -> dict:
    try:
        u = urlsplit(url)
        return {
            "scheme": u.scheme,
            "host": u.hostname,
            "port": u.port,
            "db": (u.path or "").lstrip("/") or None,
            "username": u.username,
            "has_password": bool(u.password),
        }
    except Exception:
        return {"raw_present": bool(url)}


agent_debug_log(
    "backend/database.py",
    "db.engine.init",
    "C",
    {"db_url": _redact_db_url(getattr(settings, "DATABASE_URL", ""))},
)
# #endregion agent log

# Create database engine
engine = create_engine(
    settings.DATABASE_URL,
    echo=False,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()

def get_db():
    """Dependency injection for database sessions"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
