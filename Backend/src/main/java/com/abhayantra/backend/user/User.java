package com.abhayantra.backend.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "users")
public class User {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 80)
  private String name;

  @Column(nullable = false, unique = true, length = 20)
  private String phone;

  @Column(unique = true, length = 120)
  private String email;

  @Column(name = "password_hash", nullable = false, length = 100)
  private String passwordHash;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 16)
  private Role role = Role.USER;

  @Column(nullable = false, updatable = false)
  private Instant createdAt = Instant.now();

  @Column(nullable = false)
  private Instant updatedAt = Instant.now();

  @Column(nullable = false)
  private boolean emailVerified = false;

  @Column(nullable = false)
  private boolean phoneVerified = false;

  @Column(length = 10)
  private String emailOtp;

  @Column(length = 10)
  private String phoneOtp;

  private Instant emailOtpExpiresAt;

  private Instant phoneOtpExpiresAt;

  public Long getId() {
    return id;
  }

  public void setId(Long id) {
    this.id = id;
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

  public String getPasswordHash() {
    return passwordHash;
  }

  public void setPasswordHash(String passwordHash) {
    this.passwordHash = passwordHash;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }

  public void setCreatedAt(Instant createdAt) {
    this.createdAt = createdAt;
  }

  public Instant getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(Instant updatedAt) {
    this.updatedAt = updatedAt;
  }

  public Role getRole() {
    return role;
  }

  public void setRole(Role role) {
    this.role = role;
  }

  public boolean isEmailVerified() {
    return emailVerified;
  }

  public void setEmailVerified(boolean emailVerified) {
    this.emailVerified = emailVerified;
  }

  public boolean isPhoneVerified() {
    return phoneVerified;
  }

  public void setPhoneVerified(boolean phoneVerified) {
    this.phoneVerified = phoneVerified;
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

  public Instant getEmailOtpExpiresAt() {
    return emailOtpExpiresAt;
  }

  public void setEmailOtpExpiresAt(Instant emailOtpExpiresAt) {
    this.emailOtpExpiresAt = emailOtpExpiresAt;
  }

  public Instant getPhoneOtpExpiresAt() {
    return phoneOtpExpiresAt;
  }

  public void setPhoneOtpExpiresAt(Instant phoneOtpExpiresAt) {
    this.phoneOtpExpiresAt = phoneOtpExpiresAt;
  }
}

