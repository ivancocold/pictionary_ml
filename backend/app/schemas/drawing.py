from pydantic import BaseModel

class PredictDrawing(BaseModel):
    word: str
    drawing: list[dict]
    persist: bool = False
