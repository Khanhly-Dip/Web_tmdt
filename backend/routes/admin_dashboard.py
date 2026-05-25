from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from database import get_db
from utils.dependencies import require_admin
from models.user import User
from models.order import Order, OrderStatus
from models.product import Product
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/admin", tags=["admin-dashboard"])


def get_date_range(period: str):
    """Get date range based on period"""
    now = datetime.now()
    if period == "week":
        return now - timedelta(days=7)
    elif period == "month":
        return now - timedelta(days=30)
    elif period == "quarter":
        return now - timedelta(days=90)
    elif period == "year":
        return now - timedelta(days=365)
    return now - timedelta(days=30)


@router.get("/dashboard/stats")
def get_dashboard_stats(
    period: str = Query("month"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Get dashboard statistics"""
    try:
        start_date = get_date_range(period)

        # User stats
        total_users = db.query(func.count(User.id)).scalar() or 0
        new_users = db.query(func.count(User.id)).filter(
            User.created_at >= start_date
        ).scalar() or 0

        # Product stats
        total_products = db.query(func.count(Product.productId)).scalar() or 0

        # Order stats - use orderStatus instead of status
        total_orders = db.query(func.count(Order.orderId)).scalar() or 0
        pending_orders = db.query(func.count(Order.orderId)).filter(
            Order.orderStatus == OrderStatus.PENDING.value
        ).scalar() or 0

        new_orders = db.query(func.count(Order.orderId)).filter(
            Order.time_Update >= start_date
        ).scalar() or 0

        # Revenue stats - use total_Pay instead of total_price
        delivered_orders = db.query(Order).filter(
            Order.orderStatus == OrderStatus.DELIVERED.value
        ).all()
        total_revenue = sum(float(o.total_Pay) if o.total_Pay else 0 for o in delivered_orders)

        period_orders = db.query(Order).filter(
            Order.orderStatus == OrderStatus.DELIVERED.value,
            Order.time_Update >= start_date
        ).all()
        period_revenue = sum(float(o.total_Pay) if o.total_Pay else 0 for o in period_orders)

        previous_period = start_date - (datetime.now() - start_date)
        previous_orders = db.query(Order).filter(
            Order.orderStatus == OrderStatus.DELIVERED.value,
            Order.time_Update >= previous_period,
            Order.time_Update < start_date
        ).all()
        previous_revenue = sum(float(o.total_Pay) if o.total_Pay else 0 for o in previous_orders)

        # Calculate growth percentages
        users_growth = ((new_users / max(total_users - new_users, 1)) * 100) if total_users > new_users else 0
        orders_growth = ((new_orders / max(total_orders - new_orders, 1)) * 100) if total_orders > new_orders else 0
        revenue_growth = ((period_revenue - previous_revenue) / max(previous_revenue, 1)) * 100 if previous_revenue > 0 else 0

        return {
            "totalUsers": total_users,
            "totalProducts": total_products,
            "totalOrders": total_orders,
            "totalRevenue": total_revenue,
            "pendingOrders": pending_orders,
            "periodRevenue": period_revenue,
            "usersGrowth": round(users_growth, 1),
            "ordersGrowth": round(orders_growth, 1),
            "revenueGrowth": round(revenue_growth, 1),
        }
    except Exception as e:
        logger.error(f"Error getting dashboard stats: {e}")
        return {
            "totalUsers": 0,
            "totalProducts": 0,
            "totalOrders": 0,
            "totalRevenue": 0,
            "pendingOrders": 0,
            "periodRevenue": 0,
            "usersGrowth": 0,
            "ordersGrowth": 0,
            "revenueGrowth": 0,
        }


@router.get("/dashboard/chart")
def get_revenue_chart(
    period: str = Query("month"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Get revenue chart data"""
    try:
        start_date = get_date_range(period)
        now = datetime.now()

        # Get daily revenue for the period
        from sqlalchemy import extract

        results = db.query(
            func.date(Order.time_Update).label('date'),
            func.sum(Order.total_Pay).label('revenue'),
            func.count(Order.orderId).label('orders')
        ).filter(
            Order.orderStatus == OrderStatus.DELIVERED.value,
            Order.time_Update >= start_date
        ).group_by(
            func.date(Order.time_Update)
        ).all()

        chart_data = [
            {
                "date": str(r.date),
                "revenue": float(r.revenue or 0),
                "orders": r.orders
            }
            for r in results
        ]

        return {"data": chart_data}
    except Exception as e:
        logger.error(f"Error getting revenue chart: {e}")
        return {"data": []}
