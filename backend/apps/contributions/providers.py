"""Payment provider abstraction.

Only `SandboxProvider` exists. It never contacts any external service and moves no money.
A real provider may be added only after written legal/banking approval AND the launch checklist
is signed off; `get_provider` refuses everything but the sandbox while real payments are disabled.
"""
import secrets
from abc import ABC, abstractmethod
from dataclasses import dataclass

from django.conf import settings

SIMULATION_LABEL = "Simulation — no real money"


@dataclass(frozen=True)
class ProviderIntent:
    reference: str


class PaymentProvider(ABC):
    name: str
    is_simulation: bool

    @abstractmethod
    def create_intent(self, *, amount, currency: str) -> ProviderIntent:
        """Create a payment intent and return the provider's unique reference."""

    @abstractmethod
    def resolve(self, *, reference: str, outcome: str) -> str:
        """Return the final status ('succeeded' or 'failed') for a confirmation outcome."""


class SandboxProvider(PaymentProvider):
    name = "sandbox"
    is_simulation = True

    def create_intent(self, *, amount, currency):
        return ProviderIntent(reference=f"sbx_{secrets.token_urlsafe(16)}")

    def resolve(self, *, reference, outcome):
        if outcome not in ("success", "failure"):
            raise ValueError("outcome must be 'success' or 'failure'")
        return "succeeded" if outcome == "success" else "failed"


_PROVIDERS = {"sandbox": SandboxProvider}


def get_provider(name: str = "sandbox") -> PaymentProvider:
    if settings.REAL_PAYMENTS_ENABLED or name != "sandbox":
        raise RuntimeError("Only the sandbox payment provider is available; real payments are disabled.")
    return _PROVIDERS[name]()
