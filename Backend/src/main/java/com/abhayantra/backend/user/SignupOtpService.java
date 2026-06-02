package com.abhayantra.backend.user;

import com.abhayantra.backend.user.dto.CompleteSignupRequest;
import com.abhayantra.backend.user.dto.RegisterRequest;
import com.abhayantra.backend.user.dto.UserResponse;
import com.abhayantra.backend.user.dto.VerifyContactRequest;
import com.abhayantra.backend.user.dto.VerifySingleOtpRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class SignupOtpService {

  private final UserRepository userRepository;
  private final PasswordService passwordService;
  private final VerificationNotificationService verificationNotificationService;
  private final Map<String, PendingSignup> pendingByIdentifier = new ConcurrentHashMap<>();

  public SignupOtpService(
    UserRepository userRepository,
    PasswordService passwordService,
    VerificationNotificationService verificationNotificationService
  ) {
    this.userRepository = userRepository;
    this.passwordService = passwordService;
    this.verificationNotificationService = verificationNotificationService;
  }

  public Map<String, Object> requestSignupOtp(RegisterRequest request) {
    PendingSignup pending = upsertPendingSignup(request);
    if (pending.emailRequired) {
      pending.emailOtp = generateOtp();
      pending.emailVerified = false;
    }
    if (pending.phoneRequired) {
      pending.phoneOtp = generateOtp();
      pending.phoneVerified = false;
    }
    pending.expiresAt = Instant.now().plus(10, ChronoUnit.MINUTES);
    verificationNotificationService.sendVerificationCodes(
      pending.email, pending.phone, pending.emailOtp, pending.phoneOtp, pending.emailRequired, pending.phoneRequired
    );
    return pendingResponse("OTP sent. Verify to continue.", pending);
  }

  public Map<String, Object> verifySignupOtp(VerifyContactRequest request) {
    PendingSignup pending = getPending(request.getIdentifier());
    if (Instant.now().isAfter(pending.expiresAt)) {
      throw new IllegalArgumentException("OTP expired. Please request OTP again.");
    }
    if (pending.emailRequired && !safeEquals(pending.emailOtp, trimOrEmpty(request.getEmailOtp()))) {
      throw new IllegalArgumentException("Invalid email OTP");
    }
    if (pending.phoneRequired && !safeEquals(pending.phoneOtp, trimOrEmpty(request.getPhoneOtp()))) {
      throw new IllegalArgumentException("Invalid phone OTP");
    }
    pending.emailVerified = !pending.emailRequired || true;
    pending.phoneVerified = !pending.phoneRequired || true;
    return Map.of("message", "OTP verified successfully", "identifier", pending.identifier);
  }

  public Map<String, Object> requestContactOtp(RegisterRequest request, String channelRaw) {
    PendingSignup pending = upsertPendingSignup(request);
    String channel = normalizeChannel(channelRaw);
    pending.expiresAt = Instant.now().plus(10, ChronoUnit.MINUTES);

    if ("EMAIL".equals(channel)) {
      if (!pending.emailRequired) throw new IllegalArgumentException("Email verification is not enabled");
      pending.emailOtp = generateOtp();
      pending.emailVerified = false;
      verificationNotificationService.sendVerificationCodes(
        pending.email, pending.phone, pending.emailOtp, null, true, false
      );
      return pendingResponse("Email OTP sent", pending);
    }

    if (!pending.phoneRequired) throw new IllegalArgumentException("Phone verification is not enabled");
    pending.phoneOtp = generateOtp();
    pending.phoneVerified = false;
    verificationNotificationService.sendVerificationCodes(
      pending.email, pending.phone, null, pending.phoneOtp, false, true
    );
    return pendingResponse("Phone OTP sent", pending);
  }

  public Map<String, Object> requestContactOtpLite(String emailRaw, String phoneRaw, String channelRaw) {
    String channel = normalizeChannel(channelRaw);
    String email = normalizeEmail(emailRaw);
    String phone = normalizePhone(phoneRaw);
    if ("EMAIL".equals(channel) && email.isEmpty()) throw new IllegalArgumentException("Email is required");
    if ("PHONE".equals(channel) && phone.isEmpty()) throw new IllegalArgumentException("Phone is required");

    Map<String, Boolean> requirements = verificationNotificationService.getVerificationRequirements();
    boolean emailRequired = requirements.getOrDefault("emailRequired", false);
    boolean phoneRequired = requirements.getOrDefault("phoneRequired", false);
    if (!emailRequired && !phoneRequired) throw new IllegalStateException("Enable at least one verification channel (email or SMS)");

    String identifier = resolveIdentifierKey(email, phone);
    PendingSignup pending = pendingByIdentifier.get(identifier);
    if (pending == null) {
      pending = new PendingSignup();
      pending.identifier = identifier;
      pending.email = email;
      pending.phone = phone;
      pending.emailRequired = emailRequired;
      pending.phoneRequired = phoneRequired;
      pending.emailVerified = !emailRequired;
      pending.phoneVerified = !phoneRequired;
      pendingByIdentifier.put(identifier, pending);
    }

    if (!email.isEmpty()) pending.email = email;
    if (!phone.isEmpty()) pending.phone = phone;
    pending.expiresAt = Instant.now().plus(10, ChronoUnit.MINUTES);

    if ("EMAIL".equals(channel)) {
      if (!pending.emailRequired) throw new IllegalArgumentException("Email verification is not enabled");
      if (userRepository.existsByEmail(email)) throw new IllegalArgumentException("Email already registered");
      pending.emailOtp = generateOtp();
      pending.emailVerified = false;
      verificationNotificationService.sendVerificationCodes(pending.email, pending.phone, pending.emailOtp, null, true, false);
      return pendingResponse("Email OTP sent", pending);
    }

    if (!pending.phoneRequired) throw new IllegalArgumentException("Phone verification is not enabled");
    if (pending.phone == null || pending.phone.isEmpty()) throw new IllegalArgumentException("Phone is required");
    if (userRepository.existsByPhone(pending.phone)) throw new IllegalArgumentException("Phone already registered");
    pending.phoneOtp = generateOtp();
    pending.phoneVerified = false;
    verificationNotificationService.sendVerificationCodes(pending.email, pending.phone, null, pending.phoneOtp, false, true);
    return pendingResponse("Phone OTP sent", pending);
  }

  public Map<String, Object> verifySingleOtp(VerifySingleOtpRequest request) {
    PendingSignup pending = getPending(request.getIdentifier());
    if (Instant.now().isAfter(pending.expiresAt)) {
      throw new IllegalArgumentException("OTP expired. Please request OTP again.");
    }
    String channel = normalizeChannel(request.getChannel());
    if ("EMAIL".equals(channel)) {
      if (!pending.emailRequired) throw new IllegalArgumentException("Email verification is not enabled");
      if (!safeEquals(pending.emailOtp, trimOrEmpty(request.getOtp()))) throw new IllegalArgumentException("Invalid email OTP");
      pending.emailVerified = true;
      return pendingResponse("Email verified", pending);
    }
    if (!pending.phoneRequired) throw new IllegalArgumentException("Phone verification is not enabled");
    if (!safeEquals(pending.phoneOtp, trimOrEmpty(request.getOtp()))) throw new IllegalArgumentException("Invalid phone OTP");
    pending.phoneVerified = true;
    return pendingResponse("Phone verified", pending);
  }

  @Transactional
  public UserResponse completeSignup(CompleteSignupRequest request) {
    String identifier = normalizeEmail(request.getIdentifier());
    PendingSignup pending = getPending(identifier);
    if ((pending.emailRequired && !pending.emailVerified) || (pending.phoneRequired && !pending.phoneVerified)) {
      throw new IllegalArgumentException("Verify all required OTPs before creating account");
    }
    String email = normalizeEmail(request.getEmail());
    String phone = normalizePhone(request.getPhone());
    if (!email.equals(pending.email)) throw new IllegalArgumentException("Email does not match verified email");
    if (pending.phoneRequired && !phone.equals(pending.phone)) throw new IllegalArgumentException("Phone does not match verified phone");
    if (userRepository.existsByEmail(email)) throw new IllegalArgumentException("Email already registered");
    if (userRepository.existsByPhone(phone)) throw new IllegalArgumentException("Phone already registered");

    User user = new User();
    user.setName(request.getName().trim());
    user.setEmail(email);
    user.setPhone(phone);
    user.setPasswordHash(passwordService.hash(request.getPassword()));
    user.setRole(Role.USER);
    user.setEmailVerified(true);
    user.setPhoneVerified(true);
    user.setEmailOtp(null);
    user.setPhoneOtp(null);
    user.setEmailOtpExpiresAt(null);
    user.setPhoneOtpExpiresAt(null);

    User saved = userRepository.save(user);
    pendingByIdentifier.remove(pending.identifier);
    return new UserResponse(saved.getId(), saved.getName(), saved.getPhone(), saved.getEmail(), saved.getRole().name());
  }

  public Map<String, Object> resendSignupOtp(String identifierRaw) {
    PendingSignup pending = getPending(identifierRaw);
    pending.emailOtp = pending.emailRequired ? generateOtp() : null;
    pending.phoneOtp = pending.phoneRequired ? generateOtp() : null;
    pending.expiresAt = Instant.now().plus(10, ChronoUnit.MINUTES);
    pending.emailVerified = !pending.emailRequired;
    pending.phoneVerified = !pending.phoneRequired;
    verificationNotificationService.sendVerificationCodes(
      pending.email, pending.phone, pending.emailOtp, pending.phoneOtp, pending.emailRequired, pending.phoneRequired
    );
    return pendingResponse("OTP sent again", pending);
  }

  private PendingSignup upsertPendingSignup(RegisterRequest request) {
    String email = normalizeEmail(request.getEmail());
    String phone = normalizePhone(request.getPhone());
    if (userRepository.existsByEmail(email)) throw new IllegalArgumentException("Email already registered");
    if (userRepository.existsByPhone(phone)) throw new IllegalArgumentException("Phone already registered");
    Map<String, Boolean> requirements = verificationNotificationService.getVerificationRequirements();
    boolean emailRequired = requirements.getOrDefault("emailRequired", false);
    boolean phoneRequired = requirements.getOrDefault("phoneRequired", false);
    if (!emailRequired && !phoneRequired) throw new IllegalStateException("Enable at least one verification channel (email or SMS)");

    PendingSignup pending = pendingByIdentifier.get(email);
    if (pending == null) {
      pending = new PendingSignup();
      pending.identifier = email;
      pendingByIdentifier.put(email, pending);
    }
    pending.request = request;
    pending.email = email;
    pending.phone = phone;
    pending.emailRequired = emailRequired;
    pending.phoneRequired = phoneRequired;
    if (!emailRequired) pending.emailVerified = true;
    if (!phoneRequired) pending.phoneVerified = true;
    return pending;
  }

  private Map<String, Object> pendingResponse(String message, PendingSignup pending) {
    return Map.of(
      "message", message,
      "identifier", pending.identifier,
      "verification", Map.of(
        "emailRequired", pending.emailRequired,
        "phoneRequired", pending.phoneRequired,
        "emailVerified", pending.emailVerified,
        "phoneVerified", pending.phoneVerified
      )
    );
  }

  private String normalizeChannel(String channelRaw) {
    String c = channelRaw == null ? "" : channelRaw.trim().toUpperCase(Locale.ROOT);
    if (!"EMAIL".equals(c) && !"PHONE".equals(c)) throw new IllegalArgumentException("Invalid channel");
    return c;
  }

  private PendingSignup getPending(String identifierRaw) {
    String identifierEmail = normalizeEmail(identifierRaw);
    String identifierPhone = normalizePhone(identifierRaw);
    PendingSignup pending = pendingByIdentifier.get(identifierEmail);
    if (pending == null) {
      pending = pendingByIdentifier.get(identifierPhone);
    }
    if (pending == null) throw new IllegalArgumentException("No pending signup found. Request OTP first.");
    return pending;
  }

  private String resolveIdentifierKey(String email, String phone) {
    if (!email.isEmpty()) {
      return email;
    }
    if (!phone.isEmpty()) {
      return phone;
    }
    throw new IllegalArgumentException("Email or phone is required");
  }

  private String normalizeEmail(String email) {
    return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
  }

  private String normalizePhone(String phone) {
    return phone == null ? "" : phone.replaceAll("[^+\\d]", "").trim();
  }

  private String generateOtp() {
    return String.valueOf(ThreadLocalRandom.current().nextInt(100000, 999999));
  }

  private boolean safeEquals(String a, String b) {
    return a != null && a.equals(b);
  }

  private String trimOrEmpty(String value) {
    return value == null ? "" : value.trim();
  }

  private static class PendingSignup {
    RegisterRequest request;
    String identifier;
    String email;
    String phone;
    boolean emailRequired;
    boolean phoneRequired;
    String emailOtp;
    String phoneOtp;
    Instant expiresAt;
    boolean emailVerified;
    boolean phoneVerified;
  }
}
