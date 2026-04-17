from fastapi import APIRouter, Depends, HTTPException, Response, Cookie, status
from sqlalchemy.orm import Session
from typing import Optional
import time

from backend.database import get_db, User
from backend.auth import (
    create_access_token,
    get_current_user,
    require_auth,
    require_admin,
    require_user,
    require_store_owner,
    COOKIE_NAME,
    TOKEN_EXPIRE_DAYS,
)
from backend.schemas import (
    RegisterInput,
    LoginInput,
    UpdatePasswordInput,
    AddUserInput,
    AddStoreInput,
    SubmitRatingInput,
)
from backend.utils.password import hash_password, verify_password, generate_secure_password
from backend.database import Store, Rating
from sqlalchemy import func, and_, or_, asc, desc, text

router = APIRouter()

COOKIE_MAX_AGE = TOKEN_EXPIRE_DAYS * 24 * 60 * 60  # seconds


# ─── Auth Routes ───────────────────────────────────────────────────────────────

@router.get("/api/auth/me")
def get_me(current_user: Optional[User] = Depends(get_current_user)):
    if not current_user:
        return None
    return {
        "id": current_user.id,
        "email": current_user.email,
        "name": current_user.name,
        "role": current_user.role,
        "address": current_user.address,
    }


@router.post("/api/auth/register")
def register(body: RegisterInput, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == body.email).first()
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")

    hashed = hash_password(body.password)
    user = User(
        openId=f"email_{body.email}_{int(time.time() * 1000)}",
        email=body.email,
        name=body.name,
        address=body.address,
        password=hashed,
        loginMethod="email",
        role="user",
    )
    db.add(user)
    db.commit()
    return {"success": True, "message": "Registration successful"}


