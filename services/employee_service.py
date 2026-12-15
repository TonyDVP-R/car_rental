from sqlalchemy.orm import Session
from exceptions import NotFoundException
from enums import Entity
import schemas
from repositories.employee_repository import (
    get_all_employees,
    get_employee_by_id,
    create_employee as create_db_employee,
    update_db_employee,
    delete_db_employee
)

def get_employees(db: Session, filters: schemas.EmployeeQueryParams):
    total, employees = get_all_employees(
        db=db,
        skip=filters.skip,
        limit=filters.limit,
        search=filters.search,
        sort=filters.sort
    )

    return {
        'items': [
            schemas.EmployeeResponse.model_validate(emp)
            for emp in employees
        ],
        'total': total,
        'skip': filters.skip,
        'limit': filters.limit
    }

def get_employee(db: Session, employee_id: int):
    emp = get_employee_by_id(db, employee_id)
    if not emp:
        raise NotFoundException(Entity.EMPLOYEE)
    return emp

def create_employee(db: Session, employee_data: schemas.EmployeeCreate):
    emp_dict = employee_data.model_dump(exclude_unset=True)
    return create_db_employee(db, emp_dict)

def update_employee(db: Session, employee_id: int, employee_data: schemas.EmployeeCreate):
    emp = update_db_employee(db, employee_id, employee_data.model_dump())
    if not emp:
        raise NotFoundException(Entity.EMPLOYEE)
    return emp

def patch_employee(db: Session, employee_id: int, employee_data: schemas.EmployeeUpdate):
    emp_dict = employee_data.model_dump(exclude_unset=True)
    emp = update_db_employee(db, employee_id, emp_dict)
    if not emp:
        raise NotFoundException(Entity.EMPLOYEE)
    return emp

def delete_employee(db: Session, employee_id: int):
    success = delete_db_employee(db, employee_id)
    if not success:
        raise NotFoundException(Entity.EMPLOYEE)
    return {"detail": "Сотрудник успешно удален"}
