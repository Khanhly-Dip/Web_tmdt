from sqlalchemy import Column, Integer, String, Text, Numeric, DateTime, Enum, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from enum import Enum as PyEnum
from database import Base

class OrderStatus(str, PyEnum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    PAID = "paid"
    SHIPPING = "shipping"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class Order(Base):
    __tablename__ = "orders"
    __table_args__ = {"extend_existing": True}
    
    orderId = Column(String(255), primary_key=True)
    email = Column(String(255), ForeignKey("users.email", ondelete="CASCADE"), nullable=False, index=True)
    addressId = Column(Integer, nullable=True)
    orderStatus = Column(String(45), default=OrderStatus.PENDING, index=True)
    totalQuality = Column(Integer, default=0)
    order_Discount = Column(Integer, default=0)
    total_Money_Dis = Column(Numeric(12, 0), default=0)
    Payment = Column(String(45), nullable=True)
    time_Update = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    total_Pay = Column(Numeric(13, 0), default=0)
    
    # Relationships
    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    payment = relationship("Payment", back_populates="order", uselist=False, cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = "order_items"
    __table_args__ = {"extend_existing": True}
    
    id = Column(Integer, primary_key=True, index=True)
    orderId = Column(String(255), ForeignKey("orders.orderId", ondelete="CASCADE"), nullable=False, index=True)
    productId = Column(String(15), ForeignKey("products.productId"), nullable=False)
    productPrice = Column(Numeric(12, 0), nullable=False)
    productQuantity = Column(Integer, nullable=False)
    productDiscount = Column(Integer, default=0)
    
    # Relationships
    order = relationship("Order", back_populates="items")
    product = relationship("Product", back_populates="order_items")

class PaymentMethod(str, PyEnum):
    VNPAY = "vnpay"
    MOMO = "momo"
    COD = "cod"

class PaymentStatus(str, PyEnum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

class Payment(Base):
    __tablename__ = "payments"
    __table_args__ = {"extend_existing": True}
    
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(String(255), ForeignKey("orders.orderId", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    amount = Column(Numeric(13, 0), nullable=False)
    payment_method = Column(String(45), nullable=False)
    transaction_code = Column(String(255))
    status = Column(String(45), default=PaymentStatus.PENDING, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    order = relationship("Order", back_populates="payment")
