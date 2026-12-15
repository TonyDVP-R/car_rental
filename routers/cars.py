import base64
import binascii
from pathlib import Path
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_data_dir, get_db
from services.car_service import(
   get_cars,
   get_car,
   create_car,
   update_car,
   patch_car,
   delete_car
)

import schemas

router = APIRouter(prefix='/cars', tags=['Cars'])

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}
MAX_PHOTO_BYTES = 5 * 1024 * 1024
CAR_UPLOADS_DIR = get_data_dir() / "uploads" / "cars"

@router.get('/', response_model=schemas.PaginatedResponse[schemas.CarResponse])
def show_cars(
   filters: schemas.CarQueryParams = Depends(),
   db: Session = Depends(get_db)
   ):
      return get_cars(
         db=db,
         filters=filters
    )

@router.post('/upload-photo', response_model=schemas.CarPhotoUploadResponse)
def upload_car_photo(payload: schemas.CarPhotoUpload):
    data_url = payload.data_url.strip()
    if not data_url.startswith("data:") or ";base64," not in data_url:
        raise HTTPException(status_code=400, detail="Некорректный формат изображения")

    header, b64_data = data_url.split(";base64,", 1)
    mime_type = header[5:].lower().strip()
    ext = ALLOWED_IMAGE_TYPES.get(mime_type)
    if not ext:
        raise HTTPException(
            status_code=400,
            detail="Допустимы только изображения форматов JPG, PNG, WEBP или GIF"
        )

    try:
        raw_bytes = base64.b64decode(b64_data, validate=True)
    except (binascii.Error, ValueError):
        raise HTTPException(status_code=400, detail="Ошибка декодирования изображения")

    if len(raw_bytes) == 0:
        raise HTTPException(status_code=400, detail="Пустой файл изображения")
    if len(raw_bytes) > MAX_PHOTO_BYTES:
        raise HTTPException(status_code=400, detail="Размер изображения не должен превышать 5 МБ")

    CAR_UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}{ext}"
    (CAR_UPLOADS_DIR / filename).write_bytes(raw_bytes)

    return {"photo_url": f"/uploads/cars/{filename}"}

@router.get("/{car_id}", response_model=schemas.CarResponse)
def show_car(car_id: int, db: Session = Depends(get_db)):
  return get_car(db, car_id)

@router.post('/', response_model=schemas.CarResponse, status_code=201)
def post_car(car_in: schemas.CarCreate, db: Session = Depends(get_db)):
    return create_car(db=db, car_data=car_in)

@router.put('/{car_id}', response_model=schemas.CarResponse)
def modify_car(
    car_id: int,
    car_in: schemas.CarCreate,
    db: Session = Depends(get_db)
):
   return update_car(
      db=db,
      car_id=car_id,
      car_data=car_in
   )

@router.patch('/{car_id}', response_model=schemas.CarResponse)
def update_car_partial(
   car_id: int,
   car_in: schemas.CarUpdate,
   db: Session = Depends(get_db)
):
    return patch_car(
       db=db,
       car_id=car_id,
       car_data=car_in
    )

@router.delete('/{car_id}')
def remove_car(
  car_id: int,
  db: Session = Depends(get_db)
):
   return delete_car(db, car_id)
