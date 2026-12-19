from .models import ConsentRecord


def record_consent(user, purpose: str, granted: bool, version: str) -> ConsentRecord:
    return ConsentRecord.objects.create(user=user if getattr(user, "is_authenticated", False) else None,
                                        purpose=purpose, granted=granted, version=version[:40])


def current_marketing_consent(user) -> bool:
    last = ConsentRecord.objects.filter(user=user, purpose="marketing").first()  # ordered newest first
    return bool(last and last.granted)


def export_user_data(user) -> dict:
    """Everything we hold about the user, excluding other people's data and private file contents."""
    from apps.campaigns.models import Campaign
    from apps.contributions.models import Contribution
    return {
        "profile": {"email": user.email, "full_name": user.full_name, "preferred_language": user.preferred_language,
                    "role": user.role, "email_verified": user.email_verified, "joined": user.date_joined.isoformat()},
        "campaigns": [{"id": str(c.public_id), "title": c.title, "status": c.status, "created_at": c.created_at.isoformat(),
                       "documents": [{"id": str(d.public_id), "type": d.doc_type, "size": d.size} for d in c.documents.all()]}
                      for c in Campaign.objects.filter(owner=user).prefetch_related("documents")],
        "contributions": [{"id": str(c.public_id), "campaign": str(c.campaign.public_id), "amount": str(c.amount),
                           "currency": c.currency, "status": c.status, "simulation": True, "created_at": c.created_at.isoformat()}
                          for c in Contribution.objects.filter(contributor=user).select_related("campaign")],
        "consents": [{"purpose": r.purpose, "granted": r.granted, "version": r.version, "at": r.created_at.isoformat()}
                     for r in ConsentRecord.objects.filter(user=user)],
        "privacy_requests": [{"id": str(r.public_id), "type": r.type, "status": r.status, "created_at": r.created_at.isoformat()}
                             for r in user.privacy_requests.all()],
        "note": "Simulation — no real money. Contribution records are simulated.",
    }
