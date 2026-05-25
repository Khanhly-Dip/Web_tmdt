# Hướng Dẫn Cài Đặt Chi Tiết

## Bước 1: Chuẩn Bị Môi Trường

### Cài Đặt Yêu Cầu
1. **Node.js & npm** (v16+): https://nodejs.org/
2. **Python** (v3.9+): https://www.python.org/downloads/
3. **MySQL** (v8.0+): https://www.mysql.com/downloads/
4. **Git**: https://git-scm.com/downloads

### Kiểm Tra Cài Đặt
```bash
node --version      # v16 hoặc cao hơn
npm --version       # 7 hoặc cao hơn
python --version    # 3.9 hoặc cao hơn
mysql --version     # 8.0 hoặc cao hơn
```

## Bước 2: Cài Đặt Backend

### 2.1 Cấu Hình Database

```bash
# Khởi động MySQL
mysql -u root -p

# Tạo database
CREATE DATABASE ecommerce_db;
CREATE USER 'ecommerce'@'localhost' IDENTIFIED BY 'ecommerce123';
GRANT ALL PRIVILEGES ON ecommerce_db.* TO 'ecommerce'@'localhost';
FLUSH PRIVILEGES;

# Chạy SQL initialization script
mysql -u ecommerce -p ecommerce_db < scripts/init_db.sql

# Thoát MySQL
exit
```

### 2.2 Cài Đặt Python Dependencies

```bash
cd backend

# Tạo virtual environment (tuỳ chọn nhưng được khuyến cáo)
python -m venv venv

# Kích hoạt virtual environment
# Trên Windows:
venv\Scripts\activate
# Trên macOS/Linux:
source venv/bin/activate

# Cài đặt dependencies
pip install -r requirements.txt
```

### 2.3 Cấu Hình Environment Variables

```bash
# Tạo file .env từ .env.example (từ thư mục root)
cp .env.example .env

# Chỉnh sửa .env với các giá trị của bạn
# Ví dụ mặc định:
# DATABASE_URL=mysql+pymysql://ecommerce:ecommerce123@localhost:3306/ecommerce_db
# SECRET_KEY=your-secret-key-change-in-production
```

### 2.4 Chạy Backend Server

```bash
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Kết quả:**
```
Uvicorn running on http://127.0.0.1:8000
```

Truy cập: http://localhost:8000/docs (Swagger UI)

## Bước 3: Cài Đặt Frontend

### 3.1 Cài Đặt Dependencies

```bash
# Từ thư mục root của project
npm install
```

### 3.2 Cấu Hình Environment

```bash
# Tạo file .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
```

### 3.3 Chạy Frontend

```bash
npm run dev
```

**Kết quả:**
```
▲ Next.js 16.2.0
- Local:        http://localhost:3000
```

## Bước 4: Kiểm Tra Cài Đặt

### 4.1 Kiểm Tra Backend

Truy cập API endpoints:
- Health Check: http://localhost:8000/health
- API Docs: http://localhost:8000/docs

### 4.2 Kiểm Tra Frontend

Truy cập: http://localhost:3000

Bạn sẽ thấy:
- Trang chủ
- Danh mục sản phẩm
- Nút đăng nhập/đăng ký

## Bước 5: Tạo Dữ Liệu Mẫu (Tùy Chọn)

```bash
# Chạy seed data script
mysql -u ecommerce -p ecommerce_db < scripts/seed_data.sql
```

Điều này sẽ tạo:
- 3 danh mục (Quần áo, Giày dép, Phụ kiện)
- 24 sản phẩm mẫu

## Bước 6: Cài Đặt Thanh Toán (Tùy Chọn)

### 6.1 VNPay Setup

1. Đăng ký tài khoản: https://vnpay.vn/
2. Lấy thông tin:
   - TMN Code
   - Hash Secret
3. Cập nhật `.env`:
```
VNPAY_TMN_CODE=your_tmn_code
VNPAY_HASH_SECRET=your_hash_secret
VNPAY_RETURN_URL=http://localhost:3000/payment-callback
```

### 6.2 Momo Setup

1. Đăng ký tài khoản: https://www.momo.vn/
2. Lấy thông tin:
   - Partner Code
   - Access Key
   - Secret Key
3. Cập nhật `.env`:
```
MOMO_PARTNER_CODE=your_partner_code
MOMO_ACCESS_KEY=your_access_key
MOMO_SECRET_KEY=your_secret_key
MOMO_RETURN_URL=http://localhost:3000/payment-callback
```

## Bước 7: Sử Dụng Docker (Tùy Chọn)

### 7.1 Cài Đặt Docker

- Windows/Mac: https://www.docker.com/products/docker-desktop
- Linux: https://docs.docker.com/install/

### 7.2 Chạy với Docker Compose

```bash
# Từ thư mục root
docker-compose up --build

