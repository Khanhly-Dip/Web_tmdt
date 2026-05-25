from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List
from decimal import Decimal
from enum import Enum

class OrderStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    product_name: str
    quantity: int
    price: Decimal
    
    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    address_id: Optional[int] = None
    shipping_address: Optional[str] = None

class OrderResponse(BaseModel):
    id: int
    user_id: int
    total_price: Decimal
    status: OrderStatus
    shipping_address: str
    items: List[OrderItemResponse]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class OrderListResponse(BaseModel):
    id: int
    total_price: Decimal
    status: OrderStatus
    created_at: datetime
    
    class Config:
        from_attributes = True

class PaymentRequest(BaseModel):
    payment_method: str = Field(..., pattern="^(vnpay|momo|cod)$")
    amount: Decimal = Field(..., gt=0)

class PaymentResponse(BaseModel):
    id: int
    order_id: int
    amount: Decimal
    payment_method: str
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True
