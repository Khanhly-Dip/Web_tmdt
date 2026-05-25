from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from database import get_db
from utils.dependencies import require_admin
from models.user import User
from models.order import Order, OrderItem, OrderStatus, Payment, PaymentStatus
from models.address import Address
from models.product import Product
from typing import List, Optional
from decimal import Decimal
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/admin/orders", tags=["admin-orders"])

STATUS_CONFIG = {
    "pending": "Chờ xác nhận",
    "confirmed": "Đã xác nhận",
    "paid": "Đã thanh toán",
    "shipping": "Đang giao hàng",
    "delivered": "Đã giao hàng",
    "cancelled": "Đã hủy",
}


@router.get("")
def get_all_orders(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    status_filter: Optional[str] = Query(None, alias="status"),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Get all orders (admin only)"""
    try:
        query = db.query(Order).order_by(Order.time_Update.desc())

        if status_filter and status_filter != 'all':
            query = query.filter(Order.orderStatus == status_filter)

        if search:
            query = query.filter(
                (Order.orderId.contains(search)) |
                (Order.email.contains(search))
            )

        total = query.count()
        orders = query.offset(skip).limit(limit).all()

        order_list = []
        for order in orders:
            # Get user
            user = db.query(User).filter(User.email == order.email).first()
            user_name = user.full_name if user else order.email.split('@')[0]

            # Get address info
            address_info = None
            if order.addressId:
                address = db.query(Address).filter(Address.addressId == order.addressId).first()
                if address:
                    address_info = f"{address.villages}, {address.tower}, {address.city}"

            # Get payment info
            payment_info = None
            payment = db.query(Payment).filter(Payment.order_id == order.orderId).first()
            if payment:
                payment_info = {
                    "id": payment.id,
                    "method": payment.payment_method,
                    "status": payment.status,
                    "amount": float(payment.amount) if payment.amount else 0,
                    "transaction_code": payment.transaction_code,
                    "created_at": payment.created_at.isoformat() if payment.created_at else None,
                }

            order_list.append({
                "id": order.orderId,
                "email": order.email,
                "user_name": user_name,
                "user_phone": user.phone if user else None,
                "addressId": order.addressId,
                "shipping_address": address_info,
                "total_Money_Dis": float(order.total_Money_Dis) if order.total_Money_Dis else 0,
                "total_Pay": float(order.total_Pay) if order.total_Pay else 0,
                "orderStatus": order.orderStatus,
                "payment": payment_info,
                "payment_method": order.Payment,
                "totalQuality": order.totalQuality,
                "items_count": len(order.items) if order.items else 0,
                "created_at": order.time_Update.isoformat() if order.time_Update else None,
            })

        return {
            "orders": order_list,
            "total": total,
            "skip": skip,
            "limit": limit,
        }
    except Exception as e:
        logger.error(f"Error getting all orders: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{order_id}")
def get_order_detail(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Get order details (admin only)"""
    order = db.query(Order).options(
        joinedload(Order.items).joinedload(OrderItem.product),
        joinedload(Order.payment)
    ).filter(Order.orderId == order_id).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Get user
    user = db.query(User).filter(User.email == order.email).first()

    # Get address info
    address_info = None
    if order.addressId:
        address = db.query(Address).filter(Address.addressId == order.addressId).first()
        if address:
            address_info = {
                "fullName": address.fullName,
                "phoneNumber": address.phoneNumber,
                "city": address.city,
                "tower": address.tower,
                "villages": address.villages,
            }

    # Get items with product info
    items = []
    for item in order.items:
        product = db.query(Product).filter(Product.productId == item.productId).first() if not item.product else item.product
        items.append({
            "id": item.id,
            "productId": item.productId,
            "productName": product.productName if product else "Unknown",
            "productImage": product.productImage if product else None,
            "productPrice": float(item.productPrice) if item.productPrice else 0,
            "productQuantity": item.productQuantity,
            "productDiscount": item.productDiscount or 0,
        })

    # Calculate totals
    original_total = sum(float(item.productPrice) * item.productQuantity for item in order.items)
    discount_total = sum(
        float(item.productPrice) * item.productDiscount / 100 * item.productQuantity 
        for item in order.items
    )
    final_total = original_total - discount_total

    return {
        "id": order.orderId,
        "email": order.email,
        "user_name": user.full_name if user else order.email.split('@')[0],
        "user_email": order.email,
        "user_phone": user.phone if user else None,
        "addressId": order.addressId,
        "shipping_address": address_info,
        "total_Money_Dis": float(order.total_Money_Dis) if order.total_Money_Dis else original_total,
        "total_Pay": float(order.total_Pay) if order.total_Pay else final_total,
        "orderStatus": order.orderStatus,
        "payment_method": order.Payment,
        "items": items,
        "payment": order.payment,
        "totalQuality": order.totalQuality,
        "created_at": order.time_Update.isoformat() if order.time_Update else None,
    }


@router.put("/{order_id}/status")
def update_order_status(
    order_id: str,
    status_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Update order status (admin only)"""
    order = db.query(Order).filter(Order.orderId == order_id).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    new_status = status_data.get("status")
    if not new_status:
        raise HTTPException(status_code=400, detail="Status is required")

    try:
        OrderStatus(new_status)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid status")

    order.orderStatus = new_status
    db.commit()
    db.refresh(order)

    return {
        "id": order.orderId,
        "orderStatus": order.orderStatus,
        "message": "Order status updated successfully"
    }


@router.post("/{order_id}/confirm")
def confirm_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Confirm order (admin only)"""
    order = db.query(Order).filter(Order.orderId == order_id).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.orderStatus != OrderStatus.PENDING.value:
        raise HTTPException(status_code=400, detail="Order cannot be confirmed")

    order.orderStatus = OrderStatus.CONFIRMED.value
    db.commit()
    db.refresh(order)

    return {
        "id": order.orderId,
        "orderStatus": order.orderStatus,
        "message": "Order confirmed successfully"
    }


@router.post("/{order_id}/ship")
def ship_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Mark order as shipping (admin only)"""
    order = db.query(Order).filter(Order.orderId == order_id).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.orderStatus not in [OrderStatus.CONFIRMED.value, OrderStatus.PAID.value]:
        raise HTTPException(status_code=400, detail="Order must be confirmed or paid before shipping")

    order.orderStatus = OrderStatus.SHIPPING.value
    db.commit()
    db.refresh(order)

    return {
        "id": order.orderId,
        "orderStatus": order.orderStatus,
        "message": "Order marked as shipping"
    }


@router.post("/{order_id}/deliver")
def deliver_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Mark order as delivered (admin only)"""
    order = db.query(Order).filter(Order.orderId == order_id).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.orderStatus != OrderStatus.SHIPPING.value:
        raise HTTPException(status_code=400, detail="Order must be shipping before delivery")

    order.orderStatus = OrderStatus.DELIVERED.value
    db.commit()
    db.refresh(order)

    return {
        "id": order.orderId,
        "orderStatus": order.orderStatus,
        "message": "Order marked as delivered"
    }


@router.post("/{order_id}/cancel")
def cancel_order_admin(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Cancel order (admin only)"""
    order = db.query(Order).filter(Order.orderId == order_id).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.orderStatus in [OrderStatus.DELIVERED.value, OrderStatus.CANCELLED.value]:
        raise HTTPException(status_code=400, detail="Order cannot be cancelled")

    order.orderStatus = OrderStatus.CANCELLED.value
    db.commit()
    db.refresh(order)

    return {
        "id": order.orderId,
        "orderStatus": order.orderStatus,
        "message": "Order cancelled successfully"
    }


@router.get("/stats/summary")
def get_order_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Get order statistics (admin only)"""
    total = db.query(Order).count()
    pending = db.query(Order).filter(Order.orderStatus == OrderStatus.PENDING.value).count()
    confirmed = db.query(Order).filter(Order.orderStatus == OrderStatus.CONFIRMED.value).count()
    paid = db.query(Order).filter(Order.orderStatus == OrderStatus.PAID.value).count()
    shipping = db.query(Order).filter(Order.orderStatus == OrderStatus.SHIPPING.value).count()
    delivered = db.query(Order).filter(Order.orderStatus == OrderStatus.DELIVERED.value).count()
    cancelled = db.query(Order).filter(Order.orderStatus == OrderStatus.CANCELLED.value).count()

    # Calculate revenue from delivered orders
    delivered_orders = db.query(Order).filter(Order.orderStatus == OrderStatus.DELIVERED.value).all()
    revenue = sum(float(o.total_Pay) if o.total_Pay else 0 for o in delivered_orders)

    return {
        "total": total,
        "pending": pending,
        "confirmed": confirmed,
        "paid": paid,
        "shipping": shipping,
        "delivered": delivered,
        "cancelled": cancelled,
        "total_revenue": revenue,
    }
