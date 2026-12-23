from django.urls import path

from . import views

urlpatterns = [
    path("me/campaigns/<uuid:public_id>/documents/", views.CampaignDocuments.as_view()),
    path("documents/<uuid:public_id>/download/", views.DocumentDownload.as_view()),
]
