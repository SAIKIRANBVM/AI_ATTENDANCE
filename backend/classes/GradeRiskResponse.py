from pydantic import BaseModel, Field
from typing import List, Dict
from backend.classes.RiskLevel import RiskLevel
from backend.classes.GradeRiskItem import GradeRiskItem
    
    
class GradeRiskResponse(BaseModel):
    grades: List[GradeRiskItem] = []
    totalStudents: int = Field(0, alias="totalStudents")
    averageRisk: float = Field(0.0, ge=0, le=100, alias="averageRisk")
    averageRiskLevel: RiskLevel = Field(..., description="Overall risk level based on average risk percentage", alias="averageRiskLevel")
    riskDistribution: Dict[RiskLevel, int] = Field(
        default_factory=dict,
        description="Count of grades in each risk level",
        alias="riskDistribution"
    )

    class Config:
        allow_population_by_field_name = True
        orm_mode = True
        alias_generator = None
