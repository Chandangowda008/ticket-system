from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count, Q, F
from django.utils import timezone
from datetime import timedelta
import requests
import json
import logging

from .models import Ticket
from .serializers import TicketSerializer, TicketStatsSerializer

logger = logging.getLogger(__name__)

OLLAMA_API = "http://host.docker.internal:11434/api/generate"


class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all()
    serializer_class = TicketSerializer
    
    def get_queryset(self):
        queryset = Ticket.objects.all()
        
        # Filter by category
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category=category)
        
        # Filter by priority
        priority = self.request.query_params.get('priority')
        if priority:
            queryset = queryset.filter(priority=priority)
        
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Search in title and description
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )
        
        return queryset.order_by('-created_at')
    
    @action(detail=False, methods=['post'])
    def classify(self, request):
        """
        Classify a ticket description using Ollama.
        Returns suggested category and priority.
        """
        description = request.data.get('description', '').strip()
        
        if not description:
            return Response(
                {'error': 'Description is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Call Ollama API
        suggested_category = ""
        suggested_priority = ""
        
        try:
            prompt = (
                "Classify this support ticket into one category and one priority level.\n"
                "Categories: billing, technical, account, general\n"
                "Priorities: low, medium, high, critical\n"
                "Return ONLY valid JSON with keys 'category' and 'priority', no other text.\n\n"
                f"Ticket description:\n{description}\n\n"
                "Response (JSON only):"
            )
            
            payload = {
                "model": "llama3",
                "prompt": prompt,
                "stream": False
            }
            
            response = requests.post(OLLAMA_API, json=payload, timeout=30)
            response.raise_for_status()
            
            result = response.json()
            generated_text = result.get('response', '')
            
            # Parse JSON from generated text
            try:
                # Try to extract JSON from the response
                json_start = generated_text.find('{')
                json_end = generated_text.rfind('}') + 1
                
                if json_start != -1 and json_end > json_start:
                    json_str = generated_text[json_start:json_end]
                    parsed = json.loads(json_str)
                    
                    # Validate extracted values
                    category = parsed.get('category', '').lower().strip()
                    priority = parsed.get('priority', '').lower().strip()
                    
                    valid_categories = [c[0] for c in Ticket.CATEGORY_CHOICES]
                    valid_priorities = [p[0] for p in Ticket.PRIORITY_CHOICES]
                    
                    if category in valid_categories:
                        suggested_category = category
                    if priority in valid_priorities:
                        suggested_priority = priority
            except (json.JSONDecodeError, ValueError) as e:
                logger.warning(f"Failed to parse Ollama JSON response: {e}")
                pass
        
        except requests.exceptions.Timeout:
            logger.warning("Ollama API timeout - returning empty suggestions")
        except requests.exceptions.ConnectionError:
            logger.warning("Ollama API connection error - returning empty suggestions")
        except requests.exceptions.RequestException as e:
            logger.warning(f"Ollama API request error: {e}")
        except Exception as e:
            logger.error(f"Unexpected error calling Ollama: {e}")
        
        return Response({
            'suggested_category': suggested_category,
            'suggested_priority': suggested_priority
        })
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """
        Get aggregated statistics about tickets.
        Returns total_tickets, open_tickets, avg_tickets_per_day,
        priority_breakdown, and category_breakdown.
        """
        total_tickets = Ticket.objects.count()
        open_tickets = Ticket.objects.filter(status='open').count()
        
        # Calculate average tickets per day
        if total_tickets > 0:
            earliest_ticket = Ticket.objects.order_by('created_at').first()
            if earliest_ticket:
                days_since_first = (timezone.now() - earliest_ticket.created_at).days + 1
                avg_tickets_per_day = total_tickets / max(days_since_first, 1)
            else:
                avg_tickets_per_day = 0.0
        else:
            avg_tickets_per_day = 0.0
        
        # Priority breakdown
        priority_breakdown = {}
        for priority in Ticket.PRIORITY_CHOICES:
            count = Ticket.objects.filter(priority=priority[0]).count()
            priority_breakdown[priority[0]] = count
        
        # Category breakdown
        category_breakdown = {}
        for category in Ticket.CATEGORY_CHOICES:
            count = Ticket.objects.filter(category=category[0]).count()
            category_breakdown[category[0]] = count
        
        stats_data = {
            'total_tickets': total_tickets,
            'open_tickets': open_tickets,
            'avg_tickets_per_day': round(avg_tickets_per_day, 2),
            'priority_breakdown': priority_breakdown,
            'category_breakdown': category_breakdown,
        }
        
        serializer = TicketStatsSerializer(stats_data)
        return Response(serializer.data)
