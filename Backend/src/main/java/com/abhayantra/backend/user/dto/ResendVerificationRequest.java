package com.abhayantra.backend.user.dto;

import jakarta.validation.constraints.NotBlank;

public class ResendVerificationRequest {

  @NotBlank
  private String identifier;

  public String getIdentifier() {
    return identifier;
  }

  public void setIdentifier(String identifier) {
    this.identifier = identifier;
  }
}
