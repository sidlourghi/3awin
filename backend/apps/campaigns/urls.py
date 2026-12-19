from django.urls import path

from . import views as v

urlpatterns = [
    path("categories/", v.CategoryList.as_view()),
    path("campaigns/", v.PublicCampaignList.as_view()),
    path("campaigns/<uuid:public_id>/", v.PublicCampaignDetail.as_view()),
    path("me/campaigns/", v.MyCampaigns.as_view()),
    path("me/campaigns/<uuid:public_id>/", v.MyCampaignDetail.as_view()),
    path("me/campaigns/<uuid:public_id>/submit/", v.SubmitView.as_view()),
    path("me/campaigns/<uuid:public_id>/cancel/", v.CancelView.as_view()),
    path("me/campaigns/<uuid:public_id>/launch/", v.LaunchView.as_view()),
    path("moderation/campaigns/", v.ReviewQueue.as_view()),
    path("moderation/campaigns/<uuid:public_id>/", v.ModerationDetail.as_view()),
    path("moderation/campaigns/<uuid:public_id>/documents/", v.ModerationDocuments.as_view()),
    path("moderation/campaigns/<uuid:public_id>/approve/", v.ApproveView.as_view()),
    path("moderation/campaigns/<uuid:public_id>/reject/", v.RejectView.as_view()),
    path("moderation/campaigns/<uuid:public_id>/request-changes/", v.RequestChangesView.as_view()),
    path("moderation/campaigns/<uuid:public_id>/suspend/", v.SuspendView.as_view()),
]
