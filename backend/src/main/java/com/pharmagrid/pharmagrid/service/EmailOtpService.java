package com.pharmagrid.pharmagrid.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Sends OTP verification codes to email addresses (e.g., Gmail) via Spring Mail SMTP.
 */
@Service
public class EmailOtpService {

    private static final Logger log = LoggerFactory.getLogger(EmailOtpService.class);

    private final JavaMailSender mailSender;
    private final String mailUsername;
    private final String mailPassword;

    public EmailOtpService(
            JavaMailSender mailSender,
            @Value("${spring.mail.username:}") String mailUsername,
            @Value("${spring.mail.password:}") String mailPassword) {
        this.mailSender = mailSender;
        this.mailUsername = mailUsername != null ? mailUsername.trim() : "";
        this.mailPassword = mailPassword != null ? mailPassword.trim() : "";
    }

    public void sendOtp(String toEmail, String otp) {
        if (mailUsername.isEmpty() || mailPassword.isEmpty()) {
            throw new IllegalStateException(
                    "Gmail SMTP is not configured. Set spring.mail.username and spring.mail.password (Gmail App Password) in application-local.properties.");
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailUsername);
        message.setTo(toEmail);
        message.setSubject("PharmaGrid Verification Code: " + otp);
        message.setText(
                "Hello,\n\n"
                        + "Your PharmaGrid 6-digit verification code is: " + otp + "\n\n"
                        + "This code is valid for 10 minutes. If you did not request this code, please ignore this email.\n\n"
                        + "— PharmaGrid Team");

        try {
            mailSender.send(message);
            log.info("Email OTP sent to {}", toEmail);
        } catch (MailException ex) {
            log.error("Failed to send Email OTP to {}: {}", toEmail, ex.getMessage());
            throw new IllegalStateException("Failed to send Email OTP: " + ex.getMessage(), ex);
        }
    }
}
