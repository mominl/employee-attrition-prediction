package com.attrition.api.repository;

import com.attrition.api.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    
    // Find employee by original employee ID from CSV
    Employee findByEmployeeId(Long employeeId);
    
    // Find employees by department
    List<Employee> findByDepartment(String department);
    
    // Find employees by job role
    List<Employee> findByJobRole(String jobRole);
    
    // Find employees with high risk (for simulation)
    @Query("SELECT e FROM Employee e WHERE e.jobSatisfaction <= 2 OR e.workLifeBalance <= 2 OR e.overTime = 'Yes'")
    List<Employee> findHighRiskEmployees();
    
    // Count by attrition status
    @Query("SELECT COUNT(e) FROM Employee e WHERE e.attrition = ?1")
    long countByAttrition(Integer attrition);
    
    // Find employees by age range
    @Query("SELECT e FROM Employee e WHERE e.age BETWEEN ?1 AND ?2")
    List<Employee> findByAgeRange(Integer minAge, Integer maxAge);
    
    // Find employees by years at company
    @Query("SELECT e FROM Employee e WHERE e.yearsAtCompany >= ?1")
    List<Employee> findByYearsAtCompanyGreaterThanEqual(Integer years);
    
    // Get attrition statistics
    @Query("SELECT e.department, COUNT(e), AVG(CAST(e.attrition as double)) FROM Employee e GROUP BY e.department")
    List<Object[]> getAttritionStatsByDepartment();
}