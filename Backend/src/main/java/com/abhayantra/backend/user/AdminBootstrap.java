package com.abhayantra.backend.user;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrap implements CommandLineRunner {

  private final UserRepository userRepository;
  private final PasswordService passwordService;

  @Value("${app.admin.email:admin@abhayantra.local}")
  private String adminEmail;

  @Value("${app.admin.password:Admin@123}")
  private String adminPassword;

  @Value("${app.admin.name:Abhayantra Admin}")
  private String adminName;

  @Value("${app.admin.phone:+910000000000}")
  private String adminPhone;

  public AdminBootstrap(UserRepository userRepository, PasswordService passwordService) {
    this.userRepository = userRepository;
    this.passwordService = passwordService;
  }

  @Override
  public void run(String... args) {
    if (userRepository.existsByEmail(adminEmail)) {
      return;
    }

    User admin = new User();
    admin.setName(adminName);
    admin.setEmail(adminEmail.toLowerCase());
    admin.setPhone(adminPhone.replaceAll("[^+\\d]", ""));
    admin.setPasswordHash(passwordService.hash(adminPassword));
    admin.setRole(Role.ADMIN);
    admin.setEmailVerified(true);
    admin.setPhoneVerified(true);
    userRepository.save(admin);
  }
}

