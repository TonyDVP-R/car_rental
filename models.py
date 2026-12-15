from sqlalchemy import Column, Integer, BigInteger, String, DECIMAL, Date, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class Car(Base):
    __tablename__ = "k_car"

    car_id = Column(Integer, primary_key=True, index=True)
    brand = Column(String(50))
    model = Column(String(50))
    price_per_day = Column(DECIMAL(10, 2))
    year = Column(Integer, nullable=True)
    mileage_km = Column(Integer, nullable=True)
    license_plate = Column(String(20), nullable=True)
    photo_url = Column(String(500), nullable=True)

    order = relationship('Order', back_populates='car')

class Client(Base):
    __tablename__ = "k_client"

    client_id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100))
    phone = Column(String(13))

    order = relationship("Order", back_populates='client')

class Order(Base):
    __tablename__ = "k_order"

    order_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    k_client_client_id = Column(
        Integer, ForeignKey("k_client.client_id"), nullable=False
    )
    k_car_car_id = Column(Integer, ForeignKey("k_car.car_id"), nullable=False)
    total_price = Column(DECIMAL(10, 2))
    k_employees_employee_id = Column(
        Integer, ForeignKey('k_employees.id'), nullable=True
    )

    client = relationship("Client", back_populates='order')
    car = relationship("Car", back_populates='order')
    employee = relationship("Employee", back_populates='order')
    services = relationship(
        "Service",
        secondary="k_order_has_k_service",
        primaryjoin="Order.order_id == k_order_has_k_service.c.k_order_order_id",
        secondaryjoin=(
            "Service.service_id == k_order_has_k_service.c.k_service_service_id"
        ),
    )
    @property
    def service_ids(self):
        return [s.service_id for s in self.services]


class Service(Base):
    __tablename__ = "k_service"

    service_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    service_name = Column(String(255), nullable=False)
    price = Column(DECIMAL(10, 2), nullable=False)

class OrderService(Base):
    __tablename__ = "k_order_has_k_service"

    k_order_order_id = Column(
        Integer, ForeignKey('k_order.order_id'), primary_key=True
    )
    k_service_service_id = Column(
        Integer, ForeignKey('k_service.service_id'), primary_key=True
    )

class Employee(Base):
    __tablename__ = "k_employees"

    id = Column(Integer, primary_key=True, autoincrement=True)
    full_name = Column(String(70), nullable=False)
    adress = Column(String(100))
    phone_number = Column(String(13))
    identification_number = Column(BigInteger)
    experience_years = Column(Integer, nullable=True, default=0)

    order = relationship("Order", back_populates='employee')
