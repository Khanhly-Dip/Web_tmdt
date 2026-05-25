from sqlalchemy.orm import Session
from sqlalchemy import inspect, text
from models import Product, Category
from schemas import ProductCreate, ProductUpdate
from typing import Optional, List
from agent_debug import agent_debug_log

class ProductService:
    @staticmethod
    def _has_legacy_products_schema(db: Session) -> bool:
        """
        Detect whether the connected DB has the repo's default schema:
        products(id, name, description, price, quantity, category_id, image_url, ...)
        If not, assume the user-provided schema:
        products(productId, productName, CategoryId, productPrice, productImage, productDetail, productNumber, ...)
        """
        try:
            insp = inspect(db.bind)
            cols = {c.get("name") for c in insp.get_columns("products") if c.get("name")}
            cols_lower = {str(c).lower() for c in cols}
            has_user_core = {"productid", "productname", "productprice"}.issubset(cols_lower)
            has_legacy_core = {"id", "name", "price"}.issubset(cols_lower)
            if has_user_core:
                legacy = False
            elif has_legacy_core:
                legacy = True
            else:
                legacy = bool("id" in cols and "name" in cols and "price" in cols)
            # #region agent log
            agent_debug_log(
                "backend/services/product_service.py",
                "products.schema.detect",
                "A",
                {
                    "cols": sorted([c for c in cols if isinstance(c, str)])[:40],
                    "cols_lower_sample": sorted(list(cols_lower))[:40],
                    "has_user_core": has_user_core,
                    "has_legacy_core": has_legacy_core,
                    "legacy": legacy,
                },
            )
            # #endregion agent log
            return legacy
        except Exception as e:
            # #region agent log
            agent_debug_log(
                "backend/services/product_service.py",
                "products.schema.detect.error",
                "A",
                {"error": str(e)[:500]},
            )
            # #endregion agent log
            # safest fallback: keep existing behavior
            return True

    @staticmethod
    def get_product_by_id(db: Session, product_id) -> Product | dict | None:
        """Get product by ID"""
        if ProductService._has_legacy_products_schema(db):
            return db.query(Product).filter(Product.id == product_id).first()

        # user schema (productId is char)
        row = db.execute(
            text(
                """
                SELECT
                    p.productId          AS id,
                    p.productName        AS name,
                    p.productDetail      AS description,
                    p.productPrice       AS price,
                    COALESCE(p.productNumber, 0) AS quantity,
                    p.productImage       AS image_url,
                    p.productColor       AS color,
                    COALESCE(p.productDiscount, 0) AS discount,
                    p.CategoryId         AS category_id,
                    NULL                 AS created_at
                FROM products p
                WHERE p.productId = :pid
                LIMIT 1
                """
            ),
            {"pid": str(product_id)},
        ).mappings().first()

        if not row:
            return None

        cid = row.get("category_id")
        cat_name = str(cid) if cid is not None else "Khác"
        if cid:
            cat_row = db.execute(
                text("SELECT CategoryName FROM categorys WHERE CategoryId = :cid LIMIT 1"),
                {"cid": str(cid)}
            ).mappings().first()
            if cat_row:
                cat_name = cat_row["CategoryName"]

        return {
            "id": row["id"],
            "name": row["name"],
            "description": row.get("description"),
            "price": row["price"],
            "quantity": int(row.get("quantity") or 0),
            "image_url": row.get("image_url"),
            "color": row.get("color"),
            "discount": int(row.get("discount") or 0),
            "category": {"id": cid, "name": cat_name},
            "created_at": row.get("created_at"),
        }
    
    @staticmethod
    def get_all_products(
        db: Session,
        category_id: Optional[object] = None,
        collection_id: Optional[int] = None,
        skip: int = 0,
        limit: int = 20,
        search: Optional[str] = None
    ) -> tuple[List[Product] | List[dict], int]:
        """Get all products with optional filtering"""
        legacy = ProductService._has_legacy_products_schema(db)
        # #region agent log
        agent_debug_log(
            "backend/services/product_service.py",
            "products.list.enter",
            "B",
            {
                "legacy": legacy,
                "category_id": str(category_id) if category_id is not None else None,
                "skip": skip,
                "limit": limit,
                "search": search[:80] if isinstance(search, str) else None,
            },
        )
        # #endregion agent log
        if legacy:
            query = db.query(Product)

            if category_id:
                query = query.filter(Product.category_id == category_id)

            if search:
                search_like = f"%{search}%"
                query = query.filter(
                    (Product.name.ilike(search_like)) | (Product.description.ilike(search_like))
                )

            total = query.count()
            products = query.offset(skip).limit(limit).all()
            # #region agent log
            agent_debug_log(
                "backend/services/product_service.py",
                "products.list.exit.legacy",
                "B",
                {"total": int(total), "items": len(products)},
            )
            # #endregion agent log
            return products, total

        # user schema
        where = []
        params: dict = {"skip": int(skip), "limit": int(limit)}
        if category_id:
            where.append("p.CategoryId = :category_id")
            params["category_id"] = str(category_id)
        if collection_id:
            where.append("p.collection_id = :collection_id")
            params["collection_id"] = int(collection_id)
        if search:
            where.append("(p.productName LIKE :q OR p.productDetail LIKE :q)")
            params["q"] = f"%{search}%"
        where_sql = f"WHERE {' AND '.join(where)}" if where else ""

        total = db.execute(
            text(f"SELECT COUNT(*) AS c FROM products p {where_sql}"),
            params,
        ).scalar_one()

        rows = db.execute(
            text(
                f"""
                SELECT
                    p.productId     AS id,
                    p.productName   AS name,
                    p.productPrice  AS price,
                    p.productImage  AS image_url,
                    p.productColor  AS color,
                    COALESCE(p.productDiscount, 0) AS discount,
                    p.CategoryId    AS category_id
                FROM products p
                {where_sql}
                ORDER BY p.productId
                LIMIT :limit OFFSET :skip
                """
            ),
            params,
        ).mappings().all()

        items: List[dict] = []
        # Pre-fetch category names with proper Vietnamese mapping
        category_names: dict = {}
        # Map CategoryId -> Vietnamese name
        category_vn_map = {
            "Bags": "Túi xách",
            "Shoes": "Giày dép",
            "Wallet": "Ví",
            "Accessory": "Phụ kiện",
            "SummerCol": "Bộ sưu tập Hè",
            "AutumnCol": "Bộ sưu tập Thu",
        }
        for r in rows:
            cid = r.get("category_id")
            if cid and cid not in category_names:
                cat_row = db.execute(
                    text("SELECT CategoryName FROM categorys WHERE CategoryId = :cid LIMIT 1"),
                    {"cid": str(cid)}
                ).mappings().first()
                # Use Vietnamese name if available in map, else use DB value
                category_names[cid] = category_vn_map.get(cid, cat_row["CategoryName"] if cat_row else str(cid))

        for r in rows:
            cid = r.get("category_id")
            cat_name = category_names.get(cid, str(cid) if cid else "Khác")
            items.append(
                {
                    "id": r["id"],
                    "name": r["name"],
                    "price": r["price"],
                    "image_url": r.get("image_url"),
                    "color": r.get("color"),
                    "discount": int(r.get("discount") or 0),
                    "category": {"id": cid, "name": cat_name},
                }
            )

        # #region agent log
        agent_debug_log(
            "backend/services/product_service.py",
            "products.list.exit.user_schema",
            "B",
            {"total": int(total), "items": len(items), "sample_items": [
                {"id": i["id"], "name": i["name"], "category": i["category"]} for i in items[:3]
            ]},
        )
        # #endregion agent log
        return items, int(total)

    @staticmethod
    def get_trending_products(
        db: Session,
        skip: int = 0,
        limit: int = 5
    ) -> tuple[List[dict], int]:
        """Get trending products sorted by sold_count"""
        # Check if sold_count column exists
        try:
            cols = db.execute(text("SHOW COLUMNS FROM products LIKE 'sold_count'")).fetchall()
            has_sold_count = len(cols) > 0
        except:
            has_sold_count = False

        if not has_sold_count:
            # Fallback: return random products
            where_sql = ""
            params: dict = {"skip": int(skip), "limit": int(limit)}
            order_sql = "ORDER BY RAND()"
        else:
            where_sql = ""
            params: dict = {"skip": int(skip), "limit": int(limit)}
            order_sql = "ORDER BY p.sold_count DESC"

        total = db.execute(
            text(f"SELECT COUNT(*) AS c FROM products p {where_sql}"),
            params,
        ).scalar_one()

        rows = db.execute(
            text(
                f"""
                SELECT
                    p.productId     AS id,
                    p.productName   AS name,
                    p.productPrice  AS price,
                    p.productImage  AS image_url,
                    p.productColor  AS color,
                    COALESCE(p.productDiscount, 0) AS discount,
                    p.CategoryId    AS category_id,
                    COALESCE(p.sold_count, 0) AS sold_count
                FROM products p
                {where_sql}
                {order_sql}
                LIMIT :limit OFFSET :skip
                """
            ),
            params,
        ).mappings().all()

        items: List[dict] = []
        # Pre-fetch category names
        category_names: dict = {}
        category_vn_map = {
            "Bags": "Túi xách",
            "Shoes": "Giày dép",
            "Wallet": "Ví",
            "Accessory": "Phụ kiện",
        }
        for r in rows:
            cid = r.get("category_id")
            if cid and cid not in category_names:
                cat_row = db.execute(
                    text("SELECT CategoryName FROM categorys WHERE CategoryId = :cid LIMIT 1"),
                    {"cid": str(cid)}
                ).mappings().first()
                category_names[cid] = category_vn_map.get(cid, cat_row["CategoryName"] if cat_row else str(cid))

        for r in rows:
            cid = r.get("category_id")
            cat_name = category_names.get(cid, str(cid) if cid else "Khác")
            items.append(
                {
                    "id": r["id"],
                    "name": r["name"],
                    "price": r["price"],
                    "image_url": r.get("image_url"),
                    "color": r.get("color"),
                    "discount": int(r.get("discount") or 0),
                    "category": {"id": cid, "name": cat_name},
                    "sold_count": int(r.get("sold_count") or 0),
                }
            )

        return items, int(total)

