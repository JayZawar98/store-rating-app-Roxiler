import os
from datetime import datetime, timedelta, timezone
from typing import Optional

from jose import JWTError, jwt
from fastapi import Cookie, HTTPException, status, Depends
from sqlalchemy.orm import Session

from backend.database import get_db, User

SECRET_KEY = os.getenv("JWT_SECRET", "fallback_secret")
ALGORITHM = "HS256"
COOKIE_NAME = "app_session_id"
TOKEN_EXPIRE_DAYS = 365


def create_access_token(data: dict) -> str:
    """Create a signed JWT token."""
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    """Decode and verify a JWT token, returning None if invalid."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None


def get_current_user(
    app_session_id: Optional[str] = Cookie(default=None),
    db: Session = Depends(get_db),
) -> Optional[User]:
    """Dependency that returns the authenticated user or None."""
    if not app_session_id:
        return None
    payload = decode_token(app_session_id)
    if not payload:
        return None
    user_id: int = payload.get("sub")
    if not user_id:
        return None
    user = db.query(User).filter(User.id == int(user_id)).first()
    return user


def require_auth(current_user: Optional[User] = Depends(get_current_user)) -> User:
    """Dependency that throws 401 if unauthenticated."""
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Please login (10001)",
        )
    return current_user


def require_admin(current_user: User = Depends(require_auth)) -> User:
    """Dependency that throws 403 if the user is not an admin."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have required permission (10002)",
        )
    return current_user


def require_user(current_user: User = Depends(require_auth)) -> User:
    """Dependency that throws 403 if the user's role is not 'user'."""
    if current_user.role != "user":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have required permission (10002)",
        )
    return current_user


def require_store_owner(current_user: User = Depends(require_auth)) -> User:
    """Dependency that throws 403 if the user is not a store_owner."""
    if current_user.role != "store_owner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have required permission (10002)",
        )
    return current_user
