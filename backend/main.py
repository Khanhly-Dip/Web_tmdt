from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import get_settings
from database import Base, engine
from routes import auth, products, cart, orders, payment, admin_users, admin_dashboard, admin_orders, admin_products, address, recommendations, chatbot
from models import User, Product, Category, Cart, Order, OrderItem, Payment, Address
import logging

# Configure logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize settings
settings = get_settings()

# Create tables
from contextlib import suppress
from sqlalchemy.exc import OperationalError

# Create missing tables only (skip tables that already exist)
with suppress(OperationalError):
    Base.metadata.create_all(bind=engine)

# Create FastAPI app
app = FastAPI(
    title="Fashion E-Commerce API",
    description="API for fashion e-commerce platform",
    version="1.0.0",
    redirect_slashes=False,
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(products.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(payment.router)
app.include_router(admin_users.router)
app.include_router(admin_dashboard.router)
app.include_router(admin_orders.router)
app.include_router(admin_products.router)
app.include_router(address.router)
app.include_router(recommendations.router)
app.include_router(chatbot.router)


@app.on_event("startup")
def _agent_debug_startup():
    # #region agent log
    from agent_debug import agent_debug_log

    agent_debug_log("backend/main.py", "fastapi.startup", "S", {"status": "ok"})
    # #endregion agent log


@app.get("/", tags=["health"])
def read_root():
    """Health check endpoint"""
    return {
        "message": "Welcome to Fashion E-Commerce API",
        "status": "running",
        "version": "1.0.0"
    }

@app.get("/health", tags=["health"])
def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}

@app.get("/test-cors", tags=["test"])
def test_cors():
    """Test CORS endpoint"""
    return {"cors": "working", "message": "CORS is enabled"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
