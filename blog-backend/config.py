from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_DAYS: int = 1

    model_config = SettingsConfigDict(
        extra="ignore",
        env_file=".env",
        env_file_required=False, 
        env_file_encoding="utf-8"
    )

settings = Settings()