from django.core.management.base import BaseCommand

from apps.orders import samples


class Command(BaseCommand):
    help = "Fill the panel with clearly marked sample orders and messages. --remove takes them away again."

    def add_arguments(self, parser):
        parser.add_argument("--remove", action="store_true")

    def handle(self, *args, remove, **options):
        if remove:
            samples.remove()
            self.stdout.write(self.style.SUCCESS("Sample orders removed."))
        else:
            self.stdout.write(self.style.SUCCESS(f"{samples.create()} sample orders added."))
