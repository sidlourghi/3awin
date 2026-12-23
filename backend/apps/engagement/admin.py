from django.contrib import admin

from .models import CampaignUpdate, Notification, Report

admin.site.register(CampaignUpdate)
admin.site.register(Notification)


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ("created_at", "campaign", "reason", "status")
    list_filter = ("status", "reason")
    readonly_fields = ("campaign", "reporter", "reason", "details", "created_at")
