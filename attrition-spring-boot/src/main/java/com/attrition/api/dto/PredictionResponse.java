package com.attrition.api.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class PredictionResponse {
    
    @JsonProperty("employee_id")
    private Long employeeId;
    
    private double probability;
    
    private int prediction;
    
    private String status;
    
    private String confidence;
    
    private double threshold;
    
    @JsonProperty("top_factors")
    private List<FactorImpact> topFactors;
    
    @JsonProperty("risk_level")
    private String riskLevel;
    
    // Constructors
    public PredictionResponse() {}
    
    public PredictionResponse(Long employeeId, double probability, int prediction, 
                            String status, String confidence, double threshold, 
                            List<FactorImpact> topFactors, String riskLevel) {
        this.employeeId = employeeId;
        this.probability = probability;
        this.prediction = prediction;
        this.status = status;
        this.confidence = confidence;
        this.threshold = threshold;
        this.topFactors = topFactors;
        this.riskLevel = riskLevel;
    }
    
    // Getters and Setters
    public Long getEmployeeId() { return employeeId; }
    public void setEmployeeId(Long employeeId) { this.employeeId = employeeId; }
    
    public double getProbability() { return probability; }
    public void setProbability(double probability) { this.probability = probability; }
    
    public int getPrediction() { return prediction; }
    public void setPrediction(int prediction) { this.prediction = prediction; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public String getConfidence() { return confidence; }
    public void setConfidence(String confidence) { this.confidence = confidence; }
    
    public double getThreshold() { return threshold; }
    public void setThreshold(double threshold) { this.threshold = threshold; }
    
    public List<FactorImpact> getTopFactors() { return topFactors; }
    public void setTopFactors(List<FactorImpact> topFactors) { this.topFactors = topFactors; }
    
    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
    
    // Inner class for factor impact
    public static class FactorImpact {
        private String feature;
        
        @JsonProperty("impact_score")
        private double impactScore;
        
        @JsonProperty("feature_value")
        private Object featureValue;
        
        private String description;
        
        public FactorImpact() {}
        
        public FactorImpact(String feature, double impactScore, Object featureValue, String description) {
            this.feature = feature;
            this.impactScore = impactScore;
            this.featureValue = featureValue;
            this.description = description;
        }
        
        // Getters and Setters
        public String getFeature() { return feature; }
        public void setFeature(String feature) { this.feature = feature; }
        
        public double getImpactScore() { return impactScore; }
        public void setImpactScore(double impactScore) { this.impactScore = impactScore; }
        
        public Object getFeatureValue() { return featureValue; }
        public void setFeatureValue(Object featureValue) { this.featureValue = featureValue; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }
}