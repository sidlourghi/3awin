from django.contrib import admin
from django.urls import include, path

from . import health
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

handler404 = "config.health.json_404"
handler500 = "config.health.json_500"

urlpatterns = [
    path("healthz", health.healthz),
    path("readyz", health.readyz),
    path("admin/", admin.site.urls),
    path("api/v1/", include("apps.accounts.urls")),
    path("api/v1/", include("apps.campaigns.urls")),
    path("api/v1/", include("apps.verification.urls")),
    path("api/v1/", include("apps.contributions.urls")),
    path("api/v1/", include("apps.privacy.urls")),
    path("api/v1/", include("apps.engagement.urls")),
    path("api/v1/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/v1/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
]
