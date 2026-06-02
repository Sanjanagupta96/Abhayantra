package com.abhayantra.backend.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Email;

public class CompleteSignupRequest {

  @NotBlank
  private String identifier;
  @NotBlank
  @Size(max = 80)
  private String name;
  @NotBlank
  @Size(min = 10, max = 20)
  private String phone;
  @NotBlank
  @Email
  @Size(max = 120)
  private String email;
  @NotBlank
  @Size(min = 6, max = 64)
  private String password;

  public String getIdentifier() {
    return identifier;
  }

  public void setIdentifier(String identifier) {
    this.identifier = identifier;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public String getPhone() {
    return phone;
  }

  public void setPhone(String phone) {
    this.phone = phone;
  }

  public String getEmail() {
    return email;
  }

  public void setEmail(String email) {
    this.email = email;
  }

  public String getPassword() {
    return password;
  }

  public void setPassword(String password) {
    this.password = password;
  }
}