@router.post("/api/auth/login")
def login(body: LoginInput, response: Response, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user or not user.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not verify_password(body.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": str(user.id)})
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=COOKIE_MAX_AGE,
    )
    return {
        "success": True,
        "user": {"id": user.id, "email": user.email, "name": user.name, "role": user.role},
    }


@router.post("/api/auth/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE_NAME)
    return {"success": True}


# ─── Admin Routes ──────────────────────────────────────────────────────────────

@router.get("/api/admin/dashboard-stats")
def get_dashboard_stats(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_stores = db.query(func.count(Store.id)).scalar() or 0
    total_ratings = db.query(func.count(Rating.id)).scalar() or 0
    return {"totalUsers": total_users, "totalStores": total_stores, "totalRatings": total_ratings}


@router.get("/api/admin/users")
def list_users(
    name: Optional[str] = None,
    email: Optional[str] = None,
    address: Optional[str] = None,
    role: Optional[str] = None,
    sortBy: Optional[str] = None,
    sortOrder: Optional[str] = "asc",
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(User)
    if name:
        query = query.filter(User.name.like(f"%{name}%"))
    if email:
        query = query.filter(User.email.like(f"%{email}%"))
    if address:
        query = query.filter(User.address.like(f"%{address}%"))
    if role:
        query = query.filter(User.role == role)

    if sortBy and hasattr(User, sortBy):
        col = getattr(User, sortBy)
        query = query.order_by(desc(col) if sortOrder == "desc" else asc(col))

    users = query.all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "address": u.address,
            "role": u.role,
            "createdAt": u.createdAt,
        }
        for u in users
    ]


@router.get("/api/admin/users/{user_id}")
def get_user_detail(
    user_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    store_info = None
    if user.role == "store_owner":
        store = db.query(Store).filter(Store.ownerId == user.id).first()
        if store:
            store_info = {
                "storeName": store.name,
                "averageRating": float(store.averageRating or 0),
            }

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "address": user.address,
        "role": user.role,
        "createdAt": user.createdAt,
        "storeInfo": store_info,
    }


@router.post("/api/admin/users")
def add_user(
    body: AddUserInput,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    existing = db.query(User).filter(User.email == body.email).first()
    if existing:
        raise HTTPException(status_code=409, detail="Email already exists")

    hashed = hash_password(body.password)
    user = User(
        openId=f"email_{body.email}_{int(time.time() * 1000)}",
        email=body.email,
        name=body.name,
        address=body.address,
        password=hashed,
        loginMethod="email",
        role=body.role,
    )
    db.add(user)
    db.commit()
    return {"success": True}


@router.get("/api/admin/stores")
def list_stores_admin(
    name: Optional[str] = None,
    email: Optional[str] = None,
    address: Optional[str] = None,
    sortBy: Optional[str] = None,
    sortOrder: Optional[str] = "asc",
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(Store)
    if name:
        query = query.filter(Store.name.like(f"%{name}%"))
    if email:
        query = query.filter(Store.email.like(f"%{email}%"))
    if address:
        query = query.filter(Store.address.like(f"%{address}%"))

    if sortBy and hasattr(Store, sortBy):
        col = getattr(Store, sortBy)
        query = query.order_by(desc(col) if sortOrder == "desc" else asc(col))

    stores = query.all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "email": s.email,
            "address": s.address,
            "averageRating": float(s.averageRating or 0),
            "totalRatings": s.totalRatings or 0,
            "createdAt": s.createdAt,
        }
        for s in stores
    ]


@router.post("/api/admin/stores")
def add_store(
    body: AddStoreInput,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    existing = db.query(User).filter(User.email == body.email).first()
    if existing:
        raise HTTPException(status_code=409, detail="A user with this email already exists")

    initial_password = generate_secure_password()
    hashed = hash_password(initial_password)

    owner = User(
        openId=f"store_{body.email}_{int(time.time() * 1000)}",
        email=body.email,
        name=body.name,
        address=body.address,
        password=hashed,
        loginMethod="email",
        role="store_owner",
    )
    db.add(owner)
    db.flush()  # get the owner.id without committing

    store = Store(
        ownerId=owner.id,
        name=body.name,
        email=body.email,
        address=body.address,
    )
    db.add(store)
    db.commit()

    return {
        "success": True,
        "ownerCredentials": {"email": body.email, "initialPassword": initial_password},
    }


@router.put("/api/admin/change-password")
def admin_change_password(
    body: UpdatePasswordInput,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if not current_user.password:
        raise HTTPException(status_code=401, detail="Password update not available")
    if not verify_password(body.currentPassword, current_user.password):
        raise HTTPException(status_code=401, detail="Current password is incorrect")

    current_user.password = hash_password(body.newPassword)
    db.commit()
    return {"success": True}


# ─── User Routes ───────────────────────────────────────────────────────────────

@router.get("/api/user/stores")
def list_stores_user(
    search: Optional[str] = None,
    current_user: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    query = db.query(Store)
    if search:
        query = query.filter(
            or_(
                Store.name.like(f"%{search}%"),
                Store.address.like(f"%{search}%"),
            )
        )
    stores = query.all()

    result = []
    for store in stores:
        user_rating = (
            db.query(Rating)
            .filter(and_(Rating.userId == current_user.id, Rating.storeId == store.id))
            .first()
        )
        result.append(
            {
                "id": store.id,
                "name": store.name,
                "email": store.email,
                "address": store.address,
                "averageRating": float(store.averageRating or 0),
                "totalRatings": store.totalRatings or 0,
                "userRating": float(user_rating.ratingValue) if user_rating else None,
            }
        )
    return result


@router.post("/api/user/ratings")
def submit_rating(
    body: SubmitRatingInput,
    current_user: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    store = db.query(Store).filter(Store.id == body.storeId).first()
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")

    existing = (
        db.query(Rating)
        .filter(and_(Rating.userId == current_user.id, Rating.storeId == body.storeId))
        .first()
    )

    if existing:
        existing.ratingValue = body.ratingValue
    else:
        new_rating = Rating(
            userId=current_user.id,
            storeId=body.storeId,
            ratingValue=body.ratingValue,
        )
        db.add(new_rating)

    db.flush()

    # Recalculate average atomically
    agg = (
        db.query(
            func.count(Rating.id).label("total"),
            func.avg(Rating.ratingValue).label("average"),
        )
        .filter(Rating.storeId == body.storeId)
        .first()
    )

    store.averageRating = round(float(agg.average or 0), 2)
    store.totalRatings = agg.total or 0
    db.commit()

    return {"success": True}


@router.put("/api/user/change-password")
def user_change_password(
    body: UpdatePasswordInput,
    current_user: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    if not current_user.password:
        raise HTTPException(status_code=401, detail="Password update not available")
    if not verify_password(body.currentPassword, current_user.password):
        raise HTTPException(status_code=401, detail="Current password is incorrect")

    current_user.password = hash_password(body.newPassword)
    db.commit()
    return {"success": True}


# ─── Store Owner Routes ────────────────────────────────────────────────────────

@router.get("/api/store-owner/dashboard")
def store_owner_dashboard(
    current_user: User = Depends(require_store_owner),
    db: Session = Depends(get_db),
):
    store = db.query(Store).filter(Store.ownerId == current_user.id).first()
    if not store:
        raise HTTPException(status_code=404, detail="Store not found for this owner")

    ratings = db.query(Rating).filter(Rating.storeId == store.id).all()

    ratings_with_users = []
    for r in ratings:
        user = db.query(User).filter(User.id == r.userId).first()
        ratings_with_users.append(
            {
                "id": r.id,
                "userName": user.name if user else "Anonymous",
                "ratingValue": float(r.ratingValue),
                "createdAt": r.createdAt,
            }
        )

    return {
        "storeName": store.name,
        "averageRating": float(store.averageRating or 0),
        "totalRatings": store.totalRatings or 0,
        "ratings": ratings_with_users,
    }


@router.put("/api/store-owner/change-password")
def store_owner_change_password(
    body: UpdatePasswordInput,
    current_user: User = Depends(require_store_owner),
    db: Session = Depends(get_db),
):
    if not current_user.password:
        raise HTTPException(status_code=401, detail="Password update not available")
    if not verify_password(body.currentPassword, current_user.password):
        raise HTTPException(status_code=401, detail="Current password is incorrect")

    current_user.password = hash_password(body.newPassword)
    db.commit()
    return {"success": True}
