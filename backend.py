from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import numpy as np
import pandas as pd

app = FastAPI(title="CKD Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PatientData(BaseModel):
    age: float = 50
    systolic_bp: float = 120
    diastolic_bp: float = 80
    specific_gravity: float = 1.015
    albumin: float = 0
    sugar: float = 0
    red_blood_cells: int = 0
    pus_cell: int = 0
    pus_cell_clumps: int = 0
    bacteria: int = 0
    blood_glucose_random: float = 100
    blood_urea: float = 30
    serum_creatinine: float = 0.9
    sodium: float = 140
    potassium: float = 4.0
    hemoglobin: float = 13.5
    packed_cell_volume: float = 45
    white_blood_cell_count: float = 7800
    red_blood_cell_count: float = 5.0
    hypertension: int = 0
    diabetes_mellitus: int = 0
    coronary_artery_disease: int = 0
    appetite: int = 0
    pedal_edema: int = 0
    anemia: int = 0


# Load models
try:
    xgb_model = joblib.load('xgboost_model.pkl')
    rf_model = joblib.load('random_forest_model.pkl')
    lr_model = joblib.load('logistic_regression_model.pkl')
    lr_scaler = joblib.load('logistic_regression_scaler.pkl')
    print("All models loaded successfully")

    # Debug: Print RF model expected features
    if hasattr(rf_model, 'feature_names_in_'):
        print(f"RF Model expects {len(rf_model.feature_names_in_)} features:")
        print(list(rf_model.feature_names_in_))

except Exception as e:
    print(f"Model load error: {e}")
    xgb_model = rf_model = lr_model = None
    lr_scaler = None

# Expected features for XGBoost and Random Forest (they're the same!)
rf_expected_features = ['age', 'bp', 'sg', 'al', 'su', 'bgr', 'bu', 'sc', 'sod', 'pot', 'hemo', 'pcv', 'wbcc', 'rbcc',
                        'rbc_normal', 'pc_normal', 'pcc_present', 'ba_present', 'htn_yes', 'dm_no', 'dm_yes', 'cad_yes', 'appet_poor', 'pe_yes', 'ane_yes']

xgb_expected_features = rf_expected_features  # They use the same features


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "models": {
            "xgboost": xgb_model is not None,
            "random_forest": rf_model is not None,
            "logistic_regression": lr_model is not None
        }
    }


def map_features_to_xgboost(data_dict):
    mapped = {}
    mapped['age'] = data_dict['age']
    mapped['bp'] = data_dict['systolic_bp']
    mapped['sg'] = data_dict['specific_gravity']
    mapped['al'] = data_dict['albumin']
    mapped['su'] = data_dict['sugar']
    mapped['bgr'] = data_dict['blood_glucose_random']
    mapped['bu'] = data_dict['blood_urea']
    mapped['sc'] = data_dict['serum_creatinine']
    mapped['sod'] = data_dict['sodium']
    mapped['pot'] = data_dict['potassium']
    mapped['hemo'] = data_dict['hemoglobin']
    mapped['pcv'] = data_dict['packed_cell_volume']
    mapped['wbcc'] = data_dict['white_blood_cell_count']
    mapped['rbcc'] = data_dict['red_blood_cell_count']
    mapped['rbc_normal'] = 1 if data_dict['red_blood_cells'] == 0 else 0
    mapped['pc_normal'] = 1 if data_dict['pus_cell'] == 0 else 0
    mapped['pcc_present'] = 1 if data_dict['pus_cell_clumps'] == 1 else 0
    mapped['ba_present'] = 1 if data_dict['bacteria'] == 1 else 0
    mapped['htn_yes'] = 1 if data_dict['hypertension'] == 1 else 0
    mapped['dm_no'] = 1 if data_dict['diabetes_mellitus'] == 0 else 0
    mapped['dm_yes'] = 1 if data_dict['diabetes_mellitus'] == 1 else 0
    mapped['cad_yes'] = 1 if data_dict['coronary_artery_disease'] == 1 else 0
    mapped['appet_poor'] = 1 if data_dict['appetite'] == 1 else 0
    mapped['pe_yes'] = 1 if data_dict['pedal_edema'] == 1 else 0
    mapped['ane_yes'] = 1 if data_dict['anemia'] == 1 else 0
    return mapped


def map_features_to_randomforest(data_dict):
    """Random Forest uses the SAME one-hot encoded features as XGBoost!"""
    # Use the same mapping as XGBoost
    return map_features_to_xgboost(data_dict)


