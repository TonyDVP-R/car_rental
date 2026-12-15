from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from services.order_service import(
    get_all_orders,
    create_order,
    delete_order
)

import schemas

router = APIRouter(prefix='/orders', tags=['Orders'])

@router.get('/', response_model=
            schemas.PaginatedResponse[schemas.OrderResponse]
            )
def show_all_orders(
    filters: schemas.OrderQueryParams = Depends(),
    db: Session = Depends(get_db)
):
    return get_all_orders(
        db=db,
        filters=filters
    )

@router.post('/', response_model=schemas.OrderResponse, status_code=201)
def post_order(
    order_in: schemas.OrderCreate,
    db: Session = Depends(get_db)
):
    return create_order(
        db=db,
        order_data=order_in
    )

@router.delete('/{order_id}')
def remove_order(
    order_id: int,
    db: Session = Depends(get_db)
):
    return delete_order(
        db=db,
        order_id=order_id
    )
