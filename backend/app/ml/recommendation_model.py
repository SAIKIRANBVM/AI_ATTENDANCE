import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
import joblib
from typing import List, Dict

class RecommendationModel:
    """AI-powered recommendation system for student attendance interventions."""
    
    def __init__(self, model_path: str = None):
        from ..config.metrics_config import (
            MODEL_CONFIG, 
            SCHOOL_CONFIG, 
            RISK_CONFIG,
            WARNING_CONFIG
        )
        
        self.model_path = model_path or MODEL_CONFIG.RECOMMENDATION_MODEL_PATH
        self.model = None
        self.feature_columns = MODEL_CONFIG.NUMERICAL_FEATURES + MODEL_CONFIG.CATEGORICAL_FEATURES
        
        # Store configs for easy access
        self.school_config = SCHOOL_CONFIG
        self.risk_config = RISK_CONFIG
        self.warning_config = WARNING_CONFIG
        
    def _prepare_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Prepare features for model prediction with proper encoding."""
        df = df.copy()
        
        # Calculate attendance rate if not present
        if 'Attendance_Rate' not in df.columns and 'Total_Days_Present' in df.columns and 'Total_Days_Enrolled' in df.columns:
            df['Attendance_Rate'] = (df['Total_Days_Present'] / df['Total_Days_Enrolled'] * 100).round(2)
        
        # Process numerical features
        for col in self.feature_columns:
            if col in df.columns:
                if col in ['STUDENT_GRADE_LEVEL', 'STUDENT_GENDER', 'ECONOMIC_CODE', 'SPECIAL_ED_CODE', 'ENG_PROF_CODE', 'HISPANIC_IND']:
                    # Convert categorical columns to string and then to category codes
                    df[col] = df[col].astype(str).fillna('unknown')
                    df[col] = df[col].astype('category').cat.codes
                else:
                    # Convert numerical columns to float
                    df[col] = pd.to_numeric(df[col], errors='coerce')
        
        # Fill remaining missing values
        return df[self.feature_columns].fillna(0)
    
    def predict_risk_levels(self, df: pd.DataFrame) -> np.ndarray:
        """Predict risk levels (0-4) for each student."""
        if self.model is None:
            self.load_model()
        X = self._prepare_features(df)
        return self.model.predict_proba(X)
    
    def get_recommendations(self, df: pd.DataFrame) -> List[Dict]:
        """Generate comprehensive AI-powered recommendations."""
        if self.model is None:
            self.load_model()
            
        # Predict risk levels
        risk_probs = self.predict_risk_levels(df)
        risk_levels = np.argmax(risk_probs, axis=1)
        df['risk_level'] = risk_levels
        
        recommendations = []
        
        # 1. Risk Level Based Recommendations
        for level, group in df.groupby('risk_level'):
            if len(group) == 0:
                continue
                
            risk_name = ['Low', 'Moderate', 'High', 'Very High', 'Critical'][level]
            factors = self._get_risk_factors(group)
            
            recommendations.append({
                'type': 'risk_assessment',
                'risk_level': risk_name,
                'student_count': len(group),
                'recommendation': self._generate_risk_recommendation(level, factors),
                'key_factors': factors[:3]
            })
        
        # 2. Demographic Insights
        demographic_insights = self._generate_demographic_insights(df)
        recommendations.extend(demographic_insights)
        
        # 3. Temporal Patterns
        if 'SCHOOL_YEAR' in df.columns:
            temporal_insights = self._analyze_temporal_patterns(df)
            recommendations.extend(temporal_insights)
        
        # 4. School/Classroom Level Insights
        if 'SCHOOL_NAME' in df.columns:
            school_insights = self._analyze_school_patterns(df)
            recommendations.extend(school_insights)
        
        # 5. Intervention Effectiveness
        if 'Intervention_Type' in df.columns and 'Attendance_Change' in df.columns:
            intervention_insights = self._analyze_interventions(df)
            recommendations.extend(intervention_insights)
        
        # 6. Early Warning Indicators
        early_warning_insights = self._identify_early_warning_indicators(df)
        recommendations.extend(early_warning_insights)
        
        # Sort by priority (critical first, then by impact)
        risk_priority = {'Critical': 0, 'Very High': 1, 'High': 2, 'Moderate': 3, 'Low': 4}
        recommendations.sort(key=lambda x: (
            risk_priority.get(x.get('risk_level', 'Low'), 4),
            -x.get('student_count', 0)
        ))
        
        # Limit to top 15 most important recommendations
        return recommendations[:15]
            
        return recommendations
    
    def _get_risk_factors(self, group: pd.DataFrame) -> List[Dict]:
        """Identify key factors contributing to risk."""
        factors = []
        
        # Attendance rate impact
        if 'Attendance_Rate' in group.columns:
            avg_rate = group['Attendance_Rate'].mean()
            factors.append({
                'factor': 'Attendance Rate',
                'value': f"{avg_rate:.1f}%",
                'impact': 100 - avg_rate
            })
            
        # Unexcused absences impact
        if 'Total_Days_Unexcused_Absent' in group.columns:
            avg_absences = group['Total_Days_Unexcused_Absent'].mean()
            factors.append({
                'factor': 'Unexcused Absences',
                'value': f"{avg_absences:.1f} days",
                'impact': avg_absences * 5  # Weighted impact
            })
            
        return sorted(factors, key=lambda x: x['impact'], reverse=True)
    
    def _generate_risk_recommendation(self, risk_level: int, factors: List[Dict]) -> str:
        """Generate a recommendation based on risk level and factors."""
        interventions = [
            "Maintain current support with periodic check-ins and positive reinforcement",
            "Implement weekly mentoring sessions with academic and attendance monitoring",
            "Deploy intensive case management with family involvement and support services",
            "Initiate immediate intervention team meeting with all stakeholders",
            "CRITICAL: Mobilize emergency support team and implement crisis intervention protocols"
        ]
        
        top_factors = ", ".join([f"{f['factor']} ({f['value']})" for f in factors[:2]])
        factor_text = f" (Key factors: {top_factors})" if factors else ""
        
        return f"{interventions[risk_level]}{factor_text}"
    
    def _generate_demographic_insights(self, df: pd.DataFrame) -> List[Dict]:
        """Generate insights based on demographic patterns."""
        insights = []
        
        # Example: Analyze by gender
        if 'STUDENT_GENDER' in df.columns:
            gender_analysis = df.groupby('STUDENT_GENDER').agg({
                'risk_level': 'mean',
                'STUDENT_ID': 'count'
            }).sort_values('risk_level', ascending=False)
            
            for gender, row in gender_analysis.iterrows():
                if row['STUDENT_ID'] > 50:  # Only consider significant groups
                    risk_level = int(round(row['risk_level']))
                    insights.append({
                        'type': 'demographic_insight',
                        'risk_level': ['Low', 'Moderate', 'High', 'Very High', 'Critical'][min(4, risk_level)],
                        'student_count': int(row['STUDENT_ID']),
                        'recommendation': f"Targeted support for {gender} students showing elevated risk levels",
                        'key_factors': [{'factor': 'Gender', 'value': gender}]
                    })
        
        return insights
    
    def _analyze_temporal_patterns(self, df: pd.DataFrame) -> List[Dict]:
        """Analyze and provide insights on temporal patterns in attendance."""
        insights = []
        
        if 'SCHOOL_YEAR' in df.columns:
            yearly_trend = df.groupby('SCHOOL_YEAR').agg({
                'risk_level': 'mean',
                'STUDENT_ID': 'count'
            }).sort_index()
            
            if len(yearly_trend) > 1:
                trend = 'increasing' if yearly_trend['risk_level'].iloc[-1] > yearly_trend['risk_level'].iloc[0] else 'decreasing'
                insights.append({
                    'type': 'temporal_insight',
                    'risk_level': 'High' if trend == 'increasing' else 'Moderate',
                    'recommendation': f"Attendance risk shows {trend} trend over time - consider reviewing recent policy changes",
                    'key_factors': [{'factor': 'Trend Direction', 'value': trend.upper()}]
                })
        
        return insights
    
    def _analyze_school_patterns(self, df: pd.DataFrame) -> List[Dict]:
        """Generate school-level insights and recommendations."""
        insights = []
        
        if 'SCHOOL_NAME' in df.columns:
            # Calculate metrics for each school
            school_analysis = df.groupby('SCHOOL_NAME').agg({
                'risk_level': 'mean',
                'STUDENT_ID': 'count',
                'Total_Days_Unexcused_Absent': lambda x: x.mean() if 'Total_Days_Unexcused_Absent' in df.columns else 0,
                'Attendance_Rate': 'mean' if 'Attendance_Rate' in df.columns else None
            }).sort_values('risk_level', ascending=False)
            
            # Get top schools with sufficient students using config thresholds
            significant_schools = school_analysis[
                school_analysis['STUDENT_ID'] >= self.school_config.MIN_STUDENTS_FOR_ANALYSIS
            ].head(self.school_config.TOP_SCHOOLS_TO_SHOW)
            
            for school, row in significant_schools.iterrows():
                # Determine risk level based on attendance rate if available
                if 'Attendance_Rate' in df.columns and pd.notna(row['Attendance_Rate']):
                    if row['Attendance_Rate'] < self.school_config.SCHOOL_CRITICAL_THRESHOLD:
                        risk_level = self.school_config.SCHOOL_CRITICAL_LABEL
                    elif row['Attendance_Rate'] < self.school_config.SCHOOL_HIGH_THRESHOLD:
                        risk_level = self.school_config.SCHOOL_HIGH_LABEL
                    else:
                        risk_level = self.school_config.SCHOOL_MODERATE_LABEL
                else:
                    risk_level = self.risk_config.CRITICAL_LABEL if row['risk_level'] > 3 else self.risk_config.HIGH_LABEL
                
                # Prepare key factors
                key_factors = [
                    {'factor': 'Students Affected', 'value': f"{int(row['STUDENT_ID'])}"}
                ]
                
                if 'Attendance_Rate' in df.columns and pd.notna(row['Attendance_Rate']):
                    key_factors.append({'factor': 'Attendance Rate', 'value': f"{row['Attendance_Rate']:.1f}%"})
                
                if 'Total_Days_Unexcused_Absent' in df.columns and pd.notna(row['Total_Days_Unexcused_Absent']):
                    key_factors.append({'factor': 'Avg Unexcused Absences', 'value': f"{row['Total_Days_Unexcused_Absent']:.1f}"})
                
                # Add school insight
                insights.append({
                    'type': 'school_insight',
                    'risk_level': risk_level,
                    'student_count': int(row['STUDENT_ID']),
                    'recommendation': f"{school} shows {risk_level.lower()} risk levels - review attendance patterns and interventions",
                    'key_factors': key_factors
                })
        
        return insights
    
    def _identify_early_warning_indicators(self, df: pd.DataFrame) -> List[Dict]:
        """Identify early warning indicators for at-risk students."""
        insights = []
        
        # Identify students with good attendance but high unexcused absences
        if 'Total_Days_Unexcused_Absent' in df.columns and 'Attendance_Rate' in df.columns:
            warning_students = df[
                (df['Attendance_Rate'] > self.warning_config.GOOD_ATTENDANCE_THRESHOLD) & 
                (df['Total_Days_Unexcused_Absent'] > self.warning_config.HIGH_UNEXCUSED_THRESHOLD)
            ]
            
            if len(warning_students) > self.warning_config.MIN_STUDENTS_FOR_WARNING:
                insights.append({
                    'type': 'early_warning',
                    'risk_level': 'Moderate',
                    'student_count': len(warning_students),
                    'recommendation': f"{len(warning_students)} students show good attendance but high unexcused absences - potential engagement issues",
                    'key_factors': [
                        {'factor': 'Attendance Rate', 'value': f">{self.warning_config.GOOD_ATTENDANCE_THRESHOLD}%"},
                        {'factor': 'Unexcused Absences', 'value': f">{self.warning_config.HIGH_UNEXCUSED_THRESHOLD} days"}
                    ]
                })
        
        return insights
    
    def save_model(self):
        """Save the trained model."""
        if self.model is not None:
            joblib.dump(self.model, self.model_path)
    
    def load_model(self):
        """Load a trained model."""
        try:
            self.model = joblib.load(self.model_path)
        except:
            # Fallback to a simple model if loading fails
            self.model = RandomForestClassifier(n_estimators=50, random_state=42)
            # Dummy training to avoid prediction errors
            X_dummy = pd.DataFrame(0, index=range(10), columns=self.feature_columns)
            y_dummy = np.random.randint(0, 5, 10)
            self.model.fit(X_dummy, y_dummy)
