from sqlalchemy.orm import Session
from exceptions import NotFoundException
from repositories.client_repository import(
    get_all_clients,
    get_client_by_id,
    create_client,
    update_db_client,
    delete_db_client
)

from enums import Entity
import schemas

def get_all_cl(
    db: Session,
    filters: schemas.ClientQueryParams
):
    total, clients = get_all_clients(
        db=db,
        skip=filters.skip,
        limit=filters.limit,
        search=filters.search,
        sort=filters.sort
    )

    return {
        'items': [
            schemas.ClientResponse.model_validate(client)
            for client in clients
        ],
        'total': total,
        'skip': filters.skip,
        'limit':filters.limit
    }

def get_client(db: Session, client_id: int):
    client = get_client_by_id(db=db, client_id=client_id)

    if not client:
        raise NotFoundException(Entity.CLIENT)

    return client

def add_db_client(db: Session, client_data: schemas.ClientCreate):
    client_dict = client_data.model_dump()

    return create_client(db=db, client_data=client_dict)

def put_client(
        client_id: int,
        client_data: schemas.ClientCreate,
        db: Session
):
    client = update_db_client(
        db=db,
        client_id=client_id,
        client_data=client_data.model_dump()
    )
    if not client:
        raise NotFoundException(Entity.CLIENT)

    return client

def patch_client(
        client_id: int,
        client_data: schemas.ClientUpdate,
        db: Session
):
    client_dict = client_data.model_dump(exclude_unset=True)

    client = update_db_client(
        db=db,
        client_id=client_id,
        client_data=client_dict
    )
    if not client:
        raise NotFoundException(Entity.CLIENT)

    return client

def delete_client(
        db: Session,
        client_id: int
):
    success = delete_db_client(
        db=db,
        client_id=client_id
    )
    if not success:
        raise NotFoundException(Entity.CLIENT)

    return {"detail": "Клиент успешно удален"}
