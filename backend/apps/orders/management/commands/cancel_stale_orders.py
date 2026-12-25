from django.core.management.base import BaseCommand

from apps.orders.services import cancel_stale


class Command(BaseCommand):
    help = "Cancel orders left unpaid for too long and put their stock back. Run it from cron."

    def handle(self, *args, **options):
        self.stdout.write(f"{cancel_stale()} order(s) cancelled")
