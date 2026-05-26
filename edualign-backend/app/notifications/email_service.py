import logging
from app.config import settings
logger = logging.getLogger(__name__)

class EmailService:
    async def send(self, to: str, subject: str, body: str, html: bool = False) -> bool:
        if not settings.EMAIL_ENABLED:
            logger.info(f"[EMAIL MOCK] To:{to} | Subject:{subject} | Body:{body[:80]}")
            return True
        try:
            import smtplib
            from email.mime.text import MIMEText
            from email.mime.multipart import MIMEMultipart
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = settings.SMTP_USER
            msg["To"] = to
            msg.attach(MIMEText(body, "html" if html else "plain"))
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as s:
                s.starttls()
                s.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                s.sendmail(settings.SMTP_USER, to, msg.as_string())
            return True
        except Exception as e:
            logger.error(f"Email failed: {e}")
            return False

    async def send_interview_reminder(self, to, name, scheduled_at, link):
        return await self.send(to, "Interview Reminder", f"Hi {name}, interview at {scheduled_at}. Link: {link}")

    async def send_welcome(self, to, name, role):
        return await self.send(to, "Welcome to EduAlign AI", f"Hi {name}, welcome as {role}!")
