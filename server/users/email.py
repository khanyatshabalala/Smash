"""
Email sending utilities using Resend.
Falls back to console output in development (DEBUG=True).
"""
import secrets
from decouple import config


def _send(to: str, subject: str, html: str) -> bool:
    """Send an email. Uses Resend in prod, prints to console in dev."""
    debug = config('DEBUG', default=True, cast=bool)

    if debug or not config('RESEND_API_KEY', default=''):
        print(f"\n{'='*50}")
        print(f"EMAIL TO: {to}")
        print(f"SUBJECT: {subject}")
        print(f"BODY (HTML stripped): {html[:300]}")
        print('='*50)
        return True

    import resend
    resend.api_key = config('RESEND_API_KEY')

    try:
        resend.Emails.send({
            'from': config('EMAIL_FROM', default='Smash <noreply@yourdomain.com>'),
            'to': [to],
            'subject': subject,
            'html': html,
        })
        return True
    except Exception as e:
        print(f"Email send error: {e}")
        return False


def generate_token() -> str:
    return secrets.token_urlsafe(32)


def send_verification_email(user, token: str, frontend_url: str) -> bool:
    verify_url = f"{frontend_url}/verify-email?token={token}"
    html = f"""
    <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #030213;">Welcome to Smash, {user.first_name}! 🎉</h2>
      <p>Click the button below to verify your email address.</p>
      <a href="{verify_url}"
         style="display:inline-block;background:#030213;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">
        Verify Email
      </a>
      <p style="color:#888;font-size:12px;margin-top:24px;">Link expires in 24 hours. If you didn't sign up, ignore this email.</p>
    </div>
    """
    return _send(user.email, "Verify your Smash account", html)


def send_password_reset_email(user, token: str, frontend_url: str) -> bool:
    reset_url = f"{frontend_url}/reset-password?token={token}"
    html = f"""
    <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #030213;">Reset your Smash password</h2>
      <p>Hi {user.first_name}, click the button below to set a new password.</p>
      <a href="{reset_url}"
         style="display:inline-block;background:#030213;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">
        Reset Password
      </a>
      <p style="color:#888;font-size:12px;margin-top:24px;">Link expires in 1 hour. If you didn't request this, ignore this email.</p>
    </div>
    """
    return _send(user.email, "Reset your Smash password", html)
