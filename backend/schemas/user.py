from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional
import re

def validate_email(v: str) -> str:
    """Validate email format"""
    if not v or not isinstance(v, str):
        raise ValueError('Email is required')
    # Simple email pattern
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(pattern, v.strip()):
        raise ValueError('Invalid email format')
    return v.strip().lower()

class UserBase(BaseModel):
    email: str = Field(..., min_length=1)
    full_name: str = Field(..., min_length=1, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = None
    
    _normalize_email = field_validator('email', mode='before')(validate_email)

class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=255)
    role: Optional[str] = Field("user", description="User role: 'user' or 'admin'")

class UserLogin(BaseModel):
    email: str = Field(..., min_length=1)
    password: str
    
    @field_validator('email', mode='before')
    @classmethod
    def validate_login_email(cls, v):
        return validate_email(v)

class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=1, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = None
    role: Optional[str] = Field(None, description="User role: 'user' or 'admin'")

class UserResponse(UserBase):
    id: int
    roles: str = "user"
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
        populate_by_name = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
