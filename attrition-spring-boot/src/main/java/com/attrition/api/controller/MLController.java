package com.attrition.api.controller;

import com.attrition.api.entity.Employee;
import com.attrition.api.dto.PredictionResponse;
import com.attrition.api.dto.ModelPerformanceResponse;
import com.attrition.api.service.MLModelService;
import com.attrition.api.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ml")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class MLController {
    
    private static final Logger logger = LoggerFactory.getLogger(MLController.class);
    
    @Autowired
    private MLModelService mlModelService;
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "healthy");
        response.put("model_loaded", mlModelService.isModelTrained());
        response.put("data_loaded", employeeRepository.count() > 0);
        response.put("timestamp", LocalDateTime.now().toString());
        response.put("service", "Spring Boot ML API");
        
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/predict/employee/{employeeId}")
    public ResponseEntity<?> predictEmployeeAttrition(
            @PathVariable Long employeeId,
            @RequestParam(defaultValue = "0.5") double  threshold) {
        
        try {
            logger.info("Predicting attrition for employee ID: {}", employeeId);
            
            Employee employee = employeeRepository.findByEmployeeId(employeeId);
            if (employee == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Employee ID " + employeeId + " not found");
                return ResponseEntity.notFound().build();
            }
            
            PredictionResponse prediction = mlModelService.predictAttrition(employee, threshold);
            
            return ResponseEntity.ok(prediction);
            
        } catch (Exception e) {
            logger.error("Error predicting attrition for employee {}: {}", employeeId, e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Prediction failed: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }
    
    @PostMapping("/predict/custom")
    public ResponseEntity<?> predictCustomEmployee(
            @Valid @RequestBody Employee employee,
            @RequestParam(defaultValue = "0.5") double threshold) {
        
        try {
            logger.info("Predicting attrition for custom employee data");
            
            PredictionResponse prediction = mlModelService.predictCustomEmployee(employee, threshold);
            
            return ResponseEntity.ok(prediction);
            
        } catch (Exception e) {
            logger.error("Error predicting custom employee attrition: {}", e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Custom prediction failed: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }
    
    @GetMapping("/employees")
    public ResponseEntity<?> getAllEmployees() {
        try {
            List<Employee> employees = employeeRepository.findAll();
            long totalCount = employees.size();
            long activeCount = employees.stream().mapToLong(e -> e.getAttrition() == 0 ? 1 : 0).sum();
            long attritionCount = totalCount - activeCount;
            double attritionRate = totalCount > 0 ? (double) attritionCount / totalCount : 0.0;
            
            Map<String, Object> response = new HashMap<>();
            response.put("employees", employees);
            response.put("total_count", totalCount);
            response.put("active_count", activeCount);
            response.put("attrition_count", attritionCount);
            response.put("attrition_rate", attritionRate);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error retrieving employees: {}", e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to retrieve employees: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }
    
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<?> getEmployeeById(@PathVariable Long employeeId) {
        try {
            logger.info("Retrieving employee with ID: {}", employeeId);
            
            Employee employee = employeeRepository.findByEmployeeId(employeeId);
            if (employee == null) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Employee ID " + employeeId + " not found");
                return ResponseEntity.notFound().build();
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("employee", employee);
            response.put("employeeId", employee.getEmployeeId());
            response.put("attrition_status", employee.getAttrition() == 1 ? "Left" : "Active");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error retrieving employee {}: {}", employeeId, e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to retrieve employee: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }
    
    @GetMapping("/employee-ids")
    public ResponseEntity<?> getAllEmployeeIds() {
        try {
            logger.info("Retrieving all available employee IDs");
            
            List<Long> employeeIds = employeeRepository.findAll().stream()
                .map(Employee::getEmployeeId)
                .sorted()
                .toList();
            
            Map<String, Object> response = new HashMap<>();
            response.put("employee_ids", employeeIds);
            response.put("total_employees", employeeIds.size());
            response.put("min_id", employeeIds.isEmpty() ? null : employeeIds.get(0));
            response.put("max_id", employeeIds.isEmpty() ? null : employeeIds.get(employeeIds.size() - 1));
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error retrieving employee IDs: {}", e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to retrieve employee IDs: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }
    
    @GetMapping("/performance")
    public ResponseEntity<ModelPerformanceResponse> getModelPerformance() {
        try {
            ModelPerformanceResponse performance = mlModelService.getModelPerformance();
            return ResponseEntity.ok(performance);
        } catch (Exception e) {
            logger.error("Error retrieving model performance: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }
    
    @PostMapping("/retrain")
    public ResponseEntity<?> retrainModel() {
        try {
            logger.info("Starting model retraining...");
            mlModelService.trainModel();
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Model retrained successfully");
            response.put("timestamp", LocalDateTime.now().toString());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error retraining model: {}", e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Model retraining failed: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }
    
    @GetMapping("/employees/search")
    public ResponseEntity<List<Employee>> searchEmployees(
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String jobRole,
            @RequestParam(required = false) Integer minAge,
            @RequestParam(required = false) Integer maxAge) {
        
        try {
            List<Employee> employees;
            
            if (department != null) {
                employees = employeeRepository.findByDepartment(department);
            } else if (jobRole != null) {
                employees = employeeRepository.findByJobRole(jobRole);
            } else if (minAge != null && maxAge != null) {
                employees = employeeRepository.findByAgeRange(minAge, maxAge);
            } else {
                employees = employeeRepository.findAll();
            }
            
            return ResponseEntity.ok(employees);
            
        } catch (Exception e) {
            logger.error("Error searching employees: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }
    
    @GetMapping("/employees/high-risk")
    public ResponseEntity<List<Employee>> getHighRiskEmployees() {
        try {
            List<Employee> highRiskEmployees = employeeRepository.findHighRiskEmployees();
            return ResponseEntity.ok(highRiskEmployees);
        } catch (Exception e) {
            logger.error("Error retrieving high-risk employees: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }
    
    @PostMapping("/import-csv")
    public ResponseEntity<?> importCSVData() {
        try {
            logger.info("Manual CSV import requested");
            
            // Clear existing data first
            long existingCount = employeeRepository.count();
            if (existingCount > 0) {
                employeeRepository.deleteAll();
                logger.info("Cleared {} existing employees from database", existingCount);
            }
            
            // Trigger model training which will import CSV data
            mlModelService.trainModel();
            
            long finalCount = employeeRepository.count();
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "CSV import completed successfully");
            response.put("total_employees_imported", finalCount);
            response.put("timestamp", LocalDateTime.now().toString());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error during CSV import: {}", e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "CSV import failed: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @GetMapping("/statistics")
    public ResponseEntity<?> getStatistics() {
        try {
            long totalEmployees = employeeRepository.count();
            long attritionCount = employeeRepository.countByAttrition(1);
            long activeCount = employeeRepository.countByAttrition(0);
            
            List<Object[]> deptStats = employeeRepository.getAttritionStatsByDepartment();
            
            Map<String, Object> stats = new HashMap<>();
            stats.put("total_employees", totalEmployees);
            stats.put("attrition_count", attritionCount);
            stats.put("active_count", activeCount);
            stats.put("overall_attrition_rate", totalEmployees > 0 ? (double) attritionCount / totalEmployees : 0.0);
            stats.put("department_statistics", deptStats);
            
            return ResponseEntity.ok(stats);
            
        } catch (Exception e) {
            logger.error("Error retrieving statistics: {}", e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to retrieve statistics: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }
}