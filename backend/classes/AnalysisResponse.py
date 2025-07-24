# from pydantic import BaseModel, Field
# from typing import List, Optional, Dict, Any, Union

# # Relative imports
# from .SummaryStatistics import SummaryStatistics
# from .KeyInsight import KeyInsight
# from .Recommendation import Recommendation

# class AlertCountItem(BaseModel):
#     """Base class for alert count items with common count field"""
#     count: int = Field(..., description="Number of students in this category")

# class DistrictAlert(AlertCountItem):
#     """Represents alert count for a specific district"""
#     district: str = Field(..., description="Name of the district")

# class SchoolAlert(AlertCountItem):
#     """Represents alert count for a specific school"""
#     school: str = Field(..., description="Name of the school")

# class GradeAlert(AlertCountItem):
#     """Represents alert count for a specific grade level"""
#     grade_level: Union[int, str] = Field(..., description="Grade level (as number or string)")

# class AlertsNotification(BaseModel):
#     """Structured representation of alerts notifications data"""
#     totalBelow60: int = Field(..., description="Total number of students below 60% attendance")
#     byDistrict: List[DistrictAlert] = Field(..., description="Alert counts grouped by district")
#     bySchool: List[SchoolAlert] = Field(..., description="Alert counts grouped by school")
#     byGrade: List[GradeAlert] = Field(..., description="Alert counts grouped by grade level")

# class AnalysisResponse(BaseModel):
#     """Main response model for analysis API endpoint"""
#     summaryStatistics: SummaryStatistics = Field(..., description="Summary statistics of the analysis")
#     keyInsights: List[KeyInsight] = Field(..., description="Generated key insights")
#     recommendations: List[Recommendation] = Field(..., description="Recommended actions")
#     alertsNotifications: Optional[AlertsNotification] = Field(
#         None,
#         description="Structured data about students with attendance below 60%"
#     )


from pydantic import BaseModel
from typing import List, Optional, Dict, Any
 
from backend.classes.SummaryStatistics import SummaryStatistics
from backend.classes.KeyInsight import KeyInsight
from backend.classes.Recommendation import Recommendation
from backend.classes.AlertsNotifications import Notifications
 
class AnalysisResponse(BaseModel):
    summaryStatistics: SummaryStatistics
    keyInsights: List[KeyInsight]
    recommendations: List[Recommendation]
    alertsNotifications: Optional[Notifications] = None