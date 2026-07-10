package com.placeai.service;

import com.placeai.dto.AuthDtos.*;
import com.placeai.model.User;
import com.placeai.repository.UserRepository;
import com.placeai.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse signup(SignupRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered");
        }
        String role = request.getRole().toUpperCase();
        if (!role.equals("STUDENT") && !role.equals("OFFICER") && !role.equals("RECRUITER")) {
            throw new IllegalArgumentException("Role must be STUDENT, OFFICER, or RECRUITER");
        }

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setReadinessScore(0);
        user.setAptitudeScore(0);
        user.setCodingScore(0);
        user.setAtsScore(0);

        Long id = userRepository.save(user);
        String token = jwtUtil.generateToken(user.getEmail(), role, id);
        return new AuthResponse(token, user.getFullName(), user.getEmail(), role);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole(), user.getId());
        return new AuthResponse(token, user.getFullName(), user.getEmail(), user.getRole());
    }
}
