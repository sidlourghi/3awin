from django.contrib import admin
from django.utils import timezone

from apps.audit.models import record

from .models import ConsentRecord, PrivacyRequest


@admin.register(PrivacyRequest)
class PrivacyRequestAdmin(admin.ModelAdmin):
    """Staff workflow for data requests. Status changes are audited."""

    list_display = ("created_at", "user", "type", "status")
    list_filter = ("type", "status")
    readonly_fields = ("user", "type", "details", "created_at", "resolved_at", "public_id")

    def save_model(self, request, obj, form, change):
        if obj.status in ("completed", "rejected") and not obj.resolved_at:
            obj.resolved_at = timezone.now()
        super().save_model(request, obj, form, change)
        record(request.user, f"privacy.request_{obj.status}", obj, type=obj.type)


@admin.register(ConsentRecord)
class ConsentRecordAdmin(admin.ModelAdmin):
    list_display = ("created_at", "user", "purpose", "granted", "version")
    list_filter = ("purpose", "granted")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
