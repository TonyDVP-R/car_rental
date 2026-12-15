from sqlalchemy import or_, cast, String
from sqlalchemy.orm import Session
import models as md

def get_all(
    db: Session,
    skip: int,
    limit: int,
    search: str | None,
    sort: str | None
):
    query = db.query(md.Car)

    if search:
        term = f'%{search}%'
        query = query.filter(
            or_(
                md.Car.brand.ilike(term),
                md.Car.model.ilike(term),
                md.Car.license_plate.ilike(term),
                cast(md.Car.year, String).ilike(term),
                cast(md.Car.price_per_day, String).ilike(term)
            )
        )

    if sort:
        if sort.lower() == 'desc':
            query = query.order_by(
                md.Car.price_per_day\
                .desc()
            )
        else:
            query = query.order_by(
                md.Car.price_per_day\
                .asc()
            )
    total = query.count()

    cars = query.offset(skip).limit(limit)\
    .all()

    return total, cars
        
def get_car_by_id(
        db: Session,
        car_id: int
    ):
    return db.query(md.Car)\
    .filter(md.Car.car_id == car_id)\
    .first()

def create(db: Session, car_data: dict):
    db_car = md.Car(**car_data)
    db.add(db_car)
    db.commit()
    db.refresh(db_car)

    return db_car

def update_db_car(
        db: Session,
        car_id: int,
        car_data: dict
):
    db_car = get_car_by_id(db, car_id)
    if not db_car:
        return None

    for key, value in car_data.items():
        setattr(db_car, key, value)

    db.commit()
    db.refresh(db_car)

    return db_car

def delete_db_car(
        db: Session,
        car_id: int
):

    db_car = get_car_by_id(db=db, car_id=car_id)
    if not db_car:
        return False

    db.delete(db_car)
    db.commit()

    return True