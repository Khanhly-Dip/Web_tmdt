"""
Recommendation Service - Giai doan 1: Cac thuat toan thong ke
- San pham thuong mua cung nhau (Frequently Bought Together)
- San pham cung danh muc (Same Category)
- San pham xu huong (Trending)
"""

from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import text


class RecommendationService:
    """Service gợi ý sản phẩm dựa trên thuật toán thống kê"""

    @staticmethod
    def get_frequently_bought_together(
        db: Session,
        product_id: str,
        limit: int = 4
    ) -> List[dict]:
        """
        Gợi ý sản phẩm thường mua cùng với sản phẩm hiện tại
        Thuật toán: Đếm số lần sản phẩm xuất hiện trong cùng đơn hàng
        """
        query = text("""
            SELECT
                p.productId AS id,
                p.productName AS name,
                p.productImage AS image_url,
                p.productPrice AS price,
                p.productColor AS color,
                COALESCE(p.productDiscount, 0) AS discount,
                p.CategoryId AS category_id,
                COUNT(DISTINCT oi.orderId) AS co_occurrence_count
            FROM order_items oi1
            JOIN orders o ON oi1.orderId = o.orderId
            JOIN order_items oi2 ON oi1.orderId = oi2.orderId
            JOIN products p ON oi2.productId = p.productId
            WHERE oi1.productId = :product_id
                AND oi2.productId != :product_id
                AND o.orderStatus != 'cancelled'
            GROUP BY p.productId, p.productName, p.productImage,
                     p.productPrice, p.productColor, p.productDiscount, p.CategoryId
            ORDER BY co_occurrence_count DESC, p.productName ASC
            LIMIT :limit
        """)

        rows = db.execute(query, {"product_id": product_id, "limit": limit}).mappings().fetchall()

        # Get category names
        items = RecommendationService._enrich_with_category(db, rows)

        return items

    @staticmethod
    def get_same_category_products(
        db: Session,
        product_id: str,
        limit: int = 4
    ) -> List[dict]:
        """
        Gợi ý sản phẩm cùng danh mục (trừ sản phẩm hiện tại)
        """
        query = text("""
            SELECT
                p.productId AS id,
                p.productName AS name,
                p.productImage AS image_url,
                p.productPrice AS price,
                p.productColor AS color,
                COALESCE(p.productDiscount, 0) AS discount,
                p.CategoryId AS category_id
            FROM products p
            WHERE p.CategoryId = (
                SELECT CategoryId FROM products WHERE productId = :product_id
            )
            AND p.productId != :product_id
            ORDER BY RAND()
            LIMIT :limit
        """)

        rows = db.execute(query, {"product_id": product_id, "limit": limit}).mappings().fetchall()
        items = RecommendationService._enrich_with_category(db, rows)

        return items

    @staticmethod
    def get_trending_by_orders(
        db: Session,
        days: int = 30,
        limit: int = 5
    ) -> List[dict]:
        """
        Gợi ý sản phẩm xu hướng dựa trên số đơn hàng gần đây
        """
        query = text("""
            SELECT
                p.productId AS id,
                p.productName AS name,
                p.productImage AS image_url,
                p.productPrice AS price,
                p.productColor AS color,
                COALESCE(p.productDiscount, 0) AS discount,
                p.CategoryId AS category_id,
                SUM(oi.productQuantity) AS total_quantity,
                COUNT(DISTINCT oi.orderId) AS order_count
            FROM products p
            JOIN order_items oi ON p.productId = oi.productId
            JOIN orders o ON oi.orderId = o.orderId
            WHERE o.time_Update >= DATE_SUB(CURDATE(), INTERVAL :days DAY)
                AND o.orderStatus != 'cancelled'
            GROUP BY p.productId, p.productName, p.productImage,
                     p.productPrice, p.productColor, p.productDiscount, p.CategoryId
            ORDER BY order_count DESC, total_quantity DESC
            LIMIT :limit
        """)

        rows = db.execute(query, {"days": days, "limit": limit}).mappings().fetchall()
        items = RecommendationService._enrich_with_category(db, rows)

        return items

    @staticmethod
    def get_personalized_for_user(
        db: Session,
        user_id: str,
        limit: int = 5
    ) -> List[dict]:
        """
        Gợi ý cá nhân hóa cho user dựa trên:
        1. Sản phẩm đã mua trước đó
        2. Sản phẩm trong cùng danh mục với sản phẩm đã mua
        """
        # Lay danh sach danh muc user da mua
        categories_query = text("""
            SELECT DISTINCT p.CategoryId
            FROM orders o
            JOIN order_items oi ON o.orderId = oi.orderId
            JOIN products p ON oi.productId = p.productId
            WHERE o.email = :user_id AND o.orderStatus != 'cancelled'
        """)
        categories = db.execute(categories_query, {"user_id": user_id}).fetchall()

        if not categories:
            return []

        cat_ids = [c[0] for c in categories]

        # Lay san pham cung danh muc ma user chua mua
        query = text("""
            SELECT
                p.productId AS id,
                p.productName AS name,
                p.productImage AS image_url,
                p.productPrice AS price,
                p.productColor AS color,
                COALESCE(p.productDiscount, 0) AS discount,
                p.CategoryId AS category_id,
                COUNT(DISTINCT oi.orderId) AS popularity
            FROM products p
            LEFT JOIN order_items oi ON p.productId = oi.productId
            WHERE p.CategoryId IN :cat_ids
            AND p.productId NOT IN (
                SELECT DISTINCT oi2.productId
                FROM orders o2
                JOIN order_items oi2 ON o2.orderId = oi2.orderId
                WHERE o2.email = :user_id AND o2.orderStatus != 'cancelled'
            )
            GROUP BY p.productId, p.productName, p.productImage,
                     p.productPrice, p.productColor, p.productDiscount, p.CategoryId
            ORDER BY popularity DESC, RAND()
            LIMIT :limit
        """)

        rows = db.execute(query, {"user_id": user_id, "cat_ids": tuple(cat_ids), "limit": limit}).mappings().fetchall()
        items = RecommendationService._enrich_with_category(db, rows)

        return items

    @staticmethod
    def _enrich_with_category(db: Session, rows: list) -> List[dict]:
        """Bo sung thong tin danh muc cho danh sach san pham"""
        # Map category_id -> Vietnamese name
        category_vn_map = {
            "Bags": "Tui xach",
            "Shoes": "Giay dep",
            "Wallet": "Vi",
            "Accessory": "Phu kien",
            "SummerCol": "Bo suu tap He",
            "AutumnCol": "Bo suu tap Thu",
        }

        items = []
        for r in rows:
            cid = r.get("category_id")
            cat_name = category_vn_map.get(cid, str(cid) if cid else "Khac")

            items.append({
                "id": r["id"],
                "name": r["name"],
                "image_url": r.get("image_url"),
                "price": float(r["price"]) if r.get("price") else 0,
                "color": r.get("color"),
                "discount": int(r.get("discount") or 0),
                "category": {"id": cid, "name": cat_name},
            })

        return items
