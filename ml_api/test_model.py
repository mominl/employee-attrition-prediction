# Test ML Model Integration
# This script tests the core ML functionality without Flask

import pandas as pd
import numpy as np
from xgboost import XGBClassifier
from imblearn.over_sampling import SMOTE
import shap

print("🧪 Testing ML Model Integration...")

def create_sample_data():
    """Create sample data for testing"""
    np.random.seed(42)
    n_samples = 100
    
    sample_data = {
        'EmployeeID': range(1001, 1001 + n_samples),
        'Age': np.random.randint(22, 65, n_samples),
        'MonthlyIncome': np.random.randint(1000, 20000, n_samples),
        'JobSatisfaction': np.random.randint(1, 5, n_samples),
        'WorkLifeBalance': np.random.randint(1, 5, n_samples),
        'YearsAtCompany': np.random.randint(0, 40, n_samples),
        'OverTime': np.random.choice(['Yes', 'No'], n_samples),
        'Department': np.random.choice(['Sales', 'Research & Development', 'Human Resources'], n_samples),
        'Attrition': np.random.choice([0, 1], n_samples, p=[0.84, 0.16])
    }
    
    return pd.DataFrame(sample_data)

def test_model():
    """Test the ML model pipeline"""
    try:
        
        print("✅ Step 1: Creating sample data...")
        df = create_sample_data()
        print(f"   Created {len(df)} employee records")
      
        print("✅ Step 2: Preparing features...")
        X = df.drop(columns=["Attrition", "EmployeeID"])
        y = df["Attrition"]
        X_encoded = pd.get_dummies(X, drop_first=True)
        print(f"   Features: {X_encoded.shape[1]} columns")
        
        print("✅ Step 3: Balancing data with SMOTE...")
        smote = SMOTE(random_state=42)
        X_balanced, y_balanced = smote.fit_resample(X_encoded, y)
        print(f"   Balanced data: {len(X_balanced)} samples")
        
        print("✅ Step 4: Training XGBoost model...")
        model = XGBClassifier(
            eval_metric='logloss',
            max_depth=4,
            learning_rate=0.03,
            n_estimators=100,
            random_state=42
        )
        model.fit(X_balanced, y_balanced)
        print("   Model trained successfully!")
     
        print("✅ Step 5: Testing predictions...")
        test_employee = X_encoded.iloc[0:1]
        prob = model.predict_proba(test_employee)[0][1]
        prediction = 1 if prob >= 0.5 else 0
        print(f"   Sample prediction: {prob:.3f} probability, class: {prediction}")
        
      
        print("✅ Step 6: Testing SHAP explanations...")
        explainer = shap.TreeExplainer(model)
        shap_values = explainer.shap_values(test_employee)
        print(f"   SHAP values calculated: {len(shap_values[0])} features")
        
       
        feature_importance = []
        for i, feature in enumerate(X_encoded.columns):
            feature_importance.append({
                'feature': feature,
                'shap_value': float(shap_values[0][i]),
                'abs_shap': abs(float(shap_values[0][i]))
            })
        
        top_factors = sorted(feature_importance, key=lambda x: x['abs_shap'], reverse=True)[:5]
        print("\n   🔍 Top 5 influencing factors:")
        for factor in top_factors:
            direction = "increases" if factor['shap_value'] > 0 else "decreases"
            print(f"      {factor['feature']}: {direction} risk by {factor['shap_value']:.3f}")
        
        print("\n🎉 ML Model Integration Test: PASSED!")
        print("✅ Data loading: OK")
        print("✅ Feature engineering: OK") 
        print("✅ Model training: OK")
        print("✅ Predictions: OK")
        print("✅ SHAP explanations: OK")
        
        return True
        
    except Exception as e:
        print(f"❌ Test failed: {str(e)}")
        return False

if __name__ == "__main__":
    test_model()