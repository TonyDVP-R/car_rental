from sqlalchemy.orm import Session
from exceptions import NotFoundException
from repositories.service_repository import(
    get_all_services,
    get_service_by_id,
    get_service_in_order,
    create_db_service,
    update_db_service,
    delete_db_service
)
import schemas
from enums import Entity

def get_services(
    db: Session,
    filters: schemas.ServiceQueryParams
):
    total, services = get_all_services(
        db=db,
        skip=filters.skip,
        limit=filters.limit,
        search=filters.search,
        sort=filters.sort
    )

    return {
        'items': [
            schemas.ServiceResponse.model_validate(service)
            for service in services
        ],
        'total': total,
        'skip': filters.skip,
        'limit': filters.limit
    }

def get_service(
    db: Session,
    service_id: int
):
    service = get_service_by_id(
        db=db,
        service_id=service_id
    )
    if not service:
        raise NotFoundException(Entity.SERVICE)

    return service

def get_services_in_orders(
        db: Session,
        order_data: schemas.OrderCreate
):
    services = get_service_in_order(
        db=db,
        order_in=order_data
    )

    return services

def create_service(
        db: Session,
        service_data: schemas.ServiceCreate
):
    service = create_db_service(
        db=db,
        service_data=service_data.model_dump()
    )
    if not service:
        raise NotFoundException(Entity.SERVICE)

    return service

def update_service(
        db: Session,
        service_id: int,
        service_data: schemas.ServiceCreate
):
    service = update_db_service(
        db=db,
        service_id=service_id,
        service_data=service_data.model_dump()
    )
    if not service:
        raise NotFoundException(Entity.SERVICE)

    return service

def update_service_partial(
        db: Session,
        service_id: int,
        service_data: schemas.ServiceUpdate
):
    service_dict = service_data.model_dump(exclude_unset=True)

    service = update_db_service(
        db=db,
        service_id=service_id,
        service_data=service_dict
    )
    if not service:
        raise NotFoundException(Entity.SERVICE)

    return service

def delete_service(
    db: Session,
    service_id: int
):
    success = delete_db_service(
        db=db,
        service_id=service_id
    )
    if not success:
        raise NotFoundException(Entity.SERVICE)

    return {'detail': 'Успешно удалено'}