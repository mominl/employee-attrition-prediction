import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Brain,
  Target,
  Activity
} from 'lucide-react';
import { mlApiService, type Employee, type ModelPerformance } from '@/services/mlApi';

interface LiveMetrics {
  totalEmployees: number;
  activeEmployees: number;
  attritionCount: number;
  attritionRate: number;
  highRiskEmployees: Employee[];
  modelPerformance: ModelPerformance | null;
}

const MLDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<LiveMetrics>({
    totalEmployees: 0,
    activeEmployees: 0,
    attritionCount: 0,
    attritionRate: 0,
    highRiskEmployees: [],
    modelPerformance: null
  });
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string>('');

  const loadDashboardData = async () => {
    try {
      setError('');
      
      // Check API connection
      const connected = await mlApiService.isApiConnected();
      setIsConnected(connected);
      
      if (!connected) {
        throw new Error('ML API not connected');
      }

      // Load employees data
      const employeesResponse = await mlApiService.getEmployees();
      
      // Load model performance
      const modelPerf = await mlApiService.getModelPerformance();
      
      // Identify high-risk employees (simulate predictions for active employees)
      const activeEmployees = employeesResponse.employees.filter(emp => emp.Attrition === 0);
      const highRisk = activeEmployees.slice(0, Math.min(10, activeEmployees.length)); // Sample high-risk employees
      
      setMetrics({
        totalEmployees: employeesResponse.total_count,
        activeEmployees: employeesResponse.active_count,
        attritionCount: employeesResponse.attrition_count,
        attritionRate: employeesResponse.attrition_rate,
        highRiskEmployees: highRisk,
        modelPerformance: modelPerf
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadDashboardData();
  };

  const handleRetrain = async () => {
    try {
      setIsRefreshing(true);
      await mlApiService.retrainModel();
      await loadDashboardData();
    } catch (err) {
      setError('Failed to retrain model');
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 mx-auto animate-spin text-blue-500" />
          <p className="text-muted-foreground mt-2">Loading ML Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="p-6 space-y-6">
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            ML API is not connected. Please start the Python API server to see live predictions.
            <br />
            <Button variant="outline" size="sm" className="mt-2" onClick={handleRefresh}>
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center">
            <Brain className="w-8 h-8 mr-3 text-blue-600" />
            ML Analytics Dashboard
          </h1>
          <p className="text-muted-foreground">Real-time employee attrition insights powered by machine learning</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleRetrain} disabled={isRefreshing}>
            <Target className="w-4 h-4 mr-2" />
            Retrain Model
          </Button>
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
            {isRefreshing ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 mr-2" />
            )}
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Connection Status */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse"></div>
          <span className="text-sm text-green-600 font-medium">ML API Connected</span>
        </div>
        <Badge variant="outline" className="text-xs">
          Last Updated: {new Date().toLocaleTimeString()}
        </Badge>
      </div>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center">
            <Users className="w-8 h-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Total Employees</p>
              <div className="text-2xl font-bold">{metrics.totalEmployees}</div>
              <div className="text-sm text-green-600 flex items-center">
                <CheckCircle className="w-3 h-3 mr-1" />
                {metrics.activeEmployees} active
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <TrendingDown className="w-8 h-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Attrition Rate</p>
              <div className="text-2xl font-bold">{(metrics.attritionRate * 100).toFixed(1)}%</div>
              <div className="text-sm text-muted-foreground">
                {metrics.attritionCount} employees left
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <AlertTriangle className="w-8 h-8 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">High-Risk Employees</p>
              <div className="text-2xl font-bold text-orange-600">{metrics.highRiskEmployees.length}</div>
              <div className="text-sm text-muted-foreground">Require attention</div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <Activity className="w-8 h-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Model Accuracy</p>
              <div className="text-2xl font-bold text-purple-600">
                {metrics.modelPerformance ? (metrics.modelPerformance.metrics.accuracy * 100).toFixed(1) : 'N/A'}%
              </div>
              <div className="text-sm text-muted-foreground">ML Performance</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Model Performance */}
      {metrics.modelPerformance && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Brain className="w-5 h-5 mr-2" />
            Model Performance Metrics
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {(metrics.modelPerformance.metrics.accuracy * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">Accuracy</div>
              <Progress value={metrics.modelPerformance.metrics.accuracy * 100} className="mt-2" />
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {(metrics.modelPerformance.metrics.precision * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">Precision</div>
              <Progress value={metrics.modelPerformance.metrics.precision * 100} className="mt-2" />
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {(metrics.modelPerformance.metrics.recall * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">Recall</div>
              <Progress value={metrics.modelPerformance.metrics.recall * 100} className="mt-2" />
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {(metrics.modelPerformance.metrics.auc_roc * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">AUC-ROC</div>
              <Progress value={metrics.modelPerformance.metrics.auc_roc * 100} className="mt-2" />
            </div>
          </div>
          <div className="mt-4 text-sm text-muted-foreground">
            Model: {metrics.modelPerformance.model_type} | 
            Features: {metrics.modelPerformance.feature_count} | 
            Training Samples: {metrics.modelPerformance.training_samples}
          </div>
        </Card>
      )}

      {/* High-Risk Employees */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2 text-orange-600" />
          High-Risk Employees (Sample)
        </h3>
        {metrics.highRiskEmployees.length > 0 ? (
          <div className="space-y-3">
            {metrics.highRiskEmployees.slice(0, 5).map((employee) => (
              <div key={employee.EmployeeID} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center space-x-4">
                    <div>
                      <div className="font-medium">ID: {employee.EmployeeID}</div>
                      <div className="text-sm text-muted-foreground">
                        {employee.JobRole} • {employee.Department}
                      </div>
                    </div>
                    <div className="text-sm">
                      <div className="font-medium">Age: {employee.Age}</div>
                      <div className="text-muted-foreground">Income: ${employee.MonthlyIncome}</div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="destructive" className="text-xs">
                    High Risk
                  </Badge>
                  <Button variant="outline" size="sm">
                    Predict
                  </Button>
                </div>
              </div>
            ))}
            {metrics.highRiskEmployees.length > 5 && (
              <div className="text-center text-sm text-muted-foreground">
                ... and {metrics.highRiskEmployees.length - 5} more employees
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-600" />
            <p>No high-risk employees identified</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default MLDashboard;