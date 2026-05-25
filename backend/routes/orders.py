from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from services.order_service import OrderService, PaymentService
from utils.dependencies import get_current_user
from models.user import User
from decimal import Decimal

router = APIRouter(prefix="/api/orders", tags=["orders"])

def get_order_response(order, db: Session = None, include_details: bool = False):
    """Format order response"""
    response = {
        "id": order.orderId,
        "email": order.email,
        "addressId": order.addressId,
        "totalQuality": order.totalQuality,
        "total_Money_Dis": float(order.total_Money_Dis) if order.total_Money_Dis else 0,
        "total_Pay": float(order.total_Pay) if order.total_Pay else 0,
        "orderStatus": order.orderStatus,
        "payment": order.Payment,
        "created_at": order.time_Update.isoformat() if order.time_Update else None
    }
    
    if include_details and db:
        # Include order items
        items = []
        for item in order.items:
            items.append({
                "id": item.id,
                "productId": item.productId,
                "productPrice": float(item.productPrice) if item.productPrice else 0,
                "productQuantity": item.productQuantity,
                "productDiscount": item.productDiscount or 0,
                "productName": item.product.productName if item.product else None,
                "productImage": item.product.productImage if item.product else None
            })
        response["items"] = items
        
        # Include payment info
        if order.payment:
            response["payment_info"] = {
                "id": order.payment.id,
                "amount": float(order.payment.amount) if order.payment.amount else 0,
                "payment_method": order.payment.payment_method,
                "transaction_code": order.payment.transaction_code,
                "status": order.payment.status,
                "created_at": order.payment.created_at.isoformat() if order.payment.created_at else None
            }
        
        # Include shipping address
        if order.addressId:
            from models import Address
            address = db.query(Address).filter(Address.addressId == order.addressId).first()
            if address:
                response["shipping_address"] = {
                    "fullName": address.fullName,
                    "phoneNumber": address.phoneNumber,
                    "city": address.city,
                    "tower": address.tower,
                    "villages": address.villages
                }
    
    return response

def get_user_from_token(token: str, db: Session):
    """Helper to get user from token"""
    from utils.jwt_handler import verify_token, get_email_from_token, get_user_id_from_token
    from services.user_service import UserService
    
    # Try email first
    email = get_email_from_token(token)
    if email:
        user = UserService.get_user_by_email(db, email)
        if user:
            return user
    
    # Try user ID
    user_id = get_user_id_from_token(token)
    if user_id:
        user = UserService.get_user_by_id(db, user_id)
        if user:
            return user
    
    return None

@router.post("", status_code=status.HTTP_201_CREATED)
def create_order(
    order_data: dict,
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Create order from cart"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    token = authorization.replace("Bearer ", "")
    current_user = get_user_from_token(token, db)
    if not current_user:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    address_id = order_data.get("address_id")
    payment_method = order_data.get("payment_method", "COD")
    
    try:
        order = OrderService.create_order(db, current_user.email, type('obj', (object,), {'address_id': address_id, 'shipping_address': None})(), payment_method)
        
        if not order:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cart is empty"
            )
        
        return {
            "id": order.orderId,
            "message": "Order created successfully"
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("")
def get_orders(
    authorization: str = Header(None),
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """Get user's orders"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    token = authorization.replace("Bearer ", "")
    current_user = get_user_from_token(token, db)
    if not current_user:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    try:
        orders, total = OrderService.get_user_orders(db, current_user.email, skip, limit)
        
        return {
            "items": [get_order_response(order, db) for order in orders],
            "total": total,
            "skip": skip,
            "limit": limit
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/{order_id}")
def get_order(
    order_id: str,
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get order details with all information"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    token = authorization.replace("Bearer ", "")
    current_user = get_user_from_token(token, db)
    if not current_user:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    order = OrderService.get_order_by_id(db, order_id)
    
    if not order or order.email != current_user.email:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    return get_order_response(order, db, include_details=True)

@router.post("/{order_id}/cancel")
def cancel_order(
    order_id: str,
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Cancel order"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    token = authorization.replace("Bearer ", "")
    current_user = get_user_from_token(token, db)
    if not current_user:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    order = OrderService.get_order_by_id(db, order_id)
    
    if not order or order.email != current_user.email:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    order = OrderService.cancel_order(db, order_id)
    return get_order_response(order, db)
