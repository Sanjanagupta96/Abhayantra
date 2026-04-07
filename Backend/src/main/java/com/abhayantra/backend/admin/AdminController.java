package com.abhayantra.backend.admin;

import com.abhayantra.backend.user.User;
import com.abhayantra.backend.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

  private final UserRepository userRepository;

  public AdminController(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @GetMapping("/users")
  public ResponseEntity<?> listUsers(
    @RequestHeader(value = "Authorization", required = false) String authorization
  ) {
    if (!isAdminToken(authorization)) {
      return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Admin access required"));
    }

    List<Map<String, Object>> users = userRepository.findAll().stream().map(this::toResponse).toList();
    return ResponseEntity.ok(Map.of("users", users, "count", users.size()));
  }

  private boolean isAdminToken(String authorization) {
    if (authorization == null || !authorization.startsWith("Bearer ")) {
      return false;
    }
    String token = authorization.substring("Bearer ".length()).trim();
    return token.startsWith("demo-token-") && token.endsWith("-ADMIN");
  }

  private Map<String, Object> toResponse(User user) {
    return Map.of(
      "id", user.getId(),
      "name", user.getName(),
      "phone", user.getPhone(),
      "email", user.getEmail() == null ? "" : user.getEmail(),
      "role", user.getRole().name()
    );
  }
}

