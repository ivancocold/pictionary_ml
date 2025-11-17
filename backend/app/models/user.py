from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class User(BaseModel):
    id: Optional[str] = Field(default_factory=str, alias="_id")
    username: str
    email: EmailStr
    hashed_password: str