class CategoryService:
    @staticmethod
    def get_all_categories(db: Session):
        """Get all categories from table categorys"""
        return db.query(Category).all()

    @staticmethod
    def get_category_by_id(db: Session, category_id) -> Category | None:
        """Get category by CategoryId"""
        return db.query(Category).filter(Category.CategoryId == str(category_id)).first()

    @staticmethod
    def get_public_categories(db: Session) -> List[dict]:
        """Return categories with id/name compatible with frontend."""
        cats = db.query(Category).all()
        return [{"id": c.CategoryId, "name": c.CategoryName} for c in cats]

    @staticmethod
    def create_category(db: Session, name: str, description: Optional[str] = None) -> Category:
        """Create a new category (auto-generates CategoryId as next sequential number)."""
        next_num = db.execute(
            text(
                "SELECT COALESCE(MAX(CAST(CategoryId AS UNSIGNED)), 0) + 1 FROM categorys"
            )
        ).scalar_one()
        db_category = Category(CategoryId=str(next_num), CategoryName=name)
        db.add(db_category)
        db.commit()
        db.refresh(db_category)
        return db_category

    @staticmethod
    def get_category_by_name(db: Session, name: str) -> Category | None:
        """Get category by CategoryName"""
        return db.query(Category).filter(Category.CategoryName == name).first()
