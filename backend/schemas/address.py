from pydantic import BaseModel, Field
from typing import Optional, List

class AddressBase(BaseModel):
    fullName: str = Field(..., min_length=2, max_length=255)
    phoneNumber: str = Field(..., min_length=10, max_length=12)
    city: str = Field(..., min_length=1, max_length=45)
    tower: str = Field(..., min_length=1, max_length=45)
    villages: str = Field(..., min_length=5, max_length=255)

class AddressCreate(AddressBase):
    is_default: bool = False

class AddressUpdate(BaseModel):
    fullName: Optional[str] = Field(None, min_length=2, max_length=255)
    phoneNumber: Optional[str] = Field(None, min_length=10, max_length=12)
    city: Optional[str] = Field(None, max_length=45)
    tower: Optional[str] = Field(None, max_length=45)
    villages: Optional[str] = Field(None, max_length=255)
    is_default: Optional[bool] = None

class AddressResponse(BaseModel):
    addressId: int
    email: str
    fullName: str
    phoneNumber: str
    city: str
    tower: str
    villages: str
    is_default: bool
    
    class Config:
        from_attributes = True

class AddressSummary(BaseModel):
    addresses: List[AddressResponse]
    default_id: Optional[int] = None
