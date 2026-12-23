from django.urls import path

from . import views

urlpatterns = [
    path("privacy/cookie-consent/", views.CookieConsentView.as_view()),
    path("me/privacy/", views.MyPrivacyView.as_view()),
    path("me/privacy/requests/", views.PrivacyRequests.as_view()),
    path("me/privacy/export/", views.ExportView.as_view()),
]
