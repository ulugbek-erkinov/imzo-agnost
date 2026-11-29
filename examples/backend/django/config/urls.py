from django.urls import path, re_path

from signin import views

urlpatterns = [
    re_path(r"^frontend/(?P<rest>.+)$", views.frontend),
    path("api/auth/login", views.login),
    path("api/auth/mobile", views.mobile),
    path("api/documents/verify", views.verify),
    path("api/health", views.health),
]
