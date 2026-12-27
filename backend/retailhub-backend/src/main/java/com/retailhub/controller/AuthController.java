
package com.retailhub.controller;

import com.retailhub.dto.AuthResponse;
import com.retailhub.dto.LoginRequest;
import com.retailhub.dto.RegisterRequest;
import com.retailhub.entity.User;
import com.retailhub.service.AuthService;
import com.retailhub.service.JwtService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public AuthController(
            AuthService authService,
            JwtService jwtService) {

        this.authService = authService;
        this.jwtService = jwtService;
    }

    // Customer registration
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        try {
            User user = authService.register(
                    request.getFullName(),
                    request.getEmail(),
                    request.getPassword(),
                    request.getPhone()
            );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(createAuthResponse(user));

        } catch (IllegalArgumentException exception) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    exception.getMessage()
            );
        }
    }

    // Customer login
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        try {
            User user = authService.login(
                    request.getEmail(),
                    request.getPassword()
            );

            return ResponseEntity.ok(createAuthResponse(user));

        } catch (DisabledException exception) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This account is disabled."
            );

        } catch (BadCredentialsException exception) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password."
            );
        }
    }

    // Create a safe response containing the JWT and user details.
    private AuthResponse createAuthResponse(User user) {

        String token = jwtService.generateToken(user);

        return new AuthResponse(
                token,
                jwtService.getExpirationSeconds(),
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name()
        );
    }
}
