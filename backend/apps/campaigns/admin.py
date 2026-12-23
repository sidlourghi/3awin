from django.contrib import admin

from .models import Campaign, CampaignReview, Category

admin.site.register(Category)


class ReviewInline(admin.TabularInline):
    model = CampaignReview
    extra = 0
    can_delete = False
    readonly_fields = ("reviewer", "decision", "notes", "checks_performed", "created_at")

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Campaign)
class CampaignAdmin(admin.ModelAdmin):
    """Status is read-only here: decisions go through the audited review service/API."""

    list_display = ("title", "owner", "status", "category", "created_at")
    list_filter = ("status", "category")
    readonly_fields = ("status", "owner", "public_id", "submitted_at")
    inlines = [ReviewInline]
