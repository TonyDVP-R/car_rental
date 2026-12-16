import os
import sys
from pathlib import Path
from urllib.parse import quote_plus

import pymysql
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from config import settings


def get_resource_dir() -> Path:
    """Return directory containing bundled read-only assets (e.g. frontend)."""
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS)
    return Path(__file__).resolve().parent


def get_data_dir() -> Path:
    """Return persistent writable folder for SQLite DB and uploads."""
    if getattr(sys, "frozen", False):
        root = Path(os.environ.get("LOCALAPPDATA", Path.home() / "AppData" / "Local"))
        data_dir = root / "CarRental"
        data_dir.mkdir(parents=True, exist_ok=True)
        return data_dir

    project_dir = Path(__file__).resolve().parent
    if os.access(project_dir, os.W_OK):
        return project_dir

    root = Path(os.environ.get("LOCALAPPDATA", Path.home() / "AppData" / "Local"))
    data_dir = root / "CarRental"
    data_dir.mkdir(parents=True, exist_ok=True)
    return data_dir


def resolve_database_url() -> str:
    explicit_url = os.environ.get("CAR_RENTAL_DATABASE_URL")
    if explicit_url:
        return explicit_url

    try:
        conn = pymysql.connect(
            host=settings.DB_HOST,
            port=settings.DB_PORT,
            user=settings.DB_USER,
            password=settings.DB_PASSWORD,
            connect_timeout=2,
            charset="utf8mb4",
        )
        try:
            with conn.cursor() as cur:
                safe_db_name = settings.DB_NAME.replace("`", "``")
                cur.execute(
                    f"CREATE DATABASE IF NOT EXISTS `{safe_db_name}` "
                    "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
                )
            conn.commit()
        finally:
            conn.close()

        encoded_user = quote_plus(settings.DB_USER)
        encoded_pass = quote_plus(settings.DB_PASSWORD)
        print(f"[AutoRental DB] Connected to MySQL: {settings.DB_HOST}:{settings.DB_PORT}/{settings.DB_NAME}")
        return (
            f"mysql+pymysql://{encoded_user}:{encoded_pass}"
            f"@{settings.DB_HOST}:{settings.DB_PORT}/{settings.DB_NAME}?charset=utf8mb4"
        )
    except Exception as exc:
        sqlite_path = get_data_dir() / "car_rental.db"
        print(f"[AutoRental DB] MySQL unavailable ({exc}). Using SQLite fallback: {sqlite_path}")
        return f"sqlite:///{sqlite_path.as_posix()}"


SQLALCHEMY_DATABASE_URL = resolve_database_url()
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False} if SQLALCHEMY_DATABASE_URL.startswith("sqlite") else {},
    pool_pre_ping=True,
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
