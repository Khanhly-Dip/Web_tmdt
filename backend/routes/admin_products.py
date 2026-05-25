from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import text
from pydantic import BaseModel
from decimal import Decimal
from database import get_db
from services.product_service import ProductService, CategoryService
from utils.dependencies import require_admin
from typing import List, Optional
import logging

logger = logging.getLogger(__name__)


router = APIRouter(prefix="/api/admin/products", tags=["admin-products"])


class CategoryOut(BaseModel):
    id: str
    name: str

    class Config:
        from_attributes = True


class ProductCreate(BaseModel):
    name: str
    category_id: str
    price: float
    image_url: Optional[str] = None
    color: Optional[str] = None
    detail: Optional[str] = None
    discount: int = 0


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    color: Optional[str] = None
    discount: Optional[int] = None


@router.get("")
def get_products(
    category_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Get all products for admin (with full details)"""
    items, total = ProductService.get_all_products(
        db,
        category_id=category_id,
        skip=skip,
        limit=limit,
        search=search,
    )
    return {"items": items, "total": total, "skip": skip, "limit": limit}


@router.get("/categories")
def get_categories(
    db: Session = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Get all categories (admin only)"""
    return CategoryService.get_public_categories(db)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Create a new product (admin only)"""
    try:
        category = CategoryService.get_category_by_id(db, product_data.category_id)
        if not category:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

        next_pid = int(db.execute(text("SELECT COALESCE(MAX(CAST(SUBSTRING(productId,2) AS UNSIGNED)), 0) + 1 FROM products")).scalar_one())

        db.execute(
            text(
                """
                INSERT INTO products (productId, productName, CategoryId, productPrice,
                                     productImage, productColor, productDetail, productDiscount, productNumber)
                VALUES (:pid, :name, :cid, :price, :img, :color, :detail, :discount, 0)
                """
            ),
            {
                "pid": f"P{next_pid:04d}",
                "name": product_data.name,
                "cid": product_data.category_id,
                "price": float(product_data.price),
                "img": product_data.image_url,
                "color": product_data.color,
                "detail": product_data.detail,
                "discount": product_data.discount,
            },
        )
        db.commit()

        # Fetch the created product
        new_product = ProductService.get_product_by_id(db, f"P{next_pid:04d}")

        return {"message": "Product created successfully", "product": new_product}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating product: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Lỗi khi tạo sản phẩm: {str(e)}")


@router.put("/{product_id}")
def update_product(
    product_id: str,
    product_data: ProductUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Update product (admin only)"""
    row = db.execute(text("SELECT productId FROM products WHERE productId = :pid"), {"pid": product_id}).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    sets, params = [], {"pid": product_id}
    if product_data.name is not None:
        sets.append("productName = :name")
        params["name"] = product_data.name
    if product_data.price is not None:
        sets.append("productPrice = :price")
        params["price"] = float(product_data.price)
    if product_data.image_url is not None:
        sets.append("productImage = :img")
        params["img"] = product_data.image_url
    if product_data.color is not None:
        sets.append("productColor = :color")
        params["color"] = product_data.color
    if product_data.discount is not None:
        sets.append("productDiscount = :discount")
        params["discount"] = product_data.discount

    if sets:
        db.execute(text(f"UPDATE products SET {', '.join(sets)} WHERE productId = :pid"), params)
        db.commit()

    return {"message": "Product updated successfully"}


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Delete product (admin only)"""
    row = db.execute(text("SELECT productId FROM products WHERE productId = :pid"), {"pid": product_id}).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    db.execute(text("DELETE FROM products WHERE productId = :pid"), {"pid": product_id})
    db.commit()


# ==================== CATEGORY MANAGEMENT ====================

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None


@router.get("/categories-list")
def get_all_categories(
    db: Session = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Get all categories for admin"""
    return CategoryService.get_public_categories(db)


@router.post("/categories", status_code=status.HTTP_201_CREATED)
def create_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Create a new category"""
    existing = CategoryService.get_category_by_name(db, category_data.name)
    if existing:
        raise HTTPException(status_code=400, detail="Danh mục đã tồn tại")

    category = CategoryService.create_category(db, category_data.name, category_data.description)
    return {"message": "Tạo danh mục thành công", "category": {"id": category.CategoryId, "name": category.CategoryName}}


@router.put("/categories/{category_id}")
def update_category(
    category_id: str,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Update a category"""
    category = CategoryService.get_category_by_id(db, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Danh mục không tìm thấy")

    if category_data.name is not None:
        category.CategoryName = category_data.name
    db.commit()
    db.refresh(category)

    return {"message": "Cập nhật danh mục thành công", "category": {"id": category.CategoryId, "name": category.CategoryName}}


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Delete a category"""
    category = CategoryService.get_category_by_id(db, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Danh mục không tìm thấy")

    # Check if category has products
    product_count = db.execute(
        text("SELECT COUNT(*) FROM products WHERE CategoryId = :cid"),
        {"cid": category_id}
    ).scalar_one()

    if product_count > 0:
        raise HTTPException(status_code=400, detail=f"Danh mục có {product_count} sản phẩm. Vui lòng xóa hoặc chuyển sản phẩm trước.")

    db.delete(category)
    db.commit()
    return None
