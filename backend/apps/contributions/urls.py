from django.urls import path

from . import views as v

urlpatterns = [
    path("campaigns/<uuid:public_id>/contributions/", v.CreateContribution.as_view()),
    path("me/contributions/", v.MyContributions.as_view()),
    path("contributions/<uuid:public_id>/confirm/", v.ConfirmContribution.as_view()),
    path("contributions/<uuid:public_id>/cancel/", v.CancelContribution.as_view()),
    path("contributions/<uuid:public_id>/receipt/", v.Receipt.as_view()),
]
