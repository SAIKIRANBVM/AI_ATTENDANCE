"""
Classes package for the AI Attendance Dashboard.

This package contains all the data model classes used throughout the application.
"""

# Import all class definitions to make them available when importing the package
from .AnalysisResponse import AnalysisResponse
from .AttendanceValues import AttendanceValues
from .DataRequest import DataRequest
from .DataResponse import DataResponse
from .District import District
from .FilterCriteria import FilterCriteria
from .FilterOptions import FilterOptions
from .GradeResponse import GradeResponse
from .GradeRiskItem import GradeRiskItem
from .GradeRiskResponse import GradeRiskResponse
from .KeyInsight import KeyInsight
from .Recommendation import Recommendation
from .RiskLevel import RiskLevel
from .School import School
from .SchoolResponse import SchoolResponse
from .SchoolRiskItem import SchoolRiskItem
from .SchoolRiskResponse import SchoolRiskResponse
from .Student import Student
from .StudentMetrics import StudentMetrics
from .StudentTrend import StudentTrend
from .StudentsResponse import StudentsResponse
from .SummaryStatistics import SummaryStatistics
from .ValueLabelPair import ValueLabelPair

__all__ = [
    'AnalysisResponse',
    'AttendanceValues',
    'DataRequest',
    'DataResponse',
    'District',
    'FilterCriteria',
    'FilterOptions',
    'GradeResponse',
    'GradeRiskItem',
    'GradeRiskResponse',
    'KeyInsight',
    'Recommendation',
    'RiskLevel',
    'School',
    'SchoolResponse',
    'SchoolRiskItem',
    'SchoolRiskResponse',
    'Student',
    'StudentMetrics',
    'StudentTrend',
    'StudentsResponse',
    'SummaryStatistics',
    'ValueLabelPair'
]
