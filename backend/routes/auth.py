from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from schemas import UserCreate, UserLogin, TokenResponse, UserResponse, UserUpdate
from database import get_db
from services.user_service import UserService
from utils import create_access_token, verify_token, get_user_id_from_token
from utils.dependencies import get_current_user
from datetime import timedelta
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/auth", tags=["authentication"])

@router.post("/register", response_model=TokenResponse)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user"""
    # Check if email already exists
    if UserService.check_email_exists(db, user_data.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    user = UserService.create_user(db, user_data)
    
    # Generate token with user info
    access_token = create_access_token(
        data={"sub": user.id, "roles": user.roles, "email": user.email}
    )
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user)
    )

@router.post("/login", response_model=TokenResponse)
async def login(request: Request, db: Session = Depends(get_db)):
    """Login user"""
    try:
        body = await request.json()
        print(f"[DEBUG] Login request body: {body}")
        logger.info(f"Login request body: {body}")
        
        # Manual validation
        email = body.get("email", "")
        password = body.get("password", "")
        
        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email is required"
            )
        if not password:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password is required"
            )
        
        logger.info(f"Login attempt for email: {email}")
        user = UserService.authenticate_user(db, email, password)
        
        if not user:
            logger.warning(f"Login failed for email: {email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        logger.info(f"Login success for user ID: {user.id}, role: {user.roles}")
        # Generate token with user info
        access_token = create_access_token(
            data={"sub": user.id, "roles": user.roles, "email": user.email}
        )
        
        return TokenResponse(
            access_token=access_token,
            user=UserResponse.model_validate(user)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user = Depends(get_current_user)):
    """Get current user info"""
    return UserResponse.model_validate(current_user)

@router.put("/me", response_model=UserResponse)
def update_user(
    user_data: UserUpdate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update current user"""
    updated_user = UserService.update_user(db, current_user.id, user_data)
    if not updated_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return UserResponse.model_validate(updated_user)

@router.get("/verify", response_model=UserResponse)
def verify_token_endpoint(current_user = Depends(get_current_user)):
    """Verify current token and return user info"""
    return UserResponse.model_validate(current_user)

@router.post("/refresh", response_model=TokenResponse)
def refresh_token(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Refresh access token using current valid token"""
    # Get fresh user data from database
    user = UserService.get_user_by_id(db, current_user.id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Generate new token
    access_token = create_access_token(
        data={"sub": user.id, "roles": user.roles, "email": user.email}
    )
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user)
    )
