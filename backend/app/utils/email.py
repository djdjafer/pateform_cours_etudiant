import smtplib
from email.message import EmailMessage

from app.config import settings


def send_email(to_email: str, subject: str, body: str) -> bool:
    """Send an email via SMTP. Returns True on success, False otherwise.

    In development mode without SMTP credentials, the message is only
    simulated (printed) so that registration/validation never blocks
    waiting for an SMTP server that may not be running.
    """
    msg = EmailMessage()
    msg["From"] = settings.SMTP_USER
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(body)

    if settings.DEBUG and not settings.SMTP_USER:
        print(f"[SIMULATED EMAIL] To: {to_email}\nSubject: {subject}\nBody: {body}\n")
        return True

    try:
        with smtplib.SMTP(
            settings.SMTP_HOST, settings.SMTP_PORT, timeout=10
        ) as server:
            server.starttls()
            if settings.SMTP_USER and settings.SMTP_PASSWORD:
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
        return True
    except Exception:
        if settings.DEBUG:
            print(f"[SIMULATED EMAIL] To: {to_email}\nSubject: {subject}\nBody: {body}\n")
        return False


def send_validation_notification_admin(user_email: str, user_name: str):
    """Notify the admin that a new registration is pending."""
    subject = f"[IA Platform] New pending registration: {user_name}"
    body = f"""
Hello,

A new user has registered on the IA pedagogical platform:
- Name: {user_name}
- Email: {user_email}

Please log in to the admin panel to validate or refuse this registration.

Best regards,
IA Pedagogical Platform
    """
    send_email(settings.ADMIN_EMAIL, subject, body)


def send_validation_confirmation_student(user_email: str, user_name: str):
    """Confirm to the student that their registration has been validated."""
    subject = "[IA Platform] Your registration has been validated"
    body = f"""
Hello {user_name},

Your registration on the IA pedagogical platform has been validated by the administrator.
You can now log in and access the course content.

Best regards,
The pedagogical team
    """
    send_email(user_email, subject, body)