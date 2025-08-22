"""
Application settings and configuration.

This module contains application-wide settings and configuration values.
"""
import os
from typing import List, Optional

# Default data paths
PREDICTIONS_DATA_PATH = os.path.join("backend", "data", "Predictions.parquet")
ALERTS_DATA_PATH = os.path.join("backend", "data", "Alerts.parquet")

# Year configuration
class YearConfig:
    """Manages year-related configuration for the application."""
    
    def __init__(
        self, 
        predictions_data_path: str = PREDICTIONS_DATA_PATH,
        alerts_data_path: str = ALERTS_DATA_PATH
    ):
        """Initialize the YearConfig with data paths."""
        self.predictions_data_path = predictions_data_path
        self.alerts_data_path = alerts_data_path
        self._current_year: Optional[int] = None
        self._predicted_year: Optional[int] = None
        self._year_range: List[int] = []
        self._min_year: Optional[int] = None
        self._max_year: Optional[int] = None
        self._initialize_config()

    def _initialize_config(self) -> None:
        """Initialize the year configuration from the predictions data."""
        try:
            if not os.path.exists(self.predictions_data_path):
                return
            
            import pandas as pd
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
            import logging
            logger = logging.getLogger(__name__)
            logger.info(f'Error initializing year config: {e}')

    @property
    def current_year(self) -> Optional[int]:
        """Get the current school year."""
        return self._current_year

    @property
    def predicted_year(self) -> Optional[int]:
        """Get the predicted school year."""
        return self._predicted_year

    @property
    def year_range(self) -> List[int]:
        """Get the range of available years."""
        return self._year_range

    @property
    def historical_years(self) -> List[int]:
        """Get the list of historical years (excluding predicted year)."""
        return self._year_range[:-1] if self._year_range else []

    def refresh(self) -> None:
        """Refresh the year configuration from the data source."""
        self._initialize_config()

# Initialize the global year configuration
year_config = YearConfig()

# Convenience functions
def get_current_year() -> Optional[int]:
    """Get the current school year."""
    return year_config.current_year

def get_predicted_year() -> Optional[int]:
    """Get the predicted school year."""
    return year_config.predicted_year

def get_year_range() -> List[int]:
    """Get the range of available years."""
    return year_config.year_range

def get_historical_years() -> List[int]:
    """Get the list of historical years (excluding predicted year)."""
    return year_config.historical_years

def refresh_year_config() -> None:
    """Refresh the year configuration from the data source."""
    year_config.refresh()

def get_alerts_data_path() -> str:
    """Get the path to the alerts data file."""
    return year_config.alerts_data_path

def get_predictions_data_path() -> str:
    """Get the path to the predictions data file."""
    return year_config.predictions_data_path
