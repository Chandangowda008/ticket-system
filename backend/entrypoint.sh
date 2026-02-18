#!/bin/bash
set -e

echo "Running Django migrations..."
python manage.py migrate

echo "Creating superuser (if it doesn't exist)..."
python manage.py shell <<END
from django.contrib.auth.models import User
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin')
    print("Admin user created")
else:
    print("Admin user already exists")
END

echo "Seeding sample data..."
python manage.py shell <<END
from support_backend.tickets.models import Ticket
from django.utils import timezone
from datetime import timedelta

# Clear existing tickets
Ticket.objects.all().delete()

# Insert sample tickets
tickets = [
    {
        'title': 'Payment Failed',
        'description': 'My payment for the subscription failed multiple times. I was charged twice but the subscription did not activate. Please refund the duplicate charge and activate my subscription immediately.',
        'category': 'billing',
        'priority': 'high',
        'status': 'open',
        'created_at': timezone.now() - timedelta(days=3)
    },
    {
        'title': 'Login Issue',
        'description': 'I cannot log into my account. I receive an error "Invalid credentials" even though I have reset my password twice. Please help me regain access to my account.',
        'category': 'account',
        'priority': 'medium',
        'status': 'open',
        'created_at': timezone.now() - timedelta(days=2)
    },
    {
        'title': 'Dashboard Crash',
        'description': 'The dashboard crashes every time I try to view the reports section. It shows a 500 error and prevents me from accessing critical business data.',
        'category': 'technical',
        'priority': 'critical',
        'status': 'in_progress',
        'created_at': timezone.now() - timedelta(days=1)
    },
    {
        'title': 'General Question',
        'description': 'I would like to know if your API supports batch operations for updating multiple records at once. Can someone provide documentation or examples?',
        'category': 'general',
        'priority': 'low',
        'status': 'resolved',
        'created_at': timezone.now() - timedelta(days=5)
    },
]

for ticket_data in tickets:
    Ticket.objects.create(**ticket_data)
    print(f"Created ticket: {ticket_data['title']}")

print("Sample data seeded successfully!")
END

echo "Starting Gunicorn server..."
exec gunicorn --bind 0.0.0.0:8000 --workers 4 --timeout 30 support_backend.wsgi:application
