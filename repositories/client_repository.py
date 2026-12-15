from sqlalchemy import or_
from sqlalchemy.orm import Session
import models as md

def get_all_clients(
    db: Session,
    skip: int,
    limit: int,
    search: str | None,
    sort: str | None        
):
    query = db.query(md.Client)

    if search:
        term = f'%{search}%'
        query = query.filter(
            or_(
                md.Client.full_name.ilike(term),
                md.Client.phone.ilike(term)
            )
        )

    if sort:
        if sort.lower() == 'desc':
            query = query.order_by(
                md.Client.full_name\
                .desc()
            )
        else:
            query = query.order_by(
                md.Client.full_name\
                .asc()
            )
    total = query.count()
    clients = query.offset(skip).limit(limit)\
    .all()

    return total, clients

def get_client_by_id(db: Session, client_id: int):
    return db.query(md.Client)\
    .filter(md.Client.client_id == client_id)\
    .first()

def create_client(db: Session, client_data: dict):
    db_client = md.Client(**client_data)
    db.add(db_client)
    db.commit()
    db.refresh(db_client)

    return db_client

def update_db_client(
        db: Session,
        client_id: int,
        client_data: dict
):
    db_client = get_client_by_id(db=db, client_id=client_id)
    if not db_client:
        return None

    for key, value in client_data.items():
        setattr(db_client, key, value)

    db.commit()
    db.refresh(db_client)

    return db_client

def delete_db_client(
        db: Session,
        client_id: int
):
    db_client = get_client_by_id(db, client_id)
    if not db_client:
        return False

    db.delete(db_client)
    db.commit()

    return True
