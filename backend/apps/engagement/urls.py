from django.urls import path

from . import views as v

urlpatterns = [
    path("campaigns/<uuid:public_id>/updates/", v.PublicUpdates.as_view()),
    path("me/campaigns/<uuid:public_id>/updates/", v.OwnerUpdates.as_view()),
    path("me/notifications/", v.MyNotifications.as_view()),
    path("campaigns/<uuid:public_id>/report/", v.CreateReport.as_view()),
    path("moderation/reports/", v.ReportQueue.as_view()),
    path("moderation/reports/<uuid:public_id>/resolve/", v.ResolveReport.as_view()),
]
