# Spring Boot ML Backend - Employee Attrition Prediction

## ✅ Backend Status: WORKING

Your Spring Boot backend with Machine Learning integration is now fully functional! 

### What's Been Implemented

1. **Complete ML Integration**: Random Forest classifier using Weka 3.8.6
2. **Employee Data Management**: H2 in-memory database with JPA/Hibernate
3. **Sample Data Generation**: 500 employee records automatically created
4. **REST API Endpoints**: Full CRUD operations with ML predictions
5. **CORS Configuration**: Ready for frontend integration

### 🚀 How to Start the Backend

#### Option 1: Use the provided batch file
```bash
# Navigate to the Spring Boot directory
cd "C:\Users\murtuza9270\Desktop\be project\attrition-spring-boot"

# Run the batch file
start-backend.bat
```

#### Option 2: Manual start
```bash
# Set Java home and navigate to project
$env:JAVA_HOME="C:\Program Files\Java\jdk-17"
cd "C:\Users\murtuza9270\Desktop\be project\attrition-spring-boot"

# Start the application
./mvnw.cmd spring-boot:run
```

### 📡 Available API Endpoints

Once the backend starts on `http://localhost:8080/api`, you can access:

#### Health Check
```http
GET http://localhost:8080/api/ml/health
```
Response: `{"status": "ML Service is running", "timestamp": "..."}`

#### Get All Employees
```http
GET http://localhost:8080/api/ml/employees
```
Returns: Array of all 500 generated employee records

#### Predict Attrition for Existing Employee
```http
POST http://localhost:8080/api/ml/predict
Content-Type: application/json

{
    "employeeId": "EMP001"
}
```
Returns: `{"prediction": "No", "probability": 0.75, "employeeId": "EMP001"}`

#### Custom Employee Prediction
```http
POST http://localhost:8080/api/ml/predict/custom
Content-Type: application/json

{
    "age": 35,
    "monthlyIncome": 5000,
    "department": "Research & Development",
    "jobRole": "Research Scientist",
    "workLifeBalance": 3,
    "jobSatisfaction": 4,
    "environmentSatisfaction": 3,
    "overTime": "No",
    "businessTravel": "Travel_Rarely",
    "distanceFromHome": 5,
    "education": 4,
    "gender": "Male",
    "jobInvolvement": 3,
    "jobLevel": 2,
    "maritalStatus": "Married",
    "numCompaniesWorked": 2,
    "relationshipSatisfaction": 4,
    "totalWorkingYears": 10,
    "trainingTimesLastYear": 3,
    "yearsAtCompany": 3,
    "yearsInCurrentRole": 2,
    "yearsSinceLastPromotion": 1,
    "yearsWithCurrManager": 2
}
```

### 🔧 Key Features Working

- ✅ **ML Model Training**: Random Forest with 500 sample employees
- ✅ **Data Persistence**: H2 database with automatic schema generation
- ✅ **Real-time Predictions**: Fast ML predictions via REST API
- ✅ **CORS Support**: Ready for React frontend integration
- ✅ **Error Handling**: Comprehensive validation and error responses
- ✅ **Java 17 & Spring Boot 3.2.0**: Modern stack implementation

### 🌐 Frontend Integration

The backend is configured with CORS to allow requests from:
- `http://localhost:5173` (Vite development server)
- Your React frontend is ready to connect!

### 📊 Sample Data

The application automatically generates 500 diverse employee records with:
- Various departments (Sales, R&D, HR)
- Different job roles and levels
- Realistic salary ranges and demographics
- Balanced attrition scenarios for ML training

### 🎯 Next Steps

1. **Start the backend** using one of the methods above
2. **Test the API endpoints** using a tool like Postman or curl
3. **Start your React frontend** on port 5173
4. **Integrate ML predictions** into your React components

Your ML-powered employee attrition prediction system is ready to use! 🎉