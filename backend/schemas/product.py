from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List, Union
from decimal import Decimal

class CategoryBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None

class CategoryCreate(CategoryBase):
    pass

class CategoryResponse(CategoryBase):
    id: Union[int, str]
    created_at: datetime
    
    class Config:
        from_attributes = True

class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    price: Decimal = Field(..., gt=0)
    quantity: int = Field(default=0, ge=0)
    category_id: int
    image_url: Optional[str] = Field(None, max_length=500)

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    price: Optional[Decimal] = Field(None, gt=0)
    quantity: Optional[int] = Field(None, ge=0)
    category_id: Optional[int] = None
    image_url: Optional[str] = Field(None, max_length=500)

class ProductResponse(ProductBase):
    id: Union[int, str]
    created_at: datetime
    updated_at: datetime
    category: CategoryResponse
    
    class Config:
        from_attributes = True

class ProductListResponse(BaseModel):
    id: Union[int, str]
    name: str
    price: Decimal
    image_url: Optional[str]
    category: CategoryResponse
    
    class Config:
        from_attributes = True

# ---- Public response models (support both schemas) ----
class PublicCategory(BaseModel):
    id: Union[int, str]
    name: str
    description: Optional[str] = None

class PublicProductList(BaseModel):
    id: Union[int, str]
    name: str
    price: Decimal
    image_url: Optional[str] = None
    color: Optional[str] = None
    discount: int = 0
    category: PublicCategory

class PublicProductDetail(BaseModel):
    id: Union[int, str]
    name: str
    description: Optional[str] = None
    price: Decimal
    quantity: int = 0
    image_url: Optional[str] = None
    color: Optional[str] = None
    discount: int = 0
    category: PublicCategory
    created_at: Optional[datetime] = None
