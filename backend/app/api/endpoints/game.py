from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import EmailStr

from ...auth.jwt import get_current_user
from ...core.config import MODEL_NAME
from ...db import crud
from ...schemas.drawing import PredictDrawing
from ...schemas.word import WordResponse
from ...services.classifier import predict

router = APIRouter()


@router.get("/word")
def get_word(email: str = Depends(get_current_user)):
    word = crud.get_random_word()
    if not word:
        raise HTTPException(status_code=404, detail="No words found in the database.")
    return WordResponse(word=word.get("word"))


@router.post("/predict-drawing")
def predict_drawing(request: PredictDrawing, email: EmailStr = Depends(get_current_user)):
    # 1. Predict using model
    if request.persist:
        user = crud.get_user_by_email(email)
        word = crud.get_word_by_word(request.word)
        insert_result = crud.create_drawing(
            {
                "user_id": user["_id"],
                "word_id": word["_id"],
                "drawing": request.drawing,
                "created_at": datetime.now().astimezone()
            })
        drawing = crud.get_drawing_by_id(insert_result.inserted_id)
        prediction_result = predict(drawing["drawing"])
        predicted_word = crud.get_word_by_word(prediction_result['top1'])
        top_k_native = [(str(label), float(score)) for label, score in prediction_result['top_k']]
        crud.create_prediction({
            "drawing_id": drawing["_id"],
            "predicted_word_id": predicted_word["_id"],
            "confidence": float(prediction_result['confidence']),
            "top_k_preds": top_k_native,
            "model_version": MODEL_NAME,
            "created_at": datetime.now()
        })
    else:
        prediction_result = predict(request.drawing)
        top_k_native = [(str(label), float(score)) for label, score in prediction_result['top_k']]

    # 4. Return prediction
    return {"prediction": prediction_result['top1'], "confidence": float(prediction_result['confidence']), "top_k": top_k_native}
