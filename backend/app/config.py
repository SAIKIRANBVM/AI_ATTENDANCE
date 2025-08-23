import pandas as pd
import os
from typing import Tuple, List
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class YearConfig:
    def __init__(
            self, 
            predictions_data_path: str = "backend/data/Predictions.parquet",
            intelligence_data_path: str = "backend/data/Intelligence.parquet"
        ):
        self.predictions_data_path = predictions_data_path
        self.intelligence_data_path = intelligence_data_path
        self._current_year = None
        self._predicted_year = None
        self._year_range = []
        self._min_year = None
        self._max_year = None
        self._initialize_config()

    def _initialize_config(self):
        try:
            if not os.path.exists(self.predictions_data_path):
                return
            
            df = pd.read_parquet(self.predictions_data_path)

            if df.empty or "SCHOOL_YEAR" not in df.columns:
                return
            
            years = sorted(int(y) for y in df["SCHOOL_YEAR"].dropna().unique())

            if not years:
                return
            
            self._min_year = min(years)
            self._max_year = max(years) - 1
            self._current_year = self._max_year
            self._predicted_year = self._max_year + 1
            self._year_range = list(range(self._min_year, self._predicted_year))
        except Exception as e:
            logger.info(f'Error Reading values: {e}')

    
    
    @property
    def current_year(self) -> int | None:
        return self._current_year
    
    @property
    def predicted_year(self) -> int | None:
        return self._predicted_year
    
    @property
    def year_range(self) -> List[int]:
        return self._year_range.copy()
    
    @property
    def min_year(self) -> int | None:
        return self._min_year
    
    @property
    def max_year(self) -> int | None:
        return self._max_year
    
    def get_historical_years(self) -> List[int]:
        return [year for year in self._year_range if year <= self._current_year] # type:ignore
    
    def get_year_range_for_metrics(self) -> List[int]:
        return self.get_historical_years()
    
    def get_year_range_for_trends(self) -> List[int]: 
        return self._year_range + [self._predicted_year] # type:ignore
    
    def is_current_year(self, year: int) -> bool:
        return year == self._current_year
    
    def is_predicted_year(self, year: int) -> bool:
        return year == self._predicted_year
    
    def refresh_config(self):
        logger.info("Refreshing year configuration...")
        self._initialize_config()
    
    def get_config_summary(self) -> dict:
        return {
            "data_path": self.predictions_data_path,
            "min_year": self._min_year,
            "max_year": self._max_year,
            "current_year": self._current_year,
            "predicted_year": self._predicted_year,
            "year_range": self._year_range,
            "total_years": len(self._year_range)
        }


year_config = YearConfig()

class AppConfig:
    TIER_BINS = [0, 80, 90, 95, 100]
    TIER_LABELS = ['Tier 4', 'Tier 3', 'Tier 2', 'Tier 1']
    RISK_LEVEL_BINS = [0, 80, 90, 95, 100]
    RISK_LEVEL_LABELS = ['Critical', 'High', 'Medium', 'Low']
    ATTENDANCE_THRESHOLDS = {
        "below_60": 0.6,
        "below_85": 85,
        "tier_boundaries": [80, 90, 95]
    }
    COLUMN_NAMES = {
        "predictions": "Predictions",
        "predicted_attendance": "Predicted_Attendance",
        "district_code": "DISTRICT_CODE",
        "district_name": "DISTRICT_NAME",
        "school_code": "SCHOOL_CODE",
        "school_name": "SCHOOL_NAME",
        "grade_code": "GRADE_CODE",
        "grade_level": "GRADE_LEVEL",
        "student_grade_level": "STUDENT_GRADE_LEVEL",
        "student_id": "STUDENT_ID",
        "location_id": "LOCATION_ID",
        "school_year": "SCHOOL_YEAR",
        "predictions_school": "Predictions_School",
        "predictions_grade": "Predictions_Grade",
        "predictions_district": "Predictions_District",
        "total_days_present": "Total_Days_Present",
        "total_days_enrolled": "Total_Days_Enrolled",
        "total_days_unexcused_absent": "Total_Days_Unexcused_Absent"
    }
    GRADE_NORMALIZATION = {
        "PK": ['PK', 'P', 'PRE-K', 'PREK', 'PRE-KINDERGARTEN', '-1'],
        "K": ['K', 'KG', 'KINDERGARTEN', '0']
    }
    REPORT_TYPES = {
        "below_85": "CAR_REPORT_Chronic_Absenteeism_{timestamp}.xlsx",
        "tier1": "tier1_attendance_{timestamp}.xlsx",
        "tier4": "tier4_attendance_{timestamp}.xlsx",
        "summary": "attendance_summary_{timestamp}.xlsx",
        "detailed": "attendance_detailed_{timestamp}.xlsx"
    }
    # --- Insights/Recommendations thresholds and bins ---
    OUTLIER_IQR_MULTIPLIER = 1.5
    VARIANCE_CV_THRESHOLD = 0.3
    SKEWNESS_LEFT = -0.5
    SKEWNESS_RIGHT = 0.5
    ATTENDANCE_GROUP_LABELS = ['Critical', 'Low', 'Moderate', 'Good', 'Excellent']
    POLICY_TIER4_THRESHOLD = 10  # percent
    POLICY_TIER1_THRESHOLD = 50  # percent
    BENCHMARK_HIGH = 88
    BENCHMARK_LOW = 75
    ENROLLMENT_VARIANCE_HIGH = 100
    CONFIDENCE_DEFAULT = 85
    CONFIDENCE_TIER2 = 90
    CONFIDENCE_TIER1 = 95
    DISTRICT_PERFORMANCE_GAP = 5
    SCHOOL_RISK_SCORE = 15
    GRADE_PREDICTION_VOLATILITY = 3
    GENDER_GAP = 3
    ECONOMIC_GAP = 5
    SPECIAL_ED_GAP = 4
    ENG_PROF_GAP = 3
    ETHNIC_GAP = 4
    HISPANIC_GAP = 3
    UNEXCUSED_BINS = [0, 2, 5, 10, float('inf')]
    UNEXCUSED_LABELS = ['Low', 'Medium', 'High', 'Critical']
    YEARLY_TREND_NEG = -2
    YEARLY_TREND_POS = 2
    PREDICTION_ERROR = 10
    PREDICTION_CONSISTENCY = 5
    ENROLLMENT_EFFICIENCY = 0.85
    AI_RISK_SCORE_BINS = [0, 10, 20, 35, float('inf')]
    AI_RISK_SCORE_LABELS = ['Monitor', 'Support', 'Intervene', 'Urgent']
    INTERVENTION_MAP = {
        'Support': 'weekly check-ins',
        'Intervene': 'intensive counseling',
        'Urgent': 'immediate case management'
    }

app_config = AppConfig()

def get_current_year() -> int | None:
    return year_config.current_year

def get_predicted_year() -> int | None:
    return year_config.predicted_year

def get_year_range() -> List[int]:
    return year_config.year_range

def get_historical_years() -> List[int]:
    return year_config.get_historical_years()

def refresh_year_config():
    year_config.refresh_config()

def get_intelligence_data_path():
    return year_config.intelligence_data_path

def get_predictions_data_path():
    return year_config.predictions_data_path

__all__ = [
    'YearConfig',
    'year_config',
    'get_current_year',
    'get_predicted_year', 
    'get_year_range',
    'get_historical_years',
    'refresh_year_config',
    'get_intelligence_data_path',
    'get_predictions_data_path'
]