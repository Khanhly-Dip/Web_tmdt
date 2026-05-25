from sqlalchemy.orm import Session, joinedload
from models import Cart, Product
from typing import List, Union

class CartService:
    @staticmethod
    def add_to_cart(db: Session, email: str, product_id: str, quantity: int) -> Cart:
        """Add item to cart or update quantity if exists"""
        # Check if product exists
        product = db.query(Product).filter(Product.productId == product_id).first()
        if not product:
            raise ValueError("Product not found")
        
        # Check if item already in cart
        cart_item = db.query(Cart).options(joinedload(Cart.product)).filter(
            Cart.email == email,
            Cart.productId == product_id
        ).first()
        
        if cart_item:
            # Update quantity
            cart_item.cartsQuality += quantity
            cart_item.cartPrice = str(int(product.productPrice) * cart_item.cartsQuality)
        else:
            # Create new cart item
            cart_item = Cart(
                email=email,
                productId=product_id,
                cartsQuality=quantity,
                cartPrice=str(int(product.productPrice) * quantity)
            )
            db.add(cart_item)
            db.flush()
            # Load product relationship
            cart_item = db.query(Cart).options(joinedload(Cart.product)).filter(
                Cart.cartId == cart_item.cartId
            ).first()
        
        db.commit()
        db.refresh(cart_item)
        return cart_item
    
    @staticmethod
    def get_cart_items(db: Session, email: str) -> List[Cart]:
        """Get all cart items for user"""
        return db.query(Cart).options(joinedload(Cart.product)).filter(Cart.email == email).all()
    
    @staticmethod
    def update_cart_item(db: Session, email: str, product_id: str, quantity: int) -> Cart | None:
        """Update cart item quantity"""
        cart_item = db.query(Cart).filter(
            Cart.email == email,
            Cart.productId == product_id
        ).first()
        
        if not cart_item:
            return None
        
        product = db.query(Product).filter(Product.productId == product_id).first()
        cart_item.cartsQuality = quantity
        cart_item.cartPrice = str(int(product.productPrice) * quantity)
        
        db.commit()
        db.refresh(cart_item)
        return cart_item
    
    @staticmethod
    def remove_from_cart(db: Session, email: str, product_id: str) -> bool:
        """Remove item from cart"""
        cart_item = db.query(Cart).filter(
            Cart.email == email,
            Cart.productId == product_id
        ).first()
        
        if not cart_item:
            return False
        
        db.delete(cart_item)
        db.commit()
        return True
    
    @staticmethod
    def clear_cart(db: Session, email: str) -> None:
        """Clear all items from cart"""
        db.query(Cart).filter(Cart.email == email).delete()
        db.commit()
    
    @staticmethod
    def get_cart_total(db: Session, email: str) -> tuple[int, int]:
        """Get total items and total price for cart"""
        cart_items = CartService.get_cart_items(db, email)
        
        total_items = sum(item.cartsQuality for item in cart_items)
        total_price = int(sum(int(item.cartPrice) for item in cart_items))
        
        return total_items, total_price
