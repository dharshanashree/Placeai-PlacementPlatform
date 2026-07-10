package com.placeai.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Application {
    private Long id;
    private Long studentId;
    private String studentName;   // joined
    private Long driveId;
    private String roleTitle;     // joined
    private String companyName;   // joined
    private Integer matchPercent;
    private String status; // APPLIED, INTERVIEW_SCHEDULED, ASSESSMENT_PENDING, NOT_SELECTED, SELECTED
    private String aiFeedback;
    private LocalDateTime appliedAt;
}
