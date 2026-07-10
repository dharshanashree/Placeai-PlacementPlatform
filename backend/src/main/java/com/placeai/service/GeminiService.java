package com.placeai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

/**
 * GeminiService: Thin wrapper around Google's Gemini API.
 *
 * IMPORTANT DESIGN DECISION:
 * This service is used ONLY to generate natural-language explanations,
 * feedback, and suggestions (e.g. "why this match %", mock interview
 * feedback, skill-gap explanations). It NEVER computes the actual
 * numeric scores (readiness %, match %, ATS score) — those come from
 * deterministic Java/SQL logic in ScoringService, so results stay
 * consistent and explainable.
 */
@Service
public class GeminiService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    public GeminiService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    /**
     * Sends a prompt to Gemini and returns the plain text response.
     * Falls back to a safe default message if the API call fails
     * (e.g. no API key configured yet) so the app never crashes because of it.
     */
    public String generateText(String prompt) {
        try {
            Map<String, Object> requestBody = Map.of(
                "contents", new Object[] {
                    Map.of("parts", new Object[] { Map.of("text", prompt) })
                }
            );

            String response = webClient.post()
                    .uri(apiUrl + "?key=" + apiKey)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode root = objectMapper.readTree(response);
            return root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();

        } catch (Exception e) {
            return "AI insight unavailable right now. (Check your Gemini API key in application.properties)";
        }
    }

    /** Generates a short explanation of why a student matched a job at a given %. */
    public String explainMatch(String studentSkills, String jobRequirements, int matchPercent) {
        String prompt = String.format(
            "You are a career placement assistant. A student with these skills: [%s] " +
            "matched a job requiring: [%s] at a computed match score of %d%%. " +
            "In 2-3 short sentences, explain the key reasons for this match, and one gap to close. " +
            "Be encouraging and specific.",
            studentSkills, jobRequirements, matchPercent
        );
        return generateText(prompt);
    }

    /** Generates skill-gap coaching advice. */
    public String explainSkillGap(String skillName, int currentProgress) {
        String prompt = String.format(
            "A student is at %d%% proficiency in '%s' for placement readiness. " +
            "Give one short, specific, motivating tip (max 2 sentences) on how to close this gap fastest.",
            currentProgress, skillName
        );
        return generateText(prompt);
    }

    /** Acts as a mock interview question generator/evaluator. */
    public String mockInterviewFeedback(String role, String candidateAnswer) {
        String prompt = String.format(
            "You are a strict but fair technical interviewer for a '%s' role. " +
            "The candidate answered: \"%s\". " +
            "Give constructive feedback in 3 sentences: what was good, what was missing, and a follow-up question.",
            role, candidateAnswer
        );
        return generateText(prompt);
    }

    /** Extracts a short structured resume summary/skill list from raw resume text. */
    public String analyzeResume(String resumeText) {
        String prompt = "Extract the top 8 technical/soft skills and the years of experience from this resume text. " +
                "Return as a short comma-separated list only, no extra commentary:\n\n" + resumeText;
        return generateText(prompt);
    }
}
