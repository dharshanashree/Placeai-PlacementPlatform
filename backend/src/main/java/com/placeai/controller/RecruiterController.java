package com.placeai.controller;

import com.placeai.repository.ApplicationRepository;
import com.placeai.repository.OfferRepository;
import com.placeai.service.EmailService;
import com.placeai.service.PdfService;
import com.placeai.service.ScoringService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recruiter")
@CrossOrigin
public class RecruiterController {

    private final OfferRepository offerRepository;
    private final ApplicationRepository applicationRepository;
    private final ScoringService scoringService;
    private final EmailService emailService;
    private final PdfService pdfService;

    public RecruiterController(OfferRepository offerRepository, ApplicationRepository applicationRepository,
                                ScoringService scoringService, EmailService emailService, PdfService pdfService) {
        this.offerRepository = offerRepository;
        this.applicationRepository = applicationRepository;
        this.scoringService = scoringService;
        this.emailService = emailService;
        this.pdfService = pdfService;
    }

    @GetMapping("/offers")
    public Object getOffers(@RequestParam(defaultValue = "10") int limit,
                             @RequestParam(defaultValue = "0") int offset) {
        return Map.of(
            "total", offerRepository.countAll(),
            "acceptanceRate", offerRepository.acceptanceRate(),
            "offers", offerRepository.findAll(limit, offset)
        );
    }

    @GetMapping("/offers/summary")
    public Map<String, Object> summary() {
        return Map.of(
            "total", offerRepository.countAll(),
            "acceptanceRate", offerRepository.acceptanceRate(),
            "accepted", offerRepository.countByStatus("ACCEPTED"),
            "pending", offerRepository.countByStatus("PENDING"),
            "declined", offerRepository.countByStatus("DECLINED"),
            "rescinded", offerRepository.countByStatus("RESCINDED")
        );
    }

    /** Candidates who've been marked SELECTED by an officer but don't have an offer yet. */
    @GetMapping("/candidates/pending-offer")
    public List<?> pendingOfferCandidates() {
        return applicationRepository.findSelectedWithoutOffer();
    }

    /** Issue a real offer for a selected application. */
    @PostMapping("/offers/issue")
    public Object issueOffer(@RequestBody Map<String, Object> body) {
        Long applicationId = Long.valueOf(body.get("applicationId").toString());
        BigDecimal packageAmount = new BigDecimal(body.get("packageAmount").toString());
        String department = (String) body.get("department");

        // Deterministic AI yield score proxy based on package vs a flat market avg baseline
        int yieldScore = scoringService.computeYieldScore(packageAmount.doubleValue(), 800000.0, 70.0);

        Long offerId = offerRepository.issueOffer(applicationId, packageAmount, department, yieldScore);

        String[] contact = applicationRepository.getStudentContactByApplicationId(applicationId);
        if (contact != null) {
            emailService.sendOfferIssued(contact[0], contact[1], contact[2], "₹" + packageAmount);
        }

        return Map.of("offerId", offerId, "aiYieldScore", yieldScore, "status", "PENDING");
    }

    /** Download the offer letter as a PDF. */
    @GetMapping("/offers/{offerId}/pdf")
    public ResponseEntity<byte[]> offerLetterPdf(@PathVariable Long offerId,
                                                  @RequestParam Long applicationId,
                                                  @RequestParam String packageAmount,
                                                  @RequestParam String department) {
        String[] contact = applicationRepository.getStudentContactByApplicationId(applicationId);
        String studentName = contact != null ? contact[1] : "Candidate";
        String companyName = contact != null ? contact[2] : "PlaceAI Partner Company";

        byte[] pdfBytes = pdfService.generateOfferLetter(studentName, companyName, department, packageAmount);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "offer-letter-" + offerId + ".pdf");
        return ResponseEntity.ok().headers(headers).body(pdfBytes);
    }

    /** Student or recruiter updates an offer's response status. */
    @PostMapping("/offers/{offerId}/respond")
    public Object respond(@PathVariable Long offerId, @RequestBody Map<String, String> body) {
        offerRepository.respondToOffer(offerId, body.get("status"));
        return Map.of("offerId", offerId, "status", body.get("status"));
    }
}
