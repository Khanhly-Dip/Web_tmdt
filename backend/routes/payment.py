from fastapi import APIRouter, Depends, HTTPException, status, Request, Query
from sqlalchemy.orm import Session
from schemas import PaymentRequest, PaymentResponse
from database import get_db
from services.order_service import OrderService, PaymentService
from services.payment_service import VNPayService, MomoService
from utils import get_user_id_from_token
from decimal import Decimal

router = APIRouter(prefix="/api/payments", tags=["payments"])

def get_current_user_id(token: str = None) -> int:
    """Get current user ID from token"""
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    user_id = get_user_id_from_token(token)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )
    
    return user_id

@router.post("/orders/{order_id}/payment-url")
def get_payment_url(
    order_id: int,
    payment_request: PaymentRequest,
    request: Request,
    token: str = None,
    db: Session = Depends(get_db)
):
    """Get payment gateway URL"""
    user_id = get_current_user_id(token)
    
    # Verify order exists and belongs to user
    order = OrderService.get_order_by_id(db, order_id)
    if not order or order.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Create payment record
    payment = PaymentService.create_payment(
        db,
        order_id,
        payment_request.amount,
        payment_request.payment_method
    )
    
    try:
        ip_addr = request.client.host if request.client else "127.0.0.1"
        description = f"Payment for order {order_id}"
        
        if payment_request.payment_method.lower() == "vnpay":
            payment_url = VNPayService.create_payment_url(
                order_id,
                payment_request.amount,
                description,
                ip_addr
            )
            return {
                "payment_id": payment.id,
                "payment_method": "vnpay",
                "payment_url": payment_url
            }
        
        elif payment_request.payment_method.lower() == "momo":
            result = MomoService.create_payment_url(
                order_id,
                payment_request.amount,
                description
            )
            
            if "error" in result:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail=result.get("error")
                )
            
            return {
                "payment_id": payment.id,
                "payment_method": "momo",
                "payment_url": result.get("payUrl", ""),
                "request_id": result.get("requestId", "")
            }
        
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid payment method"
            )
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/orders/{order_id}")
def get_payment_status(
    order_id: int,
    token: str = None,
    db: Session = Depends(get_db)
):
    """Get payment status for order"""
    user_id = get_current_user_id(token)
    
    # Verify order exists and belongs to user
    order = OrderService.get_order_by_id(db, order_id)
    if not order or order.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    payment = PaymentService.get_payment_by_order_id(db, order_id)
    
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    return {
        "id": payment.id,
        "order_id": payment.order_id,
        "amount": payment.amount,
        "payment_method": payment.payment_method,
        "status": payment.status,
        "created_at": payment.created_at,
        "updated_at": payment.updated_at
    }

@router.post("/vnpay/callback")
async def vnpay_callback(
    request: Request,
    db: Session = Depends(get_db)
):
    """Handle VNPay callback"""
    try:
        data = await request.json()
        
        # Verify signature
        if not VNPayService.verify_vnpay_response(data):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid signature"
            )
        
        order_id = int(data.get("vnp_TxnRef"))
        result_code = data.get("vnp_ResponseCode")
        transaction_no = data.get("vnp_TransactionNo")
        
        # Update payment status
        payment = PaymentService.get_payment_by_order_id(db, order_id)
        
        if result_code == "00":  # Success
            PaymentService.confirm_payment(db, order_id)
            return {"status": "success", "message": "Payment confirmed"}
        else:
            PaymentService.update_payment_status(
                db,
                payment.id,
                "failed",
                transaction_no
            )
            return {"status": "failed", "message": "Payment failed"}
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/momo/callback")
async def momo_callback(
    request: Request,
    db: Session = Depends(get_db)
):
    """Handle Momo callback"""
    try:
        data = await request.json()
        
        # Verify signature (simplified - implement full verification in production)
        order_id = int(data.get("orderId"))
        result_code = int(data.get("resultCode", -1))
        
        # Update payment status
        payment = PaymentService.get_payment_by_order_id(db, order_id)
        
        if result_code == 0:  # Success
            PaymentService.confirm_payment(db, order_id)
            return {"status": "success", "message": "Payment confirmed"}
        else:
            PaymentService.update_payment_status(
                db,
                payment.id,
                "failed",
                data.get("transId")
            )
            return {"status": "failed", "message": "Payment failed"}
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
