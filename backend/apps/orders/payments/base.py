from abc import ABC, abstractmethod


class PaymentGateway(ABC):
    """What checkout needs from a bank. A real gateway is one more subclass plus the PAYMENT_GATEWAY setting."""

    @abstractmethod
    def start(self, order) -> str:
        """Open a payment for the order and return the address to send the buyer to."""

    @abstractmethod
    def verify(self, order, data) -> bool:
        """Say whether the payment described by the callback data really went through."""
