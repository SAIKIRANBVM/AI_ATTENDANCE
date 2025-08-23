from backend.classes.ValueLabelPair import ValueLabelPair
from typing import Optional
from pydantic import Field

class GradeResponse(ValueLabelPair):
    schoolCode: Optional[str] = Field(None, alias="schoolCode")
    districtCode: Optional[str] = Field(None, alias="districtCode")

    class Config:
        allow_population_by_field_name = True
        orm_mode = True
        alias_generator = None