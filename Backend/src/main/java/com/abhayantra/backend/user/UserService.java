package com.abhayantra.backend.user;

import com.abhayantra.backend.user.dto.LoginRequest;
import com.abhayantra.backend.user.dto.RegisterRequest;
import com.abhayantra.backend.user.dto.UserResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Optional;

@Service
public class UserService {

  private final UserRepository userRepository;
  private final PasswordService passwordService;

  public UserService(UserRepository userRepository, PasswordService passwordService) {
    this.userRepository = userRepository;
    this.passwordService = passwordService;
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

    User saved = userRepository.save(user);
    return new UserResponse(
      saved.getId(),
      saved.getName(),
      saved.getPhone(),
      saved.getEmail(),
      saved.getRole().name()
    );
  }

  public UserResponse login(LoginRequest request) {
    String identifier = request.getIdentifier().trim();
    Optional<User> byPhone = userRepository.findByPhone(identifier);
    Optional<User> byEmail = isLikelyEmail(identifier)
      ? userRepository.findByEmail(identifier.toLowerCase(Locale.ROOT))
      : Optional.empty();

    User user = byPhone.or(() -> byEmail).orElseThrow(
      () -> new IllegalArgumentException("User not found")
    );

    if (!passwordService.matches(request.getPassword(), user.getPasswordHash())) {
      throw new IllegalArgumentException("Invalid credentials");
    }

    Role requestedRole = parseRole(request.getLoginAs());
    if (user.getRole() != requestedRole) {
      throw new IllegalArgumentException("You are not authorized for this role");
    }

    return new UserResponse(
      user.getId(),
      user.getName(),
      user.getPhone(),
      user.getEmail(),
      user.getRole().name()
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
    return value.contains("@");
  }

  private Role parseRole(String roleRaw) {
    try {
      return Role.valueOf(roleRaw.trim().toUpperCase(Locale.ROOT));
    } catch (Exception ex) {
      throw new IllegalArgumentException("Invalid login role");
    }
  }
}

