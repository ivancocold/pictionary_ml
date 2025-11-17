from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from pydantic import EmailStr

from ...auth.jwt import get_current_user
from ...db import crud

router = APIRouter()


@router.delete("/delete/{drawing_id}")
def delete_drawing(drawing_id: str, email: EmailStr = Depends(get_current_user)):
    user = crud.get_user_by_email(email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    drawing = crud.get_drawing_by_id(ObjectId(drawing_id))
    if not drawing or drawing["user_id"] != user["_id"]:
        raise HTTPException(status_code=404, detail="Drawing not found or does not belong to the user.")

    # Delete the drawing
    crud.drawings_collection.delete_one({"_id": drawing["_id"]})

    # Delete associated predictions
    crud.predictions_collection.delete_many({"drawing_id": drawing["_id"]})

    return {"message": "Drawing deleted successfully."}


@router.get("/my-drawings")
def get_my_drawings(email: EmailStr = Depends(get_current_user)):
    user = crud.get_user_by_email(email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    drawings = crud.get_drawings_by_user(user)
    result = []
    for drawing in drawings:
        word_doc = crud.words_collection.find_one({"_id": drawing["word_id"]})
        prediction = crud.predictions_collection.find_one({"drawing_id": drawing["_id"]})
        if not word_doc or not prediction:
            continue
        predicted_word_doc = crud.words_collection.find_one({"_id": prediction["predicted_word_id"]})
        result.append({
            "drawing_id": str(drawing["_id"]),
            "drawing": drawing["drawing"],
            "word": word_doc["word"],
            "predicted_word": predicted_word_doc["word"] if predicted_word_doc else None,
            "confidence": prediction["confidence"],
            "correct": word_doc["_id"] == prediction["predicted_word_id"]
        })

    return {"drawings": result}
