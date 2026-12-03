package com.smartenergy.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Stateless HTTP Basic + BCrypt Security Configuration (ADR-0006, SECURITY_STANDARDS.md).
 */
@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health", "/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/sites/**", "/api/v1/equipment/**", "/api/v1/meters/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/v1/sites/**", "/api/v1/equipment/**", "/api/v1/meters/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/sites/**", "/api/v1/equipment/**", "/api/v1/meters/**").hasRole("ADMIN")
                        .requestMatchers("/api/v1/**").authenticated()
                        .anyRequest().authenticated()
                )
                .httpBasic(Customizer.withDefaults())
                .build();
    }

    /**
     * Seeds local demo users ONLY when explicitly enabled via env vars (zero hardcoded passwords in Git).
     */
    @Bean
    public CommandLineRunner demoUserSeeder(
            AppUserRepository userRepository,
            UserSiteAccessRepository siteAccessRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.demo-users:false}") boolean seedEnabled,
            @Value("${app.seed.admin-password:}") String adminPassword,
            @Value("${app.seed.site-user-password:}") String siteUserPassword
    ) {
        return args -> {
            if (!seedEnabled || adminPassword.isBlank() || siteUserPassword.isBlank()) {
                return;
            }
            if (userRepository.findByUsernameAndActiveTrue("admin").isEmpty()) {
                userRepository.save(new AppUser("admin", passwordEncoder.encode(adminPassword), "ADMIN"));
            }
            AppUser siteUser = userRepository.findByUsernameAndActiveTrue("cairo_operator")
                    .orElseGet(() -> userRepository.save(
                            new AppUser("cairo_operator", passwordEncoder.encode(siteUserPassword), "SITE_USER")));
            if (!siteAccessRepository.existsByUserIdAndSiteId(siteUser.getId(), 1L)) {
                siteAccessRepository.save(new UserSiteAccess(siteUser.getId(), 1L));
            }
        };
    }
}
