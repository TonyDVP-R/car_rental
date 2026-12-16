from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DB_USER: str = "root"
    DB_PASSWORD: str = ""
    DB_HOST: str = "localhost"
    DB_PORT: int = 3306
    DB_NAME: str = "car_rental"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @field_validator("DB_PORT", mode="before")
    @classmethod
    def coerce_port(cls, v):
        try:
            return int(v)
        except (TypeError, ValueError):
            return 3306


try:
    settings = Settings()
except Exception:
    settings = Settings.model_construct()
