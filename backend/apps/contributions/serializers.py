from rest_framework import serializers

from .models import Contribution
from .providers import SIMULATION_LABEL


class ContributionSerializer(serializers.ModelSerializer):
    """Contributor-facing view. Used for confirmations, history and receipts."""

    simulation_notice = serializers.SerializerMethodField()
    campaign = serializers.UUIDField(source="campaign.public_id", read_only=True)
    campaign_title = serializers.CharField(source="campaign.title", read_only=True)

    class Meta:
        model = Contribution
        fields = ["public_id", "campaign", "campaign_title", "amount", "currency", "status", "is_simulation",
                  "created_at", "settled_at", "simulation_notice"]
        read_only_fields = fields

    def get_simulation_notice(self, obj):
        return SIMULATION_LABEL


class ReceiptSerializer(ContributionSerializer):
    reference = serializers.CharField(source="provider_reference", read_only=True)
    provider = serializers.CharField(read_only=True)
    note = serializers.SerializerMethodField()

    class Meta(ContributionSerializer.Meta):
        fields = ContributionSerializer.Meta.fields + ["reference", "provider", "note"]
        read_only_fields = fields

    def get_note(self, obj):
        return "This is a simulated record. No funds were collected, transferred or raised."
