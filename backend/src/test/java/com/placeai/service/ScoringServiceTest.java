package com.placeai.service;

import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ScoringServiceTest {

    private final ScoringService scoringService = new ScoringService();

    @Test
    void computeMatchPercent_fullOverlap_returns100() {
        Set<String> studentSkills = Set.of("Java", "React", "SQL");
        Set<String> jobRequirements = Set.of("Java", "SQL");
        assertEquals(100, scoringService.computeMatchPercent(studentSkills, jobRequirements));
    }

    @Test
    void computeMatchPercent_noOverlap_returns0() {
        Set<String> studentSkills = Set.of("Python");
        Set<String> jobRequirements = Set.of("Java", "SQL");
        assertEquals(0, scoringService.computeMatchPercent(studentSkills, jobRequirements));
    }

    @Test
    void computeMatchPercent_partialOverlap_roundsCorrectly() {
        Set<String> studentSkills = Set.of("Java");
        Set<String> jobRequirements = Set.of("Java", "SQL", "React", "AWS");
        // 1 out of 4 = 25%
        assertEquals(25, scoringService.computeMatchPercent(studentSkills, jobRequirements));
    }

    @Test
    void computeReadinessScore_weightsCorrectly() {
        // aptitude=100*0.3 + coding=100*0.45 + ats=100*0.25 = 100
        assertEquals(100, scoringService.computeReadinessScore(100, 100, 100));
    }

    @Test
    void computeReadinessScore_zeroInputs_returnsZero() {
        assertEquals(0, scoringService.computeReadinessScore(0, 0, 0));
    }

    @Test
    void computeYieldScore_higherPackage_yieldsHigherScore() {
        int lowPackageScore = scoringService.computeYieldScore(500000, 800000, 70);
        int highPackageScore = scoringService.computeYieldScore(1200000, 800000, 70);
        assertEquals(true, highPackageScore >= lowPackageScore);
    }

    @Test
    void computeYieldScore_neverExceeds100() {
        int score = scoringService.computeYieldScore(5000000, 800000, 100);
        assertEquals(true, score <= 100);
    }
}
