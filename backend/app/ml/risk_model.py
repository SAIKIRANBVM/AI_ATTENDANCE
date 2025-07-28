import os

from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.compose import ColumnTransformer
from sklearn.model_selection import cross_val_score, StratifiedKFold

from backend.app.utils.logger import logger
from backend.app.utils.model_file_utils import FileUtils


class RiskModel:
    """Train and cache a Random-Forest risk-prediction model.

    Parameters
    ----------
    attendance_threshold : int, default 85
        Threshold (%) below which a student is considered at-risk.
    n_estimators : int, default 300
        Number of trees in the forest.
    random_state : int, default 42
    """

    def __init__(self, attendance_threshold: int = 85, n_estimators: int = 300, random_state: int = 42):
        self.attendance_threshold = attendance_threshold
        self.n_estimators = n_estimators
        self.random_state = random_state

    def train_ml_model(self, df):
        file_utils = FileUtils()
        try:
            logger.info('Training machine learning models on attendance data...')
            models = {}

            feature_cols = []

            if all(col in df.columns for col in ['Total_Days_Present', 'Total_Days_Enrolled']):
                df = df.copy()
                df.loc[:, 'ATTENDANCE_RATE'] = (
                    df['Total_Days_Present'] / df['Total_Days_Enrolled'] * 100
                )
                feature_cols.append('ATTENDANCE_RATE')

            if all(col in df.columns for col in ['Total_Days_Unexcused_Absent', 'Total_Days_Enrolled']):
                df.loc[:, 'UNEXCUSED_ABSENT_RATE'] = (
                    df['Total_Days_Unexcused_Absent'] / df['Total_Days_Enrolled'] * 100
                )
                feature_cols.append('UNEXCUSED_ABSENT_RATE')

            demo_cols = [
                'ECONOMIC_CODE',
                'SPECIAL_ED_CODE',
                'ENG_PROF_CODE',
                'HISPANIC_IND',
                'STUDENT_GRADE_LEVEL'
            ]
            for col in demo_cols:
                if col in df.columns:
                    df[col] = df[col].fillna('MISSING').astype(str)
                    feature_cols.append(col)

            if not feature_cols:
                raise ValueError("No valid features found for model training")

            logger.info(f'Using {len(feature_cols)} features for ML models: {feature_cols}')

            X = df[feature_cols].copy()
            numeric_cols = X.select_dtypes(include=['number']).columns.tolist()
            categorical_cols = list(set(feature_cols) - set(numeric_cols))

            numeric_transformer = Pipeline(steps=[
                ('imputer', SimpleImputer(strategy='median')),
                ('scaler', StandardScaler())
            ])

            categorical_transformer = Pipeline(steps=[
                ('imputer', SimpleImputer(strategy='constant', fill_value='missing')),
                ('onehot', OneHotEncoder(handle_unknown='ignore'))
            ])

            preprocessor = ColumnTransformer(
                transformers=[
                    ('num', numeric_transformer, numeric_cols),
                    ('cat', categorical_transformer, categorical_cols)
                ]
            )

            if 'ATTENDANCE_RATE' in df.columns:
                y_risk = (df['ATTENDANCE_RATE'] < self.attendance_threshold).astype(int)
                logger.info(
                    f'Using ATTENDANCE_RATE < {self.attendance_threshold}% as training target'
                )
            else:
                raise ValueError("No valid target variable found for model training")

            if len(X) < 50:
                raise ValueError(f'Not enough samples for training. Got {len(X)} samples, need at least 50')

            model_path = file_utils.get_model_filename('risk_predictor')
            if os.path.exists(model_path):
                model = file_utils.load_model('risk_predictor')
            else:
                model = None

            if model is None:
                logger.info("Training new risk predictor model...")
                model = Pipeline(steps=[
                    ('preprocessor', preprocessor),
                    ('classifier', RandomForestClassifier(
                        n_estimators=self.n_estimators,
                        max_depth=15,
                        min_samples_split=5,
                        class_weight='balanced',
                        random_state=self.random_state,
                        n_jobs=-1,
                    )),
                ])

                # Evaluate with stratified 5-fold CV before committing
                cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=self.random_state)
                scores = cross_val_score(model, X, y_risk, cv=cv, scoring='f1')
                logger.info(f'Cross-validated F1-score: {scores.mean():.3f} ± {scores.std():.3f}')

                # Fit full data
                model.fit(X, y_risk)
                file_utils.save_model(model, 'risk_predictor')
                logger.info("Successfully trained and saved new model")
            else:
                logger.info("Using cached risk predictor model")

            models['risk_predictor'] = model
            models['feature_columns'] = feature_cols

            models['imputer'] = SimpleImputer(strategy='median')
            models['imputer'].fit(X[numeric_cols])

            models['scaler'] = StandardScaler()
            X_imputed = models['imputer'].transform(X[numeric_cols])
            models['scaler'].fit(X_imputed)

            if hasattr(model.named_steps['classifier'], 'feature_importances_'): # type:ignore
                try:
                    ohe = (
                        model.named_steps['preprocessor'] # type:ignore
                            .named_transformers_['cat']
                            .named_steps['onehot']
                    )
                    cat_features = ohe.get_feature_names_out(categorical_cols)
                    all_features = numeric_cols + list(cat_features)
                    importances = model.named_steps['classifier'].feature_importances_ # type:ignore
                    feature_importance = dict(zip(all_features, importances))
                    feature_importance = dict(
                        sorted(
                            feature_importance.items(),
                            key=lambda x: x[1],
                            reverse=True
                        )[:20]
                    )
                    models['feature_importance'] = feature_importance
                    logger.info(f'Top features: {feature_importance}')
                except Exception as e:
                    logger.warning(f"Could not extract feature importance: {e}")

            logger.info('ML model training completed successfully')
            models['cv_f1_mean'] = scores.mean() if 'scores' in locals() else None
            return models

        except Exception as e:
            error_msg = f'Error training ML models: {e}'
            logger.error(error_msg)
            raise Exception(error_msg)
