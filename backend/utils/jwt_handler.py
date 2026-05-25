from datetime import datetime, timedelta
from jose import JWTError, jwt
from config import get_settings
from typing import Optional, List
import json
from pathlib import Path

settings = get_settings()

# Debug logging setup
LOG_PATH = Path(r"d:\Webthuongmaidientu\debug-5450fa.log")

def _debug_log(hypothesis_id: str, location: str, message: str, data: dict):
    """Write debug log in NDJSON format"""
    log_entry = {
        "sessionId": "5450fa",
        "id": f"log_{int(datetime.utcnow().timestamp() * 1000)}",
        "timestamp": int(datetime.utcnow().timestamp() * 1000),
        "location": location,
        "message": message,
        "data": data,
        "hypothesisId": hypothesis_id
    }
    try:
        with open(LOG_PATH, "a", encoding="utf-8") as f:
            f.write(json.dumps(log_entry) + "\n")
    except Exception:
        pass

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    
    # Ensure sub is a string for JWT compliance
    if "sub" in to_encode:
        to_encode["sub"] = str(to_encode["sub"])
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def verify_token(token: str) -> Optional[dict]:
    """Verify JWT token and return payload"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        # Handle sub as either string or int
        sub = payload.get("sub")
        if sub is None:
            _debug_log("A", "jwt_handler.py:verify_token", "No sub in payload", {"token_preview": token[:50] if len(token) > 50 else token})
            return None
        # Convert string to int if it's a numeric string
        if isinstance(sub, str) and sub.isdigit():
            payload["sub"] = int(sub)
        _debug_log("A", "jwt_handler.py:verify_token", "Token verified successfully", {"sub": payload.get("sub"), "email": payload.get("email")})
        return payload
    except JWTError as e:
        _debug_log("A", "jwt_handler.py:verify_token", "JWT verification failed", {"error": str(e), "token_preview": token[:50] if len(token) > 50 else token})
        return None


def get_user_id_from_token(token: str) -> Optional[int]:
    """Extract user ID from token"""
    payload = verify_token(token)
    if payload:
        sub = payload.get("sub")
        if isinstance(sub, int):
            return sub
        if isinstance(sub, str) and sub.isdigit():
            return int(sub)
    return None


def get_user_role_from_token(token: str) -> Optional[str]:
    """Extract user role from token"""
    payload = verify_token(token)
    if payload:
        return payload.get("role", "user")
    return None


def get_email_from_token(token: str) -> Optional[str]:
    """Extract email from token"""
    payload = verify_token(token)
    if payload:
        return payload.get("email")
    return None
