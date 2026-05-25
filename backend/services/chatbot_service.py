from sqlalchemy.orm import Session
from sqlalchemy import text, and_, or_
from typing import List, Dict, Optional, Tuple
import re


class IntentType:
    SEARCH_PRODUCT = "search_product"
    TRACK_ORDER = "track_order"
    FAQ = "faq"
    GREETING = "greeting"
    UNKNOWN = "unknown"


class ChatbotService:
    # FAQ knowledge base
    FAQ_ANSWERS = {
        "shipping": {
            "keywords": ["ship", "giao hàng", "vận chuyển", "phí ship", "thời gian giao"],
            "answer": "Chúng tôi giao hàng toàn quốc trong 2-5 ngày làm việc. Phí ship từ 25.000đ - 50.000đ tùy khu vực. Đơn hàng trên 500.000đ được MIỄN PHÍ giao hàng!"
        },
        "payment": {
            "keywords": ["thanh toán", "trả tiền", "cod", "vnpay", "momo", "chuyển khoản"],
            "answer": "Chúng tôi hỗ trợ thanh toán qua:\n• COD (Nhận hàng rồi trả tiền)\n• VNPay\n• MoMo\n• Chuyển khoản ngân hàng"
        },
        "return": {
            "keywords": ["đổi", "trả", "hoàn tiền", "bảo hành", "hỏng", "lỗi"],
            "answer": "Chính sách đổi trả:\n• Đổi size trong 7 ngày\n• Trả hàng trong 3 ngày nếu lỗi từ nhà sản xuất\n• Hoàn tiền trong 5-7 ngày làm việc sau khi nhận hàng trả lại"
        },
        "contact": {
            "keywords": ["liên hệ", "hotline", "sđt", "phone", "zalo", "email"],
            "answer": "Liên hệ với chúng tôi:\n• Hotline: 1900 1234\n• Zalo: 0901 234 567\n• Email: support@fashionstore.vn\n\n• Giờ làm việc: 8h - 22h (Thứ 2 - CN)"
        },
        "size": {
            "keywords": ["size", "kích thước", "đo", "vừa", "rộng"],
            "answer": "Hướng dẫn chọn size:\n• S: dưới 50kg, chiều cao 1m50-1m60\n• M: 50-60kg, chiều cao 1m55-1m65\n• L: 60-70kg, chiều cao 1m60-1m70\n• XL: 70-80kg, chiều cao 1m65-1m75\nBạn cần tư vấn thêm về size không?"
        },
        "promotion": {
            "keywords": ["khuyến mãi", "giảm giá", "mã giảm", "voucher", "coupon", "sale", "ưu đãi"],
            "answer": "🎉 Khuyến mãi hiện có:\n• Giảm 10% cho đơn hàng đầu tiên\n• Miễn phí ship đơn từ 500.000đ\n• Giảm thêm 5% khi mua từ 2 sản phẩm\n\nTheo dõi fanpage để cập nhật khuyến mãi mới nhất!"
        },
        "hours": {
            "keywords": ["giờ", "mở cửa", "đóng cửa", "thời gian", "làm việc"],
            "answer": "🕐 Giờ hoạt động:\n• Cửa hàng: 8h - 22h (Thứ 2 - CN)\n• Online: 24/7\n• Hotline: 8h - 22h"
        },
    }

    GREETING_RESPONSES = [
        "Xin chào! 👋 Tôi là trợ lý của cửa hàng. Tôi có thể giúp bạn:",
        "Chào bạn! Rất vui được hỗ trợ bạn! Tôi có thể giúp bạn tìm sản phẩm, theo dõi đơn hàng hoặc trả lời các câu hỏi thường gặp.",
        "Chào bạn! 👋 Bạn cần tôi giúp gì hôm nay?"
    ]

    # Product type synonyms (expanded)
    PRODUCT_TYPE_SYNONYMS = {
        "giày": ["giày", "giày dép", "dép"],
        "giày bệt": ["giày bệt", "giày slip", "giày lười", "giày moca", "slip on", "loafer"],
        "giày cao gót": ["giày cao gót", "cao gót", "giày heel"],
        "giày sandal": ["sandal", "dép sandal", "giày sandal"],
        "giày sneaker": ["sneaker", "giày thể thao", "giày sneaker", "giày chạy bộ", "giày sport"],
        "giày boots": ["boots", "giày boots", "boot"],
        "túi xách": ["túi xách", "túi", "handbag", "bag"],
        "túi đeo vai": ["túi đeo vai", "tote bag", "tote"],
        "túi đeo chéo": ["túi đeo chéo", "crossbody", "sling bag", "túi chéo"],
        "ví": ["ví", "wallet"],
        "bóp": ["bóp", "ví đựng thẻ", "card holder"],
        "thắt lưng": ["thắt lưng", "belt", "dây nịt"],
        "mũ": ["mũ", "nón", "hat"],
        "khăn": ["khăn", "scarf"],
        "trang sức": ["trang sức", "jewelry", "dây chuyền", "vòng tay"],
    }

    # Color synonyms (expanded)
    COLOR_SYNONYMS = {
        "kem": ["kem", "be", "nude", "cream", "ivory"],
        "đen": ["đen", "black", "đen bóng"],
        "trắng": ["trắng", "white"],
        "nâu": ["nâu", "brown", "coffee", "caramel"],
        "da bò": ["da bò", "tan", "camel"],
        "hồng": ["hồng", "pink", "hồng phấn", "hồng nhạt"],
        "đỏ": ["đỏ", "red", "đỏ rực", "đỏ thẫm"],
        "xanh navy": ["xanh navy", "navy", "navy blue", "xanh đậm"],
        "xanh lá": ["xanh lá", "green", "xanh mint"],
        "xanh dương": ["xanh dương", "xanh blue", "blue"],
        "vàng": ["vàng", "yellow", "gold", "vàng gold"],
        "cam": ["cam", "orange"],
        "tím": ["tím", "purple", "violet", "màu hoa lavender"],
        "xám": ["xám", "gray", "grey", "màu tro"],
        "bạc": ["bạc", "silver"],
        "đen trắng": ["đen trắng", "black white", "trắng đen"],
        "họa tiết": ["họa tiết", "pattern", "in hoa"],
    }

    @staticmethod
    def parse_price(price_str: str) -> Optional[Tuple[Optional[int], Optional[int]]]:
        """
        Parse price string like "dưới 2000000", "trên 1 triệu", "từ 1 đến 2 triệu"
        Returns (min_price, max_price) in VND
        """
        price_str = price_str.lower().strip()
        
        # Extract numbers
        numbers = re.findall(r'[\d.,]+', price_str)
        numbers = [n.replace('.', '').replace(',', '.') for n in numbers]
        numbers = [float(n) for n in numbers if n]
        
        if not numbers:
            return None
        
        # Handle "triệu" / "million"
        is_million = 'triệu' in price_str or 'trieu' in price_str or 'tr' in price_str
        multiplier = 1000000 if is_million else 1
        
        min_price = None
        max_price = None
        
        # "dưới X" / "không quá X" / "tối đa X"
        if any(kw in price_str for kw in ['dưới', 'không quá', 'tối đa', 'max', '<']):
            max_price = int(numbers[0] * multiplier)
        
        # "trên X" / "hơn X" / "ít nhất X" / "tối thiểu X"
        elif any(kw in price_str for kw in ['trên', 'hơn', 'ít nhất', 'tối thiểu', 'min', '>']):
            min_price = int(numbers[0] * multiplier)
        
        # "từ X đến Y" / "X - Y" / "X~Y"
        elif 'đến' in price_str or '-' in price_str or '~' in price_str:
            if len(numbers) >= 2:
                min_price = int(numbers[0] * multiplier)
                max_price = int(numbers[1] * multiplier)
            elif len(numbers) == 1:
                min_price = int(numbers[0] * multiplier)
        
        # Just a single number
        else:
            value = int(numbers[0] * multiplier)
            # If the number is small, assume it's in millions
            if value < 1000 and 'triệu' not in price_str and 'trieu' not in price_str:
                value *= 1000000
            
            # Heuristic: if price < 5 million, treat as max price
            if value < 5000000:
                max_price = value
            else:
                max_price = value
        
        return (min_price, max_price)

    @staticmethod
    def detect_intent(message: str) -> Tuple[str, Optional[Dict]]:
        """Detect user intent from message"""
        msg_lower = message.lower().strip()

        # Greeting patterns
        greeting_patterns = [
            r"^(xin chào|chào|hello|hi|hey|chào bạn)$",
            r"^(cần|tôi muốn|tôi cần)\s*(giúp|j|ai)$",
        ]
        for pattern in greeting_patterns:
            if re.match(pattern, msg_lower):
                return IntentType.GREETING, None

        # Order tracking patterns
        order_keywords = ["đơn hàng", "order", "theo dõi", "tra cứu", "mã đơ", "tình trạng", "trạng thái", "kiểm tra đơn"]
        if any(kw in msg_lower for kw in order_keywords):
            return IntentType.TRACK_ORDER, None

        # FAQ patterns
        for faq_key, faq_data in ChatbotService.FAQ_ANSWERS.items():
            for keyword in faq_data["keywords"]:
                if keyword in msg_lower:
                    return IntentType.FAQ, {"type": faq_key}

        # Product search (default)
        return IntentType.SEARCH_PRODUCT, None

    @staticmethod
    def get_greeting_response() -> str:
        """Get random greeting response"""
        import random
        base = random.choice(ChatbotService.GREETING_RESPONSES)
        return base + """

📦 Tìm sản phẩm: "tìm giày bệt màu kem giá dưới 2 triệu"
📋 Theo dõi đơn: "kiểm tra đơn hàng của tôi"
💡 Hỏi nhanh: "phí ship bao nhiêu", "cách đổi trả"

Bạn cần giúp gì ạ?"""

    @staticmethod
    def extract_search_params(message: str) -> Dict:
        """Extract product search params from natural language message"""
        msg_lower = message.lower()
        
        params = {
            "search_terms": [],  # Keywords for full-text search
            "product_type": None,
            "color": None,
            "min_price": None,
            "max_price": None,
            "gender": None,
        }

        # Remove common patterns at the beginning
        prefixes_to_remove = [
            r"^(tìm|tìm kiếm|kiếm|mình muốn|tôi muốn|mình cần|tôi cần|mình tìm|tôi tìm|cho tôi|cho mình|mong|muốn|cần|thích)\s*",
            r"^(một|cặp|đôi|chiếc|bộ|con)\s*",
        ]
        
        cleaned = msg_lower
        for pattern in prefixes_to_remove:
            cleaned = re.sub(pattern, "", cleaned)

        # Extract gender
        if any(w in cleaned for w in ['nam', 'nam giới', 'cho nam']):
            params["gender"] = "nam"
            cleaned = re.sub(r'\b(nam|cho nam|nam giới)\b', '', cleaned)
        elif any(w in cleaned for w in ['nữ', 'nữ giới', 'cho nữ', 'nữ tính']):
            params["gender"] = "nữ"
            cleaned = re.sub(r'\b(nữ|cho nữ|nữ giới|nữ tính)\b', '', cleaned)
        elif any(w in cleaned for w in ['unisex', 'unisèx', 'nam nữ']):
            params["gender"] = "unisex"
            cleaned = re.sub(r'\b(unisex|unisèx|nam nữ)\b', '', cleaned)

        # Extract product type
        for std_type, synonyms in ChatbotService.PRODUCT_TYPE_SYNONYMS.items():
            for syn in synonyms:
                if syn in cleaned:
                    params["product_type"] = std_type
                    break
        
        # Extract color
        for std_color, synonyms in ChatbotService.COLOR_SYNONYMS.items():
            for syn in synonyms:
                if syn in cleaned:
                    params["color"] = std_color
                    break

        # Extract price range
        # Find price patterns and extract them
        price_patterns = [
            r'(dưới|khoảng|chỉ|tối đa|max)[\s:]*(\d+[\d.,]*\s*(?:triệu|trieu|tr)?)',
            r'(trên|hơn|ít nhất|tối thiểu|min)[\s:]*(\d+[\d.,]*\s*(?:triệu|trieu|tr)?)',
            r'từ[\s]*(\d+[\d.,]*)\s*(?:triệu|trieu|tr)?[\s]*(?:đến|->|-|:)[\s]*(\d+[\d.,]*)\s*(?:triệu|trieu|tr)?',
            r'(\d+[\d.,]*)\s*(?:triệu|trieu|tr)[\s]*(?:đến|->|-)[\s]*(\d+[\d.,]*)\s*(?:triệu|trieu|tr)?',
            r'(\d+[\d.,]*)\s*(?:đến|->|-)[\s]*(\d+[\d.,]*)\s*(?:triệu|trieu|tr)?',
            r'(dưới|khoảng|chỉ|tối đa|max)[\s]*(\d+[\d.,]*)\s*(?:triệu|trieu|tr)?',
            r'(\d+[\d.,]*)\s*(?:triệu|trieu|tr)',
            r'(giá|price)[\s:]*(\d+[\d.,]*)',
        ]
        
        for pattern in price_patterns:
            match = re.search(pattern, cleaned)
            if match:
                price_text = match.group(0)
                price_range = ChatbotService.parse_price(price_text)
                if price_range:
                    params["min_price"] = price_range[0]
                    params["max_price"] = price_range[1]
                    cleaned = cleaned.replace(price_text, '')
                    break

        # Clean up and add remaining words as search terms
        cleaned = re.sub(r"[^\w\s]", " ", cleaned)  # Remove punctuation
        cleaned = re.sub(r"\s+", " ", cleaned).strip()  # Normalize spaces
        
        # Filter out very short words and common words
        stop_words = {'một', 'của', 'có', 'và', 'cho', 'với', 'theo', 'nào', 'gì', 'đi', 'về', 'là', 'ở', 'này', 'đấy', 'kia'}
        words = [w.strip() for w in cleaned.split() if len(w.strip()) >= 2 and w.strip() not in stop_words]
        params["search_terms"] = words

        return params

    @staticmethod
    def search_products(db: Session, search_params: Dict, limit: int = 12) -> List[Dict]:
        """Search products by extracted params"""
        search_terms = search_params.get("search_terms", [])
        product_type = search_params.get("product_type")
        color = search_params.get("color")
        min_price = search_params.get("min_price")
        max_price = search_params.get("max_price")
        
        conditions = []
        params = {}
        
        # Search terms (name, detail, color)
        if search_terms:
            term_conditions = []
            for i, term in enumerate(search_terms):
                key = f"term{i}"
                term_conditions.append(
                    f"(p.productName LIKE :{key} OR p.productDetail LIKE :{key} OR p.productColor LIKE :{key})"
                )
                params[key] = f"%{term}%"
            conditions.append(f"({' OR '.join(term_conditions)})")
        
        # Color filter
        if color:
            params["color"] = f"%{color}%"
            conditions.append("(p.productColor LIKE :color)")
        
        # Product type filter (search in name and detail)
        if product_type:
            params["type"] = f"%{product_type}%"
            conditions.append("(p.productName LIKE :type OR p.productDetail LIKE :type)")
        
        # Price filters
        if max_price:
            params["max_price"] = max_price
            conditions.append("(p.productPrice <= :max_price)")
        
        if min_price:
            params["min_price"] = min_price
            conditions.append("(p.productPrice >= :min_price)")
        
        where_clause = " AND ".join(conditions) if conditions else "1=1"
        
        query = f"""
            SELECT 
                p.productId AS id,
                p.productName AS name,
                p.productPrice AS price,
                p.productImage AS image_url,
                p.productColor AS color,
                COALESCE(p.productDiscount, 0) AS discount,
                p.productDetail AS description,
                c.CategoryName AS category
            FROM products p
            LEFT JOIN categorys c ON p.CategoryId = c.CategoryId
            WHERE {where_clause}
            ORDER BY 
                CASE WHEN p.productName LIKE :exact THEN 0 ELSE 1 END,
                p.productDiscount DESC,
                p.productName
            LIMIT :limit
        """
        
        # Add exact match param if we have search terms
        if search_terms:
            params["exact"] = f"%{' '.join(search_terms)}%"
        
        params["limit"] = limit
        
        try:
            rows = db.execute(text(query), params).mappings().all()
        except Exception as e:
            print(f"Search error: {e}")
            return []

        products = []
        for row in rows:
            price = int(row["price"]) if row["price"] else 0
            discount = int(row["discount"]) or 0
            final_price = price - (price * discount // 100)
            
            products.append({
                "id": row["id"],
                "name": row["name"],
                "price": price,
                "final_price": final_price,
                "image_url": row["image_url"],
                "color": row["color"],
                "discount": discount,
                "description": row["description"],
                "category": row["category"] or "Khác"
            })
        return products

    @staticmethod
    def get_order_by_id(db: Session, order_id: str) -> Optional[Dict]:
        """Get order details by order ID"""
        row = db.execute(
            text("""
                SELECT 
                    o.orderId,
                    o.orderStatus,
                    o.total_Pay,
                    o.totalQuality,
                    o.Payment,
                    o.time_Update,
                    oi.productId,
                    oi.productQuantity,
                    p.productName
                FROM orders o
                JOIN order_items oi ON o.orderId = oi.orderId
                JOIN products p ON oi.productId = p.productId
                WHERE o.orderId = :order_id
            """),
            {"order_id": order_id}
        ).mappings().all()

        if not row:
            return None

        return {
            "order_id": row[0]["orderId"],
            "status": row[0]["orderStatus"],
            "total": int(row[0]["total_Pay"]) if row[0]["total_Pay"] else 0,
            "payment": row[0]["Payment"],
            "date": row[0]["time_Update"].isoformat() if row[0]["time_Update"] else None,
            "items": [
                {
                    "product_id": item["productId"],
                    "name": item["productName"],
                    "quantity": item["productQuantity"]
                }
                for item in row
            ]
        }

    @staticmethod
    def extract_order_id(message: str) -> Optional[str]:
        """Extract order ID from message"""
        patterns = [
            r"(mã đơ|mã|mã số)\s*[:\s]*([A-Z0-9]{6,})",
            r"([A-Z0-9]{8})",
        ]
        
        for pattern in patterns:
            match = re.search(pattern, message.upper())
            if match:
                return match.group(match.lastindex)
        
        return None

    @staticmethod
    def extract_order_search_params(message: str) -> Dict:
        """Extract product search params for order lookup"""
        msg_lower = message.lower()
        
        params = {
            "search_terms": [],
            "product_type": None,
            "color": None,
        }

        # Remove order-related words
        cleaned = re.sub(r'(đơn hàng|tình trạng|kiểm tra|theo dõi|tra cứu|mã đơ|mã số|của tôi|của mình)', '', msg_lower)
        
        # Extract product type
        for std_type, synonyms in ChatbotService.PRODUCT_TYPE_SYNONYMS.items():
            for syn in synonyms:
                if syn in cleaned:
                    params["product_type"] = std_type
                    break
        
        # Extract color
        for std_color, synonyms in ChatbotService.COLOR_SYNONYMS.items():
            for syn in synonyms:
                if syn in cleaned:
                    params["color"] = std_color
                    break

        # Clean up and add remaining words as search terms
        cleaned = re.sub(r"[^\w\s]", " ", cleaned)
        cleaned = re.sub(r"\s+", " ", cleaned).strip()
        
        # Filter out very short words and common words
        stop_words = {'một', 'của', 'có', 'và', 'cho', 'với', 'theo', 'nào', 'gì', 'đi', 'về', 'là', 'ở', 'này', 'đấy', 'kia', 'tôi', 'mình', 'bạn', 'em', 'tớ', 'mấy', 'các', 'những', 'nào', 'đó', 'đây', 'kì'}
        words = [w.strip() for w in cleaned.split() if len(w.strip()) >= 2 and w.strip() not in stop_words]
        params["search_terms"] = words

        return params

    @staticmethod
    def get_user_orders_with_items(db: Session, email: str, search_params: Dict, limit: int = 10) -> List[Dict]:
        """Get user orders with product details, newest first"""
        search_terms = search_params.get("search_terms", [])
        product_type = search_params.get("product_type")
        color = search_params.get("color")
        
        conditions = ["o.email = :email"]
        params = {"email": email, "limit": limit}
        
        # Search terms (name, detail, color)
        if search_terms:
            term_conditions = []
            for i, term in enumerate(search_terms):
                key = f"term{i}"
                term_conditions.append(
                    f"(p.productName LIKE :{key} OR p.productDetail LIKE :{key} OR p.productColor LIKE :{key})"
                )
                params[key] = f"%{term}%"
            conditions.append(f"({' OR '.join(term_conditions)})")
        
        # Product type filter
        if product_type:
            params["type"] = f"%{product_type}%"
            conditions.append("(p.productName LIKE :type OR p.productDetail LIKE :type)")
        
        # Color filter
        if color:
            params["color"] = f"%{color}%"
            conditions.append("(p.productColor LIKE :color)")
        
        where_clause = " AND ".join(conditions)
        
        query = f"""
            SELECT 
                o.orderId,
                o.orderStatus,
                o.total_Pay,
                o.totalQuality,
                o.time_Update,
                oi.productId,
                oi.productQuantity,
                p.productName
            FROM orders o
            JOIN order_items oi ON o.orderId = oi.orderId
            JOIN products p ON oi.productId = p.productId
            WHERE {where_clause}
            ORDER BY o.time_Update DESC
        """
        
        try:
            rows = db.execute(text(query), params).mappings().all()
        except Exception as e:
            print(f"Get orders with items error: {e}")
            return []
        
        # Group by order
        orders_dict = {}
        for row in rows:
            order_id = row["orderId"]
            if order_id not in orders_dict:
                orders_dict[order_id] = {
                    "order_id": order_id,
                    "status": row["orderStatus"],
                    "total": int(row["total_Pay"]) if row["total_Pay"] else 0,
                    "quantity": row["totalQuality"],
                    "date": row["time_Update"].isoformat() if row["time_Update"] else None,
                    "products": []
                }
            orders_dict[order_id]["products"].append({
                "name": row["productName"],
                "quantity": row["productQuantity"]
            })
        
        return list(orders_dict.values())[:limit]

    @staticmethod
    def get_status_display(status: str) -> str:
        """Convert status to Vietnamese display"""
        status_map = {
            "pending": "⏳ Đang chờ xác nhận",
            "confirmed": "✅ Đã xác nhận",
            "paid": "💳 Đã thanh toán",
            "shipping": "🚚 Đang giao hàng",
            "delivered": "📦 Đã giao hàng",
            "cancelled": "❌ Đã hủy",
        }
        return status_map.get(status.lower(), status)

    @staticmethod
    def generate_response(db: Session, message: str, user_email: Optional[str] = None) -> Dict:
        """Generate chatbot response based on user message"""
        intent, extra = ChatbotService.detect_intent(message)
        
        response = {
            "type": intent,
            "message": "",
            "data": None
        }

        if intent == IntentType.GREETING:
            response["message"] = ChatbotService.get_greeting_response()

        elif intent == IntentType.FAQ:
            faq_type = extra["type"]
            response["message"] = ChatbotService.FAQ_ANSWERS[faq_type]["answer"]
            response["type"] = "faq"

        elif intent == IntentType.TRACK_ORDER:
            if not user_email:
                response["message"] = "Bạn cần đăng nhập để xem thông tin đơn hàng. Vui lòng đăng nhập tại /auth/login"
                response["type"] = "auth_required"
            else:
                # Check if user provided order ID (mã đơ hàng)
                order_id = ChatbotService.extract_order_id(message)
                
                if order_id:
                    # User provided order ID - look up directly
                    order = ChatbotService.get_order_by_id(db, order_id)
                    if order:
                        items_list = "\n".join([
                            f"• {item['name']} (x{item['quantity']})"
                            for item in order["items"]
                        ])
                        response["message"] = f"""
📦 **Thông tin đơn hàng #{order['order_id']}**

**Trạng thái:** {ChatbotService.get_status_display(order['status'])}
**Ngày đặt:** {order['date'][:10] if order['date'] else 'N/A'}
**Thanh toán:** {order['payment'] or 'COD'}
**Tổng tiền:** {order['total']:,}đ

**Sản phẩm:**
{items_list}
"""
                        response["type"] = "order_detail"  # Explicitly set type for proper rendering
                        response["data"] = order
                    else:
                        response["message"] = f"Không tìm thấy đơn hàng #{order_id}. Vui lòng kiểm tra lại mã đơ hàng."
                        response["type"] = "order_not_found"
                else:
                    # No order ID provided - extract product info and search orders
                    search_params = ChatbotService.extract_order_search_params(message)
                    product_query = ' '.join(search_params.get("search_terms", []))
                    
                    # Check if we have meaningful search criteria (product type or color)
                    has_product_type = search_params.get("product_type") is not None
                    has_color = search_params.get("color") is not None
                    
                    if has_product_type or has_color or (product_query and len(product_query) > 1):
                        # Search orders by product with specific criteria
                        orders = ChatbotService.get_user_orders_with_items(db, user_email, search_params)
                        
                        if orders:
                            # Build order list with product details
                            orders_list = []
                            for o in orders:
                                products_str = "\n".join([
                                    f"   - {p['name']} (x{p['quantity']})"
                                    for p in o["products"]
                                ])
                                orders_list.append(
                                    f"📦 Đơn hàng #{o['order_id']}\n"
                                    f"   Sản phẩm:\n{products_str}\n"
                                    f"   Tổng tiền: {o['total']:,}đ\n"
                                    f"   Trạng thái: {ChatbotService.get_status_display(o['status'])}\n"
                                    f"   Ngày đặt: {o['date'][:10] if o['date'] else 'N/A'}"
                                )
                            
                            response["message"] = f"Cảm ơn bạn đã tin tưởng và đặt hàng của FashionHouse, tình trạng đơn hàng của bạn hiện tại:\n\n" + "\n\n".join(orders_list)
                            response["type"] = "order_list"
                            response["data"] = orders
                        else:
                            # No orders found with product search - try broader search
                            broader_params = {
                                "search_terms": [],
                                "product_type": None,
                                "color": None,
                            }
                            broader_orders = ChatbotService.get_user_orders_with_items(db, user_email, broader_params)
                            
                            if broader_orders:
                                orders_list = []
                                for o in broader_orders:
                                    products_str = "\n".join([
                                        f"   - {p['name']} (x{p['quantity']})"
                                        for p in o["products"]
                                    ])
                                    orders_list.append(
                                        f"📦 Đơn hàng #{o['order_id']}\n"
                                        f"   Sản phẩm:\n{products_str}\n"
                                        f"   Tổng tiền: {o['total']:,}đ\n"
                                        f"   Trạng thái: {ChatbotService.get_status_display(o['status'])}\n"
                                        f"   Ngày đặt: {o['date'][:10] if o['date'] else 'N/A'}"
                                    )
                                response["message"] = f"Cảm ơn bạn đã tin tưởng và đặt hàng của FashionHouse, tình trạng đơn hàng của bạn hiện tại:\n\n" + "\n\n".join(orders_list)
                                response["type"] = "order_list"
                                response["data"] = broader_orders
                            else:
                                response["message"] = "Bạn chưa có đơn hàng nào. Để tiếp tục mua sắm, bạn có thể tìm sản phẩm yêu thích."
                                response["type"] = "no_orders"
                    else:
                        # No specific product info provided - show all recent orders
                        all_orders = ChatbotService.get_user_orders_with_items(db, user_email, {
                            "search_terms": [],
                            "product_type": None,
                            "color": None,
                        }, limit=10)
                        
                        if all_orders:
                            orders_list = []
                            for o in all_orders:
                                products_str = "\n".join([
                                    f"   - {p['name']} (x{p['quantity']})"
                                    for p in o["products"]
                                ])
                                orders_list.append(
                                    f"📦 Đơn hàng #{o['order_id']}\n"
                                    f"   Sản phẩm:\n{products_str}\n"
                                    f"   Tổng tiền: {o['total']:,}đ\n"
                                    f"   Trạng thái: {ChatbotService.get_status_display(o['status'])}\n"
                                    f"   Ngày đặt: {o['date'][:10] if o['date'] else 'N/A'}"
                                )
                            response["message"] = f"Cảm ơn bạn đã tin tưởng và đặt hàng của FashionHouse, tình trạng đơn hàng của bạn hiện tại:\n\n" + "\n\n".join(orders_list)
                            response["type"] = "order_list"
                            response["data"] = all_orders
                        else:
                            response["message"] = "Bạn chưa có đơn hàng nào. Hãy bắt đầu mua sắm để có đơn hàng đầu tiên!"
                            response["type"] = "no_orders"

        elif intent == IntentType.SEARCH_PRODUCT:
            search_params = ChatbotService.extract_search_params(message)
            
            # Build description for user feedback
            desc_parts = []
            if search_params["product_type"]:
                desc_parts.append(search_params["product_type"])
            if search_params["color"]:
                desc_parts.append(f"màu {search_params['color']}")
            if search_params["min_price"] or search_params["max_price"]:
                price_str = ""
                if search_params["min_price"] and search_params["max_price"]:
                    price_str = f"từ {search_params['min_price']:,}đ - {search_params['max_price']:,}đ"
                elif search_params["max_price"]:
                    price_str = f"dưới {search_params['max_price']:,}đ"
                elif search_params["min_price"]:
                    price_str = f"trên {search_params['min_price']:,}đ"
                desc_parts.append(price_str)
            if search_params["gender"]:
                desc_parts.append(f"cho {search_params['gender']}")
            if search_params["search_terms"]:
                desc_parts.extend(search_params["search_terms"])
            
            search_desc = " ".join(desc_parts) if desc_parts else message
            
            products = ChatbotService.search_products(db, search_params)
            
            if products:
                response["message"] = f"Tìm thấy {len(products)} sản phẩm phù hợp"
                if search_desc:
                    response["message"] += f' với "{search_desc}":'
                else:
                    response["message"] += ":"
                response["data"] = products
            else:
                # Try broader search with just the core terms
                fallback_params = {
                    "search_terms": search_params["search_terms"],
                    "product_type": search_params["product_type"],
                    "color": search_params["color"],
                    "min_price": None,
                    "max_price": None,
                }
                broader_products = ChatbotService.search_products(db, fallback_params)
                
                if broader_products:
                    response["message"] = f"Không tìm thấy đúng giá, nhưng đây là gợi ý cho \"{search_desc}\":"
                    response["data"] = broader_products
                elif search_params["search_terms"]:
                    # Try with just keywords
                    fallback_params = {
                        "search_terms": search_params["search_terms"],
                        "product_type": None,
                        "color": None,
                        "min_price": None,
                        "max_price": None,
                    }
                    broader_products = ChatbotService.search_products(db, fallback_params)
                    if broader_products:
                        response["message"] = f"Không tìm thấy chính xác, nhưng đây là gợi ý cho \"{search_desc}\":"
                        response["data"] = broader_products
                    else:
                        response["message"] = f"Rất tiếc, không tìm thấy sản phẩm nào cho \"{search_desc}\". Bạn thử mô tả khác được không?"
                else:
                    response["message"] = "Bạn cần mô tả cụ thể hơn về sản phẩm. Ví dụ: \"tìm giày bệt màu kem dưới 2 triệu\""

        else:
            response["message"] = "Xin lỗi, tôi chưa hiểu ý bạn. Bạn có thể:\n• Tìm sản phẩm: \"tìm giày bệt màu kem dưới 2 triệu\"\n• Xem đơn hàng: \"kiểm tra đơn hàng\"\n• Hỏi nhanh: \"phí ship bao nhiêu\""

        return response
