"""
Recommendation API Routes
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import text
from pydantic import BaseModel
from typing import Optional, List

from database import get_db
from services.recommendation_service import RecommendationService

router = APIRouter(prefix="/api/recommendations", tags=["recommendations"])


class ProductRecommendation(BaseModel):
    id: str
    name: str
    image_url: Optional[str] = None
    price: float
    color: Optional[str] = None
    discount: int = 0
    category: Optional[dict] = None


class RecommendationResponse(BaseModel):
    items: List[ProductRecommendation]
    type: str


@router.get("/frequently-bought-together/{product_id}", response_model=RecommendationResponse)
def get_frequently_bought_together(
    product_id: str,
    limit: int = Query(4, ge=1, le=10),
    db: Session = Depends(get_db)
):
    """
    Gợi ý sản phẩm thường mua cùng với sản phẩm hiện tại
    VD: Khach hang mua San pham A cung thuong mua San pham B
    """
    items = RecommendationService.get_frequently_bought_together(db, product_id, limit)
    return {"items": items, "type": "frequently_bought_together"}


@router.get("/same-category/{product_id}", response_model=RecommendationResponse)
def get_same_category_products(
    product_id: str,
    limit: int = Query(4, ge=1, le=10),
    db: Session = Depends(get_db)
):
    """
    Gợi ý sản phẩm cùng danh mục
    """
    items = RecommendationService.get_same_category_products(db, product_id, limit)
    return {"items": items, "type": "same_category"}


@router.get("/trending", response_model=RecommendationResponse)
def get_trending_products(
    days: int = Query(30, ge=7, le=90),
    limit: int = Query(5, ge=1, le=20),
    db: Session = Depends(get_db)
):
    """
    Gợi ý sản phẩm xu hướng dựa trên đơn hàng gần đây
    """
    items = RecommendationService.get_trending_by_orders(db, days, limit)
    return {"items": items, "type": "trending"}


@router.get("/personalized", response_model=RecommendationResponse)
def get_personalized_recommendations(
    user_id: str = Query(...),
    limit: int = Query(5, ge=1, le=20),
    db: Session = Depends(get_db)
):
    """
    Gợi ý cá nhân hóa cho user
    Yêu cầu: User đã đăng nhập và có email
    """
    items = RecommendationService.get_personalized_for_user(db, user_id, limit)
    return {"items": items, "type": "personalized"}
