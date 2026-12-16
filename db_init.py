from datetime import date
from decimal import Decimal
from sqlalchemy import func, inspect, text

from database import Base, SessionLocal, engine
import models as md


def _ensure_columns() -> None:
    """Safely add newly introduced columns if upgrading an older database file."""
    inspector = inspect(engine)
    tables = set(inspector.get_table_names())

    migrations = {
        "k_car": {
            "year": "INTEGER",
            "mileage_km": "INTEGER",
            "license_plate": "VARCHAR(20)",
            "photo_url": "VARCHAR(500)",
        },
        "k_employees": {
            "experience_years": "INTEGER DEFAULT 0",
        },
    }

    with engine.begin() as conn:
        for table_name, cols in migrations.items():
            if table_name not in tables:
                continue
            existing = {col["name"] for col in inspector.get_columns(table_name)}
            for col_name, col_type in cols.items():
                if col_name not in existing:
                    conn.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {col_name} {col_type}"))


def init_database() -> None:
    """Create missing tables and populate starter data if the database is completely empty."""
    Base.metadata.create_all(bind=engine)
    _ensure_columns()

    db = SessionLocal()
    try:
        is_empty = (
            db.query(func.count(md.Car.car_id)).scalar() == 0
            and db.query(func.count(md.Client.client_id)).scalar() == 0
            and db.query(func.count(md.Employee.id)).scalar() == 0
            and db.query(func.count(md.Service.service_id)).scalar() == 0
        )
        if not is_empty:
            return

        cars = [
            md.Car(car_id=1, brand="Toyota", model="Camry 3.5", price_per_day=Decimal("1000.00"), year=2021, mileage_km=64000, license_plate="01KG777ABC", photo_url=None),
            md.Car(car_id=2, brand="BMW", model="X5", price_per_day=Decimal("2000.00"), year=2022, mileage_km=48000, license_plate="01KG555BMW", photo_url=None),
            md.Car(car_id=3, brand="Mercedes-Benz", model="E-Class", price_per_day=Decimal("2100.00"), year=2020, mileage_km=82000, license_plate="01KG700BEN", photo_url=None),
            md.Car(car_id=4, brand="Hyundai", model="Sonata", price_per_day=Decimal("2100.00"), year=2023, mileage_km=25000, license_plate="01KG123HYU", photo_url=None),
            md.Car(car_id=5, brand="Kia", model="K5", price_per_day=Decimal("1500.00"), year=2022, mileage_km=51000, license_plate="01KG888KIA", photo_url=None),
        ]
        clients = [
            md.Client(client_id=1, full_name="Турсунбаев Шавкат", phone="+996507187967"),
            md.Client(client_id=2, full_name="Хакимов Тимур", phone="+996706132629"),
            md.Client(client_id=3, full_name="Токтогулов Байымбет", phone="+996532522255"),
        ]
        employees = [
            md.Employee(id=1, full_name="Азамат Эркинов", adress="г. Бишкек, ул. Киевская, 45", phone_number="+996555123456", identification_number=10405199000123, experience_years=0),
            md.Employee(id=2, full_name="Турсунов Бекболот Осмонович", adress="г.Ош", phone_number="+996220323823", identification_number=22202200100514, experience_years=0),
            md.Employee(id=3, full_name="Зиякулов Анарбек Алмазбекович", adress="г.Ош", phone_number="+996220323825", identification_number=2130320072342234, experience_years=4),
        ]
        services = [
            md.Service(service_id=1, service_name="Детское кресло", price=Decimal("300.00")),
            md.Service(service_id=2, service_name="GPS-навигатор", price=Decimal("400.00")),
            md.Service(service_id=3, service_name="Мойка машины", price=Decimal("500.00")),
        ]
        orders = [
            md.Order(order_id=2, start_date=date(2026, 10, 18), end_date=date(2026, 10, 19), k_client_client_id=1, k_car_car_id=1, total_price=Decimal("1000.00"), k_employees_employee_id=None),
            md.Order(order_id=3, start_date=date(2026, 10, 18), end_date=date(2026, 10, 20), k_client_client_id=2, k_car_car_id=2, total_price=Decimal("4300.00"), k_employees_employee_id=None),
            md.Order(order_id=4, start_date=date(2026, 10, 18), end_date=date(2026, 10, 19), k_client_client_id=1, k_car_car_id=3, total_price=Decimal("2600.00"), k_employees_employee_id=None),
            md.Order(order_id=5, start_date=date(2026, 10, 25), end_date=date(2026, 10, 28), k_client_client_id=1, k_car_car_id=1, total_price=Decimal("3300.00"), k_employees_employee_id=1),
            md.Order(order_id=6, start_date=date(2026, 12, 1), end_date=date(2026, 12, 2), k_client_client_id=1, k_car_car_id=2, total_price=Decimal("2400.00"), k_employees_employee_id=None),
        ]
        order_services = [
            md.OrderService(k_order_order_id=3, k_service_service_id=1),
            md.OrderService(k_order_order_id=5, k_service_service_id=1),
            md.OrderService(k_order_order_id=6, k_service_service_id=2),
            md.OrderService(k_order_order_id=4, k_service_service_id=3),
        ]

        db.add_all(cars + clients + employees + services)
        db.flush()
        db.add_all(orders)
        db.flush()
        db.add_all(order_services)
        db.commit()
        print("[AutoRental DB] Seeded starter data into empty database.")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
