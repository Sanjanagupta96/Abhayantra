package com.abhayantra.backend.user;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;

@Service
public class VerificationNotificationService {

  private final JavaMailSender mailSender;
  private final HttpClient httpClient = HttpClient.newHttpClient();

  @Value("${app.verification.email.enabled:false}")
  private boolean emailEnabled;

  @Value("${app.verification.email.from:}")
  private String emailFrom;

  @Value("${app.verification.sms.enabled:false}")
  private boolean smsEnabled;

  @Value("${app.verification.sms.twilio.account-sid:}")
  private String twilioAccountSid;

  @Value("${app.verification.sms.twilio.auth-token:}")
  private String twilioAuthToken;

  @Value("${app.verification.sms.twilio.from-number:}")
  private String twilioFromNumber;

  public VerificationNotificationService(JavaMailSender mailSender) {
    this.mailSender = mailSender;
  }

  public Map<String, Boolean> getVerificationRequirements() {
    return Map.of(
      "emailRequired", emailEnabled,
      "phoneRequired", smsEnabled
    );
  }

  public void sendVerificationCodes(User user, boolean sendEmail, boolean sendPhone) {
    if (sendEmail) {
      sendEmailOtp(user.getEmail(), user.getEmailOtp());
    }
    if (sendPhone) {
      sendPhoneOtp(user.getPhone(), user.getPhoneOtp());
    }
  }

  public void sendVerificationCodes(
    String email,
    String phone,
    String emailOtp,
    String phoneOtp,
    boolean sendEmail,
    boolean sendPhone
  ) {
    if (sendEmail) {
      sendEmailOtp(email, emailOtp);
    }
    if (sendPhone) {
      sendPhoneOtp(phone, phoneOtp);
    }
  }

  private void sendEmailOtp(String toEmail, String otp) {
    if (!emailEnabled) {
      throw new IllegalStateException("Email verification service is not configured");
    }
    if (isBlank(emailFrom)) {
      throw new IllegalStateException("Email sender address is missing");
    }
    if (isBlank(toEmail)) {
      throw new IllegalStateException("User email is missing");
    }
    try {
      SimpleMailMessage message = new SimpleMailMessage();
      message.setFrom(emailFrom);
      message.setTo(toEmail);
      message.setSubject("Abhayantra verification code");
      message.setText("Your Abhayantra email verification code is: " + otp + ". It expires in 10 minutes.");
      mailSender.send(message);
    } catch (MailException ex) {
      String reason = ex.getMostSpecificCause() != null
        ? ex.getMostSpecificCause().getMessage()
        : ex.getMessage();
      throw new IllegalStateException("Failed to send verification email: " + reason, ex);
    }
  }

  private void sendPhoneOtp(String toPhone, String otp) {
    if (!smsEnabled) {
      throw new IllegalStateException("SMS verification service is not configured");
    }
    if (isBlank(twilioAccountSid) || isBlank(twilioAuthToken) || isBlank(twilioFromNumber)) {
      throw new IllegalStateException("Twilio SMS credentials are missing");
    }
    if (isBlank(toPhone)) {
      throw new IllegalStateException("User phone number is missing");
    }

    String url = "https://api.twilio.com/2010-04-01/Accounts/" + twilioAccountSid + "/Messages.json";
    String body = formData("To", toPhone)
      + "&" + formData("From", twilioFromNumber)
      + "&" + formData("Body", "Your Abhayantra phone verification code is: " + otp + ". Expires in 10 minutes.");
    String basicAuth = Base64.getEncoder().encodeToString((twilioAccountSid + ":" + twilioAuthToken).getBytes(StandardCharsets.UTF_8));

    HttpRequest request = HttpRequest.newBuilder()
      .uri(URI.create(url))
      .header("Authorization", "Basic " + basicAuth)
      .header("Content-Type", "application/x-www-form-urlencoded")
      .POST(HttpRequest.BodyPublishers.ofString(body))
      .build();

    try {
      HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() < 200 || response.statusCode() >= 300) {
        throw new IllegalStateException(
          "Failed to send SMS verification code: Twilio HTTP " + response.statusCode() + " " + response.body()
        );
      }
    } catch (InterruptedException ex) {
      Thread.currentThread().interrupt();
      throw new IllegalStateException("Failed to send SMS verification code", ex);
    } catch (IOException ex) {
      throw new IllegalStateException("Failed to send SMS verification code", ex);
    }
  }

  private String formData(String key, String value) {
    return URLEncoder.encode(key, StandardCharsets.UTF_8) + "="
      + URLEncoder.encode(value, StandardCharsets.UTF_8);
  }

  private boolean isBlank(String value) {
    return value == null || value.trim().isEmpty();
  }
}
