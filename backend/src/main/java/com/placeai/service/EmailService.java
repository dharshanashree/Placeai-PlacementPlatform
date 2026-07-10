package com.placeai.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Sends transactional emails (offer issued, application status changed).
 * Controlled by app.mail.enabled - if false (default, since most students
 * won't have SMTP credentials set up), this silently no-ops instead of
 * crashing the request.
 */
@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void send(String to, String subject, String body) {
        if (!mailEnabled || to == null || to.isBlank()) {
            return; // no-op if mail isn't configured yet
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            // Never let a failed email break the actual business operation (offer issued, etc.)
            System.err.println("Email send failed (non-fatal): " + e.getMessage());
        }
    }

    public void sendOfferIssued(String studentEmail, String studentName, String companyName, String packageAmount) {
        String subject = "🎉 You've received an offer from " + companyName + " — PlaceAI";
        String body = "Hi " + studentName + ",\n\n" +
                "Congratulations! " + companyName + " has issued you an offer via PlaceAI.\n" +
                "Package: " + packageAmount + "\n\n" +
                "Please log in to your PlaceAI dashboard to accept or decline this offer.\n\n" +
                "All the best,\nPlaceAI Placement Cell";
        send(studentEmail, subject, body);
    }

    public void sendApplicationDecision(String studentEmail, String studentName, String companyName, String decision) {
        String subject = "Update on your application to " + companyName + " — PlaceAI";
        String niceDecision = switch (decision) {
            case "SELECTED" -> "You've been shortlisted for the next round!";
            case "INTERVIEW_SCHEDULED" -> "Your interview has been scheduled.";
            case "NOT_SELECTED" -> "Unfortunately, you were not selected this time. Keep going!";
            default -> "Your application status has been updated: " + decision;
        };
        String body = "Hi " + studentName + ",\n\n" + niceDecision + "\n\n" +
                "Check your PlaceAI dashboard for full details.\n\nBest,\nPlaceAI Placement Cell";
        send(studentEmail, subject, body);
    }
}
