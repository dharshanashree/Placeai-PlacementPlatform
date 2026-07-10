package com.placeai.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

public class AuthDtos {

    @Data
    public static class SignupRequest {
        @NotBlank(message = "Full name is required")
        private String fullName;

        @NotBlank @Email(message = "Valid email is required")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;

        @NotBlank(message = "Role is required")
        private String role; // STUDENT, OFFICER, RECRUITER
    }

    @Data
    public static class LoginRequest {
        @NotBlank @Email
        private String email;

        @NotBlank
        private String password;
    }

    @Data
    public static class AuthResponse {
        private String token;
        private String fullName;
        private String email;
        private String role;

        public AuthResponse(String token, String fullName, String email, String role) {
            this.token = token;
            this.fullName = fullName;
            this.email = email;
            this.role = role;
        }
    }
}
