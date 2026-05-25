from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class Address(Base):
    __tablename__ = "addresss"
    __table_args__ = {"extend_existing": True}
    
    addressId = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String(255), ForeignKey("users.email", ondelete="CASCADE"), nullable=False, index=True)
    fullName = Column(String(255), nullable=False)
    phoneNumber = Column(String(12), nullable=False)
    city = Column(String(45), nullable=False)
    tower = Column(String(45), nullable=False)
    villages = Column(String(255), nullable=False)
    is_default = Column(Boolean, default=False)
    
    # Relationships
    user = relationship("User", back_populates="addresses")
