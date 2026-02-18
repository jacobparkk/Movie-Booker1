package com.movieapp.movie_website.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import com.movieapp.movie_website.model.User;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendRegistrationConfirmationEmail(String toEmail, String firstName, String username)
            throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail);
        helper.setTo(toEmail);
        helper.setSubject("Welcome to Cinema E-Booking! 🎬");

        String htmlContent = buildRegistrationEmailTemplate(firstName, username);
        helper.setText(htmlContent, true);

        mailSender.send(message);
    }

    private String buildRegistrationEmailTemplate(String firstName, String username) {
        return "<!DOCTYPE html>" +
                "<html lang=\"en\">" +
                "<head>" +
                "    <meta charset=\"UTF-8\">" +
                "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">" +
                "    <title>Welcome to Cinema E-Booking</title>" +
                "</head>" +
                "<body style=\"margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0f0f0f;\">"
                +
                "    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background-color: #0f0f0f;\">"
                +
                "        <tr>" +
                "            <td align=\"center\" style=\"padding: 40px 20px;\">" +
                "                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background-color: #1a1a1a; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3); overflow: hidden;\">"
                +
                "                    " +
                "                    <!-- Header with red gradient -->" +
                "                    <tr>" +
                "                        <td style=\"background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); padding: 40px 30px; text-align: center;\">"
                +
                "                            <h1 style=\"margin: 0; color: #ffffff; font-size: 32px; font-weight: bold; text-shadow: 0 2px 4px rgba(0,0,0,0.2);\">🎬 Cinema E-Booking</h1>"
                +
                "                        </td>" +
                "                    </tr>" +
                "                    " +
                "                    <!-- Main Content -->" +
                "                    <tr>" +
                "                        <td style=\"padding: 50px 40px; color: #e5e5e5;\">" +
                "                            <h2 style=\"margin: 0 0 20px 0; color: #ffffff; font-size: 28px; font-weight: 600;\">Welcome Aboard, "
                + firstName + "! 🎉</h2>" +
                "                            " +
                "                            <p style=\"margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;\">Thank you for joining <strong style=\"color: #ffffff;\">Cinema E-Booking</strong>! Your account has been successfully created, and you're now ready to experience the magic of movies like never before.</p>"
                +
                "                            " +
                "                            <div style=\"background-color: #262626; border-left: 4px solid #dc2626; padding: 20px; margin: 30px 0; border-radius: 6px;\">"
                +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 14px; color: #9ca3af; text-transform: uppercase; letter-spacing: 1px;\">Account Details</p>"
                +
                "                                <p style=\"margin: 0; font-size: 18px; color: #ffffff;\"><strong>Username:</strong> "
                + username + "</p>" +
                "                            </div>" +
                "                            " +
                "                            <h3 style=\"margin: 30px 0 15px 0; color: #ffffff; font-size: 20px; font-weight: 600;\">What's Next? 🍿</h3>"
                +
                "                            " +
                "                            <ul style=\"margin: 0; padding-left: 20px; color: #d1d5db; line-height: 1.8;\">"
                +
                "                                <li style=\"margin-bottom: 10px;\"><strong style=\"color: #ffffff;\">Browse Movies:</strong> Discover the latest blockbusters and coming soon releases</li>"
                +
                "                                <li style=\"margin-bottom: 10px;\"><strong style=\"color: #ffffff;\">Book Tickets:</strong> Choose your favorite seats and showtime</li>"
                +
                "                                <li style=\"margin-bottom: 10px;\"><strong style=\"color: #ffffff;\">Manage Profile:</strong> Update your information and payment methods anytime</li>"
                +
                "                                <li style=\"margin-bottom: 10px;\"><strong style=\"color: #ffffff;\">Stay Updated:</strong> Get exclusive promotions and special offers</li>"
                +
                "                            </ul>" +
                "                            " +
                "                            <div style=\"text-align: center; margin-top: 40px;\">" +
                "                                <a href=\"http://localhost:3000\" style=\"display: inline-block; background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 6px rgba(220, 38, 38, 0.3); transition: all 0.3s ease;\">Start Booking Now</a>"
                +
                "                            </div>" +
                "                        </td>" +
                "                    </tr>" +
                "                    " +
                "                    <!-- Footer -->" +
                "                    <tr>" +
                "                        <td style=\"background-color: #0a0a0a; padding: 30px 40px; text-align: center; border-top: 1px solid #262626;\">"
                +
                "                            <p style=\"margin: 0 0 10px 0; font-size: 14px; color: #6b7280;\">Need help? Contact us at <a href=\"mailto:CinemaEBook3r@gmail.com\" style=\"color: #dc2626; text-decoration: none;\">CinemaEBook3r@gmail.com</a></p>"
                +
                "                            <p style=\"margin: 0; font-size: 12px; color: #4b5563;\">© 2025 Cinema E-Booking. All rights reserved.</p>"
                +
                "                            <div style=\"margin-top: 20px;\">" +
                "                                <p style=\"margin: 0; font-size: 12px; color: #6b7280;\">🎬 Your Ultimate Movie Experience 🎬</p>"
                +
                "                            </div>" +
                "                        </td>" +
                "                    </tr>" +
                "                </table>" +
                "            </td>" +
                "        </tr>" +
                "    </table>" +
                "</body>" +
                "</html>";
    }

    public void sendProfileChangeNotificationEmail(String toEmail, String firstName, String username,
            String changedFields) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail);
        helper.setTo(toEmail);
        helper.setSubject("🔒 Security Alert: Your Account Information Has Been Changed");

        String htmlContent = buildProfileChangeEmailTemplate(toEmail, firstName, username, changedFields);
        helper.setText(htmlContent, true);

        mailSender.send(message);
    }

    private String buildProfileChangeEmailTemplate(String emailAddress, String firstName, String username,
            String changedFields) {
        return "<!DOCTYPE html>" +
                "<html lang=\"en\">" +
                "<head>" +
                "    <meta charset=\"UTF-8\">" +
                "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">" +
                "    <title>Security Alert - Account Information Changed</title>" +
                "</head>" +
                "<body style=\"margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0f0f0f;\">"
                +
                "    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background-color: #0f0f0f;\">"
                +
                "        <tr>" +
                "            <td align=\"center\" style=\"padding: 40px 20px;\">" +
                "                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background-color: #1a1a1a; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3); overflow: hidden;\">"
                +
                "                    " +
                "                    <!-- Header with red gradient -->" +
                "                    <tr>" +
                "                        <td style=\"background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); padding: 40px 30px; text-align: center;\">"
                +
                "                            <h1 style=\"margin: 0; color: #ffffff; font-size: 32px; font-weight: bold; text-shadow: 0 2px 4px rgba(0,0,0,0.2);\">🔒 Security Alert</h1>"
                +
                "                        </td>" +
                "                    </tr>" +
                "                    " +
                "                    <!-- Main Content -->" +
                "                    <tr>" +
                "                        <td style=\"padding: 50px 40px; color: #e5e5e5;\">" +
                "                            <h2 style=\"margin: 0 0 20px 0; color: #ffffff; font-size: 28px; font-weight: 600;\">Hello, "
                + firstName + "</h2>" +
                "                            " +
                "                            <p style=\"margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;\">We're writing to let you know that your <strong style=\"color: #ffffff;\">Cinema E-Booking</strong> account information has been recently changed.</p>"
                +
                "                            " +
                "                            <!-- Security Notice Box -->" +
                "                            <div style=\"background-color: #7f1d1d; border-left: 4px solid #dc2626; padding: 20px; margin: 30px 0; border-radius: 6px;\">"
                +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 14px; color: #fca5a5; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;\">⚠️ Account Activity Detected</p>"
                +
                "                                <p style=\"margin: 0; font-size: 16px; color: #ffffff; line-height: 1.6;\">Changes were made to your account profile information.</p>"
                +
                "                            </div>" +
                "                            " +
                "                            <!-- Account Details Box -->" +
                "                            <div style=\"background-color: #262626; border-left: 4px solid #dc2626; padding: 20px; margin: 30px 0; border-radius: 6px;\">"
                +
                "                                <p style=\"margin: 0 0 15px 0; font-size: 14px; color: #9ca3af; text-transform: uppercase; letter-spacing: 1px;\">Account Information</p>"
                +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 16px; color: #ffffff;\"><strong>Username:</strong> "
                + username + "</p>" +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 16px; color: #ffffff;\"><strong>Email:</strong> "
                + emailAddress + "</p>" +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 16px; color: #ffffff;\"><strong>Date & Time:</strong> "
                + java.time.LocalDateTime.now()
                        .format(java.time.format.DateTimeFormatter.ofPattern("MMM dd, yyyy 'at' hh:mm a"))
                + "</p>" +
                "                            </div>" +
                "                            " +
                "                            <!-- Changed Fields -->" +
                "                            <div style=\"background-color: #1f2937; padding: 20px; margin: 30px 0; border-radius: 6px;\">"
                +
                "                                <p style=\"margin: 0 0 15px 0; font-size: 14px; color: #9ca3af; text-transform: uppercase; letter-spacing: 1px;\">Information Updated</p>"
                +
                "                                <p style=\"margin: 0; font-size: 16px; color: #d1d5db; line-height: 1.8;\">"
                + changedFields + "</p>" +
                "                            </div>" +
                "                            " +
                "                            <!-- Security Instructions -->" +
                "                            <h3 style=\"margin: 30px 0 15px 0; color: #ffffff; font-size: 20px; font-weight: 600;\">Was This You? 🤔</h3>"
                +
                "                            " +
                "                            <div style=\"background-color: #14532d; border-left: 4px solid #22c55e; padding: 20px; margin: 20px 0; border-radius: 6px;\">"
                +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 16px; color: #86efac; font-weight: 600;\">✅ If this was you:</p>"
                +
                "                                <p style=\"margin: 0; font-size: 14px; color: #d1fae5; line-height: 1.6;\">No further action is needed. Your account is secure, and you can continue enjoying Cinema E-Booking!</p>"
                +
                "                            </div>" +
                "                            " +
                "                            <div style=\"background-color: #7f1d1d; border-left: 4px solid #dc2626; padding: 20px; margin: 20px 0; border-radius: 6px;\">"
                +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 16px; color: #fca5a5; font-weight: 600;\">❌ If this was NOT you:</p>"
                +
                "                                <p style=\"margin: 0 0 15px 0; font-size: 14px; color: #fecaca; line-height: 1.6;\">Someone may have unauthorized access to your account. Please take immediate action:</p>"
                +
                "                                <ul style=\"margin: 0; padding-left: 20px; color: #fecaca; line-height: 1.8;\">"
                +
                "                                    <li style=\"margin-bottom: 8px;\">Change your password immediately</li>"
                +
                "                                    <li style=\"margin-bottom: 8px;\">Review your recent account activity</li>"
                +
                "                                    <li style=\"margin-bottom: 8px;\">Check your payment card information</li>"
                +
                "                                    <li style=\"margin-bottom: 8px;\">Contact our support team</li>" +
                "                                </ul>" +
                "                            </div>" +
                "                            " +
                "                            <!-- Action Button -->" +
                "                            <div style=\"text-align: center; margin-top: 40px;\">" +
                "                                <a href=\"http://localhost:3000\" style=\"display: inline-block; background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 6px rgba(220, 38, 38, 0.3); margin-right: 10px;\">Change Password Now</a>"
                +
                "                                <a href=\"http://localhost:3000\" style=\"display: inline-block; background: #374151; color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);\">View My Profile</a>"
                +
                "                            </div>" +
                "                            " +
                "                            <!-- Security Tips -->" +
                "                            <div style=\"background-color: #1e293b; padding: 20px; margin: 40px 0 0 0; border-radius: 6px;\">"
                +
                "                                <h4 style=\"margin: 0 0 15px 0; color: #ffffff; font-size: 16px; font-weight: 600;\">🛡️ Security Tips:</h4>"
                +
                "                                <ul style=\"margin: 0; padding-left: 20px; color: #cbd5e1; line-height: 1.8; font-size: 14px;\">"
                +
                "                                    <li style=\"margin-bottom: 8px;\">Never share your password with anyone</li>"
                +
                "                                    <li style=\"margin-bottom: 8px;\">Use a strong, unique password</li>"
                +
                "                                    <li style=\"margin-bottom: 8px;\">Be cautious of phishing emails</li>"
                +
                "                                    <li style=\"margin-bottom: 8px;\">Log out from shared devices</li>"
                +
                "                                </ul>" +
                "                            </div>" +
                "                        </td>" +
                "                    </tr>" +
                "                    " +
                "                    <!-- Footer -->" +
                "                    <tr>" +
                "                        <td style=\"background-color: #0a0a0a; padding: 30px 40px; text-align: center; border-top: 1px solid #262626;\">"
                +
                "                            <p style=\"margin: 0 0 10px 0; font-size: 14px; color: #6b7280;\">Need help? Contact us at <a href=\"mailto:CinemaEBook3r@gmail.com\" style=\"color: #dc2626; text-decoration: none;\">CinemaEBook3r@gmail.com</a></p>"
                +
                "                            <p style=\"margin: 0 0 10px 0; font-size: 12px; color: #6b7280;\">This is an automated security notification. Please do not reply to this email.</p>"
                +
                "                            <p style=\"margin: 0; font-size: 12px; color: #4b5563;\">© 2025 Cinema E-Booking. All rights reserved.</p>"
                +
                "                            <div style=\"margin-top: 20px;\">" +
                "                                <p style=\"margin: 0; font-size: 12px; color: #6b7280;\">🔒 Keeping Your Account Safe</p>"
                +
                "                            </div>" +
                "                        </td>" +
                "                    </tr>" +
                "                </table>" +
                "            </td>" +
                "        </tr>" +
                "    </table>" +
                "</body>" +
                "</html>";
    }

    public void sendPasswordResetEmail(String toEmail, String firstName, String resetToken) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail);
        helper.setTo(toEmail);
        helper.setSubject("🔑 Password Reset Request - Cinema E-Booking");

        String htmlContent = buildPasswordResetEmailTemplate(toEmail, firstName, resetToken);
        helper.setText(htmlContent, true);

        mailSender.send(message);
    }

    private String buildPasswordResetEmailTemplate(String emailAddress, String firstName, String resetToken) {
        String resetLink = "http://localhost:3000/reset-password?token=" + resetToken;

        return "<!DOCTYPE html>" +
                "<html lang=\"en\">" +
                "<head>" +
                "    <meta charset=\"UTF-8\">" +
                "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">" +
                "    <title>Password Reset Request</title>" +
                "</head>" +
                "<body style=\"margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0f0f0f;\">"
                +
                "    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background-color: #0f0f0f;\">"
                +
                "        <tr>" +
                "            <td align=\"center\" style=\"padding: 40px 20px;\">" +
                "                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background-color: #1a1a1a; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3); overflow: hidden;\">"
                +
                "                    " +
                "                    <!-- Header with red gradient -->" +
                "                    <tr>" +
                "                        <td style=\"background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); padding: 40px 30px; text-align: center;\">"
                +
                "                            <h1 style=\"margin: 0; color: #ffffff; font-size: 32px; font-weight: bold; text-shadow: 0 2px 4px rgba(0,0,0,0.2);\">🔑 Password Reset</h1>"
                +
                "                        </td>" +
                "                    </tr>" +
                "                    " +
                "                    <!-- Main Content -->" +
                "                    <tr>" +
                "                        <td style=\"padding: 50px 40px; color: #e5e5e5;\">" +
                "                            <h2 style=\"margin: 0 0 20px 0; color: #ffffff; font-size: 28px; font-weight: 600;\">Hello, "
                + firstName + "!</h2>" +
                "                            " +
                "                            <p style=\"margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;\">We received a request to reset your password for your <strong style=\"color: #ffffff;\">Cinema E-Booking</strong> account.</p>"
                +
                "                            " +
                "                            <!-- Account Details Box -->" +
                "                            <div style=\"background-color: #262626; border-left: 4px solid #dc2626; padding: 20px; margin: 30px 0; border-radius: 6px;\">"
                +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 14px; color: #9ca3af; text-transform: uppercase; letter-spacing: 1px;\">Account Email</p>"
                +
                "                                <p style=\"margin: 0; font-size: 18px; color: #ffffff;\">"
                + emailAddress + "</p>" +
                "                            </div>" +
                "                            " +
                "                            <p style=\"margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;\">Click the button below to reset your password. This link will expire in <strong style=\"color: #ffffff;\">1 hour</strong> for security purposes.</p>"
                +
                "                            " +
                "                            <!-- Action Button -->" +
                "                            <div style=\"text-align: center; margin: 40px 0;\">" +
                "                                <a href=\"" + resetLink
                + "\" style=\"display: inline-block; background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 6px rgba(220, 38, 38, 0.3);\">Reset My Password</a>"
                +
                "                            </div>" +
                "                            " +
                "                            <!-- Reset Token Box -->" +
                "                            <div style=\"background-color: #1f2937; padding: 20px; margin: 30px 0; border-radius: 6px;\">"
                +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 14px; color: #9ca3af; text-transform: uppercase; letter-spacing: 1px;\">🔑 Your Reset Token</p>"
                +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 13px; color: #9ca3af;\">Copy this token if the button doesn't work:</p>"
                +
                "                                <div style=\"background-color: #0f172a; padding: 15px; border-radius: 4px; border: 1px solid #334155;\">"
                +
                "                                    <p style=\"margin: 0; font-size: 14px; color: #60a5fa; word-break: break-all; font-family: 'Courier New', monospace;\">"
                + resetToken + "</p>" +
                "                                </div>" +
                "                            </div>" +
                "                            " +
                "                            <!-- Alternative Link -->" +
                "                            <div style=\"background-color: #1f2937; padding: 20px; margin: 30px 0; border-radius: 6px;\">"
                +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 14px; color: #9ca3af;\">Or copy and paste this link into your browser:</p>"
                +
                "                                <p style=\"margin: 0; font-size: 12px; color: #60a5fa; word-break: break-all;\">"
                + resetLink + "</p>" +
                "                            </div>" +
                "                            " +
                "                            <!-- Security Notice -->" +
                "                            <div style=\"background-color: #7f1d1d; border-left: 4px solid #dc2626; padding: 20px; margin: 30px 0; border-radius: 6px;\">"
                +
                "                                <p style=\"margin: 0 0 10px 0; font-size: 16px; color: #fca5a5; font-weight: 600;\">⚠️ Didn't Request This?</p>"
                +
                "                                <p style=\"margin: 0; font-size: 14px; color: #fecaca; line-height: 1.6;\">If you didn't request a password reset, please ignore this email. Your password will remain unchanged. Consider changing your password if you suspect unauthorized access to your account.</p>"
                +
                "                            </div>" +
                "                            " +
                "                            <!-- Security Tips -->" +
                "                            <div style=\"background-color: #1e293b; padding: 20px; margin: 40px 0 0 0; border-radius: 6px;\">"
                +
                "                                <h4 style=\"margin: 0 0 15px 0; color: #ffffff; font-size: 16px; font-weight: 600;\">🛡️ Password Security Tips:</h4>"
                +
                "                                <ul style=\"margin: 0; padding-left: 20px; color: #cbd5e1; line-height: 1.8; font-size: 14px;\">"
                +
                "                                    <li style=\"margin-bottom: 8px;\">Use at least 8 characters</li>" +
                "                                    <li style=\"margin-bottom: 8px;\">Include uppercase and lowercase letters</li>"
                +
                "                                    <li style=\"margin-bottom: 8px;\">Add numbers and special characters</li>"
                +
                "                                    <li style=\"margin-bottom: 8px;\">Don't reuse passwords from other sites</li>"
                +
                "                                </ul>" +
                "                            </div>" +
                "                        </td>" +
                "                    </tr>" +
                "                    " +
                "                    <!-- Footer -->" +
                "                    <tr>" +
                "                        <td style=\"background-color: #0a0a0a; padding: 30px 40px; text-align: center; border-top: 1px solid #262626;\">"
                +
                "                            <p style=\"margin: 0 0 10px 0; font-size: 14px; color: #6b7280;\">Need help? Contact us at <a href=\"mailto:CinemaEBook3r@gmail.com\" style=\"color: #dc2626; text-decoration: none;\">CinemaEBook3r@gmail.com</a></p>"
                +
                "                            <p style=\"margin: 0 0 10px 0; font-size: 12px; color: #6b7280;\">This link expires in 1 hour. Please do not reply to this email.</p>"
                +
                "                            <p style=\"margin: 0; font-size: 12px; color: #4b5563;\">© 2025 Cinema E-Booking. All rights reserved.</p>"
                +
                "                            <div style=\"margin-top: 20px;\">" +
                "                                <p style=\"margin: 0; font-size: 12px; color: #6b7280;\">🔒 Keeping Your Account Safe</p>"
                +
                "                            </div>" +
                "                        </td>" +
                "                    </tr>" +
                "                </table>" +
                "            </td>" +
                "        </tr>" +
                "    </table>" +
                "</body>" +
                "</html>";
    }

    public void sendBookingConfirmationEmail(String toEmail, String firstName, String bookingNumber,
            String orderDetails, BigDecimal orderTotal) throws MessagingException {

        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail);
        helper.setTo(toEmail);
        helper.setSubject("Booking Confirmation - Cinema E-Booking");

        // Build the email content
        String htmlContent = buildBookingConfirmationEmailTemplate(firstName, bookingNumber, orderDetails, orderTotal);
        helper.setText(htmlContent, true);

        mailSender.send(message);
    }

    private String buildBookingConfirmationEmailTemplate(String firstName, String bookingNumber,
            String orderDetails, BigDecimal orderTotal) {
        return "<!DOCTYPE html>" +
                "<html lang=\"en\">" +
                "<head>" +
                "    <meta charset=\"UTF-8\">" +
                "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">" +
                "    <title>Booking Confirmation</title>" +
                "</head>" +
                "<body style=\"margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0f0f0f;\">"
                +
                "    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background-color: #0f0f0f;\">"
                +
                "        <tr>" +
                "            <td align=\"center\" style=\"padding: 40px 20px;\">" +
                "                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background-color: #1a1a1a; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3); overflow: hidden;\">"
                +
                "                    <tr>" +
                "                        <td style=\"background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); padding: 40px 30px; text-align: center;\">"
                +
                "                            <h1 style=\"margin: 0; color: #ffffff; font-size: 32px; font-weight: bold; text-shadow: 0 2px 4px rgba(0,0,0,0.2);\">Booking Confirmed</h1>"
                +
                "                        </td>" +
                "                    </tr>" +
                "                    <tr>" +
                "                        <td style=\"padding: 50px 40px; color: #e5e5e5;\">" +
                "                            <h2 style=\"margin: 0 0 20px 0; color: #ffffff; font-size: 28px; font-weight: 600;\">Hello, "
                + firstName + "!</h2>" +
                "                            <p style=\"margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;\">Your booking has been successfully processed. Here are your booking details:</p>"
                +
                "                            <div style=\"background-color: #262626; border-left: 4px solid #dc2626; padding: 20px; margin: 30px 0; border-radius: 6px;\">"
                +
                "                                <p style=\"margin: 0; font-size: 16px; color: #ffffff;\"><strong>Booking Number:</strong> "
                + bookingNumber + "</p>" +
                "                                <p style=\"margin: 0; font-size: 16px; color: #ffffff;\"><strong>Order Total:</strong> $"
                + String.format("%.2f", orderTotal) + "</p>" +
                "                                <p style=\"margin: 0; font-size: 16px; color: #ffffff;\"><strong>Order Details:</strong> "
                + orderDetails + "</p>" +
                "                            </div>" +
                "                            <div style=\"text-align: center; margin-top: 40px;\">" +
                "                                <a href=\"http://localhost:3000\" style=\"display: inline-block; background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 6px rgba(220, 38, 38, 0.3);\">View My Booking</a>"
                +
                "                            </div>" +
                "                        </td>" +
                "                    </tr>" +
                "                    <tr>" +
                "                        <td style=\"background-color: #0a0a0a; padding: 30px 40px; text-align: center; border-top: 1px solid #262626;\">"
                +
                "                            <p style=\"margin: 0 0 10px 0; font-size: 14px; color: #6b7280;\">Need help? Contact us at <a href=\"mailto:CinemaEBook3r@gmail.com\" style=\"color: #dc2626; text-decoration: none;\">CinemaEBook3r@gmail.com</a></p>"
                +
                "                            <p style=\"margin: 0; font-size: 12px; color: #4b5563;\">© 2025 Cinema E-Booking. All rights reserved.</p>"
                +
                "                        </td>" +
                "                    </tr>" +
                "                </table>" +
                "            </td>" +
                "        </tr>" +
                "    </table>" +
                "</body>" +
                "</html>";
    }

    public void sendPromotionEmail(String toEmail, String promoCode, String promoDescription, String validUntil,
            int discountPercentage)
            throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail);
        helper.setTo(toEmail);
        helper.setSubject("Exclusive Cinema Promotion Just for You!");

        String htmlContent = buildPromotionEmailTemplate(promoCode, promoDescription, validUntil, discountPercentage);
        helper.setText(htmlContent, true);

        mailSender.send(message);
    }

    private String buildPromotionEmailTemplate(String promoCode, String promoDescription, String validUntil,
            int discountPercentage) {
        return "<!DOCTYPE html>" +
                "<html lang=\"en\">" +
                "<head>" +
                "    <meta charset=\"UTF-8\">" +
                "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">" +
                "    <title>Exclusive Promotion</title>" +
                "</head>" +
                "<body style=\"margin:0;padding:0;font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;background-color:#0f0f0f;\">"
                +
                "    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background-color:#0f0f0f;\">"
                +
                "        <tr>" +
                "            <td align=\"center\" style=\"padding:40px 20px;\">" +
                "                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background-color:#1a1a1a;border-radius:12px;box-shadow:0 4px 6px rgba(0,0,0,0.3);overflow:hidden;\">"
                +
                "                    <tr>" +
                "                        <td style=\"background:linear-gradient(135deg,#dc2626 0%,#991b1b 100%);padding:40px 30px;text-align:center;\">"
                +
                "                            <h1 style=\"margin:0;color:#ffffff;font-size:32px;font-weight:bold;text-shadow:0 2px 4px rgba(0,0,0,0.2);\">🎬 Cinema E-Booking Promotion!</h1>"
                +
                "                        </td>" +
                "                    </tr>" +
                "                    <tr>" +
                "                        <td style=\"padding:50px 40px;color:#e5e5e5;\">" +
                "                            <h2 style=\"margin:0 0 20px 0;color:#ffffff;font-size:28px;font-weight:600;\">Hello Movie Lover! 🍿</h2>"
                +
                "                            <p style=\"margin:0 0 20px 0;font-size:16px;line-height:1.6;color:#d1d5db;\">We have an exclusive promotion just for you:</p>"
                +
                "                            <div style=\"background-color:#262626;border-left:4px solid #dc2626;padding:20px;margin:30px 0;border-radius:6px;\">"
                +
                "                                <p style=\"margin:0 0 15px 0;font-size:24px;color:#10b981;font-weight:bold;\">💰 "
                + discountPercentage + "% OFF</p>" +
                "                                <p style=\"margin:0 0 10px 0;font-size:18px;color:#ffffff;\"><strong>Promo Code:</strong> "
                + promoCode + "</p>" +
                "                                <p style=\"margin:0 0 10px 0;font-size:16px;color:#ffffff;\"><strong>Details:</strong> "
                + promoDescription + "</p>" +
                "                                <p style=\"margin:0;font-size:16px;color:#ffffff;\"><strong>Valid Until:</strong> "
                + validUntil + "</p>" +
                "                            </div>" +
                "                            <div style=\"text-align:center;margin-top:40px;\">" +
                "                                <a href=\"http://localhost:3000\" style=\"display:inline-block;background:linear-gradient(135deg,#dc2626 0%,#991b1b 100%);color:#ffffff;text-decoration:none;padding:16px 40px;border-radius:8px;font-size:16px;font-weight:600;box-shadow:0 4px 6px rgba(220,38,38,0.3);transition:all 0.3s ease;\">Redeem Now</a>"
                +
                "                            </div>" +
                "                        </td>" +
                "                    </tr>" +
                "                    <tr>" +
                "                        <td style=\"background-color:#0a0a0a;padding:30px 40px;text-align:center;border-top:1px solid #262626;\">"
                +
                "                            <p style=\"margin:0;font-size:14px;color:#6b7280;\">Need help? Contact us at <a href=\"mailto:CinemaEBook3r@gmail.com\" style=\"color:#dc2626;text-decoration:none;\">CinemaEBook3r@gmail.com</a></p>"
                +
                "                            <p style=\"margin:0;font-size:12px;color:#4b5563;\">© 2025 Cinema E-Booking. All rights reserved.</p>"
                +
                "                        </td>" +
                "                    </tr>" +
                "                </table>" +
                "            </td>" +
                "        </tr>" +
                "    </table>" +
                "</body>" +
                "</html>";
    }

    // Send movie cancellation email with refund information
    public void sendMovieCancellationEmail(User user, String movieTitle, List<Map<String, Object>> bookings, double totalRefund) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true);

        helper.setTo(user.getEmail());
        helper.setSubject("Movie Cancellation - " + movieTitle);
        helper.setText(createMovieCancellationEmailBody(user.getFirstName(), movieTitle, bookings, totalRefund), true);

        mailSender.send(message);
    }

    private String createMovieCancellationEmailBody(String firstName, String movieTitle, List<Map<String, Object>> bookings, double totalRefund) {
        StringBuilder bookingDetails = new StringBuilder();
        
        for (Map<String, Object> booking : bookings) {
            bookingDetails.append(
                "                            <div style=\"background-color:#fee2e2;padding:12px;border-radius:6px;margin-bottom:12px;\">" +
                "                                <p style=\"margin:0;font-size:14px;color:#991b1b;font-weight:600;\">Booking #" + booking.get("bookingId") + "</p>" +
                "                                <p style=\"margin:4px 0 0 0;font-size:14px;color:#7f1d1d;\">Date: " + booking.get("showDate") + " at " + booking.get("showTime") + "</p>" +
                "                                <p style=\"margin:4px 0 0 0;font-size:14px;color:#7f1d1d;\">Seats: " + booking.get("seats") + "</p>" +
                "                                <p style=\"margin:4px 0 0 0;font-size:14px;color:#7f1d1d;font-weight:600;\">Refund: $" + String.format("%.2f", booking.get("refundAmount")) + "</p>" +
                "                            </div>"
            );
        }
        
        return "<!DOCTYPE html>" +
                "<html lang=\"en\">" +
                "<head>" +
                "    <meta charset=\"UTF-8\">" +
                "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">" +
                "    <title>Movie Cancellation Notification</title>" +
                "</head>" +
                "<body style=\"margin:0;padding:0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background-color:#1f2937;\">" +
                "    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color:#1f2937;padding:20px;\">" +
                "        <tr>" +
                "            <td align=\"center\">" +
                "                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color:#111827;border-radius:8px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.3);\">" +
                "                    <tr>" +
                "                        <td style=\"background:linear-gradient(135deg,#dc2626 0%,#991b1b 100%);padding:30px;text-align:center;\">" +
                "                            <h1 style=\"margin:0;color:#ffffff;font-size:28px;font-weight:bold;\">🎬 Cinema E-Booking</h1>" +
                "                        </td>" +
                "                    </tr>" +
                "                    <tr>" +
                "                        <td style=\"padding:40px 30px;color:#e5e7eb;\">" +
                "                            <h2 style=\"margin:0 0 20px 0;color:#ef4444;font-size:24px;\">Movie Showtime Cancelled</h2>" +
                "                            <p style=\"margin:0 0 15px 0;font-size:16px;line-height:1.6;\">Dear " + firstName + ",</p>" +
                "                            <p style=\"margin:0 0 20px 0;font-size:16px;line-height:1.6;\">" +
                "                                We regret to inform you that <strong style=\"color:#fca5a5;\">" + movieTitle + "</strong> has been cancelled by the theater management." +
                "                            </p>" +
                "                            <div style=\"background-color:#1f2937;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #ef4444;\">" +
                "                                <h3 style=\"margin:0 0 15px 0;color:#fca5a5;font-size:18px;\">Your Affected Bookings:</h3>" +
                bookingDetails.toString() +
                "                            </div>" +
                "                            <div style=\"background-color:#065f46;padding:20px;border-radius:8px;margin:20px 0;text-align:center;\">" +
                "                                <p style=\"margin:0 0 10px 0;font-size:16px;color:#d1fae5;\">Total Refund Amount:</p>" +
                "                                <p style=\"margin:0;font-size:32px;font-weight:bold;color:#10b981;\">$" + String.format("%.2f", totalRefund) + "</p>" +
                "                            </div>" +
                "                            <p style=\"margin:20px 0;font-size:16px;line-height:1.6;\">" +
                "                                Your refund is being processed and will be credited back to your original payment method within 5-7 business days." +
                "                            </p>" +
                "                            <p style=\"margin:20px 0;font-size:16px;line-height:1.6;\">" +
                "                                We sincerely apologize for any inconvenience this may cause. We hope to see you at another show soon!" +
                "                            </p>" +
                "                            <div style=\"text-align:center;margin:30px 0;\">" +
                "                                <a href=\"http://localhost:3000\" style=\"display:inline-block;background:linear-gradient(135deg,#dc2626 0%,#991b1b 100%);color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:6px;font-weight:600;font-size:16px;\">Browse Other Movies</a>" +
                "                            </div>" +
                "                            <p style=\"margin:25px 0 0 0;font-size:14px;color:#9ca3af;line-height:1.6;\">" +
                "                                If you have any questions or concerns, please don't hesitate to contact our customer support." +
                "                            </p>" +
                "                        </td>" +
                "                    </tr>" +
                "                    <tr>" +
                "                        <td style=\"background-color:#0f172a;padding:20px;text-align:center;\">" +
                "                            <p style=\"margin:0;font-size:12px;color:#4b5563;\">© 2025 Cinema E-Booking. All rights reserved.</p>" +
                "                        </td>" +
                "                    </tr>" +
                "                </table>" +
                "            </td>" +
                "        </tr>" +
                "    </table>" +
                "</body>" +
                "</html>";
    }

}