def map_features_to_logistic(data_dict):
    mapped = {}
    mapped['age'] = data_dict['age']
    mapped['blood_pressure'] = data_dict['systolic_bp']
    mapped['specific_gravity'] = data_dict['specific_gravity']
    mapped['albumin'] = data_dict['albumin']
    mapped['sugar'] = data_dict['sugar']
    mapped['blood_glucose_random'] = data_dict['blood_glucose_random']
    mapped['blood_urea'] = data_dict['blood_urea']
    mapped['serum_creatinine'] = data_dict['serum_creatinine']
    mapped['sodium'] = data_dict['sodium']
    mapped['potassium'] = data_dict['potassium']
    mapped['hemoglobin'] = data_dict['hemoglobin']
    mapped['packed_cell_volume'] = data_dict['packed_cell_volume']
    mapped['white_blood_cell_count'] = data_dict['white_blood_cell_count']
    mapped['red_blood_cell_count'] = data_dict['red_blood_cell_count']
    mapped['red_blood_cells'] = data_dict['red_blood_cells']
    mapped['pus_cell'] = data_dict['pus_cell']
    mapped['pus_cell_clumps'] = data_dict['pus_cell_clumps']
    mapped['bacteria'] = data_dict['bacteria']
    mapped['hypertension'] = data_dict['hypertension']
    mapped['diabetes_mellitus'] = data_dict['diabetes_mellitus']
    mapped['coronary_artery_disease'] = data_dict['coronary_artery_disease']
    mapped['appetite'] = data_dict['appetite']
    mapped['pedal_edema'] = data_dict['pedal_edema']
    mapped['anemia'] = data_dict['anemia']
    return mapped


@app.post("/predict/xgboost")
async def predict_xgboost(patient_data: PatientData):
    try:
        if xgb_model is None:
            raise HTTPException(
                status_code=500, detail="XGBoost model not loaded")

        data_dict = patient_data.dict()
        features = map_features_to_xgboost(data_dict)
        df = pd.DataFrame([features])

        # Ensure all expected features are present
        for feat in xgb_expected_features:
            if feat not in df.columns:
                df[feat] = 0

        df = df[xgb_expected_features]
        prediction = xgb_model.predict(df)[0]
        probability = xgb_model.predict_proba(df)[0][1]

        return {
            "model": "xgboost",
            "prediction": int(prediction),
            "probability": float(probability)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/predict/randomforest")
async def predict_randomforest(patient_data: PatientData):
    try:
        if rf_model is None:
            raise HTTPException(
                status_code=500, detail="Random Forest model not loaded")

        data_dict = patient_data.dict()
        # Use the same one-hot encoded features as XGBoost
        features = map_features_to_randomforest(data_dict)
        df = pd.DataFrame([features])

        # Ensure all expected features are present and in correct order
        for feat in rf_expected_features:
            if feat not in df.columns:
                df[feat] = 0

        # Use the model's actual feature order if available
        if hasattr(rf_model, 'feature_names_in_'):
            expected_features = list(rf_model.feature_names_in_)
        else:
            expected_features = rf_expected_features

        df = df[expected_features]

        # Debug info
        print(f"RF Features shape: {df.shape}")
        print(f"RF Features columns: {df.columns.tolist()}")

        prediction = rf_model.predict(df)[0]
        probability = rf_model.predict_proba(df)[0][1]

        return {
            "model": "random_forest",
            "prediction": int(prediction),
            "probability": float(probability)
        }

    except Exception as e:
        # Provide more detailed error
        error_detail = f"Random Forest prediction error: {str(e)}"
        print(error_detail)
        raise HTTPException(status_code=500, detail=error_detail)


@app.post("/predict/logistic")
async def predict_logistic(patient_data: PatientData):
    try:
        if lr_model is None or lr_scaler is None:
            raise HTTPException(
                status_code=500, detail="Logistic Regression model not loaded")

        data_dict = patient_data.dict()
        features = map_features_to_logistic(data_dict)
        df = pd.DataFrame([features])

        if hasattr(lr_scaler, 'feature_names_in_'):
            required_features = lr_scaler.feature_names_in_
            # Ensure all required features are present
            for feat in required_features:
                if feat not in df.columns:
                    if feat == 'blood_pressure' and 'bp' in df.columns:
                        df['blood_pressure'] = df['bp']
                    elif feat == 'bp' and 'blood_pressure' in df.columns:
                        df['bp'] = df['blood_pressure']
                    else:
                        df[feat] = 0  # Add missing feature with default value

            # Reorder columns to match scaler's expected order
            df = df[list(required_features)]

        scaled = lr_scaler.transform(df)
        prediction = lr_model.predict(scaled)[0]
        probability = lr_model.predict_proba(scaled)[0][1]

        return {
            "model": "logistic_regression",
            "prediction": int(prediction),
            "probability": float(probability)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/defaults")
def get_defaults():
    return PatientData().dict()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)
