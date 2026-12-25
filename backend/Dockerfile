FROM python:3.13-slim
WORKDIR /app
ENV PYTHONUNBUFFERED=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN DJANGO_SECRET_KEY=build python manage.py collectstatic --noinput \
    && useradd --create-home app && mkdir -p media && chown -R app media
USER app
CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py seed && exec gunicorn config.wsgi --bind 0.0.0.0:8000 --workers 3"]
