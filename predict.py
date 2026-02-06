import sys
import json
import os
import joblib
import pandas as pd
import numpy as np

# --- Resolve paths ---
script_dir = os.path.dirname(os.path.abspath(__file__))
project_root = script_dir  # predict.py is in the same folder as model files

model_path = os.path.join(project_root, "lgb_model.pkl")
preprocessor_path = os.path.join(project_root, "preprocessor.pkl")

# Load model and preprocessor silently
model = joblib.load(model_path)
preprocessor = joblib.load(preprocessor_path)

# Read input
input_json = sys.stdin.read().strip()
data = json.loads(input_json)

# Create DataFrame
df = pd.DataFrame([data])

# === create_features function (same as before) ===
def create_features(df):
    df = df.copy()
    df['bp_ratio'] = df['systolic_bp'] / (df['diastolic_bp'] + 1e-6)
    df['cholesterol_ratio'] = df['ldl_cholesterol'] / (df['hdl_cholesterol'] + 1e-6)
    df['total_chol_hdl_ratio'] = df['cholesterol_total'] / (df['hdl_cholesterol'] + 1e-6)
    df['non_hdl_cholesterol'] = df['cholesterol_total'] - df['hdl_cholesterol']
    df['bmi_category'] = pd.cut(df['bmi'], bins=[0, 18.5, 25, 30, 100], labels=[0, 1, 2, 3]).astype(float)
    df['is_obese'] = (df['bmi'] >= 30).astype(float)
    df['is_overweight'] = ((df['bmi'] >= 25) & (df['bmi'] < 30)).astype(float)
    df['bp_high'] = (df['systolic_bp'] >= 140).astype(float)
    df['bp_prehigh'] = ((df['systolic_bp'] >= 120) & (df['systolic_bp'] < 140)).astype(float)
    df['age_group'] = pd.cut(df['age'], bins=[0, 35, 45, 55, 65, 100], labels=[0, 1, 2, 3, 4]).astype(float)
    df['age_squared'] = df['age'] ** 2
    df['activity_per_bmi'] = df['physical_activity_minutes_per_week'] / (df['bmi'] + 1e-6)
    df['diet_activity_score'] = df['diet_score'] * (df['physical_activity_minutes_per_week'] / 100)
    df['screen_sleep_ratio'] = df['screen_time_hours_per_day'] / (df['sleep_hours_per_day'] + 1e-6)
    df['metabolic_score'] = (df['bmi'] * 0.3 + df['waist_to_hip_ratio'] * 0.3 + (df['systolic_bp'] / 100) * 0.2 + (df['cholesterol_total'] / 200) * 0.2)
    df['risk_factor_count'] = (
        (df['hypertension_history'] == 1).astype(int) +
        (df['cardiovascular_history'] == 1).astype(int) +
        (df['family_history_diabetes'] == 1).astype(int) +
        (df['bmi'] >= 30).astype(int) +
        (df['systolic_bp'] >= 140).astype(int) +
        (df['age'] >= 45).astype(int)
    )
    df['health_behavior_score'] = (
        (df['diet_score'] / 10) * 0.4 +
        (df['physical_activity_minutes_per_week'] / 300) * 0.3 +
        ((8 - abs(df['sleep_hours_per_day'] - 7)) / 8) * 0.2 +
        (1 - df['screen_time_hours_per_day'] / 12) * 0.1
    )
    df['alcohol_bmi_interaction'] = df['alcohol_consumption_per_week'] * df['bmi']
    df['tg_hdl_ratio'] = df['triglycerides'] / (df['hdl_cholesterol'] + 1e-6)
    df['metabolic_syndrome_score'] = (
        (df['waist_to_hip_ratio'] > 0.9).astype(int) * 0.25 +
        (df['triglycerides'] >= 150).astype(int) * 0.25 +
        (df['hdl_cholesterol'] < 40).astype(int) * 0.25 +
        (df['systolic_bp'] >= 130).astype(int) * 0.25
    )
    df['age_bmi_interaction'] = df['age'] * df['bmi'] / 100
    df['cv_risk_score'] = (
        np.log(df['age'] + 1) * 0.3 +
        np.log(df['systolic_bp'] + 1) * 0.25 +
        (df['cholesterol_total'] / 200) * 0.25 +
        (df['hdl_cholesterol'] < 40).astype(int) * 0.2
    )
    df['lifestyle_risk'] = (
        (10 - df['diet_score']) / 10 * 0.3 +
        (300 - df['physical_activity_minutes_per_week']) / 300 * 0.3 +
        abs(df['sleep_hours_per_day'] - 7) / 7 * 0.2 +
        df['screen_time_hours_per_day'] / 12 * 0.2
    )
    df['bp_pulse_pressure'] = df['systolic_bp'] - df['diastolic_bp']
    df['hdl_ratio'] = df['hdl_cholesterol'] / (df['cholesterol_total'] + 1e-6)
    df['health_score'] = (
        (df['diet_score'] / 10) * 0.25 +
        np.clip(df['physical_activity_minutes_per_week'] / 300, 0, 1) * 0.25 +
        np.clip((8 - abs(df['sleep_hours_per_day'] - 7)) / 8, 0, 1) * 0.25 +
        (1 - np.clip(df['screen_time_hours_per_day'] / 12, 0, 1)) * 0.25
    )
    df['age_risk_factor'] = np.where(df['age'] < 35, 0,
                             np.where(df['age'] < 45, 1,
                             np.where(df['age'] < 55, 2,
                             np.where(df['age'] < 65, 3, 4))))
    df['bmi_whr_interaction'] = df['bmi'] * df['waist_to_hip_ratio']
    df['genetic_age_risk'] = df['family_history_diabetes'] * (df['age'] / 100)
    df['comorbidity_score'] = (df['hypertension_history'] * 0.5 + df['cardiovascular_history'] * 0.5)
    return df

# Apply feature engineering
df_fe = create_features(df)
if 'id' in df_fe.columns:
    df_fe = df_fe.drop('id', axis=1)

# Predict
X_processed = preprocessor.transform(df_fe)
probability = float(model.predict_proba(X_processed)[0][1])

# Output ONLY the JSON result
print(json.dumps({"diabetes_probability": probability}))