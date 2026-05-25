from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from utils.dependencies import get_current_user
from models.user import User
from models import Address
from schemas.address import AddressCreate, AddressUpdate, AddressResponse, AddressSummary

router = APIRouter(prefix="/api/addresses", tags=["addresses"])

@router.get("", response_model=AddressSummary)
def get_addresses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all addresses for current user"""
    addresses = db.query(Address).filter(Address.email == current_user.email).all()
    default_id = next((addr.addressId for addr in addresses if addr.is_default), None)
    return {
        "addresses": addresses,
        "default_id": default_id
    }

@router.post("", response_model=AddressResponse, status_code=status.HTTP_201_CREATED)
def create_address(
    address_data: AddressCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create new address"""
    if address_data.is_default:
        db.query(Address).filter(Address.email == current_user.email).update({"is_default": False})
    
    address = Address(
        email=current_user.email,
        fullName=address_data.fullName,
        phoneNumber=address_data.phoneNumber,
        city=address_data.city,
        tower=address_data.tower,
        villages=address_data.villages,
        is_default=address_data.is_default
    )
    db.add(address)
    db.commit()
    db.refresh(address)
    return address

@router.put("/{address_id}", response_model=AddressResponse)
def update_address(
    address_id: int,
    address_data: AddressUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update address"""
    address = db.query(Address).filter(
        Address.addressId == address_id,
        Address.email == current_user.email
    ).first()
    
    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )
    
    if address_data.is_default:
        db.query(Address).filter(Address.email == current_user.email).update({"is_default": False})
    
    update_data = address_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(address, key, value)
    
    db.commit()
    db.refresh(address)
    return address

@router.delete("/{address_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_address(
    address_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete address"""
    address = db.query(Address).filter(
        Address.addressId == address_id,
        Address.email == current_user.email
    ).first()
    
    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )
    
    db.delete(address)
    db.commit()
    return None

@router.put("/{address_id}/default", response_model=AddressResponse)
def set_default_address(
    address_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Set address as default"""
    address = db.query(Address).filter(
        Address.addressId == address_id,
        Address.email == current_user.email
    ).first()
    
    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )
    
    db.query(Address).filter(Address.email == current_user.email).update({"is_default": False})
    address.is_default = True
    db.commit()
    db.refresh(address)
    return address
