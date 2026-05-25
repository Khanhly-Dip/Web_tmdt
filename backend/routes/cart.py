from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional, Union
from decimal import Decimal
from database import get_db
from services.cart_service import CartService
from utils.dependencies import get_current_user
from models.user import User

router = APIRouter(prefix="/api/cart", tags=["cart"])

class CartItemCreate(BaseModel):
    product_id: str
    quantity: int = Field(..., gt=0)

class CartItemUpdate(BaseModel):
    quantity: int = Field(..., gt=0)

class CartItemResponse(BaseModel):
    cartId: int
    product_id: str
    cartsQuality: int
    cartPrice: str
    productName: str
    productPrice: str
    productImage: Optional[str]
    productDiscount: int = 0

class CartSummary(BaseModel):
    items: list[CartItemResponse]
    total_items: int
    original_price: int
    total_discount: int
    total_price: int

@router.get("", response_model=CartSummary)
def get_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's cart"""
    try:
        cart_items = CartService.get_cart_items(db, current_user.email)
        total_items, _ = CartService.get_cart_total(db, current_user.email)
        
        original_price = 0
        total_discount = 0
        
        items = []
        for cart_item in cart_items:
            product = cart_item.product
            product_price = int(product.productPrice)
            discount = product.productDiscount or 0
            
            original_price += product_price * cart_item.cartsQuality
            total_discount += (product_price * discount // 100) * cart_item.cartsQuality
            
            items.append({
                "cartId": cart_item.cartId,
                "product_id": cart_item.productId,
                "cartsQuality": cart_item.cartsQuality,
                "cartPrice": cart_item.cartPrice,
                "productName": product.productName,
                "productPrice": str(product_price),
                "productImage": product.productImage,
                "productDiscount": discount
            })
        
        total_price = original_price - total_discount
        
        return {
            "items": items,
            "total_items": total_items,
            "original_price": original_price,
            "total_discount": total_discount,
            "total_price": total_price
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("", response_model=CartItemResponse)
def add_to_cart(
    item: CartItemCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add item to cart"""
    try:
        cart_item = CartService.add_to_cart(
            db, current_user.email, item.product_id, item.quantity
        )
        
        return {
            "cartId": cart_item.cartId,
            "product_id": cart_item.productId,
            "cartsQuality": cart_item.cartsQuality,
            "cartPrice": cart_item.cartPrice,
            "productName": cart_item.product.productName,
            "productPrice": str(cart_item.product.productPrice),
            "productImage": cart_item.product.productImage
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.put("/{product_id}", response_model=CartItemResponse)
def update_cart_item(
    product_id: str,
    item: CartItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update cart item quantity"""
    cart_item = CartService.update_cart_item(db, current_user.email, product_id, item.quantity)
    if not cart_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found in cart"
        )
    
    return {
        "cartId": cart_item.cartId,
        "product_id": cart_item.productId,
        "cartsQuality": cart_item.cartsQuality,
        "cartPrice": cart_item.cartPrice,
        "productName": cart_item.product.productName,
        "productPrice": str(cart_item.product.productPrice),
        "productImage": cart_item.product.productImage
    }

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_cart(
    product_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove item from cart"""
    success = CartService.remove_from_cart(db, current_user.email, product_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found in cart"
        )
    
    return None

@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def clear_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Clear entire cart"""
    CartService.clear_cart(db, current_user.email)
    return None
