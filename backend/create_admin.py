"""Create admin user script"""
import sys
sys.path.insert(0, '.')

from database import SessionLocal
from models.user import User
from utils import hash_password

def create_admin_user():
    db = SessionLocal()
    try:
        # Delete existing admin if any
        existing = db.query(User).filter(User.email == "admin@fashionhouse.com").first()
        if existing:
            db.delete(existing)
            db.commit()
            print("Deleted existing admin user")
        
        # Create admin user with correct hash method
        admin = User(
            email="admin@fashionhouse.com",
            password_hash=hash_password("admin123"),
            full_name="Administrator",
            phone="0912345678",
            roles="admin"
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
        print(f"Admin user created: {admin.email}")
        print(f"Password: admin123")
        print(f"Role: {admin.roles}")
    finally:
        db.close()

if __name__ == "__main__":
    create_admin_user()
