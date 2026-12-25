from .base import PaymentGateway


class SandboxGateway(PaymentGateway):
    """No money moves: the site's own page asks how the pretend payment should end."""

    def start(self, order):
        return f"/pay/{order.code}"

    def verify(self, order, data):
        return data.get("outcome") == "success"
