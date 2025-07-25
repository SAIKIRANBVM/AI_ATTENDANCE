from pydantic import BaseModel

class Recommendation(BaseModel):
    recommendationText: str