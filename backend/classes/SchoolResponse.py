from backend.classes.ValueLabelPair import ValueLabelPair
from pydantic import Field


class SchoolResponse(ValueLabelPair):
    districtCode: str = Field(..., alias="districtCode")

    class Config:
        allow_population_by_field_name = True
        orm_mode = True
        alias_generator = None