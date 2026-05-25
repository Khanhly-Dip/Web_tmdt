from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import text
from pydantic import BaseModel
from decimal import Decimal
from database import get_db
from services.product_service import ProductService, CategoryService
from utils.dependencies import require_admin, require_user_or_admin
from typing import List, Optional


router = APIRouter(prefix="/api", tags=["products"])


# ---------- Schemas matching MySQL column names ----------

class CategoryOut(BaseModel):
    id: str
    name: str

    class Config:
        from_attributes = True


class ProductOut(BaseModel):
    id: str
    name: str
    price: Decimal
    image_url: Optional[str] = None
    color: Optional[str] = None
    discount: int = 0
    category: CategoryOut

    class Config:
        from_attributes = True


class ProductDetailOut(BaseModel):
    id: str
    name: str
    price: Decimal
    quantity: int = 0
    description: Optional[str] = None
    image_url: Optional[str] = None
    color: Optional[str] = None
    discount: int = 0
    category: CategoryOut

    class Config:
        from_attributes = True


# ---------- Endpoints ----------

@router.get("/categories", response_model=List[CategoryOut])
def get_categories(db: Session = Depends(get_db)):
    """Get all categories (public)"""
    return CategoryService.get_public_categories(db)


@router.get("/categories/{category_id}", response_model=CategoryOut)
def get_category(category_id: str, db: Session = Depends(get_db)):
    """Get category by CategoryId (public)"""
    category = CategoryService.get_category_by_id(db, category_id)
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    return {"id": category.CategoryId, "name": category.CategoryName}


@router.get("/products", response_model=dict)
def get_products(
    category_id: str = Query(None),
    collection_id: int = Query(None),
    search: str = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """Get products with optional category filter, collection filter and search (public)"""
    items, total = ProductService.get_all_products(
        db,
        category_id=category_id,
        collection_id=collection_id,
        skip=skip,
        limit=limit,
        search=search,
    )
    return {"items": items, "total": total, "skip": skip, "limit": limit}


@router.get("/products/trending", response_model=dict)
def get_trending_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(5, ge=1, le=20),
    db: Session = Depends(get_db),
):
    """Get trending/best-selling products sorted by sold_count"""
    items, total = ProductService.get_trending_products(db, skip=skip, limit=limit)
    return {"items": items, "total": total, "skip": skip, "limit": limit}


@router.get("/products/{product_id}", response_model=ProductDetailOut)
def get_product(product_id: str, db: Session = Depends(get_db)):
    """Get product by productId (public)"""
    product = ProductService.get_product_by_id(db, product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return product


@router.post("/products", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_product(
    name: str = Query(...),
    category_id: str = Query(...),
    price: Decimal = Query(...),
    image_url: Optional[str] = Query(None),
    color: Optional[str] = Query(None),
    detail: Optional[str] = Query(None),
    discount: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Create a new product (admin only)"""
    category = CategoryService.get_category_by_id(db, category_id)
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    next_pid = db.execute(text("SELECT COALESCE(MAX(CAST(SUBSTRING(productId,2) AS UNSIGNED)), 0) + 1 FROM products")).scalar_one()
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
            "name": name,
            "cid": category_id,
            "price": float(price),
            "img": image_url,
            "color": color,
            "detail": detail,
            "discount": discount,
        },
    )
    db.commit()
    return {"message": "Product created"}


@router.put("/products/{product_id}", response_model=dict)
def update_product(
    product_id: str,
    name: Optional[str] = Query(None),
    price: Optional[Decimal] = Query(None),
    image_url: Optional[str] = Query(None),
    color: Optional[str] = Query(None),
    discount: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user = Depends(require_admin),
):
    """Update product (admin only)"""
    row = db.execute(text("SELECT productId FROM products WHERE productId = :pid"), {"pid": product_id}).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    sets, params = [], {"pid": product_id}
    if name is not None:
        sets.append("productName = :name")
        params["name"] = name
    if price is not None:
        sets.append("productPrice = :price")
        params["price"] = float(price)
    if image_url is not None:
        sets.append("productImage = :img")
        params["img"] = image_url
    if color is not None:
        sets.append("productColor = :color")
        params["color"] = color
    if discount is not None:
        sets.append("productDiscount = :discount")
        params["discount"] = discount

    if sets:
        db.execute(text(f"UPDATE products SET {', '.join(sets)} WHERE productId = :pid"), params)
        db.commit()
    return {"message": "Product updated"}


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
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
