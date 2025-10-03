package com.attrition.api.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "employees")
public class Employee {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;
    
    @Column(name = "employee_number")
    private Long employeeId; // Original employee number from CSV
    
    @NotNull
    @Min(18)
    @Max(70)
    private Integer age;
    
    @NotNull
    @Column(name = "business_travel")
    private String businessTravel;
    
    @NotNull
    @Column(name = "daily_rate")
    private Integer dailyRate;
    
    @NotNull
    private String department;
    
    @NotNull
    @Column(name = "distance_from_home")
    private Integer distanceFromHome;
    
    @NotNull
    @Min(1)
    @Max(5)
    private Integer education;
    
    @NotNull
    @Column(name = "environment_satisfaction")
    @Min(1)
    @Max(4)
    private Integer environmentSatisfaction;
    
    @NotNull
    private String gender;
    
    @NotNull
    @Column(name = "job_involvement")
    @Min(1)
    @Max(4)
    private Integer jobInvolvement;
    
    @NotNull
    @Column(name = "job_level")
    @Min(1)
    @Max(5)
    private Integer jobLevel;
    
    @NotNull
    @Column(name = "job_role")
    private String jobRole;
    
    @NotNull
    @Column(name = "job_satisfaction")
    @Min(1)
    @Max(4)
    private Integer jobSatisfaction;
    
    @NotNull
    @Column(name = "marital_status")
    private String maritalStatus;
    
    @NotNull
    @Column(name = "monthly_income")
    private Integer monthlyIncome;
    
    @NotNull
    @Column(name = "monthly_rate")
    private Integer monthlyRate;
    
    @NotNull
    @Column(name = "num_companies_worked")
    private Integer numCompaniesWorked;
    
    @NotNull
    @Column(name = "over_time")
    private String overTime;
    
    @NotNull
    @Column(name = "percent_salary_hike")
    private Integer percentSalaryHike;
    
    @NotNull
    @Column(name = "performance_rating")
    @Min(1)
    @Max(4)
    private Integer performanceRating;
    
    @NotNull
    @Column(name = "relationship_satisfaction")
    @Min(1)
    @Max(4)
    private Integer relationshipSatisfaction;
    
    @NotNull
    @Column(name = "stock_option_level")
    @Min(0)
    @Max(3)
    private Integer stockOptionLevel;
    
    @NotNull
    @Column(name = "total_working_years")
    private Integer totalWorkingYears;
    
    @NotNull
    @Column(name = "training_times_last_year")
    private Integer trainingTimesLastYear;
    
    @NotNull
    @Column(name = "work_life_balance")
    @Min(1)
    @Max(4)
    private Integer workLifeBalance;
    
    @NotNull
    @Column(name = "years_at_company")
    private Integer yearsAtCompany;
    
    @NotNull
    @Column(name = "years_in_current_role")
    private Integer yearsInCurrentRole;
    
    @NotNull
    @Column(name = "years_since_last_promotion")
    private Integer yearsSinceLastPromotion;
    
    @NotNull
    @Column(name = "years_with_curr_manager")
    private Integer yearsWithCurrManager;
    
    @Column(name = "attrition")
    private Integer attrition; // 0 = No, 1 = Yes
    
    // Constructors
    public Employee() {}
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Long getEmployeeId() { return employeeId; }
    public void setEmployeeId(Long employeeId) { this.employeeId = employeeId; }
    
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
    
    public String getBusinessTravel() { return businessTravel; }
    public void setBusinessTravel(String businessTravel) { this.businessTravel = businessTravel; }
    
    public Integer getDailyRate() { return dailyRate; }
    public void setDailyRate(Integer dailyRate) { this.dailyRate = dailyRate; }
    
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    
    public Integer getDistanceFromHome() { return distanceFromHome; }
    public void setDistanceFromHome(Integer distanceFromHome) { this.distanceFromHome = distanceFromHome; }
    
    public Integer getEducation() { return education; }
    public void setEducation(Integer education) { this.education = education; }
    
