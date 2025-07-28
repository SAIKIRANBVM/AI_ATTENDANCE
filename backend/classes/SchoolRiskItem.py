from pydantic import BaseModel, Field
from backend.classes.RiskLevel import RiskLevel


class SchoolRiskItem(BaseModel):
    schoolId: str = Field(..., alias="schoolId")
    schoolName: str = Field(..., alias="schoolName")
    riskPercentage: float = Field(..., ge=0, le=100, alias="riskPercentage")
    studentCount: int = Field(..., alias="studentCount")
    riskLevel: RiskLevel = Field(..., description="Risk level based on risk percentage", alias="riskLevel")
    
    @classmethod
    def calculate_risk_level(cls, risk_percentage: float) -> RiskLevel:
        if risk_percentage >= 75:
            return RiskLevel.CRITICAL
        elif risk_percentage >= 50:
            return RiskLevel.HIGH
        elif risk_percentage >= 30:
            return RiskLevel.MEDIUM
        return RiskLevel.LOW

    class Config:
        allow_population_by_field_name = True
        orm_mode = True
        alias_generator = None