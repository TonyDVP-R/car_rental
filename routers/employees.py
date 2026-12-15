from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import schemas
from services.employee_service import (
    get_employees,
    get_employee,
    create_employee,
    update_employee,
    patch_employee,
    delete_employee
)

router = APIRouter(prefix="/employees", tags=["Employees"])

@router.get("/", response_model=schemas.PaginatedResponse[schemas.EmployeeResponse])
def show_employees(
    filters: schemas.EmployeeQueryParams = Depends(),
    db: Session = Depends(get_db)
):
    return get_employees(db=db, filters=filters)

@router.get("/{employee_id}", response_model=schemas.EmployeeResponse)
def show_employee(employee_id: int, db: Session = Depends(get_db)):
    return get_employee(db=db, employee_id=employee_id)

@router.post("/", response_model=schemas.EmployeeResponse, status_code=201)
def add_employee(employee_in: schemas.EmployeeCreate, db: Session = Depends(get_db)):
    return create_employee(db=db, employee_data=employee_in)

@router.put("/{employee_id}", response_model=schemas.EmployeeResponse)
def modify_employee(
    employee_id: int,
    employee_in: schemas.EmployeeCreate,
    db: Session = Depends(get_db)
):
    return update_employee(db=db, employee_id=employee_id, employee_data=employee_in)

@router.patch("/{employee_id}", response_model=schemas.EmployeeResponse)
def update_employee_partial(
    employee_id: int,
    employee_in: schemas.EmployeeUpdate,
    db: Session = Depends(get_db)
):
    return patch_employee(db=db, employee_id=employee_id, employee_data=employee_in)

@router.delete("/{employee_id}")
def remove_employee(employee_id: int, db: Session = Depends(get_db)):
    return delete_employee(db=db, employee_id=employee_id)
