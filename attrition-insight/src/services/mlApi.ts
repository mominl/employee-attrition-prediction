// ML API Service for Attrition Prediction (Spring Boot Backend)
// ====================================
const API_BASE_URL = 'http://localhost:8080/api/ml';

export interface Employee {
  EmployeeID: number;
  Age: number;
  Department: string;
  JobRole: string;
  MonthlyIncome: number;
  Attrition: number;
  Attrition_Status: string;
}

export interface PredictionResult {
  employee_id?: number;
  probability: number;
  prediction: number;
  status: string;
  confidence: string;
  threshold: number;
  top_factors: ShapFactor[];
  employee_data?: Record<string, unknown>;
}

export interface ShapFactor {
  feature: string;
  shap_value: number;
  feature_value: number;
}

export interface ModelPerformance {
  model_type: string;
  metrics: {
    accuracy: number;
    precision: number;
    recall: number;
    f1_score: number;
    auc_roc: number;
  };
  feature_count: number;
  training_samples: number;
}

export interface EmployeesResponse {
  employees: Employee[];
  total_count: number;
  active_count: number;
  attrition_count: number;
  attrition_rate: number;
}

class MLApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error occurred');
    }
  }

  // Health check
  async healthCheck(): Promise<{ status: string; model_loaded: boolean; data_loaded: boolean; timestamp: string }> {
    return this.request('/health');
  }

  // Predict attrition for specific employee ID
  async predictEmployee(employeeId: number, threshold: number = 0.5): Promise<PredictionResult> {
    return this.request(`/predict/employee/${employeeId}?threshold=${threshold}`, {
      method: 'POST',
    });
  }

  // Predict attrition for custom employee data
  async predictCustomEmployee(employeeData: Record<string, unknown>, threshold: number = 0.5): Promise<PredictionResult> {
    return this.request(`/predict/custom?threshold=${threshold}`, {
      method: 'POST',
      body: JSON.stringify(employeeData),
    });
  }

  // Get all employees
  async getEmployees(): Promise<EmployeesResponse> {
    return this.request('/employees');
  }

  // Get model performance metrics
  async getModelPerformance(): Promise<ModelPerformance> {
    return this.request('/performance');
  }

  // Retrain model
  async retrainModel(): Promise<{ message: string }> {
    return this.request('/retrain', {
      method: 'POST',
    });
  }

  // Helper method to check API connectivity
  async isApiConnected(): Promise<boolean> {
    try {
      await this.healthCheck();
      return true;
    } catch {
      return false;
    }
  }

  // Format confidence percentage
  formatConfidence(probability: number): string {
    return `${(probability * 100).toFixed(1)}%`;
  }

  // Get risk level based on probability
  getRiskLevel(probability: number): 'Low' | 'Medium' | 'High' | 'Very High' {
    if (probability < 0.3) return 'Low';
    if (probability < 0.6) return 'Medium';
    if (probability < 0.8) return 'High';
    return 'Very High';
  }

  // Get risk color for UI
  getRiskColor(probability: number): string {
    const riskLevel = this.getRiskLevel(probability);
    switch (riskLevel) {
      case 'Low': return 'text-green-600';
      case 'Medium': return 'text-yellow-600';
      case 'High': return 'text-orange-600';
      case 'Very High': return 'text-red-600';
      default: return 'text-gray-600';
    }
  }

  // Format SHAP values for display
  formatShapFactor(factor: ShapFactor): string {
    const impact = factor.shap_value > 0 ? 'increases' : 'decreases';
    const magnitude = Math.abs(factor.shap_value);
    return `${factor.feature}: ${impact} risk by ${magnitude.toFixed(3)}`;
  }

  // Get top positive and negative factors
  categorizeShapFactors(factors: ShapFactor[]): { positive: ShapFactor[]; negative: ShapFactor[] } {
    return {
      positive: factors.filter(f => f.shap_value > 0).sort((a, b) => b.shap_value - a.shap_value),
      negative: factors.filter(f => f.shap_value < 0).sort((a, b) => a.shap_value - b.shap_value),
    };
  }
}

// Export singleton instance
export const mlApiService = new MLApiService();

// Export individual methods for easier importing
export const {
  healthCheck,
  predictEmployee,
  predictCustomEmployee,
  getEmployees,
  getModelPerformance,
  retrainModel,
  isApiConnected,
  formatConfidence,
  getRiskLevel,
  getRiskColor,
  formatShapFactor,
  categorizeShapFactors,
} = mlApiService;