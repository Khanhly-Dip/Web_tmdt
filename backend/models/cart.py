from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class Cart(Base):
    __tablename__ = "carts"
    __table_args__ = {"extend_existing": True}
    
    cartId = Column(Integer, primary_key=True, autoincrement=True)
    cartsQuality = Column(Integer, default=1, nullable=False)
    cartPrice = Column(String(45), nullable=False)
    productId = Column(String(15), ForeignKey("products.productId", ondelete="CASCADE"), nullable=False)
    email = Column(String(255), ForeignKey("users.email", ondelete="CASCADE"), nullable=False, index=True)
    
    # Relationships
    product = relationship("Product", back_populates="cart_items")
    user = relationship("User", back_populates="cart_items")
