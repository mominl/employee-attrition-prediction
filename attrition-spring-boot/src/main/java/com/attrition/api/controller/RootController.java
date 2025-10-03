package com.attrition.api.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.attrition.api.repository.EmployeeRepository;
import com.attrition.api.service.MLModelService;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class RootController {
    
    @Autowired
    private MLModelService mlModelService;
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @GetMapping("/")
    public ResponseEntity<Map<String, Object>> welcome() {
        Map<String, Object> response = new HashMap<>();
        response.put("application", "Employee Attrition Prediction API");
        response.put("version", "1.0.0");
        response.put("status", "running");
        response.put("timestamp", LocalDateTime.now().toString());
        response.put("employees_loaded", employeeRepository.count());
        response.put("model_trained", mlModelService.isModelTrained());
        
        Map<String, String> endpoints = new HashMap<>();
        endpoints.put("Health Check", "/ml/health");
        endpoints.put("All Employees", "/ml/employees");
        endpoints.put("Employee Count", "/ml/employees/count");
        endpoints.put("Predict (POST)", "/ml/predict");
        endpoints.put("Model Performance", "/ml/performance");
        endpoints.put("H2 Console", "/h2-console");
        
        response.put("available_endpoints", endpoints);
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/status")
    public ResponseEntity<Map<String, String>> status() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "healthy");
        response.put("service", "Employee Attrition API");
        response.put("timestamp", LocalDateTime.now().toString());
        return ResponseEntity.ok(response);
    }
}