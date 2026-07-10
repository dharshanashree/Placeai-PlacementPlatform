package com.placeai.controller;

import com.placeai.model.Drive;
import com.placeai.repository.ApplicationRepository;
import com.placeai.repository.DriveRepository;
import com.placeai.repository.UserRepository;
import com.placeai.service.EmailService;
import com.placeai.service.ScoringService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin
public class ApplicationController {

    private final ApplicationRepository applicationRepository;
    private final DriveRepository driveRepository;
    private final UserRepository userRepository;
    private final ScoringService scoringService;
    private final EmailService emailService;

    public ApplicationController(ApplicationRepository applicationRepository, DriveRepository driveRepository,
                                  UserRepository userRepository, ScoringService scoringService,
                                  EmailService emailService) {
        this.applicationRepository = applicationRepository;
        this.driveRepository = driveRepository;
        this.userRepository = userRepository;
        this.scoringService = scoringService;
        this.emailService = emailService;
    }

    /** Student applies to a drive. Match % computed deterministically from readiness score as a proxy. */
    @PostMapping("/apply/{driveId}")
    public Object apply(@PathVariable Long driveId, Authentication auth) {
        Long studentId = (Long) auth.getCredentials();

        Optional<Drive> driveOpt = driveRepository.findById(driveId);
        if (driveOpt.isEmpty()) {
            return Map.of("error", "Drive not found");
        }

        if (applicationRepository.existsForStudentAndDrive(studentId, driveId)) {
            return Map.of("error", "You have already applied to this drive");
        }

        var user = userRepository.findById(studentId).orElse(null);
        int readiness = user != null ? user.getReadinessScore() : 60;
        // Deterministic match % proxy: readiness score adjusted slightly by drive's win probability baseline
        int matchPercent = Math.min(100, Math.max(0, readiness));

        Long applicationId = applicationRepository.apply(studentId, driveId, matchPercent);
        return Map.of("applicationId", applicationId, "status", "APPLIED", "matchPercent", matchPercent);
    }

    /** Student's own application history. */
    @GetMapping("/mine")
    public List<?> myApplications(Authentication auth) {
        Long studentId = (Long) auth.getCredentials();
        return applicationRepository.findByStudent(studentId);
    }

    /** Officer: view all recent applications across drives. */
    @GetMapping("/officer/all")
    public List<?> allForOfficer() {
        return applicationRepository.findAllForOfficer();
    }

    /** Officer: view applications for one specific drive, sorted by match %. */
    @GetMapping("/officer/drive/{driveId}")
    public List<?> byDrive(@PathVariable Long driveId) {
        return applicationRepository.findByDrive(driveId);
    }

    /** Officer: approve (move to SELECTED) or reject (NOT_SELECTED) an application. */
    @PostMapping("/officer/{applicationId}/decision")
    public Object decide(@PathVariable Long applicationId, @RequestBody Map<String, String> body) {
        String decision = body.get("decision"); // "SELECTED" or "NOT_SELECTED" or "INTERVIEW_SCHEDULED"
        String feedback = body.getOrDefault("feedback", null);
        applicationRepository.updateStatus(applicationId, decision, feedback);

        String[] contact = applicationRepository.getStudentContactByApplicationId(applicationId);
        if (contact != null) {
            emailService.sendApplicationDecision(contact[0], contact[1], contact[2], decision);
        }

        return Map.of("applicationId", applicationId, "status", decision);
    }

    /** Recruiter: applications that are SELECTED and awaiting an offer. */
    @GetMapping("/recruiter/pending-offer")
    public List<?> pendingOffer() {
        return applicationRepository.findSelectedWithoutOffer();
    }
}
