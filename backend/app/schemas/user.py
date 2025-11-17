from pydantic import BaseModel, EmailStr


class UserResponse(BaseModel):
    username: str
    email: EmailStr


class DeleteUserRequest(BaseModel):
    password: str


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str
