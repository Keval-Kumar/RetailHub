
package com.retailhub.service;

import com.retailhub.entity.User;
import com.retailhub.enums.Role;
import com.retailhub.repository.UserRepository;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Customer registration
    @Transactional
    public User register(
            String fullName,
            String email,
            String rawPassword,
            String phone) {

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists."
            );
        }

        String hashedPassword = passwordEncoder.encode(rawPassword);

        User user = new User(
                fullName.trim(),
                normalizedEmail,
                hashedPassword,
                phone,
                Role.CUSTOMER
        );

        return userRepository.save(user);
    }

    // Customer login
    @Transactional(readOnly = true)
    public User login(String email, String rawPassword) {

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() ->
                        new BadCredentialsException("Invalid email or password.")
                );

        if (!user.isActive()) {
            throw new DisabledException("This account is disabled.");
        }

        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        return user;
    }
}
