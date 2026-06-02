package com.abhayantra.backend.user;

import com.abhayantra.backend.user.dto.CompleteSignupRequest;
import com.abhayantra.backend.user.dto.LoginRequest;
import com.abhayantra.backend.user.dto.RequestContactOtpRequest;
import com.abhayantra.backend.user.dto.ResendVerificationRequest;
import com.abhayantra.backend.user.dto.RegisterRequest;
import com.abhayantra.backend.user.dto.UserResponse;
import com.abhayantra.backend.user.dto.VerifyContactRequest;
import com.abhayantra.backend.user.dto.VerifySingleOtpRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final UserService userService;
  private final SignupOtpService signupOtpService;

  public AuthController(UserService userService, SignupOtpService signupOtpService) {
    this.userService = userService;
    this.signupOtpService = signupOtpService;
  }

  @PostMapping("/request-signup-otp")
  public ResponseEntity<?> requestSignupOtp(@Valid @RequestBody RegisterRequest request) {
    try {
      return ResponseEntity.ok(signupOtpService.requestSignupOtp(request));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", ex.getMessage()));
    } catch (IllegalStateException ex) {
      return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("error", ex.getMessage()));
    }
  }

  @PostMapping("/request-contact-otp")
  public ResponseEntity<?> requestContactOtp(
    @RequestBody RequestContactOtpRequest request,
    @RequestParam("channel") String channel
  ) {
    try {
      return ResponseEntity.ok(signupOtpService.requestContactOtpLite(request.getEmail(), request.getPhone(), channel));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", ex.getMessage()));
    } catch (IllegalStateException ex) {
      return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("error", ex.getMessage()));
    }
  }

  @PostMapping("/verify-signup-otp")
  public ResponseEntity<?> verifySignupOtp(@Valid @RequestBody VerifyContactRequest request) {
    try {
      return ResponseEntity.ok(signupOtpService.verifySignupOtp(request));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", ex.getMessage()));
    }
  }

  @PostMapping("/verify-single-otp")
  public ResponseEntity<?> verifySingleOtp(@Valid @RequestBody VerifySingleOtpRequest request) {
    try {
      return ResponseEntity.ok(signupOtpService.verifySingleOtp(request));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", ex.getMessage()));
    }
  }

  @PostMapping("/complete-signup")
  public ResponseEntity<?> completeSignup(@Valid @RequestBody CompleteSignupRequest request) {
    try {
      UserResponse user = signupOtpService.completeSignup(request);
      return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Account created successfully", "user", user));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", ex.getMessage()));
    }
  }

  @PostMapping("/resend-signup-otp")
  public ResponseEntity<?> resendSignupOtp(@Valid @RequestBody ResendVerificationRequest request) {
    try {
      return ResponseEntity.ok(signupOtpService.resendSignupOtp(request.getIdentifier()));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", ex.getMessage()));
    } catch (IllegalStateException ex) {
      return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("error", ex.getMessage()));
    }
  }

  @PostMapping("/register")
  public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
    try {
      UserResponse user = userService.register(request);
      Map<String, Object> body = new HashMap<>();
      body.put("user", user);
      body.put("message", "Registration successful. Complete OTP verification to continue.");
      body.put("identifier", user.getEmail());
      body.put("verification", userService.getVerificationRequirements());
      return ResponseEntity.status(HttpStatus.CREATED).body(body);
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST)
        .body(Map.of("error", ex.getMessage()));
    } catch (IllegalStateException ex) {
      return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
        .body(Map.of("error", ex.getMessage()));
    }
  }

  @PostMapping("/login")
  public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
    try {
      UserResponse user = userService.login(request);
      Map<String, Object> body = new HashMap<>();
      body.put("user", user);
      // In a real app we would return a JWT or session token here
      body.put("token", "demo-token-" + user.getId() + "-" + user.getRole());
      return ResponseEntity.ok(body);
    } catch (IllegalStateException ex) {
      return ResponseEntity.status(HttpStatus.FORBIDDEN)
        .body(Map.of(
          "error", ex.getMessage(),
          "code", "ACCOUNT_NOT_VERIFIED",
          "identifier", request.getIdentifier().trim(),
          "verification", userService.getVerificationRequirements()
        ));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
        .body(Map.of("error", ex.getMessage()));
    }
  }

  @PostMapping("/verify-contact")
  public ResponseEntity<?> verifyContact(@Valid @RequestBody VerifyContactRequest request) {
    try {
      UserResponse user = userService.verifyContact(request);
      return ResponseEntity.ok(Map.of(
        "message", "Email and phone verified successfully",
        "user", user
      ));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST)
        .body(Map.of("error", ex.getMessage()));
    }
  }

  @PostMapping("/resend-verification")
  public ResponseEntity<?> resendVerification(@Valid @RequestBody ResendVerificationRequest request) {
    try {
      return ResponseEntity.ok(userService.resendVerification(request));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST)
        .body(Map.of("error", ex.getMessage()));
    } catch (IllegalStateException ex) {
      return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
        .body(Map.of("error", ex.getMessage()));
    }
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<?> handleValidationError(MethodArgumentNotValidException ex) {
    Map<String, String> errors = new HashMap<>();
    ex.getBindingResult().getFieldErrors()
      .forEach(err -> errors.put(err.getField(), err.getDefaultMessage()));
    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
      .body(Map.of("validationErrors", errors));
  }
}

