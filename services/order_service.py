from sqlalchemy.orm import Session
from exceptions import NotFoundException, WrongDataException
from enums import Entity
from repositories.order_repository import (
    get_all,
    check_car_overlap,
    create_db_order,
    delete_db_order
)
from repositories.car_repository import get_car_by_id
from repositories.client_repository import get_client_by_id
from repositories.employee_repository import get_employee_by_id
from services.service_service import get_services_in_orders

import schemas

def get_all_orders(
    filters: schemas.OrderQueryParams,
    db: Session
):
    orders, total = get_all(
        db=db,
        start_date=filters.start_date,
        end_date=filters.end_date,
        skip=filters.skip,
        limit=filters.limit,
        search=filters.search,
        sort=filters.sort
    )

    return {
        'items': [
            schemas.OrderResponse.model_validate(order)
            for order in orders
        ],
        'total': total,
        'skip': filters.skip,
        'limit': filters.limit
    }

def create_order(
    db: Session,
    order_data: schemas.OrderCreate
):
    car = get_car_by_id(
        db=db,
        car_id=order_data.k_car_car_id
    )
    if not car:
        raise NotFoundException(Entity.CAR)

    client = get_client_by_id(
        db=db,
        client_id=order_data.k_client_client_id
    )
    if not client:
        raise NotFoundException(Entity.CLIENT)

    if order_data.k_employees_employee_id:
        employee = get_employee_by_id(
            db=db,
            employee_id=order_data.k_employees_employee_id
        )
        if not employee:
            raise NotFoundException(Entity.EMPLOYEE)

    days = (order_data.end_date - order_data.start_date).days
    if days <= 0:
        raise WrongDataException("Дата окончания должна быть позже даты начала")
    
    overlap = check_car_overlap(
        db=db,
        car_id=order_data.k_car_car_id,
        start_date=order_data.start_date,
        end_date=order_data.end_date
    )
    if overlap:
        raise WrongDataException("Этот автомобиль уже забронирован на выбранные даты")

    total_price = days * float(car.price_per_day)

    services = []
    if order_data.service_ids:
        services = get_services_in_orders(
            db=db,
            order_data=order_data
        )
        for service in services:
            total_price += float(service.price)

    order_dict = order_data.model_dump(exclude={"service_ids"})
    order_dict["total_price"] = total_price

    orders = create_db_order(
        db=db,
        order_data=order_dict,
        services=services
    )

    return orders

def delete_order(
    db: Session,
    order_id: int
):
    success = delete_db_order(
        db=db,
        order_id=order_id
    )
    if not success:
        raise NotFoundException(Entity.ORDER)

    return {
        'detail': 'Заказ успешно удален'
    }
