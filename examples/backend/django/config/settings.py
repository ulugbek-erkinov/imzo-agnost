"""Minimal settings for the ImzoKit Django example. Add sessions/auth as your app needs."""

import os

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "dev-only-change-me")
DEBUG = os.environ.get("DJANGO_DEBUG", "1") == "1"
ALLOWED_HOSTS = os.environ.get("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
ROOT_URLCONF = "config.urls"
INSTALLED_APPS = ["signin"]
MIDDLEWARE = ["django.middleware.common.CommonMiddleware"]
DATA_UPLOAD_MAX_MEMORY_SIZE = 15 * 1024 * 1024  # signed documents can be large
USE_TZ = True

IMZO_SERVER_URL = os.environ.get("IMZO_SERVER_URL", "http://127.0.0.1:8080")
IMZO_HOST = os.environ.get("IMZO_HOST", "localhost")  # your domain, as registered for your API key
