from pydantic import BaseModel, Field
from decimal import Decimal
from datetime import date
from typing import (
   Literal,
   Generic,
   TypeVar
)

T = TypeVar('T')

class QueryParams(BaseModel):
    skip: int = 0
    limit: int = 10
    search: str | None = None
    sort: Literal['asc', 'desc'] | None = None

# =========================
# CAR SCHEMAS
# =========================
class CarResponse(BaseModel):
    car_id: int
    brand: str
    model: str
    price_per_day: Decimal
    year: int | None = None
    mileage_km: int | None = None
    license_plate: str | None = None
    photo_url: str | None = None

    class Config:
        from_attributes = True

class CarCreate(BaseModel):
    brand: str = Field(min_length=2, max_length=50)
    model: str = Field(min_length=2, max_length=50)
    price_per_day: Decimal
    year: int | None = None
    mileage_km: int | None = None
    license_plate: str | None = Field(None, max_length=20)
    photo_url: str | None = Field(None, max_length=500)

class CarUpdate(BaseModel):
    brand: str | None = Field(None, min_length=2, max_length=50)
    model: str | None = Field(None, min_length=2, max_length=50)
    price_per_day: Decimal | None = Field(None, gt=0)
    year: int | None = None
    mileage_km: int | None = None
    license_plate: str | None = Field(None, max_length=20)
    photo_url: str | None = Field(None, max_length=500)

class CarPhotoUpload(BaseModel):
    data_url: str = Field(min_length=10)

class CarPhotoUploadResponse(BaseModel):
    photo_url: str

class CarQueryParams(QueryParams):
    pass

# =========================
# CLIENT SCHEMAS
# =========================
class ClientResponse(BaseModel):
    client_id: int
    full_name: str
    phone: str | None = None

    class Config:
        from_attributes = True

class ClientCreate(BaseModel):
    full_name: str = Field(min_length=6, max_length=100)
    phone: str | None = Field(None, min_length=9, max_length=13)

class ClientUpdate(BaseModel):
    full_name: str | None = Field(None, min_length=6, max_length=100)
    phone: str | None = Field(None, min_length=9, max_length=13)

class ClientQueryParams(QueryParams):
    pass

# =========================
# EMPLOYEE SCHEMAS
# =========================
class EmployeeCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=70)
    adress: str | None = Field(None, max_length=100)
    phone_number: str | None = Field(None, max_length=13)
    identification_number: int | None = None
    experience_years: int | None = Field(0, ge=0, le=70)

class EmployeeResponse(BaseModel):
    id: int
    full_name: str
    adress: str | None = None
    phone_number: str | None = None
    identification_number: int | None = None
    experience_years: int | None = 0

    class Config:
        from_attributes = True

class EmployeeUpdate(BaseModel):
    full_name: str | None = Field(None, min_length=2, max_length=70)
    adress: str | None = Field(None, max_length=100)
    phone_number: str | None = Field(None, max_length=13)
    identification_number: int | None = None
    experience_years: int | None = Field(None, ge=0, le=70)

class EmployeeQueryParams(QueryParams):
    pass

# =========================
# SERVICE SCHEMAS
# =========================
class ServiceCreate(BaseModel):
   service_name: str = Field(min_length=2, max_length=250)
   price: Decimal

class ServiceResponse(BaseModel):
   service_id: int
   service_name: str
   price: Decimal

   class Config:
      from_attributes = True

class ServiceUpdate(ServiceCreate):
    pass

class ServiceQueryParams(QueryParams):
    pass

# =========================
# ORDER SCHEMAS
# =========================
class OrderCreate(BaseModel):
  start_date: date
  end_date: date
  k_client_client_id: int
  k_car_car_id: int
  k_employees_employee_id: int | None = None
  service_ids: list[int] = []

class OrderResponse(BaseModel):
  order_id: int
  start_date: date
  end_date: date
  k_client_client_id: int
  k_car_car_id: int
  k_employees_employee_id: int | None = None
  car: CarResponse | None = None
  client: ClientResponse | None = None 
  employee: EmployeeResponse | None = None
  services: list[ServiceResponse] = []
  service_ids: list[int] = []
  total_price: Decimal | None = Decimal("0.00")

  class Config:
    from_attributes = True

class OrderQueryParams(QueryParams):
   start_date: date | None = None
   end_date: date | None = None

# =========================
# COMMON SCHEMAS
# =========================
class PaginatedResponse(BaseModel, Generic[T]):
    items: list[T]
    total: int
    limit: int
    skip: int
