package com.placeai.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
    private Long id;
    private String fullName;
    private String email;
    private String passwordHash;
    private String role; // STUDENT, OFFICER, RECRUITER
    private Integer readinessScore;
    private Integer aptitudeScore;
    private Integer codingScore;
    private Integer atsScore;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
