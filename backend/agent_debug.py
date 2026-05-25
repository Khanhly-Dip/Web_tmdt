"""NDJSON debug logging for Cursor debug mode (dual: backend file + ingest)."""
from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
from pathlib import Path

SESSION_ID = "3a9654"
INGEST_URL = "http://127.0.0.1:7790/ingest/29cbb013-b35e-4eee-afc6-fcfcc4c97d62"
BACKEND_DIR = Path(__file__).resolve().parent
# Always under mounted ./backend when using Docker; visible on host as backend/debug-3a9654.log
LOG_FILE_BACKEND = BACKEND_DIR / f"debug-{SESSION_ID}.log"


def agent_debug_log(
    location: str,
    message: str,
    hypothesis_id: str,
    data: dict,
    run_id: str = "pre-fix",
) -> None:
    payload = {
        "sessionId": SESSION_ID,
        "runId": run_id,
        "hypothesisId": hypothesis_id,
        "location": location,
        "message": message,
        "data": data,
        "timestamp": int(time.time() * 1000),
    }
    line = json.dumps(payload, ensure_ascii=False) + "\n"
    try:
        with open(LOG_FILE_BACKEND, "a", encoding="utf-8") as f:
            f.write(line)
    except Exception:
        pass
    # Repo root (local dev: backend/ is inside workspace)
    if BACKEND_DIR.name == "backend":
        try:
            with open(BACKEND_DIR.parent / f"debug-{SESSION_ID}.log", "a", encoding="utf-8") as f:
                f.write(line)
        except Exception:
            pass
    try:
        req = urllib.request.Request(
            INGEST_URL,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "X-Debug-Session-Id": SESSION_ID,
            },
            method="POST",
        )
        urllib.request.urlopen(req, timeout=0.35)
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError):
        pass
