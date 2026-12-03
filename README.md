# HermIn Site

A Django website with a portfolio, services, about, and contact pages.

## Local setup

1. Create and activate a virtual environment.
2. Install dependencies with `pip install -r requirements.txt`.
3. Set `DJANGO_SECRET_KEY` to a private value before deployment.
4. Configure `DJANGO_ALLOWED_HOSTS` as a comma-separated list of hostnames.
5. Set `DJANGO_DEBUG=False` in production.
6. Run `python manage.py migrate` and `python manage.py runserver`.

The local SQLite database, uploaded media, environment files, and local
virtual environments are excluded from Git. Keep private keys and production
configuration in environment variables, not in the repository.
