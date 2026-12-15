from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends
from services.service_service import(
    get_services,
    get_service,
    create_service,
    update_service,
    update_service_partial,
    delete_service
)
from database import get_db
import schemas

router = APIRouter(prefix='/services', tags=['Services'])

@router.get('/', response_model=schemas.PaginatedResponse[schemas.ServiceResponse])
def show_services(
    filters: schemas.ServiceQueryParams = Depends(),
    db: Session = Depends(get_db)
):
    return get_services(
        db=db,
        filters=filters
    )

@router.get('/{service_id}', response_model=schemas.ServiceResponse)
def show_service(
    service_id: int,
    db: Session = Depends(get_db)
):
    return get_service(
        db=db,
        service_id=service_id
    )

@router.post('/', response_model=schemas.ServiceResponse, status_code=201)
def post_service(
    service_in: schemas.ServiceCreate,
    db: Session = Depends(get_db)
):
    return create_service(
        db=db,
        service_data=service_in
    )

@router.put('/{service_id}', response_model=schemas.ServiceResponse)
def put_service(
    service_id: int,
    service_in: schemas.ServiceCreate,
    db: Session = Depends(get_db)
):
    return update_service(
        db=db,
        service_id=service_id,
        service_data=service_in
    )

@router.patch('/{service_id}', response_model=schemas.ServiceResponse)
def patch_service(
    service_id: int,
    service_in: schemas.ServiceUpdate,
    db: Session = Depends(get_db)
):
    return update_service_partial(
        db=db,
        service_id=service_id,
        service_data=service_in
    )

@router.delete('/{service_id}')
def remove_service(
    service_id: int,
    db: Session = Depends(get_db)
):
    return delete_service(
        db=db,
        service_id=service_id
    )