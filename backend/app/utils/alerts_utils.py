from ..config.metrics_config import (
    TIER_CONFIG,
    RISK_CONFIG,
    get_tier,
    get_risk_level
)

class AlertsUtils:
    def assign_tiers(self, attendance_percentage: float | int) -> str:
        """
        Assign a tier based on attendance percentage using centralized configuration.
        
        Args:
            attendance_percentage: Student's attendance percentage
            
        Returns:
            str: Tier label (e.g., 'Tier 1', 'Tier 2', etc.)
        """
        return get_tier(attendance_percentage)
    
    def assign_risk_level(self, attendance: float | int) -> str:
        """
        Assign a risk level based on attendance percentage using centralized configuration.
        
        Args:
            attendance: Student's attendance percentage
            
        Returns:
            str: Risk level ('Low', 'Medium', 'High', or 'Critical')
        """
        return get_risk_level(attendance)

# Global instance for backward compatibility
al_utils = AlertsUtils()