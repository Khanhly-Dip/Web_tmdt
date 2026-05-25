from sqlalchemy.orm import Session
from models import Order, OrderItem, Cart, Product, Payment, Address
from models.order import OrderStatus, PaymentStatus
from schemas import OrderCreate
from typing import List, Optional
from decimal import Decimal
import uuid

class OrderService:
    @staticmethod
    def create_order(db: Session, email: str, order_data: OrderCreate, payment_method: str = "COD") -> Order | None:
        """Create order from cart"""
        # Get cart items
        cart_items = db.query(Cart).filter(Cart.email == email).all()
        
        if not cart_items:
            return None
        
        # Get address if provided
        address_id = order_data.address_id
        if address_id:
            address = db.query(Address).filter(
                Address.addressId == address_id,
                Address.email == email
            ).first()
            if not address:
                raise ValueError("Address not found")
        
        # Calculate totals with discount
        total_quality = sum(item.cartsQuality for item in cart_items)
        
        # Calculate original price and discount
        original_total = 0
        discount_total = 0
        
        for cart_item in cart_items:
            product = db.query(Product).filter(Product.productId == cart_item.productId).first()
            if product:
                product_price = int(product.productPrice)
                discount_percent = product.productDiscount or 0
                
                original_total += product_price * cart_item.cartsQuality
                discount_amount = product_price * discount_percent // 100
                discount_total += discount_amount * cart_item.cartsQuality
        
        total_price = original_total - discount_total
        
        # Generate order ID
        order_id = str(uuid.uuid4())[:8].upper()
        
        # Create order
        order = Order(
            orderId=order_id,
            email=email,
            addressId=address_id,
            totalQuality=total_quality,
            total_Money_Dis=original_total,
            total_Pay=total_price,
            orderStatus=OrderStatus.PENDING,
            Payment=payment_method
        )
        db.add(order)
        db.flush()
        
        # Create order items from cart
        for cart_item in cart_items:
            product = db.query(Product).filter(Product.productId == cart_item.productId).first()
            if product:
                order_item = OrderItem(
                    orderId=order_id,
                    productId=cart_item.productId,
                    productPrice=product.productPrice,
                    productQuantity=cart_item.cartsQuality,
                    productDiscount=product.productDiscount or 0
                )
                db.add(order_item)
        
        # Clear cart
        db.query(Cart).filter(Cart.email == email).delete()
        
        db.commit()
        db.refresh(order)
        return order
    
    @staticmethod
    def get_order_by_id(db: Session, order_id: str) -> Order | None:
        """Get order by ID"""
        return db.query(Order).filter(Order.orderId == order_id).first()
    
    @staticmethod
    def get_user_orders(db: Session, email: str, skip: int = 0, limit: int = 20) -> tuple[List[Order], int]:
        """Get user's orders"""
        query = db.query(Order).filter(Order.email == email).order_by(Order.time_Update.desc())
        total = query.count()
        orders = query.offset(skip).limit(limit).all()
        return orders, total
    
    @staticmethod
    def update_order_status(db: Session, order_id: str, status: str) -> Order | None:
        """Update order status"""
        order = OrderService.get_order_by_id(db, order_id)
        if not order:
            return None
        
        order.orderStatus = status
        db.commit()
        db.refresh(order)
        return order
    
    @staticmethod
    def cancel_order(db: Session, order_id: str) -> Order | None:
        """Cancel order"""
        return OrderService.update_order_status(db, order_id, OrderStatus.CANCELLED)

class PaymentService:
    @staticmethod
    def create_payment(
        db: Session,
        order_id: str,
        amount: Decimal,
        payment_method: str
    ) -> Payment:
        """Create payment record"""
        payment = Payment(
            order_id=order_id,
            amount=amount,
            payment_method=payment_method,
            status=PaymentStatus.PENDING
        )
        db.add(payment)
        db.commit()
        db.refresh(payment)
        return payment
    
    @staticmethod
    def get_payment_by_order_id(db: Session, order_id: str) -> Payment | None:
        """Get payment by order ID"""
        return db.query(Payment).filter(Payment.order_id == order_id).first()
    
    @staticmethod
    def update_payment_status(
        db: Session,
        payment_id: int,
        status: str,
        transaction_code: Optional[str] = None
    ) -> Payment | None:
        """Update payment status"""
        payment = db.query(Payment).filter(Payment.id == payment_id).first()
        if not payment:
            return None
        
        payment.status = status
        if transaction_code:
            payment.transaction_code = transaction_code
        
        db.commit()
        db.refresh(payment)
        return payment
    
    @staticmethod
    def confirm_payment(db: Session, order_id: str) -> bool:
        """Confirm payment and update order status"""
        payment = PaymentService.get_payment_by_order_id(db, order_id)
        if not payment:
            return False
        
        payment.status = PaymentStatus.COMPLETED
        
        order = db.query(Order).filter(Order.orderId == order_id).first()
        if order:
            order.orderStatus = OrderStatus.CONFIRMED
        
        db.commit()
        return True
