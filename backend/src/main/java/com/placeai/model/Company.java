package com.placeai.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Company {
    private Long id;
    private String name;
    private String industry;
    private String tier; // STRATEGIC, GOLD, SILVER
    private Integer aiHealthScore;
    private String status;
    private BigDecimal avgPackageLpa;
    private String description;
}
