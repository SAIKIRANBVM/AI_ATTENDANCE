"""
Configuration package for the AI Attendance Dashboard.

This package contains configuration settings and constants used throughout the application.
"""

from .settings import (
    YearConfig,
    year_config,
    get_current_year,
    get_predicted_year,
    get_year_range,
    get_historical_years,
    refresh_year_config,
    get_alerts_data_path,
    get_predictions_data_path
)

__all__ = [
    'YearConfig',
    'year_config',
    'get_current_year',
    'get_predicted_year',
    'get_year_range',
    'get_historical_years',
    'refresh_year_config',
    'get_alerts_data_path',
    'get_predictions_data_path'
]
