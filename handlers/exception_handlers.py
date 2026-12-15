from fastapi import Request
from fastapi.responses import JSONResponse
from exceptions import NotFoundException, WrongDataException
from sqlalchemy.exc import IntegrityError

def register_exception_handlers(app):
    @app.exception_handler(NotFoundException)
    async def not_found_handler(request: Request, exc: NotFoundException):
        return JSONResponse(
            status_code=404,
            content={"detail": str(exc)}
        )
    
    @app.exception_handler(WrongDataException)
    async def wrong_data_handler(request: Request, exc: WrongDataException):
        return JSONResponse(
            status_code=400,
            content={'detail': str(exc)}
        )

    @app.exception_handler(IntegrityError)
    async def integrity_handler(request: Request, exc: IntegrityError):
        return JSONResponse(
            status_code=400,
            content={"detail": (
              "Невозможно удалить запись, так как она связана с другими"
              " данными (например, с существующими заказами.")
              }
        )

