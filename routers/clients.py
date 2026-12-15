from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from services.client_service import(
    get_all_cl,
    get_client,
    add_db_client,
    put_client,
    patch_client,
    delete_client
)

import schemas

router = APIRouter(prefix="/clients", tags=['Clients'])

@router.get('/', response_model=schemas.PaginatedResponse[schemas.ClientResponse])
def show_clients(
    filters: schemas.ClientQueryParams = Depends(),
    db: Session = Depends(get_db)
):
    return get_all_cl(
        db=db,
        filters=filters
    )

@router.get('/{client_id}', response_model=schemas.ClientResponse)
def show_client(client_id: int, db: Session = Depends(get_db)):
    return get_client(db=db, client_id=client_id)

@router.post('/', response_model=schemas.ClientResponse, status_code=201)
def add_client(client_data: schemas.ClientCreate, db: Session = Depends(get_db)):
    return add_db_client(db=db, client_data=client_data)

@router.put('/{client_id}', response_model=schemas.ClientResponse)
def update_client(
    client_id: int,
    client_in: schemas.ClientCreate,
    db: Session = Depends(get_db)
):
    return put_client(
        client_id=client_id,
        client_data=client_in,
        db=db
    )

@router.patch('/{client_id}', response_model=schemas.ClientResponse)
def update_client_partial(
    client_id: int,
    client_in: schemas.ClientUpdate,
    db: Session = Depends(get_db)
):
    return patch_client(
        client_id=client_id,
        client_data=client_in,
        db=db
    )

@router.delete('/{client_id}')
def remove_client(
    client_id: int,
    db: Session = Depends(get_db)
):
    return delete_client(
        client_id=client_id,
        db=db
    )