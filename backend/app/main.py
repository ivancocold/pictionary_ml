from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from pymongo.errors import PyMongoError

from .api.endpoints import auth, game, user, drawings, predictions
from .core.config import CORS_ORIGINS
from .core.exception_handler import (
    validation_exception_handler,
    pymongo_exception_handler,
    generic_exception_handler,
)

app = FastAPI()

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(game.router, prefix="/game", tags=["game"])
app.include_router(user.router, prefix="/user", tags=["user"])
app.include_router(drawings.router, prefix="/drawings", tags=["drawings"])
app.include_router(predictions.router, prefix="/predictions", tags=["predictions"])

# Register exception handlers
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(PyMongoError, pymongo_exception_handler)
app.add_exception_handler(Exception, generic_exception_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in CORS_ORIGINS],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
