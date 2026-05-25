# Quick Start Guide - Hướng Dẫn Nhanh

## 1 Phút: Hiểu Cấu Trúc

```
project/
├── frontend/          → Next.js app (npm run dev)
├── backend/           → FastAPI (python -m uvicorn main:app --reload)
├── scripts/           → Database setup
└── docker-compose.yml → One-command startup
```

## 3 Phút: Khởi Động

### Option A: Docker (Recommended)
```bash
# Chạy tất cả (MySQL + Backend + Frontend)
docker-compose up --build

# Access:
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
```

### Option B: Manual Setup
```bash
# Terminal 1 - Backend
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload

# Terminal 2 - Frontend
npm install
npm run dev

# Terminal 3 - Database
mysql -u ecommerce -p ecommerce_db < scripts/init_db.sql
```

## 5 Phút: Kiểm Tra Chức Năng

### 1. Trang Chủ
Visit: http://localhost:3000
- Xem danh mục, sản phẩm nổi bật

### 2. Đăng Ký
Visit: http://localhost:3000/auth/register
```
Email: test@example.com
Password: Password123
Full Name: Test User
```

### 3. Xem Sản Phẩm
Visit: http://localhost:3000/products
- Lọc theo danh mục
- Tìm kiếm sản phẩm
- Click vào chi tiết

### 4. Giỏ Hàng
Click "Add to Cart" → Visit /cart
- Adjust số lượng
- Thấy tổng tiền

### 5. Thanh Toán
From /cart → Click "Thanh toán"
- Enter địa chỉ
- Chọn VNPay hoặc Momo
- Complete payment

### 6. Hồ Sơ
Visit: http://localhost:3000/profile
- Xem thông tin
- Xem lịch sử đơn

## API Testing (Postman)

### Register
```
POST http://localhost:8000/api/auth/register
{
  "email": "user@example.com",
  "password": "Password123",
  "full_name": "John Doe",
  "phone": "0912345678",
  "address": "123 Main St"
}
```

### Login
```
POST http://localhost:8000/api/auth/login
{
  "email": "user@example.com",
  "password": "Password123"
}
```

### Get Products
```
GET http://localhost:8000/api/products?limit=10&skip=0
GET http://localhost:8000/api/products?category_id=1
GET http://localhost:8000/api/products?search=áo
```

### Add to Cart (needs token from login)
```
POST http://localhost:8000/api/cart
Headers: Authorization: Bearer <token>
{
  "product_id": 1,
  "quantity": 2
}
```

## Cấu Hình VNPay/Momo

### Development
Bỏ qua thanh toán thực - sử dụng test mode

### Production
1. Đăng ký account VNPay/Momo
2. Lấy API credentials
3. Update `.env`:
```
VNPAY_TMN_CODE=your_code
VNPAY_HASH_SECRET=your_secret
```

## Các Thư Mục Quan Trọng

### Backend
```
backend/
├── models/       → Database models
├── routes/       → API endpoints
├── services/     → Business logic
└── schemas/      → Input validation
```

### Frontend
```
app/
├── page.tsx      → Home page
├── products/     → Product pages
├── cart/         → Cart page
├── auth/         → Login/Register
└── checkout/     → Checkout page

lib/
├── api.ts        → API calls
└── context.tsx   → Auth state
```

## Common Commands

### Backend
```bash
cd backend
pip install -r requirements.txt      # Install deps
python -m uvicorn main:app --reload  # Run dev server
python -m pytest                      # Run tests
```

### Frontend
```bash
npm install                    # Install deps
npm run dev                   # Run dev server
npm run build                 # Production build
npm run lint                  # Check code
```

### Database
```bash
mysql -u ecommerce -p ecommerce_db < scripts/init_db.sql  # Setup
mysql -u ecommerce -p ecommerce_db < scripts/seed_data.sql # Add sample data
```

### Docker
```bash
docker-compose up              # Start all services
docker-compose down            # Stop all services
docker-compose logs -f         # View logs
docker-compose exec mysql mysql -u ecommerce -p  # Access MySQL
```

## Troubleshooting

### "Cannot connect to Backend"
```bash
# Check if backend is running
curl http://localhost:8000/health

# Check port 8000 is free
lsof -i :8000  # macOS/Linux
netstat -ano | findstr :8000  # Windows
```

