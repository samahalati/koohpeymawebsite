from django.conf import settings
from django.core.checks import Warning, register


@register
def real_gateway(**_):
    """With the sandbox the buyer chooses how the payment ends. The owner of an open shop must know it."""
    if settings.DEBUG or not settings.PAYMENT_GATEWAY.endswith("SandboxGateway"):
        return []
    return [
        Warning(
            "PAYMENT_GATEWAY is the sandbox: anyone can mark an order as paid without paying.",
            hint="Fine for a preview. Before the shop opens, set it to the gateway of a real bank.",
            id="orders.W001",
        )
    ]
