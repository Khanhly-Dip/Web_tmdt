import pymysql
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
import requests

# Test API
resp = requests.get("http://localhost:8000/api/products?category_id=Bags&limit=16")
print(f"Status: {resp.status_code}")
print(f"Body: {resp.text[:2000]}")
