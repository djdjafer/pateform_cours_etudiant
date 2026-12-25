from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application configuration loaded from .env."""

    DATABASE_URL: str = "sqlite:///./ia_platform.db"
    SECRET_KEY: str = "change_me_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    SMTP_HOST: str = "localhost"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    ADMIN_EMAIL: str = "djdjafer@gmail.com"

    APP_NAME: str = "IA Pedagogical Platform"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()