package com.abhayantra.backend.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class VerifyContactRequest {

  @NotBlank
  private String identifier;

  @Size(min = 4, max = 10)
  private String emailOtp;

  @Size(min = 4, max = 10)
  private String phoneOtp;

  public String getIdentifier() {
    return identifier;
  }

  public void setIdentifier(String identifier) {
    this.identifier = identifier;
  }

  public String getEmailOtp() {
    return emailOtp;
  }

  public void setEmailOtp(String emailOtp) {
    this.emailOtp = emailOtp;
  }

  public String getPhoneOtp() {
    return phoneOtp;
  }

  public void setPhoneOtp(String phoneOtp) {
    this.phoneOtp = phoneOtp;
  }
}
