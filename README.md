# Support Ticket System

A complete full-stack support ticket management system with AI-powered classification built with Django, React, and local Ollama LLM integration.

## Features

- **Ticket Management**: Create, read, and update support tickets
- **AI Classification**: Automatic ticket classification using local Ollama LLM (category and priority)
- **Advanced Filtering**: Filter tickets by category, priority, status, and search text (title/description)
- **Real-time Statistics**: Dashboard with aggregated ticket statistics
- **Responsive UI**: Clean, minimal React frontend with responsive design
- **Graceful Degradation**: System works even if Ollama is unavailable

## Tech Stack

**Backend:**
- Django 4.2
- Django REST Framework
- PostgreSQL 15
- Python requests library for Ollama API calls

**Frontend:**
- React 18
- Axios for HTTP requests
- CSS 3 (flexbox, grid)

**Infrastructure:**
- Docker & Docker Compose
- Ollama (local LLM at port 11434)

**LLM:**
- Ollama running locally
- Model: llama3 (or any available model)

## Prerequisites

1. **Docker & Docker Compose** - Install Docker Desktop or Docker Engine + Docker Compose
2. **Ollama** - Install and run locally on your machine
   - Download from https://ollama.ai/
   - Run: `ollama run llama3` (or your preferred model)
   - Ollama will run on `http://localhost:11434`

## Quick Start

### 1. Clone or navigate to the project directory

```bash
cd "support-ticket-system"
```

### 2. Make sure Ollama is running

```bash
# In a separate terminal/window
ollama run llama3
```

### 3. Start the full stack

```bash
docker-compose up --build
```

This command will:
- Create and start PostgreSQL database
- Run Django migrations automatically
- Load sample ticket data
- Start Django REST backend on port 8000
- Start React frontend on port 3000

### 4. Access the application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Django Admin**: http://localhost:8000/admin (user: admin, password: admin)

## API Endpoints

### Tickets

**Get all tickets (with filters):**
```
GET /api/tickets/?category=&priority=&status=&search=
```

Parameters:
- `category`: billing | technical | account | general
- `priority`: low | medium | high | critical
- `status`: open | in_progress | resolved | closed
- `search`: Search in title and description

**Create ticket:**
```
POST /api/tickets/
{
  "title": "string",
  "description": "string",
  "category": "string",
  "priority": "string"
}
```

**Update ticket status:**
```
PATCH /api/tickets/{id}/
{
  "status": "string"
}
```

### AI Classification

**Classify ticket description:**
```
POST /api/tickets/classify/
{
  "description": "string"
}

Response:
{
  "suggested_category": "string",
  "suggested_priority": "string"
}
```

Returns empty strings if Ollama is unavailable (graceful fallback).

### Statistics

**Get dashboard statistics:**
```
GET /api/tickets/stats/

Response:
{
  "total_tickets": integer,
  "open_tickets": integer,
  "avg_tickets_per_day": float,
  "priority_breakdown": {
    "low": integer,
    "medium": integer,
    "high": integer,
    "critical": integer
  },
  "category_breakdown": {
    "billing": integer,
    "technical": integer,
    "account": integer,
    "general": integer
  }
}
```

## Project Structure

```
support-ticket-system/
├── backend/
│   ├── support_backend/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── tickets/
│   │       ├── models.py
│   │       ├── serializers.py
│   │       ├── views.py
│   │       ├── urls.py
│   │       └── migrations/
│   ├── manage.py
│   ├── requirements.txt
│   ├── init.sql
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── App.jsx
│   │   │   ├── TicketForm.jsx
│   │   │   ├── TicketList.jsx
│   │   │   └── StatsDashboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── index.js
│   │   └── *.css
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Troubleshooting

### Port Already in Use

If ports 3000, 5432, or 8000 are already in use:

1. Find the process using the port:
   ```bash
   # On Windows (PowerShell)
   netstat -ano | findstr :8000
   ```

2. Kill the process or change the port in `docker-compose.yml`

### Ollama Connection Error

If you see "Ollama API connection error" in logs:

1. Make sure Ollama is running: `ollama run llama3`
2. Test the connection: `curl http://localhost:11434/api/tags`
3. The system will still work but won't classify tickets

### Database Connection Error

Make sure the database is healthy:
```bash
docker-compose logs db
```

If needed, reset the database:
```bash
docker-compose down -v
docker-compose up --build
```

## Sample Data

The system comes pre-loaded with 4 sample tickets:
1. **Payment Failed** - Billing/High/Open
2. **Login Issue** - Account/Medium/Open
3. **Dashboard Crash** - Technical/Critical/In Progress
4. **General Question** - General/Low/Resolved

## Development

### Backend Development

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py runserver
```

### Frontend Development

```bash
cd frontend
npm install
npm start
```

## Production Deployment

For production deployment:

1. Update `DEBUG=False` in backend settings
2. Set strong `SECRET_KEY` in Django settings
3. Use environment variables for sensitive data
4. Configure CORS appropriately
5. Use production WSGI server (gunicorn is included)
6. Set up HTTPS/SSL

## API Response Examples

### Get Tickets
```json
[
  {
    "id": 1,
    "title": "Payment Failed",
    "description": "My payment for the subscription failed...",
    "category": "billing",
    "priority": "high",
    "status": "open",
    "created_at": "2026-02-15T10:30:00Z"
  }
]
```

### Classify Description
```json
{
  "suggested_category": "billing",
  "suggested_priority": "high"
}
```

### Statistics
```json
{
  "total_tickets": 4,
  "open_tickets": 2,
  "avg_tickets_per_day": 0.8,
  "priority_breakdown": {
    "low": 1,
    "medium": 1,
    "high": 1,
    "critical": 1
  },
  "category_breakdown": {
    "billing": 1,
    "technical": 1,
    "account": 1,
    "general": 1
  }
}
```

## License

This project is provided as-is for educational and development purposes.

## Support

For issues or questions, please check the logs:

```bash
# Backend logs
docker-compose logs backend

# Frontend logs
docker-compose logs frontend

# Database logs
docker-compose logs db
```

---

**Happy ticketing!** 🎫
