package com.abhayantra.backend.user.dto;

import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

  /**
   * Phone number or email.
   */
  @NotBlank
  private String identifier;

  @NotBlank
  private String password;

  @NotBlank
  private String loginAs;

  public String getIdentifier() {
    return identifier;
  }

  public void setIdentifier(String identifier) {
    this.identifier = identifier;
  }

  public String getPassword() {
    return password;
  }

  public void setPassword(String password) {
    this.password = password;
  }

  public String getLoginAs() {
    return loginAs;
  }

  public void setLoginAs(String loginAs) {
    this.loginAs = loginAs;
  }
}

