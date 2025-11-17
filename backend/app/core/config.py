import os

from dotenv import load_dotenv

load_dotenv()  # Load from .env if available

MONGO_URI = os.getenv("MONGO_URI", "mongodb://pictionary:security@mongodb:27017/pictionary-db")
DB_NAME = os.getenv("MONGO_DB", "pictionary-db")

# JWT settings
JWT_SECRET = os.getenv("SECRET_KEY", "your-secret")
JWT_ALGORITHM = os.getenv("ALGORITHM", "HS256")
JWT_EXPIRATION = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 30))

# CORS settings
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")

# Model settings
MODEL_PATH = os.getenv("MODEL_PATH", "model/saved_models")
MODEL_NAME = os.getenv("MODEL_NAME", "model.keras")
LABEL_ENCODER_NAME = os.getenv("LABEL_ENCODER_NAME", "label_encoder_classes.npy")
IMG_SIZE = int(os.getenv("IMG_SIZE", 64))
