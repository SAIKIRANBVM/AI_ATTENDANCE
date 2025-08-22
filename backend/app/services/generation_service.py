import pandas as pd
import sys
from pathlib import Path
from typing import List

# Add the backend directory to the Python path
backend_dir = str(Path(__file__).parent.parent.parent)
if backend_dir not in sys.path:
    sys.path.append(backend_dir)

# Use absolute imports for better reliability
from app.utils.generate_insights import generate_ai_insights
from app.utils.generate_recommendations import generate_ai_recommendations
from backend.classes.KeyInsight import KeyInsight
from backend.classes.Recommendation import Recommendation

class GenerationService:

    @classmethod
    def generate_insights(cls, df: pd.DataFrame) -> List[KeyInsight]:
        return generate_ai_insights(df)

    
    @classmethod
    def generate_recommendations(cls, df: pd.DataFrame) -> List[Recommendation]:
        return generate_ai_recommendations(df)