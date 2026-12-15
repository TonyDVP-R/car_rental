from enums import Entity

class NotFoundException(Exception):
    def __init__(self, entity: Entity):
        self.entity = entity

        super().__init__(f'{entity.value} not found')

class WrongDataException(Exception):
    def __init__(self, exc: str):
        self.exc = exc

        super().__init__(exc)
