from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from database import get_db
from services.chatbot_service import ChatbotService
from utils.dependencies import get_current_user_email


router = APIRouter(prefix="/api/chatbot", tags=["chatbot"])


class ChatMessage(BaseModel):
    message: str


class ChatProduct(BaseModel):
    id: str
    name: str
    price: int
    final_price: int
    image_url: Optional[str] = None
    color: Optional[str] = None
    discount: int = 0
    category: str = "Khác"


class ChatResponse(BaseModel):
    type: str
    message: str
    data: Optional[dict | List[dict]] = None


@router.post("/chat", response_model=ChatResponse)
def chat(
    data: ChatMessage,
    db: Session = Depends(get_db),
    email: Optional[str] = Depends(get_current_user_email),
):
    """
    Chat endpoint - handles all customer support queries.
    Detects intent and returns appropriate response.
    """
    response = ChatbotService.generate_response(db, data.message, email)
    return response


@router.get("/quick-replies")
def get_quick_replies():
    """
    Get quick reply buttons for common actions
    """
    return {
        "items": [
            {
                "label": "🔍 Tìm sản phẩm",
                "action": "Tìm sản phẩm",
                "placeholder": "Nhập tên sản phẩm..."
            },
            {
                "label": "📦 Theo dõi đơn",
                "action": "Kiểm tra đơn hàng của tôi",
                "placeholder": "Nhập tên sản phẩm..."
            },
            {
                "label": "🚚 Phí ship",
                "action": "Phí ship bao nhiêu",
                "placeholder": None
            },
            {
                "label": "💳 Thanh toán",
                "action": "Cách thanh toán",
                "placeholder": None
            },
            {
                "label": "🔄 Đổi trả",
                "action": "Chính sách đổi trả",
                "placeholder": None
            },
            {
                "label": "📞 Liên hệ",
                "action": "Số điện thoại liên hệ",
                "placeholder": None
            },
        ]
    }
