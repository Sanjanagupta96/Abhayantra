package com.abhayantra.backend.user;

import com.abhayantra.backend.user.dto.LoginRequest;
import com.abhayantra.backend.user.dto.ResendVerificationRequest;
import com.abhayantra.backend.user.dto.RegisterRequest;
import com.abhayantra.backend.user.dto.UserResponse;
import com.abhayantra.backend.user.dto.VerifyContactRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class UserService {

  private final UserRepository userRepository;
  private final PasswordService passwordService;
  private final VerificationNotificationService verificationNotificationService;

  public UserService(
    UserRepository userRepository,
    PasswordService passwordService,
    VerificationNotificationService verificationNotificationService
  ) {
    this.userRepository = userRepository;
    this.passwordService = passwordService;
    this.verificationNotificationService = verificationNotificationService;
  }

  @Transactional
  public UserResponse register(RegisterRequest request) {
    String phone = normalizePhone(request.getPhone());
    String email = normalizeEmail(request.getEmail());

    if (userRepository.existsByPhone(phone)) {
      throw new IllegalArgumentException("Phone already registered");
    }
    if (email != null && !email.isEmpty() && userRepository.existsByEmail(email)) {
      throw new IllegalArgumentException("Email already registered");
    }

    User user = new User();
    user.setName(request.getName().trim());
    user.setPhone(phone);
    user.setEmail(email);
    user.setPasswordHash(passwordService.hash(request.getPassword()));
    user.setRole(Role.USER);
    Map<String, Boolean> requirements = verificationNotificationService.getVerificationRequirements();
    boolean emailRequired = requirements.getOrDefault("emailRequired", false);
    boolean phoneRequired = requirements.getOrDefault("phoneRequired", false);
    
    // Skip verification if both are disabled
    if (!emailRequired && !phoneRequired) {
      user.setEmailVerified(true);
      user.setPhoneVerified(true);
    } else {
      ensureAtLeastOneVerificationChannel(emailRequired, phoneRequired);
      applyFreshVerificationCodes(user, emailRequired, phoneRequired);
    }

    User saved = userRepository.save(user);
    if (emailRequired || phoneRequired) {
      verificationNotificationService.sendVerificationCodes(saved, emailRequired, phoneRequired);
    }
    return new UserResponse(
      saved.getId(),
      saved.getName(),
      saved.getPhone(),
      saved.getEmail(),
      saved.getRole().name()
    );
  }

  public UserResponse login(LoginRequest request) {
    User user = resolveUserByIdentifier(request.getIdentifier());

    if (!passwordService.matches(request.getPassword(), user.getPasswordHash())) {
      throw new IllegalArgumentException("Invalid credentials");
    }

    Role requestedRole = parseRole(request.getLoginAs());
    if (user.getRole() != requestedRole) {
      throw new IllegalArgumentException("You are not authorized for this role");
    }
    Map<String, Boolean> requirements = verificationNotificationService.getVerificationRequirements();
    boolean emailRequired = requirements.getOrDefault("emailRequired", false);
    boolean phoneRequired = requirements.getOrDefault("phoneRequired", false);
    
    // Skip verification check if both are disabled
    if (emailRequired || phoneRequired) {
      boolean emailPending = emailRequired && !user.isEmailVerified();
      boolean phonePending = phoneRequired && !user.isPhoneVerified();
      if (emailPending || phonePending) {
        throw new IllegalStateException("Please complete OTP verification before signing in");
      }
    }

    return new UserResponse(
      user.getId(),
      user.getName(),
      user.getPhone(),
      user.getEmail(),
      user.getRole().name()
    );
  }

  @Transactional
  public UserResponse verifyContact(VerifyContactRequest request) {
    User user = resolveUserByIdentifier(request.getIdentifier());
    Instant now = Instant.now();
    Map<String, Boolean> requirements = verificationNotificationService.getVerificationRequirements();
    boolean emailRequired = requirements.getOrDefault("emailRequired", false);
    boolean phoneRequired = requirements.getOrDefault("phoneRequired", false);

    if (emailRequired) {
      if (user.getEmailOtpExpiresAt() == null || now.isAfter(user.getEmailOtpExpiresAt())) {
        throw new IllegalArgumentException("Email OTP expired. Please resend verification code.");
      }
      if (!safeEquals(user.getEmailOtp(), trimOrEmpty(request.getEmailOtp()))) {
        throw new IllegalArgumentException("Invalid email OTP");
      }
    }
    if (phoneRequired) {
      if (user.getPhoneOtpExpiresAt() == null || now.isAfter(user.getPhoneOtpExpiresAt())) {
        throw new IllegalArgumentException("Phone OTP expired. Please resend verification code.");
      }
      if (!safeEquals(user.getPhoneOtp(), trimOrEmpty(request.getPhoneOtp()))) {
        throw new IllegalArgumentException("Invalid phone OTP");
      }
    }

    user.setEmailVerified(true);
    user.setPhoneVerified(true);
    user.setEmailOtp(null);
    user.setPhoneOtp(null);
    user.setEmailOtpExpiresAt(null);
    user.setPhoneOtpExpiresAt(null);
    user.setUpdatedAt(now);
    User saved = userRepository.save(user);

    return new UserResponse(
      saved.getId(),
      saved.getName(),
      saved.getPhone(),
      saved.getEmail(),
      saved.getRole().name()
    );
  }

  @Transactional
  public Map<String, Object> resendVerification(ResendVerificationRequest request) {
    User user = resolveUserByIdentifier(request.getIdentifier());
    Map<String, Boolean> requirements = verificationNotificationService.getVerificationRequirements();
    boolean emailRequired = requirements.getOrDefault("emailRequired", false);
    boolean phoneRequired = requirements.getOrDefault("phoneRequired", false);
    ensureAtLeastOneVerificationChannel(emailRequired, phoneRequired);
    if ((!emailRequired || user.isEmailVerified()) && (!phoneRequired || user.isPhoneVerified())) {
      throw new IllegalArgumentException("Account is already verified");
    }

    applyFreshVerificationCodes(user, emailRequired, phoneRequired);
    user.setUpdatedAt(Instant.now());
    User saved = userRepository.save(user);
    verificationNotificationService.sendVerificationCodes(saved, emailRequired, phoneRequired);

    return Map.of(
      "message", "Verification codes sent",
      "identifier", saved.getEmail(),
      "verification", Map.of(
        "emailRequired", emailRequired,
        "phoneRequired", phoneRequired
      )
    );
  }

  public Map<String, Boolean> getVerificationRequirements() {
    return verificationNotificationService.getVerificationRequirements();
  }

  private void applyFreshVerificationCodes(User user, boolean emailRequired, boolean phoneRequired) {
    Instant expiry = Instant.now().plus(10, ChronoUnit.MINUTES);
    if (emailRequired) {
      user.setEmailVerified(false);
      user.setEmailOtp(generateOtp());
      user.setEmailOtpExpiresAt(expiry);
    } else {
      user.setEmailVerified(true);
      user.setEmailOtp(null);
      user.setEmailOtpExpiresAt(null);
    }
    if (phoneRequired) {
      user.setPhoneVerified(false);
      user.setPhoneOtp(generateOtp());
      user.setPhoneOtpExpiresAt(expiry);
    } else {
      user.setPhoneVerified(true);
      user.setPhoneOtp(null);
      user.setPhoneOtpExpiresAt(null);
    }
  }

  private String generateOtp() {
    int value = ThreadLocalRandom.current().nextInt(100000, 999999);
    return String.valueOf(value);
  }

  private boolean safeEquals(String a, String b) {
    if (a == null || b == null) {
      return false;
    }
    return a.equals(b);
  }

  private String trimOrEmpty(String value) {
    return value == null ? "" : value.trim();
  }

  private void ensureAtLeastOneVerificationChannel(boolean emailRequired, boolean phoneRequired) {
    if (!emailRequired && !phoneRequired) {
      throw new IllegalStateException("Enable at least one verification channel (email or SMS)");
    }
  }

  private User resolveUserByIdentifier(String identifierRaw) {
    String identifier = identifierRaw == null ? "" : identifierRaw.trim();
    String normalizedPhone = normalizePhone(identifier);
    Optional<User> byPhone = userRepository.findByPhone(normalizedPhone);
    Optional<User> byEmail = isLikelyEmail(identifier)
      ? userRepository.findByEmail(identifier.toLowerCase(Locale.ROOT))
      : Optional.empty();

    return byPhone.or(() -> byEmail).orElseThrow(
      () -> new IllegalArgumentException("User not found")
    );
  }

  private String normalizePhone(String phone) {
    if (phone == null) {
      return null;
    }
    return phone.replaceAll("[^+\\d]", "").trim();
  }

  private String normalizeEmail(String email) {
    if (email == null) {
      return null;
    }
    return email.trim().toLowerCase(Locale.ROOT);
  }

  private boolean isLikelyEmail(String value) {
    return value != null && value.contains("@");
  }

  private Role parseRole(String roleRaw) {
    try {
      return Role.valueOf(roleRaw.trim().toUpperCase(Locale.ROOT));
    } catch (Exception ex) {
      throw new IllegalArgumentException("Invalid login role");
    }
  }
}

