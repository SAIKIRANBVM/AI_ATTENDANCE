from pydantic import BaseModel, Field
from typing import List
from backend.classes.RiskLevel import RiskLevel
from backend.classes.SchoolRiskItem import SchoolRiskItem
    
    
class SchoolRiskResponse(BaseModel):
    schools: List[SchoolRiskItem] = []
    totalStudents: int = Field(0, alias="totalStudents")
    averageRisk: float = Field(0.0, ge=0, le=100, alias="averageRisk")
    averageRiskLevel: RiskLevel = Field(..., description="Overall risk level based on average risk percentage", alias="averageRiskLevel")
    riskDistribution: dict[RiskLevel, int] = Field(
        default_factory=dict,
        description="Count of schools in each risk level",
        alias="riskDistribution"
    )

    class Config:
        allow_population_by_field_name = True
        orm_mode = True
        alias_generator = None
