import time

from pymongo import MongoClient, errors

from ..core.config import MONGO_URI, DB_NAME

MAX_RETRIES = 5
RETRY_DELAY = 2

for attempt in range(1, MAX_RETRIES + 1):
    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=3000)
        client.server_info()
        print("✅ MongoDB connection successful")
        db = client[DB_NAME]
        users_collection = db["users"]
        words_collection = db["words"]
        drawings_collection = db["drawings"]
        predictions_collection = db["predictions"]
        break
    except (errors.ServerSelectionTimeoutError, errors.OperationFailure) as e:
        print(f"❌ MongoDB connection failed (attempt {attempt}/{MAX_RETRIES}):", str(e))
        print("❌ Please check your MongoDB URI and ensure the server is running.")
        print("❌ MONGO_URI:", MONGO_URI)
        if attempt == MAX_RETRIES:
            print("❌ Maximum retry attempts reached. Could not connect to MongoDB.")
            raise
        time.sleep(RETRY_DELAY)
