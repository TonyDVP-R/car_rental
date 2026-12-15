from sqlalchemy.orm import Session
from repositories.car_repository import(
    get_all,
    get_car_by_id,
    create,
    update_db_car,
    delete_db_car
) 
from exceptions import NotFoundException
import schemas
from enums import Entity

def get_cars(
    db: Session,
    filters: schemas.CarQueryParams
):
    total, cars = get_all(
        db=db,
        skip=filters.skip,
        limit=filters.limit,
        search=filters.search,
        sort=filters.sort
    )

    return {
        'items': [
            schemas.CarResponse.model_validate(car)
            for car in cars
        ],
        'total': total,
        'skip': filters.skip,
        'limit': filters.limit
    }
    
def get_car(db: Session, car_id: int):
    car = get_car_by_id(db, car_id)

    if not car:
        raise NotFoundException(Entity.CAR)
    
    return car

def create_car(db: Session, car_data: schemas.CarCreate):
    car_dict = car_data.model_dump()
    
    return create(db, car_dict)

def update_car(
        db: Session,
        car_id: int,
        car_data: schemas.CarCreate
):
    car = update_db_car(
        db=db,
        car_id=car_id,
        car_data=car_data.model_dump()
        )
    if not car:
        raise NotFoundException(Entity.CAR)

    return car

def patch_car(
        db: Session,
        car_id: int,
        car_data: schemas.CarUpdate
):
    car_dict = car_data.model_dump(exclude_unset=True)

    car = update_db_car(
        db=db,
        car_id=car_id,
        car_data=car_dict
    )
    if not car:
        raise NotFoundException(Entity.CAR)

    return car

def delete_car(
        db: Session, 
        car_id: int
):
  success = delete_db_car(db, car_id)
  if not success:
    raise NotFoundException(Entity.CAR)
  
  return {"detail": "Машина успешно удалена"}