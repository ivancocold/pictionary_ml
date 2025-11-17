import random

from bson import ObjectId
from pydantic import EmailStr

from .database import users_collection, words_collection, drawings_collection, predictions_collection


def get_user_by_email(email: EmailStr):
    return users_collection.find_one({"email": email})


def get_user_by_username(username: str):
    return users_collection.find_one({"username": username})


def create_user(user: dict):
    return users_collection.insert_one(user)


def get_word_by_word(word: str):
    return words_collection.find_one({"word": word})


def get_random_word():
    words = list(words_collection.find())
    return random.choice(words) if len(words) > 0 else None


def create_drawing(drawing: dict):
    return drawings_collection.insert_one(drawing)


def get_drawing_by_id(drawing_id: ObjectId):
    return drawings_collection.find_one({"_id": drawing_id})


def get_drawings_by_user(user: dict):
    return list(drawings_collection.find({"user_id": user["_id"]}))


def create_prediction(prediction: dict):
    return predictions_collection.insert_one(prediction)


def update_user_password(email: EmailStr, new_hashed_password: str):
    return users_collection.update_one(
        {"email": email},
        {"$set": {"hashed_password": new_hashed_password}}
    )


def get_word_accuracies():
    pipeline = [
        {
            "$lookup": {
                "from": "drawings",
                "localField": "drawing_id",
                "foreignField": "_id",
                "as": "drawing"
            }
        },
        {"$unwind": "$drawing"},
        {
            "$group": {
                "_id": "$drawing.word_id",
                "correct_guesses": {
                    "$sum": {
                        "$cond": [
                            {"$eq": ["$predicted_word_id", "$drawing.word_id"]},
                            1,
                            0
                        ]
                    }
                },
                "total_predictions": {"$sum": 1}
            }
        },
        {
            "$lookup": {
                "from": "words",
                "localField": "_id",
                "foreignField": "_id",
                "as": "word"
            }
        },
        {"$unwind": "$word"},
        {
            "$project": {
                "_id": 0,
                "word": "$word.word",
                "accuracy": {
                    "$multiply": [
                        {"$divide": ["$correct_guesses", "$total_predictions"]},
                        100
                    ]
                }
            }
        },
        {"$sort": {"accuracy": -1}}
    ]
    results = list(predictions_collection.aggregate(pipeline))
    # Arrondir accuracy à l'entier
    for r in results:
        r["accuracy"] = int(round(r["accuracy"]))
    return results


def get_top_challenging_words(limit=5):
    pipeline = [
        {
            "$lookup": {
                "from": "drawings",
                "localField": "drawing_id",
                "foreignField": "_id",
                "as": "drawing"
            }
        },
        {"$unwind": "$drawing"},
        {
            "$group": {
                "_id": "$drawing.word_id",
                "incorrect_guesses": {
                    "$sum": {
                        "$cond": [
                            {"$ne": ["$predicted_word_id", "$drawing.word_id"]},
                            1,
                            0
                        ]
                    }
                },
                "total_predictions": {"$sum": 1}
            }
        },
        {
            "$lookup": {
                "from": "words",
                "localField": "_id",
                "foreignField": "_id",
                "as": "word"
            }
        },
        {"$unwind": "$word"},
        {
            "$project": {
                "_id": 0,
                "word": "$word.word",
                "errorRate": {
                    "$multiply": [
                        {"$divide": ["$incorrect_guesses", "$total_predictions"]},
                        100
                    ]
                }
            }
        },
        {"$sort": {"errorRate": -1}},
        {"$limit": limit}
    ]
    results = list(predictions_collection.aggregate(pipeline))
    for r in results:
        r["errorRate"] = int(round(r["errorRate"]))
    return results


def get_global_guess_stats():
    pipeline = [
        {
            "$lookup": {
                "from": "drawings",
                "localField": "drawing_id",
                "foreignField": "_id",
                "as": "drawing"
            }
        },
        {"$unwind": "$drawing"},
        {
            "$group": {
                "_id": None,
                "correct_guesses": {
                    "$sum": {
                        "$cond": [
                            {"$eq": ["$predicted_word_id", "$drawing.word_id"]},
                            1,
                            0
                        ]
                    }
                },
                "bad_guesses": {
                    "$sum": {
                        "$cond": [
                            {"$ne": ["$predicted_word_id", "$drawing.word_id"]},
                            1,
                            0
                        ]
                    }
                }
            }
        },
        {
            "$project": {
                "_id": 0,
                "correct_guesses": 1,
                "bad_guesses": 1,
                "total_drawings": {"$add": ["$correct_guesses", "$bad_guesses"]}
            }
        }
    ]
    result = list(predictions_collection.aggregate(pipeline))
    return result[0] if result else {"correct_guesses": 0, "bad_guesses": 0, "total_drawings": 0}


def get_model_accuracy_over_time():
    pipeline = [
        {
            "$lookup": {
                "from": "drawings",
                "localField": "drawing_id",
                "foreignField": "_id",
                "as": "drawing"
            }
        },
        {"$unwind": "$drawing"},
        {
            "$group": {
                "_id": {
                    "year": {"$year": "$drawing.created_at"},
                    "month": {"$month": "$drawing.created_at"},
                    "day": {"$dayOfMonth": "$drawing.created_at"}
                },
                "correct_guesses": {
                    "$sum": {
                        "$cond": [
                            {"$eq": ["$predicted_word_id", "$drawing.word_id"]},
                            1,
                            0
                        ]
                    }
                },
                "total_predictions": {"$sum": 1}
            }
        },
        {
            "$project": {
                "_id": 0,
                # Retourne la date sous forme de chaîne 'YYYY-MM-DD'
                "date": {
                    "$dateToString": {
                        "format": "%Y-%m-%d",
                        "date": {
                            "$dateFromParts": {
                                "year": "$_id.year",
                                "month": "$_id.month",
                                "day": "$_id.day"
                            }
                        }
                    }
                },
                "accuracy": {
                    "$multiply": [
                        {"$divide": ["$correct_guesses", "$total_predictions"]},
                        100
                    ]
                }
            }
        },
        {"$sort": {"date": 1}}
    ]
    results = list(predictions_collection.aggregate(pipeline))
    for r in results:
        r["accuracy"] = int(round(r["accuracy"]))
    return results


# Expose collections for direct access in endpoints
words_collection = words_collection
predictions_collection = predictions_collection
