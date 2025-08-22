import os
import sys

# Add the backend directory to the Python path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
if backend_dir not in sys.path:
    sys.path.append(backend_dir)

# Use absolute imports for classes
from classes.DataRequest import DataRequest
from classes.DataResponse import DataResponse
from classes.StudentsResponse import StudentsResponse

# Use relative imports for other modules
from .predictions import (
    cached_students,
    cached_schools,
    cached_districts,
)


class PredictionService:
    @staticmethod
    def students() -> StudentsResponse:
        return {
            "districts": cached_districts,
            "schools": cached_schools,
            "students": cached_students,
        } #type:ignore

    @staticmethod
    def all_districts() -> DataResponse:
        from .predictions import get_all_districts_summary
        return get_all_districts_summary()

    @staticmethod
    def district(req: DataRequest) -> DataResponse:
        from .predictions import get_district_summary  # type: ignore
        return get_district_summary(req)

    @staticmethod
    def school(req: DataRequest) -> DataResponse:
        from .predictions import get_school_summary # type:ignore
        return get_school_summary(req)

    @staticmethod
    def grade_details(req: DataRequest) -> DataResponse:
        from .predictions import get_grade_summary # type:ignore
        return get_grade_summary(req)

    @staticmethod
    def student_details(req: DataRequest) -> DataResponse:
        from .predictions import get_student_summary # type:ignore
        return get_student_summary(req)
