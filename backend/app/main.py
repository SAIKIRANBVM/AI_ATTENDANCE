from fastapi import FastAPI, HTTPException, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import ORJSONResponse, JSONResponse
from fastapi.exceptions import RequestValidationError
import logging
import traceback
import time

# Relative imports
import sys
from pathlib import Path
from backend.app.utils.loader import load_and_process
from backend.app.data_store import data_store
from backend.app.services.predictions import load_and_process_data
from backend.app.services.prediction_service import PredictionService
from backend.classes.FilterCriteria import FilterCriteria
from backend.classes.AnalysisResponse import AnalysisResponse
from backend.classes.FilterOptions import FilterOptions
from backend.classes.DataRequest import DataRequest
from backend.classes.GradeRiskResponse import GradeRiskResponse
from backend.classes.SchoolRiskResponse import SchoolRiskResponse, SchoolRiskItem
from backend.app.services import intelligence

# Add the backend directory to the Python path
backend_dir = str(Path(__file__).parent.parent)
if backend_dir not in sys.path:
    sys.path.append(backend_dir)

# Local imports
from classes.FilterCriteria import FilterCriteria
from classes.AnalysisResponse import AnalysisResponse
from classes.FilterOptions import FilterOptions
from classes.DataRequest import DataRequest
from classes.GradeRiskResponse import GradeRiskResponse
from classes.SchoolRiskResponse import SchoolRiskResponse, SchoolRiskItem

# App imports
from app.utils.loader import load_and_process
from app.data_store import data_store
from app.services.predictions import load_and_process_data
from app.services.prediction_service import PredictionService
from app.services import alerts


import os

# Environment configuration
DEBUG = os.getenv("DEBUG", "False").lower() == "true"
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")

app = FastAPI(
    title="AI Attendance Dashboard API",
    description="Production-ready API for attendance prediction and analysis",
    version="1.0.0",
    debug=DEBUG,
    default_response_class=ORJSONResponse,
)

# SECURITY: Get allowed origins from environment variables for production
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", 
    "http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:5173"
).split(",")

# Development vs Production CORS setup
IS_DEVELOPMENT = os.getenv("ENVIRONMENT", "development").lower() == "development"

if IS_DEVELOPMENT:
    # Development: Allow localhost origins only
    origins = [
        "http://localhost:3000",
        "http://localhost:5173", 
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "http://localhost:8080",
        "http://127.0.0.1:8080"
    ]
    cors_origins = origins
else:
    # Production: Use environment-specified origins only
    cors_origins = ALLOWED_ORIGINS

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,  # FIXED: No more wildcard "*"
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],         
    allow_headers=["Content-Type", "Authorization", "X-Requested-With"]
)


@app.on_event('startup')
def bootstrap():
    load_and_process()
    load_and_process_data()



# Health check endpoint
@app.get("/health")
def health_check():
    """Simple health check."""
    return {"status": "healthy", "message": "API is running"}

def ready():
    if data_store.df is None:
        raise HTTPException(503, "loading")



@app.post("/api/intelligence/prediction-insights", response_model=AnalysisResponse)
def prediction_insights(criteria: FilterCriteria):
    ready()
    return intelligence.get_analysis(criteria)


@app.get("/api/intelligence/filter-options", response_model=FilterOptions)
def filter_options():
    ready()
    return intelligence.get_filter_options()


@app.get("/api/intelligence/grade-risks/district/{district}/school/{school}", response_model=GradeRiskResponse)
def get_grade_risks(district: str | None = None, school: str | None = None):
    """
    Get grade-level risk data for the specified district and/or school.
    
    Args:
        district: Optional district code to filter by
        school: Optional school code to filter by
        
    Returns:
        GradeRiskResponse containing risk data by grade level
    """
    ready()
    return intelligence.get_grade_risk_data(district, school)


@app.get("/api/intelligence/school-risks/district/{district}", response_model=SchoolRiskResponse)
def get_school_risks(district: str | None = None):
    """
    Get school-level risk data for the specified district.
    
    Args:
        district: Optional district code to filter by
        
    Returns:
        SchoolRiskResponse containing risk data by school
    """
    ready()
    return intelligence.get_school_risk_data(district)



@app.get("/api/intelligence/schools/district/{districtCode}")
def schools(districtCode: str | None = None):
    ready()
    return intelligence.get_schools(districtCode)


@app.get("/api/intelligence/grades/district/{districtCode}/school/{schoolCode}")
def grades(districtCode: str | None = None, schoolCode: str | None = None):
    ready()
    print(f"Fetching grades for district: {districtCode}, school: {schoolCode}")
    return intelligence.get_grades(districtCode, schoolCode)


@app.post("/api/intelligence/download/report/{reportType}")
def download_report(reportType: str, criteria: FilterCriteria):
    ready()
    return intelligence.download_report(criteria, reportType)


@app.get("/api/predictions/students")
def students():
    return PredictionService.students()


@app.get("/api/predictions/all-districts")
def all_districts():
    return PredictionService.all_districts()


@app.post("/api/predictions/district")
def district_summary(req: DataRequest):
    return PredictionService.district(req)


@app.post("/api/predictions/school")
def school_summary(req: DataRequest):
    return PredictionService.school(req)


@app.post("/api/predictions/grade-details")
def grade_summary(req: DataRequest):
    return PredictionService.grade_details(req)


@app.post("/api/predictions/student-details")
def student_summary(req: DataRequest):
    return PredictionService.student_details(req)
