package com.attrition.api.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ModelPerformanceResponse {
    
    @JsonProperty("model_type")
    private String modelType;
    
    private ModelMetrics metrics;
    
    @JsonProperty("feature_count")
    private int featureCount;
    
    @JsonProperty("training_samples")
    private int trainingSamples;
    
    @JsonProperty("model_status")
    private String modelStatus;
    
    @JsonProperty("last_trained")
    private String lastTrained;
    
    // Constructors
    public ModelPerformanceResponse() {}
    
    // Getters and Setters
    public String getModelType() { return modelType; }
    public void setModelType(String modelType) { this.modelType = modelType; }
    
    public ModelMetrics getMetrics() { return metrics; }
    public void setMetrics(ModelMetrics metrics) { this.metrics = metrics; }
    
    public int getFeatureCount() { return featureCount; }
    public void setFeatureCount(int featureCount) { this.featureCount = featureCount; }
    
    public int getTrainingSamples() { return trainingSamples; }
    public void setTrainingSamples(int trainingSamples) { this.trainingSamples = trainingSamples; }
    
    public String getModelStatus() { return modelStatus; }
    public void setModelStatus(String modelStatus) { this.modelStatus = modelStatus; }
    
    public String getLastTrained() { return lastTrained; }
    public void setLastTrained(String lastTrained) { this.lastTrained = lastTrained; }
    
    // Inner class for model metrics
    public static class ModelMetrics {
        private double accuracy;
        private double precision;
        private double recall;
        
        @JsonProperty("f1_score")
        private double f1Score;
        
        @JsonProperty("auc_roc")
        private double aucRoc;
        
        public ModelMetrics() {}
        
        public ModelMetrics(double accuracy, double precision, double recall, double f1Score, double aucRoc) {
            this.accuracy = accuracy;
            this.precision = precision;
            this.recall = recall;
            this.f1Score = f1Score;
            this.aucRoc = aucRoc;
        }
        
        // Getters and Setters
        public double getAccuracy() { return accuracy; }
        public void setAccuracy(double accuracy) { this.accuracy = accuracy; }
        
        public double getPrecision() { return precision; }
        public void setPrecision(double precision) { this.precision = precision; }
        
        public double getRecall() { return recall; }
        public void setRecall(double recall) { this.recall = recall; }
        
        public double getF1Score() { return f1Score; }
        public void setF1Score(double f1Score) { this.f1Score = f1Score; }
        
        public double getAucRoc() { return aucRoc; }
        public void setAucRoc(double aucRoc) { this.aucRoc = aucRoc; }
    }
}