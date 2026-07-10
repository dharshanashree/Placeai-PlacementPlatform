package com.placeai.service;

import org.springframework.stereotype.Service;

import java.util.Set;

/**
 * All numeric scoring (readiness %, match %) is computed here using
 * deterministic rule-based logic — NOT by an LLM — so results are
 * consistent, explainable, and reproducible.
 */
@Service
public class ScoringService {

    /** Simple weighted overlap score between student skills and job requirements. */
    public int computeMatchPercent(Set<String> studentSkills, Set<String> jobRequiredSkills) {
        if (jobRequiredSkills.isEmpty()) return 0;
        long matched = jobRequiredSkills.stream()
                .filter(studentSkills::contains)
                .count();
        return (int) Math.round((matched * 100.0) / jobRequiredSkills.size());
    }

    /** Overall placement readiness: weighted average of aptitude, coding, and ATS scores. */
    public int computeReadinessScore(int aptitude, int coding, int ats) {
        double weighted = (aptitude * 0.3) + (coding * 0.45) + (ats * 0.25);
        return (int) Math.round(weighted);
    }

    /** AI Yield / offer acceptance probability proxy based on package competitiveness + past acceptance. */
    public int computeYieldScore(double offeredPackage, double marketAvgPackage, double historicalAcceptRate) {
        double packageFactor = Math.min(1.5, offeredPackage / Math.max(marketAvgPackage, 1));
        double score = (packageFactor * 60) + (historicalAcceptRate * 0.4);
        return (int) Math.max(0, Math.min(100, Math.round(score)));
    }
}
