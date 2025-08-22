"""
Configuration for all metrics, thresholds, and parameters used in the attendance dashboard.
This centralized configuration ensures consistency across the application and makes it easy to adjust values.
"""
from typing import Dict, List, Tuple, Union
from pydantic import BaseModel

# =============================================
# Attendance Rate Configuration
# =============================================
class AttendanceRateConfig(BaseModel):
    # Thresholds for attendance rate categorization
    EXCELLENT_THRESHOLD: float = 95.0
    GOOD_THRESHOLD: float = 90.0
    FAIR_THRESHOLD: float = 80.0
    
    # Labels for attendance rate categories
    EXCELLENT_LABEL: str = "Excellent"
    GOOD_LABEL: str = "Good"
    FAIR_LABEL: str = "Fair"
    POOR_LABEL: str = "Poor"

# =============================================
# Risk Level Configuration
# =============================================
class RiskLevelConfig(BaseModel):
    # Thresholds for risk level categorization
    LOW_RISK_THRESHOLD: float = 95.0  # ≥ 95%
    MEDIUM_RISK_THRESHOLD: float = 90.0  # 90-94.9%
    HIGH_RISK_THRESHOLD: float = 80.0  # 80-89.9%
    # < 80% is Critical
    
    # Risk level labels
    LOW_LABEL: str = "Low"
    MEDIUM_LABEL: str = "Medium"
    HIGH_LABEL: str = "High"
    CRITICAL_LABEL: str = "Critical"
    
    # Risk level colors (for UI)
    LOW_COLOR: str = "#10B981"  # Green
    MEDIUM_COLOR: str = "#F59E0B"  # Yellow
    HIGH_COLOR: str = "#F97316"  # Orange
    CRITICAL_COLOR: str = "#EF4444"  # Red

# =============================================
# Tier System Configuration
# =============================================
class TierSystemConfig(BaseModel):
    # Tier thresholds (aligned with risk levels but can be configured separately)
    TIER1_THRESHOLD: float = 95.0  # ≥ 95%
    TIER2_THRESHOLD: float = 90.0  # 90-94.9%
    TIER3_THRESHOLD: float = 80.0  # 80-89.9%
    # < 80% is Tier 4
    
    # Tier labels
    TIER1_LABEL: str = "Tier 1"
    TIER2_LABEL: str = "Tier 2"
    TIER3_LABEL: str = "Tier 3"
    TIER4_LABEL: str = "Tier 4"
    
    # Tier descriptions
    TIER1_DESC: str = "Excellent Attendance"
    TIER2_DESC: str = "Good Attendance"
    TIER3_DESC: str = "At Risk"
    TIER4_DESC: str = "Chronic Absenteeism"

# =============================================
# School Analysis Configuration
# =============================================
class SchoolAnalysisConfig(BaseModel):
    # Minimum number of students to consider a school in analysis
    MIN_STUDENTS_FOR_ANALYSIS: int = 50
    
    # Number of top schools to show in recommendations
    TOP_SCHOOLS_TO_SHOW: int = 3
    
    # Thresholds for school risk levels
    SCHOOL_CRITICAL_THRESHOLD: float = 80.0
    SCHOOL_HIGH_THRESHOLD: float = 90.0
    
    # School risk level labels
    SCHOOL_CRITICAL_LABEL: str = "Critical"
    SCHOOL_HIGH_LABEL: str = "High"
    SCHOOL_MODERATE_LABEL: str = "Moderate"

# =============================================
# Early Warning Indicators
# =============================================
class EarlyWarningConfig(BaseModel):
    # Threshold for good attendance with high unexcused absences
    GOOD_ATTENDANCE_THRESHOLD: float = 90.0  # %
    HIGH_UNEXCUSED_THRESHOLD: int = 3  # days
    
    # Threshold for significant number of students to show warning
    MIN_STUDENTS_FOR_WARNING: int = 10

# =============================================
# Model Configuration
# =============================================
class ModelConfig(BaseModel):
    # Default model paths
    RECOMMENDATION_MODEL_PATH: str = "model_cache/recommendation_model.joblib"
    
    # Feature columns used in models
    NUMERICAL_FEATURES: List[str] = [
        'Total_Days_Present', 
        'Total_Days_Enrolled', 
        'Total_Days_Unexcused_Absent',
        'Attendance_Rate'
    ]
    
    CATEGORICAL_FEATURES: List[str] = [
        'STUDENT_GRADE_LEVEL', 
        'STUDENT_GENDER', 
        'ECONOMIC_CODE',
        'SPECIAL_ED_CODE', 
        'ENG_PROF_CODE', 
        'HISPANIC_IND'
    ]
    
    @property
    def ALL_FEATURES(self) -> List[str]:
        return self.NUMERICAL_FEATURES + self.CATEGORICAL_FEATURES

# =============================================
# Export Configuration Instances
# =============================================
ATTENDANCE_CONFIG = AttendanceRateConfig()
RISK_CONFIG = RiskLevelConfig()
TIER_CONFIG = TierSystemConfig()
SCHOOL_CONFIG = SchoolAnalysisConfig()
WARNING_CONFIG = EarlyWarningConfig()
MODEL_CONFIG = ModelConfig()

# =============================================
# Helper Functions
# =========================================
def get_risk_level(attendance_rate: float) -> str:
    """Determine risk level based on attendance rate."""
    if attendance_rate >= RISK_CONFIG.LOW_RISK_THRESHOLD:
        return RISK_CONFIG.LOW_LABEL
    elif attendance_rate >= RISK_CONFIG.MEDIUM_RISK_THRESHOLD:
        return RISK_CONFIG.MEDIUM_LABEL
    elif attendance_rate >= RISK_CONFIG.HIGH_RISK_THRESHOLD:
        return RISK_CONFIG.HIGH_LABEL
    else:
        return RISK_CONFIG.CRITICAL_LABEL

def get_tier(attendance_rate: float) -> str:
    """Determine tier based on attendance rate."""
    if attendance_rate >= TIER_CONFIG.TIER1_THRESHOLD:
        return TIER_CONFIG.TIER1_LABEL
    elif attendance_rate >= TIER_CONFIG.TIER2_THRESHOLD:
        return TIER_CONFIG.TIER2_LABEL
    elif attendance_rate >= TIER_CONFIG.TIER3_THRESHOLD:
        return TIER_CONFIG.TIER3_LABEL
    else:
        return TIER_CONFIG.TIER4_LABEL
