from sqlalchemy import Column, Integer, String, Text, Numeric, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class Category(Base):
    __tablename__ = "categorys"
    __table_args__ = {"extend_existing": True}

    CategoryId = Column(String(10), primary_key=True, index=True)
    CategoryName = Column(String(45), nullable=False)

    # Relationships
    products = relationship("Product", back_populates="category", foreign_keys="[Product.CategoryId]")


class Product(Base):
    __tablename__ = "products"
    __table_args__ = {"extend_existing": True}

    productId = Column(String(15), primary_key=True, index=True)
    productName = Column(String(300), nullable=False)
    CategoryId = Column(String(10), ForeignKey("categorys.CategoryId"), nullable=False, index=True)
    productPrice = Column(Numeric(12, 0), nullable=False)
    productColor = Column(String(45))
    productImage = Column(String(255))
    productDetail = Column(String(800))
    productNumber = Column(Integer, default=0)
    productDiscount = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    category = relationship("Category", back_populates="products", foreign_keys=[CategoryId])
    cart_items = relationship("Cart", back_populates="product", cascade="all, delete-orphan")
    order_items = relationship("OrderItem", back_populates="product")
