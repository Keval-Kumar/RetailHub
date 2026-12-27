
package com.retailhub.config;

import com.retailhub.entity.User;
import com.retailhub.enums.Role;
import com.retailhub.repository.UserRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Component
public class AdminBootstrap implements CommandLineRunner {

    private static final Logger logger =
            LoggerFactory.getLogger(AdminBootstrap.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private final String adminEmail;
    private final String adminPassword;

    public AdminBootstrap(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${APP_BOOTSTRAP_ADMIN_EMAIL:}") String adminEmail,
            @Value("${APP_BOOTSTRAP_ADMIN_PASSWORD:}") String adminPassword) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {

        // Do nothing when bootstrap credentials are not provided.
        if (adminEmail.isBlank() && adminPassword.isBlank()) {
            logger.info("Admin bootstrap skipped.");
            return;
        }

        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            throw new IllegalStateException(
                    "Both administrator email and password are required."
            );
        }

        String email = adminEmail.trim()
                .toLowerCase(Locale.ROOT);

        int passwordBytes =
                adminPassword.getBytes(StandardCharsets.UTF_8).length;

        if (passwordBytes < 12 || passwordBytes > 72) {
            throw new IllegalStateException(
                    "Administrator password must contain 12 to 72 UTF-8 bytes."
            );
        }

        var existingUser =
                userRepository.findByEmailIgnoreCase(email);

        if (existingUser.isPresent()) {

            if (existingUser.get().getRole() != Role.ADMIN) {
                throw new IllegalStateException(
                        "This email already belongs to a non-admin account. "
                        + "Use a separate administrator email."
                );
            }

            logger.info("Administrator account already exists.");
            return;
        }

        User admin = new User(
                "RetailHub Administrator",
                email,
                passwordEncoder.encode(adminPassword),
                null,
                Role.ADMIN
        );

        userRepository.save(admin);

        logger.info("Initial administrator account created successfully.");
    }
}