# Lần chạy sau
docker-compose up

# Dừng
docker-compose down
```

**Endpoints:**
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- MySQL: localhost:3306

## Bước 8: Kiểm Tra Các Tính Năng

### 8.1 Đăng Ký & Đăng Nhập
1. Truy cập http://localhost:3000/auth/register
2. Tạo tài khoản mới
3. Đăng nhập với tài khoản vừa tạo

### 8.2 Xem Sản Phẩm
1. Truy cập http://localhost:3000/products
2. Lọc theo danh mục
3. Tìm kiếm sản phẩm

### 8.3 Giỏ Hàng
1. Thêm sản phẩm vào giỏ
2. Cập nhật số lượng
3. Xem trang /cart

### 8.4 Thanh Toán
1. Từ giỏ hàng, nhấn "Tiếp tục thanh toán"
2. Chọn phương thức thanh toán
3. Nhập địa chỉ giao hàng
4. Hoàn tất thanh toán

### 8.5 Hồ Sơ Cá Nhân
1. Truy cập /profile
2. Xem thông tin cá nhân
3. Xem lịch sử đơn hàng

## Khắc Phục Sự Cố

### Backend không kết nối Database
```bash
# Kiểm tra MySQL chạy
mysql -u root -p

# Kiểm tra credentials trong .env
DATABASE_URL=mysql+pymysql://user:password@host:port/database
```

### Frontend không kết nối Backend
```bash
# Kiểm tra NEXT_PUBLIC_API_URL
# Mở DevTools → Console → Check errors
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev
```

### Port bị chiếm
```bash
# Backend port 8000
lsof -i :8000  # macOS/Linux
netstat -ano | findstr :8000  # Windows

# Frontend port 3000
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows
```

### Database errors
```bash
# Reset database
mysql -u ecommerce -p ecommerce_db < scripts/init_db.sql

# Xóa và tạo lại
mysql -u root -p
DROP DATABASE ecommerce_db;
CREATE DATABASE ecommerce_db;
# ... và tiếp tục như bước 2.1
```

## Deploy Thực Tế

### Frontend - Vercel
```bash
# Push lên GitHub
git push origin main

# Tại Vercel.com:
# 1. Import repository
# 2. Thiết lập environment variables
# 3. Deploy
```

### Backend - Hosting
- **Heroku**: https://www.heroku.com/
- **Railway**: https://railway.app/
- **DigitalOcean**: https://www.digitalocean.com/
- **AWS**: https://aws.amazon.com/

### Database - Cloud
- **AWS RDS**
- **Google Cloud SQL**
- **Managed MySQL providers**

## Cấu Hình Production

### 1. Update SECRET_KEY
```bash
# Tạo SECRET_KEY mạnh
python -c "import secrets; print(secrets.token_urlsafe(32))"

# Cập nhật .env
SECRET_KEY=your_generated_key
```

### 2. CORS Configuration
```python
# Trong config.py
ALLOWED_ORIGINS = [
    "https://yourdomain.com",
    "https://www.yourdomain.com"
]
```

### 3. HTTPS
Đảm bảo sử dụng HTTPS trên production

### 4. Database
Sử dụng managed database service thay vì local

### 5. Environment Variables
Lưu trữ trong:
- Vercel Secrets (Frontend)
- Railway/Heroku Secrets (Backend)

## Thêm Thông Tin

- **API Documentation**: http://localhost:8000/docs
- **Next.js Docs**: https://nextjs.org/docs
- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **SQLAlchemy Docs**: https://www.sqlalchemy.org/

---

**Ghi chú:** Hãy thay thế các placeholder (port, credentials, API keys) bằng giá trị thực tế của bạn.
