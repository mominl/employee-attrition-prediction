package com.attrition.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = "com.attrition.api")
public class AttritionApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(AttritionApiApplication.class, args);
    }

}
