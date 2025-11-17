from pydantic import BaseModel


class WordResponse(BaseModel):
    word: str