### "Database connection error"
```bash
# Check MySQL is running
mysql -u root -p

# Check .env DATABASE_URL
# Default: mysql+pymysql://ecommerce:ecommerce123@localhost/ecommerce_db

# Verify database exists
SHOW DATABASES;
```

### "Port 3000 already in use"
```bash
# Find and kill process using port 3000
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9  # macOS/Linux
netstat -ano | findstr :3000 | findstr LISTENING | awk '{print $5}' | xargs taskkill /PID /F  # Windows
```

### "ModuleNotFoundError: No module named..."
```bash
# Reinstall Python dependencies
cd backend
pip install --upgrade -r requirements.txt
```

## Files to Edit for Customization

### Colors & Branding
- `lib/colors.ts` - Color scheme
- `components/header.tsx` - Logo/branding
- `tailwind.config.ts` - Theme config

### API URLs
- `lib/api.ts` - API_BASE_URL
- `.env.local` - NEXT_PUBLIC_API_URL

### Database
- `backend/config.py` - DATABASE_URL
- `scripts/init_db.sql` - Schema
- `scripts/seed_data.sql` - Sample data

### Payment
- `.env` - VNPay/Momo credentials
- `backend/services/payment_service.py` - Payment logic

## Database Tables at a Glance

| Table | Columns | Purpose |
|-------|---------|---------|
| users | id, email, password_hash, full_name, phone, address | User accounts |
| categories | id, name, description | Product categories |
| products | id, name, price, quantity, category_id, image_url | Fashion items |
| cart_items | id, user_id, product_id, quantity | Shopping cart |
| orders | id, user_id, total_price, status, shipping_address | Customer orders |
| order_items | id, order_id, product_id, quantity, price | Order details |
| payments | id, order_id, amount, payment_method, status | Payment records |

## Key Features Implemented

✅ User Authentication (Register/Login/Logout)
✅ Product Browsing (List/Detail/Search/Filter)
✅ Shopping Cart (Add/Update/Delete/Clear)
✅ Order Management (Create/View/Cancel)
✅ Payment Gateway (VNPay/Momo)
✅ User Profile (View/Edit/History)
✅ Responsive Design
✅ Database Validation
✅ JWT Security
✅ Error Handling

## Environment Variables Checklist

```
[ ] DATABASE_URL configured
[ ] SECRET_KEY set (not 'your-secret-key')
[ ] NEXT_PUBLIC_API_URL set to backend URL
[ ] VNPAY_TMN_CODE filled (for testing/production)
[ ] VNPAY_HASH_SECRET filled
[ ] MOMO credentials filled
```

## Performance Tips

1. **Database**: Indexes on frequently queried fields ✓
2. **API**: Pagination implemented ✓
3. **Frontend**: Image lazy loading ready
4. **Caching**: Cache headers configured ✓

## Security Checklist

✅ Passwords hashed with bcrypt
✅ JWT tokens with expiration
✅ SQL injection prevention
✅ CORS configured
✅ Input validation
✅ Environment variables for secrets
✅ HTTPS ready

## Next Steps

1. **Customize**: Update colors, logo, product categories
2. **Data**: Add your products via admin or scripts
3. **Payment**: Configure real VNPay/Momo accounts
4. **Deploy**: Push to Vercel (frontend) + Heroku (backend)
5. **Test**: Run full user flow from signup to order
6. **Monitor**: Set up logging and error tracking
7. **Scale**: Add caching, optimize queries, CDN

## Deploy Checklist

**Frontend (Vercel)**
- [ ] Connect GitHub repo
- [ ] Set NEXT_PUBLIC_API_URL env var
- [ ] Deploy

**Backend (Railway/Heroku)**
- [ ] Set DATABASE_URL
- [ ] Set SECRET_KEY
- [ ] Set payment credentials
- [ ] Deploy

**Database**
- [ ] Use managed MySQL (AWS RDS, etc)
- [ ] Configure backups
- [ ] Set up SSL

## Support Resources

- **API Docs**: http://localhost:8000/docs (Swagger UI)
- **Code**: Well-commented throughout
- **Docs**: README.md, SETUP.md, PROJECT_SUMMARY.md
- **Issues**: Check troubleshooting section

---

**Ready to start? Pick Option A or B above and you'll have a full e-commerce store running in minutes!**
