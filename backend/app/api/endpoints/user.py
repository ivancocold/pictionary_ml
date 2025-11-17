from fastapi import APIRouter, HTTPException, Depends
from pydantic import EmailStr

from ...auth import security
from ...auth.jwt import get_current_user
from ...db import crud
from ...schemas.user import DeleteUserRequest, ChangePasswordRequest

router = APIRouter()


@router.get("/me")
def get_current_user_info(email: EmailStr = Depends(get_current_user)):
    user = crud.get_user_by_email(email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "email": user["email"],
        "username": user["username"],
    }


@router.delete("/delete")
def delete_user(
        data: DeleteUserRequest,
        email: EmailStr = Depends(get_current_user)
):
    user = crud.get_user_by_email(email)
    if not user or not security.verify_password(data.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    user_id = user["_id"]
    # Find all drawings by user
    drawings = list(crud.drawings_collection.find({"user_id": user_id}))
    drawing_ids = [d["_id"] for d in drawings]
    # Delete all drawings by user
    crud.drawings_collection.delete_many({"user_id": user_id})
    # Delete all predictions linked to these drawings
    if drawing_ids:
        crud.predictions_collection.delete_many({"drawing_id": {"$in": drawing_ids}})
    # Delete the user
    crud.users_collection.delete_one({"_id": user_id})
    return {"message": "User deleted successfully"}


@router.put("/change-password")
def change_password(
        data: ChangePasswordRequest,
        email: EmailStr = Depends(get_current_user)
):
    user = crud.get_user_by_email(email)
    if not user or not security.verify_password(data.old_password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    hashed = security.hash_password(data.new_password)
    crud.update_user_password(email, hashed)
    return {"message": "Password updated successfully"}
