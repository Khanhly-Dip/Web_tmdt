import hashlib
import requests
from config import get_settings
from decimal import Decimal
from typing import Optional, Dict

settings = get_settings()

class VNPayService:
    @staticmethod
    def create_payment_url(
        order_id: int,
        amount: Decimal,
        description: str,
        ipaddr: str
    ) -> str:
        """Generate VNPay payment URL"""
        
        vnp_url = "https://sandbox.vnpayment.vn/paygate"
        vnp_api = "https://api.sandbox.vnpayment.vn/merchant_webapi/api/transaction"
        
        # Convert amount to VND (remove decimals)
        amount_vnd = int(amount * 100)
        
        vnp_params = {
            "vnp_Version": "2.1.0",
            "vnp_Command": "pay",
            "vnp_TmnCode": settings.VNPAY_TMN_CODE,
            "vnp_Locale": "vn",
            "vnp_CurrCode": "VND",
            "vnp_TxnRef": str(order_id),
            "vnp_OrderInfo": description,
            "vnp_OrderType": "other",
            "vnp_Amount": str(amount_vnd),
            "vnp_ReturnUrl": settings.VNPAY_RETURN_URL,
            "vnp_IpAddr": ipaddr,
        }
        
        # Sort parameters
        sorted_params = sorted(vnp_params.items())
        query_string = "&".join([f"{k}={v}" for k, v in sorted_params])
        
        # Create checksum
        checksum = hashlib.sha512(
            (settings.VNPAY_HASH_SECRET + query_string).encode()
        ).hexdigest()
        
        vnp_params["vnp_SecureHash"] = checksum
        
        # Build final URL
        query_string = "&".join([f"{k}={v}" for k, v in sorted(vnp_params.items())])
        payment_url = f"{vnp_url}?{query_string}"
        
        return payment_url
    
    @staticmethod
    def verify_vnpay_response(response_data: Dict) -> bool:
        """Verify VNPay callback response"""
        try:
            # Get secure hash from response
            vnp_secure_hash = response_data.get("vnp_SecureHash")
            
            # Remove secure hash from dict for verification
            response_copy = response_data.copy()
            del response_copy["vnp_SecureHash"]
            
            # Sort and create query string
            sorted_data = sorted(response_copy.items())
            query_string = "&".join([f"{k}={v}" for k, v in sorted_data])
            
            # Verify checksum
            checksum = hashlib.sha512(
                (settings.VNPAY_HASH_SECRET + query_string).encode()
            ).hexdigest()
            
            return checksum == vnp_secure_hash
        except Exception:
            return False

class MomoService:
    @staticmethod
    def create_payment_url(
        order_id: int,
        amount: Decimal,
        description: str
    ) -> Dict:
        """Generate Momo payment request"""
        
        import uuid
        import json
        
        endpoint = "https://test-payment.momo.vn/v3/gateway/transaction/init"
        
        request_id = str(uuid.uuid4())
        request_type = "PAY_WITH_METHOD"
        order_label = f"Order_{order_id}"
        
        raw_signature = f"accessKey={settings.MOMO_ACCESS_KEY}&amount={int(amount)}&extraData=&ipnUrl=&orderId={order_id}&orderInfo={description}&partnerCode={settings.MOMO_PARTNER_CODE}&redirectUrl={settings.MOMO_RETURN_URL}&requestId={request_id}&requestType={request_type}"
        
        signature = hashlib.sha256(
            (raw_signature + settings.MOMO_SECRET_KEY).encode()
        ).hexdigest()
        
        payload = {
            "partnerCode": settings.MOMO_PARTNER_CODE,
            "partnerName": "Momo Fashion Store",
            "partnerUserId": "MomoFashion",
            "orderId": str(order_id),
            "requestId": request_id,
            "amount": int(amount),
            "orderInfo": description,
            "redirectUrl": settings.MOMO_RETURN_URL,
            "ipnUrl": settings.MOMO_RETURN_URL,
            "lang": "vi",
            "requestType": request_type,
            "signature": signature
        }
        
        try:
            response = requests.post(
                endpoint,
                json=payload,
                headers={"Content-Type": "application/json"}
            )
            return response.json()
        except Exception as e:
            return {"error": str(e)}
    
    @staticmethod
    def verify_momo_signature(response_data: Dict, signature: str) -> bool:
        """Verify Momo callback signature"""
        try:
            raw_signature = f"amount={response_data.get('amount')}&extraData={response_data.get('extraData', '')}&message={response_data.get('message', '')}&orderId={response_data.get('orderId')}&orderInfo={response_data.get('orderInfo', '')}&orderType={response_data.get('orderType', '')}&partnerCode={response_data.get('partnerCode')}&payType={response_data.get('payType', '')}&requestId={response_data.get('requestId')}&responseTime={response_data.get('responseTime')}&resultCode={response_data.get('resultCode')}&transId={response_data.get('transId', '')}"
            
            computed_signature = hashlib.sha256(
                (raw_signature + settings.MOMO_SECRET_KEY).encode()
            ).hexdigest()
            
            return computed_signature == signature
        except Exception:
            return False
