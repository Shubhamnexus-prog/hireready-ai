
from pydantic import BaseModel, EmailStr, Field, ConfigDict


# ==========================================
# SIGNUP REQUEST
# ==========================================

class SignupRequest(BaseModel):
    full_name: str = Field(
        min_length=2,
        max_length=120
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128
    )


# ==========================================
# LOGIN REQUEST
# ==========================================

class LoginRequest(BaseModel):
    email: EmailStr

    password: str = Field(
        min_length=1,
        max_length=128
    )


# ==========================================
# JWT TOKEN RESPONSE
# ==========================================

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ==========================================
# USER RESPONSE
# ==========================================

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    is_active: bool
