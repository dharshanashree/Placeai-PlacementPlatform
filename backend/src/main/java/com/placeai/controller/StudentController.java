package com.placeai.controller;

import com.placeai.model.User;
import com.placeai.repository.DriveRepository;
import com.placeai.repository.UserRepository;
import com.placeai.service.GeminiService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@CrossOrigin
public class StudentController {

    private final UserRepository userRepository;
    private final GeminiService geminiService;
    private final DriveRepository driveRepository;

    public StudentController(UserRepository userRepository, GeminiService geminiService, DriveRepository driveRepository) {
        this.userRepository = userRepository;
        this.geminiService = geminiService;
        this.driveRepository = driveRepository;
    }

    @GetMapping("/me")
    public Object getProfile(Authentication auth) {
        Long userId = (Long) auth.getCredentials();
        return userRepository.findById(userId).orElse(null);
    }

    /** All drives available to browse & apply to. */
    @GetMapping("/drives")
    public List<?> drives() {
        return driveRepository.findAll();
    }

    /** Upcoming drives only (drive_date >= today), for the dashboard "Upcoming Drives" widget. */
    @GetMapping("/drives/upcoming")
    public List<?> upcomingDrives(@RequestParam(defaultValue = "5") int limit) {
        return driveRepository.findUpcoming(limit);
    }

    /** Top real drive matches, ranked by deterministic win-probability score. Replaces the old hardcoded dashboard data. */
    @GetMapping("/matches")
    public List<?> matches(@RequestParam(defaultValue = "3") int limit) {
        return driveRepository.findTopMatches(limit);
    }

    /** Uses Gemini purely to explain WHY a match % was computed - not to generate the % itself. */
    @PostMapping("/match-insight")
    public Map<String, String> matchInsight(@RequestBody Map<String, Object> body) {
        String studentSkills = (String) body.get("studentSkills");
        String jobRequirements = (String) body.get("jobRequirements");
        int matchPercent = (int) body.get("matchPercent");
        String insight = geminiService.explainMatch(studentSkills, jobRequirements, matchPercent);
        return Map.of("insight", insight);
    }

    /** AI coaching tip for a specific skill gap. */
    @PostMapping("/skill-gap-tip")
    public Map<String, String> skillGapTip(@RequestBody Map<String, Object> body) {
        String skillName = (String) body.get("skillName");
        int progress = (int) body.get("progress");
        return Map.of("tip", geminiService.explainSkillGap(skillName, progress));
    }

    /** Mock interview feedback endpoint. */
    @PostMapping("/mock-interview-feedback")
    public Map<String, String> mockInterview(@RequestBody Map<String, String> body) {
        String feedback = geminiService.mockInterviewFeedback(body.get("role"), body.get("answer"));
        return Map.of("feedback", feedback);
    }

    @PostMapping("/analyze-resume")
    public Map<String, String> analyzeResume(@RequestBody Map<String, String> body) {
        String result = geminiService.analyzeResume(body.get("resumeText"));
        return Map.of("summary", result);
    }

    @PostMapping("/career-chat")
    public Map<String, String> careerChat(@RequestBody Map<String, String> body) {
        String question = body.get("message");
        String prompt = "You are PlaceAI's Career Agent, an AI placement counselor for a Tamil Nadu engineering college student preparing for campus placements (companies like Zoho, Freshworks, TCS, Cognizant, Infosys, Ashok Leyland, TVS Motor commonly recruit here). Answer the student's question below helpfully, practically, and encouragingly in under 120 words. Question: \"" + question + "\"";
        String response = geminiService.generateText(prompt);
        return Map.of("reply", response);
    }
}
