package com.bits.fsad.purchase_request_system.service;

import com.bits.fsad.purchase_request_system.dto.*;
import com.bits.fsad.purchase_request_system.entity.User;
import com.bits.fsad.purchase_request_system.repository.UserRepository;
import com.bits.fsad.purchase_request_system.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    public String register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email already registered");
        }
        User user = new User();
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setFullName(req.getFullName());
        user.setDepartment(req.getDepartment());
        userRepository.save(user);
        return "User registered successfully";
    }

    public AuthResponse login(LoginRequest req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));
        String token = jwtUtils.generateToken(req.getEmail());
        return new AuthResponse(token, user.getEmail(), user.getFullName(), user.getDepartment());
    }
}
