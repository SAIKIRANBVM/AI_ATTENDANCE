from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from typing_extensions import TypedDict


class DistrictAlert(TypedDict):
    """Represents a district with its alert count."""
    district: str
    count: int


class SchoolAlert(TypedDict):
    """Represents a school with its alert count."""
    school: str
    count: int


class GradeAlert(TypedDict):
    """Represents a grade with its alert count."""
    grade: str
    count: int


class Notifications(BaseModel):
    """
    Represents notifications for students with attendance below 60%.
    
    Attributes:
        totalBelow60: Total number of students with attendance below 60%
        byDistrict: List of districts with alert counts
        bySchool: List of schools with alert counts
        byGrade: List of grades with alert counts
    """
    totalBelow60: int
    byDistrict: List[Dict[str, Any]]
    bySchool: List[Dict[str, Any]]
    byGrade: List[Dict[str, Any]]
    
    class Config:
        schema_extra = {
            "example": {
                "totalBelow60": 42,
                "byDistrict": [{"district": "District A", "count": 20}, {"district": "District B", "count": 22}],
                "bySchool": [{"school": "School X", "count": 15}, {"school": "School Y", "count": 27}],
                "byGrade": [{"grade": "9", "count": 10}, {"grade": "10", "count": 12}, {"grade": "11", "count": 10}, {"grade": "12", "count": 10}]
            }
        }