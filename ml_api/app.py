# ML Model API for Attrition Prediction
# ====================================
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split
from imblearn.over_sampling import SMOTE
import shap
import joblib
import os
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Global variables for model and data
MODEL = None
EXPLAINER = None
FEATURE_COLUMNS = None
DF_ORIGINAL = None
X_ALL_ENCODED = None

def load_and_prepare_data():
    """Load and prepare the dataset"""
    global DF_ORIGINAL, X_ALL_ENCODED, FEATURE_COLUMNS
    
    try:
        # Load dataset - Update path as needed
        data_path = "WA_Fn-UseC_-HR-Employee-Attrition.csv"
        if not os.path.exists(data_path):
            # Create sample data if file doesn't exist
            logger.warning("Dataset not found, creating sample data")
            return create_sample_data()
        
        df = pd.read_csv(data_path)
        
        # Convert Attrition to binary
        df["Attrition"] = df["Attrition"].map({"Yes": 1, "No": 0})
        
        # Add Employee ID if not present
        if "EmployeeID" not in df.columns:
            df.insert(0, "EmployeeID", range(1001, 1001 + len(df)))
        
        # Drop irrelevant columns
        columns_to_drop = ["EmployeeCount", "EmployeeNumber", "Over18", "StandardHours"]
        df.drop(columns=[col for col in columns_to_drop if col in df.columns], inplace=True)
        
        DF_ORIGINAL = df
        
        # Prepare features
        X_all = df.drop(columns=["Attrition", "EmployeeID"])
        X_ALL_ENCODED = pd.get_dummies(X_all, drop_first=True)
        FEATURE_COLUMNS = X_ALL_ENCODED.columns.tolist()
        
        logger.info(f"Data loaded successfully: {len(df)} records, {len(FEATURE_COLUMNS)} features")
        return True
        
    except Exception as e:
        logger.error(f"Error loading data: {str(e)}")
        return False

def create_sample_data():
    """Create sample data for testing"""
    global DF_ORIGINAL, X_ALL_ENCODED, FEATURE_COLUMNS
    
    np.random.seed(42)
    n_samples = 100
    
    sample_data = {
        'EmployeeID': range(1001, 1001 + n_samples),
        'Age': np.random.randint(22, 65, n_samples),
        'BusinessTravel': np.random.choice(['Travel_Rarely', 'Travel_Frequently', 'Non-Travel'], n_samples),
        'DailyRate': np.random.randint(100, 2000, n_samples),
        'Department': np.random.choice(['Sales', 'Research & Development', 'Human Resources'], n_samples),
        'DistanceFromHome': np.random.randint(1, 30, n_samples),
        'Education': np.random.randint(1, 6, n_samples),
        'EnvironmentSatisfaction': np.random.randint(1, 5, n_samples),
        'Gender': np.random.choice(['Male', 'Female'], n_samples),
        'JobInvolvement': np.random.randint(1, 5, n_samples),
        'JobLevel': np.random.randint(1, 6, n_samples),
        'JobRole': np.random.choice(['Sales Executive', 'Research Scientist', 'Laboratory Technician'], n_samples),
        'JobSatisfaction': np.random.randint(1, 5, n_samples),
        'MaritalStatus': np.random.choice(['Single', 'Married', 'Divorced'], n_samples),
        'MonthlyIncome': np.random.randint(1000, 20000, n_samples),
        'MonthlyRate': np.random.randint(2000, 27000, n_samples),
        'NumCompaniesWorked': np.random.randint(0, 10, n_samples),
        'OverTime': np.random.choice(['Yes', 'No'], n_samples),
        'PercentSalaryHike': np.random.randint(10, 25, n_samples),
        'PerformanceRating': np.random.randint(3, 5, n_samples),
        'RelationshipSatisfaction': np.random.randint(1, 5, n_samples),
        'StockOptionLevel': np.random.randint(0, 4, n_samples),
        'TotalWorkingYears': np.random.randint(0, 40, n_samples),
        'TrainingTimesLastYear': np.random.randint(0, 7, n_samples),
        'WorkLifeBalance': np.random.randint(1, 5, n_samples),
        'YearsAtCompany': np.random.randint(0, 40, n_samples),
        'YearsInCurrentRole': np.random.randint(0, 20, n_samples),
        'YearsSinceLastPromotion': np.random.randint(0, 15, n_samples),
        'YearsWithCurrManager': np.random.randint(0, 15, n_samples),
        'Attrition': np.random.choice([0, 1], n_samples, p=[0.84, 0.16])
    }
    
    DF_ORIGINAL = pd.DataFrame(sample_data)
    X_all = DF_ORIGINAL.drop(columns=["Attrition", "EmployeeID"])
    X_ALL_ENCODED = pd.get_dummies(X_all, drop_first=True)
    FEATURE_COLUMNS = X_ALL_ENCODED.columns.tolist()
    
    logger.info("Sample data created successfully")
    return True

