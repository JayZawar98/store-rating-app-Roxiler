from sqlalchemy import create_engine, Column, Integer, String, Enum, DECIMAL, TIMESTAMP, Index, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from sqlalchemy.sql import func
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "")
# Fix dialect for SQLAlchemy if just "mysql" is provided
if DATABASE_URL.startswith("mysql://"):
    DATABASE_URL = DATABASE_URL.replace("mysql://", "mysql+pymysql://", 1)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    openId = Column(String(64), nullable=False, unique=True)
    name = Column(String(60), nullable=True)
    email = Column(String(320), nullable=False)
    address = Column(String(400), nullable=True)
    password = Column(String(255), nullable=True)
    loginMethod = Column(String(64), nullable=True)
    role = Column(Enum("admin", "user", "store_owner"), nullable=False, default="user")
    createdAt = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updatedAt = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())
    lastSignedIn = Column(TIMESTAMP, nullable=False, server_default=func.now())

    __table_args__ = (
        Index("email_idx", "email"),
        Index("role_idx", "role"),
    )


class Store(Base):
    __tablename__ = "stores"

    id = Column(Integer, primary_key=True, autoincrement=True)
    ownerId = Column(Integer, nullable=False)
    name = Column(String(255), nullable=False)
    email = Column(String(320), nullable=False)
    address = Column(String(400), nullable=False)
    averageRating = Column(DECIMAL(3, 2), default=0.00)
    totalRatings = Column(Integer, default=0)
    createdAt = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updatedAt = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        Index("ownerId_idx", "ownerId"),
        Index("name_idx", "name"),
    )


class Rating(Base):
    __tablename__ = "ratings"

    id = Column(Integer, primary_key=True, autoincrement=True)
    userId = Column(Integer, nullable=False)
    storeId = Column(Integer, nullable=False)
    ratingValue = Column(DECIMAL(2, 1), nullable=False)
    createdAt = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updatedAt = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        Index("userId_storeId_idx", "userId", "storeId"),
        Index("storeId_idx", "storeId"),
    )


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
