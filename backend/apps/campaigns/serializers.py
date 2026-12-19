from rest_framework import serializers

from .models import Campaign, CampaignReview, Category


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["slug", "name_ar", "name_fr", "name_en", "requires_no_equity_notice"]


class CampaignWriteSerializer(serializers.ModelSerializer):
    category = serializers.SlugRelatedField(slug_field="slug", queryset=Category.objects.all())

    class Meta:
        model = Campaign
        fields = ["public_id", "title", "summary", "description", "category", "wilaya_code",
                  "goal_amount", "currency", "no_equity_acknowledged", "status"]
        read_only_fields = ["public_id", "currency", "status"]


class ReviewPublicSerializer(serializers.ModelSerializer):
    class Meta:
        model = CampaignReview
        fields = ["decision", "notes", "created_at"]


class CampaignPublicSerializer(serializers.ModelSerializer):
    """Public shape: no owner identity, no review notes. Simulation notice always present."""

    category = serializers.SlugRelatedField(slug_field="slug", read_only=True)
    verification_checks = serializers.SerializerMethodField()
    raised_amount = serializers.SerializerMethodField()
    simulation_notice = serializers.SerializerMethodField()

    class Meta:
        model = Campaign
        fields = ["public_id", "title", "summary", "description", "category", "wilaya_code", "goal_amount",
                  "currency", "status", "verification_checks", "raised_amount", "contribution_count", "raised_label", "simulation_notice"]

    def get_verification_checks(self, obj):
        last = obj.reviews.filter(decision="approve").first()
        return last.checks_performed if last else []

    contribution_count = serializers.SerializerMethodField()
    raised_label = serializers.SerializerMethodField()

    def _totals(self, obj):
        from apps.contributions.services import campaign_totals
        return campaign_totals(obj)

    def get_raised_amount(self, obj):
        return str(self._totals(obj)["amount"])  # simulated total, Decimal string

    def get_contribution_count(self, obj):
        return self._totals(obj)["count"]

    def get_raised_label(self, obj):
        return "Simulation — no real money"

    def get_simulation_notice(self, obj):
        return "Simulation — no real money"


class CampaignOwnerSerializer(CampaignWriteSerializer):
    reviews = ReviewPublicSerializer(many=True, read_only=True)

    class Meta(CampaignWriteSerializer.Meta):
        fields = CampaignWriteSerializer.Meta.fields + ["reviews", "created_at"]
        read_only_fields = CampaignWriteSerializer.Meta.read_only_fields + ["reviews", "created_at"]


class ReviewInputSerializer(serializers.Serializer):
    notes = serializers.CharField()
    checks_performed = serializers.ListField(child=serializers.CharField(max_length=100), required=False)
