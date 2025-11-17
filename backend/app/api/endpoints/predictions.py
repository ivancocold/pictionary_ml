from fastapi import APIRouter, Depends
from pydantic import EmailStr

from ...auth.jwt import get_current_user
from ...db import crud

router = APIRouter()


@router.get("/word-accuracies")
def get_word_accuracies(email: EmailStr = Depends(get_current_user)):
    """
    Returns the list of words and their success rate (accuracy) as a percentage.
    """
    return crud.get_word_accuracies()


@router.get("/top-challenging-words")
def get_top_challenging_words(email: EmailStr = Depends(get_current_user)):
    """
    Returns the 5 most challenging words (highest error rate).
    """
    return crud.get_top_challenging_words()


@router.get("/global-guess-stats")
def get_global_guess_stats(email: EmailStr = Depends(get_current_user)):
    """
    Returns the global number of correct and incorrect predictions.
    """
    return crud.get_global_guess_stats()


@router.get("/model-accuracy-over-time")
def get_model_accuracy_over_time(email: EmailStr = Depends(get_current_user)):
    """
    Returns the model accuracy evolution per day.
    """
    return crud.get_model_accuracy_over_time()
