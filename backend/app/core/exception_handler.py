from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pymongo.errors import PyMongoError
from starlette.status import HTTP_500_INTERNAL_SERVER_ERROR, HTTP_400_BAD_REQUEST


async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=HTTP_400_BAD_REQUEST,
        content={
            "error-type": "Validation Error",
            "exception_type": type(exc).__name__,
            "details": exc.errors(),
            "body": exc.body,
        },
    )


async def pymongo_exception_handler(request: Request, exc: PyMongoError):
    return JSONResponse(
        status_code=HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error-type": "Database Error",
            "exception_type": type(exc).__name__,
            "details": str(exc),
        },
    )


async def generic_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error-type": "Internal Server Error",
            "exception_type": type(exc).__name__,
            "details": str(exc),
        },
    )
