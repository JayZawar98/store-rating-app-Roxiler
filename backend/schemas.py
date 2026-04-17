from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional
import re


# ─── Field validators ──────────────────────────────────────────────────────────

def validate_name(v: str) -> str:
    if len(v) < 20:
        raise ValueError("Name must be at least 20 characters")
    if len(v) > 60:
        raise ValueError("Name must be at most 60 characters")
    return v

def validate_password(v: str) -> str:
    if len(v) < 8:
        raise ValueError("Password must be at least 8 characters")
    if len(v) > 16:
        raise ValueError("Password must be at most 16 characters")
    if not re.search(r"[A-Z]", v):
        raise ValueError("Password must contain at least one uppercase letter")
    if not re.search(r"[!@#$%^&*()\-_=+\[\]{};':\"\\|,.<>/?]", v):
        raise ValueError("Password must contain at least one special character")
    return v


# ─── Auth Schemas ──────────────────────────────────────────────────────────────

class RegisterInput(BaseModel):
    name: str
    email: EmailStr
    address: str
    password: str

    @field_validator("name")
    @classmethod
    def check_name(cls, v): return validate_name(v)

    @field_validator("password")
    @classmethod
    def check_password(cls, v): return validate_password(v)


class LoginInput(BaseModel):
    email: EmailStr
    password: str


class UpdatePasswordInput(BaseModel):
    currentPassword: str
    newPassword: str

    @field_validator("newPassword")
    @classmethod
    def check_new_password(cls, v): return validate_password(v)


# ─── Admin Schemas ─────────────────────────────────────────────────────────────

class AddUserInput(BaseModel):
    name: str
    email: EmailStr
    address: str
    password: str
    role: str  # 'admin' | 'user' | 'store_owner'

    @field_validator("name")
    @classmethod
    def check_name(cls, v): return validate_name(v)

    @field_validator("password")
    @classmethod
    def check_password(cls, v): return validate_password(v)

    @field_validator("role")
    @classmethod
    def check_role(cls, v):
        if v not in ("admin", "user", "store_owner"):
            raise ValueError("Role must be admin, user, or store_owner")
        return v


class AddStoreInput(BaseModel):
    name: str
    email: EmailStr
    address: str

    @field_validator("name")
    @classmethod
    def check_name(cls, v): return validate_name(v)


# ─── User Schemas ──────────────────────────────────────────────────────────────

class SubmitRatingInput(BaseModel):
    storeId: int
    ratingValue: float

    @field_validator("ratingValue")
    @classmethod
    def check_rating(cls, v):
        if v < 1 or v > 5:
            raise ValueError("Rating must be between 1 and 5")
        return v
