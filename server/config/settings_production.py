"""
Production settings for Smash API.
Extends base settings.py — set DJANGO_SETTINGS_MODULE=config.settings_production
"""

from .settings import *  # noqa: F401, F403
import dj_database_url

# Security
DEBUG = False
SECRET_KEY = config('SECRET_KEY')
ALLOWED_HOSTS = config('ALLOWED_HOSTS', cast=Csv())

# Database — PostgreSQL via Supabase (DATABASE_URL env var)
DATABASES = {
    'default': dj_database_url.config(
        default=config('DATABASE_URL'),
        conn_max_age=600,
        ssl_require=True,
    )
}

# Supabase Storage (S3-compatible)
DEFAULT_FILE_STORAGE = 'storages.backends.s3boto3.S3Boto3Storage'

AWS_ACCESS_KEY_ID = config('SUPABASE_S3_KEY_ID')
AWS_SECRET_ACCESS_KEY = config('SUPABASE_S3_SECRET')
AWS_STORAGE_BUCKET_NAME = config('SUPABASE_BUCKET', default='smash-media')
AWS_S3_ENDPOINT_URL = config('SUPABASE_S3_ENDPOINT')  # https://<project-ref>.supabase.co/storage/v1/s3
AWS_S3_REGION_NAME = config('SUPABASE_REGION', default='us-east-1')
AWS_DEFAULT_ACL = 'public-read'
AWS_S3_FILE_OVERWRITE = False
AWS_QUERYSTRING_AUTH = False  # Public URLs without signatures

MEDIA_URL = f"{AWS_S3_ENDPOINT_URL}/object/public/{AWS_STORAGE_BUCKET_NAME}/"

# Static files — WhiteNoise serves them from the Django process
STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'
STATIC_ROOT = BASE_DIR / 'staticfiles'

# Add WhiteNoise middleware right after SecurityMiddleware
MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
] + MIDDLEWARE[1:]  # type: ignore[name-defined]

# CORS for production frontend
CORS_ALLOWED_ORIGINS = config('CORS_ALLOWED_ORIGINS', cast=Csv())

# Security headers
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True

# Logging
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'console': {'class': 'logging.StreamHandler'},
    },
    'root': {
        'handlers': ['console'],
        'level': 'INFO',
    },
}
