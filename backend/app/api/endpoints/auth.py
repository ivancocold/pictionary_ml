from fastapi import APIRouter, HTTPException

from ...auth import security, jwt
from ...db import crud
from ...schemas.auth import RegisterRequest, LoginRequest
from ...schemas.token import RefreshRequest

router = APIRouter()


@router.post("/register")
def register(user: RegisterRequest):
    if crud.get_user_by_email(user.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    if crud.get_user_by_username(user.username):
        raise HTTPException(status_code=400, detail="Username already registered")
    hashed = security.hash_password(user.password)
    crud.create_user({"username": user.username, "email": user.email, "hashed_password": hashed})
    return {"message": "User registered successfully"}


@router.post("/login")
def login(user: LoginRequest):
    db_user = crud.get_user_by_email(user.email)
    if not db_user or not security.verify_password(user.password, db_user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    access_token = jwt.create_access_token({"sub": db_user["email"]})
    refresh_token = jwt.create_refresh_token({"sub": db_user["email"]})

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }


@router.post("/refresh")
def refresh(data: RefreshRequest):
    try:
        email = jwt.verify_refresh_token(data.refresh_token)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))

    new_access_token = jwt.create_access_token({"sub": email})
    return {
        "access_token": new_access_token,
        "token_type": "bearer"
    }
