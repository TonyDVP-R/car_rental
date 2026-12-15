from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload
import models as md

def get_all_services(
    db: Session,
    skip: int,
    limit: int,
    search: str | None,
    sort: str | None
):
    query = db.query(md.Service)

    if search:
        term = f'%{search}%'
        query = query.filter(
            or_(
                md.Service.service_name.ilike(term),
                md.Service.price.ilike(term)
            )
        )

    if sort:
        if sort.lower() == "desc":
            query = query.order_by(
            md.Service.price\
            .desc())
        else:
            query = query.order_by(
                md.Service.price\
                .asc())
            
    total = query.count()
    services = query.offset(skip).limit(limit).all()

    return total, services

def get_service_by_id(
    db: Session,
    service_id: int
):
    return db.query(md.Service)\
    .filter(md.Service.service_id == service_id)\
    .first()

def get_service_in_order(
        db: Session,
        order_in: dict
):
    return db.query(md.Service)\
    .filter(md.Service.service_id.in_(order_in.service_ids))\
    .all()

def create_db_service(
        db: Session,
        service_data: dict
):
    service = md.Service(**service_data)
    db.add(service)
    db.commit()
    db.refresh(service)

    return service

def update_db_service(
        db: Session,
        service_id: int,
        service_data: dict
):
    db_service = get_service_by_id(db, service_id)
    if not db_service:
        return None

    for key, value in service_data.items():
        setattr(db_service, key, value)
    db.commit()
    db.refresh(db_service)

    return db_service

def delete_db_service(
        db: Session,
        service_id: int
):
    service = get_service_by_id(db, service_id)
    if not service:
        return False
    
    db.delete(service)
    db.commit()

    return True