    public Integer getEnvironmentSatisfaction() { return environmentSatisfaction; }
    public void setEnvironmentSatisfaction(Integer environmentSatisfaction) { this.environmentSatisfaction = environmentSatisfaction; }
    
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    
    public Integer getJobInvolvement() { return jobInvolvement; }
    public void setJobInvolvement(Integer jobInvolvement) { this.jobInvolvement = jobInvolvement; }
    
    public Integer getJobLevel() { return jobLevel; }
    public void setJobLevel(Integer jobLevel) { this.jobLevel = jobLevel; }
    
    public String getJobRole() { return jobRole; }
    public void setJobRole(String jobRole) { this.jobRole = jobRole; }
    
    public Integer getJobSatisfaction() { return jobSatisfaction; }
    public void setJobSatisfaction(Integer jobSatisfaction) { this.jobSatisfaction = jobSatisfaction; }
    
    public String getMaritalStatus() { return maritalStatus; }
    public void setMaritalStatus(String maritalStatus) { this.maritalStatus = maritalStatus; }
    
    public Integer getMonthlyIncome() { return monthlyIncome; }
    public void setMonthlyIncome(Integer monthlyIncome) { this.monthlyIncome = monthlyIncome; }
    
    public Integer getMonthlyRate() { return monthlyRate; }
    public void setMonthlyRate(Integer monthlyRate) { this.monthlyRate = monthlyRate; }
    
    public Integer getNumCompaniesWorked() { return numCompaniesWorked; }
    public void setNumCompaniesWorked(Integer numCompaniesWorked) { this.numCompaniesWorked = numCompaniesWorked; }
    
    public String getOverTime() { return overTime; }
    public void setOverTime(String overTime) { this.overTime = overTime; }
    
    public Integer getPercentSalaryHike() { return percentSalaryHike; }
    public void setPercentSalaryHike(Integer percentSalaryHike) { this.percentSalaryHike = percentSalaryHike; }
    
    public Integer getPerformanceRating() { return performanceRating; }
    public void setPerformanceRating(Integer performanceRating) { this.performanceRating = performanceRating; }
    
    public Integer getRelationshipSatisfaction() { return relationshipSatisfaction; }
    public void setRelationshipSatisfaction(Integer relationshipSatisfaction) { this.relationshipSatisfaction = relationshipSatisfaction; }
    
    public Integer getStockOptionLevel() { return stockOptionLevel; }
    public void setStockOptionLevel(Integer stockOptionLevel) { this.stockOptionLevel = stockOptionLevel; }
    
    public Integer getTotalWorkingYears() { return totalWorkingYears; }
    public void setTotalWorkingYears(Integer totalWorkingYears) { this.totalWorkingYears = totalWorkingYears; }
    
    public Integer getTrainingTimesLastYear() { return trainingTimesLastYear; }
    public void setTrainingTimesLastYear(Integer trainingTimesLastYear) { this.trainingTimesLastYear = trainingTimesLastYear; }
    
    public Integer getWorkLifeBalance() { return workLifeBalance; }
    public void setWorkLifeBalance(Integer workLifeBalance) { this.workLifeBalance = workLifeBalance; }
    
    public Integer getYearsAtCompany() { return yearsAtCompany; }
    public void setYearsAtCompany(Integer yearsAtCompany) { this.yearsAtCompany = yearsAtCompany; }
    
    public Integer getYearsInCurrentRole() { return yearsInCurrentRole; }
    public void setYearsInCurrentRole(Integer yearsInCurrentRole) { this.yearsInCurrentRole = yearsInCurrentRole; }
    
    public Integer getYearsSinceLastPromotion() { return yearsSinceLastPromotion; }
    public void setYearsSinceLastPromotion(Integer yearsSinceLastPromotion) { this.yearsSinceLastPromotion = yearsSinceLastPromotion; }
    
    public Integer getYearsWithCurrManager() { return yearsWithCurrManager; }
    public void setYearsWithCurrManager(Integer yearsWithCurrManager) { this.yearsWithCurrManager = yearsWithCurrManager; }
    
    public Integer getAttrition() { return attrition; }
    public void setAttrition(Integer attrition) { this.attrition = attrition; }
}