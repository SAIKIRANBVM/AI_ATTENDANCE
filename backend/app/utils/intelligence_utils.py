from backend.app.config import app_config

class IntelligenceUtils:
    def assign_tiers(self, attendance_percentage: float | int) -> str:
        bins = app_config.TIER_BINS
        labels = app_config.TIER_LABELS
        for i in range(len(bins)-1, 0, -1):
            if attendance_percentage >= bins[i]:
                return labels[i-1]
        return labels[0]
        
    
    def assign_risk_level(self, attendance: float | int) -> str:
        bins = app_config.RISK_LEVEL_BINS
        labels = app_config.RISK_LEVEL_LABELS
        for i in range(len(bins)-1, 0, -1):
            if attendance >= bins[i]:
                return labels[i-1]
        return labels[0]
        


al_utils = IntelligenceUtils()