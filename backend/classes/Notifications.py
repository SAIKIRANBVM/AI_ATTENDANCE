from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from typing_extensions import TypedDict


class Notifications(BaseModel):
    totalBelow60: int
    byDistrict: List[Dict[str, str | int]]
    bySchool: List[Dict[str, str | int]]
    byGrade: List[Dict[str, str | int]]
    