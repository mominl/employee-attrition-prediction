import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { 
  Brain, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle,
  RefreshCw,
  User,
  Target,
  BarChart3
} from 'lucide-react';
import { mlApiService, type PredictionResult, type Employee } from '@/services/mlApi';

const Predictor: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState('employee-search');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string>('');
  
  // Employee search state
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [threshold, setThreshold] = useState(0.5);
  
  // Custom prediction state
  const [customData, setCustomData] = useState({
    Age: 35,
    MonthlyIncome: 5000,
    JobSatisfaction: 3,
    WorkLifeBalance: 3,
    YearsAtCompany: 5,
    TotalWorkingYears: 10,
    DistanceFromHome: 10,
    NumCompaniesWorked: 2,
    TrainingTimesLastYear: 2,
    YearsSinceLastPromotion: 2,
    Department: 'Research & Development',
    JobRole: 'Research Scientist',
    BusinessTravel: 'Travel_Rarely',
    Gender: 'Male',
    MaritalStatus: 'Married',
    OverTime: 'No',
    Education: 3,
    EnvironmentSatisfaction: 3,
    JobInvolvement: 3,
    JobLevel: 2,
    PerformanceRating: 3,
    RelationshipSatisfaction: 3,
    StockOptionLevel: 1
  });

  // Check API connectivity on mount
  useEffect(() => {
    const checkConnection = async () => {
      const connected = await mlApiService.isApiConnected();
      setIsConnected(connected);
      if (connected) {
        loadEmployees();
      }
    };
    checkConnection();
  }, []);

  const loadEmployees = async () => {
    try {
      const response = await mlApiService.getEmployees();
      setEmployees(response.employees);
    } catch (err) {
      setError('Failed to load employees');
    }
  };

  const handleEmployeePrediction = async () => {
    if (!selectedEmployeeId) {
      setError('Please select an employee');
      return;
    }

    setIsLoading(true);
    setError('');
    setPrediction(null);

    try {
      const result = await mlApiService.predictEmployee(parseInt(selectedEmployeeId), threshold);
      setPrediction(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomPrediction = async () => {
    setIsLoading(true);
    setError('');
    setPrediction(null);

    try {
      const result = await mlApiService.predictCustomEmployee(customData, threshold);
      setPrediction(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed');
    } finally {
      setIsLoading(false);
    }
  };

  const renderPredictionResults = () => {
    if (!prediction) return null;

    const riskLevel = mlApiService.getRiskLevel(prediction.probability);
    const riskColor = mlApiService.getRiskColor(prediction.probability);
    const { positive, negative } = mlApiService.categorizeShapFactors(prediction.top_factors);

    return (
      <Card className="p-6 mt-6">
        <div className="space-y-6">
          {/* Prediction Summary */}
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              {prediction.prediction === 1 ? (
                <AlertTriangle className="w-12 h-12 text-red-500" />
              ) : (
                <CheckCircle className="w-12 h-12 text-green-500" />
              )}
            </div>
            <h3 className="text-2xl font-bold mb-2">{prediction.status}</h3>
            <div className="flex items-center justify-center space-x-4">
              <Badge variant={prediction.prediction === 1 ? 'destructive' : 'default'} className="text-sm">
                {riskLevel} Risk
              </Badge>
              <span className={`text-lg font-semibold ${riskColor}`}>
                {prediction.confidence}
              </span>
            </div>
            <Progress 
              value={prediction.probability * 100} 
              className="w-64 mx-auto mt-4"
            />
          </div>

          <Separator />

          {/* SHAP Explanations */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Factors Increasing Risk */}
            <div>
              <h4 className="text-lg font-semibold text-red-600 mb-3 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Risk Increasing Factors
              </h4>
              <div className="space-y-2">
                {positive.slice(0, 5).map((factor, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 bg-red-50 rounded">
                    <span className="text-sm font-medium truncate">{factor.feature}</span>
                    <Badge variant="outline" className="text-red-600 border-red-200">
                      +{factor.shap_value.toFixed(3)}
                    </Badge>
                  </div>
                ))}
                {positive.length === 0 && (
                  <p className="text-sm text-gray-500 italic">No significant risk-increasing factors</p>
                )}
              </div>
            </div>

            {/* Factors Decreasing Risk */}
            <div>
              <h4 className="text-lg font-semibold text-green-600 mb-3 flex items-center">
                <TrendingDown className="w-5 h-5 mr-2" />
                Risk Decreasing Factors
              </h4>
              <div className="space-y-2">
                {negative.slice(0, 5).map((factor, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 bg-green-50 rounded">
                    <span className="text-sm font-medium truncate">{factor.feature}</span>
                    <Badge variant="outline" className="text-green-600 border-green-200">
                      {factor.shap_value.toFixed(3)}
                    </Badge>
                  </div>
                ))}
                {negative.length === 0 && (
                  <p className="text-sm text-gray-500 italic">No significant risk-decreasing factors</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>
    );
  };

  if (!isConnected) {
    return (
      <div className="p-6">
        <Alert className="max-w-2xl">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Spring Boot ML API is not connected. Please ensure the Java API server is running on http://localhost:8080
            <br />
            <Button variant="outline" size="sm" className="mt-2" onClick={() => window.location.reload()}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry Connection
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center">
          <Brain className="w-8 h-8 mr-3" />
          AI Attrition Predictor
        </h1>
        <p className="text-muted-foreground">Predict employee attrition using advanced machine learning</p>
      </div>

      {/* Connection Status */}
        <div className="flex items-center space-x-2">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse"></div>
          <span className="text-sm text-green-600 font-medium">Spring Boot API Connected</span>
        </div>
      </div>      {/* Threshold Slider */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="threshold" className="text-sm font-medium">
            Prediction Threshold: {threshold.toFixed(2)}
          </Label>
          <div className="flex items-center space-x-4 w-64">
            <Slider
              id="threshold"
              min={0.1}
              max={0.9}
              step={0.01}
              value={[threshold]}
              onValueChange={(value) => setThreshold(value[0])}
              className="flex-1"
            />
            <Badge variant="outline" className="text-xs">
              {threshold > 0.7 ? 'Conservative' : threshold > 0.5 ? 'Balanced' : 'Sensitive'}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Prediction Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="employee-search" className="flex items-center">
            <User className="w-4 h-4 mr-2" />
            Search Employee
          </TabsTrigger>
          <TabsTrigger value="custom-prediction" className="flex items-center">
            <Target className="w-4 h-4 mr-2" />
            Custom Prediction
          </TabsTrigger>
        </TabsList>

        <TabsContent value="employee-search" className="space-y-4">
          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="employee-select">Select Employee</Label>
                <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an employee..." />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((emp) => (
                      <SelectItem key={emp.EmployeeID} value={emp.EmployeeID.toString()}>
                        ID: {emp.EmployeeID} - {emp.JobRole} ({emp.Department})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleEmployeePrediction} 
                disabled={isLoading || !selectedEmployeeId}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Predicting...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Predict Attrition Risk
                  </>
                )}
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="custom-prediction" className="space-y-4">
          <Card className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Numeric Fields */}
              <div>
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  value={customData.Age}
                  onChange={(e) => setCustomData({...customData, Age: parseInt(e.target.value) || 0})}
                />
              </div>
              
              <div>
                <Label htmlFor="income">Monthly Income</Label>
                <Input
                  id="income"
                  type="number"
                  value={customData.MonthlyIncome}
                  onChange={(e) => setCustomData({...customData, MonthlyIncome: parseInt(e.target.value) || 0})}
                />
              </div>

              <div>
                <Label htmlFor="years-company">Years at Company</Label>
                <Input
                  id="years-company"
                  type="number"
                  value={customData.YearsAtCompany}
                  onChange={(e) => setCustomData({...customData, YearsAtCompany: parseInt(e.target.value) || 0})}
                />
              </div>

              {/* Categorical Fields */}
              <div>
                <Label>Department</Label>
                <Select value={customData.Department} onValueChange={(value) => setCustomData({...customData, Department: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Research & Development">Research & Development</SelectItem>
                    <SelectItem value="Sales">Sales</SelectItem>
                    <SelectItem value="Human Resources">Human Resources</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Job Role</Label>
                <Select value={customData.JobRole} onValueChange={(value) => setCustomData({...customData, JobRole: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Research Scientist">Research Scientist</SelectItem>
                    <SelectItem value="Sales Executive">Sales Executive</SelectItem>
                    <SelectItem value="Laboratory Technician">Laboratory Technician</SelectItem>
                    <SelectItem value="Manufacturing Director">Manufacturing Director</SelectItem>
                    <SelectItem value="Healthcare Representative">Healthcare Representative</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Over Time</Label>
                <Select value={customData.OverTime} onValueChange={(value) => setCustomData({...customData, OverTime: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="No">No</SelectItem>
                    <SelectItem value="Yes">Yes</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Satisfaction Ratings */}
              <div>
                <Label>Job Satisfaction (1-4)</Label>
                <Slider
                  value={[customData.JobSatisfaction]}
                  onValueChange={(value) => setCustomData({...customData, JobSatisfaction: value[0]})}
                  max={4}
                  min={1}
                  step={1}
                />
                <div className="text-sm text-gray-500 mt-1">Current: {customData.JobSatisfaction}</div>
              </div>

              <div>
                <Label>Work-Life Balance (1-4)</Label>
                <Slider
                  value={[customData.WorkLifeBalance]}
                  onValueChange={(value) => setCustomData({...customData, WorkLifeBalance: value[0]})}
                  max={4}
                  min={1}
                  step={1}
                />
                <div className="text-sm text-gray-500 mt-1">Current: {customData.WorkLifeBalance}</div>
              </div>
            </div>

            <Button 
              onClick={handleCustomPrediction} 
              disabled={isLoading}
              className="w-full mt-6"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Generate Prediction
                </>
              )}
            </Button>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Prediction Results */}
      {renderPredictionResults()}
    </div>
  );
};

export default Predictor;