def train_model():
    """Train the XGBoost model"""
    global MODEL, EXPLAINER
    
    try:
        if DF_ORIGINAL is None:
            raise ValueError("Data not loaded")
        
        # Prepare features and target
        X_all = DF_ORIGINAL.drop(columns=["Attrition", "EmployeeID"])
        y_all = DF_ORIGINAL["Attrition"]
        
        # One-hot encode categorical variables
        X_all_encoded = pd.get_dummies(X_all, drop_first=True)
        
        # Balance the data using SMOTE
        smote = SMOTE(random_state=42)
        X_balanced, y_balanced = smote.fit_resample(X_all_encoded, y_all)
        
        # Train XGBoost model
        MODEL = XGBClassifier(
            eval_metric='logloss',
            max_depth=4,
            learning_rate=0.03,
            n_estimators=1000,
            subsample=0.8,
            colsample_bytree=0.8,
            reg_alpha=0.5,
            reg_lambda=1,
            random_state=42
        )
        
        MODEL.fit(X_balanced, y_balanced)
        
        # Initialize SHAP explainer
        EXPLAINER = shap.TreeExplainer(MODEL)
        
        logger.info("Model trained successfully")
        return True
        
    except Exception as e:
        logger.error(f"Error training model: {str(e)}")
        return False

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': MODEL is not None,
        'data_loaded': DF_ORIGINAL is not None,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/predict_employee', methods=['POST'])
