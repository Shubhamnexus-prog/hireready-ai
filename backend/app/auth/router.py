
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database.connection import get_db
from app.models.user import User

from app.schemas.auth import (
    SignupRequest,
    LoginRequest,
    TokenResponse,
    UserResponse
)

from app.auth.security import (
    hash_password,
    verify_password,
    create_access_token
)

from app.auth.dependencies import get_current_user


# ==========================================
# AUTHENTICATION ROUTER
# ==========================================

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# ==========================================
# SIGNUP
# ==========================================

@router.post(
    "/signup",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def signup(
    data: SignupRequest,
    db: Session = Depends(get_db)
):

    # Normalize email
    email = str(data.email).strip().lower()

    # Check existing user
    existing_user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    # Generate secure password hash
    secured_password = hash_password(data.password)

    # Create new user
    user = User(
        full_name=data.full_name.strip(),
        email=email,

        # Both fields receive the same secure hash
        # to support the old NOT NULL database column.
        password=secured_password,
        hashed_password=secured_password,

        is_active=True
    )

    try:

        db.add(user)

        db.commit()

        db.refresh(user)

        return user

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    except Exception:

        db.rollback()

        raise


# ==========================================
# LOGIN
# ==========================================

@router.post(
    "/login",
    response_model=TokenResponse
)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):

    # Normalize email
    email = str(data.email).strip().lower()

    # Find user
    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    # Verify user and password
    if (
        not user
        or not user.hashed_password
        or not verify_password(
            data.password,
            user.hashed_password
        )
    ):

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )

    # Check account status
    if not user.is_active:

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is disabled"
        )

    # Generate JWT access token
    access_token = create_access_token(user.id)

    return TokenResponse(
        access_token=access_token,
        token_type="bearer"
    )


# ==========================================
# GET CURRENT USER
# ==========================================

@router.get(
    "/me",
    response_model=UserResponse
)
def get_me(
    current_user: User = Depends(get_current_user)
):

    return current_user
