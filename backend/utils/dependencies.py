from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from typing import Optional, List
from database import get_db
from utils.jwt_handler import verify_token, get_email_from_token, get_user_id_from_token, _debug_log
from models.user import User
import logging

logger = logging.getLogger(__name__)

security = HTTPBearer()


def get_user_by_email_from_db(email: str, db: Session) -> Optional[User]:
    """Get user from database by email - helper"""
    from services.user_service import UserService
    _debug_log("B", "dependencies.py:get_user_by_email_from_db", "Looking up user by email", {"email": email})
    user = UserService.get_user_by_email(db, email)
    _debug_log("B", "dependencies.py:get_user_by_email_from_db", "User lookup result", {"email": email, "found": user is not None})
    return user


def get_user_by_id_from_db(user_id: int, db: Session) -> Optional[User]:
    """Get user from database by ID - helper"""
    from services.user_service import UserService
    _debug_log("B", "dependencies.py:get_user_by_id_from_db", "Looking up user by ID", {"user_id": user_id})
    user = UserService.get_user_by_id(db, user_id)
    _debug_log("B", "dependencies.py:get_user_by_id_from_db", "User lookup result", {"user_id": user_id, "found": user is not None})
    return user


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """Get current authenticated user"""
    token = credentials.credentials
    _debug_log("C", "dependencies.py:get_current_user", "Token received", {"token_preview": token[:50] + "..." if len(token) > 50 else token})
    
    # Try email first (for tokens with email)
    email = get_email_from_token(token)
    user = None
    
    if email:
        _debug_log("C", "dependencies.py:get_current_user", "Email extracted from token", {"email": email})
        user = get_user_by_email_from_db(email, db)
    
    # Fallback: try user ID (for tokens with sub=user_id)
    if not user:
        user_id = get_user_id_from_token(token)
        if user_id:
            _debug_log("C", "dependencies.py:get_current_user", "Trying user_id fallback", {"user_id": user_id})
            user = get_user_by_id_from_db(user_id, db)
    
    if not user:
        _debug_log("C", "dependencies.py:get_current_user", "User NOT FOUND - will raise 401", {"email": email})
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    _debug_log("C", "dependencies.py:get_current_user", "User found successfully", {"user_email": user.email, "user_id": user.id})
    return user


async def get_current_user_optional(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(HTTPBearer(auto_error=False)),
    db: Session = Depends(get_db)
) -> Optional[User]:
    """Get current user if authenticated, otherwise return None"""
    if not credentials:
        return None
    
    try:
        token = credentials.credentials
        email = get_email_from_token(token)
        if not email:
            return None
        
        user = get_user_by_email_from_db(email, db)
        return user
    except Exception:
        return None


def require_role(allowed_roles: List[str]):
    """Dependency factory to require specific roles"""
    async def role_checker(
        credentials: HTTPAuthorizationCredentials = Depends(security),
        db: Session = Depends(get_db)
    ) -> User:
        _debug_log("B", "dependencies.py:require_role", "Role check started", {"allowed_roles": allowed_roles})
        
        token = credentials.credentials
        _debug_log("B", "dependencies.py:require_role", "Token received", {"token_length": len(token), "token_preview": token[:30] + "..."})
        
        email = get_email_from_token(token)
        _debug_log("B", "dependencies.py:require_role", "Email from token", {"email": email, "found": email is not None})
        
        if not email:
            _debug_log("B", "dependencies.py:require_role", "No email in token - raising 401", {})
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        user = get_user_by_email_from_db(email, db)
        _debug_log("B", "dependencies.py:require_role", "User lookup by email", {"email": email, "user_found": user is not None, "user_roles": user.roles if user else None})
        
        if not user:
            _debug_log("B", "dependencies.py:require_role", "User not found - raising 401", {"email": email})
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        _debug_log("B", "dependencies.py:require_role", "Checking user roles", {"user_roles": user.roles, "allowed_roles": allowed_roles, "roles_match": user.roles in allowed_roles})
        
        if user.roles not in allowed_roles:
            _debug_log("B", "dependencies.py:require_role", "Role mismatch - raising 403", {"user_roles": user.roles, "allowed_roles": allowed_roles})
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required roles: {', '.join(allowed_roles)}"
            )
        
        _debug_log("B", "dependencies.py:require_role", "Role check passed", {"user_id": user.id, "user_email": user.email, "user_roles": user.roles})
        return user
    
    return role_checker


# Convenience dependencies
require_admin = require_role(["admin"])
require_user_or_admin = require_role(["user", "admin"])


async def get_current_user_email(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(HTTPBearer(auto_error=False)),
) -> Optional[str]:
    """Get current user email if authenticated, otherwise return None"""
    if not credentials:
        return None
    
    try:
        token = credentials.credentials
        email = get_email_from_token(token)
        return email
    except Exception:
        return None
