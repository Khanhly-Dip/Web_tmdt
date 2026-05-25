"""
Database migration script
"""
import pymysql
from config import get_settings

def get_db_connection():
    settings = get_settings()
    db_url = settings.DATABASE_URL.replace("mysql+pymysql://", "")
    
    parts = db_url.split("@")
    if len(parts) == 2:
        user_pass = parts[0]
        host_db = parts[1]
    else:
        user_pass = "root"
        host_db = parts[0]
    
    user = user_pass.split(":")[0] if ":" in user_pass else user_pass
    password = user_pass.split(":")[1] if ":" in user_pass else ""
    
    host_port_db = host_db.split("/")
    host_port = host_port_db[0]
    database = host_port_db[1].split("?")[0] if len(host_port_db) > 1 else "fashionhouse"
    
    host = host_port.split(":")[0]
    port = int(host_port.split(":")[1]) if ":" in host_port else 3306
    
    return pymysql.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        database=database
    )

def add_role_column():
    """Add role column to users table"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("DESCRIBE users")
        columns = [col[0] for col in cursor.fetchall()]
        
        if 'role' not in columns:
            print("Adding 'role' column to users table...")
            cursor.execute("""
                ALTER TABLE users 
                ADD COLUMN role VARCHAR(50) DEFAULT 'user' NOT NULL AFTER address
            """)
            conn.commit()
            print("Migration successful!")
        else:
            print("Column 'role' already exists.")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"Error adding role column: {e}")

def add_is_default_to_address():
    """Add is_default column to addresss table"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("DESCRIBE addresss")
        columns = [col[0] for col in cursor.fetchall()]
        
        if 'is_default' not in columns:
            print("Adding 'is_default' column to addresss table...")
            cursor.execute("""
                ALTER TABLE addresss 
                ADD COLUMN is_default BOOLEAN DEFAULT FALSE NOT NULL AFTER villages
            """)
            conn.commit()
            print("Migration successful!")
        else:
            print("Column 'is_default' already exists in addresss table.")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"Error adding is_default column: {e}")

def create_order_items_table():
    """Create order_items table"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Check if table exists
        cursor.execute("SHOW TABLES LIKE 'order_items'")
        if not cursor.fetchone():
            print("Creating 'order_items' table...")
            cursor.execute("""
                CREATE TABLE order_items (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    orderId VARCHAR(255) NOT NULL,
                    productId VARCHAR(15) NOT NULL,
                    productPrice DECIMAL(12, 0) NOT NULL,
                    productQuantity INT NOT NULL,
                    productDiscount INT DEFAULT 0,
                    INDEX idx_orderId (orderId),
                    INDEX idx_productId (productId)
                )
            """)
            conn.commit()
            print("Table 'order_items' created successfully!")
        else:
            print("Table 'order_items' already exists.")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"Error creating order_items table: {e}")

def create_orders_table():
    """Create orders table if not exists"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("SHOW TABLES LIKE 'orders'")
        if not cursor.fetchone():
            print("Creating 'orders' table...")
            cursor.execute("""
                CREATE TABLE orders (
                    orderId VARCHAR(255) PRIMARY KEY,
                    email VARCHAR(255) NOT NULL,
                    addressId INT,
                    orderStatus VARCHAR(45) DEFAULT 'pending',
                    totalQuality INT DEFAULT 0,
                    order_Discount INT DEFAULT 0,
                    total_Money_Dis DECIMAL(12, 0) DEFAULT 0,
                    total_Pay DECIMAL(13, 0) DEFAULT 0,
                    Payment VARCHAR(45),
                    time_Update DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX idx_email (email),
                    INDEX idx_orderStatus (orderStatus)
                )
            """)
            conn.commit()
            print("Table 'orders' created successfully!")
        else:
            print("Table 'orders' already exists.")
            
            # Check if total_Pay column exists
            cursor.execute("DESCRIBE orders")
            columns = [col[0] for col in cursor.fetchall()]
            if 'total_Pay' not in columns:
                print("Adding 'total_Pay' column to orders table...")
                cursor.execute("""
                    ALTER TABLE orders ADD COLUMN total_Pay DECIMAL(13, 0) DEFAULT 0 AFTER total_Money_Dis
                """)
                conn.commit()
                print("Column 'total_Pay' added successfully!")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"Error creating orders table: {e}")

def create_payments_table():
    """Create payments table if not exists"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("SHOW TABLES LIKE 'payments'")
        if not cursor.fetchone():
            print("Creating 'payments' table...")
            cursor.execute("""
                CREATE TABLE payments (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    order_id VARCHAR(255) UNIQUE NOT NULL,
                    amount DECIMAL(13, 0) NOT NULL,
                    payment_method VARCHAR(45) NOT NULL,
                    transaction_code VARCHAR(255),
                    status VARCHAR(45) DEFAULT 'pending',
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX idx_order_id (order_id),
                    INDEX idx_status (status)
                )
            """)
            conn.commit()
            print("Table 'payments' created successfully!")
        else:
            print("Table 'payments' already exists.")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"Error creating payments table: {e}")

def run_migration():
    """Run all migrations"""
    print("Running migrations...")
    add_role_column()
    add_is_default_to_address()
    create_orders_table()
    create_order_items_table()
    create_payments_table()
    print("All migrations completed!")

if __name__ == "__main__":
    run_migration()
