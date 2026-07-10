package com.placeai.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Drive {
    private Long id;
    private Long companyId;
    private String companyName; // joined field
    private String roleTitle;
    private String employmentType;
    private String eligibilityState;
    private Integer totalApplications;
    private Integer eligiblePool;
    private LocalDate driveDate;
    private String mode;
    private Integer winProbability;
    private String status;
}
