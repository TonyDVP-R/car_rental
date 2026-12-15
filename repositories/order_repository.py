from sqlalchemy import cast, String, or_
from sqlalchemy.orm import Session, selectinload
import models as md
from datetime import date

def get_all(
    start_date: date | None,
    end_date: date | None,
    skip: int,
    limit: int,
    search: str | None,
    sort: str | None,
    db: Session
):
    query = (
        db.query(md.Order)
        .join(md.Order.client)
        .join(md.Order.car)
        .options(
            selectinload(md.Order.client),
            selectinload(md.Order.car),
            selectinload(md.Order.services),
            selectinload(md.Order.employee)
        )
    )
    
    if start_date:
        query = query.filter(
            md.Order.start_date >= start_date
        )

    if end_date:
        query = query.filter(
            md.Order.end_date <= end_date
        )

    if search:
        search_term = f"%{search}%"

        query = query.filter(
            or_(
                md.Car.brand.ilike(search_term),
                md.Car.model.ilike(search_term),
                md.Client.full_name.ilike(search_term),
                cast(md.Order.start_date, String).ilike(search_term),
                md.Order.total_price.ilike(search_term)
            )
        )

    if sort and sort.lower() == "desc":
        query = query.order_by(
            md.Order.start_date.desc()
        )
    else:
        query = query.order_by(
            md.Order.start_date.asc()
        )

    total = query.count()
    orders = (
        query\
        .offset(skip)\
        .limit(limit)\
        .all()
    )

    return orders, total

def check_car_overlap(db: Session, car_id: int, start_date: date, end_date: date):
    return db.query(md.Order).filter(
        md.Order.k_car_car_id == car_id,
        md.Order.start_date < end_date,
        md.Order.end_date > start_date
    ).first()

def create_db_order(db: Session, order_data: dict, services: list):
    db_order = md.Order(**order_data)
    db.add(db_order)
    db.flush()

    for service in services:
        order_service = md.OrderService(
            k_order_order_id=db_order.order_id,
            k_service_service_id=service.service_id,
        )

        db.add(order_service)
    db.commit()
    db.refresh(db_order)

    return db_order

def delete_db_order(
        db: Session,
        order_id: int
):
    order = db.query(md.Order)\
    .filter(
        md.Order.order_id == order_id
    ).first()
    if not order:
        return False

    db.delete(order)
    db.commit()

    return True