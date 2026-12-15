from sqlalchemy import or_, String, cast
from sqlalchemy.orm import Session
import models as md

def get_all_employees(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    search: str | None = None,
    sort: str | None = None
):
    query = db.query(md.Employee)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                md.Employee.full_name.ilike(search_term),
                md.Employee.phone_number.ilike(search_term),
                md.Employee.adress.ilike(search_term),
                cast(md.Employee.identification_number, String).ilike(search_term)
            )
        )

    if sort:
        if sort.lower() == 'desc':
            query = query.order_by(md.Employee.full_name.desc())
        else:
            query = query.order_by(md.Employee.full_name.asc())
    else:
        query = query.order_by(md.Employee.id.desc())

    total = query.count()
    employees = query.offset(skip).limit(limit).all()

    return total, employees

def get_employee_by_id(db: Session, employee_id: int):
    return db.query(md.Employee).filter(md.Employee.id == employee_id).first()

def create_employee(db: Session, employee_data: dict):
    db_employee = md.Employee(**employee_data)
    db.add(db_employee)
    db.commit()
    db.refresh(db_employee)
    return db_employee

def update_db_employee(db: Session, employee_id: int, employee_data: dict):
    db_employee = get_employee_by_id(db, employee_id)
    if not db_employee:
        return None

    for key, value in employee_data.items():
        setattr(db_employee, key, value)

    db.commit()
    db.refresh(db_employee)
    return db_employee

def delete_db_employee(db: Session, employee_id: int):
    db_employee = get_employee_by_id(db, employee_id)
    if not db_employee:
        return False

    db.delete(db_employee)
    db.commit()
    return True
