"""
Script để sửa lỗi MySQL Collation:
Illegal mix of collations (utf8mb4_general_ci,IMPLICIT) and (utf8mb4_0900_ai_ci,IMPLICIT)
"""
import pymysql
from config import get_settings

def fix_collation():
    settings = get_settings()
    
    # Parse database URL để lấy thông tin kết nối
    db_url = settings.DATABASE_URL
    # Format: mysql+pymysql://user:password@host:port/database?charset=utf8mb4
    
    # Extract password từ DATABASE_URL hoặc sử dụng giá trị mặc định
    password = ""
    if "@" in db_url:
        # Parse user:password@host
        auth_part = db_url.split("@")[0].replace("mysql+pymysql://", "")
        if ":" in auth_part:
            password = auth_part.split(":")[1]
    
    # Kết nối database
    connection = pymysql.connect(
        host='localhost',
        user='root',
        password=password,
        database='fashionhouse',
        charset='utf8mb4'
    )
    
    try:
        with connection.cursor() as cursor:
            # 0. Disable foreign key checks
            print("0. Đang tắt kiểm tra foreign key...")
            cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
            
            # 1. Sửa collation cho toàn bộ database thành utf8mb4_general_ci
            print("1. Đang sửa collation cho database...")
            cursor.execute("ALTER DATABASE fashionhouse CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci")
            
            # 2. Lấy danh sách các bảng
            print("2. Đang lấy danh sách bảng...")
            cursor.execute("SHOW TABLES")
            tables = cursor.fetchall()
            print(f"Tìm thấy {len(tables)} bảng")
            
            # 3. Sửa collation cho từng bảng và các cột VARCHAR/TEXT
            for (table_name,) in tables:
                print(f"3. Đang sửa bảng: {table_name}")
                
                # Convert bảng sang utf8mb4_general_ci
                cursor.execute(f"ALTER TABLE {table_name} CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci")
                print(f"   - Đã convert bảng {table_name}")
                
                # Sửa các cột VARCHAR và TEXT
                cursor.execute(f"""
                    SELECT COLUMN_NAME, DATA_TYPE, COLLATION_NAME 
                    FROM INFORMATION_SCHEMA.COLUMNS 
                    WHERE TABLE_SCHEMA = 'fashionhouse' 
                    AND TABLE_NAME = '{table_name}' 
                    AND COLLATION_NAME IS NOT NULL
                    AND COLLATION_NAME != 'utf8mb4_general_ci'
                """)
                columns_to_fix = cursor.fetchall()
                
                for col_name, data_type, coll in columns_to_fix:
                    try:
                        if 'text' in data_type.lower() or 'varchar' in data_type.lower():
                            cursor.execute(f"""
                                ALTER TABLE {table_name} 
                                MODIFY COLUMN `{col_name}` {data_type} 
                                CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci
                            """)
                            print(f"   - Đã sửa cột: {col_name} ({coll} -> utf8mb4_general_ci)")
                    except Exception as e:
                        print(f"   - Lỗi khi sửa cột {col_name}: {e}")
            
            # 4. Enable lại foreign key checks
            print("4. Đang bật lại kiểm tra foreign key...")
            cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
            
            # 5. Sửa các indexes có thể bị ảnh hưởng
            print("5. Đang rebuild indexes...")
            cursor.execute("ALTER TABLE orders ORDER BY time_Update DESC")
            
            connection.commit()
            print("\n✅ Hoàn tất! Tất cả collation đã được sửa thành utf8mb4_general_ci")
            
    except Exception as e:
        print(f"\n❌ Lỗi: {e}")
        connection.rollback()
    finally:
        connection.close()

if __name__ == "__main__":
    fix_collation()