def predict_employee():
    """Predict attrition for a specific employee ID"""
    try:
        data = request.get_json()
        emp_id = data.get('employee_id')
        threshold = data.get('threshold', 0.9)
        
        if not emp_id:
            return jsonify({'error': 'Employee ID is required'}), 400
        
        
        row = DF_ORIGINAL[DF_ORIGINAL["EmployeeID"] == int(emp_id)]
        
        if row.empty:
            return jsonify({'error': f'Employee ID {emp_id} not found'}), 404
        
        row_input = row.drop(columns=["Attrition", "EmployeeID"])
        row_encoded = pd.get_dummies(row_input, drop_first=True)
        row_encoded = row_encoded.reindex(columns=FEATURE_COLUMNS, fill_value=0)
        
        prob = MODEL.predict_proba(row_encoded)[0][1]
        prediction = 1 if prob >= threshold else 0
        status = "Likely to Leave" if prediction == 1 else "Likely to Stay"
        
        # Get SHAP explanation
        shap_values = EXPLAINER.shap_values(row_encoded)
        
        # Get top contributing factors
        shap_importance = []
        for i, feature in enumerate(FEATURE_COLUMNS):
            shap_importance.append({
                'feature': feature,
                'shap_value': float(shap_values[0][i]),
                'feature_value': float(row_encoded.iloc[0, i])
            })
        
        # Sort by absolute SHAP value
        shap_importance.sort(key=lambda x: abs(x['shap_value']), reverse=True)
        top_factors = shap_importance[:10]  # Top 10 factors
        
        return jsonify({
            'employee_id': emp_id,
            'probability': float(prob),
            'prediction': int(prediction),
            'status': status,
            'confidence': f"{prob:.2%}",
            'threshold': threshold,
            'top_factors': top_factors,
            'employee_data': row.iloc[0].to_dict()
        })
        
    except Exception as e:
        logger.error(f"Error in prediction: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/predict_custom', methods=['POST'])
def predict_custom():
    """Predict attrition for custom employee data"""
    try:
        data = request.get_json()
        threshold = data.get('threshold', 0.9)
        
        # Remove non-feature fields
        employee_data = {k: v for k, v in data.items() if k not in ['threshold']}
        
        # Create DataFrame
        df_input = pd.DataFrame([employee_data])
        
        # One-hot encode
        df_encoded = pd.get_dummies(df_input, drop_first=True)
        df_encoded = df_encoded.reindex(columns=FEATURE_COLUMNS, fill_value=0)
        
        # Make prediction
        prob = MODEL.predict_proba(df_encoded)[0][1]
        prediction = 1 if prob >= threshold else 0
        status = "Likely to Leave" if prediction == 1 else "Likely to Stay"
        
        # Get SHAP explanation
        shap_values = EXPLAINER.shap_values(df_encoded)
        
        # Get top contributing factors
        shap_importance = []
        for i, feature in enumerate(FEATURE_COLUMNS):
            shap_importance.append({
                'feature': feature,
                'shap_value': float(shap_values[0][i]),
                'feature_value': float(df_encoded.iloc[0, i])
            })
        
        shap_importance.sort(key=lambda x: abs(x['shap_value']), reverse=True)
        top_factors = shap_importance[:10]
        
        return jsonify({
            'probability': float(prob),
            'prediction': int(prediction),
            'status': status,
            'confidence': f"{prob:.2%}",
            'threshold': threshold,
            'top_factors': top_factors
        })
        
    except Exception as e:
        logger.error(f"Error in custom prediction: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/employees', methods=['GET'])
def get_employees():
    """Get list of all employees"""
    try:
        if DF_ORIGINAL is None:
            return jsonify({'error': 'Data not loaded'}), 500
        
        # Get employee basic info
        employees = DF_ORIGINAL[['EmployeeID', 'Age', 'Department', 'JobRole', 'MonthlyIncome', 'Attrition']].copy()
        employees['Attrition_Status'] = employees['Attrition'].map({1: 'Left', 0: 'Active'})
        
        return jsonify({
            'employees': employees.to_dict('records'),
            'total_count': len(employees),
            'active_count': int((employees['Attrition'] == 0).sum()),
            'attrition_count': int((employees['Attrition'] == 1).sum()),
            'attrition_rate': float(employees['Attrition'].mean())
        })
        
    except Exception as e:
        logger.error(f"Error getting employees: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/model_performance', methods=['GET'])
def get_model_performance():
    """Get model performance metrics"""
    try:
        if MODEL is None:
            return jsonify({'error': 'Model not trained'}), 500
        
        # Calculate performance on training data (in production, use validation set)
        X_all = DF_ORIGINAL.drop(columns=["Attrition", "EmployeeID"])
        y_all = DF_ORIGINAL["Attrition"]
        X_all_encoded = pd.get_dummies(X_all, drop_first=True)
        X_all_encoded = X_all_encoded.reindex(columns=FEATURE_COLUMNS, fill_value=0)
        
        # Get predictions
        y_probs = MODEL.predict_proba(X_all_encoded)[:, 1]
        y_pred = (y_probs >= 0.5).astype(int)
        
        # Calculate metrics
        from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
        
        metrics = {
            'accuracy': float(accuracy_score(y_all, y_pred)),
            'precision': float(precision_score(y_all, y_pred)),
            'recall': float(recall_score(y_all, y_pred)),
            'f1_score': float(f1_score(y_all, y_pred)),
            'auc_roc': float(roc_auc_score(y_all, y_probs))
        }
        
        return jsonify({
            'model_type': 'XGBoost',
            'metrics': metrics,
            'feature_count': len(FEATURE_COLUMNS),
            'training_samples': len(DF_ORIGINAL)
        })
        
    except Exception as e:
        logger.error(f"Error getting model performance: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/retrain', methods=['POST'])
def retrain_model():
    """Retrain the model"""
    try:
        success = train_model()
        if success:
            return jsonify({'message': 'Model retrained successfully'})
        else:
            return jsonify({'error': 'Failed to retrain model'}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Initialize the application
    logger.info("Starting ML API server...")
    
    # Load data and train model
    if load_and_prepare_data():
        if train_model():
            logger.info("Application initialized successfully")
            app.run(debug=True, host='0.0.0.0', port=5000)
        else:
            logger.error("Failed to train model")
    else:
        logger.error("Failed to load data")